import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  main: { plugins: [externalizeDepsPlugin()] },
  preload: { plugins: [externalizeDepsPlugin()] },
  // base יחסי: בדיקות המסכים מגישות את הבנייה משרת מקומי פשוט.
  renderer: { base: "./", plugins: [react()] },
});
