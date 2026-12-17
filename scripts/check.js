import { readdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
const files = [];
function walk(path) {
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const file = join(path, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.(m?js|cjs)$/.test(file)) files.push(file);
  }
}
for (const path of ["server", "public", "site/js", "scripts", "tests"]) walk(path);
files.push("playwright.config.js");
for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], {
    stdio: "inherit",
  });
  if (result.status !== 0) process.exit(1);
}
console.log("Syntax checked:", files.length, "files");
