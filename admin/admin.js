const SB_URL = 'https://rrarvdjrkiepwuqfzpyk.supabase.co';
const SB_KEY = 'sb_publishable_OGYEUNy92Lvr2Z7Zj77HQg__G0eg0EV'; // public key; security comes from RLS
const sb = supabase.createClient(SB_URL, SB_KEY);

const $ = (s) => document.querySelector(s);
const esc = (s = '') => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const isHttps = (u) => /^https:\/\//i.test(u);
// Cleans pasted links: strips invisible characters/spaces and adds https:// when the scheme is missing.
const fixUrl = (v) => { v = String(v).replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '').trim(); return v && !/^[a-z][a-z0-9+.-]*:/i.test(v) ? 'https://' + v.replace(/^\/+/, '') : v; };
const day = (s) => (s || '').slice(0, 10);
const ytId = (u) => { u = (u || '').trim(); if (/^[\w-]{11}$/.test(u)) return u; const m = u.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/); return m ? m[1] : null; };
let toastT; const toast = (m, ms = 3200) => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); };
const MAX_UPLOAD_MB = 50;   // Supabase Free plan limit per file. Raise this number if you upgrade the plan.
const fmtMB = (b) => (b / 1048576).toFixed(1) + ' MB';
function setProg(id, pct, label, state) {
  const el = $('#' + id); if (!el) return; el.hidden = false; el.classList.toggle('done', state === 'done'); el.classList.toggle('err', state === 'err');
  el.querySelector('i').style.width = pct + '%'; el.querySelector('span').textContent = label;
}
const progHtml = (id) => `<div class="prog" id="${id}" hidden aria-live="polite"><b><i></i></b><span></span></div>`;
// Uploads with a real progress percentage (the normal library call cannot report progress).
async function uploadObject(bucket, path, blob, onProg) {
  const { data: { session } } = await sb.auth.getSession(); if (!session) throw new Error('Please sign in again.');
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest(); const fd = new FormData(); fd.append('cacheControl', '31536000'); fd.append('', blob);
    x.open('POST', `${SB_URL}/storage/v1/object/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`);
    x.setRequestHeader('Authorization', 'Bearer ' + session.access_token); x.setRequestHeader('apikey', SB_KEY);
    x.upload.onprogress = (e) => { if (e.lengthComputable) onProg && onProg(Math.round((e.loaded / e.total) * 100), e.loaded, e.total); };
    x.onload = () => { if (x.status >= 200 && x.status < 300) return resolve(); let m = 'Upload failed (' + x.status + ')'; try { const j = JSON.parse(x.responseText); m = j.message || j.error || m; } catch { /* keep */ } reject(new Error(m)); };
    x.onerror = () => reject(new Error('Network problem while uploading. Check your connection and try again.'));
    x.send(fd);
  });
}
let UP = 0;
const setUp = (d) => { UP += d; const b = $('#saveBtn'); if (b) { b.disabled = UP > 0; b.textContent = UP > 0 ? 'Uploading image…' : 'Save project'; } };
const flagField = (form, name, msg) => { const el = form.elements[name]; if (el) { el.classList.add('bad'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); } toast(msg); };
const openModal = (title, html) => { $('#mTitle').textContent = title; $('#mBody').innerHTML = html; $('#overlay').classList.add('open'); };
const closeModal = () => { $('#overlay').classList.remove('open'); $('#mBody').innerHTML = ''; };

const DEFAULT_OPTS = {
  types: ['Website', 'App', 'Template'], categories: ['Utility', 'Education', 'Commerce', 'Restaurant', 'E-commerce'],
  platforms: ['Web', 'Android', 'iOS', 'Windows', 'Mac', 'Cross-platform'],
  action_labels: ['Visit site', 'Download', 'Get yours now', 'Collaborate', 'Sponsor', 'Support'], secondary_labels: ['Collaborate', 'Sponsor', 'Support', 'Learn more'],
};
let bc = null; try { bc = new BroadcastChannel('demark-updates'); } catch { /* ignore */ }
const announce = () => { try { bc && bc.postMessage('changed'); } catch { /* ignore */ } };
const ICONS = {"facebook": {"label": "Facebook", "svg": "<path d=\"M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z\" fill=\"currentColor\" stroke=\"none\"/>"}, "instagram": {"label": "Instagram", "svg": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5.5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.4\" cy=\"6.6\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/>"}, "whatsapp": {"label": "WhatsApp", "svg": "<path d=\"M3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 8 19.3z\"/><path d=\"M9 8.5c0 3.5 3 6.5 6.5 6.5l1.2-1.5-2-1-1 .7c-.9-.4-1.7-1.2-2.1-2.1l.7-1-1-2z\" fill=\"currentColor\" stroke=\"none\"/>"}, "linkedin": {"label": "LinkedIn", "svg": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"3.5\"/><circle cx=\"8\" cy=\"8\" r=\"1.2\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"7\" y=\"10.5\" width=\"2\" height=\"6.5\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M11.5 10.5h2v1c.4-.7 1.2-1.2 2.3-1.2 2 0 2.7 1.2 2.7 3.2V17h-2v-3.2c0-1-.3-1.6-1.2-1.6-.9 0-1.6.6-1.6 1.8V17h-2z\" fill=\"currentColor\" stroke=\"none\"/>"}, "indeed": {"label": "Indeed", "svg": "<circle cx=\"12.5\" cy=\"5\" r=\"2\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M10.5 9.5h3.2V18c0 2-1.2 3-3.2 3\" stroke-width=\"3\"/>"}, "github": {"label": "GitHub", "svg": "<path d=\"M12 .3C5.4.3 0 5.7 0 12.3c0 5.3 3.4 9.8 8.2 11.4.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.200v3.300c0 .3.2.7.8.6A12 12 0 0 0 24 12.300C24 5.7 18.6.3 12 .3z\" fill=\"currentColor\" stroke=\"none\"/>"}, "reddit": {"label": "Reddit", "svg": "<ellipse cx=\"12\" cy=\"14\" rx=\"8\" ry=\"5.5\"/><path d=\"M12 8.5l1-4.2 4 1\"/><circle cx=\"18.2\" cy=\"5.6\" r=\"1.2\"/><circle cx=\"4.4\" cy=\"11.4\" r=\"1.6\"/><circle cx=\"19.6\" cy=\"11.4\" r=\"1.6\"/><circle cx=\"9\" cy=\"13.5\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15\" cy=\"13.5\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M9.5 16.5c1.5 1 3.5 1 5 0\"/>"}, "discord": {"label": "Discord", "svg": "<path d=\"M7 6c3-1.3 7-1.3 10 0l2.2 11c-2 1.6-4 2-5 2l-1-1.500h-3.400L9 19c-1 0-3-.4-5-2z\"/><circle cx=\"9.5\" cy=\"12.5\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"14.5\" cy=\"12.5\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/>"}, "telegram": {"label": "Telegram", "svg": "<path d=\"M21 4L3 11l6 2 2 6 3-4 5 4z\"/><path d=\"M9 13L21 4\"/>"}, "youtube": {"label": "YouTube", "svg": "<rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"4.5\"/><path d=\"M10 9l5 3-5 3z\" fill=\"currentColor\" stroke=\"none\"/>"}, "x": {"label": "X / Twitter", "svg": "<path d=\"M5 4l14 16M19 4L5 20\" stroke-width=\"2.2\"/>"}, "tiktok": {"label": "TikTok", "svg": "<path d=\"M14 4v10.500a3.5 3.5 0 1 1-3.5-3.500M14 4c0 2.5 2 4 4.5 4\"/>"}, "snapchat": {"label": "Snapchat", "svg": "<path d=\"M12 3c3 0 5 2 5 5v3l2 2-2 1c0 2 2 3 3 3-1 1-3 1-4 1l-1 2-3-1-3 1-1-2c-1 0-3 0-4-1 1 0 3-1 3-3l-2-1 2-2V8c0-3 2-5 5-5z\"/>"}, "pinterest": {"label": "Pinterest", "svg": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M11 20l1.8-7.500M10 10c1-2.5 5-2 5 1s-3 3.5-4 1.5\"/>"}, "twitch": {"label": "Twitch", "svg": "<path d=\"M5 3h15v10l-4 4h-4l-3 3v-3H5z\"/><path d=\"M11 7v4M15 7v4\"/>"}, "medium": {"label": "Medium", "svg": "<circle cx=\"7.5\" cy=\"12\" r=\"4.5\"/><ellipse cx=\"16\" cy=\"12\" rx=\"2.5\" ry=\"4.5\"/><path d=\"M21 7.500v9\"/>"}, "email": {"label": "Email", "svg": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2.5\"/><path d=\"M3.5 7l8.5 6 8.5-6\"/>"}, "website": {"label": "Website", "svg": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><ellipse cx=\"12\" cy=\"12\" rx=\"4\" ry=\"9\"/><path d=\"M3 12h18\"/>"}, "phone": {"label": "Phone", "svg": "<path d=\"M6 3l3 1 1 4-2 1.500a11 11 0 0 0 6.5 6.500L16 14l4 1 1 3c-1 2-3 3-5 3C9 21 3 15 3 8c0-2 1-4 3-5z\"/>"}};
const iconSvg = (k, size = 20) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(ICONS[k] || ICONS.website).svg}</svg>`;
const S = { tab: 'overview', user: null, projects: [], reviews: [], releases: [], subs: [], socials: [], q: '', opts: null, an: null, days: 30, payments: [], secrets: [], menuOpen: false };

/* ---------- Auth ---------- */
function loginView(msg = '') {
  $('#app').innerHTML = `<div class="login"><form class="panel" id="loginForm"><div><div class="eyebrow">DEMARK / ADMIN</div><h2>Sign in</h2></div>
  <div><label for="em">Email</label><input id="em" type="email" required autocomplete="username"></div>
  <div><label for="pw">Password</label><input id="pw" type="password" required autocomplete="current-password"></div>
  <div class="err" id="loginErr">${esc(msg)}</div><button class="btn primary">Sign in</button></form></div>`;
  $('#loginForm').onsubmit = async (e) => {
    e.preventDefault();
    const { error } = await sb.auth.signInWithPassword({ email: $('#em').value.trim(), password: $('#pw').value });
    if (error) { $('#loginErr').textContent = 'Sign-in failed. Check your details.'; return; }
    boot();
  };
}
async function boot() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return loginView();
  // Server-side authority is RLS (is_admin()); this check only decides what UI to show.
  const { data } = await sb.from('admin_users').select('role').eq('user_id', session.user.id).eq('active', true).maybeSingle();
  if (!data) { await sb.auth.signOut(); return loginView('This account is not authorised as an admin.'); }
  S.user = session.user; await loadAll(); render();
}
async function loadAll() {
  const [p, r, rel, n, s, o, pay, sec] = await Promise.all([
    sb.from('projects').select('*').order('created_at', { ascending: false }),
    sb.from('project_reviews').select('*, projects(name)').order('created_at', { ascending: false }),
    sb.from('project_releases').select('*, projects(name)').order('release_date', { ascending: false }),
    sb.from('newsletter_subscribers').select('*').order('created_at', { ascending: false }),
    sb.from('social_links').select('*').order('display_order'),
    sb.from('site_settings').select('value').eq('key', 'options').maybeSingle(),
    sb.from('payments').select('*, projects(name)').order('created_at', { ascending: false }).limit(50),
    sb.from('project_secrets').select('project_id,paid_file_path,paid_file_url'),
  ]);
  [p, r, rel, n, s, o, pay, sec].forEach((x) => x.error && toast('Load error: ' + x.error.message));
  S.projects = p.data || []; S.reviews = r.data || []; S.releases = rel.data || []; S.subs = n.data || []; S.socials = s.data || [];
  S.opts = { ...DEFAULT_OPTS, ...(o.data?.value || {}) }; S.payments = pay.data || []; S.secrets = sec.data || [];
}

/* ---------- Views ---------- */
const TABS = [['overview', 'Overview'], ['analytics', 'Analytics'], ['projects', 'Projects'], ['releases', "What's new"], ['reviews', 'Reviews'], ['newsletter', 'Newsletter'], ['social', 'Social links'], ['paid', 'Paid downloads'], ['options', 'Dropdowns']];
function render() {
  const views = { overview: vOverview, analytics: vAnalytics, projects: vProjects, releases: vReleases, reviews: vReviews, newsletter: vNewsletter, social: vSocial, options: vOptions, paid: vPaid };
  const curLabel = (TABS.find((t) => t[0] === S.tab) || [])[1] || '';
  $('#app').innerHTML = `<div class="top"><span style="display:flex;gap:10px;align-items:center"><button class="btn small menubtn" data-act="menu" aria-label="Open menu">☰</button><span class="brand">DEMARK · ADMIN</span><span class="curtab">${esc(curLabel)}</span></span><span><span class="muted" style="font-size:12px">${esc(S.user.email)}</span> <button class="btn small" data-act="refresh" title="Refresh now">↻ ${S.stamp ? 'Updated ' + esc(S.stamp) : 'Refresh'}</button> <button class="btn small" data-act="logout">Sign out</button></span></div>
  <div class="dback ${S.menuOpen ? 'open' : ''}" data-act="menu"></div>
  <nav class="drawer ${S.menuOpen ? 'open' : ''}" aria-label="Admin menu"><div class="eyebrow" style="margin:4px 6px 10px">DEMARK · ADMIN</div>${TABS.map(([k, l]) => `<button class="dlink ${S.tab === k ? 'active' : ''}" data-act="tab" data-id="${k}">${l}</button>`).join('')}<div style="flex:1"></div><button class="dlink" data-act="logout">Sign out</button></nav>
  <div class="wrap"><div class="tabs" role="tablist">${TABS.map(([k, l]) => `<button class="${S.tab === k ? 'active' : ''}" data-act="tab" data-id="${k}">${l}</button>`).join('')}</div>${views[S.tab]()}</div><button class="fab" data-act="newProject" aria-label="Add new project" title="Add new project">+</button>`;
}
async function loadAnalytics() {
  const { data, error } = await sb.rpc('analytics_summary', { days: S.days });
  if (error) { S.an = { error: error.message }; } else S.an = data;
  if (S.tab === 'analytics') render();
}
const barList = (rows, lab, val) => { const max = Math.max(1, ...rows.map((r) => r[val]));
  return rows.length ? rows.map((r) => `<div class="bl"><span>${esc(r[lab])}</span><div class="barbg"><i style="width:${Math.round((r[val] / max) * 100)}%"></i></div><b>${r[val]}</b></div>`).join('') : '<p class="muted">No data yet.</p>'; };
function vAnalytics() {
  const a = S.an;
  const range = `<div class="tabs" style="margin:0 0 14px">${[7, 30, 90].map((d) => `<button class="${S.days === d ? 'active' : ''}" data-act="range" data-id="${d}">Last ${d} days</button>`).join('')}</div>`;
  if (!a) return range + '<p class="muted">Loading…</p>';
  if (a.error) return range + `<div class="panel"><p class="muted">Could not load analytics: ${esc(a.error)}</p></div>`;
  const max = Math.max(1, ...a.daily.map((d) => d.views));
  return range + `<p class="muted" style="font-size:12px">Only visitors who allowed each kind of tracking are counted, so real traffic is higher.</p>
  <div class="metrics"><div class="metric"><b>${a.visitors}</b>Visitors</div><div class="metric"><b>${a.page_views}</b>Page views</div><div class="metric"><b>${a.project_views}</b>Project views</div><div class="metric"><b>${a.outbound_clicks}</b>Visit / download clicks</div></div>
  <div class="panel"><h3>Page views per day</h3><div class="days" role="img" aria-label="Page views per day">${a.daily.map((d) => `<div style="height:${Math.max(3, Math.round((d.views / max) * 100))}%" title="${esc(d.day)}: ${d.views} views, ${d.visitors} visitors"></div>`).join('') || '<p class="muted">No data yet.</p>'}</div></div>
  <div class="two"><div class="panel"><h3>Most visited projects</h3>${barList(a.top_projects, 'name', 'views')}</div><div class="panel"><h3>Most clicked (visit / download)</h3>${barList(a.top_clicked, 'name', 'clicks')}</div>
  <div class="panel"><h3>Where visitors come from</h3>${barList(a.top_sources, 'label', 'visitors')}</div><div class="panel"><h3>Visitor regions (from time zone)</h3>${barList(a.top_regions, 'label', 'visitors')}</div></div>
  <div class="panel"><h3>Most viewed pages</h3>${barList(a.top_pages, 'label', 'views')}</div>`;
}
function vOverview() {
  const pub = S.projects.filter((p) => p.status === 'published').length;
  return `<div class="metrics">
  <div class="metric"><b>${S.projects.length}</b>Total projects</div><div class="metric"><b>${pub}</b>Published</div>
  <div class="metric"><b>${S.projects.filter((p) => p.featured).length}</b>Featured</div><div class="metric"><b>${S.reviews.length}</b>Reviews</div>
  <div class="metric"><b>${S.reviews.filter((r) => r.status === 'hidden').length}</b>Hidden reviews</div><div class="metric"><b>${S.subs.filter((s) => s.consent_status === 'subscribed').length}</b>Subscribers</div></div>
  <div class="panel"><h3>Recently added</h3>${S.projects.slice(0, 5).map(projRow).join('') || '<p class="muted">No projects yet.</p>'}</div>
  <div class="panel"><h3>Publish to search engines</h3><p class="muted">Visitors see your changes straight away. Google and link previews read pre-built pages, so after adding or editing projects press this button to rebuild them (takes 1–2 minutes).</p>
  <button class="btn primary" data-act="rebuild">🚀 Publish to search engines</button></div>`;
}
function projRow(p) {
  return `<div class="row"><div class="prow">${p.cover_url ? `<img class="th" src="${esc(p.cover_url)}" alt="" loading="lazy">` : `<span class="th">${esc((p.name || '?')[0])}</span>`}<div><h4>${esc(p.name)}</h4><p>${esc(p.type)} · ${esc(p.category || 'Uncategorised')} · /projects/${esc(p.slug)}/ · ${day(p.updated_at)}</p></div></div>
  <div class="actions"><span class="badge ${esc(p.status)}">${esc(p.status)}</span>${p.featured ? '<span class="badge">Featured</span>' : ''}${p.is_paid ? '<span class="badge">₦' + esc(p.price_ngn) + '</span>' : ''}
  <button class="btn small" data-act="editProject" data-id="${p.id}">Edit</button><button class="btn small danger" data-act="delProject" data-id="${p.id}">Delete</button></div></div>`;
}
function vProjects() {
  const q = S.q.toLowerCase();
  const list = S.projects.filter((p) => `${p.name} ${p.category} ${p.type} ${p.slug}`.toLowerCase().includes(q));
  return `<div class="panel"><div class="row" style="border:0"><h3>Project catalogue</h3><button class="btn primary small" data-act="newProject">+ Add project</button></div>
  <input id="search" placeholder="Search projects…" value="${esc(S.q)}" aria-label="Search projects">${list.map(projRow).join('') || '<p class="muted">No projects found.</p>'}</div>`;
}
function vReleases() {
  return `<div class="panel"><h3>Publish a release note</h3>
  <div class="aibox" style="margin-top:10px"><button type="button" class="btn small" data-act="copyRelPrompt">✨ Copy prompt for AI</button><div class="wrap2" id="relPasteWrap" hidden><textarea id="relPaste" class="mini" rows="1" placeholder="Paste the AI reply"></textarea><button type="button" class="btn primary small" data-act="applyRelAI">Fill form</button></div></div><form id="relForm" class="grid" style="margin-top:12px">
  <div class="full"><label>Project</label><select name="project_id" required>${S.projects.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>
  <div class="hint" id="curVer">${S.projects[0] ? 'Current version on the site: v' + esc(S.projects[0].version || '—') : ''}</div></div>
  <div><label>Version</label><input name="version" required maxlength="30" placeholder="1.2.0"></div><div><label>Date</label><input name="release_date" type="date" required value="${new Date().toISOString().slice(0, 10)}"></div>
  <div class="full"><label>Title</label><input name="title" required maxlength="120"></div><div class="full"><label>Description</label><textarea name="body" required maxlength="2000"></textarea></div>
  <div class="check full"><input type="checkbox" name="set_current" id="sc" checked><label for="sc">Make this the project's current version on the site</label></div>
  <div class="full"><button class="btn primary">Publish update</button></div></form></div>
  <div class="panel"><h3>History</h3>${S.releases.map((r) => `<div class="row"><div><h4>${esc(r.title)}</h4><p>${esc(r.projects?.name)} · v${esc(r.version)} · ${esc(r.release_date)}</p><p>${esc(r.body)}</p></div><button class="btn small danger" data-act="delRelease" data-id="${r.id}">Delete</button></div>`).join('') || '<p class="muted">No release notes yet.</p>'}</div>`;
}
function vReviews() {
  return `<div class="panel"><h3>Reviews</h3><p class="muted">New reviews go live on the site straight away. You can hide, reply to or remove any of them. Reviewer emails are visible to admins only.</p>
  ${S.reviews.map((r) => `<div class="row"><div><h4>${esc(r.display_name)} · ${'★'.repeat(r.rating)} <span class="badge ${esc(r.status)}">${r.status === 'hidden' ? 'hidden' : 'live'}</span></h4>
  <p>${esc(r.projects?.name)} · ${day(r.created_at)}${r.email_private ? ' · ' + esc(r.email_private) : ''}</p><p style="color:#eef2e8">${esc(r.body)}</p>
  <p>${r.admin_reply ? 'Your reply: ' + esc(r.admin_reply) : 'No reply yet.'}</p></div>
  <div class="actions">${r.status === 'hidden' ? `<button class="btn small" data-act="showReview" data-id="${r.id}">Show</button>` : `<button class="btn small" data-act="hideReview" data-id="${r.id}">Hide</button>`}
  <button class="btn small" data-act="reply" data-id="${r.id}">${r.admin_reply ? 'Edit reply' : 'Reply'}</button><button class="btn small danger" data-act="delReview" data-id="${r.id}">Remove</button></div></div>`).join('') || '<p class="muted">No reviews yet.</p>'}</div>`;
}
const OPT_DEFS = [['types', 'Project types', 'e.g. Browser extension'], ['categories', 'Categories', 'e.g. Health'], ['platforms', 'Platforms', 'e.g. Windows'],
  ['action_labels', 'Main button labels', 'e.g. Try it free'], ['secondary_labels', 'Secondary button labels', 'e.g. Join waitlist']];
const optList = (k) => S.opts?.[k] || DEFAULT_OPTS[k];
function vOptions() {
  return `<div class="panel"><h3>Dropdown options</h3><p class="muted">These lists fill the dropdowns in the project form. Add your own or remove ones you don't need.</p></div>` +
  OPT_DEFS.map(([k, t, ph]) => `<div class="panel"><h3>${t}</h3><div class="chips">${optList(k).map((v, i) => `<span class="chip">${esc(v)}<button class="x" data-act="optDel" data-k="${k}" data-id="${i}" aria-label="Remove ${esc(v)}">×</button></span>`).join('') || '<span class="muted">Nothing yet.</span>'}</div>
  <form class="optform" data-k="${k}" style="display:flex;gap:8px;margin-top:12px"><input name="v" maxlength="40" required placeholder="${ph}"><button class="btn primary small">Add</button></form></div>`).join('');
}
async function saveOpts() {
  const { error } = await sb.from('site_settings').upsert({ key: 'options', value: S.opts, updated_at: new Date().toISOString() });
  if (error) { toast('Could not save: ' + error.message); await loadAll(); } else { toast('Saved.'); announce(); }
  render();
}

function vNewsletter() {
  const q = S.q.toLowerCase(); const list = S.subs.filter((s) => s.email.toLowerCase().includes(q));
  return `<div class="panel"><div class="row" style="border:0"><h3>Subscribers (${S.subs.length})</h3><button class="btn small primary" data-act="csv">Export CSV</button></div>
  <input id="search" placeholder="Search email…" value="${esc(S.q)}" aria-label="Search subscribers"><div class="scroll"><table><thead><tr><th>Email</th><th>Status</th><th>Source</th><th>Date</th></tr></thead><tbody>
  ${list.map((s) => `<tr><td>${esc(s.email)}</td><td>${esc(s.consent_status)}</td><td>${esc(s.consent_source || '')}</td><td>${day(s.consent_timestamp)}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function vSocial() {
  return `<div class="panel"><div class="row" style="border:0"><h3>Social &amp; contact links</h3><button class="btn small primary" data-act="newSocial">+ Add link</button></div>
  ${S.socials.map((s) => `<div class="row"><div><h4><span class="ico-inline">${iconSvg(s.icon_key, 18)}</span>${esc(s.platform_name)} ${s.active ? '' : '<span class="badge draft">disabled</span>'}</h4><p>${esc(s.display_label || '')} · ${esc(s.url)} · order ${s.display_order}</p></div>
  <div class="actions"><button class="btn small" data-act="editSocial" data-id="${s.id}">Edit</button><button class="btn small danger" data-act="delSocial" data-id="${s.id}">Delete</button></div></div>`).join('') || '<p class="muted">No links yet.</p>'}</div>`;
}

/* ---------- Forms ---------- */
const val = (o, k, d = '') => esc(o?.[k] ?? d);
function selectHtml(name, list, cur, blank) {
  const items = [...list]; if (cur && !items.includes(cur)) items.push(cur);
  return `<select name="${name}">${blank ? `<option value="">${blank}</option>` : ''}${items.map((x) => `<option ${x === cur ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
}
const imgField = (name, label, cur, ph) => `<div class="full"><label>${label}</label><div class="imgrow"><input name="${name}" value="${esc(cur || '')}" placeholder="${ph}">
  <label class="btn small filebtn">Upload<input type="file" accept="image/*" data-up="${name}" hidden></label></div><img class="thumb" id="th_${name}" alt="" ${cur ? `src="${esc(cur)}"` : 'hidden'}>${progHtml('pg_' + name)}</div>`;

// Featured slots: 1-6. States: free | mine | taken (by another project) | cleared (taken slot switched off, click again to replace it)
let FS = {};
function initSlots(p) {
  FS = {};
  for (let n = 1; n <= 6; n++) {
    const o = S.projects.find((x) => x.featured && x.featured_order === n);
    FS[n] = !o ? { st: 'free' } : p && o.id === p.id ? { st: 'mine' } : { st: 'taken', by: o.name, byId: o.id };
  }
}
const slotsHtml = () => [1, 2, 3, 4, 5, 6].map((n) => { const s = FS[n]; const on = s.st === 'mine' || s.st === 'taken';
  const note = { free: 'Empty', mine: 'This project', taken: esc(s.by || ''), cleared: 'Click again to replace ' + esc(s.by || '') }[s.st];
  return `<button type="button" class="slot ${s.st}" data-act="slot" data-id="${n}" aria-pressed="${on}"><span class="box">${on ? '✓' : ''}</span><b>Spot ${n}</b><small>${note}</small></button>`; }).join('');
function revertMine() { for (const k in FS) if (FS[k].st === 'mine') FS[k] = FS[k].by ? { st: 'taken', by: FS[k].by, byId: FS[k].byId } : { st: 'free' }; }

async function projectForm(id) {
  const p = id ? S.projects.find((x) => x.id === id) : null; let media = [];
  if (id) { const { data } = await sb.from('project_media').select('*').eq('project_id', id).order('display_order'); media = data || []; }
  const shots = media.filter((m) => m.media_type === 'image').map((m) => m.url).join('\n');
  const vids = media.filter((m) => m.media_type === 'video').map((m) => 'https://www.youtube.com/watch?v=' + m.youtube_id).join('\n');
  initSlots(p); UP = 0;
  openModal(p ? 'Edit project' : 'Add project', `<form id="projForm" data-id="${id || ''}" class="grid">
  <div class="full aibox"><button type="button" class="btn small" data-act="copyProjectPrompt">✨ Copy prompt for AI</button><button type="button" class="btn small" data-act="showProjectPaste">Already have the reply? Paste it</button>
    <div class="wrap2" id="aiPasteWrap" hidden><textarea id="aiPaste" placeholder="Paste the AI reply here, then press Fill the form"></textarea><button type="button" class="btn primary small" data-act="applyProjectAI">Fill the form</button></div></div>

  <h4 class="sec">1 · Basics</h4>
  <div class="full"><label>Project name *</label><input name="name" required maxlength="80" placeholder="e.g. SuperWake" value="${val(p, 'name')}"></div>
  ${imgField('cover_url', 'Cover image / GIF (shown on cards and the project page)', p?.cover_url, 'Paste an https:// link, or click Upload')}
  <div class="full"><label>Page address (optional)</label><input name="slug" maxlength="80" placeholder="e.g. superwake" value="${val(p, 'slug')}">
    <div class="hint" id="slugHint">Page address: /projects/${esc(p?.slug || 'your-project')}/ — leave blank to use the name. Spaces and symbols are fixed for you.</div></div>
  <div><label>Type</label>${selectHtml('type', optList('types'), p?.type)}</div><div><label>Category</label>${selectHtml('category', optList('categories'), p?.category, '— Choose —')}</div>
  <div class="full"><label>Tags (comma separated)</label><input name="tags" placeholder="e.g. alarm, mobile, productivity" value="${esc((p?.tags || []).join(', '))}"></div>
  <div class="full"><label>Short description * (shown on cards)</label><input name="short_description" required maxlength="200" placeholder="One sentence about what it does" value="${val(p, 'short_description')}"></div>
  <div class="full"><label>Full description (plain text)</label><textarea name="full_description" maxlength="5000" placeholder="Explain what it does, who it is for and how to use it">${val(p, 'full_description')}</textarea></div>

  <h4 class="sec">2 · Platform &amp; buttons</h4>
  <div><label>Platform</label>${selectHtml('platform', optList('platforms'), p?.platform || 'Web')}</div><div><label>Version</label><input name="version" maxlength="30" placeholder="1.0.0" value="${val(p, 'version', '1.0.0')}"></div>
  <div><label>Main button label</label>${selectHtml('action_label', optList('action_labels'), p?.action_label)}</div><div><label>Main button link (https)</label><input name="action_url" placeholder="https://your-project.com" value="${val(p, 'action_url')}"></div>
  <div><label>Secondary button label</label>${selectHtml('secondary_action_label', optList('secondary_labels'), p?.secondary_action_label, '— None —')}</div><div><label>Secondary button link (https)</label><input name="secondary_action_url" placeholder="https://..." value="${val(p, 'secondary_action_url')}"></div>

  <h4 class="sec">3 · Screenshots &amp; videos</h4>
  <div class="full"><label>Screenshot orientation</label>${selectHtml('screenshot_orientation', ['landscape', 'portrait'], p?.screenshot_orientation)}</div>
  <div class="full"><label>Screenshots (https links, one per line)</label><textarea name="screenshots" placeholder="Paste links here, or use Upload">${esc(shots)}</textarea>
    <label class="btn small filebtn" style="margin-top:6px">Upload images<input type="file" accept="image/*" multiple data-up-multi="screenshots" hidden></label>${progHtml('pg_screenshots')}</div>
  <div class="full"><label>YouTube videos (links, one per line)</label><textarea name="videos" placeholder="https://www.youtube.com/watch?v=...">${esc(vids)}</textarea></div>

  <h4 class="sec">4 · Trust badge (optional)</h4>
  <div><label>Security scan site</label>${selectHtml('scan_provider', SCANNERS.map((x) => x[0]), p?.scan_provider, '— Not scanned —')}</div>
  <div><label>Scan date</label><input type="date" name="scan_date" value="${val(p, 'scan_date')}"></div>
  <div class="full"><label>Scan report link (https)</label><input name="scan_url" placeholder="e.g. https://www.virustotal.com/gui/file/…" value="${val(p, 'scan_url')}">
    <div class="hint">Scan your file free at ${SCANNERS.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer" style="color:var(--hot)">${n}</a>`).join(', ')}, then paste the report link. A “Scanned” badge with this link then shows on the project page.</div></div>

  <h4 class="sec">5 · Home page, Google &amp; sharing</h4>
  <div class="full"><label>Featured spot (shows in the home carousel)</label><div class="slots" id="slots">${slotsHtml()}</div>
    <div class="hint">Pick one spot, or none. A spot that is already taken shows the project using it: click it once to switch it off, again to replace that project.</div></div>
  <div class="full"><label>SEO title (Google result title)</label><input name="seo_title" maxlength="70" placeholder="e.g. SuperWake – Smart Alarm App | DEMARK" value="${val(p, 'seo_title')}"></div>
  <div class="full"><label>SEO description (Google result text, up to 160 characters)</label><input name="seo_description" maxlength="160" placeholder="e.g. A smart alarm that makes sure you wake up. Free for Android." value="${val(p, 'seo_description')}"></div>
  ${imgField('og_image_url', 'Share image (shown when the link is shared on WhatsApp, X, Facebook)', p?.og_image_url, 'Paste an https:// link, or click Upload (1200×630 works best)')}
  <div class="check full"><input type="checkbox" name="for_sale" id="f2" ${p?.for_sale ? 'checked' : ''}><label for="f2">This is a ready-made design that can be bought</label></div>

  <h4 class="sec">6 · Publishing</h4>
  <div class="full hotbox"><label>Status — only “Published” projects are visible to visitors</label>${selectHtml('status', ['draft', 'published', 'archived'], p?.status || 'draft')}
    <div class="hint">Draft = hidden, still being worked on · Published = live on the site · Archived = hidden, kept for later.</div></div>
  <div class="full formbar"><button id="saveBtn" class="btn primary">Save project</button><button type="button" class="btn" data-act="closeModal">Cancel</button></div></form>`);
}

const SCANNERS = [['VirusTotal', 'https://www.virustotal.com'], ['MetaDefender', 'https://metadefender.com'], ['Hybrid Analysis', 'https://www.hybrid-analysis.com'], ['Kaspersky OpenTip', 'https://opentip.kaspersky.com'], ['Jotti', 'https://virusscan.jotti.org']];
const AI_PROJECT = { 'name': 'name', 'page address': 'slug', 'type': 'type', 'category': 'category', 'tags': 'tags', 'short description': 'short_description', 'full description': 'full_description', 'platform': 'platform', 'version': 'version', 'main button label': 'action_label', 'main button link': 'action_url', 'secondary button label': 'secondary_action_label', 'secondary button link': 'secondary_action_url', 'screenshot orientation': 'screenshot_orientation', 'youtube videos': 'videos', 'seo title': 'seo_title', 'seo description': 'seo_description' };
const AI_RELEASE = { 'version': 'version', 'date': 'release_date', 'title': 'title', 'description': 'body' };
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch {
    const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* ignore */ } ta.remove(); return ok;
  }
}
function projectPrompt() {
  const o = (k) => optList(k).join(', ');
  return `You are helping me fill in the "Add project" form of my DEMARK website, a public catalogue of my websites, apps and designs. Every project gets its own page.

Read the project information I paste at the bottom (PRD, README or description) and reply with ONLY the block under FORMAT, filled in. No introduction, no explanation, no code fences. Leave a field empty if the information is missing. Never invent links.

RULES
- Page address: the short name used in the project's URL. Lowercase letters, numbers and dashes only, no spaces. Example: superwake becomes /projects/superwake/
- Type: choose exactly one of: ${o('types')}
- Category: choose exactly one of: ${o('categories')}
- Platform: choose exactly one of: ${o('platforms')}
- Main button label: choose one of: ${o('action_labels')} (Download for apps, Visit site for websites, Get yours now for ready-made designs)
- Secondary button label: optional, one of: ${o('secondary_labels')}
- Tags: 3 to 6 short keywords separated by commas
- Short description: ONE sentence, max 160 characters, shown on cards
- Full description: 2 to 4 short paragraphs of plain text (what it does, who it is for, main features). No markdown, no HTML.
- Version: like 1.0.0
- Links must start with https://
- Screenshot orientation: portrait (phone app) or landscape (website or desktop)
- YouTube videos: full links, one per line, optional
- SEO title: max 60 characters. SEO description: max 155 characters.

FORMAT
Name:
Page address:
Type:
Category:
Tags:
Short description:
Full description:
Platform:
Version:
Main button label:
Main button link:
Secondary button label:
Secondary button link:
Screenshot orientation:
YouTube videos:
SEO title:
SEO description:

MY PROJECT INFORMATION (paste below this line):
`;
}
function releasePrompt() {
  return `I just updated my app/website. Write the release notes for the "What's new" section of its project page. Reply with ONLY this block, no extra text, no code fences:

Version: (like 1.2.0)
Date: (YYYY-MM-DD, use ${new Date().toISOString().slice(0, 10)} if unsure)
Title: (short, max 60 characters)
Description: (2 to 5 short sentences or lines of plain text about what is new or fixed)

HERE ARE MY CHANGES (paste below this line):
`;
}
function parseAI(text, map) {
  const labels = Object.keys(map); const out = {}; let cur = null;
  for (const line of String(text).replace(/\r/g, '').split('\n')) {
    if (/^\s*```/.test(line)) continue;
    const clean = line.replace(/^\s*(?:[-*>]\s*)?/, '').replace(/\*\*|__|`/g, '');
    const m = clean.match(/^([A-Za-z ]+?)\s*:\s*(.*)$/);
    const label = m && labels.find((l) => l === m[1].trim().toLowerCase());
    if (label) { cur = label; out[cur] = m[2].trim(); }
    else if (cur) out[cur] = out[cur] + '\n' + line.trim();
  }
  for (const k in out) out[k] = out[k].trim();
  return out;
}
function setField(form, name, v) {
  const el = form.elements[name]; if (!el || !v || /^(none|n\/a|-|—)$/i.test(v)) return false;
  if (el.tagName === 'SELECT') {
    let o = [...el.options].find((x) => x.value.toLowerCase() === v.toLowerCase() || x.text.toLowerCase() === v.toLowerCase());
    if (!o) { o = new Option(v, v); el.add(o); } el.value = o.value; return true;
  }
  el.value = v; return true;
}
function fillFromAI(form, text, map) {
  const parsed = parseAI(text, map); let n = 0;
  for (const [label, field] of Object.entries(map)) {
    let v = parsed[label]; if (!v) continue;
    if (field === 'slug') v = slugify(v);
    if (field === 'tags') v = v.replace(/#/g, '').replace(/\s*,\s*/g, ', ');
    if (field === 'screenshot_orientation') v = /portrait/i.test(v) ? 'portrait' : 'landscape';
    if (field === 'release_date') { const m = v.match(/\d{4}-\d{2}-\d{2}/); if (!m) continue; v = m[0]; }
    if (setField(form, field, v)) n++;
  }
  form.elements['name']?.dispatchEvent(new Event('input', { bubbles: true }));
  return n;
}
function vPaid() {
  const paid = S.projects.filter((p) => p.is_paid);
  const fileOf = (id) => { const s = S.secrets.find((x) => x.project_id === id); return s?.paid_file_path ? '📦 ' + esc(s.paid_file_path.split('/').pop().replace(/^\d+-/, '')) : s?.paid_file_url ? 'external link' : '⚠ no file yet'; };
  return `<div class="panel"><h3>Charge for a download</h3><p class="muted">Pick a project and set a price. Its download button then asks for payment (Paystack) and starts the download right after.</p>
  <form id="paidForm" class="grid" style="margin-top:12px"><div class="full"><label>Project</label><select name="project_id" required>${S.projects.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>
  <div><label>Price in naira (₦)</label><input name="price_ngn" type="number" min="100" max="10000000" required placeholder="e.g. 2000"></div>
  <div><label>Upload the file (APK, ZIP, audio, anything)</label><input name="file" type="file" data-showname="#paidFileName"><div class="fname" id="paidFileName">No file chosen</div>${progHtml('pg_paid')}</div>
  <div class="full"><label>…or paste an https:// link to the file instead</label><input name="paid_file_url" placeholder="https://…"></div>
  <div class="hint full">Maximum upload here: ${MAX_UPLOAD_MB} MB. Uploaded files are stored privately: buyers only get a short-lived link after Paystack confirms payment. Files above about 50 MB need an external link. A pasted link is shown to buyers as-is, so anyone with it could share it.</div>
  <div class="full"><button class="btn primary">Save price &amp; file</button></div></form></div>
  <div class="panel"><h3>Projects with a price</h3>${paid.map((p) => `<div class="row"><div><h4>${esc(p.name)}</h4><p>₦${esc(p.price_ngn)} · ${fileOf(p.id)}</p></div><div class="actions"><button class="btn small" data-act="editPaid" data-id="${p.id}">Edit</button><button class="btn small danger" data-act="makeFree" data-id="${p.id}">Make free</button></div></div>`).join('') || '<p class="muted">No paid projects yet.</p>'}</div>
  <div class="panel"><h3>Recent payments</h3><div class="scroll"><table><thead><tr><th>Date</th><th>Project</th><th>Email</th><th>Amount</th><th>Status</th><th>Downloads</th><th>Reference</th></tr></thead><tbody>
  ${S.payments.map((x) => `<tr><td>${day(x.created_at)}</td><td>${esc(x.kind === 'support' ? 'Support' : (x.projects?.name || ''))}</td><td>${esc(x.email || '')}</td><td>₦${(x.amount_minor / 100).toLocaleString()}</td><td>${esc(x.status)}</td><td>${x.download_count}</td><td>${esc(x.reference)}</td></tr>`).join('')}</tbody></table></div></div>`;
}
async function toBlob(file, type, maxW) {
  const bmp = await createImageBitmap(file); const sc = Math.min(1, maxW / bmp.width);
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, type, 0.82));
}
// Images become WebP (GIFs stay GIFs so they keep animating; share images become JPEG, which every social app reads).
async function uploadImage(file, og, onProg) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file');
  let blob, ext, ct;
  if (file.type === 'image/gif') { blob = file; ext = 'gif'; ct = 'image/gif'; }
  else if (og) { blob = await toBlob(file, 'image/jpeg', 1200); ext = 'jpg'; ct = 'image/jpeg'; }
  else { blob = await toBlob(file, 'image/webp', 1600); ext = 'webp'; ct = 'image/webp'; }
  if (!blob) throw new Error('Could not convert this image');
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  await uploadObject('project-media', path, new Blob([blob], { type: ct }), onProg);
  return sb.storage.from('project-media').getPublicUrl(path).data.publicUrl;
}

async function saveProject(form) {
  const id = form.dataset.id || null; const f = new FormData(form); const fixed = {};
  const g = (k) => fixed[k] ?? String(f.get(k) || '').trim();
  form.querySelectorAll('.bad').forEach((el) => el.classList.remove('bad'));
  const flag = (name, msg) => { const el = form.elements[name]; if (el) { el.classList.add('bad'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); } toast(msg); };
  const LABELS = { cover_url: 'Cover image link', action_url: 'Main button link', secondary_action_url: 'Secondary button link', og_image_url: 'Share image link', scan_url: 'Scan report link' };
  for (const k of Object.keys(LABELS)) {
    const raw = String(f.get(k) || ''); const v = fixUrl(raw); fixed[k] = v;
    if (v && !isHttps(v)) return flag(k, `${LABELS[k]} must start with https:// (you entered: ${v.slice(0, 60)})`);
    if (v !== raw.trim()) form.elements[k].value = v;
  }
  if (g('scan_provider') && !g('scan_url')) return flag('scan_url', 'Add the scan report link so visitors can check it yourself.');
  const shotLines = String(f.get('screenshots') || '').split(/\n+/).map(fixUrl).filter(Boolean);
  const badShot = shotLines.findIndex((u) => !isHttps(u));
  if (badShot >= 0) return flag('screenshots', `Screenshot link ${badShot + 1} must start with https:// (you entered: ${shotLines[badShot].slice(0, 60)})`);
  fixed.screenshots = shotLines.join('\n'); const shots = shotLines;
  const vidLines = String(f.get('videos') || '').split(/\n+/).map((x) => x.trim()).filter(Boolean); const vids = vidLines.map(ytId);
  const badVid = vids.findIndex((v) => !v);
  if (badVid >= 0) return flag('videos', `YouTube link ${badVid + 1} is not valid: ${vidLines[badVid].slice(0, 60)}`);
  const slug = slugify(g('slug') || g('name')); if (!slug) return toast('Please give the project a name');
  const old = id ? S.projects.find((p) => p.id === id) : null; const status = g('status');
  const mineN = Object.keys(FS).find((k) => FS[k].st === 'mine');
  const row = {
    slug, name: g('name'), type: g('type'), category: g('category') || null,
    tags: g('tags').split(',').map((t) => t.trim()).filter(Boolean), short_description: g('short_description'), full_description: g('full_description') || null,
    cover_url: g('cover_url') || null, platform: g('platform') || null, version: g('version') || null, action_label: g('action_label') || null, action_url: g('action_url') || null,
    secondary_action_label: g('secondary_action_label') || null, secondary_action_url: g('secondary_action_url') || null,
    for_sale: f.has('for_sale'), featured: !!mineN, featured_order: mineN ? parseInt(mineN, 10) : null,
    screenshot_orientation: g('screenshot_orientation'), scan_provider: g('scan_url') ? g('scan_provider') || null : null, scan_url: g('scan_url') || null, scan_date: g('scan_date') || null, status, seo_title: g('seo_title') || null, seo_description: g('seo_description') || null, og_image_url: g('og_image_url') || null,
    published_at: status === 'published' ? (old?.published_at || new Date().toISOString()) : (old?.published_at || null),
  };
  const res = id ? await sb.from('projects').update(row).eq('id', id).select().single() : await sb.from('projects').insert(row).select().single();
  if (res.error) return toast(/slug/.test(res.error.message) ? 'That page address is already used by another project' : 'Save failed: ' + res.error.message);
  const pid = res.data.id;
  if (mineN && FS[mineN].byId) await sb.from('projects').update({ featured: false, featured_order: null }).eq('id', FS[mineN].byId);
  const del = await sb.from('project_media').delete().eq('project_id', pid);
  if (del.error) return toast('Media update failed: ' + del.error.message);
  const media = [...vids.map((v, i) => ({ project_id: pid, media_type: 'video', youtube_id: v, display_order: i })), ...shots.map((u, i) => ({ project_id: pid, media_type: 'image', url: u, alt_text: `${row.name} screenshot ${i + 1}`, display_order: i }))];
  if (media.length) { const ins = await sb.from('project_media').insert(media); if (ins.error) return toast('Media save failed: ' + ins.error.message); }
  closeModal(); await loadAll(); render(); announce(); toast(status === 'published' ? 'Project saved and LIVE on the site ✓' : `Saved as ${status.toUpperCase()}. Visitors only see it when Status is set to Published.`, 5000);
}
const pickerHtml = (cur) => Object.entries(ICONS).map(([k, v]) => `<button type="button" class="ico ${k === cur ? 'sel' : ''}" data-act="pickIcon" data-id="${k}" aria-pressed="${k === cur}" title="${esc(v.label)}">${iconSvg(k, 22)}<span>${esc(v.label)}</span></button>`).join('');
function socialForm(id) {
  const s = id ? S.socials.find((x) => x.id === id) : null;
  openModal(s ? 'Edit link' : 'Add link', `<form id="socForm" data-id="${id || ''}" class="grid">
  <div><label>Platform / name *</label><input name="platform_name" required maxlength="40" value="${val(s, 'platform_name')}"></div><div><label>Display label / username</label><input name="display_label" maxlength="60" value="${val(s, 'display_label')}"></div>
  <div class="full"><label>Public URL (https) *</label><input name="url" required value="${val(s, 'url')}"></div><div class="full"><label>Icon</label><input type="hidden" name="icon_key" value="${val(s, 'icon_key', 'website')}"><div class="iconpick" id="iconpick">${pickerHtml(s?.icon_key || 'website')}</div></div>
  <div><label>Order</label><input name="display_order" type="number" value="${val(s, 'display_order', S.socials.length + 1)}"></div>
  <div class="check"><input type="checkbox" name="active" id="sa" ${s?.active !== false ? 'checked' : ''}><label for="sa">Enabled</label></div>
  <div class="full actions"><button class="btn primary">Save</button><button type="button" class="btn" data-act="closeModal">Cancel</button></div></form>`);
}

/* ---------- Actions ---------- */
const csvCell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
async function run(q, msg) { const { error } = await q; if (error) return toast('Error: ' + error.message); await loadAll(); render(); announce(); if (msg) toast(msg); }
const ACT = {
  menu: () => { S.menuOpen = !S.menuOpen; render(); },
  tab: (id) => { S.tab = id; S.q = ''; S.menuOpen = false; window.scrollTo(0, 0); render(); if (id === 'analytics') loadAnalytics(); },
  range: (d) => { S.days = +d; loadAnalytics(); },
  pickIcon: (k) => { const el = $('#socForm').elements; el['icon_key'].value = k; if (!el['platform_name'].value.trim()) el['platform_name'].value = ICONS[k].label; $('#iconpick').innerHTML = pickerHtml(k); },
  logout: async () => { await sb.auth.signOut(); S.user = null; loginView(); },
  closeModal, refresh: () => refreshNow(true),
  copyProjectPrompt: async (_, b) => { if (await copyText(projectPrompt())) { b.textContent = 'Copied ✓'; $('#aiPasteWrap').hidden = false; $('#aiPaste').focus(); setTimeout(() => { b.textContent = '✨ Copy prompt for AI'; }, 2500); } else toast('Could not copy. Allow clipboard access and try again.'); },
  showProjectPaste: () => { $('#aiPasteWrap').hidden = false; $('#aiPaste').focus(); },
  applyProjectAI: () => { const n = fillFromAI($('#projForm'), $('#aiPaste').value, AI_PROJECT); toast(n ? `Filled ${n} fields. Check them, add images and a featured spot, then save.` : 'I could not find any fields in that text. Paste the AI reply exactly as it was written.'); if (n) $('#aiPaste').value = ''; },
  copyRelPrompt: async (_, b) => { if (await copyText(releasePrompt())) { b.textContent = 'Copied ✓'; $('#relPasteWrap').hidden = false; $('#relPaste').focus(); setTimeout(() => { b.textContent = '✨ Copy prompt for AI'; }, 2500); } else toast('Could not copy. Allow clipboard access and try again.'); },
  applyRelAI: () => { const n = fillFromAI($('#relForm'), $('#relPaste').value, AI_RELEASE); toast(n ? `Filled ${n} fields. Choose the project, then publish.` : 'I could not find any fields in that text.'); if (n) $('#relPaste').value = ''; },
  editPaid: (id) => { const p = S.projects.find((x) => x.id === id); const f = $('#paidForm'); f.elements['project_id'].value = id; f.elements['price_ngn'].value = p.price_ngn || ''; f.scrollIntoView({ behavior: 'smooth' }); toast('Change the price or add a new file, then save.'); },
  makeFree: (id) => confirm('Make this project free again? The stored file is kept.') && run(sb.from('projects').update({ is_paid: false, price_ngn: null }).eq('id', id), 'Project is free again.'),
  rebuild: async (_, b) => { const old = b.textContent; b.disabled = true; b.textContent = 'Starting…';
    try { const { error } = await sb.functions.invoke('trigger-rebuild');
      if (error) { let m = 'Could not start the rebuild.'; try { m = (await error.context.json()).error || m; } catch { /* keep */ } toast(m, 8000); }
      else toast('Rebuild started ✓ The updated pages go live in about 1–2 minutes.', 8000);
    } finally { b.disabled = false; b.textContent = old; } },
  newProject: () => projectForm(null), editProject: (id) => projectForm(id),
  delProject: (id) => confirm('Delete this project and all its media, releases and reviews?') && run(sb.from('projects').delete().eq('id', id), 'Project deleted.'),
  delRelease: (id) => confirm('Delete this release note?') && run(sb.from('project_releases').delete().eq('id', id), 'Deleted.'),
  showReview: (id) => run(sb.from('project_reviews').update({ status: 'approved' }).eq('id', id), 'Review is live again.'),
  hideReview: (id) => run(sb.from('project_reviews').update({ status: 'hidden' }).eq('id', id), 'Review hidden from the site.'),
  slot: (id) => { const n = +id, s = FS[n];
    if (s.st === 'free') { revertMine(); FS[n] = { st: 'mine' }; }
    else if (s.st === 'mine') FS[n] = s.by ? { st: 'taken', by: s.by, byId: s.byId } : { st: 'free' };
    else if (s.st === 'taken') FS[n] = { ...s, st: 'cleared' };
    else if (s.st === 'cleared') { revertMine(); FS[n] = { ...s, st: 'mine' }; }
    $('#slots').innerHTML = slotsHtml(); },
  optDel: (i, b) => { const k = b.dataset.k; const v = optList(k)[+i];
    const field = { types: 'type', categories: 'category', platforms: 'platform', action_labels: 'action_label', secondary_labels: 'secondary_action_label' }[k];
    const used = S.projects.filter((p) => p[field] === v).length;
    if (!confirm(used ? `"${v}" is used by ${used} project(s). They keep it, but it leaves the dropdown. Remove it?` : `Remove "${v}"?`)) return;
    S.opts[k] = optList(k).filter((_, j) => j !== +i); saveOpts(); },
  delReview: (id) => confirm('Remove this review permanently?') && run(sb.from('project_reviews').delete().eq('id', id), 'Review removed.'),
  reply: (id) => { const r = S.reviews.find((x) => x.id === id); const t = prompt('Write one official reply (leave empty to remove it):', r.admin_reply || ''); if (t === null) return;
    run(sb.from('project_reviews').update({ admin_reply: t.trim() || null, replied_at: t.trim() ? new Date().toISOString() : null }).eq('id', id), 'Reply saved.'); },
  newSocial: () => socialForm(null), editSocial: (id) => socialForm(id),
  delSocial: (id) => confirm('Delete this link?') && run(sb.from('social_links').delete().eq('id', id), 'Deleted.'),
  csv: () => {
    const rows = [['email', 'status', 'source', 'consented_at'], ...S.subs.filter((s) => s.consent_status === 'subscribed').map((s) => [s.email, s.consent_status, s.consent_source, s.consent_timestamp])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = 'demark-subscribers.csv'; a.click(); URL.revokeObjectURL(a.href);
  },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b.dataset.id, b); });
document.addEventListener('input', (e) => {
  const t = e.target; if (t.classList?.contains('bad')) t.classList.remove('bad');
  if (t.id === 'search') { S.q = t.value; const pos = t.selectionStart; render(); const el = $('#search'); el.focus(); el.setSelectionRange(pos, pos); }
  if (t.closest && t.closest('#projForm') && (t.name === 'slug' || t.name === 'name')) {
    const el = $('#projForm').elements; $('#slugHint').textContent = 'Page address: /projects/' + (slugify(el['slug'].value || el['name'].value) || 'your-project') + '/';
  }
});
document.addEventListener('change', async (e) => {
  const t = e.target;
  if (t.name === 'project_id' && t.closest('#relForm')) { const p = S.projects.find((x) => x.id === t.value); $('#curVer').textContent = p ? 'Current version on the site: v' + (p.version || '—') : ''; return; }
  if (!t.matches || !t.matches('input[type=file]')) return;
  if (t.dataset.showname) { $(t.dataset.showname).textContent = [...t.files].map((x) => `${x.name} (${(x.size / 1048576).toFixed(1)} MB)`).join(', ') || 'No file chosen'; return; }
  if (!t.dataset.up && !t.dataset.upMulti) return;
  const files = [...t.files]; if (!files.length) return;
  setUp(1); const pid = 'pg_' + (t.dataset.up || t.dataset.upMulti); setProg(pid, 0, 'Preparing image…');
  try {
    if (t.dataset.up) {
      const name = t.dataset.up;
      const url = await uploadImage(files[0], name === 'og_image_url', (pct, l, tot) => setProg(pid, pct, `Uploading… ${pct}% (${fmtMB(l)} of ${fmtMB(tot)})`));
      $('#projForm').elements[name].value = url; const th = $('#th_' + name); th.src = url; th.hidden = false;
    } else if (t.dataset.upMulti) {
      const ta = $('#projForm').elements['screenshots']; const urls = [];
      for (let i = 0; i < files.length; i++) urls.push(await uploadImage(files[i], false, (pct) => setProg(pid, Math.round(((i + pct / 100) / files.length) * 100), `Uploading image ${i + 1} of ${files.length}… ${pct}%`)));
      ta.value = [ta.value.trim(), ...urls].filter(Boolean).join('\n');
    }
    setProg(pid, 100, 'Upload complete ✓ You can save now.', 'done');
  } catch (err) { setProg(pid, 0, 'Upload failed: ' + err.message, 'err'); }
  setUp(-1); t.value = '';
});
async function onSubmit(e) {
  const f = e.target;
  if (f.classList?.contains('optform')) { e.preventDefault(); const k = f.dataset.k; const v = String(new FormData(f).get('v')).trim();
    if (optList(k).some((x) => x.toLowerCase() === v.toLowerCase())) return toast('That is already in the list');
    S.opts[k] = [...optList(k), v]; return saveOpts(); }
  if (f.id === 'paidForm') { e.preventDefault(); const fd = new FormData(f); const pid = fd.get('project_id'); const price = parseInt(fd.get('price_ngn'), 10);
    const file = f.elements['file'].files[0]; let ext = String(fd.get('paid_file_url') || '').trim();
    if (ext) { ext = fixUrl(ext); if (!isHttps(ext)) return flagField(f, 'paid_file_url', `Link must start with https:// (you entered: ${ext.slice(0, 60)})`); }
    let path = null;
    if (file) {
      if (file.size > MAX_UPLOAD_MB * 1048576) return toast(`This file is ${fmtMB(file.size)}, but the free Supabase plan allows ${MAX_UPLOAD_MB} MB per file. Paste an external link instead, or upgrade the plan and raise MAX_UPLOAD_MB in admin.js.`, 10000);
      path = `${pid}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, '_')}`; setProg('pg_paid', 0, 'Starting upload…');
      try { await uploadObject('paid-downloads', path, new Blob([file], { type: file.type || 'application/octet-stream' }), (pct, l, tot) => setProg('pg_paid', pct, `Uploading ${pct}% · ${fmtMB(l)} of ${fmtMB(tot)}`)); setProg('pg_paid', 100, 'Upload complete ✓ Saving…', 'done'); }
      catch (err) { setProg('pg_paid', 0, 'Upload failed: ' + err.message, 'err'); return toast('Upload failed: ' + err.message, 6000); }
    } else toast('Saving…');
    const u = await sb.from('projects').update({ is_paid: true, price_ngn: price }).eq('id', pid); if (u.error) return toast('Error: ' + u.error.message);
    const old = S.secrets.find((x) => x.project_id === pid);
    const sec = { project_id: pid, updated_at: new Date().toISOString(), paid_file_path: old?.paid_file_path ?? null, paid_file_url: old?.paid_file_url ?? null };
    if (path) { sec.paid_file_path = path; sec.paid_file_url = null; } else if (ext) { sec.paid_file_url = ext; sec.paid_file_path = null; }
    const s = await sb.from('project_secrets').upsert(sec); if (s.error) return toast('Error: ' + s.error.message);
    await loadAll(); render(); announce(); toast(sec.paid_file_path || sec.paid_file_url ? 'Saved. This project now has a price.' : 'Saved, but add the file before selling it.'); return; }
  if (f.id === 'projForm') { e.preventDefault(); await saveProject(f); }
  if (f.id === 'relForm') { e.preventDefault(); const fd = new FormData(f); const setCur = fd.has('set_current'); fd.delete('set_current'); const d = Object.fromEntries(fd);
    const ins = await sb.from('project_releases').insert(d); if (ins.error) return toast('Error: ' + ins.error.message);
    if (setCur) { const u = await sb.from('projects').update({ version: d.version }).eq('id', d.project_id); if (u.error) return toast('Release saved, but the version could not be updated: ' + u.error.message); }
    await loadAll(); render(); announce(); toast('Release published' + (setCur ? ' and version updated.' : '.')); }
  if (f.id === 'socForm') { e.preventDefault(); const d = new FormData(f); const url = fixUrl(d.get('url')); if (url !== String(d.get('url')).trim()) f.elements['url'].value = url;
    if (!isHttps(url)) return flagField(f, 'url', `Link must start with https:// (you entered: ${url.slice(0, 60)})`);
    const row = { platform_name: String(d.get('platform_name')).trim(), display_label: String(d.get('display_label')).trim() || null, url, icon_key: String(d.get('icon_key')).trim() || null, display_order: parseInt(d.get('display_order'), 10) || 0, active: d.has('active') };
    closeModal(); await run(f.dataset.id ? sb.from('social_links').update(row).eq('id', f.dataset.id) : sb.from('social_links').insert(row), 'Saved.'); }
}
document.addEventListener('submit', async (e) => {
  const f = e.target; const btn = f.id !== 'loginForm' && f.querySelector ? f.querySelector('button:not([type=button])') : null; const old = btn?.textContent;
  if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
  try { await onSubmit(e); } finally { if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = old; } }
});
$('#overlay').addEventListener('click', (e) => { if (e.target.id === 'overlay') closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
// Auto-refresh: every 2 minutes, when the tab is focused again, and when the storefront announces a change (e.g. a new review).
async function refreshNow(force) {
  if (!S.user) return;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
  if (!force && ($('#overlay').classList.contains('open') || typing || $('#relPaste')?.value)) return;
  if (S.tab === 'analytics') await loadAnalytics();
  await loadAll(); S.stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); render();
}
setInterval(() => refreshNow(false), 120000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshNow(false); });
if (bc) bc.onmessage = () => refreshNow(false);
boot();
