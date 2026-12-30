import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { seed, SeedExtras } from './lib/seed';
import { headTags, routeMeta, safeJson, PageData } from './seo';

/** Called by scripts/prerender.mjs for every page at build time. */
export function render(url: string, data: PageData, site: string) {
  seed.projects = data.projects; seed.extras = data.extras; seed.socials = data.socials;
  const html = renderToString(<StaticRouter location={url}><App /></StaticRouter>);
  const meta = routeMeta(url, data, site);
  const embed: { projects: unknown; extras: Record<string, SeedExtras>; socials: unknown } = { projects: data.projects, extras: data.extras, socials: data.socials };
  return { html, head: headTags(meta, site, meta.title.startsWith('Page not found')), data: safeJson(embed), meta };
}
export { routeMeta };
export type { PageData };
