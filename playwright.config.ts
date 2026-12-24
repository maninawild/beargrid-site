import { defineConfig } from "@playwright/test";
import { randomBytes } from "node:crypto";

if (!process.env.TEST_BASE_URL && !process.env.BEAR_GRID_BRAND_REVIEW_PASSWORD) {
  process.env.BEAR_GRID_BRAND_REVIEW_PASSWORD = randomBytes(32).toString("base64url");
}

export default defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  fullyParallel: false,
  use: {
    baseURL: process.env.TEST_BASE_URL || "http://127.0.0.1:4173",
    trace: "retain-on-failure",
  },
  webServer: process.env.TEST_BASE_URL
    ? undefined
    : {
        command: "npm run start -- -p 4173 -H 127.0.0.1",
        url: "http://127.0.0.1:4173",
        reuseExistingServer: false,
        timeout: 120_000,
      },
});
