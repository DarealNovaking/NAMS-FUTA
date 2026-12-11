begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

select ok(
  to_regclass('public.media_collections') is not null
  and to_regclass('public.media_collection_items') is not null,
  'both media collection tables are created'
);

select ok(
  (select relrowsecurity from pg_class where oid='public.media_collections'::regclass)
  and (select relrowsecurity from pg_class where oid='public.media_collection_items'::regclass),
  'RLS is enabled on both collection tables'
);

select ok(
  exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname='current_active_role'
      and p.prosecdef=true
      and coalesce(array_to_string(p.proconfig,','),'') like '%search_path=%'
  ),
  'active role helper is SECURITY DEFINER with an explicit search_path'
);

select ok(
  has_function_privilege('anon','public.current_active_role()','EXECUTE')
  and has_function_privilege('authenticated','public.current_active_role()','EXECUTE'),
  'anonymous and authenticated callers can evaluate the safe role helper for RLS'
);

select ok(
  not exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid=p.pronamespace
    cross join lateral aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a
    where n.nspname='public' and p.proname='current_active_role'
      and a.grantee=0 and a.privilege_type='EXECUTE'
  ),
  'PUBLIC has no direct EXECUTE grant on the active role helper'
);

select set_config('request.jwt.claim.sub','',true);
select is(
  public.current_active_role(),
  null::public.app_role,
  'missing or anonymous identity resolves to no active role, not student'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='media_collections' and cmd='SELECT'
      and qual ilike '%published%' and qual ilike '%archived_at%'
      and qual ilike '%current_active_role%'
  ),
  'collection read policy checks publication, archive state and active database role'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='media_collection_items' and cmd='SELECT'
      and qual ilike '%media_collections%' and qual ilike '%current_active_role%'
  ),
  'item read policy inherits parent collection visibility'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='media_collections' and cmd='SELECT'
      and qual ilike '%events%' and qual ilike '%announcements%'
  ),
  'public and student collection reads inherit linked event and announcement publication state'
);

select ok(
  exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='media_collections'
      and policyname='admins manage media collections' and cmd='ALL'
      and qual ilike '%admin%' and with_check ilike '%admin%'
  )
  and exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='media_collection_items'
      and policyname='admins manage media collection items' and cmd='ALL'
      and qual ilike '%admin%' and with_check ilike '%admin%'
  ),
  'admin management policies protect both collection tables'
);

select ok(
  exists (select 1 from pg_indexes where schemaname='public' and indexname='media_collections_public_listing_idx')
  and exists (select 1 from pg_indexes where schemaname='public' and indexname='media_collection_items_order_idx'),
  'public listing and item ordering indexes exist'
);

select ok(
  exists (
    select 1 from pg_trigger
    where tgrelid='public.media_collections'::regclass
      and tgname='prevent_hard_delete_media_collections' and not tgisinternal
  )
  and exists (
    select 1 from pg_trigger
    where tgrelid='public.media_collection_items'::regclass
      and tgname='prevent_hard_delete_media_collection_items' and not tgisinternal
  ),
  'hard-delete guard triggers are attached to both collection tables'
);

select ok(
  exists (
    select 1 from pg_constraint
    where conrelid='public.media_collections'::regclass
      and conname='media_collections_cover_asset_fk' and condeferrable
  )
  and exists (
    select 1 from pg_trigger
    where tgrelid='public.media_collections'::regclass
      and tgname='validate_media_collection_cover' and tgconstraint <> 0
  ),
  'cover asset FK and same-collection deferred constraint trigger exist'
);

select ok(
  exists (
    select 1 from pg_trigger
    where tgrelid='public.media_collections'::regclass
      and tgname='set_media_collection_updated_at' and not tgisinternal
  ),
  'updated_at trigger is attached to collections'
);

select ok(
  exists (
    select 1 from pg_constraint
    where conrelid='public.media_collection_items'::regclass
      and contype='u' and conkey = array[
        (select attnum from pg_attribute where attrelid='public.media_collection_items'::regclass and attname='storage_bucket'),
        (select attnum from pg_attribute where attrelid='public.media_collection_items'::regclass and attname='file_path')
      ]::smallint[]
  )
  and exists (
    select 1 from pg_constraint
    where conrelid='public.media_collection_items'::regclass
      and contype='u' and conkey = array[
        (select attnum from pg_attribute where attrelid='public.media_collection_items'::regclass and attname='collection_id'),
        (select attnum from pg_attribute where attrelid='public.media_collection_items'::regclass and attname='display_order')
      ]::smallint[]
  ),
  'asset storage paths and collection ordering are unique'
);

select ok(
  exists (select 1 from information_schema.columns where table_schema='public' and table_name='media_collections' and column_name='event_id')
  and exists (select 1 from information_schema.columns where table_schema='public' and table_name='media_collections' and column_name='announcement_id')
  and exists (select 1 from information_schema.columns where table_schema='public' and table_name='media_collection_items' and column_name='alt_text')
  and exists (select 1 from information_schema.columns where table_schema='public' and table_name='media_collection_items' and column_name='rights_note'),
  'event/announcement relationships and accessibility/rights metadata columns exist'
);

select * from finish();
rollback;
