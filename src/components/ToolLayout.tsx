import { ReactNode, Suspense, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Icon, IconifyIcon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import { everyTool } from '@tools/index';
import { getI18nNamespaceFromToolCategory } from '../utils/string';
import { ToolCategory } from '@tools/defineTool';
import { FullI18nKey, validNamespaces } from '../i18n';
import { GROUPS, USEFUL, usefulAt } from '../lib/folder';
import { Done } from './Door';
import Loading from './Loading';

const SITE = import.meta.env.VITE_SITE_URL || 'https://safaritechlab.com';

export default function ToolLayout({
  children,
  icon,
  i18n,
  type,
  fullPath
}: {
  icon?: IconifyIcon | string;
  type: ToolCategory;
  fullPath: string;
  children: ReactNode;
  i18n?: {
    name: FullI18nKey;
    description: FullI18nKey;
    shortDescription: FullI18nKey;
  };
}) {
  const { t } = useTranslation(['translation', getI18nNamespaceFromToolCategory(type), ...validNamespaces]);
  const [query, setQuery] = useSearchParams();
  const useful = usefulAt(fullPath);
  //@ts-ignore
  const title: string = useful?.name ?? t(i18n.name);
  //@ts-ignore
  const line: string = useful?.line ?? t(i18n.description);
  const group = GROUPS.find((g) => g.id === useful?.group);
  const others = USEFUL.filter((x) => x.group === useful?.group && x.path !== fullPath).slice(0, 6);
  // A tool that took in a repeat shows it as a tab. The old tool itself runs inside the tab.
  const tab = useful?.tabs?.find(([p]) => p.split('/')[1] === query.get('do')) ?? useful?.tabs?.[0];
  const Other = useMemo(() => (tab && tab[0] !== fullPath ? everyTool.find((x) => x.path === tab[0])?.raw : undefined), [tab, fullPath]);

  const head = (
    <Helmet>
      <title>{`${title}, free | Safari Tech Lab`}</title>
      <meta name="description" content={line} />
      <link rel="canonical" href={`${SITE}/${fullPath}`} />
    </Helmet>
  );
  if (useful?.full)
    return (
      <>
        {head}
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </>
    );
  return (
    <div className="tool-page" style={{ ['--cat' as string]: group?.colour }}>
      {head}
      <header className="ut-head">
        <nav className="ut-crumb" aria-label="You are here">
          <Link to="/tools">Free tools</Link>
          {group && <Link to={`/tools#${group.id}`}>{group.name}</Link>}
        </nav>
        <div className="ut-title">
          <span className="ut-icon" aria-hidden="true">
            <Icon icon={useful?.icon ?? icon ?? 'tabler:tool'} width={34} />
          </span>
          <div>
            <h1>{title}</h1>
            <p>{line}</p>
          </div>
        </div>
        <ul className="ut-tags">
          {useful && <li>You get: {useful.get}</li>}
          <li>Free</li>
          <li>Your files stay on this device</li>
        </ul>
      </header>
      {useful?.tabs && (
        <div className="desk-seg ut-seg" role="group" aria-label="What do you want to do?">
          {useful.tabs.map(([p, label]) => (
            <button key={p} type="button" aria-pressed={p === tab?.[0]} onClick={() => setQuery(p === fullPath ? {} : { do: p.split('/')[1] }, { replace: true })}>
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="tool-body">
        <Suspense fallback={<Loading />}>{Other ? <Other title={tab![1]} /> : children}</Suspense>
      </div>
      <Done />
      {others.length > 0 && (
        <section className="ut-more">
          <h2>More to {group!.name.toLowerCase()}</h2>
          <ul className="ut-list">
            {others.map((x) => (
              <li key={x.path}>
                <Link to={'/' + x.path}>
                  <span className="ut-tile" aria-hidden="true">
                    <Icon icon={x.icon} width={22} />
                  </span>
                  <b>{x.name}</b>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
