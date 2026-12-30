export type ProjectType = string;
export interface Project {
  id: string; slug: string; name: string; type: ProjectType; category: string | null; tags: string[];
  short_description: string; full_description: string | null; cover_url: string | null;
  platform: string | null; version: string | null;
  action_label: string | null; action_url: string | null;
  secondary_action_label: string | null; secondary_action_url: string | null;
  for_sale: boolean; featured: boolean; featured_order: number | null;
  screenshot_orientation: 'portrait' | 'landscape';
  published_at: string | null; updated_at: string;
  seo_title: string | null; seo_description: string | null; og_image_url: string | null;
  is_paid: boolean; price_ngn: number | null; scan_provider: string | null; scan_url: string | null; scan_date: string | null;
  rating: number; review_count: number;
}
export interface Media { id: string; media_type: 'image' | 'video'; url: string | null; youtube_id: string | null; alt_text: string | null; display_order: number }
export interface Release { id: string; version: string; title: string; body: string | null; release_date: string }
export interface Review { id: string; display_name: string; rating: number; body: string; admin_reply: string | null; created_at: string }
