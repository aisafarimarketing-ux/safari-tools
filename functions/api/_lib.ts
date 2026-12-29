// Shared bits for the Pages Functions. The database is optional, so a copy without it still runs.
// The tools never send files here, and no IPs or cookies are stored.
export interface Env {
  DB?: D1Like; // D1 "safari-tools" (optional): daily counters, votes, requests, and the companies that said who they are
}
interface D1Like {
  prepare(q: string): { bind(...v: unknown[]): { run(): Promise<unknown>; all(): Promise<{ results: Record<string, unknown>[] }> } };
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
  });

export const day = () => new Date().toISOString().slice(0, 10);

// Only paths that look like our own pages are counted (stops junk keys in the table).
export const cleanPath = (p: unknown) =>
  typeof p === 'string' && /^\/[a-z0-9\-\/]{0,100}$/.test(p) ? p.replace(/\/$/, '') || '/' : null;

export async function count(env: Env, path: string, kind: string) {
  if (!env.DB) return;
  await env.DB.prepare(
    'INSERT INTO counts (day, path, kind, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT(day, path, kind) DO UPDATE SET n = n + 1'
  )
    .bind(day(), path, kind)
    .run();
}
