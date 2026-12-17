import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
// הסדר קובע מי גובר: ערכת העיצוב, הבסיס, ואז עיצוב לפי תחום.
import "./styles/theme.css";
import "./styles/base.css";
import "./styles/tip.css";
import "./styles/layout.css";
import "./styles/home.css";
import "./styles/settings.css";
import "./styles/lock.css";
import "./styles/float.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
