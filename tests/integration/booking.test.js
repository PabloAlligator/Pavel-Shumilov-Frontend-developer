import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import request from "supertest";
import { createDatabase } from "../../server/config/database.js";
import { createApp } from "../../server/app.js";

let directory, db, app;
before(() => {
  directory = mkdtempSync(join(tmpdir(), "shumdev-booking-"));
  const url = "file:" + join(directory, "test.db");
  execFileSync(process.execPath, ["scripts/migrate.js"], {
    env: { ...process.env, DATABASE_URL: url },
    stdio: "pipe",
  });
  db = createDatabase(url);
  app = createApp(db);
});
after(async () => {
  await db?.$disconnect();
  if (directory) rmSync(directory, { recursive: true, force: true });
});

const post = (agent, path, data) =>
  agent.post(path).set("X-Demo-Request", "1").send(data);
const patch = (agent, path, data) =>
  agent.patch(path).set("X-Demo-Request", "1").send(data);
async function session() {
  const agent = request.agent(app);
  const res = await post(agent, "/api/demo/session").expect(200);
  assert.equal(res.body.reservations.length, 2);
  return {
    agent,
    data: res.body,
    cookie: res.headers["set-cookie"][0].split(";")[0],
  };
}
const payload = (data, overrides = {}) => ({
  guestName: "Alex Morgan",
  guestCount: 4,
  tableId: 4,
  date: data.dates[0],
  slot: "19:30",
  requestKey: crypto.randomUUID(),
  ...overrides,
});

test("Health, static paths and private source boundaries", async () => {
  await request(app).get("/api/health").expect(200, { status: "ok" });
  await request(app).get("/").expect(200);
  await request(app).get("/site/css/sass.min.css").expect(200);
  for (const path of [
    "/.env",
    "/server/app.js",
    "/prisma/schema.prisma",
    "/site/SASS/sass.scss",
    "/data/booking.db",
    "/package.json",
  ])
    await request(app).get(path).expect(404);
});
test("Session cookie and persisted third booking, approval and reload", async () => {
  const { agent, data } = await session();
  const available = await agent
    .get("/api/booking/availability")
    .query({ date: data.dates[0], slot: "19:30" })
    .expect(200);
  assert.equal(available.body.tables.find((x) => x.id === 5).available, false);
  const created = await post(agent, "/api/booking", payload(data)).expect(201);
  assert.equal(created.body.status, "pending");
  const snapshot = (await agent.get("/api/booking").expect(200)).body
    .reservations;
  assert.equal(snapshot[0].id, created.body.id);
  assert.equal(snapshot.filter((row) => row.seeded).length, 2);
  assert.equal(
    (await agent.get("/api/booking").expect(200)).body.reservations.length,
    3,
  );
  const approved = await patch(
    agent,
    "/api/booking/" + created.body.id + "/status",
    { status: "confirmed" },
  ).expect(200);
  assert.equal(approved.body.status, "confirmed");
  const reload = await post(agent, "/api/demo/session").expect(200);
  assert.equal(
    reload.body.reservations.find((x) => x.id === created.body.id).status,
    "confirmed",
  );
  await patch(agent, "/api/booking/" + created.body.id + "/status", {
    status: "rejected",
  }).expect(409);
  await post(agent, "/api/demo/reset").expect(200);
  assert.equal((await agent.get("/api/booking")).body.reservations.length, 2);
});
test("Isolation, cross-site guard and protected sample rows", async () => {
  const a = await session(),
    b = await session();
  const r = await post(a.agent, "/api/booking", payload(a.data)).expect(201);
  assert.equal((await b.agent.get("/api/booking")).body.reservations.length, 2);
  const ownB = await post(
    b.agent,
    "/api/booking",
    payload(b.data, { guestName: "Second Visitor" }),
  ).expect(201);
  assert.deepEqual(
    (await b.agent.get("/api/booking")).body.reservations
      .filter((row) => !row.seeded)
      .map((row) => row.id),
    [ownB.body.id],
  );
  assert.deepEqual(
    (await a.agent.get("/api/booking")).body.reservations
      .filter((row) => !row.seeded)
      .map((row) => row.id),
    [r.body.id],
  );
  await patch(b.agent, "/api/booking/" + r.body.id + "/status", {
    status: "confirmed",
  }).expect(404);
  await patch(
    a.agent,
    "/api/booking/" + a.data.reservations[0].id + "/status",
    { status: "rejected" },
  ).expect(404);
  await request(app).get("/api/booking").expect(401);
  await request(app).post("/api/demo/session").expect(403);
  await a.agent
    .post("/api/demo/reset")
    .set("X-Demo-Request", "1")
    .set("Sec-Fetch-Site", "cross-site")
    .expect(403);
  await request(app)
    .get("/api/booking")
    .set("Cookie", "shumdev_demo=" + "0".repeat(64))
    .expect(401);
});
test("Validation and retry-safe idempotency", async () => {
  const { agent, data } = await session();
  await post(
    agent,
    "/api/booking",
    payload(data, { guestName: "<img>" }),
  ).expect(400);
  await post(agent, "/api/booking", payload(data, { guestCount: 6 })).expect(
    400,
  );
  await post(agent, "/api/booking", payload(data, { tableId: 5 })).expect(409);
  const p = payload(data);
  const a = await post(agent, "/api/booking", p).expect(201);
  const b = await post(agent, "/api/booking", p).expect(200);
  assert.equal(a.body.id, b.body.id);
  await post(agent, "/api/booking", {
    ...p,
    guestName: "Different Name",
  }).expect(409);
  await patch(agent, "/api/booking/" + a.body.id + "/status", {
    status: "rejected",
  }).expect(200);
  const limited = await post(agent, "/api/booking", payload(data)).expect(409);
  assert.equal(limited.body.error, "demo_limit");
  const reset = await post(agent, "/api/demo/reset").expect(200);
  await post(agent, "/api/booking", payload(reset.body)).expect(201);
});
test("Parallel requests cannot reserve the same fixed slot twice", async () => {
  const { agent, data } = await session();
  const outcomes = await Promise.all([
    post(agent, "/api/booking", payload(data)),
    post(agent, "/api/booking", payload(data)),
  ]);
  assert.deepEqual(outcomes.map((x) => x.status).sort(), [201, 409]);
  assert.equal((await agent.get("/api/booking")).body.reservations.length, 3);
});
test("Expired sessions are refused and replaced", async () => {
  const { agent, cookie } = await session();
  const token = cookie.split("=")[1];
  const { createHash } = await import("node:crypto");
  await db.demoSession.update({
    where: { tokenHash: createHash("sha256").update(token).digest("hex") },
    data: { expiresAt: new Date(0) },
  });
  await agent.get("/api/booking").expect(401);
  const next = await post(agent, "/api/demo/session").expect(200);
  assert.notEqual(next.headers["set-cookie"][0].split(";")[0], cookie);
});

test("SQLite itself enforces live-slot uniqueness", async () => {
  const { agent, data } = await session();
  const created = await post(agent, "/api/booking", payload(data)).expect(201);
  const old = await db.reservation.findUnique({
    where: { id: created.body.id },
  });
  await assert.rejects(
    () =>
      db.reservation.create({
        data: {
          sessionId: old.sessionId,
          tableId: old.tableId,
          guestName: "Another Guest",
          guestCount: old.guestCount,
          date: old.date,
          slot: old.slot,
          status: "pending",
          seeded: true,
          requestKey: crypto.randomUUID(),
          id: crypto.randomUUID(),
        },
      }),
    { code: "P2002" },
  );
});

test("SQLite enforces one visitor request even in a different slot", async () => {
  const { agent, data } = await session();
  const created = await post(agent, "/api/booking", payload(data)).expect(201);
  const old = await db.reservation.findUnique({
    where: { id: created.body.id },
  });
  await assert.rejects(
    () =>
      db.reservation.create({
        data: {
          sessionId: old.sessionId,
          tableId: old.tableId,
          guestName: "New Visitor",
          guestCount: old.guestCount,
          date: old.date,
          slot: "13:30",
          status: "pending",
          requestKey: crypto.randomUUID(),
          id: crypto.randomUUID(),
        },
      }),
    { code: "P2002" },
  );
});

test("Static multilingual SEO and indexing routes", async () => {
  for (const [path, lang, name] of [
    ["/", "en", "Pavel Shumilov"],
    ["/ru/", "ru", "Павел Шумилов"],
    ["/th/", "th", "พาเวล ชูมิลอฟ"],
  ]) {
    const res = await request(app).get(path).expect(200);
    assert.ok(res.text.includes('<html lang="' + lang + '">'));
    assert.ok(res.text.includes(name));
    assert.ok(res.text.includes('href="https://ps.shumdev.ru' + path + '"'));
    const schema = JSON.parse(res.text.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1]);
    assert.equal(schema["@graph"][0].inLanguage, lang);
    assert.equal(schema["@graph"][1]["@id"], "https://ps.shumdev.ru/#person");
  }
  await request(app).get("/robots.txt").expect(200);
  await request(app).get("/sitemap.xml").expect(200);
  await request(app).get("/llms.txt").expect(200);
  await request(app).get("/api/health").expect("X-Robots-Tag", "noindex, nofollow");
  await request(app).get("/offline.html").expect("X-Robots-Tag", "noindex, nofollow");
  await request(app).get("/index.html").expect(301).expect("Location", "/");
  await request(app).get("/ru").expect(301).expect("Location", "/ru/");
  await request(app).get("/th/index.html").expect(301).expect("Location", "/th/");
});
