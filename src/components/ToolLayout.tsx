import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Icon, IconifyIcon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import ToolHeader from './ToolHeader';
import { getToolsByCategory } from '@tools/index';
import { getI18nNamespaceFromToolCategory } from '../utils/string';
import { ToolCategory } from '@tools/defineTool';
import { FullI18nKey } from '../i18n';
import LeadPanel from './LeadPanel';
import AppPicks from './AppPicks';
import { catColour } from '../lib/safari';
import '../pages/tools-by-category/tools.css';

const SITE = import.meta.env.VITE_SITE_URL || 'https://tools.safaritechlab.com';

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
  const { t } = useTranslation(['translation', getI18nNamespaceFromToolCategory(type)]);
  //@ts-ignore
  const toolTitle: string = t(i18n.name);
  //@ts-ignore
  const toolDescription: string = t(i18n.description);
  const cat = getToolsByCategory([], t).find((c) => c.type === type);
  const others = (cat?.tools ?? []).filter((x) => x.path !== fullPath);

  return (
    <div className="tool-page">
      <Helmet>
        <title>{`${toolTitle} - free, in your browser | Safari Tools`}</title>
        <meta name="description" content={`${toolDescription} Free, no sign-up. Your files stay on your device.`.slice(0, 300)} />
        <link rel="canonical" href={`${SITE}/${fullPath}`} />
      </Helmet>
      <ToolHeader title={toolTitle} description={toolDescription} icon={icon} type={type} path={fullPath} />
      <div className="tool-body">{children}</div>
      <LeadPanel />
      <AppPicks category={type} />
      {others.length > 0 && (
        <section className="dir-cat tool-more">
          <div className="dir-cat-head">
            <span className="tile" style={{ ['--cat' as string]: catColour(type) }}>
              <Icon icon={cat!.icon} width={16} />
            </span>
            <h2 className="dir-cat-title">More {cat!.rawTitle}</h2>
            <Link to={`/categories/${type}`} className="mono dir-all">
              Open
            </Link>
          </div>
          <div className="dir-grid">
            {others.map((x) => (
              <Link key={x.path} to={'/' + x.path} className="tactile tool-card">
                <span className="tile" style={{ ['--cat' as string]: catColour(type) }}>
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
      )}
    </div>
  );
}
