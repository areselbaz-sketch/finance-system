import { defineConfig } from "@playwright/test";

// בדיקות המסכים בדפדפן: npm run test:ui (בונה ואז בודק). בענן: A11Y_CHROME=/opt/pw-browsers/chromium.
const PORT = 8811;
export default defineConfig({
  testDir: "tests/ui",
  workers: 2,
  reporter: "list",
  timeout: 120_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "he-IL",
    timezoneId: "Asia/Jerusalem",
    contextOptions: { reducedMotion: "reduce" },
    launchOptions: process.env.A11Y_CHROME ? { executablePath: process.env.A11Y_CHROME } : {},
  },
  webServer: { command: "node tests/ui/server.mjs", url: `http://localhost:${PORT}/`, reuseExistingServer: false, env: { UI_PORT: String(PORT) } },
});
