# תוכנה טובה כספים

מערכת אישית לניהול הכספים של העסק (ובהמשך משק הבית), נפרדת מתוכנה טובה סטודיו.
אפליקציית Windows (Electron), הכל נשמר מוצפן במחשב.

- האפיון: [docs/spec.md](docs/spec.md). האפיון המפורט (מסכים, קטגוריות, התראות): [docs/spec-detailed.pdf](docs/spec-detailed.pdf). בכל פרט, ה-PDF קובע.
- משימות: [docs/tasks.md](docs/tasks.md). מפת הקוד: [docs/map.md](docs/map.md).

## הרצה ובדיקות
- `npm install`, ואז `npm run dev` (Windows) לפיתוח.
- `npm run typecheck`, `npm test` (יחידה), `npm run test:ui` (מסכים בדפדפן; בענן עם `A11Y_CHROME=/opt/pw-browsers/chromium`).
- מתקין: בדף Actions, "Windows installer" > Run workflow. לפני כן מעלים את `version` ב-package.json.

## איפה הנתונים
- תיקיית הנתונים של המשתמש (`%APPDATA%\finance-system`): `data.ttfdb` (המסד, מוצפן) ו-`keys\` (מפתחות וסודות, מוצפנים ב-Windows).
- גיבויים: התיקייה שנבחרה (ברירת מחדל ב-OneDrive), קבצי `.ttfin` מוצפנים בקוד השחזור.
