import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import { getToolsByCategory, tools } from '../tools';
import { validNamespaces } from '../i18n';
import { catColour } from '../lib/safari';
import mark from 'assets/stl-mark.svg';
import './shell.css';

function useCategories() {
  const { t } = useTranslation(validNamespaces);
  return useMemo(() => getToolsByCategory([], t), [t]);
}

function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation(validNamespaces);
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const all = useMemo(
    () => tools.map((x) => ({ path: '/' + x.path, name: t(x.name), desc: t(x.shortDescription), icon: x.icon, type: x.type, keys: x.keywords.join(' ') })),
    [t]
  );
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = s ? all.filter((x) => `${x.name} ${x.keys} ${x.type}`.toLowerCase().includes(s)) : all;
    return list.slice(0, 8);
  }, [q, all]);
  useEffect(() => {
    if (open) {
      setQ('');
      setI(0);
      setTimeout(() => input.current?.focus(), 0);
    }
  }, [open]);
  if (!open) return null;
  const go = (p: string) => {
    onClose();
    navigate(p);
  };
  return (
    <div className="palette-backdrop" onClick={onClose}>
      <div className="palette press anim-pop" role="dialog" aria-label="Search tools" onClick={(e) => e.stopPropagation()}>
        <div className="palette-input">
          <Icon icon="tabler:search" width={22} />
          <input
            ref={input}
            value={q}
            placeholder={`Search ${tools.length} free tools`}
            onChange={(e) => {
              setQ(e.target.value);
              setI(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') setI((v) => Math.min(v + 1, hits.length - 1));
              if (e.key === 'ArrowUp') setI((v) => Math.max(v - 1, 0));
              if (e.key === 'Enter' && hits[i]) go(hits[i].path);
              if (e.key === 'Escape') onClose();
            }}
          />
          <span className="kbd">Esc</span>
        </div>
        <ul className="palette-list">
          {hits.map((h, n) => (
            <li key={h.path}>
              <button className={n === i ? 'on' : ''} onMouseEnter={() => setI(n)} onClick={() => go(h.path)}>
                <span className="tile" style={{ ['--cat' as string]: catColour(h.type) }}>
                  <Icon icon={h.icon} width={16} />
                </span>
                <span className="palette-name">{h.name}</span>
                <span className="palette-desc">{h.desc}</span>
              </button>
            </li>
          ))}
          {hits.length === 0 && <li className="palette-empty">No tool matches “{q}”.</li>}
        </ul>
      </div>
    </div>
  );
}

function Sidebar({ onSearch, onNavigate }: { onSearch: () => void; onNavigate?: () => void }) {
  const cats = useCategories();
  return (
    <aside className="side">
      <Link to="/" className="brand" onClick={onNavigate}>
        <img src={mark} alt="" width={34} height={26} />
        <span>Safari Tools</span>
      </Link>
      <button className="side-search tactile" onClick={onSearch}>
        <Icon icon="tabler:search" width={18} />
        <span>Search tools</span>
        <span className="kbd">Ctrl</span>
        <span className="kbd">K</span>
      </button>
      <nav className="side-nav" onClick={onNavigate}>
        <NavLink to="/" end>
          <Icon icon="tabler:home" width={20} /> Home
        </NavLink>
        <NavLink to="/tools">
          <Icon icon="tabler:tools" width={20} /> Free tools
        </NavLink>
        <a href="/#apps">
          <Icon icon="tabler:apps" width={20} /> Our apps
        </a>
        <div className="mono side-label">Tools</div>
        {cats.map((c) => (
          <NavLink key={c.type} to={`/categories/${c.type}`} className="side-cat">
            <span className="tile" style={{ ['--cat' as string]: catColour(c.type) }}>
              <Icon icon={c.icon} width={16} />
            </span>
            <span className="side-cat-name">{c.rawTitle.replace(/ tools$/i, '')}</span>
            <span className="side-count">{c.tools.length}</span>
            <Icon icon="tabler:chevron-right" width={16} />
          </NavLink>
        ))}
      </nav>
      <div className="side-foot">
        <a href="https://safaritechlab.com/privacy">
          <Icon icon="tabler:shield-lock" width={18} /> Privacy
        </a>
        <a href="/licenses">
          <Icon icon="tabler:license" width={18} /> Open source
        </a>
      </div>
    </aside>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  const [search, setSearch] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => setDrawer(false), [pathname]);
  const where = pathname === '/' ? 'Home' : pathname.startsWith('/tools') ? 'Free tools' : pathname.startsWith('/categories') ? 'Category' : 'Tool';

  return (
    <div className="shell">
      <div className="side-wrap">
        <Sidebar onSearch={() => setSearch(true)} />
      </div>
      {drawer && (
        <div className="drawer-backdrop" onClick={() => setDrawer(false)}>
          <div className="drawer anim-pop" onClick={(e) => e.stopPropagation()}>
            <Sidebar onSearch={() => setSearch(true)} onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}
      <div className="main">
        <header className="top">
          <button className="top-menu tactile" aria-label="Menu" onClick={() => setDrawer(true)}>
            <Icon icon="tabler:menu-2" width={22} />
          </button>
          <Link to="/" className="brand top-brand">
            <img src={mark} alt="" width={30} height={23} />
            <span>Safari Tools</span>
          </Link>
          <span className="mono top-where">{where}</span>
          <span className="top-keys">
            <span className="kbd">Ctrl</span>
            <span className="kbd">K</span> <span className="top-hint">search</span>
          </span>
          <span className="top-right">
            <span className="chip top-local">
              <span className="dot" /> Local
            </span>
            <a className="tactile btn-yellow top-apps" href="https://safaritechlab.com/apps">
              Our apps
            </a>
          </span>
        </header>
        <main className="content">{children}</main>
        <footer className="foot">
          <div>
            <strong>Safari Tools by Safari Tech Lab.</strong> Every file is processed in your browser. Nothing is uploaded. We
            count page views and tool uses, never files or people.
          </div>
          <div className="foot-small">Built on OmniTools by Ibrahima Gaye Coulibaly and contributors (MIT licence).</div>
        </footer>
      </div>
      <nav className="tabs" aria-label="Main">
        <NavLink to="/" end>
          <Icon icon="tabler:home" width={24} />
          Home
        </NavLink>
        <NavLink to="/tools">
          <Icon icon="tabler:tools" width={24} />
          Tools
        </NavLink>
        <button className="tabs-search press btn-yellow" aria-label="Search tools" onClick={() => setSearch(true)}>
          <Icon icon="tabler:search" width={26} />
        </button>
        <a href="/#apps">
          <Icon icon="tabler:apps" width={24} />
          Apps
        </a>
        <button onClick={() => setDrawer(true)}>
          <Icon icon="tabler:category" width={24} />
          Browse
        </button>
      </nav>
      <SearchPalette open={search} onClose={() => setSearch(false)} />
    </div>
  );
}
