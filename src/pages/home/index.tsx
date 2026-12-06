import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Icon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import { tools } from '../../tools';
import { validNamespaces } from '../../i18n';
import { homeApps, kindOf, setPendingFile, catColour } from '../../lib/safari';
import { JOBS, findTools, recentTools } from '../../lib/jobs';
import { getBookmarkedToolPaths } from '@utils/bookmark';
import Rail from './Rail';
import { ReadyNow, RunForYou } from './Highlights';
import './home.css';

const SITE = import.meta.env.VITE_SITE_URL || 'https://safaritechlab.com';
const TRY = [
  'Make this PDF smaller',
  'Dollars to shillings',
  'Nights between two dates',
  'My card as a QR',
  'Photo for Instagram',
  'Zip files to send'
];

type Speech = {
  lang: string;
  interimResults: boolean;
  onresult: (e: { results: { 0: { transcript: string } }[] }) => void;
  onend: () => void;
  onerror: () => void;
  start: () => void;
  stop: () => void;
};
const speechCtor = (): (new () => Speech) | undefined => {
  const w = window as unknown as {
    SpeechRecognition?: new () => Speech;
    webkitSpeechRecognition?: new () => Speech;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition;
};

function useToolList() {
  const { t } = useTranslation(validNamespaces);
  return useMemo(
    () =>
      tools.map((x) => ({
        path: x.path,
        name: t(x.name),
        desc: t(x.shortDescription),
        icon: x.icon,
        type: x.type,
        keywords: x.keywords
      })),
    [t]
  );
}
type Item = ReturnType<typeof useToolList>[number];

// The one box: type a job, add a file, or say it. Each way ends on the right free tool.
function Ask({ all }: { all: Item[] }) {
  const navigate = useNavigate();
  const picker = useRef<HTMLInputElement>(null);
  const speech = useRef<Speech | null>(null);
  const [q, setQ] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [over, setOver] = useState(false);
  const [listening, setListening] = useState(false);
  const canSpeak = useMemo(() => !!speechCtor(), []);

  const kind = file ? kindOf(file) : undefined;
  const hits = useMemo(() => {
    const typed = findTools(q, all);
    if (!file) return typed;
    const forFile = (kind?.tools ?? [])
      .map((p) => all.find((x) => x.path === p))
      .filter(Boolean) as Item[];
    // With a file and words, tools that match both come first.
    const both = typed.filter((x) => forFile.includes(x));
    return [...both, ...forFile.filter((x) => !both.includes(x))];
  }, [q, file, kind, all]);

  const open = (path: string) => {
    if (file) setPendingFile(file);
    navigate('/' + path);
  };
  const speak = () => {
    if (listening) return speech.current?.stop();
    const Ctor = speechCtor();
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = 'en-US';
    r.interimResults = true;
    r.onresult = (e) =>
      setQ(Array.from(e.results, (x) => x[0].transcript).join(' '));
    r.onend = r.onerror = () => setListening(false);
    speech.current = r;
    setListening(true);
    r.start();
  };
  useEffect(() => () => speech.current?.stop(), []);

  return (
    <div
      className={`ask press${over ? ' over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
      }}
    >
      <div className="ask-row">
        <Icon icon="tabler:search" width={24} className="ask-glass" />
        <input
          className="ask-input"
          value={q}
          aria-label="Type what you need to do"
          placeholder="Type a job, like: make this PDF smaller"
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && hits[0] && open(hits[0].path)}
        />
        {canSpeak && (
          <button
            className={`tactile ask-btn${listening ? ' on' : ''}`}
            aria-label={listening ? 'Stop listening' : 'Say it'}
            aria-pressed={listening}
            onClick={speak}
          >
            <Icon
              icon={listening ? 'tabler:player-stop' : 'tabler:microphone'}
              width={22}
            />
          </button>
        )}
        <button
          className="tactile ask-btn ask-file"
          onClick={() => picker.current?.click()}
        >
          <Icon icon="tabler:paperclip" width={22} />
          <span>{file ? 'Change file' : 'Add a file'}</span>
        </button>
        <input
          ref={picker}
          type="file"
          hidden
          onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
        />
      </div>

      {file && (
        <p className="ask-file-line">
          <Icon icon="tabler:file" width={18} />
          <span className="ask-file-name">{file.name}</span>
          <button className="ask-clear" onClick={() => setFile(null)}>
            Remove
          </button>
        </p>
      )}

      {hits.length > 0 ? (
        <ul className="ask-hits anim-pop">
          {hits.map((h) => (
            <li key={h.path}>
              <button onClick={() => open(h.path)}>
                <span
                  className="tile"
                  style={{ ['--cat' as string]: catColour(h.type) }}
                >
                  <Icon icon={h.icon} width={16} />
                </span>
                <span className="ask-hit-name">{h.name}</span>
                <span className="ask-hit-desc">{h.desc}</span>
                <Icon icon="tabler:arrow-right" width={18} />
              </button>
            </li>
          ))}
        </ul>
      ) : q.trim() || file ? (
        <p className="ask-none">
          Nothing fits yet. <Link to="/tools">See every free tool</Link>, or ask
          us for it in “What should we build next?”.
        </p>
      ) : (
        <div className="ask-try">
          {TRY.map((s) => (
            <button key={s} className="chip" onClick={() => setQ(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      <p className="mono ask-note">
        <span className="dot" />{' '}
        {listening
          ? 'Listening. Your browser’s speech service hears this.'
          : 'Free, no sign-up. Your files stay on this device'}
      </p>
    </div>
  );
}

export default function Home() {
  const all = useToolList();
  const mine = useMemo(() => {
    const paths = [
      ...new Set([...getBookmarkedToolPaths(), ...recentTools()])
    ].slice(0, 6);
    return paths
      .map((p) => all.find((x) => x.path === p))
      .filter(Boolean) as Item[];
  }, [all]);

  return (
    <div className="home">
      <Helmet>
        <title>
          Safari Tech Lab - free tools and apps for safari operators
        </title>
        <link rel="canonical" href={SITE + '/'} />
      </Helmet>

      <section className="home-ask">
        <h1 className="display home-title">
          What is on your desk <span className="mark">today?</span>
        </h1>
        <Ask all={all} />
        {mine.length > 0 && (
          <div className="home-mine">
            <span className="mono">Yours</span>
            {mine.map((m) => (
              <Link
                key={m.path}
                to={'/' + m.path}
                className="tactile home-mine-link"
              >
                <span
                  className="tile"
                  style={{ ['--cat' as string]: catColour(m.type) }}
                >
                  <Icon icon={m.icon} width={16} />
                </span>
                {m.name}
              </Link>
            ))}
          </div>
        )}
      </section>

      <Rail />

      <ReadyNow />
      <RunForYou />

      <section id="apps" className="home-sec">
        <h2 className="h2">Apps for safari businesses</h2>
        <div className="app-grid">
          {homeApps.live.map((a) => (
            <a
              key={a.id}
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="tactile app-card"
            >
              <span className="tile" style={{ ['--cat' as string]: a.colour }}>
                <Icon icon={a.icon} width={16} />
              </span>
              <span className="app-text">
                <span className="app-name">{a.name}</span>
                <span className="app-line">{a.line}</span>
              </span>
              <Icon
                icon="tabler:arrow-up-right"
                width={18}
                className="app-go"
              />
            </a>
          ))}
        </div>
        <span className="mono home-next">Coming first: put your name down</span>
        <div className="app-grid">
          {homeApps.first.map((a) => (
            <a key={a.id} href={a.url} className="tactile app-card">
              <span className="tile" style={{ ['--cat' as string]: a.colour }}>
                <Icon icon={a.icon} width={16} />
              </span>
              <span className="app-text">
                <span className="app-name">{a.name}</span>
                <span className="app-line">
                  {a.line.replace(' Coming first.', '')}
                </span>
              </span>
              <Icon
                icon="tabler:arrow-up-right"
                width={18}
                className="app-go"
              />
            </a>
          ))}
        </div>
      </section>

      <section id="free" className="home-sec">
        <h2 className="h2">Free tools, by the job</h2>
        <div className="job-grid">
          {JOBS.map((j) => (
            <div key={j.id} className="job">
              <Link to={`/jobs/${j.id}`} className="job-head">
                <span
                  className="tile"
                  style={{ ['--cat' as string]: j.colour }}
                >
                  <Icon icon={j.icon} width={16} />
                </span>
                <span className="job-name">{j.name}</span>
                <span className="mono job-count">{j.tools.length}</span>
              </Link>
              <ul>
                {j.tools.slice(0, 4).map((p) => {
                  const x = all.find((y) => y.path === p);
                  return (
                    x && (
                      <li key={p}>
                        <Link to={'/' + p}>{x.name}</Link>
                      </li>
                    )
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <Link to="/tools" className="press btn home-all">
          <Icon icon="tabler:tools" width={20} /> All {tools.length} free tools
        </Link>
      </section>
    </div>
  );
}
