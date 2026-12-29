import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Icon } from '@iconify/react';
import { Kept, allKept, dropKept, keep, nextNumber, readBackup } from '../../lib/kept';
import { usefulAt } from '../../lib/folder';
import { TODAY, inDays } from '../../papers/skin';

const PER_PAGE = 8;

// The papers a person chose to keep, newest first. Open one, use it again, or remove it.
export default function MyPapers() {
  const [list, setList] = useState<Kept[] | null>(null);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [note, setNote] = useState('');
  const [sure, setSure] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const go = useNavigate();
  const load = useCallback(() => allKept().then(setList, () => (setList([]), setNote('This browser does not let us keep papers. A private window does that.'))), []);
  useEffect(() => void load(), [load]);

  // Use it again: a new paper with the next number and today's date. The old one is not touched.
  const again = async (k: Kept) => {
    const doc = { ...k.doc } as Record<string, unknown>;
    if (typeof doc.number === 'string') doc.number = nextNumber(doc.number);
    if ('date' in doc) doc.date = TODAY();
    if ('due' in doc) doc.due = inDays(14);
    if ('balanceDue' in doc) doc.balanceDue = '';
    const id = crypto.randomUUID();
    await keep({ ...k, id, name: k.name.replace(/^(\S.*?)( \S*\d\S*)$/, (_a, kind) => `${kind} ${doc.number || ''}`.trim()), at: new Date().toISOString(), doc });
    go(`/desk/${k.tool}?open=${id}`);
  };
  const backup = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ papers: list })], { type: 'application/json' }));
    a.download = `my-papers-${TODAY()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const hits = (list ?? []).filter((k) => `${k.name} ${k.who} ${usefulAt('desk/' + k.tool)?.name}`.toLowerCase().includes(q.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(hits.length / PER_PAGE));
  const shown = hits.slice(Math.min(page, pages - 1) * PER_PAGE, (Math.min(page, pages - 1) + 1) * PER_PAGE);
  return (
    <div className="mp">
      <Helmet>
        <title>My papers | Safari Tech Lab free tools</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <header className="mp-head">
        <h1>
          My <mark>papers</mark>
        </h1>
        <p>The papers you kept, on this device only.</p>
        <label className="f">
          <span>Find one</span>
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder="client or number"
          />
        </label>
      </header>
      {list && !list.length && (
        <div className="ft-thanks">
          <h3>Nothing kept yet</h3>
          <p>When you download, print or share a paper, say yes to keeping a copy. It waits for you here.</p>
          <Link className="press btn" to="/papers">
            Make a paper
          </Link>
        </div>
      )}
      {shown.length > 0 && (
        <ul className="mp-list">
          {shown.map((k) => (
            <li key={k.id}>
              <span className="ut-tile" style={{ background: 'var(--yellow)' }} aria-hidden="true">
                <Icon icon={usefulAt('desk/' + k.tool)?.icon ?? 'tabler:file'} width={24} />
              </span>
              <span className="mp-what">
                <b>{k.name}</b>
                <span>{[k.who, new Date(k.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })].filter(Boolean).join(', ')}</span>
              </span>
              {sure === k.id ? (
                <span className="mp-do">
                  <button className="tactile desk-mini" type="button" onClick={() => dropKept(k.id).then(load)}>
                    Remove for good
                  </button>
                  <button className="tactile desk-mini" type="button" onClick={() => setSure('')}>
                    No
                  </button>
                </span>
              ) : (
                <span className="mp-do">
                  <Link className="tactile desk-mini" to={`/desk/${k.tool}?open=${k.id}`}>
                    Open
                  </Link>
                  <button className="tactile desk-mini" type="button" onClick={() => again(k)}>
                    Use again
                  </button>
                  <button className="desk-x" type="button" aria-label={`Remove ${k.name}`} onClick={() => setSure(k.id)}>
                    <Icon icon="tabler:trash" width={20} />
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {list && list.length > 0 && !hits.length && <p>No paper matches that.</p>}
      <div className="desk-actions">
        {pages > 1 && (
          <>
            <button className="tactile desk-mini" type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>
              Newer
            </button>
            <button className="tactile desk-mini" type="button" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>
              Older
            </button>
          </>
        )}
        {!!list?.length && (
          <button className="tactile desk-mini" type="button" onClick={backup}>
            <Icon icon="tabler:download" width={18} /> Back them up
          </button>
        )}
        <button className="tactile desk-mini" type="button" onClick={() => picker.current?.click()}>
          Bring in a backup
        </button>
        <input
          ref={picker}
          type="file"
          hidden
          accept=".json,application/json"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            try {
              setNote(`${await readBackup(await f.text())} papers brought in.`);
              await load();
            } catch (x) {
              setNote(x instanceof SyntaxError ? 'This is not a backup of your papers.' : (x as Error).message);
            }
          }}
        />
        <span role="status" className="desk-note">
          {note || 'Clearing this browser removes them, so keep a backup.'}
        </span>
      </div>
    </div>
  );
}
