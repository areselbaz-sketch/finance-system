/**
 * מבנה המסד, כרשימת שינויים לפי הסדר. שינוי חדש נוסף בסוף ולא עורכים שינוי קיים.
 * כל טבלת נתונים נושאת space ('business' עסק או 'home' משק בית), וכל השאילתות עליהן עוברות דרך scoped().
 * כסף: amount_minor (אגורות או סנטים) ו-currency, בלי המרה.
 */
export const MIGRATIONS: string[] = [
  // 1: שלד, אבטחה וגיבוי (שלב 1), ומקום מוכן לטבלאות הנתונים של השלבים הבאים
  `
  CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '');
  CREATE TRIGGER audit_no_update BEFORE UPDATE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit log is append-only'); END;
  CREATE TRIGGER audit_no_delete BEFORE DELETE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit log is append-only'); END;
  CREATE TABLE sync_runs (id INTEGER PRIMARY KEY AUTOINCREMENT, started_at TEXT NOT NULL, finished_at TEXT, trigger TEXT NOT NULL, result TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '');
  CREATE TABLE alerts (id INTEGER PRIMARY KEY AUTOINCREMENT, space TEXT NOT NULL CHECK (space IN ('business','home')), kind TEXT NOT NULL, text TEXT NOT NULL, created_at TEXT NOT NULL, done_at TEXT);
  CREATE TABLE accounts (
    id TEXT PRIMARY KEY, space TEXT NOT NULL CHECK (space IN ('business','home')), institution TEXT NOT NULL,
    last4 TEXT NOT NULL CHECK (length(last4) <= 4), kind TEXT NOT NULL, source TEXT NOT NULL, created_at TEXT NOT NULL
  );
  CREATE TABLE categories (
    id TEXT PRIMARY KEY, space TEXT NOT NULL CHECK (space IN ('business','home')), parent_id TEXT, name TEXT NOT NULL,
    direction TEXT NOT NULL CHECK (direction IN ('income','expense')), icon TEXT NOT NULL DEFAULT 'tag'
  );
  CREATE TABLE transactions (
    id TEXT PRIMARY KEY, space TEXT NOT NULL CHECK (space IN ('business','home')), account_id TEXT NOT NULL,
    date TEXT NOT NULL, amount_minor INTEGER NOT NULL, currency TEXT NOT NULL, description TEXT NOT NULL,
    category_id TEXT, status TEXT NOT NULL DEFAULT 'new', document_id TEXT, source TEXT NOT NULL, external_id TEXT NOT NULL,
    created_at TEXT NOT NULL, UNIQUE (source, external_id)
  );
  `,
];

/** טבלאות שכל שאילתה עליהן חייבת לעבור דרך scoped(). */
export const SPACE_TABLES = ["alerts", "accounts", "categories", "transactions"] as const;
