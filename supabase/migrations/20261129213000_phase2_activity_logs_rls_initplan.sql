-- Cache auth.uid() as an init-plan value rather than re-evaluating it per inserted row.
drop policy if exists "users insert own activity logs" on public.activity_logs;
create policy "users insert own activity logs"
on public.activity_logs
for insert
to authenticated
with check (user_id = (select auth.uid()));
