// The list of companies using the free tools, newest first. Private: never commit or share its output.
// node scripts/companies.mjs            all of them        node scripts/companies.mjs news     only those who said yes to messages
import { execSync } from 'node:child_process';
const news = process.argv[2] === 'news' ? 'WHERE news = 1' : '';
const out = execSync(`npx wrangler d1 execute safari-tools --remote --json --command "SELECT substr(at,1,10) AS day, company, email, whatsapp, CASE news WHEN 1 THEN 'yes' ELSE 'no' END AS may_write, path FROM companies ${news} ORDER BY id DESC LIMIT 1000"`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
console.table(JSON.parse(out.slice(out.indexOf('[')))[0].results);
