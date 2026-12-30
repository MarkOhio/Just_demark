import { supabase } from './supabase';
import type { Media, Project, Release, Review } from './types';

const PROJECT_COLS = 'id,slug,name,type,category,tags,short_description,full_description,cover_url,platform,version,action_label,action_url,secondary_action_label,secondary_action_url,for_sale,featured,featured_order,screenshot_orientation,published_at,updated_at,seo_title,seo_description,og_image_url,is_paid,price_ngn,scan_provider,scan_url,scan_date';
const REVIEW_COLS = 'id,project_id,display_name,rating,body,admin_reply,created_at';

function db() { if (!supabase) throw new Error('Supabase is not configured. Check your .env file.'); return supabase; }

export async function fetchProjects(): Promise<Project[]> {
  const c = db();
  const [p, r] = await Promise.all([
    c.from('projects').select(PROJECT_COLS).order('published_at', { ascending: false }),
    c.from('project_reviews').select('project_id,rating'),
  ]);
  if (p.error) throw p.error;
  const stats = new Map<string, { sum: number; n: number }>();
  for (const row of r.data ?? []) {
    const s = stats.get(row.project_id) ?? { sum: 0, n: 0 };
    s.sum += row.rating; s.n += 1; stats.set(row.project_id, s);
  }
  return (p.data ?? []).map((x) => {
    const s = stats.get(x.id);
    return { ...(x as unknown as Project), rating: s ? s.sum / s.n : 0, review_count: s?.n ?? 0 };
  });
}

export async function fetchProjectExtras(projectId: string) {
  const c = db();
  const [m, rel, rev] = await Promise.all([
    c.from('project_media').select('id,media_type,url,youtube_id,alt_text,display_order').eq('project_id', projectId).order('display_order'),
    c.from('project_releases').select('id,version,title,body,release_date').eq('project_id', projectId).order('release_date', { ascending: false }),
    c.from('project_reviews').select(REVIEW_COLS).eq('project_id', projectId).order('rating', { ascending: false }).order('created_at', { ascending: false }),
  ]);
  if (m.error && rel.error && rev.error) throw new Error('offline');
  const media = ((m.data ?? []) as unknown as Media[]).sort((a, b) => (a.media_type === b.media_type ? a.display_order - b.display_order : a.media_type === 'video' ? -1 : 1));
  return { media, releases: (rel.data ?? []) as Release[], reviews: (rev.data ?? []) as Review[] };
}

export async function submitReview(input: { project_id: string; display_name: string; email_private: string | null; rating: number; body: string }) {
  const { error } = await db().from('project_reviews').insert(input);
  if (error) throw error;
}

export interface Social { id: string; platform_name: string; icon_key: string | null; display_label: string | null; url: string; display_order: number }
export async function fetchSocials(): Promise<Social[]> {
  const { data } = await db().from('social_links').select('id,platform_name,icon_key,display_label,url,display_order').order('display_order');
  return (data ?? []) as Social[];
}
export async function subscribeNewsletter(email: string, source: string): Promise<'ok' | 'exists'> {
  const { error } = await db().from('newsletter_subscribers').insert({ email: email.trim().toLowerCase(), consent_source: source });
  if (error) { if (error.code === '23505') return 'exists'; throw error; }
  return 'ok';
}
