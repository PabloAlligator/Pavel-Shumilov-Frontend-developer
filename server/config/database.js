import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

export function createDatabase(
  url = process.env.DATABASE_URL || "file:./data/booking.db",
) {
  if (!url.startsWith("file:") || url.includes("?"))
    throw new Error("Invalid SQLite URL");
  const path = resolve(url.slice(5));
  mkdirSync(dirname(path), { recursive: true });
  const adapter = new PrismaBetterSqlite3({
    url: "file:" + path.replaceAll("\\", "/"),
  });
  return new PrismaClient({ adapter });
}
