-- Remove table privileges that bypass row-level security or are not needed by the browser API.
-- Keep SELECT and RLS-governed DML unchanged; public download telemetry still needs INSERT.
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;

-- Apply the same restrictions to future tables created by the migration owner.
-- The migration connection is postgres; it is not a member of supabase_admin,
-- so it cannot alter that role's default ACL without a separate privileged change.
alter default privileges for role postgres in schema public
  revoke truncate, references, trigger on tables from anon, authenticated;
