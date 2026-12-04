import { Icon } from '@iconify/react';
import { appsFor } from '../lib/safari';

// Relevant Safari Tech Lab apps for this tool's category.
export default function AppPicks({ category }: { category: string }) {
  const apps = appsFor(category);
  return (
    <aside aria-label="From Safari Tech Lab" className="dir-cat">
      <div className="dir-cat-head">
        <h2 className="dir-cat-title">From Safari Tech Lab</h2>
        <a href="https://safaritechlab.com/apps" className="mono dir-all">
          All apps
        </a>
      </div>
      <div className="app-grid">
        {apps.map((a) => (
          <a key={a.id} href={a.url} target="_blank" rel="noopener" className="tactile app-card">
            <span className="tile" style={{ ['--cat' as string]: a.colour }}>
              <Icon icon={a.icon} width={16} />
            </span>
            <span className="app-text">
              <span className="app-name">{a.name}</span>
              <span className="app-line">{a.line}</span>
            </span>
            <Icon icon="tabler:arrow-up-right" width={18} />
          </a>
        ))}
      </div>
    </aside>
  );
}
