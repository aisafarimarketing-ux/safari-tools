import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Icon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import { getToolsByCategory } from '../../tools';
import { validNamespaces } from '../../i18n';
import { catColour } from '../../lib/safari';
import './tools.css';

// /tools (every category) and /categories/:categoryName (one category). Same look.
export default function ToolsDirectory() {
  const { categoryName } = useParams();
  const { t } = useTranslation(validNamespaces);
  const [q, setQ] = useState('');
  const all = useMemo(() => getToolsByCategory([], t), [t]);
  const cats = categoryName ? all.filter((c) => c.type === categoryName) : all;
  const s = q.trim().toLowerCase();
  const shown = cats
    .map((c) => ({ ...c, tools: c.tools.filter((x) => !s || `${t(x.name)} ${x.keywords.join(' ')}`.toLowerCase().includes(s)) }))
    .filter((c) => c.tools.length);
  const count = new Set(cats.flatMap((c) => c.tools.map((x) => x.path))).size;
  const title = categoryName && cats[0] ? cats[0].rawTitle.replace(/ tools$/i, '') + ' tools' : 'Free tools';

  return (
    <div className="dir">
      <Helmet title={`${title} | Safari Tech Lab`} />
      <div className="dir-head anim-rise">
        <span className="mono">
          {categoryName ? (
            <>
              <Link to="/tools">Free tools</Link> / {cats[0]?.rawTitle}
            </>
          ) : (
            'Free · in your browser · no sign-up'
          )}
        </span>
        <h1 className="display dir-title">{title}</h1>
        <p className="dir-sub">
          {count} tools. Files stay on your device.
          {categoryName && cats[0]?.description ? ` ${cats[0].description}` : ''}
        </p>
        <label className="dir-filter tactile">
          <Icon icon="tabler:search" width={20} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Filter ${count} tools`} />
        </label>
      </div>
      {shown.map((c, ci) => (
        <section key={c.type} className="dir-cat">
          <div className="dir-cat-head">
            <span className="tile" style={{ ['--cat' as string]: catColour(c.type) }}>
              <Icon icon={c.icon} width={16} />
            </span>
            <h2 className="dir-cat-title">{c.rawTitle}</h2>
            <span className="mono dir-count">{c.tools.length}</span>
            {!categoryName && (
              <Link to={`/categories/${c.type}`} className="mono dir-all">
                Open
              </Link>
            )}
          </div>
          <div className="dir-grid">
            {c.tools.map((x, n) => (
              <Link
                key={x.path}
                to={'/' + x.path}
                className="tactile tool-card anim-rise"
                style={{ animationDelay: `${Math.min(ci * 40 + n * 30, 400)}ms` }}
              >
                <span className="tile" style={{ ['--cat' as string]: catColour(c.type) }}>
                  <Icon icon={x.icon} width={16} />
                </span>
                <span className="tool-text">
                  <span className="tool-name">{t(x.name)}</span>
                  <span className="tool-desc">{t(x.shortDescription)}</span>
                </span>
                <Icon icon="tabler:arrow-up-right" width={18} />
              </Link>
            ))}
          </div>
        </section>
      ))}
      {shown.length === 0 && <p className="dir-sub">No tool matches “{q}”.</p>}
    </div>
  );
}
