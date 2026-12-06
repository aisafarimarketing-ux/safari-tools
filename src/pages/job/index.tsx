import { Link, Navigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Icon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import { tools } from '../../tools';
import { validNamespaces } from '../../i18n';
import { appsById, catColour } from '../../lib/safari';
import { JOBS } from '../../lib/jobs';
import '../tools-by-category/tools.css';

const SITE = import.meta.env.VITE_SITE_URL || 'https://safaritechlab.com';

// /jobs/:jobId - the free tools for one desk job, then the apps that take the job further.
export default function JobPage() {
  const { jobId } = useParams();
  const { t } = useTranslation(validNamespaces);
  const job = JOBS.find((j) => j.id === jobId);
  if (!job) return <Navigate to="/tools" replace />;
  const list = job.tools
    .map((p) => tools.find((x) => x.path === p))
    .filter(Boolean);

  return (
    <div className="dir">
      <Helmet>
        <title>{`${job.name}: free tools for safari operators | Safari Tech Lab`}</title>
        <link rel="canonical" href={`${SITE}/jobs/${job.id}`} />
      </Helmet>
      <div className="dir-head anim-rise">
        <span className="mono">
          <Link to="/">Home</Link> / At your desk
        </span>
        <h1 className="display dir-title">{job.name}</h1>
        <p className="dir-sub">
          {job.line} {list.length} free tools. Files stay on your device.
        </p>
      </div>
      <section className="dir-cat">
        <div className="dir-grid">
          {list.map((x, n) => (
            <Link
              key={x!.path}
              to={'/' + x!.path}
              className="tactile tool-card anim-rise"
              style={{ animationDelay: `${Math.min(n * 30, 300)}ms` }}
            >
              <span
                className="tile"
                style={{ ['--cat' as string]: catColour(x!.type) }}
              >
                <Icon icon={x!.icon} width={16} />
              </span>
              <span className="tool-text">
                <span className="tool-name">{t(x!.name)}</span>
                <span className="tool-desc">{t(x!.shortDescription)}</span>
              </span>
              <Icon icon="tabler:arrow-up-right" width={18} />
            </Link>
          ))}
        </div>
      </section>
      <section className="dir-cat">
        <div className="dir-cat-head">
          <h2 className="dir-cat-title">When the job gets bigger</h2>
        </div>
        <div className="app-grid">
          {appsById(job.apps).map((a) => (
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
      </section>
    </div>
  );
}
