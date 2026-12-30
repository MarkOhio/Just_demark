import { useEffect, useRef, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './lib/context';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Detail from './pages/Detail';
import About from './pages/About';
import Support from './pages/Support';
import { Terms, Cookies, Privacy } from './pages/Legal';
import CookieBanner from './components/CookieBanner';
import VantaBackground from './components/VantaBackground';
import { track } from './lib/analytics';
import { routeMeta } from './seo';
import { useReveal } from './lib/reveal';

function Shell() {
  const { pathname } = useLocation(); const nav = useNavigate();
  const { projects, setQuery, setFilter, query, consent } = useApp();
  const consentKey = consent?.ts ?? '';
  useEffect(() => { track('page_view', { route: pathname }); }, [pathname, consentKey]);
  const [menu, setMenu] = useState(false); const [search, setSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  useReveal();
  useEffect(() => {
    if (!search) return;
    const close = (e: PointerEvent) => { if (!searchRef.current?.contains(e.target as Node)) setSearch(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [search]);
  useEffect(() => { setMenu(false); setSearch(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }, [pathname]);
  useEffect(() => { document.title = routeMeta(pathname, { projects, extras: {}, socials: [] }).title; }, [pathname, projects]);

  const section = pathname === '/' ? 'home' : pathname.split('/')[1];
  const active = (k: string) => (section === k || (k === 'explore' && section === 'projects') ? ' active' : '');
  const slug = pathname.startsWith('/projects/') ? pathname.split('/')[2] : '';
  const names: Record<string, string> = { explore: 'Explore', about: 'About', support: 'Support', terms: 'Terms & conditions', cookies: 'Cookies', privacy: 'Privacy policy' };
  const crumb = section === 'projects' ? projects.find((p) => p.slug === slug)?.name ?? 'Project' : names[section] ?? 'Page';

  return (
    <>
      <VantaBackground />
      <header className={'topbar' + (menu ? ' menu-open' : '')} id="topbar">
        <Link className="brand" to="/"><span className="brand-mark"><img src="/logo.png" alt="DEMARK Logo" /></span><span>DEMARK</span></Link>
        <nav className="navlinks" aria-label="Main navigation" key={pathname}>
          <button className={active('home').trim()} onClick={() => nav('/')}>Discover</button>
          <button className={active('explore').trim()} onClick={() => nav('/explore')}>Explore</button>
          <button className={active('about').trim()} onClick={() => nav('/about')}>About</button>
        </nav>
        <div className="nav-actions">
          <div ref={searchRef} className={'global-search' + (search ? ' open' : '')}>
            <button className="icon-btn search-toggle" onClick={() => setSearch((s) => !s)} aria-label="Search projects"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg></button>
            <input type="search" placeholder="Search projects…" value={query} onChange={(e) => { setQuery(e.target.value); setFilter('All'); if (e.target.value.trim()) nav('/explore'); }} />
          </div>
          <button className="support-nav" onClick={() => nav('/support')}>Support</button>
          <button className="icon-btn menu-btn" aria-label="Open navigation" onClick={() => setMenu((m) => !m)}>☰</button>
        </div>
      </header>
      <main className="wrap">
        {pathname !== '/' && <div className="breadcrumb" aria-label="Breadcrumb"><Link to="/">Homepage</Link><span className="crumb-slash">/</span><span className="crumb-current">{crumb}</span></div>}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/projects/:slug" element={<Detail />} />
          <Route path="/about" element={<About />} />
          <Route path="/support" element={<Support />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/cookies" element={<Cookies />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<section className="page active"><p className="muted">Page not found.</p></section>} />
        </Routes>
      </main>
      <nav className="mobile-bottom">
        <button className={active('home').trim()} onClick={() => nav('/')}>Discover</button>
        <button className={active('explore').trim()} onClick={() => nav('/explore')}>Explore</button>
        <button className={active('about').trim()} onClick={() => nav('/about')}>About</button>
        <button className={active('support').trim()} onClick={() => nav('/support')}>Support</button>
      </nav>
      <footer><div className="wrap footer-inner"><span className="f-copy">© 2026 DEMARK · A home for useful digital things.</span><span className="f-built">Built by Mark · <Link to="/support">Support independent development</Link></span><span className="f-links"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/cookies">Cookies</Link><Link to="/about#cookies">Cookie preferences</Link></span></div></footer>
      <CookieBanner />
    </>
  );
}

export default function App() { return <AppProvider><Shell /></AppProvider>; }
