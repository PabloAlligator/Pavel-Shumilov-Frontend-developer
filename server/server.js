import { createDatabase } from "./config/database.js";
import { createApp } from "./app.js";

const db = createDatabase();
try {
  await db.$connect();
  await db.restaurantTable.count();
} catch (error) {
  console.error("Database is not ready. Run npm run db:migrate first.");
  await db.$disconnect();
  process.exit(1);
}
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 3000);

// Print the server address once it is ready to accept requests.
const server = createApp(db).listen(port, host, async (error) => {
  if (error) {
    console.error("Server startup failed:", error.message);
    try {
      await db.$disconnect();
    } finally {
      process.exit(1);
    }
  }

  const address = server.address();
  const local = ["127.0.0.1", "::1", "0.0.0.0", "::"].includes(address.address);
  const browserHost = local
    ? "localhost"
    : address.address.includes(":")
      ? `[${address.address}]`
      : address.address;

  console.log(`Server started on http://${browserHost}:${address.port}`);
});
const cleanup = setInterval(() => {
  db.demoSession
    .deleteMany({ where: { expiresAt: { lte: new Date() } } })
    .catch(() => console.error("Demo cleanup failed"));
}, 15 * 60_000);
cleanup.unref();
let stopping = false;
function shutdown() {
  if (stopping) return;
  stopping = true;
  clearInterval(cleanup);
  server.close(async () => {
    await db.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
