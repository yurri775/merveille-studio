import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:3000", ...devices["Desktop Chrome"] },
  // Always start the current workspace version; do not silently test an older dev server on port 3000.
  webServer: { command: "npm run dev", url: "http://localhost:3000", reuseExistingServer: false, timeout: 120_000 },
});
