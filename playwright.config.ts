import { existsSync } from "fs";
import path from "path";
import { defineConfig, devices } from "@playwright/test";

function resolveCachedChromium(): string | undefined {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  const localAppData = process.env.LOCALAPPDATA;
  if (!localAppData) return undefined;
  const candidate = path.join(
    localAppData,
    "ms-playwright",
    "chromium-1255",
    "chrome-win64",
    "chrome.exe"
  );
  return existsSync(candidate) ? candidate : undefined;
}

const cachedChromium = resolveCachedChromium();

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3120",
    trace: "retain-on-failure",
    acceptDownloads: true,
    launchOptions: cachedChromium ? { executablePath: cachedChromium } : undefined,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: "node node_modules/next/dist/bin/next start -p 3120 -H 127.0.0.1",
    url: "http://127.0.0.1:3120",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
