import "dotenv/config";
import { defineConfig } from "prisma/config";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const url = process.env.DATABASE_URL || "file:./data/booking.db";
if (!url.startsWith("file:") || url.includes("?"))
  throw new Error("DATABASE_URL must be a SQLite file URL.");
const path = resolve(url.slice(5));
mkdirSync(dirname(path), { recursive: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: "file:" + path.replaceAll("\\", "/") },
});
