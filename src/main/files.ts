import fs from "node:fs";

/** כתיבה בטוחה: קובץ זמני ואז החלפה, כדי שנפילה באמצע לא תשאיר קובץ חצוי. */
export function writeAtomic(file: string, data: Uint8Array): void {
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, data);
  try {
    fs.renameSync(tmp, file);
  } catch (err) {
    // ב-Windows החלפה יכולה להיכשל כש-OneDrive או אנטי וירוס מחזיקים את הקובץ לרגע. ניסיון אחד נוסף בהעתקה.
    fs.copyFileSync(tmp, file);
    fs.rmSync(tmp, { force: true });
    if (!fs.existsSync(file)) throw err;
  }
}
