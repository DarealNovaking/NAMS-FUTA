begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

select ok(
  not exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind='r' and not c.relrowsecurity
  ),
  'RLS remains enabled on every public table'
);

select ok(
  not exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind='r' and has_table_privilege('anon',c.oid,'TRUNCATE')
  ),
  'anon cannot TRUNCATE any public table'
);

select ok(
  not exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind='r' and has_table_privilege('authenticated',c.oid,'TRUNCATE')
  ),
  'authenticated cannot TRUNCATE any public table'
);

select ok(
  not exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind='r'
      and (has_table_privilege('anon',c.oid,'REFERENCES') or has_table_privilege('anon',c.oid,'TRIGGER'))
  ),
  'anon has no unnecessary REFERENCES or TRIGGER privileges'
);

select ok(
  not exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind='r'
      and (has_table_privilege('authenticated',c.oid,'REFERENCES') or has_table_privilege('authenticated',c.oid,'TRIGGER'))
  ),
  'authenticated has no unnecessary REFERENCES or TRIGGER privileges'
);

select ok(
  not exists (
    select 1 from pg_default_acl d
    cross join lateral aclexplode(d.defaclacl) a
    where d.defaclnamespace='public'::regnamespace and d.defaclobjtype='r'
      and d.defaclrole='postgres'::regrole
      and a.grantee in ('anon'::regrole,'authenticated'::regrole)
      and a.privilege_type in ('TRUNCATE','REFERENCES','TRIGGER')
  ),
  'future public tables created by postgres do not inherit dangerous API privileges'
);

select ok(
  exists (
    select 1 from pg_default_acl d
    cross join lateral aclexplode(d.defaclacl) a
    where d.defaclnamespace='public'::regnamespace and d.defaclobjtype='r'
      and d.defaclrole='supabase_admin'::regrole
      and a.grantee in ('anon'::regrole,'authenticated'::regrole)
      and a.privilege_type in ('TRUNCATE','REFERENCES','TRIGGER')
  ),
  'unmodifiable supabase_admin default ACL remains explicitly visible as a follow-up risk'
);

select ok(
  has_table_privilege('anon','public.download_logs','INSERT')
  and exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='download_logs'
      and cmd='INSERT' and 'public'=any(roles)
  ),
  'anonymous download telemetry INSERT remains available under its existing RLS policy'
);

select ok(
  has_table_privilege('authenticated','public.events','INSERT')
  and has_table_privilege('authenticated','public.events','UPDATE')
  and has_table_privilege('authenticated','public.events','DELETE'),
  'authenticated DML privileges remain available for existing RLS-governed admin workflows'
);

select * from finish();
rollback;
