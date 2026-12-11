-- CANDIDATE ONLY — review before production application.
-- NAMS archive: ordered media collections and collection assets.
-- Uses the existing private gallery bucket and existing admin Storage access policy.
-- Does not alter existing media rows or bucket policies.

begin;

create table if not exists public.media_collections (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 200),
  slug text not null unique check (length(btrim(slug)) between 1 and 220),
  description text,
  category text,
  year integer check (year is null or year between 1900 and 2200),
  event_id uuid references public.events(id) on delete set null,
  announcement_id uuid references public.announcements(id) on delete set null,
  visibility public.visibility_level not null default 'public',
  published boolean not null default false,
  cover_asset_id uuid,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  archived_by uuid references public.profiles(id) on delete set null
);

create table if not exists public.media_collection_items (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.media_collections(id) on delete cascade,
  storage_bucket text not null default 'gallery' check (storage_bucket in ('gallery','event-media')),
  file_path text not null check (length(btrim(file_path)) > 0),
  original_file_name text,
  mime_type text not null,
  file_size bigint check (file_size is null or file_size >= 0),
  media_type text not null check (media_type in ('image','video')),
  caption text,
  alt_text text,
  creator_credit text,
  rights_note text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (storage_bucket, file_path),
  unique (collection_id, display_order)
);

alter table public.media_collections enable row level security;
alter table public.media_collection_items enable row level security;

-- Return only an active profile's role. Unlike current_role(), this does not
-- default missing/inactive profiles to student. Used by collection RLS.
create or replace function public.current_active_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid())
    and p.is_active = true
  limit 1;
$$;

revoke all on function public.current_active_role() from public;
revoke all on function public.current_active_role() from anon;
grant execute on function public.current_active_role() to anon, authenticated;

drop policy if exists "read visible media collections" on public.media_collections;
create policy "read visible media collections"
on public.media_collections for select to public
using (
  archived_at is null
  and (
    (published = true and visibility = 'public'::public.visibility_level
      and (
        media_collections.event_id is null
        or exists (
          select 1 from public.events e
          where e.id = media_collections.event_id
            and e.status is distinct from 'draft'::text
            and e.status is distinct from 'unpublished'::text
            and e.archived_at is null
        )
      )
      and (
        media_collections.announcement_id is null
        or exists (
          select 1 from public.announcements a
          where a.id = media_collections.announcement_id
            and a.published = true
            and a.archived_at is null
            and (a.publish_at is null or a.publish_at <= now())
            and (a.expires_at is null or a.expires_at > now())
        )
      ))
    or (
      published = true and visibility = 'student'::public.visibility_level
      and (
        media_collections.event_id is null
        or exists (
          select 1 from public.events e
          where e.id = media_collections.event_id
            and e.status is distinct from 'draft'::text
            and e.status is distinct from 'unpublished'::text
            and e.archived_at is null
        )
      )
      and (
        media_collections.announcement_id is null
        or exists (
          select 1 from public.announcements a
          where a.id = media_collections.announcement_id
            and a.published = true
            and a.archived_at is null
            and (a.publish_at is null or a.publish_at <= now())
            and (a.expires_at is null or a.expires_at > now())
        )
      )
      and (select public.current_active_role()) = any (array['student'::public.app_role,'admin'::public.app_role,'super_admin'::public.app_role])
    )
    or (
      (select public.current_active_role()) = any (array['admin'::public.app_role,'super_admin'::public.app_role])
    )
  )
);

drop policy if exists "admins manage media collections" on public.media_collections;
create policy "admins manage media collections"
on public.media_collections for all to authenticated
using (
  (select public.current_active_role()) = any (array['admin'::public.app_role,'super_admin'::public.app_role])
)
with check (
  (select public.current_active_role()) = any (array['admin'::public.app_role,'super_admin'::public.app_role])
);

drop policy if exists "read visible media collection items" on public.media_collection_items;
create policy "read visible media collection items"
on public.media_collection_items for select to public
using (
  exists (
    select 1 from public.media_collections c
    where c.id = media_collection_items.collection_id
      and c.archived_at is null
      and c.published = true
      and (
        c.visibility = 'public'::public.visibility_level
        or (
          c.visibility = 'student'::public.visibility_level
          and (select public.current_active_role()) = any (array['student'::public.app_role,'admin'::public.app_role,'super_admin'::public.app_role])
        )
        or (
          c.visibility = 'admin'::public.visibility_level
          and (select public.current_active_role()) = any (array['admin'::public.app_role,'super_admin'::public.app_role])
        )
      )
  )
  or (
    (select public.current_active_role()) = any (array['admin'::public.app_role,'super_admin'::public.app_role])
  )
);

drop policy if exists "admins manage media collection items" on public.media_collection_items;
create policy "admins manage media collection items"
on public.media_collection_items for all to authenticated
using (
  (select public.current_active_role()) = any (array['admin'::public.app_role,'super_admin'::public.app_role])
)
with check (
  (select public.current_active_role()) = any (array['admin'::public.app_role,'super_admin'::public.app_role])
);

create index if not exists media_collections_public_listing_idx
  on public.media_collections (published, visibility, year desc)
  where archived_at is null;
create index if not exists media_collections_event_idx
  on public.media_collections (event_id) where event_id is not null;
create index if not exists media_collections_announcement_idx
  on public.media_collections (announcement_id) where announcement_id is not null;
create index if not exists media_collection_items_order_idx
  on public.media_collection_items (collection_id, display_order);

drop trigger if exists prevent_hard_delete_media_collections on public.media_collections;
create trigger prevent_hard_delete_media_collections
before delete on public.media_collections
for each row execute function public.prevent_hard_delete();

drop trigger if exists prevent_hard_delete_media_collection_items on public.media_collection_items;
create trigger prevent_hard_delete_media_collection_items
before delete on public.media_collection_items
for each row execute function public.prevent_hard_delete();

create or replace function public.set_media_collection_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_media_collection_updated_at on public.media_collections;
create trigger set_media_collection_updated_at
before update on public.media_collections
for each row execute function public.set_media_collection_updated_at();

alter table public.media_collections
  drop constraint if exists media_collections_cover_asset_fk;
alter table public.media_collections
  add constraint media_collections_cover_asset_fk
  foreign key (cover_asset_id) references public.media_collection_items(id)
  on delete set null deferrable initially deferred;

-- Prevent a collection from selecting another collection's asset as its cover.
create or replace function public.validate_media_collection_cover()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if new.cover_asset_id is not null and not exists (
    select 1
    from public.media_collection_items i
    where i.id = new.cover_asset_id
      and i.collection_id = new.id
  ) then
    raise exception 'Cover asset must belong to the same media collection'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

drop trigger if exists validate_media_collection_cover on public.media_collections;
create constraint trigger validate_media_collection_cover
after insert or update of cover_asset_id on public.media_collections
deferrable initially deferred
for each row execute function public.validate_media_collection_cover();

commit;
