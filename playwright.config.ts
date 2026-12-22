import { defineConfig, devices } from "@playwright/test";

const port = 5199;

export default defineConfig({
  testDir: "e2e",
  // The tests share one demo database, so they run one at a time.
  workers: 1,
  timeout: 45_000,
  use: { baseURL: `http://127.0.0.1:${port}`, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: {
    command: `bun run dev --port ${port} --host 127.0.0.1`,
    url: `http://127.0.0.1:${port}/api/v1/products`,
    // An empty DATABASE_URL always means the throwaway demo database, never a real one.
    env: { DATABASE_URL: "" },
    reuseExistingServer: false,
    timeout: 90_000,
  },
});
