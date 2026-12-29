import { ReactNode, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import mark from 'assets/stl-mark.svg';
import { usefulAt } from '../lib/folder';
import Door from './Door';
import 'pages/tools/desk/desk.css';
import './useful.css';

const SITE = 'https://safaritechlab.com';

// The same frame as safaritechlab.com: one header, the page, one footer. "Home" and the apps live on the main site.
export default function Shell({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
    else setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 60);
  }, [pathname, hash]);
  if (usefulAt(pathname)?.full)
    return (
      <div className="us us-full">
        <main id="page">{children}</main>
        <Door />
      </div>
    );
  const wall = pathname === '/tools'; // one screen: no footer below, its links stand in the page itself
  return (
    <div className={wall ? 'us us-full us-wall' : 'us'}>
      <a className="us-skip" href="#page">
        Skip to the page
      </a>
      <header className="us-top">
        <a href="/" className="brand" aria-label="Safari Tech Lab, home">
          <img src={mark} alt="" width={52} height={40} />
          <span>Safari Tech Lab</span>
        </a>
        <nav aria-label="Main">
          <a href={`${SITE}/products`} className="us-wide">
            Our apps
          </a>
          <NavLink to="/tools">Free tools</NavLink>
          <NavLink to="/my-company">My company</NavLink>
        </nav>
      </header>
      <main id="page" className="us-page">
        {children}
      </main>
      {!wall && (
      <footer className="us-foot">
        <p>
          <strong>Your files stay on your device.</strong> The tools work inside your browser. We count how often a tool is used, never who used it on which file.
        </p>
        <nav aria-label="Footer">
          <Link to="/tools">Free tools</Link>
          <a href={`${SITE}/products`}>Our apps</a>
          <a href={`${SITE}/enquiry`}>Talk to us</a>
          <a href={`${SITE}/privacy`}>Privacy</a>
          <a href={`${SITE}/terms`}>Terms</a>
          <a href="/licenses">Licences</a>
        </nav>
      </footer>
      )}
      <Door />
    </div>
  );
}
