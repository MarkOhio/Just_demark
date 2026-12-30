import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../lib/context';
import type { Project } from '../lib/types';
import { coverClass } from '../lib/util';
import { track } from '../lib/analytics';

export function CoverImg({ src, alt, eager = false }: { src: string; alt: string; eager?: boolean }) {
  const [ok, setOk] = useState(false); const [bad, setBad] = useState(false); const ref = useRef<HTMLImageElement>(null);
  useEffect(() => { setBad(false); const i = ref.current; if (i?.complete && i.naturalWidth > 0) setOk(true); }, [src]);
  if (bad) return null;   // broken link: the placeholder card stays visible
  return <img ref={ref} className={'cover-img' + (ok ? ' ok' : '')} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onLoad={() => setOk(true)} onError={() => setBad(true)} />;
}

export function Cover({ p, detail = false }: { p: Project; detail?: boolean }) {
  return (
    <div className={`${coverClass(p.slug)} ${detail ? 'detail-cover' : 'product-cover'}`}>
      <div className="cover-brand">DEMARK · {p.category || 'PROJECT'}</div>
      <div className="cover-mock"><div className="mock-line" /><div className="mock-line short" /><div className="mock-block" /></div>
      <div className="cover-label">{p.name}</div>
      {p.cover_url && <CoverImg src={p.cover_url} alt={`${p.name} cover`} eager={detail} />}
    </div>
  );
}

export function openAction(url: string | null, toast: (m: string) => void, projectId?: string) {
  if (url && url.startsWith('https://')) { track('outbound_click', { project_id: projectId }); window.open(url, '_blank', 'noopener,noreferrer'); }
  else toast('This project link is not available yet.');
}

export default function ProjectCard({ p }: { p: Project }) {
  const nav = useNavigate(); const { toast } = useApp();
  const [flipped, setFlipped] = useState(false);
  const open = () => nav(`/projects/${p.slug}/`);
  return (
    <article className={'product-card' + (flipped ? ' flipped' : '')}>
      <div className="product-inner">
        <div className="product-face product-front" onClick={open}>
          <Cover p={p} />
          <div className="product-info">
            <h3>{p.name}</h3><p>{p.short_description}</p>
            <div className="card-foot"><span>{p.type} · {p.platform || 'Web'}</span>
              <button className="view-more" onClick={(e) => { e.stopPropagation(); setFlipped(true); }}>VIEW MORE ↗</button></div>
          </div>
        </div>
        <div className="product-face product-back">
          <div className="eyebrow">{p.category || p.type}</div><h3>{p.name}</h3><p>{p.full_description || p.short_description}</p>
          <div className="cta-row">
            <button className="btn primary small" onClick={(e) => { e.stopPropagation(); open(); }}>Open details</button>
            <button className="btn small" onClick={(e) => { e.stopPropagation(); openAction(p.action_url, toast, p.id); }}>{p.action_label || 'Open'}</button>
            <button className="btn small" onClick={(e) => { e.stopPropagation(); setFlipped(false); }}>Back</button>
          </div>
        </div>
      </div>
    </article>
  );
}
