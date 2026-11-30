begin;
create extension if not exists pgtap with schema extensions;
select plan(26);

insert into auth.users
  (id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
 ('11000000-0000-4000-8000-000000000001','authenticated','authenticated','candidate-student@nams.test','',now(),'{}','{}',now(),now()),
 ('11000000-0000-4000-8000-000000000002','authenticated','authenticated','candidate-admin@nams.test','',now(),'{}','{}',now(),now()),
 ('11000000-0000-4000-8000-000000000003','authenticated','authenticated','candidate-super@nams.test','',now(),'{}','{}',now(),now()),
 ('11000000-0000-4000-8000-000000000004','authenticated','authenticated','candidate-inactive@nams.test','',now(),'{}','{}',now(),now());

update public.profiles set role='admin' where id='11000000-0000-4000-8000-000000000002';
update public.profiles set role='super_admin' where id='11000000-0000-4000-8000-000000000003';
update public.profiles set role='admin',is_active=false where id='11000000-0000-4000-8000-000000000004';

insert into public.events(id,title,status,archived_at) values
 ('12000000-0000-4000-8000-000000000001','Candidate visible event','upcoming',null),
 ('12000000-0000-4000-8000-000000000002','Candidate draft event','draft',null),
 ('12000000-0000-4000-8000-000000000003','Candidate archived event','upcoming',now());
insert into public.documents(id,title,slug,visibility,status) values
 ('13000000-0000-4000-8000-000000000001','Candidate public published','candidate-public','public','published'),
 ('13000000-0000-4000-8000-000000000002','Candidate student published','candidate-student','student','published'),
 ('13000000-0000-4000-8000-000000000003','Candidate public draft','candidate-draft','public','draft');
insert into public.announcements(id,title,content,published,publish_at,expires_at,archived_at) values
 ('14000000-0000-4000-8000-000000000001','Candidate current','x',true,null,null,null),
 ('14000000-0000-4000-8000-000000000002','Candidate expired','x',true,null,now()-interval '1 day',null),
 ('14000000-0000-4000-8000-000000000003','Candidate unpublished','x',false,null,null,null),
 ('14000000-0000-4000-8000-000000000004','Candidate archived','x',true,null,null,now());

select is(
 (select count(*)::int from pg_policies where schemaname='public'
  and tablename in ('administrations','alumni','announcements','documents','event_documents','events','executives','handover_records','media','meeting_documents','meetings','membership_records','profiles','projects','website_files')
  and cmd='ALL'),0,'candidate removes all 15 broad admin ALL policies');
select is(
 (select count(*)::int from pg_policies where schemaname='public'
  and tablename in ('administrations','alumni','announcements','documents','event_documents','events','executives','handover_records','media','meeting_documents','meetings','membership_records','profiles','projects','website_files')
  and cmd in ('INSERT','UPDATE','DELETE')
  and roles @> array['authenticated']::name[]
  and (coalesce(qual,'')||coalesce(with_check,'')) ilike '%current_role%'),
 45,'candidate installs 45 authenticated role-checked admin DML policies');
select is(
 (select count(*)::int from pg_policies where schemaname='public'
  and tablename in ('handover_records','membership_records','profiles','website_files')
  and cmd='SELECT' and roles @> array['authenticated']::name[]),
 4,'candidate preserves admin SELECT on all four admin-only tables');
select is(
 (select count(*)::int from pg_policies where schemaname='public'
  and tablename in ('courses','sessions') and cmd='SELECT'),
 2,'candidate leaves one consolidated SELECT policy on courses and sessions');

set local role anon;
select set_config('request.jwt.claim.sub','',true);
select is((select count(*)::int from public.events),1,'anon sees only public active events');
select is((select count(*)::int from public.documents),1,'anon sees only public published documents');
select is((select count(*)::int from public.announcements),1,'anon sees only current published announcements');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-4000-8000-000000000001',true);
select is((select count(*)::int from public.events),1,'student sees only public active events');
select is((select count(*)::int from public.documents),2,'student sees public and student published documents');
select is((select count(*)::int from public.announcements),1,'student sees only current published announcements');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-4000-8000-000000000002',true);
select is((select count(*)::int from public.events),3,'active admin sees archived and draft events');
select is((select count(*)::int from public.documents),3,'active admin sees draft and non-public documents');
select is((select count(*)::int from public.announcements),4,'active admin sees expired unpublished and archived announcements');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-4000-8000-000000000004',true);
select is((select count(*)::int from public.events),1,'inactive admin does not inherit admin event visibility');
select is((select count(*)::int from public.documents),2,'inactive admin has student document visibility only');
select is((select count(*)::int from public.announcements),1,'inactive admin has public announcement visibility only');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-4000-8000-000000000003',true);
select is((select count(*)::int from public.events),3,'super-admin sees archived and draft events');
select is((select count(*)::int from public.documents),3,'super-admin sees draft and non-public documents');
select is((select count(*)::int from public.announcements),4,'super-admin sees expired unpublished and archived announcements');
reset role;

set local role anon;
select set_config('request.jwt.claim.sub','',true);
select throws_ok(
 'insert into public.events(id,title,status) values (''15000000-0000-4000-8000-000000000001'',''Anon insert'',''upcoming'')',
 '42501',null,'anonymous event insert remains denied'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-4000-8000-000000000001',true);
select throws_ok(
 'insert into public.events(id,title,status) values (''15000000-0000-4000-8000-000000000002'',''Student insert'',''upcoming'')',
 '42501',null,'student event insert remains denied'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-4000-8000-000000000002',true);
select lives_ok(
 'insert into public.events(id,title,status) values (''15000000-0000-4000-8000-000000000003'',''Admin insert'',''upcoming'')',
 'active admin event insert remains allowed'
);
select lives_ok(
 'update public.events set title=''Admin updated'' where id=''12000000-0000-4000-8000-000000000001''',
 'active admin event update remains allowed'
);
select throws_ok(
 'delete from public.events where id=''15000000-0000-4000-8000-000000000003''',
 '42501',null,'regular admin hard delete remains blocked by trigger'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-4000-8000-000000000003',true);
select lives_ok(
 'delete from public.events where id=''15000000-0000-4000-8000-000000000003''',
 'super-admin hard-delete bypass remains allowed'
);
reset role;

select * from finish();
rollback;
