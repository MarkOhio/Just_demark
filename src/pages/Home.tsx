import { useNavigate } from 'react-router-dom';
import FeatureCarousel from '../components/FeatureCarousel';
import Hero from '../components/Hero';
import ProjectCard from '../components/ProjectCard';
import { useApp } from '../lib/context';
import { OWNER_NAME, OWNER_REGION, OWNER_SHORT, SITE_ALT_NAME, SITE_NAME } from '../lib/site';
import { NetError, SkeletonBlock, SkeletonGrid } from '../components/Skeleton';

export default function Home() {
  const nav = useNavigate(); const { projects, loading, error, refresh } = useApp();
  const waiting = loading && !projects.length;
  let featured = projects.filter((p) => p.featured).sort((a, b) => (a.featured_order ?? 99) - (b.featured_order ?? 99));
  if (!featured.length) featured = projects.slice(0, 1);
  const recent = projects.slice().sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? '')).slice(0, 6);
  return (
    <section className="page active">
      <Hero count={projects.length} />
      {error && !projects.length && <NetError message={error} onRetry={refresh} />}
      <div className="section-head"><div><div className="eyebrow">Editor's selection</div><h2>Featured projects</h2><p>The projects currently in the spotlight.</p></div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}><button className="btn ghost small" onClick={() => nav('/about#newsletter')}>✉ Get updates on new apps</button><button className="text-link" onClick={() => nav('/explore')}>View all projects ↗</button></div></div>
      {waiting ? <div className="featured-shell"><SkeletonBlock h={330} r={26} /></div> : <FeatureCarousel items={featured} />}
      <div className="section-head"><div><div className="eyebrow">Fresh from the workshop</div><h2>Recently added</h2><p>New projects and updates, newest first.</p></div>
        <button className="text-link" onClick={() => nav('/explore')}>Browse library ↗</button></div>
      {waiting ? <SkeletonGrid n={6} /> : <div className="product-grid">{recent.map((p) => <ProjectCard key={p.id} p={p} />)}</div>}
      <div className="seo-intro">
        <h2>Free &amp; open-source projects by {OWNER_SHORT}</h2>
        <p>{SITE_NAME} (also written {SITE_ALT_NAME}) is the project library of {OWNER_NAME}, an affordable web developer in {OWNER_REGION}. Try working websites, apps and tools, download free and open-source projects, or see the kind of website or app that can be built for your business. Read more about the developer and common questions on the <button className="text-link" onClick={() => nav('/about')}>About page</button>.</p>
      </div>
    </section>
  );
}
