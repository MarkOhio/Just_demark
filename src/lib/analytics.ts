import { supabase } from './supabase';

export interface Prefs { visits: boolean; pages: boolean; projects: boolean; sources: boolean }
export interface Consent extends Prefs { v: number; ts: string }
export const ALL: Prefs = { visits: true, pages: true, projects: true, sources: true };
export const NONE: Prefs = { visits: false, pages: false, projects: false, sources: false };
const KEY = 'demarkConsent';

export function getConsent(): Consent | null {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!j) return null;
    if ('analytics' in j) { const x = !!j.analytics; return { visits: x, pages: x, projects: x, sources: x, v: 2, ts: j.ts }; } // older single-switch choice
    return j as Consent;
  } catch { return null; }
}
export function saveConsent(p: Prefs): Consent {
  const c: Consent = { visits: p.visits, pages: p.pages, projects: p.projects, sources: p.sources, v: 2, ts: new Date().toISOString() };
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* ignore */ }
  try {
    if (!c.visits) sessionStorage.removeItem('demarkSid');
    if (!c.visits && !c.sources) sessionStorage.removeItem('demarkStarted');
  } catch { /* ignore */ }
  return c;
}

const SOURCES: [RegExp, string][] = [
  [/google\./, 'Google'], [/bing\.com|duckduckgo|yahoo\./, 'Other search'], [/facebook\.com|fb\.com/, 'Facebook'], [/instagram\./, 'Instagram'],
  [/(^|\.)t\.co$|twitter\.com|(^|\.)x\.com$/, 'X / Twitter'], [/whatsapp|wa\.me/, 'WhatsApp'], [/linkedin\.|lnkd\.in/, 'LinkedIn'],
  [/github\./, 'GitHub'], [/youtube\.|youtu\.be/, 'YouTube'], [/(^|\.)t\.me$|telegram/, 'Telegram'], [/reddit\./, 'Reddit'],
];
function origin(): { referrer: string | null; source: string } {
  const utm = new URLSearchParams(location.search).get('utm_source');
  let host = '';
  try { host = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch { /* no referrer */ }
  if (utm) return { referrer: host || null, source: utm.slice(0, 60) };
  if (!host || host === location.hostname) return { referrer: null, source: 'Direct' };
  const hit = SOURCES.find(([re]) => re.test(host));
  return { referrer: host.slice(0, 200), source: hit ? hit[1] : host.slice(0, 60) };
}
function sid() {
  let s = sessionStorage.getItem('demarkSid');
  if (!s) { s = crypto.randomUUID(); sessionStorage.setItem('demarkSid', s); }
  return s;
}
function send(event_name: string, extra: Record<string, unknown>) {
  supabase?.from('analytics_events').insert({ event_name, consent: true, ...extra }).then(() => undefined, () => undefined);
}

/** Records an anonymous event, but only the kinds the visitor switched on after choosing their cookie preferences. */
export function track(event_name: string, extra: { route?: string; project_id?: string } = {}) {
  try {
    const c = getConsent();
    if (!supabase || !c) return;                                  // no choice made yet: nothing is recorded
    const route = (extra.route ?? location.pathname).slice(0, 300);
    const session_id = c.visits ? sid() : null;                   // random per-tab ID, only if "visit counts" is on
    if ((c.visits || c.sources) && !sessionStorage.getItem('demarkStarted')) {
      sessionStorage.setItem('demarkStarted', '1');
      send('session_start', { route, session_id, ...(c.sources ? { ...origin(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone?.slice(0, 60) ?? null } : {}) });
    }
    const allowed = event_name === 'page_view' ? c.pages : (event_name === 'project_view' || event_name === 'outbound_click') ? c.projects : false;
    if (allowed) send(event_name, { route, session_id, project_id: extra.project_id ?? null });
  } catch { /* never break the site for analytics */ }
}
