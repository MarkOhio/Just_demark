import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../lib/context';
import type { Project } from '../lib/types';
import { coverClass } from '../lib/util';
import { CoverImg } from './ProjectCard';

export default function FeatureCarousel({ items }: { items: Project[] }) {
  const nav = useNavigate(); const { toast } = useApp();
  const [i, setI] = useState(0); const [changing, setChanging] = useState(false);
  const startX = useRef<number | null>(null); const dragged = useRef(false);
  const n = items.length;
  if (!n) return null;
  const idx = i % n;
  const go = (to: number) => { setChanging(true); setI(((to % n) + n) % n); window.setTimeout(() => setChanging(false), 230); };
  const move = (d: number) => go(idx + d);
  const p = items[idx];
  const desc = p.full_description || p.short_description || '';
  const short = desc.length > 240 ? desc.slice(0, 240).trimEnd() + '…' : desc;
  const pos = (k: number) => k === idx ? 'pos-center' : k === (idx - 1 + n) % n ? 'pos-left' : k === (idx + 1) % n ? 'pos-right' : 'pos-hidden';
  const pad = (v: number) => String(v).padStart(2, '0');
  const share = () => navigator.clipboard?.writeText(`${location.origin}/projects/${p.slug}/`).then(() => toast('Project link copied.')).catch(() => toast('Could not copy link.'));

  return (
    <div className="featured-shell"><div className="featured-layout">
      <div className={'feature-stage' + (changing ? ' is-changing' : '')} style={{ touchAction: 'pan-y' }}
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={(e) => { const x0 = startX.current; startX.current = null; if (x0 !== null && Math.abs(e.clientX - x0) > 50) { dragged.current = true; move(e.clientX < x0 ? 1 : -1); window.setTimeout(() => (dragged.current = false), 80); } }}>
        {items.map((q, k) => (
          <div key={q.id} className={`feature-card ${pos(k)}`} role="button" tabIndex={0}
            onClick={() => { if (dragged.current) return; if (k !== idx) move(((k - idx + n) % n) > n / 2 ? -1 : 1); else nav(`/projects/${q.slug}/`); }}
            onKeyDown={(e) => { if (e.key === 'Enter') nav(`/projects/${q.slug}/`); }}>
            <div className={`cover-art ${coverClass(q.slug)}`} >
              <><small>DEMARK / FEATURED</small><strong>{q.name}</strong><small>{q.category || q.type}</small></>
              {q.cover_url && <CoverImg src={q.cover_url} alt={`${q.name} cover`} />}
            </div>
          </div>
        ))}
      </div>
      <div className="feature-copy" key={p.id}>
        <div className="eyebrow">Featured {pad(idx + 1)} / {pad(n)}</div>
        <h3>{p.name}</h3>
        <p>{short} {desc.length > 240 && <button className="text-link" onClick={() => nav(`/projects/${p.slug}/`)}>Read more</button>}</p>
        <div className="feature-meta"><span>{p.type}</span><span>★ {p.rating.toFixed(1)} ({p.review_count} reviews)</span><span>v{p.version}</span></div>
        <div className="hero-actions">
          <button className="btn primary" onClick={() => nav(`/projects/${p.slug}/`)}>View project ↗</button>
          <button className="btn ghost" onClick={share}>Share</button>
        </div>
        <div className="feature-controls">
          <button className="round-control" onClick={() => move(-1)} aria-label="Previous">←</button>
          <button className="round-control" onClick={() => move(1)} aria-label="Next">→</button>
          <div className="dots">{items.map((q, k) => <button key={q.id} className={k === idx ? 'active' : ''} onClick={() => go(k)} aria-label={`Show ${q.name}`} />)}</div>
        </div>
      </div>
      <aside className="feature-side" aria-label="All featured projects">
        <div className="eyebrow">In the spotlight</div>
        {items.map((q, k) => (
          <button key={q.id} className={'side-item' + (k === idx ? ' active' : '')} onClick={() => go(k)}>
            {q.cover_url ? <img src={q.cover_url} alt="" loading="lazy" decoding="async" /> : <span className={`th ${coverClass(q.slug)}`}>{q.name[0]}</span>}
            <span><b>{q.name}</b><small>{q.type} · {q.category || q.platform || 'Project'}</small></span>
          </button>
        ))}
      </aside>
    </div></div>
  );
}
