import { Menu, Tray, nativeImage } from "electron";

/** אייקון במגש: פתיחה, סנכרון עכשיו, יציאה. מופיע גם במצב השקט של 07:00. */
export function createTray(iconPath: string, actions: { open: () => void; sync: () => void; quit: () => void }): Tray {
  const tray = new Tray(nativeImage.createFromPath(iconPath));
  tray.setToolTip("תוכנה טובה כספים");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "פתיחה", click: actions.open },
      { label: "סנכרון עכשיו", click: actions.sync },
      { type: "separator" },
      { label: "יציאה", click: actions.quit },
    ]),
  );
  tray.on("click", actions.open);
  return tray;
}
