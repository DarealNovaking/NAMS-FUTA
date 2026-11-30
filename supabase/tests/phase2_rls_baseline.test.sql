begin;

create extension if not exists pgtap with schema extensions;

select plan(6);

-- This first suite locks down the live baseline before any RLS rewrite.
-- Behavioural role fixtures are added in the next test layer; this suite
-- intentionally checks schema/policy invariants only.

select ok(
  (
    select count(*) = 17
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind = 'r'
      and c.relname = any(array[
        'administrations','alumni','announcements','documents',
        'event_documents','events','executives','media',
        'meeting_documents','meetings','projects','courses','sessions',
        'handover_records','membership_records','profiles','website_files'
      ])
      and c.relrowsecurity
  ),
  'RLS remains enabled on all 17 tables in the Phase 2 policy review'
);

select ok(
  (
    select count(*) = 15
    from pg_policies
    where schemaname = 'public'
      and tablename = any(array[
        'administrations','alumni','announcements','documents',
        'event_documents','events','executives','media',
        'meeting_documents','meetings','projects',
        'handover_records','membership_records','profiles','website_files'
      ])
      and cmd = 'ALL'
      and qual ilike '%current_role%'
      and with_check ilike '%current_role%'
  ),
  'All 15 broad admin ALL policies retain role checks in USING and WITH CHECK'
);

select ok(
  (
    select count(*) = 6
    from pg_policies
    where schemaname = 'public'
      and tablename in ('courses','sessions')
      and policyname in (
        'admins insert courses','admins read all courses','admins update courses',
        'admins insert sessions','admins read all sessions','admins update sessions'
      )
      and (
        coalesce(qual,'') || ' ' || coalesce(with_check,'')
      ) ilike '%current_role%'
  ),
  'Course and session command-specific admin policies retain role checks'
);

select ok(
  (
    select p.prosecdef and p.provolatile = 's'
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'current_role'
    limit 1
  ),
  'public.current_role remains STABLE SECURITY DEFINER'
);

select ok(
  (
    select count(*) = 14
    from pg_trigger t
    join pg_class c on c.oid = t.tgrelid
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and not t.tgisinternal
      and c.relname = any(array[
        'administrations','alumni','announcements','documents',
        'events','executives','handover_records','media','meetings',
        'membership_records','projects','sessions','website_files','courses'
      ])
      and t.tgname = 'prevent_hard_delete'
  ),
  'The 14 reviewed tables retain their prevent_hard_delete trigger'
);

select ok(
  exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'activity_logs'
      and policyname = 'users insert own activity logs'
      and cmd = 'INSERT'
      and with_check ilike '%( SELECT auth.uid()%'
  ),
  'Activity log insert policy keeps the init-plan auth.uid() check'
);

select * from finish();
rollback;
