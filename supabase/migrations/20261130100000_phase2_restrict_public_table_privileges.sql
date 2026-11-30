-- Remove table privileges that bypass row-level security or are not needed by the browser API.
-- Keep SELECT and RLS-governed DML unchanged; public download telemetry still needs INSERT.
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;

-- Apply the same restrictions to future tables created by the postgres owner.
alter default privileges for role postgres in schema public
  revoke truncate, references, trigger on tables from anon, authenticated;

-- Supabase owns another set of default privileges. Switch to that role so the
-- ALTER DEFAULT PRIVILEGES operation is authorized by the actual owner.
set role supabase_admin;
alter default privileges in schema public
  revoke truncate, references, trigger on tables from anon, authenticated;
reset role;
