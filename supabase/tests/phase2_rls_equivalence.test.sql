begin;
create extension if not exists pgtap with schema extensions;
select plan(95);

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



-- Additional fixtures for every table in the policy-consolidation review.
insert into public.administrations(id,name,session_id,is_current,archived_at) values
 ('d0000000-0000-4000-8000-000000000001','Active test administration','90000000-0000-4000-8000-000000000001',true,null),
 ('d0000000-0000-4000-8000-000000000002','Archived test administration','90000000-0000-4000-8000-000000000002',false,now());
insert into public.executives(id,administration_id,name,position,archived_at) values
 ('d1000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000001','Active executive','President',null),
 ('d1000000-0000-4000-8000-000000000002','d0000000-0000-4000-8000-000000000002','Archived executive','Secretary',now());
insert into public.handover_records(id,from_administration_id,to_administration_id,status,checklist,notes) values
 ('d2000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000002','completed','{}','Active fixture'),
 ('d2000000-0000-4000-8000-000000000002','d0000000-0000-4000-8000-000000000002','d0000000-0000-4000-8000-000000000001','draft','{}','Draft fixture');
insert into public.membership_records(id,user_id,membership_number,session_id,status,full_name) values
 ('d3000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','PGTAP-MEMBER-1','90000000-0000-4000-8000-000000000001','active','Student Fixture'),
 ('d3000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002','PGTAP-MEMBER-2','90000000-0000-4000-8000-000000000002','inactive','Admin Fixture');
insert into public.website_files(id,name,file_path,file_type,file_size,uploaded_by,archived_at) values
 ('d4000000-0000-4000-8000-000000000001','Active test file','pgtap/active.pdf','application/pdf',100,'10000000-0000-4000-8000-000000000002',null),
 ('d4000000-0000-4000-8000-000000000002','Archived test file','pgtap/archived.pdf','application/pdf',100,'10000000-0000-4000-8000-000000000002',now());

-- Capture the exact visible row-id sets under the existing production policy definitions.
create temporary table policy_snapshot(
  actor text not null,
  phase text not null,
  table_name text not null,
  row_ids text[] not null,
  primary key(actor,phase,table_name)
);
grant select,insert on pg_temp.policy_snapshot to anon,authenticated;

create or replace function pg_temp.capture_policy_snapshot(p_actor text,p_phase text)
returns void
language plpgsql
security invoker
as $$
declare
  v_table text;
  v_ids text[];
begin
  foreach v_table in array array['administrations','alumni','announcements','documents','event_documents','events','executives','media','meeting_documents','meetings','projects','courses','sessions','handover_records','membership_records','profiles','website_files'] loop
    execute format(
      'select coalesce(array_agg(id::text order by id::text), array[]::text[]) from public.%I',
      v_table
    ) into v_ids;
    insert into pg_temp.policy_snapshot(actor,phase,table_name,row_ids)
    values(p_actor,p_phase,v_table,v_ids);
  end loop;
end;
$$;
grant execute on function pg_temp.capture_policy_snapshot(text,text) to anon,authenticated;

set local role anon;
select set_config('request.jwt.claim.sub','',true);
select pg_temp.capture_policy_snapshot('anon','before');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select pg_temp.capture_policy_snapshot('student','before');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
select pg_temp.capture_policy_snapshot('admin','before');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select pg_temp.capture_policy_snapshot('super_admin','before');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000004',true);
select pg_temp.capture_policy_snapshot('inactive_admin','before');
reset role;

-- Candidate-only rewrite: combine SELECT visibility and split admin ALL into authenticated DML.
-- This DDL exists only inside this test transaction and is rolled back at the end.
do $$
declare
  v_table text;
  v_policy text;
  v_admin_pred text := 'extensions."current_role"() = ANY (ARRAY[''admin''::app_role, ''super_admin''::app_role])';
  v_select_pred text;
begin
  -- Drop each broad admin ALL policy, then replace it with explicit authenticated DML policies.
  for v_table,v_policy in
    select * from (values
      ('administrations','admin manage administrations'),
      ('alumni','admin manage alumni'),
      ('announcements','admin manage announcements'),
      ('documents','admin manage documents'),
      ('event_documents','admins manage event documents'),
      ('events','admin manage events'),
      ('executives','admin manage executives'),
      ('media','admin manage media'),
      ('meeting_documents','admins manage meeting documents'),
      ('meetings','admins manage meetings'),
      ('projects','admin manage projects'),
      ('handover_records','admins manage handover records'),
      ('membership_records','admin manage membership'),
      ('profiles','admin manage profiles'),
      ('website_files','admins manage website files')
    ) as policies(table_name,policy_name)
  loop
    execute format('drop policy %I on public.%I',v_policy,v_table);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (%s)',
      v_table || '_admin_insert',v_table,v_admin_pred
    );
    execute format(
      'create policy %I on public.%I for update to authenticated using (%s) with check (%s)',
      v_table || '_admin_update',v_table,v_admin_pred,v_admin_pred
    );
    execute format(
      'create policy %I on public.%I for delete to authenticated using (%s)',
      v_table || '_admin_delete',v_table,v_admin_pred
    );
  end loop;

  -- Fold the active-admin predicate around the complete original public SELECT predicate.
  for v_table in select unnest(array[
    'administrations','alumni','announcements','documents','event_documents',
    'events','executives','media','meeting_documents','meetings','projects'
  ]) loop
    v_select_pred := case v_table
      when 'administrations' then 'archived_at is null'
      when 'alumni' then '(archived_at is null and (visibility = ''public''::visibility_level or (visibility = ''student''::visibility_level and (select auth.uid()) is not null)) )'
      when 'announcements' then '(archived_at is null and published = true and (publish_at is null or publish_at <= now()) and (expires_at is null or expires_at > now()))'
      when 'documents' then '(status = ''published''::document_status and (visibility = ''public''::visibility_level or (visibility = ''student''::visibility_level and (select auth.uid()) is not null)))'
      when 'event_documents' then '(exists (select 1 from public.events e where e.id = event_documents.event_id and e.status is distinct from ''draft''::text and e.status is distinct from ''unpublished''::text) and exists (select 1 from public.documents d where d.id = event_documents.document_id and d.status = ''published''::document_status and d.visibility = ''public''::visibility_level))'
      when 'events' then '(archived_at is null and status is distinct from ''draft''::text and status is distinct from ''unpublished''::text)'
      when 'executives' then 'archived_at is null'
      when 'media' then '(archived_at is null and visibility = ''public''::visibility_level)'
      when 'meeting_documents' then '(exists (select 1 from public.documents d where d.id = meeting_documents.document_id and d.status = ''published''::document_status and d.visibility = ''public''::visibility_level))'
      when 'meetings' then 'archived_at is null'
      when 'projects' then '(archived_at is null and (visibility = ''public''::visibility_level or (visibility = ''student''::visibility_level and (select auth.uid()) is not null)))'
    end;
    execute format('drop policy %I on public.%I',
      case v_table
        when 'administrations' then 'read public administrations'
        when 'alumni' then 'read public alumni'
        when 'announcements' then 'read currently published announcements'
        when 'documents' then 'read documents by visibility'
        when 'event_documents' then 'public read published event documents'
        when 'events' then 'read published events'
        when 'executives' then 'read executives'
        when 'media' then 'read public media'
        when 'meeting_documents' then 'public read published meeting documents'
        when 'meetings' then 'public read meetings'
        when 'projects' then 'read public projects'
      end,v_table
    );
    execute format(
      'create policy %I on public.%I for select to public using ((%s) or (%s))',
      case v_table
        when 'administrations' then 'read public administrations'
        when 'alumni' then 'read public alumni'
        when 'announcements' then 'read currently published announcements'
        when 'documents' then 'read documents by visibility'
        when 'event_documents' then 'public read published event documents'
        when 'events' then 'read published events'
        when 'executives' then 'read executives'
        when 'media' then 'read public media'
        when 'meeting_documents' then 'public read published meeting documents'
        when 'meetings' then 'public read meetings'
        when 'projects' then 'read public projects'
      end,v_table,v_admin_pred,v_select_pred
    );
  end loop;

  -- Four admin-only tables retain SELECT explicitly after splitting their ALL policies.
  foreach v_table in array array['handover_records','membership_records','profiles','website_files'] loop
    execute format(
      'create policy %I on public.%I for select to authenticated using (%s)',
      v_table || '_admin_select',v_table,v_admin_pred
    );
  end loop;

  -- Courses/sessions had a separate authenticated admin SELECT policy; fold it into public SELECT.
  foreach v_table in array array['courses','sessions'] loop
    execute format('drop policy %I on public.%I',
      case v_table when 'courses' then 'admins read all courses' else 'admins read all sessions' end,
      v_table
    );
    execute format('drop policy %I on public.%I',
      case v_table when 'courses' then 'public read courses' else 'public read sessions' end,
      v_table
    );
    execute format(
      'create policy %I on public.%I for select to public using (archived_at is null or (%s))',
      case v_table when 'courses' then 'public read courses' else 'public read sessions' end,
      v_table,v_admin_pred
    );
  end loop;
end;
$$;

set local role anon;
select set_config('request.jwt.claim.sub','',true);
select pg_temp.capture_policy_snapshot('anon','after');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select pg_temp.capture_policy_snapshot('student','after');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
select pg_temp.capture_policy_snapshot('admin','after');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select pg_temp.capture_policy_snapshot('super_admin','after');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000004',true);
select pg_temp.capture_policy_snapshot('inactive_admin','after');
reset role;

select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='administrations'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='administrations'),
 'anon retains identical administrations row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='alumni'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='alumni'),
 'anon retains identical alumni row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='announcements'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='announcements'),
 'anon retains identical announcements row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='documents'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='documents'),
 'anon retains identical documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='event_documents'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='event_documents'),
 'anon retains identical event_documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='events'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='events'),
 'anon retains identical events row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='executives'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='executives'),
 'anon retains identical executives row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='media'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='media'),
 'anon retains identical media row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='meeting_documents'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='meeting_documents'),
 'anon retains identical meeting_documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='meetings'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='meetings'),
 'anon retains identical meetings row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='projects'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='projects'),
 'anon retains identical projects row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='courses'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='courses'),
 'anon retains identical courses row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='sessions'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='sessions'),
 'anon retains identical sessions row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='handover_records'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='handover_records'),
 'anon retains identical handover_records row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='membership_records'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='membership_records'),
 'anon retains identical membership_records row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='profiles'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='profiles'),
 'anon retains identical profiles row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='anon' and phase='before' and table_name='website_files'),
 (select row_ids from policy_snapshot where actor='anon' and phase='after' and table_name='website_files'),
 'anon retains identical website_files row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='administrations'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='administrations'),
 'student retains identical administrations row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='alumni'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='alumni'),
 'student retains identical alumni row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='announcements'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='announcements'),
 'student retains identical announcements row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='documents'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='documents'),
 'student retains identical documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='event_documents'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='event_documents'),
 'student retains identical event_documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='events'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='events'),
 'student retains identical events row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='executives'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='executives'),
 'student retains identical executives row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='media'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='media'),
 'student retains identical media row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='meeting_documents'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='meeting_documents'),
 'student retains identical meeting_documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='meetings'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='meetings'),
 'student retains identical meetings row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='projects'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='projects'),
 'student retains identical projects row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='courses'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='courses'),
 'student retains identical courses row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='sessions'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='sessions'),
 'student retains identical sessions row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='handover_records'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='handover_records'),
 'student retains identical handover_records row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='membership_records'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='membership_records'),
 'student retains identical membership_records row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='profiles'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='profiles'),
 'student retains identical profiles row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='student' and phase='before' and table_name='website_files'),
 (select row_ids from policy_snapshot where actor='student' and phase='after' and table_name='website_files'),
 'student retains identical website_files row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='administrations'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='administrations'),
 'admin retains identical administrations row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='alumni'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='alumni'),
 'admin retains identical alumni row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='announcements'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='announcements'),
 'admin retains identical announcements row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='documents'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='documents'),
 'admin retains identical documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='event_documents'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='event_documents'),
 'admin retains identical event_documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='events'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='events'),
 'admin retains identical events row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='executives'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='executives'),
 'admin retains identical executives row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='media'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='media'),
 'admin retains identical media row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='meeting_documents'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='meeting_documents'),
 'admin retains identical meeting_documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='meetings'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='meetings'),
 'admin retains identical meetings row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='projects'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='projects'),
 'admin retains identical projects row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='courses'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='courses'),
 'admin retains identical courses row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='sessions'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='sessions'),
 'admin retains identical sessions row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='handover_records'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='handover_records'),
 'admin retains identical handover_records row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='membership_records'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='membership_records'),
 'admin retains identical membership_records row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='profiles'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='profiles'),
 'admin retains identical profiles row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='admin' and phase='before' and table_name='website_files'),
 (select row_ids from policy_snapshot where actor='admin' and phase='after' and table_name='website_files'),
 'admin retains identical website_files row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='administrations'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='administrations'),
 'super_admin retains identical administrations row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='alumni'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='alumni'),
 'super_admin retains identical alumni row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='announcements'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='announcements'),
 'super_admin retains identical announcements row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='documents'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='documents'),
 'super_admin retains identical documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='event_documents'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='event_documents'),
 'super_admin retains identical event_documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='events'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='events'),
 'super_admin retains identical events row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='executives'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='executives'),
 'super_admin retains identical executives row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='media'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='media'),
 'super_admin retains identical media row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='meeting_documents'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='meeting_documents'),
 'super_admin retains identical meeting_documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='meetings'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='meetings'),
 'super_admin retains identical meetings row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='projects'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='projects'),
 'super_admin retains identical projects row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='courses'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='courses'),
 'super_admin retains identical courses row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='sessions'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='sessions'),
 'super_admin retains identical sessions row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='handover_records'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='handover_records'),
 'super_admin retains identical handover_records row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='membership_records'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='membership_records'),
 'super_admin retains identical membership_records row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='profiles'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='profiles'),
 'super_admin retains identical profiles row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='super_admin' and phase='before' and table_name='website_files'),
 (select row_ids from policy_snapshot where actor='super_admin' and phase='after' and table_name='website_files'),
 'super_admin retains identical website_files row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='administrations'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='administrations'),
 'inactive_admin retains identical administrations row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='alumni'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='alumni'),
 'inactive_admin retains identical alumni row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='announcements'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='announcements'),
 'inactive_admin retains identical announcements row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='documents'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='documents'),
 'inactive_admin retains identical documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='event_documents'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='event_documents'),
 'inactive_admin retains identical event_documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='events'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='events'),
 'inactive_admin retains identical events row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='executives'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='executives'),
 'inactive_admin retains identical executives row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='media'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='media'),
 'inactive_admin retains identical media row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='meeting_documents'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='meeting_documents'),
 'inactive_admin retains identical meeting_documents row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='meetings'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='meetings'),
 'inactive_admin retains identical meetings row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='projects'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='projects'),
 'inactive_admin retains identical projects row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='courses'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='courses'),
 'inactive_admin retains identical courses row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='sessions'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='sessions'),
 'inactive_admin retains identical sessions row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='handover_records'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='handover_records'),
 'inactive_admin retains identical handover_records row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='membership_records'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='membership_records'),
 'inactive_admin retains identical membership_records row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='profiles'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='profiles'),
 'inactive_admin retains identical profiles row visibility after candidate policy consolidation'
);
select is(
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='before' and table_name='website_files'),
 (select row_ids from policy_snapshot where actor='inactive_admin' and phase='after' and table_name='website_files'),
 'inactive_admin retains identical website_files row visibility after candidate policy consolidation'
);

-- Structural checks for the candidate policy shape.
select is(
 (select count(*)::int from pg_policies where schemaname='public'
  and tablename = any(array['administrations','alumni','announcements','documents','event_documents','events','executives','media','meeting_documents','meetings','projects','handover_records','membership_records','profiles','website_files'])
  and cmd='ALL'),
 0,
 'all 15 broad admin ALL policies have been removed'
);
select is(
 (select count(*)::int from pg_policies where schemaname='public'
  and tablename = any(array['administrations','alumni','announcements','documents','event_documents','events','executives','media','meeting_documents','meetings','projects','handover_records','membership_records','profiles','website_files'])
  and cmd in ('INSERT','UPDATE','DELETE')
  and roles @> array['authenticated']::name[]
  and (coalesce(qual,'') || coalesce(with_check,'')) ilike '%current_role%'),
 45,
 'all 45 replacement admin DML policies are authenticated and role-checked'
);
select is(
 (select count(*)::int from pg_policies where schemaname='public'
  and tablename in ('courses','sessions') and cmd='SELECT'),
 2,
 'courses and sessions each have one consolidated SELECT policy'
);

-- Verify write boundaries and preservation triggers under the candidate policies.
set local role anon;
select set_config('request.jwt.claim.sub','',true);
select throws_ok(
 'insert into public.events(id,title,status) values (''b1000000-0000-4000-8000-000000000001'',''Anon candidate write'',''upcoming'')',
 '42501', null, 'anonymous event INSERT remains denied after consolidation'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select throws_ok(
 'insert into public.events(id,title,status) values (''b1000000-0000-4000-8000-000000000002'',''Student candidate write'',''upcoming'')',
 '42501', null, 'student event INSERT remains denied after consolidation'
);
update public.events set title='Student candidate changed'
where id='20000000-0000-4000-8000-000000000001';
reset role;
select is(
 (select title from public.events where id='20000000-0000-4000-8000-000000000001'),
 'Visible event',
 'student UPDATE remains blocked after consolidation'
);

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
select lives_ok(
 'insert into public.events(id,title,status) values (''b1000000-0000-4000-8000-000000000003'',''Admin candidate write'',''upcoming'')',
 'active admin event INSERT remains allowed after consolidation'
);
select lives_ok(
 'update public.events set title=''Admin candidate updated'' where id=''20000000-0000-4000-8000-000000000001''',
 'active admin event UPDATE remains allowed after consolidation'
);
select throws_ok(
 'delete from public.events where id=''20000000-0000-4000-8000-000000000003''',
 '42501', null, 'regular admin hard delete remains blocked by preservation trigger'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select lives_ok(
 'delete from public.events where id=''20000000-0000-4000-8000-000000000003''',
 'super-admin hard-delete bypass remains allowed after consolidation'
);
reset role;

select * from finish();
rollback;
