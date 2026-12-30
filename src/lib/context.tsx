import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { fetchProjects } from './api';
import type { Project } from './types';
import { seed } from './seed';
import { Consent, Prefs, getConsent, saveConsent } from './analytics';

interface Ctx {
  projects: Project[]; loading: boolean; error: string | null;
  saved: string[]; isSaved: (slug: string) => boolean; toggleSaved: (slug: string) => void;
  query: string; setQuery: (q: string) => void; filter: string; setFilter: (f: string) => void;
  toast: (m: string) => void; refresh: () => Promise<void>; announce: () => void; version: number;
  consent: Consent | null; consentReady: boolean; setConsent: (prefs: Prefs) => void;
  modal: { title: string; body: ReactNode } | null; openModal: (title: string, body: ReactNode) => void; closeModal: () => void;
  preview: ReactNode | null; openPreview: (n: ReactNode) => void; closePreview: () => void;
}
const C = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(C);

export function AppProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(() => seed.projects);
  const [loading, setLoading] = useState(projects.length === 0);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [consent, setConsentState] = useState<Consent | null>(null); const [consentReady, setConsentReady] = useState(false);
  const last = useRef(Date.now());
  const [saved, setSaved] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [modal, setModal] = useState<Ctx['modal']>(null);
  const [preview, setPreview] = useState<ReactNode | null>(null);
  const [toastMsg, setToastMsg] = useState('');
  const [toastShow, setToastShow] = useState(false);
  const timer = useRef<number>();

  useEffect(() => {
    fetchProjects().then((d) => { setProjects(d); setError(null); }).catch(() => setError("We couldn't load the projects. Please check your internet connection and try again.")).finally(() => setLoading(false));
    try { setSaved(JSON.parse(localStorage.getItem('demarkSaved') || '[]')); } catch { /* ignore */ }
    setConsentState(getConsent()); setConsentReady(true);
  }, []);
  // Keep data fresh: every 2 minutes, when the tab becomes visible, and when the admin (same site) announces a change.
  const refresh = useCallback(async () => {
    try {
      const next = await fetchProjects(); last.current = Date.now();
      setProjects((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next)); setError(null);
      setVersion((v) => v + 1);
    } catch { setError((prev) => prev ?? "We couldn't load the projects. Please check your internet connection and try again."); }
  }, []);
  const announce = useCallback(() => { try { new BroadcastChannel('demark-updates').postMessage('changed'); } catch { /* ignore */ } }, []);
  useEffect(() => {
    const id = window.setInterval(refresh, 120000);
    const vis = () => { if (document.visibilityState === 'visible' && Date.now() - last.current > 30000) refresh(); };
    document.addEventListener('visibilitychange', vis);
    let bc: BroadcastChannel | null = null;
    try { bc = new BroadcastChannel('demark-updates'); bc.onmessage = () => refresh(); } catch { /* ignore */ }
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', vis); bc?.close(); };
  }, [refresh]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setModal(null); setPreview(null); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, []);

  const toast = useCallback((m: string) => {
    setToastMsg(m); setToastShow(true); window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToastShow(false), 2600);
  }, []);
  const toggleSaved = (slug: string) => {
    const next = saved.includes(slug) ? saved.filter((x) => x !== slug) : [...saved, slug];
    setSaved(next);
    try { localStorage.setItem('demarkSaved', JSON.stringify(next)); } catch { /* ignore */ }
    toast(next.includes(slug) ? 'Added to My favourites.' : 'Removed from My favourites.');
  };

  const value: Ctx = {
    projects, loading, error, saved, isSaved: (s) => saved.includes(s), toggleSaved, query, setQuery, filter, setFilter, toast, refresh, announce, version, consent, consentReady,
    setConsent: (p: Prefs) => { setConsentState(saveConsent(p)); toast('Cookie preferences saved.'); },
    modal, openModal: (title, body) => setModal({ title, body }), closeModal: () => setModal(null),
    preview, openPreview: setPreview, closePreview: () => setPreview(null),
  };
  return (
    <C.Provider value={value}>
      {children}
      <div className={'modal-backdrop' + (modal ? ' open' : '')} onClick={(e) => { if (e.target === e.currentTarget) setModal(null); }}>
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
          <div className="modal-head"><h3 id="modalTitle">{modal?.title}</h3><button className="close-modal" onClick={() => setModal(null)} aria-label="Close">×</button></div>
          <div>{modal?.body}</div>
        </div>
      </div>
      <div className={'toast' + (toastShow ? ' show' : '')} role="status">{toastMsg}</div>
      <div className={'preview-overlay' + (preview ? ' open' : '')} onClick={(e) => { if (e.target === e.currentTarget) setPreview(null); }}>
        <button className="preview-close" onClick={() => setPreview(null)} aria-label="Close preview">×</button>
        <div>{preview}</div>
      </div>
    </C.Provider>
  );
}
