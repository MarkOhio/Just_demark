import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ProjectCard, { Cover, openAction } from '../components/ProjectCard';
import { fetchProjectExtras, submitReview } from '../lib/api';
import { useApp } from '../lib/context';
import type { Media, Project, Release, Review } from '../lib/types';
import { shortDate } from '../lib/util';
import { seed } from '../lib/seed';
import { NetError, SkeletonBlock, SkeletonGrid } from '../components/Skeleton';
import { track } from '../lib/analytics';
import { PurchaseModal, naira, redownload, savedRef } from '../components/Purchase';

function ReviewForm({ p, onDone }: { p: Project; onDone: () => void }) {
  const { toast, closeModal } = useApp();
  const [stars, setStars] = useState(5); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    if (f.get('website')) { closeModal(); toast('Thanks! Your review is now live.'); return; } // honeypot: bots fill this hidden field
    setBusy(true);
    try {
      await submitReview({ project_id: p.id, display_name: String(f.get('name')).trim(), email_private: String(f.get('email') || '').trim() || null, rating: stars, body: String(f.get('body')).trim() });
      closeModal(); onDone(); toast('Thanks! Your review is now live.');
    } catch { toast('Could not submit your review. Please try again.'); setBusy(false); }
  };
  return (
    <form className="review-form" onSubmit={submit}>
      <label>Your rating</label>
      <div className="star-picker">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} className={n <= stars ? 'selected' : ''} onClick={() => setStars(n)} aria-label={`${n} stars`}>★</button>)}</div>
      <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label>Name (required)</label><input name="name" required maxLength={40} placeholder="Your name or nickname" />
      <label>Email (optional)</label><input name="email" type="email" maxLength={254} placeholder="For a response if needed" />
      <label>Your review</label><textarea name="body" required maxLength={700} placeholder="What did you think of this project?" />
      <button className="btn primary small" disabled={busy}>{busy ? 'Sending…' : 'Submit review'}</button>
    </form>
  );
}

function MediaTile({ m, i, p, portrait, onOpen }: { m: Media; i: number; p: Project; portrait: boolean; onOpen: () => void }) {
  const [ok, setOk] = useState(m.media_type === 'video');
  return (
    <button className={`media-tile ${m.media_type === 'video' ? 'video' : ''} ${portrait ? 'portrait-media' : ''} ${ok ? '' : 'skel'}`} onClick={onOpen}>
      {m.media_type === 'video' ? <span>Play project video</span>
        : <img src={m.url ?? ''} alt={m.alt_text || `${p.name} screenshot ${i + 1}`} loading="lazy" decoding="async" onLoad={() => setOk(true)} onError={() => setOk(true)} style={{ opacity: ok ? 1 : 0, transition: 'opacity .4s' }} />}
    </button>
  );
}

export default function Detail() {
  const { slug } = useParams(); const nav = useNavigate();
  const { consent, projects, loading, toast, isSaved, toggleSaved, openModal, closeModal, openPreview, refresh, announce, version } = useApp();
  const p = projects.find((x) => x.slug === slug);
  const [x, setX] = useState<{ media: Media[]; releases: Release[]; reviews: Review[] }>(() => (p && seed.extras[p.id]) || { media: [], releases: [], reviews: [] });
  const [extrasLoading, setExtrasLoading] = useState(() => !(p && seed.extras[p.id])); const [extrasError, setExtrasError] = useState(false);
  useEffect(() => { if (p) setExtrasLoading(!seed.extras[p.id]); }, [p?.id]);
  useEffect(() => { if (p) fetchProjectExtras(p.id).then((r) => { setX(r); setExtrasError(false); }).catch(() => setExtrasError(true)).finally(() => setExtrasLoading(false)); }, [p?.id, version]);
  useEffect(() => { if (p) track('project_view', { project_id: p.id }); }, [p?.id, consent?.ts]);
  const [paidRef, setPaidRef] = useState<string | null>(null);
  useEffect(() => { if (p) setPaidRef(savedRef(p.id)); }, [p?.id]);

  if (!p) return <section className="page active">{loading ? <div aria-busy="true"><SkeletonBlock h={40} w="160px" r={99} /><div style={{ height: 14 }} /><SkeletonBlock h={260} r={26} /><div style={{ height: 14 }} /><SkeletonBlock h={160} r={20} /></div> : <><p className="muted">Project not found.</p><button className="btn ghost small" onClick={() => nav('/explore')}>← Back to projects</button></>}</section>;

  const avg = p.rating;
  const desc = `${p.short_description} ${p.full_description ?? ''}`;
  const portrait = p.screenshot_orientation === 'portrait';
  const share = () => navigator.clipboard?.writeText(`${location.origin}/projects/${p.slug}/`).then(() => toast('Project link copied.')).catch(() => toast('Could not copy link.'));
  const preview = (m: Media) => openPreview(m.media_type === 'video' && m.youtube_id
    ? <iframe src={`https://www.youtube-nocookie.com/embed/${m.youtube_id}?autoplay=1`} title="Project video" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
    : <img src={m.url ?? ''} alt={m.alt_text || `${p.name} preview`} />);

  return (
    <section className="page active">
      <button className="btn ghost small" onClick={() => nav('/explore')}>← Back to projects</button>
      <div className="detail-top">
        <Cover p={p} detail />
        <div className="detail-summary">
          <div className="eyebrow">{p.type} / {p.category || 'Digital project'}</div>
          <h1>{p.name}</h1>
          <div className="rating-line"><span className="stars">★★★★★</span><b>{avg.toFixed(1)}</b><span>{p.review_count} reviews</span><span>·</span><span>Version {p.version}</span></div>
          <p>{p.short_description}</p>
          <div className="detail-actions">
            {p.is_paid && p.price_ngn
              ? <><button className="btn primary" onClick={() => openModal(`Buy ${p.name}`, <PurchaseModal p={p} />)}>{p.action_label || 'Download'} · {naira(p.price_ngn)}</button>
                  {paidRef && <button className="btn" onClick={() => redownload(p, toast)}>Download again</button>}</>
              : <button className="btn primary" onClick={() => openAction(p.action_url, toast, p.id)}>{p.action_label || 'Open project'} ↗</button>}
            {p.secondary_action_label && <button className="btn" onClick={() => openAction(p.secondary_action_url, toast, p.id)}>{p.secondary_action_label}</button>}
            <button className="btn ghost" onClick={share}>Share ↗</button>
            <button className="btn ghost" onClick={() => toggleSaved(p.slug)}>{isSaved(p.slug) ? '★ Saved' : '☆ Save'}</button>
          </div>
          {p.scan_provider && p.scan_url && <a className="scan-badge" href={p.scan_url} target="_blank" rel="noopener noreferrer" title="Automated scan result. No scanner is 100% certain.">✔ Scanned with {p.scan_provider}{p.scan_date ? ` · ${p.scan_date}` : ''} · View report ↗</a>}
          <div className="detail-facts"><span><b>{p.platform || 'Web'}</b>Platform</span><span><b>{shortDate(p.updated_at)}</b>Last updated</span><span><b>{p.version}</b>Version</span></div>
        </div>
      </div>

      <div className="detail-section detail-about-rating">
        <div className="detail-about-copy"><h2>About this project</h2>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.8 }}>{desc}</p>
          <button className="text-link" onClick={() => openModal('About ' + p.name, <><p style={{ fontSize: 13, lineHeight: 1.9, color: 'var(--muted)' }}>{desc}</p><button className="btn primary small" onClick={closeModal}>Close</button></>)}>Read more ↗</button></div>
        <div className="rating-panel"><div className="eyebrow">Project average</div><div className="rating-big">{avg.toFixed(1)}</div><div className="stars">★★★★★</div>
          <p className="muted" style={{ fontSize: 11 }}>{p.review_count} ratings and reviews</p><div style={{ fontSize: 11, color: 'var(--muted)' }}>Community rating</div></div>
      </div>

      <div className="detail-section">
        <div className="section-head" style={{ margin: '0 0 15px' }}><div><div className="eyebrow">A closer look</div><h2>Project screenshots & videos</h2></div></div>
        <div className="detail-media-track">
          {extrasLoading ? [0, 1, 2].map((n) => <div key={n} className={`media-tile skel ${portrait ? 'portrait-media' : ''}`} aria-hidden="true" />)
            : extrasError ? <NetError message="We couldn't load the screenshots. Check your connection." onRetry={refresh} />
            : x.media.length ? x.media.map((m, i) => <MediaTile key={m.id} m={m} i={i} p={p} portrait={portrait} onOpen={() => preview(m)} />)
            : [0, 1, 2].map((n) => (
              <button key={n} className="media-tile" onClick={() => toast('Screenshots have not been added yet.')}><div className="shot-ui"><div className="mock-line" /><div className="mock-line short" /><div className="mock-block" style={{ height: 60 }} /><div className="mock-line" /></div></button>
            ))}
        </div>
        <p className="muted" style={{ fontSize: 10 }}>Swipe horizontally to explore. Select an item to preview it.</p>
      </div>

      <div className="detail-section">
        <div className="section-head" style={{ margin: '0 0 15px' }}><div><div className="eyebrow">Release history</div><h2>What's new</h2></div></div>
        <div className="update-list">
          {extrasLoading ? <><SkeletonBlock h={92} /><SkeletonBlock h={92} /></> : x.releases.length ? x.releases.map((u) => <article className="update-item" key={u.id}><span className="date">{u.release_date} · VERSION {u.version}</span><h4>{u.title}</h4><p>{u.body}</p></article>) : <p className="muted">No release notes yet.</p>}
        </div>
      </div>

      <div className="detail-section">
        <div className="section-head review-heading" style={{ margin: '0 0 15px' }}><div><div className="eyebrow">Community feedback</div><h2>Ratings & reviews</h2></div>
          <button className="btn primary small" onClick={() => openModal('Write a review', <ReviewForm p={p} onDone={() => { refresh(); announce(); }} />)}>Write a review</button></div>
        <div className="review-list">
          {extrasLoading ? [0, 1, 2].map((n) => <SkeletonBlock key={n} h={110} />) : x.reviews.length ? x.reviews.map((r) => (
            <article className="review-item" key={r.id}><h4>{r.display_name} <span className="stars">{'★'.repeat(r.rating)}</span></h4><p>{r.body}</p>
              {r.admin_reply && <div className="owner-reply"><b>DEMARK replied</b><p>{r.admin_reply}</p></div>}</article>
          )) : <p className="muted" style={{ fontSize: 12 }}>No reviews yet. Be the first to leave feedback.</p>}
        </div>
      </div>

      <div className="detail-section"><div className="section-head"><div><div className="eyebrow">Keep exploring</div><h2>More projects</h2></div></div>
        {loading && projects.length < 2 ? <SkeletonGrid n={3} /> : <div className="product-grid">{projects.filter((q) => q.id !== p.id).slice(0, 3).map((q) => <ProjectCard key={q.id} p={q} />)}</div>}</div>
    </section>
  );
}
