import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import NewsletterForm from '../components/NewsletterForm';
import { fetchSocials, Social } from '../lib/api';
import { useApp } from '../lib/context';
import { seed } from '../lib/seed';
import { FAQ } from '../seo';
import { OWNER_NAME, OWNER_REGION, OWNER_SHORT, SITE_ALT_NAME, SITE_NAME } from '../lib/site';
import { iconSvg } from '../lib/icons';
import CookiePrefs from '../components/CookiePrefs';
import { NONE } from '../lib/analytics';

const CARDS = [
  ['01 / Discover', 'Find something useful', 'Browse live websites, tools, apps and ready-made designs. Each listing has its own page with a description, media, links and update history.'],
  ['02 / Use', 'Go straight to the project', 'Open a live website, download an application or inspect a design that is available for customisation.'],
  ['03 / Participate', 'Give feedback', 'Leave a rating or review on a project. Feedback helps identify issues and gives each project a visible community score.'],
  ['04 / Support', 'Help good work continue', 'Support an independent developer, sponsor a project or start a collaboration. Every contribution helps fund more useful work.'],
];

export default function About() {
  const { consent, setConsent, version } = useApp(); const { hash } = useLocation();
  const [socials, setSocials] = useState<Social[]>(() => seed.socials);
  useEffect(() => { fetchSocials().then(setSocials).catch(() => undefined); }, [version]);
  useEffect(() => { if (hash) window.setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250); }, [hash]);
  return (
    <section className="page active">
      <div className="page-intro"><div className="eyebrow">Behind the library</div><h1>One hub. Many builds.</h1>
        <p>DEMARK is a central directory for digital products and experiments created or curated by Mark. Instead of scattering projects across different links and subdomains, this hub gives every project a home, a story and a clear way to try it.</p></div>
      <div className="about-grid">{CARDS.map(([e, h, p]) => <article className="about-card" key={e}><div className="eyebrow">{e}</div><h3>{h}</h3><p>{p}</p></article>)}</div>

      <div className="about-extra">
        <article className="about-card wide" id="developer"><div className="eyebrow">The developer</div>
          <h2>{OWNER_NAME}: web developer in {OWNER_REGION}</h2>
          <p>{OWNER_NAME}, known online as {OWNER_SHORT}, is a freelance web developer based in {OWNER_REGION}. He designs and builds fast, search-friendly websites, web apps, online stores and mobile apps for businesses, startups and individuals, and shares many of them as free and open-source projects in the {SITE_NAME} ({SITE_ALT_NAME}) library.</p></article>
        <article className="about-card wide" id="services"><div className="eyebrow">Work with me</div>
          <h2>Affordable web development in Nigeria</h2>
          <ul className="seo-list"><li>Business, portfolio and landing-page websites</li><li>Online stores with secure Paystack payments</li><li>Web apps and dashboards built with React and Supabase</li><li>Mobile apps with React Native</li><li>Technical SEO: fast pages, sitemaps and search-friendly structure</li></ul>
          <p>Based in {OWNER_REGION} and working with clients across Nigeria and worldwide. Use the contact links below to describe your project and ask for a quote.</p></article>
        <article className="about-card wide" id="contact"><div className="eyebrow">Get in touch</div><h3>Contact &amp; social links</h3>
          {socials.length ? <div className="social-list">{socials.map((s) => (
            <a className="social-link" key={s.id} href={s.url} target="_blank" rel="noopener noreferrer">
              <span dangerouslySetInnerHTML={{ __html: iconSvg(s.icon_key, 19) }} /><span>{s.display_label || s.platform_name}</span></a>))}</div>
            : <p>Contact links will appear here soon.</p>}</article>

        <article className="about-card" id="newsletter"><div className="eyebrow">Newsletter</div><h3>Get updates on new apps</h3>
          <p>One short email when a new project or a big update is released. Nothing else.</p><NewsletterForm source="about_page" /></article>

        <article className="about-card" id="cookies"><div className="eyebrow">Your privacy</div><h3>Cookie preferences</h3>
          <CookiePrefs key={consent?.ts ?? 'none'} initial={consent ? { visits: consent.visits, pages: consent.pages, projects: consent.projects, sources: consent.sources } : NONE} onSave={setConsent} />
          <div className="link-row"><Link className="text-link" to="/cookies">What do cookies do? ↗</Link><Link className="text-link" to="/terms">Terms &amp; conditions ↗</Link><Link className="text-link" to="/privacy">Privacy policy ↗</Link></div></article>
        <article className="about-card wide" id="faq"><div className="eyebrow">FAQ</div><h2>Frequently asked questions</h2>
          <div className="faq">{FAQ.map(([q, ans]) => <details key={q}><summary>{q}</summary><p>{ans}</p></details>)}</div></article>
      </div>
    </section>
  );
}
