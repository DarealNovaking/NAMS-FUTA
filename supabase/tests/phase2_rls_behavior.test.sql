begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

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

select * from finish();
rollback;
