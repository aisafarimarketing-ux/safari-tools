import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon, IconifyIcon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import { getToolsByCategory } from '@tools/index';
import { isBookmarked, toggleBookmarked } from '@utils/bookmark';
import { validNamespaces } from '../i18n';
import { catColour } from '../lib/safari';

interface ToolHeaderProps {
  title: string;
  description: string;
  icon?: IconifyIcon | string;
  type: string;
  path: string;
}

export default function ToolHeader({ icon, title, description, type, path }: ToolHeaderProps) {
  const { t } = useTranslation(validNamespaces);
  const [saved, setSaved] = useState<boolean>(isBookmarked(path));
  const cat = getToolsByCategory([], t).find((c) => c.type === type);
  return (
    <header className="tool-head anim-rise">
      <span className="mono tool-crumbs">
        <Link to="/tools">Free tools</Link> / <Link to={`/categories/${type}`}>{cat?.rawTitle}</Link> / {title}
      </span>
      <div className="tool-head-row">
        {icon && (
          <span className="tool-head-icon press wiggle" style={{ background: catColour(type) }}>
            <Icon icon={icon} width={34} />
          </span>
        )}
        <div className="tool-head-text">
          <h1 className="tool-head-title">{title}</h1>
          <p className="tool-head-desc">{description}</p>
        </div>
        <button
          className={`tactile tool-save${saved ? ' on' : ''}`}
          aria-pressed={saved}
          aria-label={saved ? 'Remove from saved tools' : 'Save this tool'}
          onClick={() => {
            toggleBookmarked(path);
            setSaved(!saved);
          }}
        >
          <Icon icon={saved ? 'tabler:star-filled' : 'tabler:star'} width={20} />
        </button>
      </div>
      <span className="mono tool-local">
        <span className="dot" /> Runs in your browser · nothing is uploaded
      </span>
    </header>
  );
}
