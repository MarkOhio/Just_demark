import type { Project } from './lib/types';
import type { Social } from './lib/api';
import type { SeedExtras } from './lib/seed';
import { DEFAULT_OG, OWNER_NAME, OWNER_REGION, OWNER_SHORT, SITE_ALT_NAME, SITE_NAME } from './lib/site';

export const FAQ: [string, string][] = [
  [`What is ${SITE_NAME} (${SITE_ALT_NAME})?`, `${SITE_NAME}, also written ${SITE_ALT_NAME}, is a library of websites, apps and ready-made designs built by ${OWNER_NAME}. Every project has its own page with screenshots, videos, release notes, reviews and a link to try or download it.`],
  [`Who is ${OWNER_NAME}?`, `${OWNER_NAME} (${OWNER_SHORT}) is a freelance web developer based in ${OWNER_REGION}. He builds websites, web apps, e-commerce stores and mobile apps with React, React Native and Supabase, and has worked as a developer since 2024.`],
  ['Is there an affordable web developer in Nigeria I can hire?', `Yes. ${OWNER_SHORT} is an affordable freelance web developer in ${OWNER_REGION} who takes projects from businesses and individuals across Nigeria and abroad. Use the contact links on this page to describe what you need and ask for a quote.`],
  ['Do you only work with clients in Plateau State?', `No. He lives in ${OWNER_REGION} but works remotely, so you can hire him from anywhere in Nigeria or around the world.`],
  ['Are the projects free and open source?', 'Many are free to use, and several are open source on GitHub. Some projects are paid downloads. Each project page shows clearly whether it is free or has a price.'],
  ['What kinds of projects will I find here?', 'Examples include websites for rental businesses (such as a snowboard rental site), social media marketing (SMM) services, BuildVault (an app to track and store your projects), and an online playground for hosting UI components, similar to CodePen. Ready-made website designs you can customise are listed too.'],
  ['How do I know a download is safe?', 'Where a project has been scanned with a free online virus scanner such as VirusTotal, its page shows a "Scanned" badge with a link to the report, so you can check the result yourself. No scan can promise 100% safety, so always download only from the button on the project page.'],
  ['How do payments and downloads work?', 'For paid projects you confirm the price, pay securely with Paystack on the same page, and your download starts as soon as the payment is confirmed. You can also support the work with a contribution of any amount on the Support page.'],
  ['How can I leave a review or get updates?', 'Open any project and press "Write a review". To hear about new projects, subscribe to the newsletter on the About page. You can unsubscribe at any time.'],
];

export interface PageData { projects: Project[]; extras: Record<string, SeedExtras>; socials: Social[] }
export interface Meta { title: string; description: string; path: string; image: string; type: 'website' | 'article'; jsonld: object[] }

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
const plain = (s: string) => s.replace(/\s+/g, ' ').trim();
const norm = (p: string) => { const x = p.split('?')[0].split('#')[0]; return x === '/' ? '/' : x.replace(/\/+$/, '') + '/'; };

export function routeMeta(rawPath: string, d: PageData, site = ''): Meta {
  const path = norm(rawPath); const abs = (u: string) => (/^https?:/i.test(u) ? u : site + u);
  const home = site + '/';
  const person = {
    '@type': 'Person', name: OWNER_NAME, alternateName: [OWNER_SHORT], url: site + '/about/', jobTitle: 'Web developer',
    address: { '@type': 'PostalAddress', addressRegion: 'Plateau State', addressCountry: 'NG' },
    knowsAbout: ['Web development', 'React', 'React Native', 'Supabase', 'Search engine optimisation', 'E-commerce websites'],
    sameAs: d.socials.map((s) => s.url),
  };
  const website = { '@type': 'WebSite', name: SITE_NAME, alternateName: [SITE_ALT_NAME, `${SITE_NAME} projects`], url: home, inLanguage: 'en-NG', publisher: { '@type': 'Person', name: OWNER_NAME } };
  const crumbs = (items: [string, string][]) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + u })) });
  const ld = (o: object) => ({ '@context': 'https://schema.org', ...o });
  const base = { image: DEFAULT_OG, type: 'website' as const };

  if (path === '/') return { ...base, path, title: `${SITE_NAME} (${SITE_ALT_NAME}) – Free & Open-Source Projects by ${OWNER_SHORT}`,
    description: clip(`Free and open-source projects, apps and websites by ${OWNER_SHORT}, an affordable web developer in ${OWNER_REGION}. Browse, try and download.`, 155),
    jsonld: [ld(website), ld(person), ld({ '@type': 'ItemList', name: `Projects by ${OWNER_SHORT}`, itemListElement: d.projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site}/projects/${p.slug}/`, name: p.name })) })] };
  if (path === '/explore/') return { ...base, path, title: `Explore Projects | ${SITE_NAME}`, description: clip(`Search every website, app and ready-made design by ${OWNER_SHORT}. Filter by type and open any project to see screenshots, updates and reviews.`, 155), jsonld: [crumbs([['Homepage', '/'], ['Explore', '/explore/']])] };
  if (path === '/about/') return { ...base, path, title: `About ${OWNER_SHORT} – Web Developer in ${OWNER_REGION} | ${SITE_NAME}`,
    description: clip(`Meet ${OWNER_NAME}, an affordable web developer in ${OWNER_REGION}. Websites, web apps and mobile apps, plus answers to common questions.`, 155),
    jsonld: [ld({ '@type': 'AboutPage', name: `About ${OWNER_SHORT}`, url: site + '/about/', mainEntity: person }),
      ld({ '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }), crumbs([['Homepage', '/'], ['About', '/about/']])] };
  if (path === '/support/') return { ...base, path, title: `Support ${OWNER_SHORT}'s Work | ${SITE_NAME}`, description: `Contribute any amount to support free and open-source projects by ${OWNER_SHORT}. Secure payment with Paystack.`, jsonld: [crumbs([['Homepage', '/'], ['Support', '/support/']])] };
  if (path === '/terms/') return { ...base, path, title: `Terms & Conditions | ${SITE_NAME}`, description: `The terms for using ${SITE_NAME}, its projects, reviews and paid downloads.`, jsonld: [] };
  if (path === '/cookies/') return { ...base, path, title: `Cookies & Storage | ${SITE_NAME}`, description: `What ${SITE_NAME} stores on your device and how to control analytics, one choice at a time.`, jsonld: [] };
  if (path === '/privacy/') return { ...base, path, title: `Privacy Policy | ${SITE_NAME}`, description: `How ${SITE_NAME} collects, uses and protects your personal data.`, jsonld: [] };

  const m = path.match(/^\/projects\/([^/]+)\/$/); const p = m && d.projects.find((x) => x.slug === m[1]);
  if (p) {
    const ex = d.extras[p.id]; const revs = ex?.reviews ?? [];
    const desc = clip(plain(p.seo_description || p.short_description), 155);
    const app = p.type === 'App';
    const entity: Record<string, unknown> = {
      '@type': app ? 'SoftwareApplication' : 'CreativeWork', name: p.name, description: plain(p.full_description || p.short_description), url: `${site}${path}`,
      image: abs(p.og_image_url || p.cover_url || DEFAULT_OG), keywords: p.tags.join(', ') || undefined, datePublished: p.published_at || undefined, dateModified: p.updated_at,
      author: { '@type': 'Person', name: OWNER_NAME, url: site + '/about/' }, inLanguage: 'en',
      offers: { '@type': 'Offer', price: p.is_paid && p.price_ngn ? String(p.price_ngn) : '0', priceCurrency: 'NGN', availability: 'https://schema.org/InStock' },
    };
    if (app) { entity.applicationCategory = p.category || 'Application'; entity.operatingSystem = p.platform || 'Web'; if (p.version) entity.softwareVersion = p.version; }
    if (revs.length) entity.aggregateRating = { '@type': 'AggregateRating', ratingValue: (revs.reduce((s, r) => s + r.rating, 0) / revs.length).toFixed(1), ratingCount: revs.length, bestRating: 5, worstRating: 1 };
    return { path, type: 'article', image: p.og_image_url || p.cover_url || DEFAULT_OG,
      title: clip(plain(p.seo_title || `${p.name} – ${p.type} by ${OWNER_SHORT} | ${SITE_NAME}`), 70), description: desc,
      jsonld: [ld(entity), crumbs([['Homepage', '/'], [p.name, path]])] };
  }
  return { ...base, path, title: `Page not found | ${SITE_NAME}`, description: `This page could not be found on ${SITE_NAME}.`, jsonld: [] };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const json = (o: unknown) => JSON.stringify(o).replace(/</g, '\\u003c');

/** The <head> tags every page needs, placed in the HTML itself so crawlers and link previews never need JavaScript. */
export function headTags(m: Meta, site: string, notFound = false): string {
  const url = site ? site + m.path : ''; const img = /^https?:/i.test(m.image) ? m.image : site + m.image;
  const t = [`<title>${esc(m.title)}</title>`, `<meta name="description" content="${esc(m.description)}">`, `<meta name="robots" content="${notFound ? 'noindex,follow' : 'index,follow,max-image-preview:large'}">`];
  if (url) t.push(`<link rel="canonical" href="${esc(url)}">`);
  t.push(`<meta property="og:site_name" content="${esc(SITE_NAME)}">`, `<meta property="og:locale" content="en_NG">`, `<meta property="og:type" content="${m.type}">`,
    `<meta property="og:title" content="${esc(m.title)}">`, `<meta property="og:description" content="${esc(m.description)}">`);
  if (url) t.push(`<meta property="og:url" content="${esc(url)}">`);
  t.push(`<meta property="og:image" content="${esc(img)}">`, `<meta property="og:image:alt" content="${esc(m.title)}">`,
    `<meta name="twitter:card" content="summary_large_image">`, `<meta name="twitter:title" content="${esc(m.title)}">`, `<meta name="twitter:description" content="${esc(m.description)}">`, `<meta name="twitter:image" content="${esc(img)}">`);
  for (const o of m.jsonld) t.push(`<script type="application/ld+json">${json(o)}</script>`);
  return t.join('\n');
}
export { json as safeJson };
