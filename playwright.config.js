import { defineConfig } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const data = mkdtempSync(join(tmpdir(), "shumdev-e2e-"));
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3107",
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? {
          launchOptions: {
            executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
            args: ["--no-sandbox"],
          },
        }
      : {}),
  },
  webServer: {
    command: "npm run db:migrate && npm start",
    env: {
      DATABASE_URL: "file:" + join(data, "e2e.db"),
      PORT: "3107",
      HOST: "127.0.0.1",
      COOKIE_SECURE: "0",
      TRUST_PROXY: "0",
    },
    url: "http://127.0.0.1:3107/api/health",
    reuseExistingServer: false,
    timeout: 30000,
  },
});
