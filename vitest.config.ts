import { defineConfig } from "vitest/config";

// בדיקות יחידה בלבד (test/). בדיקות המסכים בדפדפן ב-tests/ui רצות ב-npm run test:ui.
export default defineConfig({ test: { include: ["test/**/*.test.ts"], environment: "node" } });
