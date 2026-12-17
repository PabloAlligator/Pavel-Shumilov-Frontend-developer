import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const url = process.env.DATABASE_URL || "file:./data/booking.db";
if (!url.startsWith("file:") || url.includes("?"))
  throw new Error("DATABASE_URL must be a SQLite file URL.");
const path = resolve(url.slice(5));
mkdirSync(dirname(path), { recursive: true });
const root = fileURLToPath(new URL("../prisma/migrations/", import.meta.url));
const db = new DatabaseSync(path);
try {
  db.exec(
    "PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;",
  );
  db.exec(
    "CREATE TABLE IF NOT EXISTS _shumdev_migrations (name TEXT PRIMARY KEY, checksum TEXT NOT NULL, applied_at TEXT NOT NULL)",
  );
  for (const dir of readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name))) {
    const sql = readFileSync(resolve(root, dir.name, "migration.sql"), "utf8");
    const checksum = createHash("sha256")
      .update(sql.replaceAll("\r\n", "\n"))
      .digest("hex");
    db.exec("BEGIN IMMEDIATE");
    try {
      const current = db
        .prepare("SELECT checksum FROM _shumdev_migrations WHERE name=?")
        .get(dir.name);
      if (current && current.checksum !== checksum)
        throw new Error("Applied migration was changed: " + dir.name);
      if (!current) {
        db.exec(sql);
        db.prepare("INSERT INTO _shumdev_migrations VALUES (?,?,?)").run(
          dir.name,
          checksum,
          new Date().toISOString(),
        );
      }
      db.exec("COMMIT");
      console.log(current ? "Already applied:" : "Applied:", dir.name);
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
} finally {
  db.close();
}
