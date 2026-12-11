begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users (id,aud,role,email,created_at,updated_at)
values
  ('a2000000-0000-4000-8000-000000000001','authenticated','authenticated','collection-student@example.invalid',now(),now()),
  ('a2000000-0000-4000-8000-000000000002','authenticated','authenticated','collection-inactive@example.invalid',now(),now()),
  ('a2000000-0000-4000-8000-000000000003','authenticated','authenticated','collection-admin@example.invalid',now(),now()),
  ('a2000000-0000-4000-8000-000000000004','authenticated','authenticated','collection-super@example.invalid',now(),now())
on conflict (id) do nothing;

update public.profiles set role='student',is_active=true where id='a2000000-0000-4000-8000-000000000001';
update public.profiles set role='student',is_active=false where id='a2000000-0000-4000-8000-000000000002';
update public.profiles set role='admin',is_active=true where id='a2000000-0000-4000-8000-000000000003';
update public.profiles set role='super_admin',is_active=true where id='a2000000-0000-4000-8000-000000000004';

select set_config('request.jwt.claim.sub','',true);
select is(public.current_active_role(),null::public.app_role,'anonymous identity has no active role');

select set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000001',true);
select is(public.current_active_role(),'student'::public.app_role,'active student resolves to student');

select set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000002',true);
select is(public.current_active_role(),null::public.app_role,'inactive student resolves to no role');

select set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000003',true);
select is(public.current_active_role(),'admin'::public.app_role,'active admin resolves to admin');

select set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000004',true);
select is(public.current_active_role(),'super_admin'::public.app_role,'active super-admin resolves to super_admin');

select * from finish();
rollback;
