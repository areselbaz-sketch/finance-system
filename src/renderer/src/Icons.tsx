/**
 * סט האייקונים היחיד של המערכת: קו דק, בצבע הטקסט (currentColor). בלי אימוג'י ובלי SVG בתוך מסך.
 * אייקון חדש נוסף כאן.
 */
const PATHS = {
  home: "M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10",
  list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  file: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6",
  chart: "M4 20V10M10 20V4M16 20v-7M2 20h20",
  gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1",
  plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4",
  tag: "M3 12V3h9l9 9-9 9zM7.5 7.5h.01",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
  lock: "M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3",
  unlock: "M5 11h14v10H5zM8 11V8a4 4 0 0 1 7.5-2",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5",
  refresh: "M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4",
  check: "M5 12l5 5L20 7",
  close: "M6 6l12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  eyeOff: "M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.6C3.7 8.4 2 12 2 12s3.5 6 10 6a9.6 9.6 0 0 0 4.3-1M9.9 9.9a2.5 2.5 0 0 0 3.5 3.5",
  fingerprint: "M12 11v3a8 8 0 0 0 2 5M8.5 8.5A5 5 0 0 1 17 12v1M7 12a5 5 0 0 0 1.5 5M4.5 9a8 8 0 0 1 15 0M9.5 13.5c0 2 .5 4 2 6",
  key: "M8 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11 11h10M18 11v3M15 11v2",
  folder: "M3 7h7l2 2h9v10H3z",
  alert: "M12 3l10 18H2zM12 10v5M12 18h.01",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.5h.01",
  arrowIn: "M12 4v12M7 11l5 5 5-5M5 20h14",
  arrowOut: "M12 20V8M7 13l5-5 5 5M5 4h14",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  wallet: "M3 7h16v12H3zM3 7l12-3v3M15 13h4",
  bank: "M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18",
  mail: "M3 5h18v14H3zM3 7l9 6 9-6",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  cards: "M3 6h18v12H3zM3 10h18M7 15h4",
  studio: "M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7z",
  history: "M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4M12 8v4l3 2",
  restore: "M4 12a8 8 0 1 1 2.3 5.7M4 20v-4h4M12 8v4l-3 2",
  upload: "M12 16V4M7 9l5-5 5 5M5 20h14",
  minimize: "M6 18h12",
  chevronLeft: "M15 6l-6 6 6 6",
  sparkle: "M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11v2",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20 }: { name: IconName | string; size?: number }) {
  const d = PATHS[name as IconName] ?? PATHS.info;
  return (
    <svg className="icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
