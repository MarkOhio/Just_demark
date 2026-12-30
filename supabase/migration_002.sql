-- Already applied to just_demark. Run this only if you rebuild the database from schema.sql.
alter table projects drop constraint if exists projects_type_check;
alter table project_reviews drop constraint if exists project_reviews_status_check;
update project_reviews set status = 'approved' where status in ('pending','removed');
alter table project_reviews add constraint project_reviews_status_check check (status in ('approved','hidden'));
alter table project_reviews alter column status set default 'approved';
drop policy if exists reviews_insert on project_reviews;
create policy reviews_insert on project_reviews for insert to anon, authenticated with check (status = 'approved' and admin_reply is null);
insert into site_settings (key, value) values ('options', jsonb_build_object(
  'types', jsonb_build_array('Website','App','Template'),
  'categories', jsonb_build_array('Utility','Education','Commerce','Restaurant','E-commerce'),
  'platforms', jsonb_build_array('Web','Android','iOS','Windows','Mac','Cross-platform'),
  'action_labels', jsonb_build_array('Visit site','Download','Get yours now','Collaborate','Sponsor','Support'),
  'secondary_labels', jsonb_build_array('Collaborate','Sponsor','Support','Learn more'))) on conflict (key) do nothing;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-media','project-media',true,5242880,array['image/webp','image/jpeg','image/gif']) on conflict (id) do nothing;
create policy demark_admin_upload on storage.objects for insert to authenticated with check (bucket_id = 'project-media' and public.is_admin());
create policy demark_admin_update on storage.objects for update to authenticated using (bucket_id = 'project-media' and public.is_admin());
create policy demark_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'project-media' and public.is_admin());
