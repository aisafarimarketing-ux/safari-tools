-- Companies that said who they are at the first download. Run once: npx wrangler d1 execute safari-tools --remote --file scripts/companies.sql
CREATE TABLE IF NOT EXISTS companies (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, day TEXT NOT NULL, company TEXT NOT NULL, email TEXT NOT NULL, whatsapp TEXT NOT NULL, news INTEGER NOT NULL DEFAULT 0, news_at TEXT, path TEXT NOT NULL, token TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS companies_day ON companies (day);
