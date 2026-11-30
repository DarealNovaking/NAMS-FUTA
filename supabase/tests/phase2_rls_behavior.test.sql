begin;
create extension if not exists pgtap with schema extensions;

select plan(37);

-- Disposable identities. Auth trigger creates student profiles; elevate only
-- the dedicated fixtures after creation. Everything rolls back at the end.
insert into auth.users
  (id, aud, role, email, encrypted_password, email_confirmed_at,
   raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
  ('10000000-0000-4000-8000-000000000001','authenticated','authenticated','pgtap-student@nams.test','',now(),'{}','{}',now(),now()),
  ('10000000-0000-4000-8000-000000000002','authenticated','authenticated','pgtap-admin@nams.test','',now(),'{}','{}',now(),now()),
  ('10000000-0000-4000-8000-000000000003','authenticated','authenticated','pgtap-super@nams.test','',now(),'{}','{}',now(),now()),
  ('10000000-0000-4000-8000-000000000004','authenticated','authenticated','pgtap-inactive@nams.test','',now(),'{}','{}',now(),now());

update public.profiles set role='admin' where id='10000000-0000-4000-8000-000000000002';
update public.profiles set role='super_admin' where id='10000000-0000-4000-8000-000000000003';
update public.profiles set role='admin', is_active=false where id='10000000-0000-4000-8000-000000000004';

insert into public.events(id,title,status,archived_at) values
 ('20000000-0000-4000-8000-000000000001','Visible event','upcoming',null),
 ('20000000-0000-4000-8000-000000000002','Draft event','draft',null),
 ('20000000-0000-4000-8000-000000000003','Archived event','upcoming',now());

insert into public.documents(id,title,slug,visibility,status) values
 ('30000000-0000-4000-8000-000000000001','Public published','pgtap-public','public','published'),
 ('30000000-0000-4000-8000-000000000002','Student published','pgtap-student','student','published'),
 ('30000000-0000-4000-8000-000000000003','Public draft','pgtap-draft','public','draft');

insert into public.event_documents(event_id,document_type,document_id) values
 ('20000000-0000-4000-8000-000000000001','report','30000000-0000-4000-8000-000000000001'),
 ('20000000-0000-4000-8000-000000000002','report','30000000-0000-4000-8000-000000000001'),
 ('20000000-0000-4000-8000-000000000001','report','30000000-0000-4000-8000-000000000002');

insert into public.announcements(id,title,content,published,publish_at,expires_at,archived_at) values
 ('40000000-0000-4000-8000-000000000001','Current','x',true,null,null,null),
 ('40000000-0000-4000-8000-000000000002','Expired','x',true,null,now()-interval '1 day',null),
 ('40000000-0000-4000-8000-000000000003','Unpublished','x',false,null,null,null),
 ('40000000-0000-4000-8000-000000000004','Archived','x',true,null,null,now());

insert into public.alumni(id,name,visibility,archived_at) values
 ('50000000-0000-4000-8000-000000000001','Public alumni','public',null),
 ('50000000-0000-4000-8000-000000000002','Student alumni','student',null),
 ('50000000-0000-4000-8000-000000000003','Archived alumni','public',now());

insert into public.projects(id,title,slug,visibility,archived_at) values
 ('60000000-0000-4000-8000-000000000001','Public project','pgtap-public-project','public',null),
 ('60000000-0000-4000-8000-000000000002','Student project','pgtap-student-project','student',null),
 ('60000000-0000-4000-8000-000000000003','Archived project','public-project-archived','public',now());

insert into public.media(id,title,file_path,visibility,archived_at) values
 ('70000000-0000-4000-8000-000000000001','Public media','pgtap/public.jpg','public',null),
 ('70000000-0000-4000-8000-000000000002','Student media','pgtap/student.jpg','student',null),
 ('70000000-0000-4000-8000-000000000003','Archived media','pgtap/archived.jpg','public',now());

insert into public.courses(id,code,title,archived_at) values
 ('80000000-0000-4000-8000-000000000001','PTAP1','Active course',null),
 ('80000000-0000-4000-8000-000000000002','PTAP2','Archived course',now());
insert into public.sessions(id,name,archived_at) values
 ('90000000-0000-4000-8000-000000000001','PGTAP-ACTIVE',null),
 ('90000000-0000-4000-8000-000000000002','PGTAP-ARCHIVED',now());


insert into public.meetings(id,year,meeting_type,title,archived_at) values
 ('a0000000-0000-4000-8000-000000000001',2026,'executive','Visible meeting',null),
 ('a0000000-0000-4000-8000-000000000002',2025,'congress','Archived meeting',now());

insert into public.meeting_documents(meeting_id,document_type,document_id) values
 ('a0000000-0000-4000-8000-000000000001','minutes','30000000-0000-4000-8000-000000000001'),
 ('a0000000-0000-4000-8000-000000000001','agenda','30000000-0000-4000-8000-000000000002');

-- Anonymous baseline
set local role anon;
select set_config('request.jwt.claim.sub','',true);
select is((select count(*)::int from public.events where id::text like '20000000-%'),1,'anon sees only non-archived, non-draft events');
select is((select count(*)::int from public.documents where id::text like '30000000-%'),1,'anon sees only published public documents');
select is((select count(*)::int from public.event_documents),1,'anon sees only links to visible event and public published document');
select is((select count(*)::int from public.announcements where id::text like '40000000-%'),1,'anon sees only current published announcements');
select is((select count(*)::int from public.alumni where id::text like '50000000-%'),1,'anon sees public non-archived alumni only');
select is((select count(*)::int from public.projects where id::text like '60000000-%'),1,'anon sees public non-archived projects only');
select is((select count(*)::int from public.media where id::text like '70000000-%'),1,'anon sees public non-archived media only');
select is((select count(*)::int from public.courses where id::text like '80000000-%'),1,'anon cannot see archived courses');
select is((select count(*)::int from public.sessions where id::text like '90000000-%'),1,'anon cannot see archived sessions');
reset role;

-- Authenticated student baseline
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select is((select count(*)::int from public.documents where id::text like '30000000-%'),2,'student sees published public and student documents');
select is((select count(*)::int from public.alumni where id::text like '50000000-%'),2,'student sees public and student alumni');
select is((select count(*)::int from public.projects where id::text like '60000000-%'),2,'student sees public and student projects');
select is((select count(*)::int from public.media where id::text like '70000000-%'),1,'student media remains public-only');
select is((select count(*)::int from public.event_documents),1,'student event-document links remain public-document-only');
reset role;

-- Active admin sees the complete moderation set, including archived/draft rows.
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
select is((select count(*)::int from public.events where id::text like '20000000-%'),3,'active admin sees archived and draft events');
select is((select count(*)::int from public.documents where id::text like '30000000-%'),3,'active admin sees draft documents');
select is((select count(*)::int from public.announcements where id::text like '40000000-%'),4,'active admin sees expired, unpublished and archived announcements');
select is((select count(*)::int from public.projects where id::text like '60000000-%'),3,'active admin sees archived and non-public projects');
select is((select count(*)::int from public.courses where id::text like '80000000-%'),2,'active admin sees archived courses');
reset role;

-- Inactive admin must fall back to student permissions.
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000004',true);
select is((select count(*)::int from public.events where id::text like '20000000-%'),1,'inactive admin does not inherit admin visibility');
reset role;


-- Active super-admin must retain the same moderation visibility as admin.
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select is((select count(*)::int from public.events where id::text like '20000000-%'),3,'active super-admin sees archived and draft events');
select is((select count(*)::int from public.documents where id::text like '30000000-%'),3,'active super-admin sees all fixture documents');
select is((select count(*)::int from public.announcements where id::text like '40000000-%'),4,'active super-admin sees expired, unpublished and archived announcements');
select is((select count(*)::int from public.projects where id::text like '60000000-%'),3,'active super-admin sees archived projects');
select is((select count(*)::int from public.courses where id::text like '80000000-%'),2,'active super-admin sees archived courses');
reset role;

-- Meeting visibility and the linked-document visibility boundary.
set local role anon;
select set_config('request.jwt.claim.sub','',true);
select is((select count(*)::int from public.meetings where id::text like 'a0000000-%'),1,'anon sees only non-archived meetings');
select is((select count(*)::int from public.meeting_documents md join public.meetings m on m.id=md.meeting_id where m.id='a0000000-0000-4000-8000-000000000001'),1,'anon sees only meeting links to public published documents');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
select is((select count(*)::int from public.meetings where id::text like 'a0000000-%'),2,'active admin sees archived meetings');
select is((select count(*)::int from public.meeting_documents md join public.meetings m on m.id=md.meeting_id where m.id='a0000000-0000-4000-8000-000000000001'),2,'active admin sees public and student meeting-document links');
reset role;

-- Verify the existing event INSERT policy: anon/student denied, active admin roles allowed.
set local role anon;
select set_config('request.jwt.claim.sub','',true);
select throws_ok(
 'insert into public.events(id,title,status) values (''b0000000-0000-4000-8000-000000000001'',''Anon write attempt'',''upcoming'')',
 '42501', null, 'anonymous users cannot insert events'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select throws_ok(
 'insert into public.events(id,title,status) values (''b0000000-0000-4000-8000-000000000002'',''Student write attempt'',''upcoming'')',
 '42501', null, 'students cannot insert events'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
select lives_ok(
 'insert into public.events(id,title,status) values (''b0000000-0000-4000-8000-000000000003'',''Admin permitted write'',''upcoming'')',
 'active admin retains event insert permission'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select lives_ok(
 'insert into public.events(id,title,status) values (''b0000000-0000-4000-8000-000000000004'',''Super-admin permitted write'',''upcoming'')',
 'active super-admin retains event insert permission'
);
reset role;


-- UPDATE and DELETE permission boundaries, including the hard-delete guard.
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
update public.events
set title='Student changed'
where id='20000000-0000-4000-8000-000000000001';
select is(
 (select title from public.events where id='20000000-0000-4000-8000-000000000001'),
 'Visible event',
 'student UPDATE is blocked by RLS and leaves the protected row unchanged'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
select lives_ok(
 'update public.events set title=''Admin updated'' where id=''20000000-0000-4000-8000-000000000001''',
 'active admin retains event update permission'
);
select throws_ok(
 'delete from public.events where id=''20000000-0000-4000-8000-000000000003''',
 '42501', null, 'admin hard delete remains blocked by preservation trigger'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select lives_ok(
 'delete from public.events where id=''20000000-0000-4000-8000-000000000003''',
 'super-admin retains the explicitly permitted hard-delete bypass'
);
reset role;

select * from finish();
rollback;
