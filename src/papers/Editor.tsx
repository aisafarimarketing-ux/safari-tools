import { ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import QRCode from 'qrcode';
import { FileDrop, loadImage, save } from '../pages/tools/desk/ui';
import { MarkPicker, Marked, noMarks } from '../pages/tools/desk/marks';
import { logoData } from '../pages/tools/desk/kit';
import { company, contactLines } from '../lib/company';
import { marks, throughDoor, usefulAt } from '../lib/folder';
import { getKept, keep } from '../lib/kept';
import { useIdeas } from '../lib/ideas';
import { hit, markToolUsed } from '../lib/safari';
import { Change, Fit, H, W } from './Paper';
import { DESIGNS, Look, PHOTOS, designOf } from './skin';

const SITE = 'https://safaritechlab.com';
const LIVE = location.hostname === 'safaritechlab.com';
export const myAddress = () => [company().name, ...contactLines(company())].filter(Boolean).join('\n');
export type Render<D> = (p: { d: D; pro: boolean; onChange?: Change }) => ReactNode;
export type Tab = { name: string; icon: string; body: ReactNode };

// Papers kept on 29 December 2026 point at the photos' first address.
const home = (d: { photo?: string }) => (d.photo?.startsWith('/papers/') ? { ...d, photo: d.photo.replace('/papers/', '/paper-kit/') } : d);

// The draft is kept on this device, so a closed tab does not lose the typing. Pictures are left out: they are too big.
export function useDraft<D extends Look>(key: string, blank: () => D) {
  const [query] = useSearchParams();
  const [d, setD] = useState<D>(() => {
    let kept = {};
    try {
      kept = JSON.parse(localStorage.getItem(key) || '{}');
    } catch {
      /* nothing kept */
    }
    const doc: D = { ...blank(), ...home(kept), logo: company().logo, signature: '', stamp: '' };
    const wanted = DESIGNS.find((x) => x.id === query.get('design'));
    return wanted && wanted.id !== doc.design ? { ...doc, design: wanted.id, accent: wanted.accents[0] } : doc;
  });
  // ?open=<id> brings back a paper the person kept.
  const id = query.get('open');
  useEffect(() => {
    if (id)
      getKept(id).then(
        (k) => k && setD({ ...blank(), ...(home(k.doc) as D) }),
        () => {}
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useEffect(() => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify(d, (k, v) => (typeof v === 'string' && v.startsWith('data:') ? undefined : k === 'logo' ? undefined : v))
      );
    } catch {
      /* private window: the draft lasts as long as the tab */
    }
  }, [key, d]);
  const put = useCallback((p: Partial<D>) => setD((o) => ({ ...o, ...p })), []);
  return { d, setD, put };
}

// The words in a QR code become its picture.
export function useQr(text: string, put: (png: string) => void) {
  useEffect(() => {
    let live = true;
    (text.trim() ? QRCode.toDataURL(text.trim(), { width: 400, margin: 1 }) : Promise.resolve('')).then(
      (p) => live && put(p),
      () => live && put('')
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
}

// The whole paper, always in view: one page at a time, as big as the space allows. "Closer" fills the width instead.
function Stage({ children, onPages, page, close }: { children: ReactNode; onPages: (n: number) => void; page: number; close: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const see = () => {
      if (!box.current || !inner.current) return;
      const { clientWidth: w, clientHeight: h } = box.current;
      setScale(close ? Math.min(1.25, (w - 8) / W) : Math.min((w - 8) / W, (h - 8) / H));
      onPages(Math.round(inner.current.offsetHeight / H) || 1);
    };
    see();
    const o = new ResizeObserver(see);
    o.observe(box.current!);
    o.observe(inner.current!);
    return () => o.disconnect();
  }, [close, onPages]);
  return (
    <div ref={box} className={`st${close ? ' st-close' : ''}`}>
      <div className="st-page" style={{ width: W * scale, height: H * scale }}>
        <div ref={inner} style={{ width: W, transform: `translateY(${-page * H * scale}px) scale(${scale})`, transformOrigin: '0 0' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

type Props<D> = { d: D; put: (p: Partial<D>) => void; onType: Change; render: Render<D>; sample: () => D; name: string; who: string; ready: boolean; missing: string; tabs: Tab[]; fresh: () => D; note?: string; extras?: { name: string; run: () => void | Promise<void> }[]; first?: string };

export function Editor<D extends Look>({ d, put, onType, render, sample, name, who, ready, missing, tabs, fresh, note, extras, first }: Props<D>) {
  const { pathname } = useLocation();
  const tool = usefulAt(pathname);
  const [query, setQuery] = useSearchParams();
  const [tab, setTab] = useState(query.get('design') || query.get('open') ? tabs[0].name : first ?? 'Look');
  const [sheet, setSheet] = useState(false); // phones: the panel slides over the paper
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [close, setClose] = useState(false);
  const [more, setMore] = useState(false);
  const [marked, setMarked] = useState<Marked>(noMarks);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [after, setAfter] = useState('');
  const [saved, setSaved] = useState('');
  const out = useRef<HTMLDivElement>(null);
  const look = useRef<HTMLDialogElement>(null);
  const end = useRef<HTMLDialogElement>(null);
  const made = useRef<{ of: string; blob: Blob } | null>(null);
  const design = designOf(d.design);
  const pro = design.tier === 'pro';
  const locked = pro && LIVE; // paid sets can be tried by everyone and are not sold yet
  const { open, mine, vote } = useIdeas();
  const set = (p: Partial<Look>) => put(p as Partial<D>);
  const paper: D = useMemo(() => ({ ...d, signature: marked.signature ? marks().signature : '', stamp: marked.stamp ? marks().stamp : '' }), [d, marked]);
  const small = useMemo(() => DESIGNS.map((x) => render({ d: { ...sample(), from: 'Sample Safaris\nArusha, Tanzania', design: x.id, accent: x.accents[0] }, pro: x.tier === 'pro' })), []); // eslint-disable-line react-hooks/exhaustive-deps
  const file =
    name
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'paper';
  const openId = query.get('open');
  const now = JSON.stringify(paper);
  useEffect(() => setSaved((s) => (s === now ? s : '')), [now]);
  useEffect(() => {
    if (page >= pages) setPage(pages - 1);
  }, [page, pages]);

  const photo = async (f: File) => {
    try {
      const i = await loadImage(f);
      const s = Math.min(1, 2000 / Math.max(i.naturalWidth, i.naturalHeight));
      const c = document.createElement('canvas');
      c.width = i.naturalWidth * s;
      c.height = i.naturalHeight * s;
      c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height);
      set({ photo: c.toDataURL('image/jpeg', 0.88) });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const build = async () => {
    if (made.current?.of !== now) {
      const { paperPdf } = await import('./pdf');
      made.current = { of: now, blob: await paperPdf(out.current!.querySelector<HTMLElement>('.pp')!, name) };
    }
    return made.current!.blob;
  };
  // Every way out of the editor goes through here: one place for the question, the errors and "keep a copy?".
  const act = (what: string, f: (pdf: Blob) => void | Promise<void | boolean>) => {
    setMore(false);
    setError('');
    throughDoor(async () => {
      setBusy(what);
      try {
        if ((await f(await build())) !== false) {
          setAfter(what);
          if (saved !== now) end.current?.showModal();
        }
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setError((e as Error).name === 'NotAllowedError' ? 'It is ready. Press Share once more.' : (e as Error).message || 'That did not work. Please try again.');
      }
      setBusy('');
    });
  };
  const download = () => act('Downloaded', (pdf) => save(pdf, `${file}.pdf`));
  const picture = () =>
    act('Saved as a picture', async (pdf) => {
      const { pdfPictures } = await import('./pictures');
      const all = await pdfPictures(pdf);
      all.forEach((b, i) => save(b, `${file}${all.length > 1 ? `-${i + 1}` : ''}.png`));
    });
  const print = () =>
    act('Sent to print', (pdf) => {
      const url = URL.createObjectURL(pdf);
      markToolUsed();
      if (matchMedia('(pointer: coarse)').matches) {
        // Phones cannot print from inside a page: the PDF opens, and the phone's own menu prints it.
        if (!window.open(url, '_blank')) throw new Error('Your phone blocked the new tab. Download it and print from there.');
        return;
      }
      const f = document.createElement('iframe');
      f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
      f.src = url;
      f.onload = () => f.contentWindow?.print();
      document.body.append(f);
      setTimeout(() => (f.remove(), URL.revokeObjectURL(url)), 180_000);
    });
  const share = () =>
    act('Shared', async (pdf) => {
      const f = new File([pdf], `${file}.pdf`, { type: 'application/pdf' });
      if (navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f], title: name });
        markToolUsed();
        return;
      }
      // This browser cannot hand a file to WhatsApp or email, so the person gets the file and is told what to do with it.
      save(pdf, `${file}.pdf`);
      setAfter('Downloaded');
      window.open(`https://wa.me/?text=${encodeURIComponent(name)}`, '_blank', 'noopener');
      setError('The file is in your downloads. Drop it into the WhatsApp chat that opened, or into an email.');
    });
  const store = async (asNew: boolean) => {
    const id = openId && !asNew ? openId : crypto.randomUUID();
    const { signature: _s, stamp: _t, ...doc } = d;
    try {
      await keep({ id, tool: pathname.split('/').pop()!, name, who: who.split('\n')[0].slice(0, 80), at: new Date().toISOString(), doc });
      setSaved(now);
      if (id !== openId) setQuery({ open: id }, { replace: true });
    } catch {
      setError('This browser would not keep it. Download it instead.');
    }
    end.current?.close();
  };

  const all: Tab[] = [
    {
      name: 'Look',
      icon: 'tabler:layout',
      body: (
        <div className="ed-designs">
          {DESIGNS.map((x, i) => (
            <button key={x.id} type="button" aria-pressed={x.id === d.design} aria-label={`${x.name}, ${x.tier === 'pro' ? 'paid' : 'free'}`} onClick={() => set({ design: x.id, accent: x.accents[0] })}>
              <span className="ed-shot">
                <Fit onePage>{small[i]}</Fit>
              </span>
              <b>{x.name}</b>
              <span className={`tier ${x.tier}`}>{x.tier === 'pro' ? 'Paid' : 'Free'}</span>
            </button>
          ))}
        </div>
      )
    },
    {
      name: 'Colour',
      icon: 'tabler:palette',
      body: (
        <>
          <div>
            <p className="ed-say">Colour of {design.name}</p>
            <div className="ed-swatches" role="group" aria-label="Colour">
              {design.accents.map((c, i) => (
                <button key={c} type="button" style={{ background: c }} aria-pressed={d.accent === c} aria-label={`Colour ${i + 1}`} onClick={() => set({ accent: c })} />
              ))}
            </div>
          </div>
          {design.photo && (
            <div>
              <p className="ed-say">Photo across the top</p>
              <div className="ed-photos">
                {PHOTOS.map((p) => (
                  <button key={p} type="button" aria-pressed={d.photo === p} aria-label={`Photo: ${p.split('/').pop()!.replace('.jpg', '')}`} onClick={() => set({ photo: p })}>
                    <img src={p} alt="" />
                  </button>
                ))}
                <FileDrop accept={['image/jpeg', 'image/png', 'image/webp']} label="Your own photo" onFiles={(f) => photo(f[0])} />
              </div>
            </div>
          )}
        </>
      )
    },
    ...tabs,
    {
      name: 'Finish',
      icon: 'tabler:signature',
      body: (
        <>
          <div className="ed-logo">
            {d.logo ? <img src={d.logo} alt="Your logo" /> : <span>No logo yet</span>}
            <FileDrop
              accept={['image/png', 'image/jpeg', 'image/webp']}
              label={d.logo ? 'Change logo' : 'Add your logo'}
              onFiles={(f) =>
                logoData(f[0]).then(
                  (logo) => set({ logo }),
                  (e: Error) => setError(e.message)
                )
              }
            />
          </div>
          <MarkPicker on={marked} setOn={setMarked} />
          <p className="desk-note">Save your logo, signature and stamp once in My company, and every paper has them.</p>
        </>
      )
    }
  ];
  const shown = all.find((t) => t.name === tab) ?? all[0];

  return (
    <div className="ws" data-sheet={sheet || undefined}>
      <header className="ws-top">
        <Link to={`/tools?show=${pathname.split('/').pop()}`} className="ws-back" aria-label="Back to the tools">
          <Icon icon="tabler:arrow-left" width={24} />
        </Link>
        <h1>{tool?.name}</h1>
        <p className="ws-state" role="status">
          {busy ? 'Working' : saved === now ? 'Kept on this device' : ready ? note : missing}
        </p>
        <button className="ws-act ws-wide" type="button" onClick={() => look.current?.showModal()}>
          <Icon icon="tabler:eye" width={21} /> Preview
        </button>
        {!locked && (
          <>
            <button className="ws-act ws-wide" type="button" disabled={!ready || !!busy} onClick={print}>
              <Icon icon="tabler:printer" width={21} /> Print
            </button>
            <button className="ws-act ws-wide" type="button" disabled={!ready || !!busy} onClick={share}>
              <Icon icon="tabler:share" width={21} /> Share
            </button>
            <button className="ws-act ws-main" type="button" aria-label="Download" disabled={!ready || !!busy} onClick={download}>
              <Icon icon="tabler:download" width={21} /> <span>Download</span>
            </button>
          </>
        )}
        <div className="ws-more">
          <button className="ws-act" type="button" aria-label="More" aria-expanded={more} onClick={() => setMore(!more)}>
            <Icon icon="tabler:dots" width={22} />
          </button>
          {more && (
            <ul onClick={() => setMore(false)}>
              <li className="ws-thin">
                <button type="button" onClick={() => look.current?.showModal()}>
                  Preview
                </button>
              </li>
              {!locked && (
                <>
                  <li className="ws-thin">
                    <button type="button" disabled={!ready} onClick={print}>
                      Print
                    </button>
                  </li>
                  <li className="ws-thin">
                    <button type="button" disabled={!ready} onClick={share}>
                      Share
                    </button>
                  </li>
                  <li>
                    <button type="button" disabled={!ready} onClick={picture}>
                      Save as a picture
                    </button>
                  </li>
                </>
              )}
              {extras?.map((x) => (
                <li key={x.name}>
                  <button type="button" disabled={!ready} onClick={() => void x.run()}>
                    {x.name}
                  </button>
                </li>
              ))}
              <li>
                <button type="button" disabled={!ready || saved === now} onClick={() => store(false)}>
                  {openId ? 'Save the changes' : 'Keep a copy'}
                </button>
              </li>
              {openId && (
                <li>
                  <button type="button" onClick={() => store(true)}>
                    Save as a new one
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    put({ ...fresh(), design: d.design, accent: d.accent, photo: d.photo, logo: d.logo });
                    setQuery({}, { replace: true });
                  }}
                >
                  Start a new one
                </button>
              </li>
              <li>
                <Link to="/my-papers">My papers</Link>
              </li>
            </ul>
          )}
        </div>
      </header>

      <nav className="ws-rail" aria-label="What to change">
        {all.map((t) => (
          <button
            key={t.name}
            type="button"
            aria-pressed={t.name === shown.name}
            onClick={() => {
              setSheet(!(sheet && t.name === shown.name));
              setTab(t.name);
            }}
          >
            <Icon icon={t.icon} width={24} aria-hidden="true" />
            {t.name}
          </button>
        ))}
      </nav>

      <section className="ws-panel ed-side" aria-label={shown.name}>
        <div className="ws-panel-top">
          <h2>{shown.name}</h2>
          <button className="ws-shut" type="button" aria-label="Close this panel" onClick={() => setSheet(false)}>
            <Icon icon="tabler:chevron-down" width={24} />
          </button>
        </div>
        {shown.body}
      </section>

      <section className="ws-paper" aria-label="The paper">
        {error && (
          <p className="ws-say bad" role="alert">
            {error}
            <button type="button" aria-label="Close" onClick={() => setError('')}>
              <Icon icon="tabler:x" width={18} />
            </button>
          </p>
        )}
        {pro && !error && (
          <p className="ws-say">
            <span>
              <b>{design.name}</b> is a paid set. Try it with your own details.
            </span>
            <button type="button" disabled={!open || mine.includes('pro-papers')} onClick={() => vote('pro-papers')}>
              {mine.includes('pro-papers') ? 'Thank you' : 'I would buy it'}
            </button>
          </p>
        )}
        <Stage page={Math.min(page, pages - 1)} onPages={setPages} close={close}>
          {render({ d: paper, pro, onChange: onType })}
        </Stage>
        <div className="ws-foot">
          {pages > 1 && (
            <>
              <button type="button" aria-label="Page before" disabled={page === 0} onClick={() => setPage(page - 1)}>
                <Icon icon="tabler:chevron-left" width={22} />
              </button>
              <span>
                Page {page + 1} of {pages}
              </span>
              <button type="button" aria-label="Next page" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>
                <Icon icon="tabler:chevron-right" width={22} />
              </button>
            </>
          )}
          <button type="button" aria-pressed={close} onClick={() => setClose(!close)}>
            <Icon icon={close ? 'tabler:zoom-out' : 'tabler:zoom-in'} width={20} /> {close ? 'Whole page' : 'Closer'}
          </button>
        </div>
      </section>

      <dialog ref={look} className="ws-look" aria-label="Preview">
        <header>
          <h2>Preview</h2>
          <p>{pages === 1 ? 'One page, A4' : `${pages} pages, A4`}</p>
          <button className="ws-act" type="button" onClick={() => look.current?.close()}>
            <Icon icon="tabler:x" width={22} /> Close
          </button>
        </header>
        <div className="ws-look-in">
          <div style={{ ['--pages' as string]: pages }}>
            {Array.from({ length: pages }, (_, i) => (
              <Sheet key={i} page={i}>
                {render({ d: paper, pro })}
              </Sheet>
            ))}
          </div>
        </div>
      </dialog>

      <dialog ref={end} className="door" aria-labelledby="end-title">
        <form method="dialog">
          <h2 id="end-title">{after}. Keep a copy?</h2>
          <p>We can remember this paper on this device, so you can open it, change it or use it again. It is never sent to us.</p>
          <div className="desk-actions">
            <button className="press btn btn-yellow" type="button" onClick={() => store(false)}>
              {openId ? 'Save the changes' : 'Yes, keep it'}
            </button>
            {openId && (
              <button className="press btn" type="button" onClick={() => store(true)}>
                Keep as a new one
              </button>
            )}
            <button className="press btn" type="submit">
              No, thank you
            </button>
          </div>
          {tool?.offer && (
            <p className="door-why">
              {tool.offer.line}{' '}
              <a href={SITE + tool.offer.to} onClick={() => hit('offer')}>
                {tool.offer.button}
              </a>
            </p>
          )}
        </form>
      </dialog>

      <div ref={out} className="ed-off" aria-hidden="true" style={{ width: W, minHeight: H }}>
        {render({ d: paper, pro })}
      </div>
    </div>
  );
}

// One page of the finished paper, scaled to the height it is given.
function Sheet({ page, children }: { page: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0);
  useLayoutEffect(() => {
    const o = new ResizeObserver(() => box.current && setS(box.current.clientWidth / W));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  return (
    <div ref={box} className="ws-sheet">
      <div style={{ width: W, transform: `translateY(${-page * H * s}px) scale(${s})`, transformOrigin: '0 0' }}>{children}</div>
    </div>
  );
}
