import { defineConfig } from "@playwright/test";

const PORT = 3100;

/** Tests the production build: run `pnpm e2e`, which builds first. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Uses the installed Chrome (also present on GitHub runners), so no browser is downloaded.
    channel: "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `pnpm exec next start --port ${PORT}`,
    url: `http://localhost:${PORT}/fieldlens`,
    reuseExistingServer: false,
  },
});
