-- DEMARK schema. Run in the Supabase SQL editor of the DEMARK project (not Salon_booking).
create extension if not exists pgcrypto;

-- ---------- Tables ----------
create table admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  type text not null check (type in ('Website','App','Template')),
  category text,
  tags text[] not null default '{}',
  short_description text not null,
  full_description text,
  cover_url text,
  platform text,
  version text,
  action_label text,
  action_url text check (action_url is null or action_url ~ '^https://'),
  secondary_action_label text,
  secondary_action_url text check (secondary_action_url is null or secondary_action_url ~ '^https://'),
  for_sale boolean not null default false,
  featured boolean not null default false,
  featured_order int,
  screenshot_orientation text not null default 'landscape' check (screenshot_orientation in ('portrait','landscape')),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  seo_title text, seo_description text, og_image_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  media_type text not null check (media_type in ('image','video')),
  url text,                      -- images: https URL
  youtube_id text check (youtube_id is null or youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  alt_text text,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

create table project_releases (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  version text not null,
  title text not null,
  body text,
  release_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table project_reviews (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  email_private text check (email_private is null or char_length(email_private) <= 254),
  rating int not null default 5 check (rating between 1 and 5),
  body text not null check (char_length(body) between 1 and 1500),
  status text not null default 'pending' check (status in ('pending','approved','removed')),
  admin_reply text,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);

create table social_links (
  id uuid primary key default gen_random_uuid(),
  platform_name text not null,
  icon_key text,
  display_label text,
  url text not null check (url ~ '^https://'),
  display_order int not null default 0,
  active boolean not null default true
);

create table newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  consent_status text not null default 'subscribed' check (consent_status in ('subscribed','unsubscribed')),
  consent_source text,
  consent_timestamp timestamptz not null default now(),
  unsubscribe_token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create table site_settings (key text primary key, value jsonb, updated_at timestamptz not null default now());

create table analytics_events (
  id bigint generated always as identity primary key,
  event_name text not null, route text, project_id uuid,
  session_id text, consent boolean not null default false,
  created_at timestamptz not null default now()
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null, amount_minor bigint not null, currency text not null,
  status text not null default 'pending' check (status in ('pending','success','failed','cancelled')),
  created_at timestamptz not null default now()
);

-- ---------- Helpers ----------
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_users where user_id = auth.uid() and active);
$$;

create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger projects_touch before update on projects for each row execute function touch_updated_at();

-- ---------- Row Level Security ----------
alter table admin_users enable row level security;
alter table projects enable row level security;
alter table project_media enable row level security;
alter table project_releases enable row level security;
alter table project_reviews enable row level security;
alter table social_links enable row level security;
alter table newsletter_subscribers enable row level security;
alter table site_settings enable row level security;
alter table analytics_events enable row level security;
alter table payments enable row level security;

create policy admin_self on admin_users for select to authenticated using (user_id = auth.uid());

create policy projects_public on projects for select using (status = 'published');
create policy projects_admin on projects for all to authenticated using (is_admin()) with check (is_admin());

create policy media_public on project_media for select
  using (exists (select 1 from projects p where p.id = project_id and p.status = 'published'));
create policy media_admin on project_media for all to authenticated using (is_admin()) with check (is_admin());

create policy releases_public on project_releases for select
  using (exists (select 1 from projects p where p.id = project_id and p.status = 'published'));
create policy releases_admin on project_releases for all to authenticated using (is_admin()) with check (is_admin());

create policy reviews_public on project_reviews for select using (status = 'approved');
create policy reviews_insert on project_reviews for insert to anon, authenticated
  with check (status = 'pending' and admin_reply is null);
create policy reviews_admin on project_reviews for all to authenticated using (is_admin()) with check (is_admin());

create policy social_public on social_links for select using (active);
create policy social_admin on social_links for all to authenticated using (is_admin()) with check (is_admin());

create policy news_insert on newsletter_subscribers for insert to anon, authenticated
  with check (consent_status = 'subscribed');
create policy news_admin on newsletter_subscribers for all to authenticated using (is_admin()) with check (is_admin());

create policy settings_public on site_settings for select using (true);
create policy settings_admin on site_settings for all to authenticated using (is_admin()) with check (is_admin());

create policy analytics_insert on analytics_events for insert to anon, authenticated with check (consent = true);
create policy analytics_admin on analytics_events for select to authenticated using (is_admin());

create policy payments_admin on payments for select to authenticated using (is_admin());

-- Column-level privacy: visitors never see reviewer emails.
revoke all on project_reviews from anon, authenticated;
grant select (id, project_id, display_name, rating, body, admin_reply, replied_at, created_at, status) on project_reviews to anon;
grant insert (project_id, display_name, email_private, rating, body) on project_reviews to anon;
grant select, insert, update, delete on project_reviews to authenticated;

revoke all on newsletter_subscribers from anon;
grant insert (email, consent_source) on newsletter_subscribers to anon;

-- Rate limiting for public inserts (basic; add Turnstile via Edge Function later)
create or replace function limit_review_rate() returns trigger language plpgsql as $$
begin
  if (select count(*) from project_reviews where project_id = new.project_id
      and created_at > now() - interval '1 minute') > 5 then
    raise exception 'Too many reviews, try again later';
  end if;
  return new;
end $$;
create trigger reviews_rate before insert on project_reviews for each row execute function limit_review_rate();

-- ---------- Public project count (used by hero chip) ----------
create or replace function published_project_count() returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from projects where status = 'published';
$$;
grant execute on function published_project_count() to anon, authenticated;

-- ---------- Placeholder seed data ----------
insert into projects (slug,name,type,category,tags,short_description,full_description,platform,version,action_label,action_url,featured,featured_order,status,published_at) values
('superwake','SuperWake','App','Utility','{alarm,mobile}','A smart alarm app that makes sure you actually wake up.','Placeholder description for SuperWake.','Android','1.0.0','Download','https://example.com/superwake',true,1,'published',now()),
('brainflip','BrainFlip','App','Education','{flashcards,study}','Flashcards that adapt to how you learn.','Placeholder description for BrainFlip.','Web','1.0.0','Visit site','https://example.com/brainflip',true,2,'published',now() - interval '1 day'),
('demark-cbt','DeMark CBT','Website','Education','{exam,cbt}','Computer-based tests for practice and revision.','Placeholder description for DeMark CBT.','Web','1.0.0','Visit site','https://example.com/cbt',true,3,'published',now() - interval '2 days'),
('shopall-chatbot','ShopAll Chatbot','Website','Commerce','{chatbot,ai}','A shopping assistant chatbot for online stores.','Placeholder description for ShopAll Chatbot.','Web','1.0.0','Visit site','https://example.com/shopall',false,null,'published',now() - interval '3 days'),
('omonuas-kitchen','Omonua''s Kitchen','Website','Restaurant','{food,menu}','A restaurant website with menu and ordering.','Placeholder description for Omonua''s Kitchen.','Web','1.0.0','Visit site','https://example.com/kitchen',false,null,'published',now() - interval '4 days'),
('storefront-template','Storefront Template','Template','E-commerce','{template,shop}','A ready-made online store design you can make your own.','Placeholder description for the Storefront template.','Web','1.0.0','Get yours now','https://example.com/template',false,null,'published',now() - interval '5 days');

-- After creating your admin user in Authentication > Users, run:
-- insert into admin_users (user_id) values ('PASTE-YOUR-AUTH-USER-UUID');
