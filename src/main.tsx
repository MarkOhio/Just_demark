import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { seed } from './lib/seed';
import './styles/global.css';
import './styles/motion.css';

// Pages built by scripts/prerender.mjs carry their data in a JSON block, so the browser renders exactly what the server did.
const dataEl = document.getElementById('__DEMARK_DATA__');
if (dataEl) { try { const d = JSON.parse(dataEl.textContent || '{}'); seed.projects = d.projects ?? []; seed.extras = d.extras ?? {}; seed.socials = d.socials ?? []; } catch { /* fall back to client rendering */ } }
const root = document.getElementById('root')!;
const app = <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>;
if (dataEl && root.hasChildNodes()) hydrateRoot(root, app); else createRoot(root).render(app);
