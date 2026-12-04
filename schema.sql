-- D1 "safari-tools" (create only with the founder's go). No personal data: names and contacts go to Card Desk only.
CREATE TABLE IF NOT EXISTS counts (day TEXT NOT NULL, path TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, path, kind));
CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, day TEXT NOT NULL, path TEXT NOT NULL, category TEXT NOT NULL, app TEXT NOT NULL, consent INTEGER NOT NULL, qualified INTEGER NOT NULL, forwarded INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS leads_day ON leads (day);
