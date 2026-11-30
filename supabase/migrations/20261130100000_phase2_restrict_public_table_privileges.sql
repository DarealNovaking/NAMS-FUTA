-- Remove table privileges that bypass row-level security or are not needed by the browser API.
-- Keep SELECT and RLS-governed DML unchanged; public download telemetry still needs INSERT.
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;

-- Apply the same restrictions to future tables created by either schema owner.
alter default privileges for role postgres in schema public
  revoke truncate, references, trigger on tables from anon, authenticated;

alter default privileges for role supabase_admin in schema public
  revoke truncate, references, trigger on tables from anon, authenticated;
