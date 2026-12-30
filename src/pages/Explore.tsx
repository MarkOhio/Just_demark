import ProjectCard from '../components/ProjectCard';
import { useApp } from '../lib/context';
import { NetError, SkeletonGrid } from '../components/Skeleton';

const NICE: Record<string, string> = { Website: 'Websites', App: 'Applications', Template: 'Ready-made designs' };

export default function Explore() {
  const { projects, loading, error, refresh, query, setQuery, filter, setFilter, isSaved } = useApp();
  const q = query.toLowerCase();
  const FILTERS: [string, string][] = [['All', 'All projects'], ...Array.from(new Set(projects.map((p) => p.type))).map((t): [string, string] => [t, NICE[t] ?? t]), ['Saved', 'My favourites']];
  const list = projects
    .filter((p) => filter === 'All' || (filter === 'Saved' ? isSaved(p.slug) : p.type === filter))
    .filter((p) => `${p.name} ${p.short_description} ${p.full_description ?? ''} ${p.category ?? ''} ${p.platform ?? ''} ${p.tags.join(' ')}`.toLowerCase().includes(q))
    .sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''));
  return (
    <section className="page active">
      <div className="page-intro"><div className="eyebrow">The library</div><h1>Explore projects.</h1>
        <p>Browse working web experiences, experiments and ready-to-customise website designs. Open a project to see its details, screenshots, updates and community feedback.</p></div>
      <div className="filter-row">
        {FILTERS.map(([k, label]) => <button key={k} className={'filter-chip' + (filter === k ? ' active' : '')} onClick={() => setFilter(k)}>{label}</button>)}
        <label className="searchbox">⌕ <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects..." /></label>
      </div>
      {loading && !projects.length ? <SkeletonGrid n={6} /> : error && !projects.length ? <NetError message={error} onRetry={refresh} /> : <div className="product-grid">
        {list.length ? list.map((p) => <ProjectCard key={p.id} p={p} />)
          : <p className="muted">{filter === 'Saved' ? 'You have not saved any projects yet.' : 'No projects match this search.'}</p>}
      </div>}
    </section>
  );
}
