import { createHash, randomBytes, randomUUID } from "node:crypto";
import { HttpError } from "../middleware/errors.js";
import { tomorrow } from "../validators/booking.validator.js";

export const COOKIE = "shumdev_demo";
const TTL = 2 * 60 * 60 * 1000;
const hash = (token) => createHash("sha256").update(token).digest("hex");

export async function findSession(db, token) {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return null;
  const session = await db.demoSession.findUnique({
    where: { tokenHash: hash(token) },
  });
  return session && session.expiresAt > new Date() ? session : null;
}

function fixtures(firstDate) {
  return [
    {
      id: randomUUID(),
      tableId: 2,
      guestName: "Michael Brown",
      guestCount: 4,
      date: firstDate,
      slot: "18:00",
      status: "confirmed",
      requestKey: "fixture-1",
      seeded: true,
    },
    {
      id: randomUUID(),
      tableId: 5,
      guestName: "Anna Wilson",
      guestCount: 3,
      date: firstDate,
      slot: "19:30",
      status: "confirmed",
      requestKey: "fixture-2",
      seeded: true,
    },
  ];
}

export async function createSession(db) {
  const token = randomBytes(32).toString("hex");
  const firstDate = tomorrow();
  const session = await db.$transaction(async (tx) => {
    await tx.demoSession.deleteMany({
      where: { expiresAt: { lte: new Date() } },
    });
    if ((await tx.demoSession.count()) >= 2000)
      throw new HttpError(503, "demo_busy");
    return tx.demoSession.create({
      data: {
        id: randomUUID(),
        tokenHash: hash(token),
        expiresAt: new Date(Date.now() + TTL),
        firstDate,
        reservations: { create: fixtures(firstDate) },
      },
    });
  });
  return { token, session };
}

export async function resetSession(db, session) {
  await db.reservation.deleteMany({
    where: { sessionId: session.id, seeded: false },
  });
}
