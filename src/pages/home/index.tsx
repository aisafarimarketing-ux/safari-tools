import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Icon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import { getToolsByCategory, tools } from '../../tools';
import { validNamespaces } from '../../i18n';
import { FILE_KINDS, homeApps, kindOf, setPendingFile, catColour } from '../../lib/safari';
import './home.css';

function DropCard() {
  const { t } = useTranslation(validNamespaces);
  const navigate = useNavigate();
  const picker = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [over, setOver] = useState(false);
  const kind = file ? kindOf(file) : undefined;
  const matches = kind ? kind.tools.map((p) => tools.find((x) => x.path === p)).filter(Boolean) : [];

  const take = (f?: File) => f && setFile(f);
  const open = (path: string) => {
    if (file) setPendingFile(file);
    navigate('/' + path);
  };

  return (
    <div
      className={`drop press stripes anim-rise${over ? ' over' : ''}`}
      style={{ animationDelay: '60ms' }}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files[0]);
      }}
    >
      <div className="drop-head">
        <span className="drop-plus press wiggle" onClick={() => picker.current?.click()}>
          <Icon icon="tabler:plus" width={30} />
        </span>
        <span className="chip">Zero upload</span>
      </div>
      <span className="mono">Universal drop</span>
      <h2 className="drop-title">Drop anything</h2>
      {!file && (
        <>
          <p className="drop-sub">We find the right free tool for it.</p>
          <div className="drop-kinds">
            {FILE_KINDS.map((k) => (
              <span key={k.kind} className="chip">
                {k.kind}
              </span>
            ))}
          </div>
        </>
      )}
      {file && (
        <div className="drop-found anim-pop">
          <p className="drop-sub">
            {kind ? `${kind.kind}: ` : 'Not sure what this is: '}
            <span className="drop-name">{file.name}</span>
          </p>
          <div className="drop-matches">
            {matches.map((m) => (
              <button key={m!.path} className="tactile drop-match" onClick={() => open(m!.path)}>
                <span className="tile" style={{ ['--cat' as string]: catColour(m!.type) }}>
                  <Icon icon={m!.icon} width={16} />
                </span>
                {t(m!.name)}
              </button>
            ))}
            {!kind && (
              <Link className="tactile drop-match" to="/tools">
                See all free tools
              </Link>
            )}
          </div>
        </div>
      )}
      <div className="drop-actions">
        <button className="press btn btn-ink" onClick={() => picker.current?.click()}>
          <Icon icon="tabler:upload" width={20} /> {file ? 'Choose another' : 'Choose file'}
        </button>
        <span className="mono drop-note">
          <span className="dot" /> Nothing leaves this device
        </span>
      </div>
      <input ref={picker} type="file" hidden onChange={(e) => take(e.target.files?.[0])} />
    </div>
  );
}

export default function Home() {
  const { t } = useTranslation(validNamespaces);
  const cats = getToolsByCategory([], t).length;
  return (
    <div className="home">
      <Helmet title="Safari Tools - free PDF, image and file tools that stay on your device" />
      <section className="hero">
        <div className="hero-copy anim-rise">
          <div className="hero-eyebrow">
            <span className="mono">
              <span className="dot" /> Safari Tech Lab · runs in your browser
            </span>
            <span className="chip hero-pill">Free · zero upload</span>
          </div>
          <h1 className="display hero-title">
            <span className="hero-big">Everything your safari desk needs.</span>
            <span className="hero-small">
              Right in your <span className="mark">browser.</span>
            </span>
          </h1>
          <p className="hero-body">
            Apps for safari operators, camps and agents. Plus {tools.length} free tools for PDFs, photos, video and data.{' '}
            <strong>Every file stays on your device</strong>, with no sign-up.
          </p>
          <div className="hero-ctas">
            <Link to="/tools" className="press btn btn-yellow">
              <Icon icon="tabler:tools" width={20} /> Free tools
            </Link>
            <a href="#apps" className="press btn">
              <Icon icon="tabler:apps" width={20} /> Our apps
            </a>
          </div>
        </div>
        <div className="hero-side">
          <DropCard />
          <div className="stats press anim-rise" style={{ animationDelay: '120ms' }}>
            <div>
              <span className="mono">Tools</span>
              <b>{tools.length}</b>
            </div>
            <div>
              <span className="mono">Categories</span>
              <b>{cats}</b>
            </div>
            <div>
              <span className="mono">Uploads</span>
              <b>0</b>
            </div>
          </div>
        </div>
      </section>

      <section id="apps" className="apps">
        <span className="mono">Our apps</span>
        <h2 className="h2">Apps for safari businesses</h2>
        <div className="app-grid">
          {homeApps.live.map((a, n) => (
            <a key={a.id} href={a.url} target="_blank" rel="noopener" className="tactile app-card anim-rise" style={{ animationDelay: `${n * 30}ms` }}>
              <span className="tile" style={{ ['--cat' as string]: a.colour }}>
                <Icon icon={a.icon} width={16} />
              </span>
              <span className="app-text">
                <span className="app-name">{a.name}</span>
                <span className="app-line">{a.line}</span>
              </span>
              <Icon icon="tabler:arrow-up-right" width={18} className="app-go" />
            </a>
          ))}
        </div>
        <span className="mono apps-next">Coming first · sign up on the apps page</span>
        <div className="app-grid">
          {homeApps.first.map((a) => (
            <a key={a.id} href={a.url} className="tactile app-card">
              <span className="tile" style={{ ['--cat' as string]: a.colour }}>
                <Icon icon={a.icon} width={16} />
              </span>
              <span className="app-text">
                <span className="app-name">{a.name}</span>
                <span className="app-line">{a.line.replace(' Coming first.', '')}</span>
              </span>
              <Icon icon="tabler:arrow-up-right" width={18} className="app-go" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
