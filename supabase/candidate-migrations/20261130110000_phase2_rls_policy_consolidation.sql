-- Phase 2: consolidate overlapping public/admin SELECT policies and
-- replace broad admin ALL policies with authenticated command-specific rules.
--
-- Preconditions verified against production pg_policies on 2026-11-30.
-- This file is intentionally kept outside supabase/migrations until separately
-- approved for production rollout.

-- 1) Remove the 15 broad admin ALL policies.
drop policy "admin manage administrations" on public.administrations;
drop policy "admin manage alumni" on public.alumni;
drop policy "admin manage announcements" on public.announcements;
drop policy "admin manage documents" on public.documents;
drop policy "admins manage event documents" on public.event_documents;
drop policy "admin manage events" on public.events;
drop policy "admin manage executives" on public.executives;
drop policy "admins manage handover records" on public.handover_records;
drop policy "admin manage media" on public.media;
drop policy "admins manage meeting documents" on public.meeting_documents;
drop policy "admins manage meetings" on public.meetings;
drop policy "admin manage membership" on public.membership_records;
drop policy "admin manage profiles" on public.profiles;
drop policy "admin manage projects" on public.projects;
drop policy "admins manage website files" on public.website_files;

-- 2) Recreate admin write access explicitly for authenticated users only.
-- Keep the active-role predicate in both UPDATE USING and WITH CHECK.
create policy administrations_admin_insert on public.administrations
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy administrations_admin_update on public.administrations
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy administrations_admin_delete on public.administrations
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy alumni_admin_insert on public.alumni
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy alumni_admin_update on public.alumni
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy alumni_admin_delete on public.alumni
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy announcements_admin_insert on public.announcements
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy announcements_admin_update on public.announcements
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy announcements_admin_delete on public.announcements
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy documents_admin_insert on public.documents
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy documents_admin_update on public.documents
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy documents_admin_delete on public.documents
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy event_documents_admin_insert on public.event_documents
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy event_documents_admin_update on public.event_documents
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy event_documents_admin_delete on public.event_documents
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy events_admin_insert on public.events
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy events_admin_update on public.events
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy events_admin_delete on public.events
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy executives_admin_insert on public.executives
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy executives_admin_update on public.executives
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy executives_admin_delete on public.executives
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy handover_records_admin_insert on public.handover_records
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy handover_records_admin_update on public.handover_records
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy handover_records_admin_delete on public.handover_records
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy media_admin_insert on public.media
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy media_admin_update on public.media
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy media_admin_delete on public.media
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy meeting_documents_admin_insert on public.meeting_documents
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy meeting_documents_admin_update on public.meeting_documents
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy meeting_documents_admin_delete on public.meeting_documents
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy meetings_admin_insert on public.meetings
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy meetings_admin_update on public.meetings
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy meetings_admin_delete on public.meetings
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy membership_records_admin_insert on public.membership_records
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy membership_records_admin_update on public.membership_records
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy membership_records_admin_delete on public.membership_records
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy profiles_admin_insert on public.profiles
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy profiles_admin_update on public.profiles
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy profiles_admin_delete on public.profiles
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy projects_admin_insert on public.projects
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy projects_admin_update on public.projects
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy projects_admin_delete on public.projects
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

create policy website_files_admin_insert on public.website_files
  for insert to authenticated with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy website_files_admin_update on public.website_files
  for update to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]))
  with check (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));
create policy website_files_admin_delete on public.website_files
  for delete to authenticated using (extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role]));

-- 3) Consolidate the 11 public SELECT policies. The admin OR is outside the
-- public visibility constraints so active admins retain archived, draft,
-- unpublished, expired and non-public row visibility from the former ALL rule.
drop policy "read public administrations" on public.administrations;
create policy "read public administrations" on public.administrations
  for select to public using (
    archived_at is null
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

drop policy "read public alumni" on public.alumni;
create policy "read public alumni" on public.alumni
  for select to public using (
    (archived_at is null and (
      visibility = 'public'::visibility_level
      or (visibility = 'student'::visibility_level and (select auth.uid()) is not null)
    ))
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

drop policy "read currently published announcements" on public.announcements;
create policy "read currently published announcements" on public.announcements
  for select to public using (
    (archived_at is null and published = true
      and (publish_at is null or publish_at <= now())
      and (expires_at is null or expires_at > now()))
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

drop policy "read documents by visibility" on public.documents;
create policy "read documents by visibility" on public.documents
  for select to public using (
    (status = 'published'::document_status and (
      visibility = 'public'::visibility_level
      or (visibility = 'student'::visibility_level and (select auth.uid()) is not null)
    ))
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

drop policy "public read published event documents" on public.event_documents;
create policy "public read published event documents" on public.event_documents
  for select to public using (
    (exists (
      select 1 from public.events e
      where e.id = event_documents.event_id
        and e.status is distinct from 'draft'::text
        and e.status is distinct from 'unpublished'::text
    ) and exists (
      select 1 from public.documents d
      where d.id = event_documents.document_id
        and d.status = 'published'::document_status
        and d.visibility = 'public'::visibility_level
    ))
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

drop policy "read published events" on public.events;
create policy "read published events" on public.events
  for select to public using (
    (archived_at is null
      and status is distinct from 'draft'::text
      and status is distinct from 'unpublished'::text)
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

drop policy "read executives" on public.executives;
create policy "read executives" on public.executives
  for select to public using (
    archived_at is null
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

drop policy "read public media" on public.media;
create policy "read public media" on public.media
  for select to public using (
    (archived_at is null and visibility = 'public'::visibility_level)
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

drop policy "public read published meeting documents" on public.meeting_documents;
create policy "public read published meeting documents" on public.meeting_documents
  for select to public using (
    exists (
      select 1 from public.documents d
      where d.id = meeting_documents.document_id
        and d.status = 'published'::document_status
        and d.visibility = 'public'::visibility_level
    )
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

drop policy "public read meetings" on public.meetings;
create policy "public read meetings" on public.meetings
  for select to public using (
    archived_at is null
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

drop policy "read public projects" on public.projects;
create policy "read public projects" on public.projects
  for select to public using (
    (archived_at is null and (
      visibility = 'public'::visibility_level
      or (visibility = 'student'::visibility_level and (select auth.uid()) is not null)
    ))
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

-- 4) Merge the overlapping SELECT policies on courses and sessions.
drop policy "admins read all courses" on public.courses;
drop policy "public read courses" on public.courses;
create policy "public read courses" on public.courses
  for select to public using (
    archived_at is null
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

drop policy "admins read all sessions" on public.sessions;
drop policy "public read sessions" on public.sessions;
create policy "public read sessions" on public.sessions
  for select to public using (
    archived_at is null
    or extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );

-- Admin SELECT on the four tables with no existing public SELECT policy.
create policy handover_records_admin_select on public.handover_records
  for select to authenticated using (
    extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );
create policy membership_records_admin_select on public.membership_records
  for select to authenticated using (
    extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );
create policy profiles_admin_select on public.profiles
  for select to authenticated using (
    extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );
create policy website_files_admin_select on public.website_files
  for select to authenticated using (
    extensions."current_role"() = any (array['admin'::app_role,'super_admin'::app_role])
  );
