// Runs after `vite build`: fetches the published catalogue and writes real HTML for every page,
// plus sitemap.xml, robots.txt and llms.txt. If anything fails the build fails, so a half-built site is never published.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = process.cwd(); const dist = path.join(root, 'dist');
for (const f of ['.env', '.env.local']) {
  try { for (const line of fs.readFileSync(path.join(root, f), 'utf8').split('\n')) { const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); } } catch { /* no file */ }
}
const SITE = (process.env.SITE_URL || process.env.CF_PAGES_URL || '').replace(/\/+$/, '');
if (!SITE) console.warn('\n⚠  SITE_URL is not set. Canonical links, the sitemap and share previews need your real address.\n   In Cloudflare Pages add the variable SITE_URL, for example https://yourdomain.com\n');

const COLS = 'id,slug,name,type,category,tags,short_description,full_description,cover_url,platform,version,action_label,action_url,secondary_action_label,secondary_action_url,for_sale,featured,featured_order,screenshot_orientation,published_at,updated_at,seo_title,seo_description,og_image_url,is_paid,price_ngn,scan_provider,scan_url,scan_date';

async function load() {
  if (process.env.PRERENDER_FIXTURE) return JSON.parse(fs.readFileSync(process.env.PRERENDER_FIXTURE, 'utf8'));
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const [p, r, s] = await Promise.all([
    sb.from('projects').select(COLS).eq('status', 'published').order('published_at', { ascending: false }),
    sb.from('project_reviews').select('project_id,rating'),
    sb.from('social_links').select('id,platform_name,icon_key,display_label,url,display_order').eq('active', true).order('display_order'),
  ]);
  for (const x of [p, r, s]) if (x.error) throw new Error('Supabase: ' + x.error.message);
  const stats = new Map();
  for (const row of r.data) { const a = stats.get(row.project_id) ?? { sum: 0, n: 0 }; a.sum += row.rating; a.n++; stats.set(row.project_id, a); }
  const projects = p.data.map((x) => { const a = stats.get(x.id); return { ...x, rating: a ? a.sum / a.n : 0, review_count: a?.n ?? 0 }; });
  const extras = {};
  await Promise.all(projects.map(async (pr) => {
    const [m, rel, rev] = await Promise.all([
      sb.from('project_media').select('id,media_type,url,youtube_id,alt_text,display_order').eq('project_id', pr.id).order('display_order'),
      sb.from('project_releases').select('id,version,title,body,release_date').eq('project_id', pr.id).order('release_date', { ascending: false }),
      sb.from('project_reviews').select('id,project_id,display_name,rating,body,admin_reply,created_at').eq('project_id', pr.id).order('rating', { ascending: false }).order('created_at', { ascending: false }),
    ]);
    for (const x of [m, rel, rev]) if (x.error) throw new Error('Supabase: ' + x.error.message);
    const media = m.data.sort((a, b) => (a.media_type === b.media_type ? a.display_order - b.display_order : a.media_type === 'video' ? -1 : 1));
    extras[pr.id] = { media, releases: rel.data, reviews: rev.data };
  }));
  return { projects, socials: s.data, extras };
}

const data = await load();
const { render } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
  .replace(/<title>[\s\S]*?<\/title>/, '').replace(/<meta name="description"[^>]*>/, '').replace(/<meta property="og:[^>]*>/g, '');

const write = (url, html) => {
  const dir = url === '/' ? dist : path.join(dist, url.replace(/^\/|\/$/g, ''));
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html);
};
const pageHtml = (url, pageData) => {
  const r = render(url, pageData, SITE);
  return template.replace('<!--app-html-->', () => r.html)
    .replace('</head>', () => `${r.head}\n<script type="application/json" id="__DEMARK_DATA__">${r.data}</script>\n</head>`);
};

const fixed = ['/', '/explore/', '/about/', '/support/', '/terms/', '/cookies/', '/privacy/'];
for (const u of fixed) write(u, pageHtml(u, { ...data, extras: {} }));
for (const p of data.projects) write(`/projects/${p.slug}/`, pageHtml(`/projects/${p.slug}/`, { ...data, extras: { [p.id]: data.extras[p.id] } }));

// Fallback shell for pages published after this build (served for unknown URLs until the next build). Not indexed.
fs.writeFileSync(path.join(dist, 'app-shell.html'), template.replace('<!--app-html-->', '').replace('</head>', '<title>DEMARK</title>\n<meta name="robots" content="noindex">\n</head>'));

const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const urls = [...fixed.filter((u) => !['/support/', '/terms/', '/cookies/', '/privacy/'].includes(u)).map((u) => ({ u, d: null })),
  ...data.projects.map((p) => ({ u: `/projects/${p.slug}/`, d: (p.updated_at || '').slice(0, 10) }))];
if (SITE) fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((e) => `  <url><loc>${x(SITE + e.u)}</loc>${e.d ? `<lastmod>${e.d}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);

const bots = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot', 'CCBot'];
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\n\n# Search engines and AI assistants are welcome to read and recommend these pages.\n${bots.map((b) => `User-agent: ${b}\nAllow: /\nDisallow: /admin/\n`).join('\n')}\n${SITE ? `Sitemap: ${SITE}/sitemap.xml\n` : ''}`);

fs.writeFileSync(path.join(dist, 'llms.txt'), `# DEMARK (DMark)\n\n> A library of free and open-source websites, apps and ready-made designs by Mark Obosojie Ohio (Mark Ohio), an affordable web developer in Plateau State, Nigeria.\n\n## Projects\n${data.projects.map((p) => `- [${p.name}](${SITE}/projects/${p.slug}/): ${p.short_description.replace(/\s+/g, ' ')}`).join('\n')}\n\n## About\n- [About the developer, services and FAQ](${SITE}/about/)\n- [Explore all projects](${SITE}/explore/)\n`);

console.log(`Prerendered ${fixed.length + data.projects.length} pages (${data.projects.length} projects)${SITE ? ', sitemap.xml' : ''}, robots.txt, llms.txt`);
