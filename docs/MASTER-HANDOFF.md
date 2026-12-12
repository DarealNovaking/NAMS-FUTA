# NAMS FUTA Digital Archive — Master Handoff

## Status
- Phase: Phase 2 — frontend/backend foundation fixes (**IN PROGRESS; started 2026-11-29**; Phase 1 closed 2026-11-29)
- Roadmap: Phase 1 audit → Phase 2 foundation fixes → Phase 3 end-to-end QA → Phase 4 archive population → Phase 5 production readiness
- Original audit date: 2026-10-06; latest continuation: 2026-11-27
- Repository: `DarealNovaking/NAMS-FUTA`
- Branch: `main`
- Baseline commit before this handoff: `024924f574d86b2ac3842ce2fdc97827a71a352c`
- Supabase project: `NAMS` / `amswykapebeevhstmvii`
- Supabase region: `eu-west-1`
- PostgreSQL reported version: 17.6.1.166

## Product purpose
Permanent, professional, data-driven institutional archive for the National Association of Microbiology Students (NAMS), Federal University of Technology, Akure. The archive must preserve academic resources, institutional records, administrations, executives, meetings, events, projects, media, alumni, membership records, announcements, downloads and website information across successive administrations.

## Current architecture observed
- React 19 + Vite frontend
- Supabase JS client
- Supabase Auth for administrator authentication
- PostgreSQL/Supabase tables and RLS expected for authorization
- Supabase Storage for private archive files
- GitHub Pages deployment through `.github/workflows/deploy.yml` (production URL: `https://darealnovaking.github.io/NAMS-FUTA/`); Netlify/Vercel configuration files are retained but are not the active production deployment
- Lucide React icons and Three.js dependency
- Client routing implemented in `src/App.jsx`
- Public archive implemented primarily through `src/pages/ArchivePage.jsx`
- Public search through `src/pages/SearchPage.jsx`
- Admin shell through `src/pages/AdminPage.jsx`
- Generic admin CRUD through `src/pages/admin/AdminModulePage.jsx`
- Specialized document, administrator, handover, settings and activity modules

## Verified repository state
This handoff contains chronological historical notes. Later dated addenda supersede earlier findings where they conflict; use the latest Phase 1 continuation and checklist as the current operational state.

Latest commit inspected:
`024924f574d86b2ac3842ce2fdc97827a71a352c` — "Load archive accessibility and responsive polish".

Recent work already present includes public archive search/detail relationships, administration/executive route handling, media replacement/cleanup, event/meeting document relationship managers, admin account management, handover continuity UI, document upload management, and public accessibility/responsive polish.

No existing `docs/MASTER-HANDOFF.md` was found in the repository search. This file establishes it as the source of truth from this point forward.

## Important frontend findings from Batch 1
### Positive
- Frontend uses the Supabase publishable/anon client only through Vite environment variables; no service-role key was found in the inspected client files.
- Admin profile authorization currently requires an active `admin` or `super_admin` role.
- Admin account creation is delegated to the `admin-account-management` Edge Function rather than directly creating privileged Auth users in the browser.
- Archive document files are intended to remain in private Storage and admin file opening uses short-lived signed URLs.
- File upload paths use generated UUIDs and sanitized filenames.
- Document upload validation enforces a 50 MB client-side maximum and explicit MIME types.
- Admin document lifecycle includes create/update/publish/archive/delete and old-file cleanup attempts.
- Netlify SPA fallback is configured for `/* -> /index.html`.
- Footer includes the required TEAM NEXUS credit and lower attribution lines.

### Risks / gaps requiring later batches
1. Supabase database state could not yet be inspected because the project was inactive when Batch 1 began and its database connection is still unavailable while the project is coming up.
2. The actual tables, columns, constraints, RLS policies, storage policies/buckets, RPCs, Edge Functions, Auth configuration and database advisors therefore remain unverified against the live project.
3. Client-side authorization checks must not be treated as the security boundary; live RLS and privileged function authorization still need verification.
4. `AdminModulePage.jsx` currently performs broad CRUD directly from the browser. Its security correctness depends on live RLS policies, which are not yet verified.
5. The generic admin module does not currently cover every required institutional entity. Batch 2 must reconcile the required archive model against the live schema and complete missing management surfaces.
6. Public archive queries contain hard-coded category UUIDs in `ArchivePage.jsx`; these must be reconciled with live category records and ideally replaced with stable data-driven lookup where appropriate.
7. Public archive visibility/status rules are implemented in frontend queries but must be verified/enforced server-side by RLS.
8. Document download/open logging and download-specific authorization still need live verification.
9. Package versions are not fully pinned because `package.json` uses caret ranges; dependency/lockfile state needs review before release.
10. Automated browser QA (Playwright) has not been run as part of this Batch 1 audit.

## Supabase blocker
At audit start, the NAMS Supabase project reported status `INACTIVE`. A restore was requested through the connected Supabase integration and succeeded; the project moved to `COMING_UP`. Subsequent database inspection attempts returned connection refused/time-out errors. No schema mutation was performed.

The live Supabase audit must resume once the project database is reachable.

## Verification performed
- GitHub repository metadata inspected successfully.
- Latest commit history inspected successfully.
- Key frontend/auth/admin/document/handover/settings/activity files inspected.
- Repository search confirmed no existing `MASTER-HANDOFF` file.
- Supabase project metadata inspected.
- Supabase restore action succeeded.
- Supabase database inspection was attempted but remains blocked by database availability.
- No production code/database schema changes were made during this audit.

## User action required
No code action is required from the user yet.

If the Supabase project remains stuck in `COMING_UP` or continues refusing connections, the user should open the NAMS Supabase project dashboard and confirm the project/database is online. After it is online, continue Batch 1 so the live schema/RLS/storage/Auth audit can be completed.

## Next steps
1. Re-check Supabase availability.
2. Inspect all public tables, columns, foreign keys, indexes, constraints and migrations.
3. Inspect RLS enablement and policies for every exposed table.
4. Inspect Storage buckets and object policies.
5. Inspect Edge Functions, especially `admin-account-management`.
6. Inspect relevant RPC/functions and grants.
7. Run Supabase security and performance advisors.
8. Reconcile live schema against frontend assumptions and required institutional archive entities.
9. Produce the authoritative Batch 1 gap matrix.
10. Move to Batch 2 only after the live-state audit is complete.

## Required archive model
The intended model includes profiles, documents, archive categories, levels, courses, sessions, semesters, projects, events, event media/media, administrations, executives, meetings, meeting documents, event documents, alumni, membership records, announcements, activity logs, download logs, handover records and site settings, plus any supporting relational tables required by the implementation.

## Security requirements
- Public browsing without general/member login in V1.
- Administrator access only through Supabase Auth plus database-enforced authorization.
- Roles: `super_admin`, `admin`; future student/member access reserved.
- No service-role/secret key in the browser.
- Private Storage for archive files.
- Short-lived signed URLs for controlled file access.
- RLS must enforce public/student/admin visibility and administrator authorization server-side.
- Prevent IDOR/BOLA, privilege escalation, unsafe storage access, XSS/injection, secret exposure and unauthorized metadata changes.
- Activity/download logs must be protected from tampering by unprivileged clients.

## Design/product requirements
- Professional, institutional, premium visual system.
- NAMS green/lime palette with restrained microbiology/science-inspired 3D motion.
- Mobile-first, responsive and accessible.
- Avoid generic/vibe-coded styling, excessive glassmorphism/neon, cartoonish visuals and unnecessary animation.
- Footer begins with "Brought to you by TEAM NEXUS".

## Handoff rule
Update this file after every meaningful implementation/audit batch with:
- changes made
- affected files
- verification performed
- blockers
- required user actions
- next steps
- resulting commit/state


## Batch 1 live Supabase audit — 2026-10-06
Supabase is now ACTIVE_HEALTHY; the database is reachable and the live audit was completed.

### Live schema verified
- Public archive schema is present and RLS is enabled on the exposed public tables.
- Core entities verified include profiles, archive categories, levels, courses, sessions, semesters, documents, projects, administrations, executives, meetings, meeting/event document relationships, events, media, alumni, membership records, announcements, activity logs, download logs, handover records, site settings and website files.
- Storage buckets are private. Verified buckets include archive-documents (50 MB), avatars, event-media, executive-photos, gallery, project-files and website-files.
- Storage object policies currently restrict the listed archive buckets to active admin/super-admin roles through the database role helper.
- Database migrations are present through 20260907235329_finalize_nams_storage_and_security.

### Live security findings
1. HIGH PRIORITY: public.current_role() is a SECURITY DEFINER function in the exposed public schema and is executable by anonymous/authenticated roles. It reads active profile roles and is used by RLS policies. Its privilege surface should be reduced; it should not be an unrestricted public RPC.
2. HIGH PRIORITY: public.handle_new_user() is also SECURITY DEFINER and executable by anonymous/authenticated roles. It is a trigger helper and should not be exposed as a callable public RPC.
3. Supabase security advisor reports pg_trgm installed in the public schema. Move the extension to a non-exposed schema where compatible.
4. Supabase Auth leaked-password protection is disabled and should be enabled before production.
5. Several tables have multiple permissive SELECT policies because admin-management policies use broad ALL plus separate public-read policies. This is flagged by the advisor and should be simplified to explicit command-specific policies so the authorization model is easier to audit.
6. Storage buckets remain private, matching the product requirement.
7. The admin-account-management Edge Function is ACTIVE and JWT verification is enabled. Its server-side caller check validates the bearer token with Supabase Auth, requires an active admin/super-admin profile, restricts super-admin creation/assignment to super-admin callers, and globally signs out an admin when deactivated.
8. Public URL Edge Functions get-public-file-url and get-public-media-url have JWT verification disabled and require a dedicated security review of their function-body authorization before release.

### Live performance findings
- Supabase performance advisor reports 26 unindexed foreign keys across the archive schema.
- RLS policies on documents/projects/alumni/download_logs use auth calls in a way that can trigger per-row re-evaluation; these should be changed to the (select auth.uid()) pattern where applicable.
- Additional advisor findings include unused-index notices that should be reviewed after the archive has representative data; do not remove indexes blindly.
- The schema should receive targeted FK/index hardening in Batch 8 rather than ad-hoc indexing.

### Batch 1 gap matrix
| Area | State | Action |
|---|---|---|
| Supabase availability | Healthy | Complete |
| Core archive schema | Present | Reconcile with admin UI in Batch 2 |
| RLS enabled | Yes on public tables | Simplify/audit policies in Batch 7 |
| Storage buckets | Private | Keep; verify each bucket lifecycle in Batch 3 |
| Storage object authorization | Admin-gated | Test signed/public access paths in Batch 3/7 |
| Admin account Edge Function | JWT + role checks | Keep; harden CORS and audit edge cases |
| Public URL Edge Functions | JWT disabled | Inspect and harden before release |
| Security advisor | Findings present | Remediate in Batch 7 |
| Performance advisor | 26 FK index findings + RLS initplan findings | Remediate in Batch 8 |
| Admin CMS coverage | Incomplete | Batch 2 |
| Browser QA | Not yet run | Batch 9 |

## Batch 1 verification
- Supabase project status verified as ACTIVE_HEALTHY.
- Live table/column/foreign-key/RLS state inspected.
- Live PostgreSQL policies inspected.
- Storage buckets and storage.objects policies inspected.
- Database SECURITY DEFINER functions inspected.
- admin-account-management Edge Function inspected; JWT verification confirmed enabled.
- Supabase security and performance advisors executed.
- No production schema mutation was performed during this audit.

## Batch 1 blockers / user action
- No immediate user action is required to continue.
- Production release is blocked until the identified security findings are remediated and verified.
- Before enabling any public/member login in future versions, authorization claims and RLS must be re-audited.

## Resulting state
- Batch 1 live audit: COMPLETE.
- Next batch: Batch 2 — Finish Admin CMS.
- The next implementation should first reconcile the live schema with the existing admin modules and close missing management surfaces without introducing unnecessary migrations.


## Batch 2 — Admin CMS completion — 2026-10-06
### Changes made
- Expanded the generic admin CMS with management for archive categories, academic levels, courses, academic sessions, semesters and website files.
- Added these modules to the administrator dashboard under a dedicated Archive structure group.
- Added website-file upload support using the existing private `website-files` bucket with a 50 MB client-side limit and restricted MIME allowlist.
- Preserved the existing activity-log mechanism and administrator-authenticated writes.
- Added live-schema-aware ordering because levels, sessions and semesters do not all expose `created_at`.
- Prevented an archive category from selecting itself as its parent in the edit form.
- No database migration was required.

### Affected files
- `src/pages/admin/AdminModulePage.jsx`
- `src/pages/admin/AdminDashboard.jsx`
- `docs/MASTER-HANDOFF.md`

### Live data reconciliation
- `archive_categories`: 17 records
- `levels`: 5 records
- `courses`: 0 records
- `sessions`: 0 records
- `semesters`: 2 records
- `website_files`: 0 records

The empty courses/sessions/website-files tables are expected to be populated by future administrators; the new CMS surfaces are now available for that handover workflow.

### Verification
- Re-read the modified GitHub files after each sequential update.
- Reconciled the new module fields against live PostgreSQL column definitions.
- Verified the target tables exist and queried live record counts.
- Confirmed no schema mutation was needed.
- Playwright/browser execution is not available through the connected toolset, so responsive/browser regression testing remains pending for the dedicated QA batch.

### Remaining Batch 2 work / gaps
- Specialized executive management still does not expose appointment letters, portfolios or attendance as first-class admin relationships; these can be represented through documents today but should receive a more deliberate CMS workflow.
- Meeting management does not yet provide attendance/notice/agenda/minutes/resolution editing as a single workflow; relationship managers exist for meeting documents.
- Constitution/policy taxonomy is now manageable through categories/documents, but dedicated editorial presets may improve future-admin usability.
- These are product/CMS workflow gaps, not missing database primitives.

### User action
No immediate user action is required. Future administrators will need to populate courses and academic sessions before academic classification can be fully useful.

### Resulting state
Batch 2 core CMS structure: **implemented**.
Next: **Batch 3 — Document + Media Lifecycle**.


## Batch 3 — Document + Media Lifecycle — 2026-10-06
### Changes made
- Audited the complete private-storage delivery path for archive documents and public media.
- Hardened get-public-file-url to accept only the archive-documents bucket, verify the document is published/public and that the requested path exactly matches the database record, and create a short-lived signed URL.
- Added server-side download logging for public document URL issuance through download_logs.
- Hardened get-public-media-url so record types map to their intended buckets: media images to gallery, media videos to event-media, executives to executive-photos, and event cover images to event-media.
- Preserved publication/visibility checks and exact path matching for public media.
- Kept all relevant buckets private; public access remains controlled through short-lived signed URLs.

### Affected files / services
- Supabase Edge Function: get-public-file-url version 2
- Supabase Edge Function: get-public-media-url version 2
- src/pages/ArchivePage.jsx remains the public consumer of the document delivery contract.
- docs/MASTER-HANDOFF.md

### Verification
- Inspected live Storage bucket inventory and storage.objects authorization policies.
- Inspected both public URL Edge Functions before modification.
- Deployed version 2 of both Edge Functions; deployment responses reported ACTIVE.
- Confirmed download_logs exists and currently contains 0 rows; no production document download has yet exercised the new logging path.
- Confirmed no storage buckets were made public and no schema migration was required.
- Browser/Playwright end-to-end execution remains unavailable through connected tools and is therefore pending Batch 9.

### Security notes
- The functions intentionally retain JWT verification disabled because they serve public archive content without requiring user login; authorization is implemented inside the function body using server-side database lookups and exact record/path checks.
- CORS remains permissive (*) because the endpoints are public-content delivery endpoints. No secrets are exposed to the browser.
- The service-role key is server-side only in the Edge Functions.
- Upload MIME/type and size checks still occur in the admin client and should receive deeper server-side/content validation in Batch 7 if the storage policy architecture permits it.

### User action
No immediate user action is required.

### Resulting state
Batch 3 lifecycle hardening: COMPLETE for public delivery and download logging.
Next: Batch 4 — Public Archive Completion.


## Batch 4 — Public Archive Completion — 2026-10-06
### Changes made
- Reconciled the public archive taxonomy with the live archive_categories table instead of relying on hard-coded category UUIDs for academic and past-question browsing.
- Added data-driven category-slug filtering for Constitution/Policies, Academic Resources, Past Questions, Annual Reports, Financial Records and Handover Notes.
- Added public Alumni Directory browsing using the existing public alumni table and visibility field.
- Added public routes for /reports, /financial-records, /handover-notes and /alumni.
- Made administration listing records open their executive-council detail route (/executives/:administrationId) so the administration/session -> executive list relationship is navigable.
- Corrected the homepage current-administration query to use the live session_id relationship and sessions(name) rather than the stale non-existent administrations.session field.

### Affected files
- src/App.jsx
- src/pages/ArchivePage.jsx
- src/pages/HomePage.jsx
- docs/MASTER-HANDOFF.md

### Live archive reconciliation
- archive_categories contains 17 public categories including Constitution, Academic Resources, Policies, Executive Council, Past Questions, Minutes, Project Library, Events, Reports, Financial Records, Media Gallery, Alumni, Handover Notes, Membership Records, Downloads and Website Files.
- At the time of this batch, the core public content tables are empty: documents 0, projects 0, events 0, media 0, meetings 0, administrations 0, executives 0, announcements 0. The UI therefore correctly renders empty-state messaging rather than fabricated records.

### Verification
- Re-read all modified GitHub files after each update.
- Reconciled category slugs against live PostgreSQL category records.
- Reconciled homepage administration/session query against live table columns and foreign keys.
- Confirmed no database migration was required.
- Browser/Playwright execution is unavailable through the connected toolset; responsive and end-to-end browser verification remains pending Batch 9.

### Remaining public-archive gaps
- Search still depends on the existing search_public_documents RPC and does not yet include alumni/media/announcements as searchable resource types.
- /downloads?category=... does not currently apply a query-string category filter; dedicated category routes now exist for reports/financial/handover records.
- Public meeting detail currently exposes attached published documents but does not yet present document-type labels/order in the UI.
- Media display currently renders images through the public media function; video playback/download presentation needs a dedicated UX pass.
- Public alumni/session filtering and richer executive profile/appointment/portfolio presentation remain candidates for later product polish.
- RLS/security findings from Batch 1 remain scheduled for Batch 7; no broad security-policy rewrite was introduced in Batch 4.

### User action
No immediate user action is required. Administrators will need to populate sessions/courses and publish archive records before these public sections contain live content.

### Resulting state
Batch 4 public archive completion: COMPLETE for core taxonomy/routes.
Next: Batch 5 — Homepage + Brand Completion.


## Batch 5 — Homepage + Brand Completion — 2026-10-06
### Changes made
- Kept the existing NAMS visual system and restrained microbiology motion; no new animation dependency or 3D rewrite was introduced.
- Made the homepage consume the live `site_identity` setting for the institution name/title and tagline, with safe fallbacks.
- Expanded the homepage repository overview from six to eight archive areas so Alumni/Community and Downloads/Website Files are represented alongside the existing core areas.
- Added a clear repository-level CTA and a continuity statement reinforcing the archive's multi-administration purpose.
- Improved the search shortcut label to communicate both Mac and Windows/Linux conventions.
- Preserved the required TEAM NEXUS footer hierarchy and existing official logo asset path.

### Affected files
- `src/pages/HomePage.jsx`
- `src/homepage-polish.css` (new)
- `src/main.jsx`
- `docs/MASTER-HANDOFF.md`

### Verification
- Re-read the current homepage, app shell, brand layer, route styles, and package manifest from GitHub before editing.
- Confirmed the official logo asset exists at `Public/MCB Class 29 official group 20260904_180458.jpg`.
- Confirmed the existing brand layer already provides restrained scientific motion, responsive scaling and `prefers-reduced-motion` handling.
- Confirmed Supabase project status is `ACTIVE_HEALTHY`.
- No database schema or storage changes were required.
- Browser/Playwright execution is still unavailable in the connected toolset; visual/responsive browser verification remains pending Batch 9.

### Blockers / risks
- The homepage can only display real administration/news content after administrators populate and publish the corresponding records; the current empty-state behavior is intentional.
- The repository currently has a Three.js dependency, but the homepage's existing scientific visual is CSS-based. Batch 5 deliberately avoids introducing an unnecessary runtime 3D scene.

### User action
No immediate user action is required.

### Resulting state
Batch 5 homepage/brand completion: IMPLEMENTED.
Next: Batch 6 — Admin UX + Accessibility.


### Batch 5 follow-up — public footer settings
- Wired the existing `site_settings.footer_credits` record into the global public footer.
- Preserved the required TEAM NEXUS heading and the existing attribution text as fallbacks, so an unset/partial configuration cannot blank the credits.
- No schema change was required.

### Additional affected file
- `src/App.jsx`

### Verification
- Re-read `AdminSettings.jsx` to confirm `footer_credits` is an existing managed setting.
- Re-read the updated `src/App.jsx` from GitHub after the change.
- No browser automation is available; runtime rendering remains pending Batch 9.


## Batch 6 — Admin UX + Accessibility — 2026-10-06
### Changes made
- Added an explicit accessible title to the admin login page.
- Marked the dashboard module search area as a search landmark and corrected its keyboard shortcut label to support Mac and Windows/Linux.
- Added modal dialog semantics to the generic admin CRUD form.
- Added Escape-to-close behavior and a keyboard focus trap for CRUD modals, preventing Tab navigation from escaping into the page behind the dialog.
- Added initial modal focus handling and stronger visible focus states for admin controls.
- Increased action-button and form-control touch targets for mobile usability.
- Added mobile table overflow handling and a single-column module layout for narrow screens.
- Kept the existing admin architecture, Supabase flows and storage rules unchanged.

### Affected files
- `src/pages/admin/AdminLogin.jsx`
- `src/pages/admin/AdminDashboard.jsx`
- `src/pages/admin/AdminModulePage.jsx`
- `src/admin.css`
- `docs/MASTER-HANDOFF.md`

### Verification
- Corrected initial CRUD focus so the first configured text/select/date/etc. control receives focus regardless of module field naming.
- Re-read all principal admin surfaces and current admin CSS from GitHub before editing.
- Confirmed there is no GitHub Actions workflow currently present in `.github/workflows`.
- No schema, auth policy, storage, or dependency changes were made.
- Browser/Playwright is unavailable in the current connected toolset, so keyboard/focus/responsive behavior cannot yet be runtime-verified.


## Batch 7 — Security Hardening — 2026-10-06
### Changes made
- Re-audited the live Supabase security posture before changing anything.
- Revoked EXECUTE for anonymous/public and authenticated callers on the internal public.current_role() and public.handle_new_user() helper functions. These remain available to the database/security-definer/trigger execution paths that require them, but are no longer exposed as callable public RPC functions.
- Moved the pg_trgm extension from the exposed public schema into the non-exposed extensions schema.
- Updated RLS policies for alumni, projects, download logs and documents to use the Supabase (select auth.uid()) initialization-plan pattern where applicable.
- Added the corresponding reproducible migration at supabase/migrations/20261006150000_batch7_security_hardening.sql.
- Re-ran the Supabase security advisor after the changes.

### Affected files / services
- supabase/migrations/20261006150000_batch7_security_hardening.sql
- Live Supabase PostgreSQL/RLS configuration for the NAMS project.

### Verification
- Before remediation, live inspection confirmed both helper functions were SECURITY DEFINER and had EXECUTE granted to PUBLIC, anon and authenticated.
- After remediation, the functions no longer appear as security-advisor findings and the pg_trgm extension reports schema extensions.
- Security advisor now reports only one remaining warning: auth_leaked_password_protection (Supabase Auth leaked-password protection is disabled).
- The performance advisor no longer reports the previous auth_rls_initplan finding for documents/alumni/projects/download logs.
- The performance advisor still reports 26 unindexed foreign keys and unused-index notices; those are intentionally deferred to Batch 8 rather than mixed into this security batch.
- Browser/Playwright remains unavailable, so browser-level authorization and upload regression testing remains pending Batch 9.

### Remaining security issue / required user action
**User action is required before production release:** enable Supabase Auth leaked-password protection in the NAMS project's Authentication/password-security settings. This is a dashboard-level Auth configuration and is not safely changed by the database SQL interface used here.
Exact next step: open the NAMS Supabase project → Authentication → Password Security → enable Leaked Password Protection, then confirm the setting is enabled.

### Security scope intentionally deferred
- Multiple permissive SELECT-policy advisor notices remain because the existing policy architecture combines public-read policies with broad admin ALL policies. No blanket policy rewrite was performed in this batch because changing policy roles/commands without browser/auth regression tests risks altering legitimate public/admin behavior. This should be addressed as part of the final RLS review/release gate.
- Server-side content/MIME validation for uploaded files still needs a dedicated implementation review.
- Public get-public-file-url / get-public-media-url functions intentionally keep JWT verification disabled for public archive delivery; their body-level record/path authorization was previously hardened in Batch 3 and remains subject to end-to-end testing in Batch 9.

### Resulting state
Batch 7 targeted security hardening: IMPLEMENTED and verified against live Supabase.
Production release remains blocked until leaked-password protection is enabled and remaining RLS/upload/browser checks are completed.

### Next steps
1. User enables leaked-password protection in Supabase Auth.
2. Batch 8 — Database Performance + Integrity.
3. Batch 9 — Automated + Manual QA, including browser authorization/upload tests when a browser tool is available.
4. Final RLS simplification/release gate after QA evidence.


## Batch 8 — Database Performance + Integrity — 2026-10-06
### Changes made
- Audited the live PostgreSQL foreign keys, indexes, table statistics and index scan counters before changing the schema.
- Added targeted covering indexes for previously unindexed foreign keys across activity logs, administrations, alumni, announcements, archive categories, courses, documents, downloads, event/meeting documents, events, handovers, media, meetings, membership records, projects, site settings and website files.
- Added a standalone projects(level_id) index after the Supabase advisor identified that the existing (session_id, level_id) composite index did not satisfy standalone foreign-key coverage.
- Refreshed planner statistics with ANALYZE on the principal archive tables.
- Added the reproducible migration supabase/migrations/20261006160000_batch8_performance_integrity.sql.
- Deliberately did not remove unused indexes: all core content tables currently have zero rows and index scan counters therefore do not represent production workload.
- Deliberately did not add speculative CHECK/UNIQUE constraints to historical/editorial fields without first defining the intended archive rules.

### Affected files / services
- supabase/migrations/20261006160000_batch8_performance_integrity.sql
- Live Supabase PostgreSQL indexes/statistics for the NAMS project.

### Verification
- Initial performance advisor reported 26 unindexed foreign keys.
- After the index pass and final projects(level_id) index, the unindexed-foreign-key advisor finding is cleared.
- The advisor now reports unused-index notices plus the existing multiple-permissive-RLS-policy warning; unused indexes are expected while the archive has no representative data.
- Live table statistics confirmed core archive tables are still at zero rows.
- Planner statistics were refreshed with ANALYZE.
- Browser/Playwright remains unavailable; database-level performance work was verified through live PostgreSQL/advisor inspection.

### Remaining issues
- The performance advisor still reports 67 unused indexes. These should not be dropped yet because the archive is empty/pre-production; revisit after representative data and real browsing/admin traffic exist.
- Multiple permissive RLS policies remain and should be consolidated during the final RLS/security release review, with browser authorization regression tests.
- Auth leaked-password protection from Batch 7 still requires dashboard configuration by the user.
- More domain-specific integrity constraints may be appropriate after editorial workflows are populated and tested.

### User action
No new action is required for Batch 8.
Previously requested action remains: enable Supabase Auth -> Password Security -> Leaked Password Protection.

### Resulting state
Batch 8 database performance hardening: IMPLEMENTED and live-verified.
The original 26 unindexed foreign-key findings are cleared. No existing indexes were deleted.

### Next steps
1. Batch 9 — Automated + Manual QA.
2. During QA, exercise real archive queries and admin workflows, then reassess index usage.
3. Perform final RLS policy consolidation only after authorization behavior is covered by runtime tests.
4. Continue toward Batch 10 — Production/Netlify Readiness.


## Batch 9 — Automated + Manual QA — 2026-10-06
### QA scope
- Re-read the current master handoff and repository entry points before testing.
- Audited the production route map in src/App.jsx, package scripts/dependencies, main stylesheet imports, and admin page surface.
- Confirmed the repository currently has no configured test/lint script and no GitHub Actions workflow.
- Confirmed no Playwright/browser/preview runner is available in the connected toolset, so true browser rendering, responsive screenshots, keyboard traversal and upload UI execution could not be performed.

### Concrete regression found and fixed
- Batch 7 had revoked EXECUTE on public.current_role() while RLS policies still called that function directly.
- Live impersonation as anon reproduced permission denied for function current_role during a public archive query. This was a real authorization/read regression.
- Fixed by adding extensions.current_role() as a SECURITY DEFINER wrapper that is executable by anon/authenticated but is not exposed in the public schema, and updating all affected RLS policies to call the wrapper.
- Kept public.current_role() non-executable by API roles, preserving the original security objective.
- Updated the reproducible Batch 7 migration with the wrapper and policy rewrite so the fix is represented in source control.

### Live authorization verification
- Anonymous public read regression test now succeeds: 17 public archive categories are readable and the public-facing core content tables return only their currently allowed rows (all core content tables are presently empty).
- Anonymous write protection was tested against site_settings; the transaction was rejected by RLS with new row violates row-level security policy.
- This validates the critical public-read/admin-write boundary at the database layer after the helper-function fix.
- Supabase security advisor still reports leaked-password protection as the only security warning plus the expected multiple-permissive-policy findings; no new helper-function exposure finding was introduced.
- Supabase performance advisor remains at the expected unused-index notices; Batch 8's unindexed-FK finding remains cleared.

### Static application QA
- package.json contains vite build as the production build command, but there is no test/lint command.
- src/App.jsx route handling covers the declared public routes plus dynamic academic, past-question, event, meeting, executive and news paths; /search intentionally falls through to SearchPage.
- Main entry imports the expected global/feature CSS files.
- Admin directory contains the expected login/dashboard/module/document/handover/settings/activity/admin-management surfaces.
- No verified browser runtime build was claimed because the repository cannot be executed through the current connected toolset.

### Remaining QA blockers
- Browser QA is still required: public navigation, every archive detail route, admin login/session expiry, CRUD create/edit/delete, modal keyboard behavior, file uploads/replacements/deletions, signed downloads/media, mobile breakpoints, accessibility tree, loading/error/empty/success states.
- A local/CI npm run build should be executed before production release when a runnable environment is available.
- Automated tests/CI should be added or configured before release if the project is expected to have ongoing multi-administration maintenance.
- Auth leaked-password protection remains a user dashboard action from Batch 7.
- Final RLS policy consolidation remains pending; the current architecture is intentionally left behaviorally stable until browser authorization tests are available.

### Resulting state
Batch 9 database/static QA: PARTIALLY COMPLETE — critical regression found and fixed; browser/runtime QA remains blocked by tooling.
No unverified claim of browser test success was made.

### Next steps
1. User enables leaked-password protection.
2. Obtain/run a browser-capable QA environment and execute the remaining UI matrix.
3. Batch 10 — Production/Netlify Readiness, including build/deploy configuration and environment-variable review.
4. Revisit final RLS policy consolidation after browser authorization evidence.


## GitHub Pages deployment preparation — 2026-10-06

### Changes made
- Added `vite.config.js` with React plugin and `base: '/NAMS-FUTA/'` for project Pages hosting.
- Added `.github/workflows/deploy.yml` to build and publish `dist` through GitHub Pages on pushes to `main` and manual workflow dispatch.
- Updated `src/App.jsx` to normalize the GitHub Pages repository subpath and preserve the existing custom client-side routing/navigation model.
- Updated the brand logo asset path to use the Vite base URL.
- Updated `index.html` to keep the standard Vite source entry portable.
- The workflow uses `npm install` because the repository currently has no `package-lock.json`; `npm ci` would fail without a lockfile.

### Affected files
- `vite.config.js`
- `.github/workflows/deploy.yml`
- `src/App.jsx`
- `index.html`

### Verification
- GitHub repository state inspected before changes.
- Confirmed `package.json` exposes `npm run build` and the React/Vite dependencies required by the workflow.
- Confirmed no `vite.config.*` existed before this deployment setup.
- Confirmed no existing GitHub Actions workflow existed before this setup.
- Confirmed deployment workflow syntax/content and repository paths after writing.
- Browser/runtime verification and actual GitHub Pages build are still pending; this environment has no browser/Playwright runner and no repository lockfile.

### User action required
1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open **Actions → Deploy NAMS FUTA to GitHub Pages** and wait for the workflow to finish.
5. Then open the deployed Pages URL and begin Batch 9 browser QA.

Expected Pages URL:
`https://darealnovaking.github.io/NAMS-FUTA/`

### Current blockers / risks
- No `package-lock.json`: deployment uses `npm install` rather than deterministic `npm ci`. A lockfile should be introduced before final production release.
- GitHub Pages browser QA is still pending.
- Supabase leaked-password protection still requires manual enablement.
- Public SPA routing and all deep links must be verified from the deployed site.

### Next steps
1. User enables GitHub Pages → GitHub Actions and waits for the deployment workflow.
2. User tests the deployed public/admin flows and reports any failures.
3. Continue Batch 9 with browser/runtime evidence and defect fixes.
4. Complete production-readiness work before final release.


## GitHub Pages deployment debugging — 2026-10-06

### Failure reproduced
- After the user switched Settings → Pages → Source to GitHub Actions, the existing deployment workflow was triggered by the latest push.
- Latest run #5 for commit a4bbfd11ff4a9b735d6129de284440fa829d9b1f completed with failure.
- GitHub Actions job inspection showed the build job failed specifically at Setup Node.js; dependency installation, Vite build, Pages artifact upload, and deployment were never reached.
- Repository is now public, confirmed by the workflow run metadata.

### Root cause and fix
- The workflow used actions/setup-node@v4 with cache: npm while the repository has no package-lock.json.
- Removed the npm cache requirement from .github/workflows/deploy.yml, keeping Node 20 and npm install.
- This is the smallest safe CI fix; deterministic lockfile adoption remains recommended before final production release.

### Affected file
- .github/workflows/deploy.yml

### Verification
- Inspected the actual failed GitHub Actions run and job steps through GitHub.
- Confirmed failure occurred before npm install and before npm run build.
- Updated workflow and committed as 3dd2861fc024279c5045c17cf7416b25ea607ccf.
- The new commit should trigger a fresh Pages workflow automatically.

### User action
- No code action required. Open Actions → Deploy NAMS FUTA to GitHub Pages and monitor the newest run.
- If the new run is green, open the Pages URL and begin browser QA.

### Current status
- GitHub Pages source: GitHub Actions.
- Deployment: not yet verified successful after the CI fix.
- Browser QA: still pending until a successful deployment is available.

## GitHub Pages build failure — AdminModulePage syntax fix — 2026-10-06

- Run #8 (`37493375055`) was inspected directly through GitHub Actions logs.
- CI infrastructure is healthy: checkout, Node 20 setup, dependency installation, and Vite startup all succeeded; `npm install` added 75 packages and reported 0 vulnerabilities.
- Build failed at `src/pages/admin/AdminModulePage.jsx:61:202` with esbuild `Expected ")" but found ";"`.
- Root cause: the `edit()` handler had an unmatched closing parenthesis around `setForm(Object.fromEntries(...))`.
- Fixed the handler by computing `nextForm` separately and then calling `setForm(nextForm)`.
- Affected file: `src/pages/admin/AdminModulePage.jsx`.
- Fix commit: `9d2326528ec3665050621d00f77daf057f43ceef`.
- Verification performed: exact CI failure reproduced from GitHub Actions logs and offending source line inspected; fix committed. A fresh Pages workflow should trigger from the fix commit.
- Current status: deployment still not verified successful; browser QA remains blocked until a green Pages deployment exists.
- User action: none yet; wait for the new workflow run and report whether it is green or red.


## GitHub Pages Run #10 — second AdminModulePage syntax fix — 2026-10-06

- Run #10 (`37493777636`) reached the Vite production build successfully; CI checkout, Node 20, and `npm install` all passed.
- Build failed at `src/pages/admin/AdminModulePage.jsx:74:44` with `Expected ";" but found ")"`.
- Root cause: the file-field loop used assignment-style destructuring (`for(const[name,,type,,bucket]=cfg.fields)`) instead of iterating with `of`.
- Fixed to `for(const[name,,type,,bucket] of cfg.fields)`.
- Affected file: `src/pages/admin/AdminModulePage.jsx`.
- Fix commit: `261835d3de851ce3e31ebf461f12c026c9919d7b`.
- Verification: inspected the exact CI error and source lines; corrected the offending syntax. Fresh Pages workflow should trigger automatically.
- Current status: deployment not yet verified successful; browser QA remains pending.


## Production debugging pass — 2026-10-09
### Confirmed deployment defects
- The Vite base was hard-coded to `/NAMS-FUTA/`, so Netlify/root deployments would generate incorrect asset URLs and app links.
- GitHub Pages had a `404.html` route-capture fallback, but `src/App.jsx` never consumed `sessionStorage.spa-route`; direct nested URLs therefore lost the requested route after fallback.
- The admin module selector read the raw browser pathname. Under GitHub Pages' `/NAMS-FUTA/` prefix, it parsed the wrong segment and could fail to open the requested admin module.
- GitHub Pages and Netlify require different base paths; the repository now defaults Vite to root deployment and sets `VITE_BASE_PATH=/NAMS-FUTA/` only in the GitHub Pages workflow.
### Changes made
- `vite.config.js`: configurable `base`, defaulting to `/`.
- `.github/workflows/deploy.yml`: explicit GitHub Pages base path at build time.
- `src/App.jsx`: deployment-aware URL generation and path normalization; consumes/restores saved GitHub Pages SPA routes and restores the canonical browser URL.
- `src/pages/AdminPage.jsx`: normalizes admin module routing against Vite's base path.
- `public/404.html`: handles unavailable session storage without stopping fallback.
### Verification status
- GitHub connection permissions were confirmed: repository `DarealNovaking/NAMS-FUTA`, branch `main`, push permission `true`.
- Changes were committed to `main`; GitHub Actions deployment/build status and live browser behavior still require checking after the workflow runs.
- No local npm build or browser automation was run in this tool session; do not treat the site as production-verified until CI and live route checks pass.
### Next checks
1. Inspect the latest GitHub Pages workflow run and build logs.
2. Verify GitHub Pages homepage and direct `/NAMS-FUTA/admin` / `/NAMS-FUTA/admin/login` loads.
3. For Netlify, use root base path and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in site environment variables.
4. Verify administrator login, role/profile lookup, public data queries and Edge Function calls with browser console/network logs.

## Admin password recovery troubleshooting — 2026-10-10

### User-reported problem and resolution so far
- The administrator could not sign in because the password was forgotten. The deployed admin login initially did not visibly offer a working password-reset flow.
- Added a **Forgot password?** flow using Supabase Auth `resetPasswordForEmail`, plus a dedicated `/admin/reset-password` page for setting and confirming a new password.
- Initially, the reset form reported that authentication was not configured. Inspection found that the GitHub Pages workflow built the app without the Vite environment variables needed by `src/lib/supabase.js`.
- Updated `.github/workflows/deploy.yml` to supply the Supabase project URL and publishable client key during the production build. This is a publishable browser key, not a service-role secret.
- The user then received the reset email, confirming the request reached the email delivery flow.
- The first email link opened `localhost:3000`. The code was updated to use the explicit production reset URL rather than deriving it from the current origin.
- The user updated Supabase Authentication → URL Configuration so the production redirect was accepted. The user reports that the email link then opened the production reset page.
- The reset page then reported **“Auth session missing”** when attempting to set the password.
- Updated `src/pages/admin/AdminLogin.jsx` to establish a recovery session before enabling password entry. It handles Supabase PKCE `?code=` links with `exchangeCodeForSession`, supports access/refresh tokens in the URL hash with `setSession`, checks `getSession()`, and only enables password submission after a valid session is available.
- The user has hit the password-reset email rate limit for today. No successful password change has yet been confirmed. Do not send further reset requests until the rate limit clears.

### Commits and deployment evidence
- `0c1bc9dbdf5bdd77b7a0242b0f5b8e1d8045b74d` — Configure Supabase client in GitHub Pages build.
- `de3f17e593f1e7e79e4ce8fe06c8c91fb7b568e9` — Force password recovery links to production site.
- `b0b4d646077147cd9dbca613b2b9414eda385a2e` — Establish Supabase recovery session before password update.
- Latest recovery-session deployment run: https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/38007244447 — completed successfully (2026-10-10).
- Production admin URL: https://darealnovaking.github.io/NAMS-FUTA/admin
- Production reset URL: https://darealnovaking.github.io/NAMS-FUTA/admin/reset-password
- Repository: `DarealNovaking/NAMS-FUTA`, branch `main`.

### Supabase URL Configuration notes
- Recommended **Site URL**: `https://darealnovaking.github.io/NAMS-FUTA/` (the general archive homepage).
- Required **Redirect URL allowlist entry**: `https://darealnovaking.github.io/NAMS-FUTA/admin/reset-password`.
- The user temporarily set the Site URL to the reset route because using the homepage naturally opens the general archive. Keep the distinction clear: Site URL is the default destination; the reset route should be explicitly allowlisted and passed as the recovery redirect.
- Since the user reports the link now opens the production reset page, avoid changing Supabase settings again without evidence it is necessary.

### Next session checklist
1. Do not request a reset email immediately; the user has reached the reset-email rate limit. Wait until Supabase permits another request.
2. Confirm the latest deployment is still green if needed; do not create another deployment unless a new defect is found.
3. Once rate limit clears, open the production admin page and request exactly one fresh reset email.
4. Open the newest email link. Wait for the reset page to finish verifying the recovery session.
5. Enter a new password (minimum 8 characters) and confirmation; submit once.
6. Verify the success notice and test sign-in at the production admin URL.
7. If the session still fails, capture the exact on-page error and inspect the Supabase Auth email template/link type and redirect settings. Do not ask the user to share the reset URL, access token, refresh token, password, or other secrets.
8. After password change succeeds, resume Phase 3 remaining work from the existing batches and continue updating this handoff after each meaningful batch.

### Current status
- GitHub Pages Supabase client configuration: deployed.
- Production redirect hardcoding: deployed.
- Recovery session establishment before `updateUser`: deployed.
- Reset email delivery: user confirmed email received.
- End-to-end password change: **PENDING**, blocked by the user's temporary reset-email rate limit.
- Immediate user action: none tonight; resume when the rate limit clears.


## Phase 3 hardening continuation — 2026-10-10

### Live database checks completed
- Confirmed RLS is enabled on all 23 inspected public tables: profiles, archive_categories, levels, sessions, semesters, courses, documents, administrations, alumni, announcements, events, executives, handover_records, activity_logs, download_logs, event_documents, meeting_documents, media, meetings, membership_records, projects, site_settings and website_files.
- Confirmed the public data tables generally use server-side policies that gate writes through `extensions.current_role()` to `admin` or `super_admin`; public read policies are separate and visibility-aware on documents, projects, alumni, media and announcements.
- Confirmed `site_settings` currently exposes only SELECT for the approved public keys (`site_identity`, `footer_credits`, `contact`, `about_nams`, `national_body`) and no client-facing write policy was present in the inspected policy listing.
- Confirmed `activity_logs` has SELECT restricted to admin/super_admin and INSERT constrained to the caller's own user ID, with no UPDATE/DELETE policy listed. This is client-facing append-only behavior, not protection against database owners/service-role access.
- Storage policy review found the listed archive-related buckets (`archive-documents`, `project-files`, `gallery`, `executive-photos`, `event-media`, `avatars`, `website-files`) are governed by authenticated admin/super_admin policies for read, upload, update and delete. Storage object deletion is therefore still available to privileged admins; deleting a storage object can orphan a database record or break a historical reference if the application cleanup sequence fails.
- Core history tables include `sessions`, `administrations`, `handover_records`; documents have a first-class `archived` status. Current write policies for core history tables include broad admin manage policies, so hard-delete prevention is not yet confirmed.
- The live role enum remains `student`, `admin`, `super_admin`. The existing policies and current app authorization are built around admin/super_admin. The proposed separate Content Administrator / Records Supervisor / Technical Custodian roles are NOT implemented. Do not add role enum values until all policies, UI permissions and privileged Edge Functions are migrated together.
- The handover table supports draft/completed records and checklist JSON, but a complete role-restricted sign-off and outgoing-admin revocation workflow still needs end-to-end verification.

### Important limits / follow-up
- A database migration attempting to split broad management policies into insert/update-only policies was blocked before execution. No such policy change should be assumed applied.
- No data was intentionally deleted or overwritten in this audit.
- Storage bucket visibility/configuration and each delete/replace UI path still require targeted verification. Current storage policies show privileged access boundaries, but do not prove all buckets are private or that old-file cleanup is atomic.
- Automated browser QA has not yet been executed. Phase 3 is not yet ready to declare complete.

### QA and release gate
1. Verify admin login and recovery end-to-end after the Supabase reset-email rate limit clears.
2. Test that direct access and API writes to site identity settings fail for ordinary admin users.
3. Test public, student-authenticated and admin visibility for documents/projects/alumni/media.
4. Test document upload, replacement, archive, restore/publish transitions, signed URL access and failed-upload cleanup.
5. Confirm deleting a document/media item cannot silently destroy the only historical file; verify metadata/file consistency after each action.
6. Confirm old administration/session records remain visible after creating a new administration; verify handover completion, audit logging and account revocation.
7. Test storage access as anonymous, student, admin and super_admin; confirm intended bucket privacy and no cross-bucket access.
8. Test public archive search/detail, announcements scheduling, event/meeting document relationships, mobile header/logo and locked footer attribution.
9. Check GitHub Actions deployment result and inspect browser console/network errors before calling QA passed.

### Current Phase 3 status
- Website identity/footer protection, removal of settings from the normal admin navigation, site-settings write-policy removal, and client-policy audit-log append-only restrictions were implemented in earlier hardening batches.
- This continuation completed a live policy/RLS inventory and documented the remaining risks. It did not implement granular admin roles or hard-delete safeguards because the proposed policy migration was blocked and must not be represented as deployed.
- Phase 3 remains **IN PROGRESS** pending a safe, tested preservation migration, role/handover decisions, storage bucket verification and end-to-end QA.


## Full Phase 3 QA pass — 2026-10-10

### Scope and evidence
This pass combined repository source review, GitHub Actions deployment verification, read-only Supabase schema/data/policy checks, and Supabase security/performance advisor results. Direct HTTP/browser testing of the live GitHub Pages site could not be completed from this execution environment: DNS resolution for the live domain failed in the shell, and the web fetcher returned cache misses. Therefore, this is a substantial static/database QA pass, not a claim that real-user browser QA has passed.

### Deployment
- Latest documentation commit: `71216e7b272b886f099527b49e33be0253376b2e`.
- GitHub Actions run `38062669206` completed with conclusion `success`.
- Workflow builds with Vite base path `/NAMS-FUTA/` and configured Supabase URL/publishable client key. No service-role key was found in the inspected workflow/client configuration.
- `package.json` defines a build script but no test or lint script. The dependency versions use caret ranges. The repository root listing did not show a lockfile in the inspected portion; dependency reproducibility needs confirmation.

### Live database checks
- RLS enabled on all 23 inspected public tables.
- All seven Storage buckets are configured private: `archive-documents`, `avatars`, `event-media`, `executive-photos`, `gallery`, `project-files`, `website-files`. Bucket-level file-size and MIME restrictions are configured.
- Storage object policies allow authenticated `admin`/`super_admin` accounts to read, upload, update and delete objects in those buckets. This is a privileged capability; file deletion/replacement and database cleanup must be tested together.
- One active admin/super_admin profile exists in the database.
- No orphaned references were found in the tested checks for document category/session/level, administration session, executive administration, event-document document, or meeting-document document references.
- The `search_public_documents(search_query text, result_limit integer)` RPC exists and is SECURITY INVOKER, so caller RLS should remain in effect.
- The current database has 17 archive categories but **zero rows** in each of the following inspected tables: documents, sessions, administrations, executives, events, meetings, projects, announcements and handover_records. About/contact settings are present but their key content fields are blank. This means the live archive currently lacks institutional content; it is not a populated archive ready for acceptance.
- No data was modified as part of these checks.

### Findings — must address before release
1. **P0/P1 — Empty institutional archive.** Populate and verify approved seed/historical data (sessions, administrations, executive records, documents and other content) before content completeness can pass. Do not fabricate historical records.
2. **P1 — Destructive admin CRUD.** Generic admin modules expose Delete actions; broad admin manage policies permit hard deletes for several institutional tables. A failed migration attempt did not change this. Establish safe archive/soft-delete and hard-delete authorization, especially for sessions, administrations, handovers and linked records, before relying on long-term preservation.
3. **P1 — End-to-end QA not completed.** Browser-level navigation, responsive layout, form interactions, Auth flows, signed URLs, uploads, replacements and failure handling remain unverified because the live site could not be fetched from this environment. Manually run the QA checklist below from a browser.
4. **P1 — Password recovery still needs human end-to-end confirmation.** Previous handoff says the reset link reached the production page but the password change had not been confirmed; rate limit was reached. Do not declare administrator access fully recovered until a password change and fresh sign-in succeed.
5. **P1 — Admin role separation not implemented.** Only `student`, `admin`, `super_admin` are currently supported. Content Administrator / Records Supervisor / Technical Custodian remains a design requirement, not a deployed capability.
6. **P2 — Leaked password protection disabled.** Supabase security advisor reports `auth_leaked_password_protection` warning. Enable it in Supabase Auth password security settings.
7. **P2 — RLS performance lints.** Advisor flags repeated auth-function evaluation in `activity_logs` insert policy and multiple permissive policies on numerous tables. Optimize policies only after regression testing; do not blindly drop policies that intentionally combine public reads with admin writes.
8. **P2 — Storage cleanup risks.** Admin UI deletes database records and then removes file objects (or removes uploaded files after an error). This is not atomic; test failure scenarios and prioritize archival/soft-delete for historical files.
9. **P2 — No automated project test/lint scripts.** Add reproducible build/static checks and browser regression tests; pin dependencies with a lockfile if one is not already committed.

### Manual browser QA required
- Public home and logo load; header/footer links stay under the GitHub Pages base path.
- Open every public route directly in a fresh tab and reload: about, constitution, academics and level subroutes, past questions and course subroutes, projects/details, events/details, gallery, meetings/details, executives/administrations, library, downloads, news/details, reports, financial records, handover notes, alumni, contact, search.
- Verify missing/empty data shows friendly empty states and no console errors.
- Search terms, filters, query-string search and no-result behavior.
- Admin login, invalid credentials, inactive/non-admin profile rejection, refresh persistence, logout, direct protected URLs, and password recovery/reset/sign-in.
- Create/edit/publish/unpublish/archive/restore a test document; verify visibility with anonymous and authenticated users; verify signed URL expiry and file replacement cleanup. Use a clearly labeled disposable test record and remove it after testing only if safe.
- Test upload MIME/size boundaries and failed upload/save paths; ensure neither orphaned files nor records occur.
- Test all admin modules' create/edit/delete behaviors, especially sessions, administrations, handovers, event/meeting relations and media.
- Verify site identity settings cannot be changed through UI or direct API by an ordinary admin.
- Test anonymous/student/admin access against private Storage and private membership data.
- Check mobile widths, keyboard navigation, labels, focus, dialog dismissal, contrast, and 404/deep-link refresh behavior.
- Verify footer attribution remains locked and correct.

### Current QA result
- Repository/deployment checks: PASS for latest workflow run.
- Database structural/security spot checks: PARTIAL PASS (RLS enabled, private buckets and core references checked).
- Content readiness: FAIL (core archive tables empty; about/contact content fields blank).
- Preservation/hard-delete safety: FAIL / unresolved.
- Security advisor: WARN (leaked-password protection disabled; RLS performance warnings).
- Browser end-to-end QA: BLOCKED / NOT RUN in this environment.
- Overall: **NOT QA-READY**. Do not label Phase 3 complete until P1 findings are addressed and browser end-to-end checks pass.


## Phase 1 reconciliation — 2026-11-27

### Scope and safety
This checkpoint reconciles the existing handoff against the current `main` branch, live Supabase metadata/schema, current deployment workflow, and a read-only production browser smoke test. It is an inventory/reconciliation pass only.
- No application code was changed.
- No database schema, data, RLS policy, storage bucket/object, Edge Function, Auth setting, or deployment setting was changed.
- The only intended repository write in this batch is this handoff update.

### Current source-of-truth state
- Repository: `DarealNovaking/NAMS-FUTA`
- Branches: `main` only.
- Latest branch commit observed: `0a1757058809266cd924706d559852fc3078fcfc` — `Scope admin return link to repository base path` (2026-10-10 15:58:28 UTC).
- Supabase project: `NAMS`, ref `amswykapebeevhstmvii`, region `eu-west-1`, PostgreSQL 17.6.1.166.
- Supabase status: `ACTIVE_HEALTHY`.
- Supabase API URL returned by the project integration: `https://amswykapebeevhstmvii.supabase.co`.
- Frontend build workflow sets `VITE_SUPABASE_URL` to the same project URL. The deployed frontend target therefore matches the intended NAMS Supabase project at the source-configuration level.
- The frontend key in the workflow is a publishable/anon client key, not a service-role key. No service-role key is present in the inspected browser configuration.

### Migration history — critical repository/database divergence
Live Supabase reports these 12 applied migrations, in order:
1. `20260904231135_initial_nams_archive_schema`
2. `20260907234156_expand_nams_archive_for_handover`
3. `20260907234337_harden_public_archive_and_admin_security`
4. `20260907234350_add_nams_archive_metadata_and_search_v2`
5. `20260907234545_harden_public_archive_visibility_and_storage`
6. `20260907234553_harden_auth_profile_defaults`
7. `20260907234601_add_admin_account_state`
8. `20260907234627_tighten_public_schedule_and_archive_indexes`
9. `20260907235329_finalize_nams_storage_and_security`
10. `20261010140744_protect_site_identity_from_content_admins`
11. `20261010144503_make_activity_logs_append_only`
12. `20261104062436_preservation_and_taxonomy_write_access`

The current GitHub `supabase/migrations/` directory contains only:
- `20261006150000_batch7_security_hardening.sql`
- `20261006160000_batch8_performance_integrity.sql`

Neither of those two repository filenames appears in the live applied migration list. Therefore:
- The 12 production-applied migration records are not represented by the current migration files in GitHub.
- The two migration files currently in GitHub are not recorded as applied in the live migration list.
- The repository is not presently a reliable, reproducible migration history for the production database.
- Do not run `supabase db push`, apply either repository migration, reset the database, or create replacement migrations until every live migration has been reconciled with the actual schema/policies/functions and the intended deployment baseline.
- The next migration-reconciliation task must recover historical SQL where possible from Git history/backups, inspect the live catalog for the final definitions, identify whether the two Batch 7/8 files were superseded or never applied, and produce a verified baseline plus a documented migration plan. Never invent old migration SQL and present it as the original.

### Deployment configuration — authoritative target identified
The active repository workflow is `.github/workflows/deploy.yml`:
- Workflow name: `Deploy NAMS FUTA to GitHub Pages`.
- Trigger: push to `main` and manual dispatch.
- Build: Node 20, `npm install`, `npm run build`.
- Vite base path: `/NAMS-FUTA/`.
- Deploy target: GitHub Pages.
- Latest workflow run observed: run `52`, ID `38065763495`, commit `0a1757058809266cd924706d559852fc3078fcfc`, conclusion `success` (2026-10-10 15:58 UTC).
- A previous near-simultaneous run for an intermediate commit was cancelled as the later push superseded it; the final run for the current head succeeded.
- Production URL recorded in the handoff and used in the browser test: `https://darealnovaking.github.io/NAMS-FUTA/`.

Configuration drift:
- `README.md` still says Hosting: Netlify.
- `netlify.toml` and `vercel.json` remain in the repository as alternate/stale deployment configuration.
- GitHub Pages is the actual configured deployment target in the current workflow and latest successful run. README should be corrected and unused deployment configs should be retained or removed only after confirming the user's intended hosting choice; do not switch hosting based on stale documentation.
- The workflow currently uses `npm install`, package dependencies use caret ranges, and the repository tree contains no npm lockfile. Builds are therefore less reproducible than they should be. Add/commit a lockfile and move CI to `npm ci` in a separate controlled implementation task after verifying the intended package state.
- The workflow's Supabase URL matches the live project URL. The actual deployed bundle's runtime environment was not independently introspected, but the latest workflow built the current branch using the matching value.

### Production browser smoke test — PASS (limited scope)
A read-only browser run against the deployed site completed successfully:
- Homepage loads over HTTPS at `https://darealnovaking.github.io/NAMS-FUTA/`.
- Browser-visible page title: `NAMS FUTA Digital Archive`.
- Main heading: `Institutional memory, built to last.`.
- No blank page or visible runtime error in the tested views.
- Primary navigation and the footer's public navigation links were present.
- Direct navigation to `/NAMS-FUTA/search` rendered the search interface.
- Search route reload/deep-link fallback worked; no 404 was observed.
- Run result: completed, 5 browser steps, run ID `cc9dd780-cbfe-46dc-b53f-dce54f2557a8`.

This is a limited public smoke test only. It does not prove that every public route works, that search returns correct data, that authentication works, that admin CRUD is correct, or that uploads/signed URLs work. Admin/authenticated flows were deliberately not touched.

### Live schema and content baseline
- Live public schema contains 23 tables, and all 23 report RLS enabled.
- Direct SQL row counts (used as the reliable count check; the compact table-list response incorrectly showed zero estimates for populated tables):
  - `archive_categories`: 17
  - `levels`: 5
  - `semesters`: 2
  - `profiles`: 2
  - `site_settings`: 9
  - `sessions`, `courses`, `documents`, `projects`, `administrations`, `executives`, `announcements`, `events`, `media`, `alumni`, `membership_records`, `download_logs`, `activity_logs`, `website_files`, `meetings`, `meeting_documents`, `event_documents`, `handover_records`: 0 each.
- The public site can render its structure, but the substantive institutional archive is still unpopulated. Categories, levels and semester reference data exist; the actual sessions, courses, documents, administrations, executives, events, meetings and other institutional content do not yet exist in the live database.
- Do not fabricate NAMS historical records or academic resources to fill these tables.

### Frontend-to-schema reconciliation snapshot
Current public/admin source files were checked for direct table/RPC usage:
- `HomePage.jsx`: `site_settings`, `administrations`, `announcements`.
- `ArchivePage.jsx`: `site_settings`, `archive_categories`, `levels`, `courses`, `administrations`, `executives`, `media`, `event_documents`, `documents`, `meeting_documents`.
- `SearchPage.jsx`: RPC `search_public_documents`.
- `AdminModulePage.jsx`: `activity_logs`, `documents`, `administrations`, plus module-configured tables.
- `AdminDocuments.jsx`: `documents`, `archive_categories`, `levels`, `courses`, `sessions`, `semesters`, `activity_logs`.
- `AdminHandover.jsx`: `handover_records`, `administrations`, `activity_logs`.
The inspected table names exist in the live schema. This is a table-name-level compatibility check, not yet a complete column-by-column query contract test. Phase 1 still needs a systematic extraction of every module's selected/inserted/updated columns and comparison against live columns, constraints and enum values.

### Phase 1 status
- [x] Read the existing master handoff and preserve its history.
- [x] Verify current repository branch/head and key deployment files.
- [x] Verify live Supabase project status and API URL.
- [x] List all live applied migration records.
- [x] Enumerate current repository migration files and identify the mismatch.
- [x] Confirm the workflow deploys the current branch head successfully to GitHub Pages.
- [x] Confirm the workflow's Supabase URL matches the live NAMS project.
- [x] Run a read-only production homepage/search/deep-link smoke test.
- [x] Obtain direct SQL counts for all 23 public tables.
- [ ] Recover/reconcile the full production migration history and establish a reproducible schema baseline.
- [ ] Resolve deployment documentation/configuration drift (README says Netlify; workflow deploys GitHub Pages).
- [ ] Add reproducible dependency installation (lockfile + npm ci) after confirming package/dependency state.
- [ ] Complete column-level frontend query/write contract comparison across every admin module and public page.
- [ ] Reconcile all known Nov 27 findings from the broader audit with the current handoff, including media bucket routing and website-files MIME allowlist mismatches.

### Phase 1 blockers and next exact actions
1. **Migration baseline is the highest-priority blocker.** Recover historical migration SQL from Git history/backups where available. Compare all 12 live migration versions with the two repository files. Inspect the current live schema/catalog and document the final state without mutating production. Produce a baseline/recovery plan before any migration execution.
2. Complete the column-level frontend/schema compatibility matrix for all public pages and admin modules.
3. Correct the README's deployment description to GitHub Pages and decide whether Netlify/Vercel configs are intentionally supported or obsolete. Keep GitHub Pages as the current production target unless the user explicitly chooses otherwise.
4. Add package-lock and deterministic CI only after checking package compatibility and confirming that this change will not alter the production build unexpectedly.
5. Reconcile media upload/serving and website-files MIME mismatches already found in the Nov 27 audit; these belong to the integration-fix stage after Phase 1 establishes the baseline.

### Resulting state
- Phase 1: **IN PROGRESS — source/deployment/live-state inventory is substantially verified; migration history and full frontend/schema contract remain unresolved.**
- Production site: **operational for the limited homepage/search smoke test**.
- Production database: **ACTIVE_HEALTHY; schema exists, but institutional content tables are largely empty**.
- Production schema changes: **none made in this reconciliation**.
- Next work: **migration-history recovery and column-level contract reconciliation**, not new features and not production migrations.


## Phase 1 continuation — migration evidence and frontend/schema contract — 2026-11-27

### Migration-history investigation: clarified result
The initial finding is now more precise: the absence of Batch 7/8 versions from the Supabase migration ledger does **not** mean their SQL changes were never applied. The live catalog confirms their effects.

**Live migration ledger (12 entries):**
- `20260904231135_initial_nams_archive_schema`
- `20260907234156_expand_nams_archive_for_handover`
- `20260907234337_harden_public_archive_and_admin_security`
- `20260907234350_add_nams_archive_metadata_and_search_v2`
- `20260907234545_harden_public_archive_visibility_and_storage`
- `20260907234553_harden_auth_profile_defaults`
- `20260907234601_add_admin_account_state`
- `20260907234627_tighten_public_schedule_and_archive_indexes`
- `20260907235329_finalize_nams_storage_and_security`
- `20261010140744_protect_site_identity_from_content_admins`
- `20261010144503_make_activity_logs_append_only`
- `20261104062436_preservation_and_taxonomy_write_access`

**Repository migration history:**
- The current `supabase/migrations/` directory contains only Batch 7 and Batch 8 SQL.
- GitHub's path-specific commit history for `supabase/migrations/` contains four commits, all relating to those two batches and their refinements. No tracked SQL for the initial September schema/expansion/security/search migrations or the Oct 10 / Nov 4 ledger entries was found in the repository's migration history.
- The two tracked files are `20261006150000_batch7_security_hardening.sql` and `20261006160000_batch8_performance_integrity.sql`.
- Neither timestamp/name appears in the live migration ledger. Treat this as migration-ledger divergence. The exact reason (manual SQL execution, history repair/reset, or another workflow) is not established by the available evidence.

**Live catalog proves Batch 7 effects are present:**
- `pg_trgm` is installed in schema `extensions`, not `public`.
- `public.current_role()` and `public.handle_new_user()` have EXECUTE ACL only for `postgres` and `service_role` (not `PUBLIC`, `anon`, or `authenticated`).
- `extensions.current_role()` exists as SECURITY DEFINER and is executable by `anon` and `authenticated`, matching its intended use inside RLS policies.
- The policies use the extensions wrapper.
Therefore Batch 7's important live effects are present despite its missing migration-ledger entry.

**Live catalog proves Batch 8 effects are present:**
- All 26 indexes represented by the Batch 8 SQL and its follow-up project-level FK index commit exist in `public`, including `projects_level_id_idx`.
- The first Batch 8 file contains 25 index definitions; a later Git commit adds `projects_level_id_idx`, bringing the live total to 26.
Therefore Batch 8's index changes are also present despite the missing migration-ledger entry.

**What remains unrecoverable from GitHub at this point:**
- The original SQL for the first nine September migrations is not in the repository's migration directory or its path-specific history.
- SQL for the Oct 10 and Nov 4 live migrations is also not tracked in the repository.
- The Supabase migration ledger stores version/name metadata, not the original SQL text.
- A live schema/catalog baseline can be reconstructed from the database, but it must not be labelled as the original historical migration SQL.
- No production migration was applied and no migration ledger was edited during this investigation.

**Safe migration-recovery approach:**
1. Preserve the 12 live migration records as observed.
2. Preserve the two existing Batch 7/8 SQL files and their Git history; do not rename or delete them.
3. Recover the missing historical SQL only from an actual backup, export, developer machine, or other verifiable source if available.
4. If original SQL cannot be recovered, generate a fresh, clearly labelled baseline from the current live schema and document that it is a reconstruction, not the historical source.
5. Reconcile the baseline against live policies, functions, triggers, indexes, extensions, enums, grants, storage configuration and Edge Functions before allowing any migration command to target production.

### Frontend-to-live-schema contract review
The current public pages and admin modules were checked against the live 23-table schema and function signatures. No configured admin-module field was found that is absent from its corresponding live table. Key confirmations:
- `AdminModulePage.jsx` field configurations for archive categories, levels, courses, sessions, semesters, website files, projects, events, media, meetings, event documents, meeting documents, administrations, executives, announcements, alumni and membership records match the corresponding live column names.
- `projects.research_area`, `membership_records.full_name/matric_number/membership_number/email/phone`, `events.event_category`, `media.media_type`, and the archive/ownership columns used by the frontend all exist live.
- `AdminDocuments.jsx` document fields and its category/level/course/session/semester joins match the live schema.
- `AdminActivity.jsx`, `AdminHandover.jsx`, `AdminLogin.jsx`, and `AdminDashboard.jsx` use columns that exist in the live schema.
- `SearchPage.jsx` calls `search_public_documents(search_query, result_limit)`; the live function signature is `search_query text, result_limit integer` and its return columns match the document search UI. It only returns published public documents.
- The public archive pages use tables and columns that exist in the live schema.
This is a static contract comparison, not a successful authenticated CRUD test. No admin account was used and no records were inserted, updated or deleted.

### Newly confirmed frontend/RLS/storage integration blockers
These are now confirmed against both the deployed source and live database. Keep them as Phase 2 implementation work; do not silently patch production during this read-only phase.

1. **Generic admin delete conflicts with hard-delete protection (high priority).**
   - Live `prevent_hard_delete` triggers exist on 17 tables: administrations, alumni, announcements, archive_categories, courses, documents, events, executives, handover_records, levels, media, meetings, membership_records, projects, semesters, sessions and website_files.
   - The trigger rejects deletes unless the database role is privileged or the current profile role is `super_admin`.
   - `AdminModulePage.jsx` exposes a generic Delete action that issues a direct `.delete()` for every module. Ordinary `admin` users can therefore see a delete control that the database will reject for these 17 tables.
   - The generic module should use an explicit archive/soft-delete workflow for archiveable records, or hide/limit permanent deletion to the intended super-admin path. Do not remove the database protection just to make the UI button work.

2. **Document deletion can remove the stored file before the protected database delete fails (high priority).**
   - `AdminDocuments.jsx` first calls Storage `.remove()` for the document file, then issues `documents.delete()`.
   - The live `documents` table has the hard-delete trigger. For a non-super-admin admin, the database delete is rejected after the file has already been removed, leaving a live document row that points to a missing object.
   - Replace this flow with archive/soft-delete semantics and a deliberate file-retention/purge policy. Never delete the object before the row transition is confirmed.

3. **Media upload bucket and public media serving disagree (high priority).**
   - `AdminModulePage.jsx` uploads all `media` module files to `event-media`.
   - The active `get-public-media-url` Edge Function requires videos to use `event-media` and non-video media to use `gallery`.
   - Therefore newly uploaded image/flyer media stored in `event-media` cannot pass the public serving function's bucket validation. Event cover images are a separate supported `event` record path.
   - Decide one canonical storage rule and align upload, existing object migration (if any), and serving function together.

4. **Website file MIME allowlist mismatch (confirmed).**
   - The frontend accepts SVG, CSS, JavaScript, JSON, WOFF/WOFF2 fonts and ZIP in addition to PDF/images/text.
   - The live private `website-files` bucket permits only PDF, JPEG, PNG, WebP and plain text, with a 50 MB limit.
   - The frontend's broader types will be rejected by Storage. Align the UI allowlist with the intended bucket allowlist, or deliberately update bucket policy after security review.

5. **Public quick-access setting is stored but hidden by RLS.**
   - A `quick_access` row exists in `site_settings`.
   - `HomePage.jsx` requests `quick_access`, but the live public SELECT policy allows only `site_identity`, `footer_credits`, `contact`, `about_nams` and `national_body`.
   - Public clients cannot read the stored quick-access row and the homepage falls back to its hard-coded quick-access list.
   - Decide whether `quick_access` is intended to be public; if yes, add it to the narrowly scoped read policy in a tested migration.

6. **Site settings write policy is absent.**
   - The only live `site_settings` policy is the public SELECT policy described above. No INSERT or UPDATE policy exists.
   - `AdminSettings.jsx` contains an `upsert` implementation, which would be blocked by RLS if it were exposed.
   - Current `AdminPage.jsx` deliberately renders a protected-settings message for `/admin/settings` rather than mounting `AdminSettings.jsx`; the component is currently unreachable. Keep this distinction clear. If settings editing is later re-enabled, design a narrowly scoped role policy or secure server-side workflow first.

7. **Event archived status is not equivalent to the archive timestamp.**
   - The generic event editor offers status values `draft`, `published`, and `archived`, but it only writes the `status` field and does not set `archived_at`.
   - The live public event SELECT policy excludes rows with `archived_at` set and excludes `draft`/`unpublished` statuses, but does not exclude `status='archived'`.
   - Selecting the UI's Archived status alone can therefore leave the event publicly selectable. Align status handling and public policy in a tested change.

### Deployment documentation update
- Updated `README.md` Hosting from Netlify to GitHub Pages.
- Added the active production URL and current GitHub Actions deployment workflow/trigger/build/base-path details.
- Explicitly documented that `netlify.toml` and `vercel.json` remain as alternate-host configuration files and are not used by the active GitHub Pages workflow.
- README documentation commit: `4bbfb8936385615a237437af3b0b54f30d9d04a2`.
- This README commit triggered GitHub Actions run #54; it was still in progress at the time this checkpoint was written. Run #53 for the prior handoff-only commit completed successfully.

### Dependency reproducibility
- `package.json` uses caret version ranges.
- No package lockfile exists in the current repository tree.
- The current workflow uses `npm install`, not `npm ci`.
- A lockfile plus deterministic CI should be introduced after a controlled dependency resolution/build check. No dependency files were changed in this phase.

### Updated Phase 1 checklist
- [x] Read and reconcile existing handoff against the current live state.
- [x] Confirm the GitHub Pages production deployment and latest previously successful run.
- [x] Confirm deployed workflow's Supabase URL points to the live NAMS project.
- [x] Verify the current migration ledger and GitHub migration-path history.
- [x] Compare Batch 7 live security effects against its tracked SQL.
- [x] Compare Batch 8 live index effects against its tracked SQL and follow-up commit.
- [x] Complete static frontend table/column/RPC contract comparison.
- [x] Identify concrete RLS, hard-delete, storage bucket and MIME integration mismatches.
- [x] Correct README hosting documentation to GitHub Pages.
- [ ] Recover original SQL for the first nine September migrations and Oct 10 / Nov 4 migrations, or establish a clearly labelled reconstructed schema baseline from live catalog evidence.
- [ ] Complete reproducible dependency/build check and decide lockfile + `npm ci` implementation.
- [ ] Confirm GitHub Actions run #54 result after README update.
- [ ] Re-run production public smoke test after the README deployment run completes (documentation-only change; no frontend bundle behavior expected to change).
- [ ] Record a verified baseline and migration recovery plan before any database migration execution.

### Current Phase 1 status
**IN PROGRESS — static schema contract and current deployment configuration are now substantially reconciled. The primary unresolved item is the missing historical migration SQL / reproducible baseline.** The newly confirmed UI/RLS/storage issues are documented for Phase 2 implementation. No production database changes, data changes, storage changes, Edge Function deployments, or auth/policy changes were made in this continuation.


### Phase 1 addendum — quick-access data shape and deployment run status
A further source/data comparison found that the homepage quick-access configuration has a second mismatch beyond its RLS visibility:
- Stored `site_settings.quick_access.value` is an object shaped as `{ items: [{ path, label }, ...] }`.
- `HomePage.jsx` treats `settings.quick_access` as a bare array, then reads each item's `href` rather than `path`.
- Therefore simply adding `quick_access` to the public SELECT allowlist would still not activate the stored links. A future fix must align all three layers: public SELECT policy, stored JSON shape, and homepage parsing/path mapping. Until then, the existing hard-coded fallback is what users see.

Deployment:
- Run #53 (handoff checkpoint only): successful.
- Run #54 (README hosting correction): build, configure-pages and artifact preparation steps completed successfully; GitHub Actions cancelled the run when the newer handoff commit triggered run #55. The deploy job was cancelled, so #54 is not counted as a completed deployment.
- Run #55 (latest handoff commit `89c085c0c411e7046087df492e5f8952cd7d6955`): build job was in progress at the time of this addendum.
- No application code changed in either documentation commit. A successful run on the latest head remains the deployment verification gate.


## Critical correction — original SQL recovered from live migration ledger — 2026-11-27

The earlier Phase 1 note stating that the migration ledger contained only version/name metadata and that the original SQL was unrecoverable was incorrect. Direct inspection of `supabase_migrations.schema_migrations` showed that the table also stores a `statements text[]` column. All 12 recorded production migrations have one stored SQL statement each.

### Recovery completed
- Retrieved all 12 original migration statements directly from the live NAMS database's `supabase_migrations.schema_migrations.statements`.
- Each statement was archived under `docs/recovered-migrations/` using its exact original version and migration name.
- Re-fetched all 12 files from GitHub and compared each byte-for-byte (UTF-8 text) with the SQL statement returned by the live database. **All 12 exact-match checks passed.**
- Each stored migration has one statement. The ledger's `rollback` array is null for all 12 records.
- The recovered SQL archive is intentionally outside `supabase/migrations/`. It is a recovery archive, not yet the active CLI migration directory.
- No recovered SQL was executed. No production schema, data, policy, storage, Edge Function, Auth setting, or migration-ledger row was changed.

### Recovered files
- `docs/recovered-migrations/20260904231135_initial_nams_archive_schema.sql`
- `docs/recovered-migrations/20260907234156_expand_nams_archive_for_handover.sql`
- `docs/recovered-migrations/20260907234337_harden_public_archive_and_admin_security.sql`
- `docs/recovered-migrations/20260907234350_add_nams_archive_metadata_and_search_v2.sql`
- `docs/recovered-migrations/20260907234545_harden_public_archive_visibility_and_storage.sql`
- `docs/recovered-migrations/20260907234553_harden_auth_profile_defaults.sql`
- `docs/recovered-migrations/20260907234601_add_admin_account_state.sql`
- `docs/recovered-migrations/20260907234627_tighten_public_schedule_and_archive_indexes.sql`
- `docs/recovered-migrations/20260907235329_finalize_nams_storage_and_security.sql`
- `docs/recovered-migrations/20261010140744_protect_site_identity_from_content_admins.sql`
- `docs/recovered-migrations/20261010144503_make_activity_logs_append_only.sql`
- `docs/recovered-migrations/20261104062436_preservation_and_taxonomy_write_access.sql`
- Recovery instructions and warnings: `docs/recovered-migrations/README.md`

Recovery commit: `d8a523b465d770dabe2ef8713aa12e7073e1c4da`.

### Current migration reconciliation — what is now known
- The 12 live ledger entries now have their exact original SQL preserved in GitHub's recovery archive.
- The two existing active-directory files, Batch 7 and Batch 8, still have no matching version rows in the live migration ledger, even though their effects are present in the live catalog.
- Do not put the 12 recovered files into `supabase/migrations/` while leaving the two unledgered Batch 7/8 files unresolved; that would create a misleading or unsafe pending-migration set.
- Do not directly insert rows into `supabase_migrations.schema_migrations` or replay the Batch 7/8 SQL against production.
- The next migration-management decision is whether to use the supported Supabase CLI migration-repair workflow to mark Batch 7/8 as already applied after a full equivalence review, or to preserve them as separately documented manual SQL and construct a canonical migration stream for new environments. This is a production migration-metadata decision and must be handled deliberately, not with ad hoc SQL.
- A clean new-environment replay must include the Batch 7/8 effects in the correct order; simply applying the 12 recovered ledger files alone would omit those live changes.

### Updated Phase 1 status
- [x] Recover original SQL for all 12 recorded production migrations.
- [x] Verify all 12 recovered SQL files exactly match the live ledger statements.
- [x] Preserve the recovered statements in a non-executable archive with clear warnings.
- [ ] Reconcile the two live-but-unledgered Batch 7/8 SQL files with the canonical migration stream using a supported, controlled process.
- [ ] Complete deterministic dependency installation review (no lockfile; workflow still uses `npm install`).
- [ ] Verify the latest GitHub Pages workflow run triggered by the recovery commit, then re-run the public smoke test.
- [ ] Once migration-stream reconciliation is agreed and complete, establish a clean-environment replay test without touching production.

**Current Phase 1 status: migration SQL recovery is complete; active migration-stream reconciliation remains open.** The earlier statement that historical SQL could not be recovered is superseded by this correction.


### Latest verification — recovery commit deployed and smoke-tested
- Recovery/handoff correction commit: `c95091be6c375a6b3d3fd5f586377ea03fb31358`.
- GitHub Actions run #58: **SUCCESS** for commit `c95091be6c375a6b3d3fd5f586377ea03fb31358`; build, artifact upload and GitHub Pages deployment all completed successfully.
- Post-deployment browser smoke run: `0b5f36bd-2913-4f98-8770-691465b3bb24`.
- Homepage HTTPS load: PASS.
- Direct `/NAMS-FUTA/search` route: PASS.
- Search deep-link reload: PASS.
- No 404, blank page or visible JavaScript failure in the tested views.
- No database or application source code changes were included in this recovery batch; only documentation and archived SQL files were committed.

**Phase 1 now has exact source SQL for all 12 ledgered migrations preserved and verified.** The remaining migration-stream gap is the two already-live Batch 7/8 SQL changes that are absent from the live ledger. Do not run a migration push until that discrepancy is reconciled through a supported migration-management process. Dependency lockfile/CI reproducibility is also still open.


### Supported migration-ledger repair procedure (prepared, not executed)
Supabase's current CLI reference confirms that `supabase migration repair` is the supported way to reconcile a remote migration history entry when the schema change is already present. It changes migration tracking metadata only; it does not execute or revert the migration SQL. Reference: https://supabase.com/docs/reference/cli/supabase-migration-repair

For NAMS, the two versions to reconcile are:
- `20261006150000` — Batch 7 security hardening
- `20261006160000` — Batch 8 performance/integrity indexes

**Preconditions before repair:**
1. Copy the 12 exact recovered files from `docs/recovered-migrations/` into the active `supabase/migrations/` directory, preserving timestamps and names. Keep the recovery archive as a safety copy.
2. Keep the two existing Batch 7/8 files in `supabase/migrations/`; do not replay their SQL.
3. Confirm the live Batch 7/8 effects again (helper ACLs, `pg_trgm` extension schema, and all 26 expected indexes).
4. Link the local project to the correct NAMS project ref `amswykapebeevhstmvii`.

**Supported CLI sequence (not yet run):**
```bash
supabase migration list --linked
supabase migration repair 20261006150000 20261006160000 --status applied --linked
supabase migration list --linked
supabase db push --linked --dry-run
```

Expected result: local and remote histories show the same 14 versions (12 recovered ledger entries plus Batch 7 and Batch 8), and the dry-run reports no pending migration to apply. Do not run a normal `supabase db push` as part of this repair step. The repair command updates only the remote migration ledger and does not replay Batch 7/8 SQL.

**Execution status:** not executed in this session. The available Supabase connector exposes migration listing and migration application, but no dedicated CLI migration-repair action. Do not imitate this operation with direct SQL writes to `supabase_migrations.schema_migrations`. A linked Supabase CLI session or a carefully gated CI workflow with appropriate user-provided credentials is required.

### Deployment run after this checkpoint
- GitHub Actions run #59 for commit `36d0f8d710be2aa94ddee418eb64b4ce4f8cc169`: **SUCCESS** (build and GitHub Pages deploy).
- The last post-deployment smoke test after run #58 passed. Run #59 contained only handoff documentation changes.


### Final status for this continuation
- Latest handoff/runbook commit: `453a37b30dfa59db016f40dc353771cb9c83a914`.
- GitHub Actions run #60: build, `npm install`, `npm run build`, Pages configuration and artifact upload all passed; the deploy job was queued at the time of this note.
- Phase 1: **IN PROGRESS**. Original migration SQL recovery is complete and byte-verified. Frontend-to-schema static compatibility review is complete. Deployment docs are corrected and the latest production smoke test passed after run #58.
- Remaining Phase 1 blockers: reconcile the two live-but-unledgered Batch 7/8 versions using the supported linked Supabase CLI repair procedure; establish deterministic dependency installation (lockfile + `npm ci` review).
- No production database or storage changes were made. No migration repair was executed.



## Phase 1 continuation — 2026-11-27 (run #61 + migration directory restoration)

### Deployment verification
- GitHub Actions run #61, ID `46001662277`, for commit `8ad3dac885498b0ea7671405a7ec2390c1139309`: **SUCCESS**.
- Both jobs completed successfully: build job (dependency install, Vite build, Pages configuration and artifact upload) and deploy job (GitHub Pages deployment).
- This run was documentation-only; it confirms the latest repository handoff commit deployed, not a new application-code release.
- Run URL: https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46001662277

### Restored verified migrations to the active Supabase CLI directory
- Copied all 12 recovered SQL files from `docs/recovered-migrations/` into `supabase/migrations/`, preserving the exact original timestamps and filenames.
- The original recovery archive remains intact as a second copy.
- The copied files have the same Git blob SHAs as their recovery-archive counterparts, confirming byte-identical content in the repository.
- The two existing Batch 7 and Batch 8 files remain in the active directory.
- Active migration directory now contains the full 14-file sequence: 12 migrations already recorded in the production ledger plus Batch 7 and Batch 8.
- This was a repository-only restoration. No SQL was run; no production schema, data, policies, Storage, Auth, Edge Functions or migration-ledger entries were changed.
- Important safety state: until Batch 7/8 are reconciled with the supported CLI repair command, **do not run `supabase db push` against production**. The two files are present locally but intentionally unrecorded remotely; a normal push could attempt to execute them again.

### Dependency reproducibility — current finding
- Reconfirmed `package.json` has caret ranges for all direct dependencies.
- Reconfirmed no `package-lock.json` exists at repository root.
- Reconfirmed `.github/workflows/deploy.yml` runs `npm install`, not `npm ci`.
- Run #61 proves the current floating install succeeds today, but it does not prove reproducibility. Do not claim deterministic dependency resolution until a lockfile is generated from a clean dependency resolution and CI is switched to `npm ci` and passes.

### Current Phase 1 checklist
- [x] Recover all 12 original production-ledger SQL statements and verify byte-identical copies.
- [x] Restore those 12 verified migrations to `supabase/migrations/` while retaining the archive.
- [x] Preserve Batch 7 and Batch 8 SQL in the same active migration directory.
- [x] Verify GitHub Actions run #61 build and deploy both succeeded.
- [ ] Reconfirm live Batch 7/8 effects, then reconcile their two migration versions using supported `supabase migration repair` (metadata-only) with a linked CLI/controlled CI execution.
- [ ] Run migration list and `db push --dry-run` after repair; expected no pending migrations. Never run a normal production push before this check.
- [ ] Generate and commit a package lockfile from a clean install; change deployment CI to `npm ci`; verify build and deploy.
- [ ] Run clean-environment migration replay in an isolated test Supabase project/database after migration history is reconciled; never use production for the replay test.
- [ ] Repeat public production smoke test after the next application-code deployment.

### Resulting state
- Latest deployment verification: run #61 SUCCESS.
- Migration files: all 14 now present in the active CLI directory; remote migration ledger still has only the 12 historical entries, so Batch 7/8 repair remains outstanding.
- Dependency reproducibility: still open.
- Phase 1: **IN PROGRESS**.
- No production database or Storage changes were made during this continuation.



## Phase 1 continuation — 2026-11-27 (fresh live migration verification)

### GitHub Actions verification after migration restoration
- Run #75, ID `46002425509`, commit `06ca2f8d8b1461f8a8b1f571868ec173d5ec6fd2`: **SUCCESS**.
- Build job: all steps successful, including dependency install, Vite build, Pages configuration and artifact upload.
- Deploy job: successful.
- Run #74, ID `46002390881`, was cancelled because a newer commit/run superseded it. This is not a build failure; run #75 is the successful final run for the latest handoff commit.
- Run #75: https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46002425509

### Fresh live Supabase verification (read-only)
- Confirmed the correct connected Supabase account/project: project `NAMS`, ref `amswykapebeevhstmvii`, region `eu-west-1`, status `ACTIVE_HEALTHY`.
- Re-read the live migration ledger through the Supabase integration. It still contains exactly the same 12 historical versions; Batch 7 and Batch 8 are still absent.
- Read-only SQL reconfirmed Batch 7 effects:
  - `pg_trgm` extension is installed.
  - `public.current_role()` and `public.handle_new_user()` exist as SECURITY DEFINER helpers and have execute grants only to `postgres` and `service_role`.
  - `extensions.current_role()` exists as SECURITY DEFINER and has execute grants to `anon`, `authenticated`, and `postgres`.
- Read-only SQL reconfirmed the Batch 8 sample index `projects_level_id_idx` exists.
- These observations support that the Batch 7/8 effects are already present, while the two migration ledger entries are not. No write query was run.
- The active GitHub directory `supabase/migrations/` was independently enumerated and contains exactly 14 SQL files: the 12 restored verified ledger migrations plus Batch 7 and Batch 8.

### Tooling limitation and safe boundary
- The connected Supabase account can list projects, read the live migration ledger and execute read-only SQL, but no connected action exposes the Supabase CLI `migration repair` command.
- The CLI repair command must therefore be run in a linked local CLI session or a carefully gated GitHub Actions workflow with the required Supabase CLI credentials stored as GitHub repository secrets.
- Do not substitute direct SQL writes to `supabase_migrations.schema_migrations`; do not use `apply_migration` for this bookkeeping task; do not run a normal production `db push` while Batch 7/8 remain untracked.
- The recommended repair command remains:
  ```bash
  supabase migration repair 20261006150000 20261006160000 --status applied --linked
  ```
  followed by `supabase migration list --linked` and `supabase db push --linked --dry-run`. Run only after verifying the linked project ref and the live effects. A dry-run must show no pending migrations before any ordinary push is considered.

### Current status
- [x] Latest handoff commit successfully built and deployed (run #75).
- [x] Fresh live project identity/status confirmed.
- [x] Live ledger still exactly 12 versions; Batch 7/8 absent.
- [x] Batch 7 helper/extension state and Batch 8 sample index reconfirmed read-only.
- [x] Active migration directory contains exactly 14 files.
- [ ] Execute supported CLI migration repair in a controlled CLI environment.
- [ ] Verify linked migration list and production dry-run.
- [ ] Generate/commit package lock and switch CI to `npm ci`.
- [ ] Isolated clean-environment migration replay test.
- Phase 1 remains **IN PROGRESS**. No production database state was modified during this continuation.


## Phase 1 continuation — 2026-11-27 (guarded migration-repair workflow)

### Deployment verification
- GitHub Actions run #76, ID `46002640490`: **SUCCESS**.
- Build job and GitHub Pages deploy job both completed successfully.
- Run URL: https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46002640490

### Dependency reproducibility recheck
- Re-fetched `package.json`: direct dependencies still use caret ranges.
- Confirmed `package-lock.json` is still absent (GitHub Contents API returned 404).
- Re-fetched `.github/workflows/deploy.yml`: CI still runs `npm install`, not `npm ci`.
- No lockfile was fabricated and no CI dependency-install behavior was changed in this continuation. A genuine lockfile still needs to be generated by npm in a clean Node environment, committed, and then used by CI.

### Guarded migration repair workflow prepared
- Added `.github/workflows/repair-nams-migration-history.yml`.
- Workflow is manual-only (`workflow_dispatch`); it does not run on push, pull request, schedule, or deployment.
- It is hard-targeted to the NAMS project ref `amswykapebeevhstmvii`.
- It requires the exact dispatch input `REPAIR_NAMS_MIGRATION_HISTORY` and the repository secrets `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD`.
- Uses Supabase CLI v3.0.0 and the current v3 remote-target syntax:
  - `supabase migration list --remote="$PROJECT_REF"`
  - `supabase migration repair 20261006150000 20261006160000 --status applied --yes --remote="$PROJECT_REF"`
  - `supabase migration list --remote="$PROJECT_REF"`
  - `supabase db push --dry-run --remote="$PROJECT_REF"`
- The workflow contains no normal `db push`; its final database command is dry-run only.
- The workflow has been committed and re-fetched from GitHub to verify its exact contents.
- Workflow file URL: https://github.com/DarealNovaking/NAMS-FUTA/blob/main/.github/workflows/repair-nams-migration-history.yml

### Safety and execution status
- **The repair workflow has not been dispatched.** No production migration-ledger change has been made.
- Before dispatch, confirm both repository secrets exist and re-check that the live Batch 7/8 effects remain present.
- The exact confirmation input is a deliberate safeguard, not proof that the workflow has been executed.
- Supabase CLI v3 changed hosted database targeting: use `--remote=<project-ref>`; `--linked` is deprecated. The remote flag must be placed at the end of the command. Official reference: https://supabase.com/docs/guides/local-development/cli/migrating-to-v3
- The supported repair command updates migration history metadata; it does not execute the two migration SQL files. Official reference: https://supabase.com/docs/reference/cli/supabase-migration-repair

### Current Phase 1 checklist
- [x] Verify GitHub Actions run #76 build and deploy both succeeded.
- [x] Prepare and verify a manual-only, exact-confirmation-gated migration-repair workflow for the two already-live Batch 7/8 versions.
- [ ] Confirm repository secrets are configured; re-check live effects; dispatch the guarded repair workflow only with explicit authorization.
- [ ] Verify remote migration list and ensure dry-run reports no pending migrations.
- [ ] Generate a real `package-lock.json` in a clean Node environment; switch deployment CI from `npm install` to `npm ci`; verify build and deploy.
- [ ] Run clean-environment migration replay in an isolated test Supabase project/database after history reconciliation; never use production for replay.
- [ ] Repeat public production smoke test after the next application-code deployment.

**Phase 1 remains IN PROGRESS.** No production database schema, data, Storage, Auth, policy, Edge Function, or migration-ledger state was changed in this continuation.


## Phase 1 continuation — 2026-11-27 (deployment and public smoke test)

### GitHub Pages deployment verification
- Latest handoff correction commit: `536257fe020e77594c365896afbc04f24c05ec7d`.
- GitHub Actions run #79, ID `46003009177`: **SUCCESS**.
- Build job passed dependency installation, Vite build, Pages configuration and artifact upload.
- Deploy job passed.
- Run URL: https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46003009177

### Public production smoke test
- Executed a fresh read-only browser smoke test against `https://darealnovaking.github.io/NAMS-FUTA/`.
- Test run: https://agent.tinyfish.ai/runs/b5405e44-79bc-499b-b684-0883443c4884
- Result: **PASSED** across 13 page loads / route checks.
- Verified homepage, search page (including direct reload), past questions, academic level 100, library, projects, About, events, news, administrations and executives pages; homepage was revisited at the end.
- All tested pages rendered without blank screens or visible runtime errors.
- Public navigation exposed the expected archive sections and admin login link.
- A class photo asset rendered on the executives page.
- No published archive records were available. Empty states were consistent across archive routes; no public item detail could be tested.
- This was a public read-only smoke test. It did not sign in or test authenticated admin actions, database writes, uploads, deletion, role enforcement, or CRUD behavior.
- Therefore public routing/rendering is verified; admin/backend workflow correctness remains unverified and belongs to Phase 3 end-to-end QA after Phase 2 fixes.

### Current Phase 1 checklist (updated)
- [x] Verify GitHub Actions run #76 build and deploy both succeeded.
- [x] Prepare and verify a manual-only, exact-confirmation-gated migration-repair workflow for the two already-live Batch 7/8 versions.
- [x] Verify latest handoff commit deployment (run #79).
- [x] Repeat public production smoke test; all tested public routes rendered successfully.
- [ ] Confirm repository secrets are configured; re-check live effects; dispatch the guarded repair workflow only with explicit authorization.
- [ ] Verify remote migration list and ensure dry-run reports no pending migrations.
- [ ] Generate a real `package-lock.json` in a clean Node environment; switch deployment CI from `npm install` to `npm ci`; verify build and deploy.
- [ ] Run clean-environment migration replay in an isolated test Supabase project/database after history reconciliation; never use production for replay.
- [ ] Complete Phase 1 closure review and ensure every open item is resolved or explicitly transferred with an owner and reason.

**Phase 1 remains IN PROGRESS.** Public production rendering is now verified. No production database schema, data, Storage, Auth, policy, Edge Function, or migration-ledger state was changed during this smoke test.


## Follow-up verification — 2026-11-27 (handoff and CI review)

### Handoff commit deployment
- Smoke-test report was added to this handoff in commit `7b736a69321d0346b59663daba2d70fc3b70b483`.
- The next action is to verify its GitHub Pages workflow run before treating the documentation update as deployed.

### CI dependency configuration confirmed
- `package.json` uses Node 20 in deployment CI and declares direct dependencies with caret ranges:
  - `@supabase/supabase-js: ^2.57.0`
  - `lucide-react: ^0.468.0`
  - `react: ^19.1.1`
  - `react-dom: ^19.1.1`
  - `three: ^0.179.1`
  - `@vitejs/plugin-react: ^4.7.0`
  - `vite: ^7.1.3`
- The current deployment workflow still uses `npm install`; no lockfile exists in the repository.
- Existing successful CI runs prove the current install/build works, but do not prove deterministic dependency resolution across future builds.
- No lockfile was fabricated. The correct next step is to generate it with npm under Node 20, commit the generated lockfile, switch CI to `npm ci`, then verify a full deployment.

### Execution limitations / production safety
- The connected GitHub read/write integration can read and update repository files and inspect Actions runs, but its documented fetch endpoint does not expose repository secrets and no workflow-dispatch action is available in the connected tool set.
- Therefore, secret presence cannot be independently confirmed from this session, and the guarded repair workflow cannot be dispatched through the connected GitHub action.
- The repair workflow remains committed but unexecuted. No attempt was made to guess secrets or expose credentials in chat.
- The production migration repair remains a gated, pending operator action. Do not bypass it with direct writes to Supabase migration metadata or an ordinary production `db push`.



## Phase 1 continuation — 2026-11-27 (lockfile workflow and migration command validation)

### Latest deployment check
- GitHub Actions run #81, ID `46003560350`: **SUCCESS**.
- Build and deploy jobs both completed successfully for commit `880ea43cb552396b7b19a0335e1c4bbddb952b23`.
- Run URL: https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46003560350

### Guarded lockfile-generation workflow added
- Added `.github/workflows/generate-nams-lockfile.yml`.
- Manual-only via `workflow_dispatch`; requires exact input `GENERATE_NAMS_LOCKFILE`.
- Uses Node.js 20, generates a genuine lockfile with `npm install --package-lock-only --ignore-scripts`, then verifies it with `npm ci` and `npm run build`.
- If the lockfile differs, commits it to `main` using the workflow token, then triggers the existing Pages deployment workflow.
- Does not require or expose a new credential. The Vite public Supabase publishable key is supplied as the same public build-time value already used by the existing deploy workflow.
- The workflow was re-fetched and corrected before use: removed setup-node npm caching because no lockfile exists yet at cache-restore time.
- Workflow URL: https://github.com/DarealNovaking/NAMS-FUTA/blob/main/.github/workflows/generate-nams-lockfile.yml
- **Not dispatched from this session** because the connected GitHub tool set does not expose a workflow-dispatch action. The manual dispatch is still pending.

### Supabase migration-repair command independently revalidated
- Current official Supabase CLI v3 docs confirm `migration repair [version] ... --status applied --yes --remote=<project-ref>` supports multiple version arguments, repairs migration history only, and does not execute migration SQL.
- Current official docs confirm `--remote=<project-ref>` is the v3 hosted-target syntax and `--remote` must be placed last when the command has other arguments.
- Official references:
  - https://supabase.com/docs/guides/local-development/cli/migrating-to-v3
  - https://supabase.com/docs/guides/deployment/database-migrations
  - https://supabase.com/docs/reference/cli/supabase-migration-list
- Existing guarded repair workflow command shape is consistent with this syntax:
  `supabase migration repair 20261006150000 20261006160000 --status applied --yes --remote="$PROJECT_REF"`
- The repair remains unexecuted. Do not execute until both live Batch 7/8 effects are reconfirmed and the two required repository secrets are available.

### Current Phase 1 checklist (updated)
- [x] Recover and restore the 12 verified migration files.
- [x] Verify public production routes via read-only smoke test.
- [x] Verify latest handoff commit deployment (run #81).
- [x] Prepare guarded manual-only production migration-history repair workflow.
- [x] Prepare guarded Node 20 lockfile-generation / `npm ci` verification workflow.
- [ ] Manually dispatch lockfile workflow with exact confirmation; verify generated lockfile, clean install, build, and follow-on Pages deployment.
- [ ] Confirm repository secrets are configured; reconfirm Batch 7/8 live effects; dispatch migration repair with explicit authorization.
- [ ] Verify remote migration list and dry-run reports no pending migrations.
- [ ] Run clean-environment migration replay in an isolated test Supabase project/database.
- [ ] Complete Phase 1 closure review and explicitly transfer any unresolved items to the next phase with rationale.

**Phase 1 remains IN PROGRESS.** No production database change was made during this continuation.


## Phase 1 continuation — live Supabase verification (2026-11-27)

### Deployment status
- Latest handoff commit `881f985b58ec94c8273c90a1d2cf87e30d4036ef` was deployed successfully by GitHub Actions run #84.
- Run URL: https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46003762117
- Run #83 was cancelled because the subsequent handoff commit superseded it; this is expected concurrency behavior, not a build failure.

### Direct live Supabase checks
- Project `NAMS` (`amswykapebeevhstmvii`) is `ACTIVE_HEALTHY`, Postgres 17.6.
- Live migration ledger: 12 entries, matching the 12 recovered baseline migration files; Batch 7 and Batch 8 remain unrecorded in the ledger.
- Public schema: 23 tables; all 23 have RLS enabled; 0 public tables without RLS.
- Public RLS policies: 48.
- Public non-internal triggers: 17; all 17 are the previously identified `prevent_hard_delete` triggers.
- Public indexes: 115.
- Storage buckets: 7 total; key buckets `event-media`, `gallery`, and `website-files` all exist.
- `pg_trgm` is installed; `projects_level_id_idx` exists. This reconfirms representative live effects from Batch 7/8, but the complete migration-effect verification still needs to be run immediately before any history repair.
- These were read-only queries. No production schema, migration ledger, storage, or records were changed.

### Current Supabase advisor findings
- Security: 1 warning — leaked-password protection is disabled in Supabase Auth. Enable in Auth settings when authorized; this is a dashboard configuration, not a schema migration.
- Performance: 1 warning — `activity_logs` insert RLS policy should wrap auth function calls in a scalar subquery to avoid per-row re-evaluation.
- Performance: 57 multiple-permissive-policy warnings. Review policy overlap and role scope before attempting consolidation; do not blindly merge policies.
- Performance: 78 unused-index informational findings. The archive currently has little/no real content traffic, so these are not grounds for dropping indexes during Phase 1.
- Advisor checks are snapshots, not proof of exploitable vulnerabilities. Findings are recorded for planned remediation.

### Remaining execution dependencies
- The lockfile workflow is committed but still requires manual dispatch with `GENERATE_NAMS_LOCKFILE`.
- The migration repair workflow is committed but still requires its repository secrets and manual dispatch. Do not paste secrets into chat.
- GitHub browser sign-in is now being connected in this conversation so the two guarded workflows can be dispatched through the authenticated browser. Once GitHub is connected, dispatch the lockfile workflow first, wait for its npm ci/build/Pages deployment result, then do the final migration-effect recheck and migration repair.
- The Supabase project is accessible through the connected Supabase account used for the successful live checks. No need to request credentials from the user.

**Phase 1 remains IN PROGRESS.** Production remains unchanged by this audit.


## Phase 1 continuation — lockfile workflow dispatched (2026-11-29)

### Lockfile workflow
- GitHub browser connection confirmed for `github.com`.
- Manually dispatched `Generate and verify npm lockfile` on `main` using the exact confirmation `GENERATE_NAMS_LOCKFILE`.
- Workflow run #1: https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46304272174
- Result: **success**. Generated and committed `package-lock.json`; `npm ci` verification passed; production Vite build passed; workflow successfully triggered the GitHub Pages deployment.
- Verified `package-lock.json` exists on `main`; blob SHA `738a685b214588f0708df2f7af093085fe23ac1f`; fetched content length 64,118 characters.
- The follow-on Pages deployment run #46304316485 was observed in progress at the time of this note: https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46304316485. Recheck its terminal result and production URL before closing this item.
- The lockfile workflow's own run completed successfully; this does not yet establish that the separate Pages deployment completed.

### Next execution steps
- [x] Dispatch lockfile workflow with exact confirmation.
- [x] Verify generated lockfile exists on `main`.
- [x] Verify clean `npm ci` and production build steps passed.
- [ ] Verify follow-on GitHub Pages deployment run #46304316485 completes successfully and inspect live production.
- [ ] Confirm the two required migration-repair repository secrets exist (names only; never read or expose values).
- [ ] Immediately before migration repair, rerun complete read-only checks for all expected Batch 7/8 effects.
- [ ] Dispatch guarded migration-history repair with exact confirmation only after prerequisites pass.
- [ ] Verify remote migration ledger has 14 entries and dry-run reports no pending migrations.
- [ ] Complete isolated clean-environment migration replay and Phase 1 closure review.

**Phase 1 remains IN PROGRESS.** The lockfile workflow did not change the production database.

## Phase 1 continuation — deployment verified; migration repair blocked by missing secrets (2026-11-29)

### Lockfile and deployment outcome
- Lockfile workflow #1 completed successfully: https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46304272174
- `package-lock.json` is committed on `main`; `npm ci` and the production build both passed in the workflow.
- The Pages run #46304316485 was cancelled when the subsequent handoff commit started a newer deployment. This is expected concurrency behavior; it is not treated as a deployment failure.
- The latest deployment for the updated handoff commit `f4b533f22dc1dc9e334fac4cc7b44282a3eadecb`, run #46304364352, completed successfully: https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46304364352

### Migration repair prerequisite inspection
- Inspected repository Settings > Secrets and variables > Actions using the authenticated GitHub browser.
- `SUPABASE_ACCESS_TOKEN`: absent.
- `SUPABASE_DB_PASSWORD`: absent.
- GitHub displayed “This repository has no secrets.”
- The guarded repair workflow explicitly reads these two values from `secrets.*` and validates both before installing/linking Supabase CLI or executing migration commands. It has no environment configured to supply alternative environment secrets.
- Therefore the migration repair workflow was **not dispatched**. No migration history or production database state was changed.
- Required user action: add repository Actions secrets with these exact names in GitHub Settings > Secrets and variables > Actions. Never send either value in chat. After the secrets are saved, rerun the final read-only Batch 7/8 effect checks, then dispatch the guarded workflow with `REPAIR_NAMS_MIGRATION_HISTORY`.

### Current Phase 1 checklist
- [x] Restore and verify the 12 recovered baseline migrations.
- [x] Verify lockfile generation, clean `npm ci`, and production build.
- [x] Verify the latest GitHub Pages deployment for the current handoff commit succeeded.
- [x] Confirm the migration repair workflow is correctly guarded and hard-targeted to the NAMS project.
- [ ] Add `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD` as repository Actions secrets (blocked pending user action).
- [ ] Reconfirm all expected Batch 7/8 live effects immediately before repair.
- [ ] Dispatch metadata-only migration repair; verify 14 remote migration entries and a no-pending-migrations dry run.
- [ ] Run clean-environment migration replay against an isolated test database/project.
- [ ] Perform Phase 1 closure review.

**Phase 1 remains IN PROGRESS.** Lockfile and Pages deployment are complete. Migration-history reconciliation is the active blocker; production DB remains unchanged.

## Phase 1 continuation — migration repair decision checkpoint (2026-11-29)

- Rechecked the live Supabase migration ledger using the existing ChatGPT Supabase connection: it still contains 12 migration entries; Batch 7 (`20261006150000`) and Batch 8 (`20261006160000`) are not recorded.
- Rechecked representative Batch 7/8 live effects read-only: `pg_trgm` is installed; `projects_level_id_idx` exists; both expected public functions (`current_role`, `handle_new_user`) exist; 17 public hard-delete protection triggers are present.
- No production writes were made. The existing GitHub Pages workflow contains the Supabase project URL and public publishable key, which are frontend/build configuration and do not provide Supabase CLI/database administrative authentication.
- The connected Supabase toolset supports SQL/migration application and migration listing, but does not expose the metadata-only `supabase migration repair` operation. Do not emulate this by directly editing `supabase_migrations.schema_migrations` with raw SQL.
- The guarded GitHub Actions repair workflow still requires `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD` as repository Actions secrets. Next: user configures these two secrets (values must never be shared in chat), then re-run the full Batch 7/8 effect verification immediately before dispatch and run the guarded repair. If user does not want to add these secrets, stop and agree on a different safe supported route; do not dispatch the workflow or alter production migration history.
- Phase 1 remains IN PROGRESS.


## Phase 1 continuation — migration history successfully reconciled (2026-11-29)

- User confirmed both required GitHub Actions secrets were added. Secret values were not read or exposed.
- Dispatched guarded workflow run #1: [46308192217](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46308192217). GitHub Actions result: SUCCESS.
- Workflow validated both secrets and the hard-coded target project ref `amswykapebeevhstmvii`; Supabase CLI linked the exact NAMS production project.
- Before repair, remote migration history showed 12 entries and local-only Batch 7/8 versions `20261006150000` and `20261006160000`.
- Metadata-only `supabase migration repair ... --status applied` succeeded for Batch 7 and Batch 8. No migration SQL was executed by the repair step.
- After repair, the CLI migration list showed all 14 local migrations matched by remote versions.
- `supabase db push --dry-run --remote=...` passed and reported: `Remote database is up to date.` No ordinary `db push` was run.
- Independently rechecked live Supabase migration listing via the existing Supabase integration: 14 entries, including Batch 7 and Batch 8. Project remains `ACTIVE_HEALTHY`, Postgres 17.6.1.
- Latest GitHub Pages deployment for the same handoff commit `693742e252f1b11608ec3bf72ff5620266f9f455` completed SUCCESS: [run 46304966474](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46304966474).
- Note: Supabase CLI v3.0.0 emitted a non-fatal notice that `supabase link` ignores the `--password` option. Link, repair, verification, and dry-run all completed successfully; CLI also noted v3.4.0 is available. Consider updating/pinning the workflow CLI version in a separate maintenance change.
- Phase 1 migration-history and deployment checks are now passed. Phase 1 remains IN PROGRESS pending isolated clean-environment migration replay / final end-to-end smoke-test evidence. Do not claim full Phase 1 closure until these checks are completed or explicitly accepted as a documented blocker.


## Phase 1 continuation — public smoke test and isolated replay (2026-11-29)

### Public production smoke test
- Repeated read-only browser smoke test against `https://darealnovaking.github.io/NAMS-FUTA/`.
- Run report: https://agent.tinyfish.ai/runs/adce27dd-96e2-4c9a-8d70-a494bfddca85
- Result: **PASS**, 23/23 public routes rendered; 0 blank screens; 0 visible runtime errors.
- Checked homepage navigation, Search, Past Questions, Academic levels 100–500, Library, Projects, About, Events, News, Administrations, Executives, Alumni, Downloads, Constitution, Contact, Gallery, Academics and Meetings.
- Direct reloads of `/search` and `/administrations` both passed.
- Archive content areas mostly show intentional empty states because records have not yet been published. This verifies public routing/rendering only, not authenticated admin CRUD, uploads, authorization, or database writes.
- No production data or settings were changed.

### Isolated migration replay environment
- Supabase project listing confirms only one hosted project is available under the connected account: production project `NAMS` (`amswykapebeevhstmvii`). No separate hosted staging/test project exists. The local container on this assistant runtime also has no Docker engine, so migrations must not be replayed here or against production.
- Added guarded workflow `.github/workflows/verify-nams-local-migrations.yml`. It creates a disposable local Supabase stack on a GitHub-hosted runner, initializes local Supabase configuration, recreates the local DB from zero, replays migrations with `supabase db reset --local --no-seed`, lists the local migration ledger, and stops the stack. It requires exact confirmation `RUN_LOCAL_MIGRATION_REPLAY`; it contains no production credentials and does not link to the hosted project.
- Workflow dispatched on `main`: [run 46309246569](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46309246569).
- At time of this handoff update, confirmation, checkout, CLI installation and local config initialization have passed; starting local Supabase services is still in progress. Migration replay has not yet begun.
- Official Supabase CLI docs confirm `supabase init` creates local config, `supabase start` runs local services in Docker, and `supabase db reset` rebuilds the local database from migrations. See https://supabase.com/docs/guides/local-development/cli-workflows and https://supabase.com/docs/reference/cli/introduction.

### Phase 1 status
- [x] Production migration history reconciled to 14/14; dry-run says remote database is up to date.
- [x] Lockfile, `npm ci`, and production build verification passed.
- [x] GitHub Pages deployment succeeded for the prior handoff commit.
- [x] Public production smoke test passed across 23 routes.
- [ ] Isolated clean-environment migration replay — workflow run 46309246569 in progress.
- [ ] Final Phase 1 closure review. Admin CRUD/security/upload end-to-end testing is explicitly Phase 3 after Phase 2 foundation fixes; do not imply it was covered by the public smoke test.

**Phase 1 remains IN PROGRESS** until the isolated migration replay succeeds or its failure is diagnosed and resolved.


## Phase 1 closure — final verification (2026-11-29)

### Isolated clean migration replay — PASS
- GitHub Actions workflow: [run 46309246569](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46309246569), completed SUCCESS.
- GitHub-hosted runner initialized a disposable local Supabase stack using Supabase CLI v3.4.0. It did not link to the hosted NAMS project and did not use production credentials.
- The workflow first initialized the stack, then ran `supabase db reset --local --no-seed`, which recreated the local database and replayed all 14 repository migrations from zero. The logs show each migration from `20260904231135` through `20261104062436` applied successfully, including Batch 7 and Batch 8.
- `supabase migration list --local` showed all 14 local migration versions matched by the local database ledger. The stack was stopped cleanly with `supabase stop --no-backup`.
- The CLI noted that no `supabase/seed.sql` matched; this was non-fatal and expected because this verification is schema/migration replay, not content seeding.
- This proves clean replayability of the checked-in migration set. It does not prove production data integrity or admin workflows.

### Deployment and public application verification
- The latest handoff commit before this closure note, `1eb59ff67538634c2527e017ef008fd80a0e9384`, deployed successfully through GitHub Pages run [46309305856](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46309305856).
- The production public smoke test remains PASS: 23/23 routes rendered, 0 blank screens, 0 visible runtime errors; direct reloads of `/search` and `/administrations` passed. Report: https://agent.tinyfish.ai/runs/adce27dd-96e2-4c9a-8d70-a494bfddca85.
- Lockfile generation, clean `npm ci`, and Vite production build previously passed in lockfile workflow [46304272174](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46304272174). `package-lock.json` is committed. Note: `package.json` currently defines no dedicated test or lint script; build success is not a substitute for automated unit/integration tests.

### Phase 1 final checklist
- [x] Audit live Supabase schema, columns, constraints, indexes, RLS policies, triggers, functions, Storage buckets/policies, Edge Functions and advisors.
- [x] Record security/performance findings and frontend/backend mismatches for remediation.
- [x] Recover and restore the 12 original migration files; add the verified Batch 7/8 migration files.
- [x] Reconcile production migration history to 14 entries using guarded metadata-only repair; no migration SQL was executed during repair.
- [x] Verify remote migration list is 14/14 and `supabase db push --dry-run` reports remote database up to date.
- [x] Verify clean replay of all 14 migrations against a disposable local Supabase database from zero.
- [x] Generate and commit `package-lock.json`; verify `npm ci` and production Vite build.
- [x] Verify GitHub Pages deployment and public route smoke test (23/23 routes).
- [x] Update this handoff with evidence, limitations and next-phase work.

### Phase 1 disposition
**PHASE 1 COMPLETE.** The repository, live backend, migration history, clean migration replay, build/deployment path and public route rendering have been audited and evidenced. No production data/schema mutation was performed during the local replay or public smoke test. The only production migration-history operation was the guarded metadata-only repair to record already-present Batch 7/8 effects.

The following are deliberately transferred to later phases rather than treated as Phase 1 blockers:
- **Phase 2 — foundation fixes:** resolve the seven frontend/backend contract mismatches and the Supabase security/performance findings already documented above. Do not make production schema/policy changes without a reviewed migration and rollback plan.
- **Phase 3 — end-to-end QA:** authenticated admin CRUD, role boundaries, upload/download flows, RLS negative tests, storage authorization, and mobile/failure scenarios. The public route smoke test did not exercise these.
- **Phase 4 — archive population:** populate the institutional archive and validate real records/media.
- **Phase 5 — production readiness:** backups/recovery, performance under representative data, monitoring and final security/release review.

### Next phase entry point
Begin **Phase 2** with a read-only, file-by-file reconciliation of the seven known frontend/backend mismatches, then implement fixes in small reviewed batches with tests. Preserve the current production state until each change is verified locally and its migration/rollback impact is understood.


## Phase 2 kickoff — verified contract mismatch audit (2026-11-29)

This is a read-only baseline pass before changing frontend contracts or production policies. Files and live Supabase state were re-read on `main`; no production data, Storage objects, policies, or schema were changed.

### Confirmed findings

1. **Hard-delete UI conflicts with database protection.** The live database has 17 `prevent_hard_delete` triggers. In `src/pages/admin/AdminModulePage.jsx`, generic `remove(row)` attempts a table DELETE before removing linked Storage objects. For file-backed records this order also leaves the object untouched if the DB trigger rejects the row deletion. `src/pages/admin/AdminDocuments.jsx` does the reverse: it removes the Storage object first, then attempts a document DELETE. If the trigger rejects that DELETE, the database record remains but its file has already been removed. Replace these destructive flows with supported soft-archive/status transitions; do not weaken the triggers to make the buttons work.
   - Files: `src/pages/admin/AdminModulePage.jsx`, `src/pages/admin/AdminDocuments.jsx`.

2. **Media upload bucket and public URL contract disagree.** Generic media records upload every media file to `event-media` (`AdminModulePage.jsx`). Live bucket rules allow images/videos in `event-media`, but `get-public-media-url` version 4 only accepts videos from `event-media` and non-video media from `gallery`. `gallery` allows image/jpeg, image/png and image/webp, with a 10 MB limit; `event-media` allows those image types plus MP4/WebM, with a 100 MB limit. Choose the bucket from media type and validate against the destination bucket before upload; retain exact record/path checks in the Edge Function.
   - File/function: `src/pages/admin/AdminModulePage.jsx`, Supabase Edge Function `get-public-media-url` v4.

3. **Website-file client allowlist exceeds the Storage bucket allowlist.** The admin client accepts SVG, CSS, JavaScript, JSON, WOFF/WOFF2 and ZIP in addition to PDF/JPEG/PNG/WebP/plain text. Live `website-files` allows only PDF, JPEG, PNG, WebP and plain text, max 50 MB. Some client-accepted uploads therefore fail at Storage. Safest first correction is to make the UI allowlist match the live bucket; consider expanding bucket types only after a separate file-serving/security review.
   - File: `src/pages/admin/AdminModulePage.jsx`; live bucket `website-files`.

4. **Quick Access settings have both a visibility and shape mismatch.** Live `site_settings.quick_access` is an object with an `items` array; each item uses `path` and `label` (current saved value was inspected read-only). HomePage expects the setting itself to be an array and reads `href`, so it falls back to defaults. The live public SELECT policy allowlist for `site_settings` excludes `quick_access`, so anonymous HomePage queries cannot retrieve it. Align the client to `value.items[].path/label` and add only the intended public-read key to the allowlist through a reviewed migration.
   - File: `src/pages/HomePage.jsx`; live policy: `public read public site settings`.

5. **Site Settings save UI is incompatible with the intentional database security boundary.** `src/pages/admin/AdminSettings.jsx` directly upserts all settings from the browser. Live `site_settings` has only the public SELECT policy and no client-facing INSERT/UPDATE/DELETE policy. Migration `20261010140744_protect_site_identity_from_content_admins.sql` explicitly drops the old admin-manage policy and documents that no client-facing admin role should write these settings. Do not re-add a broad RLS write policy. If editing is required, implement a dedicated JWT-authenticated Edge Function with explicit role and per-key authorization (including protection of site identity) and call that function from the UI; otherwise make the current read-only state explicit.
   - Files: `src/pages/admin/AdminSettings.jsx`, migration `20261010140744_protect_site_identity_from_content_admins.sql`.

6. **Event archive state is not synchronized with the public RLS predicate.** Admin event config exposes `status: draft | published | archived`, but does not set `archived_at` or `archived_by`. Live public event SELECT policy requires `archived_at IS NULL` and excludes only draft/unpublished statuses. An event changed to status `archived` while `archived_at` remains NULL can still satisfy the public policy. Archive action must set timestamp and actor together; unarchive/publish must deliberately clear archive metadata under an authorized transition.
   - File: `src/pages/admin/AdminModulePage.jsx`; live policy: `read published events`.

7. **Storage deletion is not a safe record lifecycle.** The two admin paths have opposite failure modes (database-first generic modules vs storage-first documents) while hard-delete protection blocks ordinary deletion. Adopt soft archive and retain original file objects; any later purge must be a separate super-admin-only, explicitly confirmed retention workflow with recovery considerations.
   - Files: `src/pages/admin/AdminModulePage.jsx`, `src/pages/admin/AdminDocuments.jsx`.

### Verified live Storage constraints
- `event-media`: private; 100 MB; JPEG, PNG, WebP, MP4, WebM.
- `gallery`: private; 10 MB; JPEG, PNG, WebP.
- `website-files`: private; 50 MB; PDF, JPEG, PNG, WebP, plain text.

### Phase 2 implementation order
1. Fix record lifecycle first: archive/status transitions, no automatic Storage deletion, and clear UI semantics. Keep the existing hard-delete protection.
2. Fix media bucket selection and file validation against the actual target bucket; verify the Edge Function's accepted record/bucket/path combinations.
3. Align website-file MIME types with the live bucket allowlist.
4. Align Quick Access JSON parsing and expose only the intended public key via a reviewed migration.
5. Decide and implement a secure settings write workflow. Preserve the intentional no-client-write policy; do not create a broad RLS write policy.
6. Add/adjust focused automated checks and run clean install/build. Phase 3 will exercise authenticated workflows against a safe test environment.

### Deployment checkpoint
- The Phase 1 closure handoff commit `ec890fa60802172aafa67e1aae344dc3d68202b1` was deployed successfully by GitHub Pages run [46309485423](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46309485423).

**Phase 2 remains IN PROGRESS.** This pass establishes the verified baseline; no Phase 2 fixes have yet been deployed.


## Phase 2 — batch 1 implementation and verification (2026-11-29)

### Record lifecycle and archive behavior
- Updated `src/pages/admin/AdminModulePage.jsx`: generic hard-delete actions are removed. Tables with verified `archived_at`/`archived_by` columns now expose archive/restore actions; archive retains associated Storage objects. Event archive transitions set both metadata columns and status `archived`; restoring an event returns it to `draft` so it is not accidentally republished.
- Updated `src/pages/admin/AdminDocuments.jsx`: document deletion UI was replaced with archive/restore status transitions. Stored document objects are retained when a document is archived. Activity logging now distinguishes restore from archive.
- Live schema check confirmed archive metadata exists on administrations, alumni, announcements, courses, events, executives, media, meetings, projects, sessions and website_files. Structural/join/log tables without those columns no longer show a generic delete action.
- The existing database hard-delete protection remains in place. No trigger or RLS policy was weakened.

### Media and website-file upload alignment
- Updated `src/pages/admin/AdminModulePage.jsx` so media videos upload to `event-media` and image/flyer/other image media upload to `gallery`; changing media type requires selecting a replacement file so an existing object is not left in the wrong bucket. Current media options no longer advertise generic document uploads because neither media bucket accepts PDFs.
- Media upload validation now applies the real bucket limits: gallery images 10 MB; event videos 100 MB.
- Website-file client MIME validation and file picker now match the live `website-files` bucket allowlist: PDF, JPEG, PNG, WebP and plain text, max 50 MB.
- Added function source to `supabase/functions/get-public-media-url/index.ts` with `deno.json`, and deployed `get-public-media-url` version 5. It verifies record/path/bucket matching and denies archived media/executives/events; event-linked media and event cover files require the event to be published and not archived. JWT verification remains disabled as before because this is a public-content URL endpoint; authorization is enforced in the function body using the server-side client.

### Quick Access configuration fix
- Updated `src/pages/HomePage.jsx` to read `site_settings.quick_access.items[]` and use each item's `label` and `path`, instead of expecting a bare array and `href`.
- Added migration `20261129210809_phase2_public_quick_access.sql`. It expands only the existing public site-settings SELECT allowlist to include `quick_access` and corrects the saved Constitution path from `/archive/constitution` to the actual SPA route `/constitution`.
- Applied the migration to production through the Supabase migration tool. The live public policy now includes `quick_access`; all other site-settings write restrictions remain unchanged. The saved quick-access JSON now points to `/constitution`.
- Important versioning note: the migration tool recorded version `20261129210809`; the repository migration filename was aligned to that exact version before final verification.

### Settings security boundary clarification
- `src/pages/AdminPage.jsx` routes `/admin/settings` to a protected, read-only explanation; it does not render `AdminSettings.jsx`. The latter is currently an unused legacy component containing direct browser upserts that would be denied by live RLS.
- Migration `20261010140744_protect_site_identity_from_content_admins.sql` intentionally removed client-facing site-settings write access. This is a deliberate security control, not a missing RLS grant to restore. Preserve it. If editable settings are required later, implement a dedicated authenticated server-side function with explicit role and per-key authorization, or continue managing protected settings through reviewed development changes.

### Verification evidence
- Local clean replay after the Quick Access migration: [run 46310514913](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46310514913), SUCCESS. All 15 migrations replayed from zero and the local ledger included `20261129210809`.
- Production remote migration verification: [run 46310646806](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46310646806), SUCCESS. Supabase CLI v3.4.0 showed local and remote version `20261129210809` matched and `supabase db push --dry-run` reported `Remote database is up to date.` No production `db push` was run.
- GitHub Pages deployment for commit `d161dfb319cf2283ff0ecf5aa3ee6c53edfa7a58`: [run 46310602657](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46310602657), SUCCESS.
- Production Quick Access smoke test: https://agent.tinyfish.ai/runs/9dbf5368-68e7-4c78-b3d3-c6fa8f6e728a. All 10 configured labels and destinations were read from the live homepage; Constitution points to `/constitution` and the route rendered without a blank page or visible error; Annual Reports points to `/reports`. No forms, uploads or writes were performed.
- Earlier frontend build/deploy run after the archive/upload fixes: [run 46310448160](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46310448160), SUCCESS. Latest deployment above also rebuilt and deployed the final Quick Access migration commit.

### Limitations / remaining Phase 2 work
- No live media records currently exist, so positive-path image/video signed-URL issuance has not been exercised with real content. The function's authorization branches have been reviewed; end-to-end upload/serve and negative authorization cases remain Phase 3 tests after representative media records exist.
- Admin CRUD, storage upload/download, role boundary and RLS negative tests remain Phase 3; this batch did not create test records or modify archive content.
- Continue Phase 2 with the remaining frontend/backend reconciliation, then review Supabase advisor findings and decide whether a dedicated super-admin settings function is needed. Do not restore broad direct client writes to `site_settings`.

**Phase 2 remains IN PROGRESS.** Batch 1 fixes and Quick Access production migration are deployed and verified. Production archive records and Storage objects were not created, deleted or altered by the smoke test.


## Phase 2 — Supabase advisor follow-up (read-only, 2026-11-29)

Latest security/performance advisor checks were rerun after the Quick Access migration.

### Current advisor findings
- Security: one warning remains — Supabase Auth leaked-password protection is disabled. Remediation reference: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection. This is an Auth configuration change and has not been toggled in this batch.
- Performance: one actionable RLS init-plan warning remains on `activity_logs` policy `users insert own activity logs`, because its check uses `auth.uid()` directly rather than `(select auth.uid())`. A narrow policy migration can address this.
- Performance: multiple-permissive-policy findings are explained by existing broad `ALL` admin policies overlapping public SELECT policies on 11 tables, plus separate admin/public SELECT policies on `courses` and `sessions`. The overlap is intentional in effect (admins need to read unpublished/archived rows) but is inefficient and should be consolidated carefully into one SELECT predicate per table plus explicit authenticated INSERT/UPDATE/DELETE policies. Before changing it, preserve admin visibility of archived/unpublished rows and verify each public visibility predicate exactly.
- Performance: 78 unused-index INFO findings remain. Archive tables have little/no representative content or traffic; do not drop these indexes based on current advisor snapshots. Reassess after Phase 4 data population and query-plan measurements.

### Explicit non-actions
- No RLS policies were changed during this advisor review.
- No indexes were dropped.
- Leaked-password protection was not toggled.
- The Quick Access public SELECT policy remains limited to the explicit approved-key allowlist; no client-facing site-settings write policy was restored.

### Next Phase 2 database work
1. Apply the safe `activity_logs` init-plan policy optimization in a versioned migration and verify locally/against production.
2. Prepare a separate reviewed migration to split broad admin `ALL` policies into command-specific write policies and combine SELECT visibility predicates, preserving admin access to archived/unpublished content and existing public/student access exactly.
3. Treat Auth leaked-password protection as a separate configuration task with explicit impact/rollout review.
4. Defer unused-index decisions until representative data and query plans exist.

The handoff update commit `d20d72b685a1dd6e755731e22e43f620207f7481` deployed successfully via GitHub Pages run [46310931781](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46310931781).


## Phase 2 — activity log RLS init-plan fix (2026-11-29)

### Change
- Added `supabase/migrations/20261129211808_phase2_activity_logs_rls_initplan.sql`.
- Replaced the `users insert own activity logs` policy with the same role and same ownership check, using `user_id = (select auth.uid())` so the auth function is evaluated as an init-plan value.
- The policy remains INSERT-only and applies only to `authenticated`; it does not grant reads, updates, deletes, or writes on behalf of other users.
- Applied the migration to production through the Supabase migration tool. Live catalog inspection confirms the exact policy predicate is `user_id = ( SELECT auth.uid() AS uid)` and the role remains `authenticated`.

### Migration filename reconciliation
- Supabase recorded the applied version as `20261129211808`; the repository migration file was renamed to that exact version before final verification. No SQL content changed during the filename alignment.

### Verification
- Clean isolated local replay: [run 46311451997](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46311451997), SUCCESS. The database was recreated from zero and all 16 repository migrations replayed; the local migration ledger ended at `20261129211808`.
- Production remote verification: [run 46311553947](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46311553947), SUCCESS. Local and remote migration versions matched at `20261129211808`; `supabase db push --dry-run` reported `Remote database is up to date.` No production db push was executed.
- GitHub Pages deployment for the repository state containing the version-aligned migration: [run 46311404877](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46311404877), SUCCESS.

### Advisor result after the change
- The performance advisor no longer reports the `auth_rls_initplan` warning on `activity_logs`.
- Remaining performance findings: 57 multiple-permissive-policy warnings and 78 unused-index INFO findings. The multiple-policy findings need a separate per-table policy design and regression review; the unused-index notices should be reassessed after Phase 4 data population and representative query-plan measurements. No indexes or other policies were changed in this step.
- Security advisor still reports one warning: leaked-password protection is disabled. This is a separate Auth configuration setting and has not been changed.

**Phase 2 remains IN PROGRESS.** The activity-log policy optimization is deployed and verified. Next, audit the overlapping admin/public SELECT policies in detail and prepare a table-by-table consolidation proposal; do not apply a broad policy rewrite without proving that public/student visibility and admin access to unpublished/archived rows are preserved.


## Phase 2 — detailed RLS overlap inventory (read-only, 2026-11-29)

The live `pg_policies` catalog and `current_role()` helper were inspected after the activity-log migration. No policies were modified in this review.

### Policy behavior confirmed
- `public.current_role()` is STABLE SECURITY DEFINER, reads the active user's `profiles.role`, and defaults to `student` when no active profile is found. `extensions.current_role()` is a SECURITY DEFINER wrapper around it.
- The broad legacy admin policies are `FOR ALL TO public`, with both `USING` and `WITH CHECK` requiring `current_role() IN ('admin','super_admin')`. They currently grant admin SELECT plus INSERT/UPDATE/DELETE. Replacing them must preserve admin SELECT separately and must not silently grant writes to unauthenticated users.

### Tables with an overlapping admin ALL policy and public SELECT policy
The following 11 tables have an admin `ALL` policy plus a public-facing SELECT policy, creating the advisor's multiple-permissive-policy warnings:

| Table | Existing public SELECT condition that must be preserved | Admin visibility currently supplied by ALL policy |
|---|---|---|
| `administrations` | `archived_at IS NULL` | Includes archived rows |
| `alumni` | Not archived; public visibility or signed-in student visibility; admin clause currently nested under the not-archived condition | Includes archived rows |
| `announcements` | Not archived; currently published and within publish/expiry window (or admin) | Includes archived and unpublished/expired rows |
| `documents` | Published and public/student visibility (or admin), with status still required around the current nested admin clause | Includes draft/unpublished and other statuses |
| `event_documents` | Linked event is not draft/unpublished and linked document is published/public | Includes rows outside public join visibility |
| `events` | Not archived and status not draft/unpublished | Includes archived/draft/unpublished rows |
| `executives` | Not archived | Includes archived rows |
| `media` | Not archived and public visibility (or admin), with not-archived currently outermost | Includes archived and non-public rows |
| `meeting_documents` | Linked document is published/public | Includes rows outside public document visibility |
| `meetings` | Not archived | Includes archived rows |
| `projects` | Not archived and public/student visibility (or admin), with not-archived currently outermost | Includes archived and non-public rows |

### Separate overlapping SELECT pairs
- `courses`: `admins read all courses` (authenticated admins) overlaps `public read courses` (not archived).
- `sessions`: `admins read all sessions` (authenticated admins) overlaps `public read sessions` (not archived).

### Admin ALL policies without a separate public SELECT policy
These tables still need an explicit admin SELECT policy if the broad ALL policy is split: `handover_records`, `membership_records`, `profiles`, and `website_files`.

### Refactor design — proposal only, not applied
1. For each of the 11 overlap tables, fold the admin predicate into one SELECT policy as an outer OR around the complete existing public predicate. This is essential for preserving admin access to archived, draft, unpublished, expired, and non-public records; simply adding admin inside the current inner visibility expression is insufficient where an outer status/archive condition exists.
2. Replace each broad admin ALL policy with separate `TO authenticated` INSERT, UPDATE, and DELETE policies, each retaining the same active-admin/super-admin check. For UPDATE, preserve the check in both USING and WITH CHECK.
3. For `courses` and `sessions`, combine the admin SELECT predicate with the existing public SELECT predicate and remove the redundant admin-only SELECT policy, while preserving their existing write policies.
4. For `handover_records`, `membership_records`, `profiles`, and `website_files`, replace ALL with explicit admin SELECT, INSERT, UPDATE, DELETE policies. Keep any special super-admin-only or trigger restrictions intact; inspect each table's grants/triggers before final SQL.
5. Leave already command-specific policies on `archive_categories`, `levels`, `semesters`, and other tables unchanged unless a separate warning proves they need work.

### Required pre-deployment tests
- Build a local fixture matrix for anon, authenticated student, active admin, active super-admin, and inactive admin.
- Test public, student-only, archived, draft, unpublished, expired, and non-public rows for each affected table.
- Verify active admin and super-admin retain SELECT access to every row they could read before the refactor; inactive admin must not inherit admin access.
- Verify INSERT/UPDATE/DELETE remain denied for anon and student; allowed only for active admin/super-admin where existing behavior permits. Preserve hard-delete triggers, append-only activity log protections, and any super-admin-only controls.
- Verify joined `event_documents` and `meeting_documents` visibility against parent event/document states.
- Compare effective row visibility before/after using a local disposable database and SQL assertions before applying any production migration.

**No RLS consolidation migration has been created or applied.** This inventory is the safety specification for the next Phase 2 task; the actual policy rewrite remains blocked on the local fixture/role-matrix regression tests.


## Phase 2 — post-fix public production smoke test (2026-11-29)

- GitHub Pages deployment for the RLS inventory handoff commit `bcddcc0bd91f87aba7c0c18a12a6de6b76fc2ace` completed successfully: [run 46311749869](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46311749869). The workflow's dependency install and Vite production build both passed.
- Read-only browser smoke test report: https://agent.tinyfish.ai/runs/8e55337a-91af-4b4f-9600-2b51a308fe5f.
- Homepage rendered, and all 10 Quick Access labels/destinations rendered. The test directly verified 16 public routes: `/search`, `/past-questions`, `/academics`, `/library`, `/projects`, `/about`, `/events`, `/news`, `/administrations`, `/executives`, `/alumni`, `/downloads`, `/constitution`, `/contact`, `/gallery`, and `/meetings`. The Quick Access `/reports` destination was also opened and rendered.
- All 16 directly tested routes rendered non-blank pages; no visible error pages were observed. Reload/back checks passed on the tested routes. Most content areas show intentional empty states because archive records have not yet been populated.
- No sign-in, form submission, uploads, database writes, or content changes were performed.

This confirms the public frontend remains healthy after the Phase 2 changes. It does not replace Phase 3 authenticated CRUD, Storage upload/download, and RLS role-matrix tests.


## Phase 2 — pgTAP baseline guardrails added (2026-11-30)

- Added `supabase/tests/phase2_rls_baseline.test.sql` with six pgTAP metadata assertions covering:
  - RLS enabled on all 17 tables in the policy review.
  - The 15 broad admin ALL policies retain role predicates in both USING and WITH CHECK.
  - The six command-specific admin policies for courses/sessions retain role predicates.
  - `public.current_role()` remains STABLE SECURITY DEFINER.
  - The 14 reviewed `prevent_hard_delete` triggers remain present.
  - The activity-log own-insert policy retains its init-plan `(select auth.uid())` check.
- Updated `.github/workflows/verify-nams-local-migrations.yml` to run `supabase test db` after a clean local migration replay. This remains isolated from production.
- These are schema/policy-inventory guardrails, **not yet the full behavioral role matrix**. The next test layer must create disposable auth/profile fixtures and exercise actual row visibility and write outcomes for anon, student, active admin, super-admin and inactive admin, including joined event/meeting document cases. Do not apply the policy consolidation before that suite passes.
- Read-only production inspection also showed broad table-level DML grants to `anon` and `authenticated` on reviewed tables; RLS currently supplies the row-level gate. Do not revoke or alter grants blindly: first compare intended frontend operations and effective privileges, then add explicit privilege assertions to the test plan.
- No production schema, policy, grant, or data changes were made in this step.


- The updated isolated replay + pgTAP workflow was dispatched on 2026-11-30: [run 46377091840](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46377091840). At handoff update time it was still starting the local Supabase services; the pgTAP step had not yet run. Verify the final workflow conclusion and inspect pgTAP output before treating the new suite as passing.


## Phase 2 — Behavioural RLS role matrix added (2026-11-30)

- Added `supabase/tests/phase2_rls_behavior.test.sql` with disposable auth/profile fixtures for a student, active admin, active super-admin and inactive admin; all fixtures and test records are rolled back.
- The test exercises anonymous and authenticated row visibility for events, documents, event-document joins, announcements, alumni, projects, media, courses and sessions. It explicitly checks archived, draft, unpublished, expired and student-only cases, and verifies that an inactive admin falls back to student-level visibility.
- No production records or policies were touched. This is a read-only visibility regression suite; write-denial/allowance assertions and meeting-document join fixtures remain to be added after this first run passes.
- Dispatched isolated migration replay + pgTAP run [46377613536](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46377613536). Check its pgTAP output before accepting the behavioral suite.


## Phase 2 — first behavioural RLS run passed; expanded matrix queued (2026-11-30)

- Isolated migration replay + pgTAP run [46377613536](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46377613536) completed successfully. All 16 migrations replayed from zero; both test files passed: **26 assertions, 0 failures**.
- The first behavioural suite verified anon/student/admin/inactive-admin visibility for events, documents, event-document links, announcements, alumni, projects, media, courses and sessions. The baseline metadata suite also passed all six assertions.
- Expanded `supabase/tests/phase2_rls_behavior.test.sql` to 33 assertions. Added active super-admin visibility checks; public/admin meeting and meeting-document visibility checks; and event INSERT checks proving anon/student denial and active admin/super-admin allowance.
- Expanded tests are isolated and rollback their fixtures. No production schema, policy, grant, or archive data was changed.
- Next verification: run the clean local migration replay and pgTAP suite again. If successful, continue with UPDATE/DELETE behavior and policy-equivalence checks; do not create or apply a production RLS consolidation migration until the complete regression matrix passes.


## Phase 2 — additional live table-grant audit finding (2026-11-30)

- Read-only inspection of all 23 public tables confirmed RLS is enabled, but every table ACL currently grants `anon` and `authenticated` the full table privilege set (`arwdDxtm`), including `TRUNCATE`, `REFERENCES`, and `TRIGGER`. `has_table_privilege` confirms both roles can TRUNCATE all 23 tables. TRUNCATE bypasses row-level policies, so RLS alone does not protect these tables from this operation.
- Public-schema default table privileges for both object owners `postgres` and `supabase_admin` also grant the same full privilege set to `anon` and `authenticated`; without correcting defaults, newly created tables inherit the exposure.
- Existing policy inventory shows no anonymous write policy on the reviewed archive tables; `download_logs` intentionally has a public INSERT policy for download telemetry. Therefore any privilege correction must preserve the current SELECT and intended DML behavior, including public download-log insertion, while removing unnecessary TRUNCATE/REFERENCES/TRIGGER privileges and fixing future-object defaults.
- No production grants/default privileges were changed during this audit. Candidate correction must be staged in a migration, tested against the full local replay and pgTAP suite, and subjected to a final frontend/role privilege review before production application.


- Expanded test run [46378232365](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46378232365): clean migration replay passed, but pgTAP stopped on a SQL syntax error in the four new `throws_ok`/`lives_ok` query arguments (the generated file contained malformed dollar-quoted strings). The first 29 assertions executed without reported assertion failures; four write checks did not execute. Replaced those arguments with ordinary escaped SQL string literals in commit `df7c4ca31d12024f43dd9376c7ef1e83d368c240`. This is a test-harness correction only; rerun before marking expanded tests passed.


## Phase 2 — staged table-privilege hardening candidate (2026-11-30)

- Added candidate migration `supabase/migrations/20261130100000_phase2_restrict_public_table_privileges.sql`. It revokes only `TRUNCATE`, `REFERENCES`, and `TRIGGER` from `anon` and `authenticated` on existing public tables and from future public tables created by `postgres` or `supabase_admin`. It intentionally leaves SELECT and existing RLS-governed DML privileges intact, including anonymous INSERT for `download_logs` telemetry.
- Added `supabase/tests/phase2_table_privileges.test.sql` with eight assertions for RLS coverage, removal of dangerous current/future privileges, and preservation of intended download telemetry and authenticated DML privileges.
- This is a candidate migration in the repository only. It has **not** been applied to production. The next clean local replay must verify migration compatibility and all pgTAP suites before any remote migration verification or production approval request.


- Corrected expanded behavioral suite passed on isolated run [46378579734](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46378579734): clean replay succeeded and both pgTAP files passed **39 assertions total** (6 baseline + 33 behavioral). The earlier run's failure was solely malformed SQL string quoting in the test harness; the corrected write assertions executed successfully.
- This run preceded the staged table-privilege migration and its new test file. A separate clean replay is required to verify that candidate migration and all three pgTAP files together.

- Candidate-migration verification dispatched on `main`: [run 46378888912](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46378888912), using commit `ad0e9fcde76dd015ef5d56b7f422953183fd6d31` (which includes the staged migration and privilege test). At the latest check, GitHub Actions was still starting isolated local Supabase services; candidate migration replay and the three-file pgTAP suite had not yet completed.


- Candidate privilege migration run [46378888912](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46378888912) failed during local migration replay (before pgTAP): PostgreSQL rejected `ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin` because the migration role was not a member of that owner role. The initial existing-table REVOKE and postgres default-ACL change were in the same migration transaction and therefore rolled back; no production changes occurred.
- Corrected the candidate migration in commit `b48268097c535ea3a33b782131cae27d01cd87c3` to `SET ROLE supabase_admin`, change that role's own default privileges, then `RESET ROLE`. This must be verified by a fresh clean local replay; do not apply remotely based only on the SQL edit.

- Fresh verification of the corrected migration is running as [run 46379124135](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46379124135), at commit `8674a30d1a40e90eb643388c30a4997b7cb2cbf3`. It is currently in the isolated Supabase service-start stage; no result is recorded yet.


## Phase 2 — corrected table-privilege candidate after role-ownership verification (2026-11-30)

- Investigated failed local run [46379124135](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46379124135). The failure is not an SQL syntax issue: the migration connection is `postgres`, which is not a member of `supabase_admin`; PostgreSQL rejects `SET ROLE supabase_admin`. Migration replay stopped at the candidate privilege migration, so pgTAP did not run. No production change occurred.
- Read-only production inspection confirms the current connection is non-superuser `postgres`; default table ACLs exist separately for `postgres` and `supabase_admin`. The postgres migration role can alter its own default privileges, but cannot alter the supabase_admin defaults through ordinary DDL.
- Corrected candidate migration in commit `be15be4f7976081f50dbf759a71dce1377fe0fbf`: revoke TRUNCATE/REFERENCES/TRIGGER from existing public tables and remove those privileges from future tables created by postgres. Removed the unsupported SET ROLE operation.
- Updated `phase2_table_privileges.test.sql` in commit `30828d4b5b69b2623c1991a6a8aeeb475dfe68c7` to assert the postgres default ACL is hardened and explicitly report the still-unmodified supabase_admin default ACL as a known follow-up risk. It also checks RLS, current-table privilege removal, anonymous download telemetry INSERT, and authenticated RLS-governed DML preservation.
- This candidate remains unverified and has not been applied to production. A fresh clean local replay + all pgTAP suites is required. Even if it passes, the supabase_admin future-table default ACL limitation remains open and must not be described as fully resolved.


## Phase 2 — candidate privilege migration verified; write matrix extended (2026-11-30)

- Clean isolated run [46381823027](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46381823027) completed successfully: candidate privilege migration replay passed, all three pgTAP files passed, local migration ledger passed, and services shut down. The test suite at that commit contained 48 assertions (6 baseline + 33 behavioral + 9 table-privilege checks).
- Candidate migration remains repository-only. It removes TRUNCATE/REFERENCES/TRIGGER from existing public tables and future postgres-owned public tables. The supabase_admin future-table default ACL remains unchanged and is explicitly tested/documented as an unresolved limitation. No production migration was applied.
- Expanded `phase2_rls_behavior.test.sql` in commit `3c8fc0a5e5bad97cedcbfeff7ed5cdaad681bb36` from 33 to 37 assertions. New checks cover student UPDATE denial, active-admin UPDATE allowance, active-admin hard-delete denial by `prevent_hard_delete()`, and super-admin hard-delete bypass. These are not yet verified; dispatch a fresh clean replay + pgTAP run.
- Live inspection confirms `prevent_hard_delete()` permits database/service roles and active super-admin only; regular admin hard delete raises SQLSTATE 42501 and must continue to use archive semantics.
- Next: verify the expanded role/write matrix, then build a before/after policy-equivalence harness in a disposable database before authoring any RLS consolidation migration. No production policy/grant changes without that evidence and explicit approval.


## Phase 2 — UPDATE denial assertion corrected after pgTAP run (2026-11-30)

- Expanded clean replay run [46382161606](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46382161606) completed with a pgTAP failure in behavioral assertion 34. Migration replay and database reset succeeded; baseline (6) and table-privilege (9) suites passed. The behavioral suite had 36/37 passing assertions.
- The failed test expected a student UPDATE to raise SQLSTATE 42501. Under the current table grants plus RLS UPDATE policy, PostgreSQL silently affects zero rows when the student's target row is not visible/updatable; it does not raise an exception. This is expected RLS behavior, not evidence that the student update succeeded.
- Corrected the assertion to execute the UPDATE in a CTE and assert that the number of returned/updated rows is zero. The active-admin UPDATE allowance and regular-admin/super-admin hard-delete trigger tests remain unchanged.
- Correction committed as `f6f8ac18ad316a8d3e16e3b8ea10aaa655a709f9`. A fresh clean migration replay + all pgTAP suites is required before accepting the expanded 52-assertion suite. No production changes occurred.


- Follow-up run [46382739342](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46382739342) exposed a second test-harness issue: pgTAP's `is()` wrapper cannot contain a data-modifying CTE in its scalar subquery (PostgreSQL error: WITH clause containing a data-modifying statement must be at the top level). The test did not report an RLS assertion failure; it aborted while parsing/executing the wrapper.
- Corrected the student UPDATE check again: execute the UPDATE as a top-level statement under the student JWT, then assert the protected event title remains unchanged. This directly verifies the effective security outcome without depending on affected-row diagnostics or a data-modifying CTE inside a pgTAP function argument.
- Current test correction commit: `a94689e590584f5950e0901fea00bd96e7f3466f`. The 37-assertion behavioral suite remains unverified until the next clean replay + pgTAP run. No production changes occurred.


## Phase 2 — expanded RLS and table-privilege regression suite passed (2026-11-30)

- Clean isolated replay + pgTAP run [46383510944](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46383510944) completed successfully on commit `721c5964f89fee58c113cd812ef0fe23ecd619f8`.
- All 16 migrations replayed from a fresh local database. All three pgTAP suites passed: **52 assertions, 0 failures** (6 baseline + 37 behavioral + 9 table-privilege assertions). The migration ledger verification and local service shutdown also passed.
- The student UPDATE regression check now executes as a top-level statement and verifies the protected event title remains unchanged under the student's JWT. Active-admin UPDATE allowance, regular-admin hard-delete denial, and super-admin hard-delete bypass checks also passed.
- The candidate privilege migration is still repository-only and has not been applied to production. The known `supabase_admin` future-table default ACL limitation remains open.
- Next task: build a disposable-database before/after RLS policy-equivalence harness. Capture the effective visible row-ID sets for anon, student, active admin, active super-admin and inactive admin across all affected tables before and after any proposed consolidation; include joined event/meeting document cases and write/trigger behavior. Do not create or apply the production RLS consolidation migration until equivalence assertions pass. No production database changes were made by this run.


## Phase 2 — disposable RLS policy-equivalence harness added (2026-11-30)

- Read-only production catalog review reconfirmed the exact 15 broad admin ALL policy names/role predicates and the 2 overlapping courses/sessions SELECT pairs. No production policies were changed.
- Added `supabase/tests/phase2_rls_equivalence.test.sql` in commit `5939b82b93ede255ff5b5e2a6414a893bab62a59`. It creates disposable auth/profile and archive fixtures, captures visible row-ID arrays for all 17 policy-review tables under anon, student, active admin, active super-admin and inactive admin, applies a candidate policy rewrite inside the test transaction, and compares all 85 before/after actor-table visibility sets.
- The candidate rewrite is test-only and rolls back: it combines the public/admin SELECT predicates, splits the 15 broad ALL policies into explicit authenticated INSERT/UPDATE/DELETE policies, restores admin SELECT on four admin-only tables, and consolidates the courses/sessions SELECT pairs. Additional assertions check policy structure and the event write/hard-delete boundaries.
- This harness is not yet verified. Run the clean local migration replay and all pgTAP suites next. Do not create/apply a production RLS consolidation migration until the equivalence harness passes and its policy SQL is reviewed. No production database changes were made.


## Phase 2 — RLS equivalence suite passed; candidate migration staged for exact replay (2026-11-30)

- Run [46384161844](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46384161844) succeeded on commit `4a2c9ccf39b23c9a4f5ce5116d9454b9646153de`. Clean local migration replay passed; all 4 pgTAP files passed with **147 assertions, 0 failures**. This includes 85 actor/table visibility comparisons (17 tables × 5 actors) before/after the proposed consolidation.
- Read-only production policy catalog was rechecked immediately before drafting. It still shows the 15 broad admin ALL policies, 11 overlapping public/admin SELECT policies and 2 courses/sessions SELECT overlaps. No production policy was modified.
- Added draft migration `supabase/candidate-migrations/20261130110000_phase2_rls_policy_consolidation.sql` (commit `b6fc5e1ef483e438f105940b2eb6754c44c11106`). It is deliberately outside `supabase/migrations` and cannot be applied by normal migration push. It replaces the 15 broad ALL policies with 45 explicit authenticated admin DML policies, retains admin SELECT on the four admin-only tables, folds admin access into the 11 public SELECT policies, and consolidates courses/sessions SELECT.
- Added a 26-assertion post-migration candidate test at `supabase/candidate-tests/phase2_rls_candidate_post_migration.test.sql` (commit `dc046ac16ed24bacd4c1966bde1cc32b23f27d1b`). It verifies policy structure, anon/student/active-admin/inactive-admin/super-admin visibility on events/documents/announcements, admin write access and hard-delete protections.
- Updated `.github/workflows/verify-nams-local-migrations.yml` (commit `b606f74be6d0f02bd649b151dadfc175e4502933`) to run the existing baseline replay/suites first, then copy the candidate SQL into the migration directory **only on the ephemeral GitHub runner**, reset a second local database, and run the candidate-only post-migration suite. This proves the exact draft migration file against a clean database without changing the production project or the repository's official migration ledger.
- The new two-stage workflow run is required before the candidate is considered verified. Do not move the draft into `supabase/migrations` or apply it to production until that run passes and the user approves production rollout. The separate candidate table-privilege migration remains unapproved and unapplied as well.


- First two-stage candidate run [46385780839](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46385780839): baseline replay and 147-test suite passed; the candidate migration itself replayed successfully on a second clean local database. The post-migration suite executed 25 assertions and all 25 passed, but pgTAP correctly marked the job failed because its declared plan was 26. Corrected the plan to 25 (test-only change) in commit `7438bf7d6347cb9acf81a1b1d9334827a7b783b0`. Rerun is required to verify the corrected candidate suite and migration ledger. No production changes occurred.


## Phase 2 — candidate replay rerun diagnosis and verification trigger update (2026-12-02)

- Rerun of [46385780839](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/46385780839), job `141736645507`, completed with failure. The log confirms the baseline stage passed (4 pgTAP files, 147 assertions, 0 failures), the candidate migration applied successfully on the second clean local database, and the candidate test executed 25 assertions with 0 assertion failures. pgTAP marked the job failed because that run checked out commit `f21f3c9c271f99be8fcb5786bfbfccaa8588a424`, whose test still declared `plan(26)`. The correction to `plan(25)` was committed later (`7438bf7d6347cb9acf81a1b1d9334827a7b783b0`); rerunning an existing Actions job reuses its original commit and therefore cannot pick up that correction.
- Current `main` version of `supabase/candidate-tests/phase2_rls_candidate_post_migration.test.sql` contains `plan(25)`. The candidate SQL remains under `supabase/candidate-migrations/` and is not part of official migrations.
- Updated `.github/workflows/verify-nams-local-migrations.yml` in commit `e6ad57a1b5a9d3cfd89878e251b2b30e0d0ed1ab` to support automatic isolated verification on pushes touching `supabase/**` or the workflow file, while retaining the explicit confirmation gate for manual `workflow_dispatch` runs. The GitHub connector did not expose a workflow-dispatch action, and the update-file commit did not produce a visible new Actions run in the queried commit-run listing; do not claim the corrected run has started or passed.
- Next verification action: open GitHub Actions for the repository, select **Verify NAMS migrations in isolated local Supabase**, choose **Run workflow** on `main`, and enter exact confirmation `RUN_LOCAL_MIGRATION_REPLAY`. This new dispatch checks out current `main` and therefore includes `plan(25)`. Confirm all stages, especially candidate test and candidate migration ledger, pass before marking candidate verification complete.
- Candidate SQL was re-read after the failed rerun. No production RLS policy or table privilege was changed. Do not apply the candidate RLS migration, candidate table-privilege migration, or leaked-password setting change to production without separate explicit approval.

## Phase 2 — candidate RLS migration verification passed (2026-12-03)

- User manually dispatched workflow run [#19 / 47211951432](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47211951432) from commit `0982211952b237e5d1c2d2ca0b4155c3c90466e9`.
- Full workflow completed successfully. All 14 operational steps passed, including clean baseline replay, candidate replay, both test stages, both migration-ledger checks, and local service shutdown.
- Baseline regression stage: 4 pgTAP files, 147 assertions, 0 failures.
- Candidate stage: exact candidate RLS migration applied to a second clean disposable local database; candidate post-migration suite passed 25/25 assertions, 0 failures.
- Candidate local migration ledger check passed after replay. Candidate SQL remains in `supabase/candidate-migrations/`; the workflow copied it into `supabase/migrations/` only inside its ephemeral GitHub runner. The official repository migration directory and production database were not changed by that copy or replay.
- This closes the isolated local verification gate for the proposed RLS policy consolidation. It does not authorize or perform production rollout. Before any production change, perform a fresh production catalog/dry-run review and obtain the user's explicit approval. The separate table-privilege candidate still has the documented `supabase_admin` default-ACL limitation and is not approved for production.
- The screenshot's Node.js 20 deprecation notice is a non-blocking GitHub Actions runtime warning; workflow conclusion and every job step were successful.
- TinyFish is not required for this automated database verification. Continue Phase 2 through GitHub, Supabase and Actions; reserve manual browser verification for work requiring visual interaction.

## Phase 2 — post-verification production baseline and next work (2026-12-03)

- After successful isolated run #19, performed a fresh read-only production check through the connected Supabase project `amswykapebeevhstmvii`.
- Remote migration ledger contains 16 applied versions through `20261129211808`. Repository `supabase/migrations/` currently contains 17 SQL files; `20261130100000_phase2_restrict_public_table_privileges.sql` is present locally but absent from the remote ledger. It is therefore still a pending candidate and must not be pushed to production without resolving the documented `supabase_admin` default-ACL limitation and receiving explicit approval.
- Current Supabase issue scan: leaked-password protection remains disabled (1 security warning); multiple permissive policy lint remains at 57 affected findings. The RLS candidate consolidation is intended to address the reviewed overlap set, but these issue counts are not evidence that the candidate is deployed. The remaining 78 unused-index INFO findings are unchanged from prior review and should not be bulk-dropped.
- Re-read live `site_settings` policy: the only policy is public SELECT restricted to `site_identity`, `footer_credits`, `contact`, `about_nams`, `national_body`, and `quick_access`. No INSERT/UPDATE policy exists. Re-read `src/pages/admin/AdminSettings.jsx`: it currently attempts direct upserts for ten settings keys, including keys outside that public allowlist, so the save path cannot work under the live policy and must not be fixed by broadening public table writes.
- Confirmed active production Edge Functions are `get-public-media-url` v5, `admin-account-management` v3 (JWT verification enabled), and `get-public-file-url` v4. The existing `admin-account-management` function validates the bearer token via `auth.getUser`, then checks the caller's active `profiles.role` using the service client. This is a useful existing authorization pattern for a dedicated, narrowly allowlisted site-settings endpoint; it is not itself a settings endpoint.
- Next Phase 2 implementation: design a dedicated admin-authenticated settings Edge Function with a strict server-side key allowlist, active admin/super-admin checks, input validation, audit logging, and no client-supplied service credentials. Align AdminSettings UI with the server contract only as part of a coordinated release so the frontend is not switched to an endpoint before that function is deployed. Test unauthorized, inactive-admin, allowed-admin, disallowed-key, malformed-payload and audit-failure cases in an isolated environment first.
- No production database, Auth configuration, Edge Function or Storage changes were made during this read-only check. Leaked-password protection, RLS policy consolidation and table-privilege hardening remain separate gated changes.

## Phase 2 — secured Admin Settings endpoint implemented (2026-12-03)

- Read-only schema inspection confirmed `site_settings` columns (`key`, `value`, `updated_by`, `updated_at`), `activity_logs` append-only insert shape, and existing settings rows are JSON objects.
- Added `supabase/functions/admin-site-settings/index.ts`. It requires JWT verification at the gateway and independently validates the bearer token with `auth.getUser`; checks the caller's active profile role (`admin` or `super_admin`); exposes only `get` and `save`; allowlists the ten keys already used by AdminSettings; validates object payloads and request/value size; restricts browser origins to the production GitHub Pages origin and local Vite origins; uses service-role credentials only server-side; records updates in `activity_logs`; and reports explicitly if the audit insert fails after the settings upsert.
- Deployed production Edge Function `admin-site-settings` version 1 with `verify_jwt=true`; deployment returned ACTIVE. The service-role secret is not in source or client code.
- Updated `src/pages/admin/AdminSettings.jsx` to load/save through `supabase.functions.invoke('admin-site-settings')`; removed direct table upserts and client-side profile/audit write. UI surfaces errors and the audit warning.
- GitHub Pages workflow run [47213835837](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47213835837): frontend `npm run build` and artifact upload passed; check final deploy job conclusion before describing the UI as live.
- Isolated database replay workflow [47213792633](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47213792633) was automatically triggered by the Supabase function source commit; local Supabase services were still starting at time of this note. This change contains no SQL migrations. Prior full candidate RLS replay #19 remains the passing database verification baseline.
- Not yet functionally tested with a real active admin browser session. Required acceptance: admin can load all ten settings, save one harmless reversible setting, confirm it appears on public site where relevant, confirm activity log row; anonymous/student/inactive admin calls receive 401/403; disallowed key and malformed JSON receive 400; disallowed origin receives 403. Do not claim complete end-to-end production acceptance until performed.
- No production RLS policies, table grants, settings data or Auth configuration were changed as part of this endpoint deployment. The function is deployed and unused by the frontend until the Pages release completes.

## Phase 2 — Admin Settings release build and database regression verification (2026-12-03)

- Improved `src/pages/admin/AdminSettings.jsx` after initial deployment: asynchronous load/save now use guarded `try/catch/finally`, prevent indefinite loading/saving indicators on network errors, and preserve explicit audit-warning feedback. Commit `3b9486533f66b4fac401855a9cb66e803ffdb416`.
- Isolated replay [47213792633](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47213792633) completed SUCCESS on commit `7af32c68116790fcf5961116c7cd794d4d7c3800`: baseline stage replayed all 17 repo migrations and passed 4 pgTAP files / 147 assertions; candidate stage replayed all baseline migrations plus the candidate RLS migration and passed 25/25 candidate assertions; candidate migration ledger check and local service shutdown completed successfully.
- Earlier duplicate isolated replay [47213775857](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47213775857) also completed SUCCESS with 147 baseline and 25 candidate assertions. The more recent run is the authoritative check for the function-source commit.
- Frontend build and Pages deploy [47213835837](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47213835837) completed SUCCESS for the first Admin Settings integration commit. A newer deployment for the guarded error-handling refinement, [47214115045](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47214115045), was queued/in progress at the time of this note; check its final result before declaring the latest UI revision deployed.
- These are CI/local disposable database results. They do not test a real administrator session against the live Edge Function or confirm an actual settings save. Manual authenticated acceptance remains a release gate.

## Phase 2 — isolate unapproved table-privilege migration from production migration path (2026-12-03)

- Safety correction: `20261130100000_phase2_restrict_public_table_privileges.sql` had been left in `supabase/migrations/` despite not being applied remotely and despite its unresolved `supabase_admin` default-ACL limitation. That meant a future ordinary `supabase db push` could attempt to apply it.
- Moved the migration into `supabase/candidate-migrations/` and moved its 9-assertion test into `supabase/candidate-tests/`. The official `supabase/migrations/` directory now contains only the 16 migrations already recorded in production.
- Updated the isolated replay workflow to copy both candidate security migrations (table-privilege hardening first, RLS consolidation second) into the ephemeral runner only, then run both candidate test files. The baseline stage now verifies the 16 production migrations without either unapproved candidate; the candidate stage verifies the two-migration stack.
- This deliberately prevents an ordinary production migration push from picking up the unapproved table-privilege candidate. It is not a production database change. Re-run the full isolated workflow and confirm baseline and combined candidate suites pass before considering this repository safety change complete.

## Phase 2 — candidate migrations safely isolated and jointly verified (2026-12-03)

- Commit `3c6df22c19566ce7eecc2699c2e7631862ebd932` moved the unapproved table-privilege migration out of `supabase/migrations/` into `supabase/candidate-migrations/` and moved its 9-assertion test into `supabase/candidate-tests/`. The official migration folder now contains exactly 16 files, matching the 16 production migration-ledger entries through `20261129211808`.
- The isolated workflow now replays the 16 production migrations as the baseline, then copies both candidate migrations into the disposable runner in order (table-privilege candidate first, RLS consolidation second) and runs both candidate test files. Neither candidate is in the official production migration path.
- Run [47214316433](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47214316433) completed SUCCESS: baseline 3 pgTAP files / 138 assertions / 0 failures; combined candidate stack 2 pgTAP files / 34 assertions / 0 failures; both local migration-ledger checks and cleanup passed. The 34 candidate assertions comprise 25 RLS post-migration checks plus 9 table-privilege checks.
- This is an important safety milestone: normal migration push no longer sees either unapproved candidate. It does not resolve the `supabase_admin` default-ACL limitation, and the table-privilege migration remains unapproved for production.

## Phase 2 — preserve site identity super-admin boundary (2026-12-03)

- Re-read migration `20261010140744_protect_site_identity_from_content_admins.sql`: it explicitly removed client-facing admin write policy on `site_settings` to protect site identity from content admins.
- Tightened `admin-site-settings` Edge Function: `get` returns the authenticated role; `save` rejects `site_identity` changes unless caller role is `super_admin`. Deployed production function version 2 with `verify_jwt=true` and active status.
- Updated AdminSettings UI to disable the `site_identity` editor and omit that key from regular-admin save payloads; super-admin retains the editor. This preserves the original least-privilege intent rather than letting the service-role function bypass it.
- The latest UI commit is `c460ba04c5502e1283149623736b1f046c09ed92`; verify its Pages workflow success before treating this UI refinement as live. The backend restriction is already deployed.
- Remaining live acceptance: exercise the settings page with both an active admin and super-admin; verify normal admin can save other settings but cannot change site identity, and super-admin can change site identity. Confirm audit rows are written. Do not claim these real-session tests are complete until performed.

## Phase 2 — Admin Settings route released; current production baseline (2026-12-03)

- Connected `src/pages/AdminPage.jsx` to render `AdminSettings` for `/admin/settings`; added the Site settings module to `src/pages/admin/AdminDashboard.jsx`; removed the obsolete `siteHref` import. Latest frontend commit `3ac5be6ce735abfca7ae92eb580539d43e3ae570`.
- Latest GitHub Pages workflow [47214846208](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47214846208) completed SUCCESS: build and Pages deploy both passed. The settings route and dashboard link are now in the deployed build.
- Production Supabase project status is `ACTIVE_HEALTHY` (Postgres 17.6.1.166). A fresh exact comparison shows 16 local official migration files and 16 remote applied migration versions, with no missing or pending versions.
- Fresh Supabase issue scan at critical severity returned 0 critical findings. Warning-level items remain: leaked-password protection disabled and multiple-permissive-policy performance warnings (57 affected findings from the earlier warning scan); 78 unused-index INFO findings remain from prior review. Do not claim the project has zero advisories.
- Supabase organization plan is `free`. Supabase's current password-security documentation says leaked-password protection is available on Pro and above, so this warning cannot be cleared on the current Free plan without a plan change. Reference: https://supabase.com/docs/guides/auth/password-security.
- Candidate migration stack is fully isolated from `supabase/migrations/`; official migration list matches production exactly. Candidate baseline and post-candidate suites passed on [47214316433](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47214316433): 138 baseline assertions and 34 combined candidate assertions, zero failures.
- `admin-site-settings` is deployed ACTIVE at version 2 with JWT verification. Its server-side authorization enforces active admin/super-admin; only super_admin may save `site_identity`; allowed keys are explicit; service-role access is server-side; activity log failure is surfaced as a warning.
- Still required before calling the whole project production-ready: real browser acceptance with an active admin and super-admin for settings load/save and role boundary; verify activity log; test core admin CRUD, uploads, signed downloads and failure paths; decide whether to approve the already-tested candidate RLS consolidation for production; keep table-privilege candidate unapplied until its `supabase_admin` default ACL limitation is resolved; and decide whether the Free-plan leaked-password warning is an accepted limitation or whether the organization will upgrade.
- No candidate SQL migration was applied to production. The only production backend change in this batch was deploying the authenticated settings Edge Function; frontend was deployed via GitHub Pages.

## Admin Settings — permanent identity separated from operational configuration (2026-12-03)

- User clarified that NAMS name/site identity and builder attribution must not be changeable in the admin dashboard; only settings likely to change over time should be editable.
- Updated `src/pages/admin/AdminSettings.jsx`: removed `site_identity` and `footer_credits` from editable fields; added a visible locked identity/ownership/builder-credits notice; grouped the remaining eight operational settings under Changeable settings; displays signed-in role.
- Updated `supabase/functions/admin-site-settings/index.ts`: removed `site_identity` and `footer_credits` from the server-side allowlist. Save requests for either key now fail the allowlist check even if a caller manually crafts an API request. This is enforced server-side, not merely hidden in the UI.
- Deployed Edge Function version 3 as ACTIVE with JWT verification enabled. UI commit: `b77828afcd3f216f0a852d245e7a7acee566894a`; function source commit: `ddb15fb9d39b628f25195ed843fcf80165f281f2`.
- Remaining release check: confirm latest GitHub Pages build/deploy passes and then test an actual admin save on one reversible operational setting; verify attempts to save `site_identity` and `footer_credits` are rejected by the function.

## Readiness checkpoint — latest isolated security verification and Pages deployment (2026-12-03, 22:30 UTC)

- Latest isolated workflow [47217097965](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47217097965) completed SUCCESS. Baseline: 3 pgTAP files, 138 assertions, zero failures; replayed all 16 production migrations from a clean local database and verified its migration ledger. Candidate stage: copied both candidate migrations into the ephemeral runner only, replayed all 16 baseline migrations plus the two candidates, then passed 2 candidate pgTAP files / 34 assertions / zero failures and candidate ledger verification. Cleanup passed.
- Latest GitHub Pages workflow [47217132561](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47217132561) completed SUCCESS; both frontend build and deployment jobs passed. This is the latest frontend commit `01b08aa4e216e8ef1145776881eba5994d67920d` and includes the permanent identity lock / operational settings-only UI.
- The latest settings Edge Function version 3 was deployed ACTIVE with JWT verification; its allowlist excludes `site_identity` and `footer_credits`. These are no longer writable through this endpoint by any dashboard role. Permanent identity changes require a code-controlled release.
- Important correction to older notes in this handoff: after candidate isolation, the official `supabase/migrations/` directory contains 16 production migrations, not 17. The table-privilege migration is under `supabase/candidate-migrations/`, not the official migration directory. The remote production ledger also has 16 matching applied versions. The two candidate migrations are only replayed in disposable local CI, never production.
- Important distinction: 172 successful pgTAP assertions in the latest workflow are split across the baseline (138) and candidate stack (34); these are automated disposable-database checks, not live admin browser tests.
- Current launch readiness remains CONDITIONAL, not a full production-ready sign-off. Completed: live public-route smoke tests; clean baseline migration replay; candidate security stack replay; Pages build/deploy; authenticated settings function deployment and server-side protected-key allowlist. Still open: (1) live authenticated Admin Settings save of one harmless operational value and confirm activity log; (2) verify blocked protected-key requests and unauthorized/inactive-admin access; (3) real admin CRUD tests across key modules; (4) storage upload, public/signed download and failure-path tests; (5) explicit decision on production RLS candidate rollout after fresh remote catalog/dry-run review; (6) decide how to handle the Free-plan leaked-password protection warning; (7) resolve or formally accept remaining policy/performance advisories.
- The table-privilege candidate test passes its defined assertions but does not resolve the known `supabase_admin` default-ACL limitation. It remains excluded from production rollout pending a separate fix and explicit approval. No candidate SQL was applied to production.
- TinyFish credit is not a blocker for CI, migration replay, GitHub Pages deployment or Supabase function deployment. Continue with GitHub/Supabase tools; reserve a connected browser or the user's manual browser session for live visual and authenticated acceptance.

## Homepage motion and admin content-management acceptance — 2026-12-04

### User requirements
- The homepage hero's central N sphere must visibly rotate (not only gently breathe), orbital rings must move, and satellite nodes should have restrained floating motion.
- Motion must remain responsive and respect `prefers-reduced-motion`; test actual low-end Android behavior before sign-off.
- Every admin upload point must enforce the file types, size limits, storage bucket and record relationship appropriate to that content type. Uploaded files must render correctly in their intended public location.
- Admin dashboard and forms must be understandable to non-technical staff, with clear labels, safe defaults, preview/validation, helpful errors, and explicit confirmation for sensitive actions.

### Initial implementation
- Updated `src/styles.css` to add continuous rotation to both hero orbital rings, continuous rotation to the central N sphere, and gentle floating motion to the three satellite nodes. The existing global `prefers-reduced-motion: reduce` rule disables these animations for users who request reduced motion.
- Commit: `d0557eec6a108a656ec1f5feb8a9b454bb78c8be`.
- This is a code change only; it is not yet accepted as visually verified. The next GitHub Pages build and live mobile check must pass before calling the animation fixed.

### First-pass upload inventory
- Admin upload surfaces identified so far:
  - `src/pages/admin/AdminDocuments.jsx` — private `archive-documents` bucket; explicit MIME allowlist; 50 MB maximum.
  - `src/pages/admin/AdminModulePage.jsx` — generic upload fields for media, executive photos and website files. It currently uses per-bucket rules for `event-media`, `executive-photos` and `website-files`, plus a media-type-specific destination mapping.
- Initial risk requiring a focused audit: the generic module has separate client-side `accept` attributes, byte-size rules and bucket rules. These must be reconciled exactly, including gallery-vs-event-media image/video routing, public rendering, replacement cleanup and existing-file handling. Do not assume the HTML `accept` attribute is sufficient validation.
- Other admin modules inspected so far: dashboard, settings and handover; no file input found in handover/dashboard/settings.
- No admin upload acceptance tests have yet been run end-to-end. Do not mark uploads complete.

### Admin usability review — initial observations
- `AdminDashboard.jsx` groups modules by archive structure, archive, institution and continuity/security and provides module search. This is a useful base, but must be reviewed for plain-language labels, onboarding/help text, mobile navigation and task-based grouping.
- `AdminSettings.jsx` still exposes operational settings as raw JSON textareas. This is functional for technical users but does not meet the user's non-technical usability requirement; replace with guided forms for each approved setting key, retaining server-side allowlist enforcement and the locked permanent identity boundary.
- Generic `AdminModulePage.jsx` uses schema-driven forms and upload controls. Review every configured field label, required state, file type/size display, preview, validation, publish/archive actions and confirmation behavior. Do not make broad UI changes until the complete module schema and backend constraints are inventoried.

### Verification status
- No production database changes were made as part of this task.
- Hero motion CSS committed; awaiting CI build/deploy and live visual check.
- Upload behavior and dashboard usability are IN PROGRESS, not complete.
- Continue updating this handoff after each implementation batch and record exact workflow IDs and test evidence.

### Upload validation reconciliation — 2026-12-04
- Read the live `storage.buckets` configuration directly from production (read-only):
  - `archive-documents`: private, 50 MB; PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, TXT.
  - `event-media`: private, 100 MB; JPEG/PNG/WebP and MP4/WebM.
  - `gallery`: private, 10 MB; JPEG/PNG/WebP only.
  - `executive-photos`: private, 5 MB; JPEG/PNG/WebP only.
  - `website-files`: private, 50 MB; PDF/JPEG/PNG/WebP/TXT.
- Found a concrete mismatch in generic media upload validation: non-video media is routed to `gallery` (10 MB image-only) but the client validator had been validating against the broader `event-media` limits (100 MB, including video). This could let an oversized image pass client validation only to be rejected by Storage.
- Updated `src/pages/admin/AdminModulePage.jsx` with an explicit `gallery` rule (10 MB, image MIME types only), and narrowed the generic event-media rule correction while retaining image support for event cover images. Media upload routing remains: video → `event-media`; image/flyer/other image → `gallery`.
- Commits: `3d3ba80a68fdd9fa2fad052829ccb25249b938ed`, followed by `de579ae783a1ede26713ebafb621ff555e790e07` to preserve event cover-image uploads.
- Latest Pages workflow for the corrected upload code: [47226530069](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47226530069), queued at the time of this note. Build/deploy must pass before accepting.
- Still open: upload UI accept attributes/help text must be reconciled to the same exact bucket/field limits; test each upload point with valid and invalid files; test upload→record save→public rendering→replacement/archive cleanup; review announcements/alumni image-path fields that are currently plain text rather than actual file inputs and decide whether those fields are intended upload locations.

### Per-field upload UX/validation refinement — 2026-12-04
- Further inspected `AdminModulePage.jsx` and found a second mismatch: the generic uploader validated against the bucket maximum only, even when a particular field intentionally advertises a lower limit (for example, event cover images are configured for 10 MB while the `event-media` bucket permits 100 MB).
- Updated upload validation to enforce the lower of the actual bucket limit and the field-specific limit.
- Updated upload help text to show the correct accepted file types and maximum size, including the 10 MB image-only rule for media images/flyers (stored in `gallery`) and video-only formats for video media (stored in `event-media`).
- Commits: `5a94e1cc017a9908845e166251b1b1ae3efbcc50` and `192b56b50e01003a3c19a0fd27753cc00bf715dd`.
- Production storage upload policies currently allow active admins and super admins to upload/manage the seven configured archive buckets. This is a broad bucket-level policy, so client-side field restrictions are not a complete security boundary. Consider server-side signed upload grants or tighter bucket/object path policy design in a separate security change; do not claim bucket-level isolation by content type.
- Announcement cover and alumni photo fields are still plain text paths. They are not yet converted into upload pickers because the existing public signed-media Edge Function currently supports only `media`, `executive`, and `event` records. Extending these requires a coordinated signed-URL authorization and public-rendering implementation, not merely swapping the input control.
- Latest full frontend deployment before the field-level refinement: [47226563697](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47226563697) succeeded for commit `310fb29c8b4f229d99e986fb9709db7e50940af8`.
- Latest workflow after field-level validation commit: [47226925956](https://github.com/DarealNovaking/NAMS-FUTA/actions/runs/47226925956) was in progress when this handoff note was prepared; verify final conclusion before acceptance.
- Do not call the complete upload system finished until all intended upload fields, signed public rendering, replacements, invalid file rejection, archive/restore and mobile workflows are tested end-to-end.


## 2026-12-04 — Upload workflow and motion accessibility follow-up

- Confirmed GitHub Pages workflow run 47226982725 completed successfully: build and deploy jobs both passed. This verifies publication of the upload size/help changes present in that commit; it does not constitute live upload end-to-end acceptance.
- Fixed a real upload-size enforcement defect: upload field tuples store the field cap in position six, but the save loop previously read position seven. The save loop now reads the correct tuple position, so field-specific caps (for example, event cover images) are actually enforced in addition to bucket caps.
- Added announcement cover-image and alumni profile-photo upload controls using the private gallery bucket (10 MB; JPEG/PNG/WebP). Added signed-media authorization checks that require the matching path and a public, non-archived record; announcements must also be published and within their publish/expiry window.
- Added public archive cards to request signed URLs for announcement and alumni images rather than exposing private object paths.
- Added an explicit final reduced-motion override for the hero's newly introduced orbit/core/node animations. The earlier generic reduced-motion rule had lower selector specificity than the new animation selectors, so this explicit override is required.
- Files changed in this batch: src/styles.css, src/pages/admin/AdminModulePage.jsx, supabase/functions/get-public-media-url/index.ts, src/pages/ArchivePage.jsx.
- Verification still required after deployment: GitHub Actions build/deploy, signed URL behavior for announcement/alumni records, upload → database save → public rendering, replacement cleanup, and live mobile visual inspection. Do not treat the source edits as production acceptance until these pass.


## 2026-12-04 — Guided admin settings and deployment verification

- Replaced the Settings page's raw JSON textareas with guided fields for contact information, About NAMS, national body details, homepage quick links, digital library/download categories, archive labels and search fields. Quick links now use separate label and path inputs; list fields accept one item per line.
- Permanent site identity remains explicitly locked and is not part of the editable settings allowlist.
- Added responsive styling for the guided settings editor in src/admin.css; confirmed src/main.jsx imports this stylesheet.
- The updated announcement/alumni signed-media function was deployed directly to Supabase as get-public-media-url version 6, ACTIVE, verify_jwt=false (the function performs record/path authorization itself). No database schema or RLS policy was changed in this batch.
- GitHub Pages workflow run 47228559356 for commit 2ae291921f463a0a9c7ca825c3fc54e463d3bb0d completed successfully: build SUCCESS; deploy SUCCESS. This includes the guided Settings UI and its responsive styling.
- Earlier run 47228325030 for commit 2f0bbb64a505dca461a55a57e4e185ec53262b26 also completed successfully: build SUCCESS; deploy SUCCESS, including the upload-flow changes and reduced-motion override.
- Remaining acceptance work: manually verify hero motion and reduced-motion behavior on real mobile devices; test each uploader end-to-end (including upload/save/public render/replacement/archive); verify announcement/alumni signed URLs against real public records; test the Settings form save/read cycle with an active administrator; and complete a final admin dashboard usability pass. These are not yet marked PASS because no authenticated browser session or live visual test has been completed in this batch.


## 2026-12-10 — Rigorous archive architecture and admin audit

- Completed read-only inspection of repository head, public archive routes, SearchPage, AdminDashboard, AdminModulePage, AdminDocuments, relevant schema migrations, live Supabase schema, Storage buckets/policies, Edge Function sources and Supabase advisors.
- Full findings and proposed architecture are recorded in `docs/ARCHIVE-AUDIT-2026-12-10.md`.
- Live baseline: 23 public tables; 17 archive categories; 0 document, project, event, media, meeting, alumni, administration, executive or website-file records; 1 announcement; `storage.objects` count = 0. Seven private buckets exist with per-bucket MIME and size restrictions. Thus no real upload corpus exists yet for end-to-end acceptance.
- Confirmed major content gaps: no general write-up/article content type; documents manager does not accept image files and only supports one file path per record; media is single-file rather than album/collection based; videos are rendered with an image element; event cover uploads are not rendered on public event cards/details; website-files has no public delivery/listing workflow; `/library` and `/downloads` currently query the same unfiltered public document set; search omits news, media, alumni and general write-ups; generic admin UI is table/module-oriented rather than task-oriented.
- Confirmed dashboard count bug: Members tile counts `members`, while actual live table is `membership_records` (AdminModulePage maps the module to the correct table, but dashboard count lookup does not).
- Confirmed live bucket policy grants active admins/super-admins broad object operations across all seven buckets; client-side validation alone cannot enforce field/record-level object boundaries. Do not change production policies without a tested migration and approval.
- Supabase advisors: one security warning for disabled leaked-password protection; performance advisor reports 76 unused-index INFO and 57 multiple-permissive-policy WARN findings; health advisor returned no lints. Do not blindly drop indexes or rewrite policies.
- Supabase Storage guidance: standard upload is best suited to <=6 MB; the current document uploader permits 50 MB with standard `.upload()`. Plan resumable uploads for larger files.
- Retrieved deployed `get-public-file-url` Edge Function source (ACTIVE v4) and restored its `index.ts` and `deno.json` to `supabase/functions/get-public-file-url/`, because it was active in production but absent from the Git repository. Existing production function was not redeployed or modified in this audit.
- Created audit report `docs/ARCHIVE-AUDIT-2026-12-10.md` with verified findings, content model recommendations, upload matrix, metadata/preservation model, staged remediation plan, and source links.
- No production database, RLS, Storage policies, existing records or bucket settings were modified. No real upload or authenticated browser acceptance was performed; no uploaded objects currently exist to test.
- Recommended next work: Phase A defect fixes (video renderer, event cover display, member count, library/download filters, category visibility, source-controlled Edge Functions, resumable uploads) followed by Phase B general editorial/write-up content and reusable multi-asset collections, then task-oriented admin IA, then preservation/fixity and full end-to-end tests.


## 2026-12-10 — Phase A archive defect repairs (batch 1)

- Fixed the Admin Dashboard Members count source: the Members module still links to its existing admin route, but its displayed count now reads from the actual `membership_records` table rather than the nonexistent `members` table.
- Fixed public media rendering so records marked `media_type = video` render in a native HTML video player with controls, inline playback and metadata preload; image records continue to render as images.
- Fixed event detail pages to request and display their already-supported signed cover image from the private `event-media` bucket using the existing `get-public-media-url` authorization path.
- No production database, Storage bucket, RLS policy or Edge Function was changed. No uploaded objects currently exist, so real media playback and signed cover delivery remain unverified until content is uploaded.
- Verification: source changes committed; GitHub Pages build/deploy result must be checked before treating this batch as deployed. Mobile playback, signed URL authorization and actual event-cover display remain manual acceptance items.

- Follow-up category picker fix: child categories marked `is_public = false` are now excluded from the document uploader, matching the visibility rule already applied to top-level categories. This prevents staff from assigning public-facing documents to hidden taxonomy entries by mistake. No database records or category visibility flags were changed.


## 2026-12-11 — Phase A archive repair batch 2

### Deployment / prior batch
- GitHub Actions workflow `48622505514` completed successfully for commit `7addc855bf9c9677dc0d75e0e61207e4c8aa9d8c`. This confirms the preceding dashboard/media/category-visibility batch built and deployed through GitHub Pages.

### Changes in this batch
- Digital Library and Downloads no longer query the same unrestricted published-document set. Both use the live `archive_categories` taxonomy: Downloads shows documents classified under the public Downloads root and its descendants; Digital Library shows the remaining published/public documents, including uncategorised records.
- Public search now includes News & Announcements, Media and Alumni as searchable categories in addition to documents, projects, events, meetings and leadership.
- Search filters apply the public/published constraints for announcements and the public visibility constraint for media and alumni.
- Project search results now have a working detail route; the app router recognises `/projects/:id`.
- Alumni search fields were reconciled against the live schema (`name`, `bio`, `profession`, `organization`, `graduation_year` is not text-searchable via the chosen ilike expression).

### Live data / schema grounding
- Confirmed the live Downloads root category exists and is public; category hierarchy is read dynamically rather than hard-coding a category UUID.
- Confirmed actual alumni columns are `name`, `bio`, `profession`, `organization`, `graduation_year`, `photo_path`, `visibility`.
- Confirmed announcements searchable columns include `title`, `content`, `category`; media includes `title`, `description`, `category`, `media_type`, `event_id`, `visibility`.
- Existing `search_public_documents` RPC searches title, description and file name only; tags, course codes, authors and rights are not yet included. This requires a separately reviewed database-function change and remains outstanding.

### Safety / verification
- No production SQL writes, migrations, RLS changes, Storage policy changes or Edge Function deployments were performed.
- The previous batch workflow is confirmed successful. The current batch is committed and its GitHub Actions build/deploy must be checked before calling it deployed.
- Public search results and archive listings still require live browser acceptance; no real archive files are present in Storage to test file delivery.

### Next
- Improve upload lifecycle: resumable/TUS for larger document uploads, visible progress and retry/error feedback, file preview/metadata and robust media-specific handling.
- Then continue the task-based admin CMS and canonical content/asset architecture proposal. Do not apply schema changes to production without explicit approval.

- Follow-up implementation detail: Digital Library retains uncategorised public documents while excluding the Downloads category subtree; Downloads is restricted to that subtree. The category IDs are looked up from live public taxonomy at runtime, not hard-coded. A missing/failed taxonomy read now surfaces as a listing error rather than silently misclassifying content.
- Project detail routing is now explicitly registered in the SPA router so project cards/search results resolve to the existing project detail page instead of falling back to search.


## 2026-12-11 — Phase 2 upload reliability (document manager)
- Confirmed the latest archive taxonomy/search/project-route deployment: GitHub Actions run 48668463505, commit 0d73d4088e5bbc8a172bc96e1bcd177398654786, conclusion SUCCESS. Earlier per-commit runs were cancelled by newer pushes; the final handoff commit run succeeded.
- Added `src/lib/resumableStorageUpload.js`: browser-side TUS upload helper for Supabase Storage using the direct storage hostname, current authenticated user token, 6 MiB chunks, progress callbacks, retry delays, HEAD offset reconciliation, and a session-scoped resumable upload URL.
- Updated `src/pages/admin/AdminDocuments.jsx`: files larger than 6 MiB use resumable upload; smaller files retain the Supabase standard upload path. Added progress status and clearer size guidance. Existing 50 MB client limit and current bucket/policies remain unchanged.
- Added responsive upload progress styling in `src/admin.css`.
- No production database, RLS, Storage bucket, Storage policy, Edge Function, or site identity settings were changed.
- Verification status: source changes committed; GitHub Actions build/deploy verification pending. No real object exists in Storage, so end-to-end transfer, retry/resume after interruption, and admin browser acceptance are NOT yet verified. TinyFish browser credits remain unavailable.
- Known behavior: resumable URL is kept in sessionStorage for the current browser tab/session; the uploader reconciles server offset after a retry. A new upload path is generated per attempt, avoiding object overwrite.

- Extended the same >6 MiB TUS path to generic admin file fields in `src/pages/admin/AdminModulePage.jsx` (event/gallery media, executive photos and website files), with per-field progress text. Smaller files continue using the standard SDK upload.

- Build verification for resumable upload changes: GitHub Actions run 48669886069, commit 8c902369abcca548e51bf36e87b352e58b632844. Install dependencies and Vite Build steps both completed successfully; Pages artifact upload/deployment was still running at the time of this handoff update. This confirms compile/build, not live upload behavior.


## 2026-12-11 — Phase 2 content publishing workflow
- Confirmed resumable-upload build/deploy workflow run 48669964492 completed SUCCESS for commit 15e9007a2de9c3a5c0f7e2354f0969a75af0e5cc. This included the upload helper, AdminDocuments integration, generic AdminModulePage integration, progress UI and handoff. No real Storage transfer was exercised.
- Read the live `announcements` table schema (read-only): existing fields include `title`, `content`, `cover_image_path`, `priority`, `published`, `publish_at`, `expires_at`, `category`, `archived_at`, `created_by`, and timestamps. No schema migration was necessary for a useful first-class write-up workflow.
- Added `src/lib/MarkdownContent.jsx`: a safe, limited Markdown renderer (headings, paragraphs, bullet/numbered lists, blockquotes, bold, italic, inline code and HTTP(S) links; no raw HTML execution).
- Expanded the existing Announcements admin module into a content publishing workflow: content types (News, Announcement, Notice, Article, Feature, Report, Update), Write/Preview modes, formatting toolbar, long-form editor, cover image field, draft/published flag, publication scheduling and optional expiry. Content remains stored in the existing `announcements.content` column as Markdown text.
- Public News detail pages now render formatted long-form content and signed cover images using the existing deployed `get-public-media-url` announcement branch (verified in deployed function source; it validates published state, schedule, expiry, archive state, bucket and exact file path before signing).
- Public News listing, detail and search now exclude archived items and respect publication/expiry windows. Search includes News, Media and Alumni, and announcement results link to their detail pages.
- No production DB schema, migration, RLS, Storage bucket/policy, or Edge Function changes were made.
- Verification pending: current commit series still needs a final GitHub Actions build/deploy result. Markdown rendering, editor UX and cover-image delivery have not been browser-tested. No real uploaded files currently exist; cover-image flow is code-integrated but not end-to-end verified.
- Limitations: no dedicated author/creator display, excerpt field, tags, revision history, approval workflow, scheduled publishing worker or multi-image article gallery yet. Publication visibility is enforced by the existing public query time filters, not by a scheduler that flips the `published` flag.

- Final content-publishing batch verification: GitHub Actions run 48670635216 completed SUCCESS for commit 0ed7a53d75afe4ffbd70591e01b54321918399a3. Both build and GitHub Pages deploy jobs passed. This is deployment/build evidence only; no live browser/editor or actual uploaded-file acceptance test was performed.


## 2026-12-11 — Admin dashboard task-first entry points
- Added a task-oriented quick-workflow section above the database/module directory in the admin dashboard.
- Direct entry points now guide staff to the existing workflows for publishing a write-up, uploading a document, adding media, and creating an event, with plain-language descriptions of what each workflow accepts.
- Kept the existing module directory, counts, audit trail, role checks and routes intact; this is an additional navigation layer, not a new permission path.
- Added responsive two-column/one-column styling and reduced-motion handling.
- No database, RLS, Storage policy, bucket, Edge Function, site identity or content record was changed.
- Verification: source-level route targets were checked against the existing AdminPage module dispatch and current module configuration. GitHub Actions build/deploy verification is pending. No authenticated browser usability test was performed.
- Next architecture item: design the reusable multi-asset/collection model (ordered media assets, captions, alt text, credits, rights and event/article association) as a candidate migration and review package only. Do not apply it to production until the schema, RLS, storage authorization and rollback plan are reviewed and explicitly approved.


## 2026-12-11 — Media collections candidate foundation
- Confirmed dashboard quick-workflow deployment: GitHub Actions run 48671313469 completed successfully for commit 12dd598c7232c0f0111f25889044350f039d2ad9.
- Queried live information_schema for media, events, announcements, documents and archive_categories. The current media table is single-file-per-row; it already has media_type, visibility, event_id and archive fields. Events and announcements exist for optional collection association.
- Added a candidate-only schema for media_collections and media_collection_items, including ordered assets, caption, alt text, creator credit, rights note, MIME type, size, event/announcement association, publication/visibility and archive fields.
- Added proposed RLS policies, indexes, updated_at trigger and existing hard-delete guard attachment in candidate SQL.
- Added a detailed review document covering live facts, security model, open questions, signed-URL requirement, actor tests and rollback sequence.
- Candidate files are stored under docs/candidate-migrations and docs; they are NOT in supabase/migrations and were NOT applied to production.
- No production database writes, schema changes, Storage bucket/policy changes, Edge Function changes or existing media-row changes were made.
- Important unresolved implementation requirement: existing get-public-media-url helper does not yet authorize media_collection_items. A strict record/path authorization branch must be implemented and tested before public collection assets can be displayed.
- Next: review candidate SQL against exact live enum/function definitions; refine cover-asset same-collection integrity; then, after explicit approval, apply schema and implement signed delivery + admin collection workflow.

- Follow-up live validation: confirmed enum values are exactly `app_role = student/admin/super_admin` and `visibility_level = public/student/admin`; both `extensions.current_role()` and `public.current_role()` exist as SECURITY DEFINER functions; `public.prevent_hard_delete()` exists as SECURITY INVOKER. Candidate uses the extensions helper consistent with recent hardening migrations.
- Strengthened candidate cover-image integrity with a deferred constraint trigger so a collection cannot reference an asset belonging to a different collection.


## 2026-12-11 — Collection asset signed-delivery source candidate

- Inspected the deployed get-public-media-url Edge Function: ACTIVE version 6, verify_jwt=false; it uses the Supabase service-role key. The deployed source matches the existing repository source before this change.
- Added a source-only collection_item authorization branch to supabase/functions/get-public-media-url/index.ts. It requires the asset ID, collection ID, bucket and exact stored path to match; enforces public + published + non-archived collection state; validates image/gallery and video/event-media bucket pairing; and inherits publication state from linked events and announcements.
- Student-visible collections are intentionally denied by this public endpoint. JWT verification is disabled, so an Authorization header cannot be treated as proof of a student identity. A separate authenticated delivery path is required for student access.
- GitHub source commit: 0bcc8e5ec5edd9129ffefa6cea16990c16f317d8.
- Updated the media-collections schema review with the security model and deployment gate.
- NOT deployed to Supabase. The active production function remains version 6. No database migration, RLS, Storage policy, bucket setting, or existing record was changed.
- Not yet verified: Deno type-check, deployed invocation, valid/invalid signed-URL test cases, actual Storage objects, and authenticated/student access. The candidate tables do not yet exist in production, so collection asset delivery cannot be exercised end-to-end.
- Next: add a formal positive/negative authorization test matrix and static validation; then request explicit approval before deploying the Edge Function or applying the collection schema.

- Added the pre-deployment authorization test matrix at docs/tests/MEDIA-COLLECTIONS-SIGNED-URL-TEST-PLAN.md (commit bbbe3624e44858b501a5197c8c5330b1bd37945a). It covers valid image/video delivery, mismatched IDs/path/bucket, unpublished/archived/expired parents, student/admin visibility denial, missing objects and regression checks.


## 2026-12-11 — Authenticated student collection delivery source

- Re-queried live `public.profiles` columns: `id`, `role`, `is_active` and profile metadata fields. Confirmed live enum values: `app_role = student/admin/super_admin`; `visibility_level = public/student/admin`.
- Confirmed production collection tables are not present yet; the media-collection schema remains candidate-only.
- Added `supabase/functions/get-member-media-url/index.ts` and strict Deno config. It validates the actual bearer JWT with Supabase Auth, then checks the active database profile role; it does not trust user metadata. It serves only published, non-archived student-visible collections and enforces exact item/collection/path/bucket matches plus linked event/announcement publication windows.
- Public collections remain on `get-public-media-url`; the member endpoint only serves student visibility. Active admin/super_admin profiles are permitted to preview published student-visible assets.
- New source commits: endpoint `55a0b23e9cddd4de0cc5b5bcd8365c1846516232`; Deno config `0fc097397c92e357d646cc8478a07f5f5a189c93`; error-status correction `a13055d9e40b0beb4b01809ebaa78bf90e8fe206`.
- Expanded `docs/tests/MEDIA-COLLECTIONS-SIGNED-URL-TEST-PLAN.md` for authenticated positive/negative cases (commit `29fd626b7c0d66be83da8a34e743cac5579a8037`) and updated schema review (commit `8d7c2c5330f48b93e223b39fb8b43ea3958ef2fe`).
- Production deployment gate: keep Supabase JWT verification enabled (`verify_jwt=true)); never deploy this endpoint with `--no-verify-jwt`. Handler also calls `auth.getUser(token)` and checks `profiles.role,is_active`.
- NOT deployed. No production database, RLS, Storage policy, bucket setting, existing record, or Edge Function was changed. Live invocation remains blocked until candidate tables are approved/applied.
- Not yet verified: Deno type-check, deployed JWT setting, real student/admin JWT tests, signed URL generation against real objects, and browser playback.

- Added `.github/workflows/edge-functions-check.yml` to run Deno type checks on the public and authenticated media URL Edge Function source whenever those files change (commit `0bbfd2df22f84876a99ade564987bb13b1599013`). The workflow result is pending; do not treat the functions as type-checked until Actions reports success.

- CI first run `48686256037` failed before type-checking because Deno 2 required npm node_modules resolution for the existing `npm:@supabase/supabase-js@2` imports. This was a workflow/configuration issue, not yet evidence of a TypeScript defect. Added `nodeModulesDir: "auto"` to both function Deno configs (commits `8596306316829d459b22ca50b786d4f62dde9c16` and `c7b244e3e31d32770af1cd9fbc40f64d7e937977`). A fresh Deno check is queued as run `48686322608`; await its result before marking type-checking passed.

- Security review found the initial candidate student RLS predicate (`auth.uid() IS NOT NULL`) was too broad, because live `profiles` RLS does not allow students to SELECT their own profile row. Candidate migration now uses a boolean-only `public.is_active_student()` SECURITY DEFINER helper (empty search_path, fully qualified references, execute granted only to authenticated) and checks an active database profile with role exactly `student`. Both collection and item policies use it. Candidate SQL commit: `aaf587517e0905bd60d27f05768ecc450f08ec50`; review update: `d80f56b75f1453fe4bf46a1ea8c49a7b8b2e02be`. Not applied to production; isolated actor tests still required.

- Deno CI now passes for both Edge Function sources: workflow run `48686365608`, commit `41bde9fc86248f5abff0807b5beba74ee2a66397` (public and authenticated member media functions both type-checked successfully). This verifies TypeScript/Deno type-check only; it does not exercise authorization logic, Storage signing, or deployed behavior.


## 2026-12-11 — Authenticated media collection delivery candidate

- Discovered the repository already had `supabase/functions/get-member-media-url/index.ts` and a Deno workflow checking it; reused this implementation rather than keeping a duplicate endpoint.
- Extended the existing member endpoint to support `student` visibility for active students/admins/super-admins and `admin` visibility for active admins/super-admins. It verifies the bearer token using Supabase Auth, requires an active profile, checks exact asset/collection/bucket/path ownership, and signs only the database-stored object.
- Configured `supabase/config.toml` with `[functions.get-member-media-url] verify_jwt = true`. The public endpoint remains separately configured as JWT-off and public-collection-only.
- Removed the temporary duplicate `get-authenticated-media-url` function files after discovering the pre-existing member endpoint.
- Tightened candidate migration RLS using `public.current_active_role()`, a SECURITY DEFINER helper with empty search_path that returns NULL unless the caller has an active profile. This is necessary because the live `profiles` table has no student self-select policy; direct profile subqueries in RLS would not work as intended.
- Fixed SQL function dollar-quoting in the candidate migration and removed the redundant `is_active_student()` helper from that candidate.
- Added config-path triggers to the existing Edge Function Deno-check workflow. It checks both public and member function sources.
- Production function inventory currently shows only `get-public-media-url` v6, `get-public-file-url` v4, `admin-account-management` v3 and `admin-site-settings` v3. `get-member-media-url` is NOT deployed. No function was deployed.
- No production DB schema, RLS, Storage policies, buckets, objects or content records changed.
- Not yet verified: Deno CI outcome for latest commits, JWT runtime tests, actor RLS tests, actual signed URL object access, and student/admin browser flow.
- Next: run Deno workflow; then review candidate SQL end-to-end and request explicit approval before applying schema or deploying either media function.

- Superseding RLS note: the final media-collection candidate no longer contains the redundant `is_active_student()` helper. It uses `public.current_active_role()`, a SECURITY DEFINER function with empty search_path that returns NULL for anonymous/missing/inactive profiles and the actual active database role otherwise; execute is revoked from PUBLIC and granted to anon/authenticated for RLS evaluation. The student-only endpoint's active-profile gate remains separately enforced. The helper is safe for anonymous RLS evaluation and does not expose profile fields.
- Corrected both candidate PL/pgSQL function bodies to use paired `$$` delimiters; removed a malformed single-dollar delimiter found during source review. Mirrored final candidate SQL to `supabase/candidate-migrations/20261211100000_media_collections.sql` (commit `1706addbeddb39a70e3dfe60d11f430b0da409e1`) and added 15 pgTAP structural/security checks in `supabase/candidate-tests/media_collections_candidate.test.sql` (commit `cdc08dbbde347b0f620efde960ed0a12848afbce`). Updated isolated replay workflow to include the candidate (commit `e093c910225c9cac12e5aa1ee02c8f0c05346ca3`). The latest migration replay is running; results must be checked before declaring candidate SQL validated.


### Verification follow-up — authenticated delivery and candidate RLS

- GitHub Actions Edge Function check run `48686799389` completed SUCCESS for commit `7eef03d99123261509a626d8bd8e12c0d94698d4`. Both `get-public-media-url` and `get-member-media-url` passed Deno type-check.
- The isolated local migration replay run `48686778830` was still IN PROGRESS at local Supabase startup when last checked; it had not yet reached candidate migration replay or pgTAP assertions. Do not call candidate SQL validated until that run completes successfully.
- Confirmed `docs/candidate-migrations/20261211_media_collections.sql` and `supabase/candidate-migrations/20261211100000_media_collections.sql` are byte-identical; the latter is the exact candidate copied into the isolated workflow.
- The isolated replay is not connected to production. No production schema, Edge Function, RLS, Storage policy, bucket, or object has been changed.

- First isolated collection pgTAP attempt (run `48686764456`, commit `cdc08dbbde347b0f620efde960ed0a12848afbce`) correctly exposed a test orchestration gap: the workflow executed the collection test before copying the new candidate migration into the isolated replay. The baseline migrations and prior Phase 2 candidate tests passed; the collection test failed because its tables were not yet installed. Updated the workflow to assert the candidate stays outside production migrations, validate its helper/dollar delimiters, and copy it into the isolated `supabase/migrations` directory only inside the CI runner before the candidate reset. The corrected workflow is run `48686972410` on commit `6f3794f83aec5667667cd73488c141bdbe40d452`; awaiting completion.


### Parent publication and final candidate hardening — 2026-12-11

- Compared the live `events` and `announcements` RLS policies with signed URL logic. Event visibility is not limited to `status='published'`: the live public policy allows every status except `draft` and `unpublished`, provided the row is not archived. Updated both public and member signed URL functions to match this rule.
- Tightened candidate collection RLS so public/student collections are hidden unless any linked event is publicly visible and any linked announcement is published, non-archived and inside its schedule/expiry window. Admin policy still permits draft management.
- Added a pgTAP assertion checking parent visibility predicates in the collection SELECT policy; updated the signed-delivery test plan and schema review.
- Candidate migration remains byte-identical between `docs/candidate-migrations` and `supabase/candidate-migrations`.
- New source/test changes trigger another isolated migration replay and Deno check. The prior Deno check passed, but it predates this final event-status alignment; wait for the latest CI before recording final status.
- No production changes. Do not deploy `get-member-media-url` or apply candidate schema without explicit approval.


- Migration replay diagnostic: run `48686901346` successfully replayed the baseline migrations and passed baseline pgTAP tests, then stopped at the workflow's isolation assertion because it still expected the obsolete single-dollar SQL body delimiter (`as $`). The candidate functions correctly use PostgreSQL's required `as $$ ... $$;` delimiter. Updated the workflow assertion to look for `as $$`; a fresh isolated replay has been triggered. This was a stale workflow check, not a database migration failure.

### Isolated media-collection migration verification — first full pass

- Run `48686972410` completed SUCCESS on commit `6f3794f83aec5667667cd73488c141bdbe40d452`.
- The clean local Supabase stack replayed all baseline migrations, then applied the two existing Phase 2 candidate migrations and `20261211100000_media_collections.sql` in the isolated runner only.
- The media-collection candidate migration applied successfully. The pgTAP suite reported **3 files, 49 tests, Result: PASS**. This includes the 16 media-collection structural/security assertions and the existing Phase 2 suites.
- Local migration ledger confirmed `20261211100000` was applied in the isolated database. The workflow then stopped the local Supabase stack successfully.
- This is isolated local verification, not production application. Production database, RLS, Storage policies, buckets, objects and Edge Functions remain unchanged.
- Added a separate 5-case role-helper test for anonymous, active student, inactive student, active admin and active super-admin profile resolution at `supabase/candidate-tests/media_collections_active_role.test.sql` (commit `3b51f4b851ff7f8bf2b03bf8e4662e5b48174348`). Its follow-up isolated run is pending; do not claim those five role cases passed until the new run completes.

- Re-verified the live Edge Function inventory: `get-public-file-url` v4 and `get-public-media-url` v6 both have `verify_jwt=false`; `admin-account-management` v3 and `admin-site-settings` v3 have `verify_jwt=true`. Updated `supabase/config.toml` to preserve those existing public/private JWT settings and set `get-member-media-url` to `verify_jwt=true`. No deployed function changed. Deno check and isolated migration replay were re-triggered on commit `065d2547cf27083dd10111a7be8e15734e8493c7` (runs `48687403359` and `48687403116`).

- Latest Edge Function CI after the JWT config change passed: run `48687403359`, commit `065d2547cf27083dd10111a7be8e15734e8493c7`. Both public and member function sources type-check with the final config.
- Follow-up local replay runs `48687325651` (new active-role tests) and `48687403116` (same tests plus final JWT config) were still running at last inspection. The earlier full migration run `48686972410` already passed 49 pgTAP assertions including the collection schema. Await the newer run before marking active student/admin role helper behavior tests passed.


### Parent-visibility regression found and candidate corrected — 2026-12-12

- User approved proceeding with the previously requested media-collections schema step. Before any production write, rechecked the live migration ledger: it still contains only the 16 expected production migrations; the media-collections migration is not applied.
- Inspected the two follow-up isolated replay runs (48687325651 and 48687403116). Both completed with failure at the collection parent-visibility assertion (test 9 of 16). The separate 5-case current_active_role() suite passed; baseline/Phase 2 suites also passed. Failure was not a production issue: the final mirrored candidate SQL had not actually retained the linked event/announcement predicates claimed by the review notes.
- Corrected both candidate copies (docs/candidate-migrations/20261211_media_collections.sql and supabase/candidate-migrations/20261211100000_media_collections.sql) to enforce, for public/student collection reads, linked event non-archived and status not draft/unpublished, plus linked announcement published, non-archived, inside publish/expiry window. Admin/super-admin visibility remains a separate permissive branch so administrators can manage draft-linked collections.
- Candidate copies were committed byte-identically in commits 315f5fb6359e15a0ede0cbcccd2634d39f6e9d38 and 7db8bc8d388d40e0b41c05eced862cce8facd5e7.
- Latest corrected candidate requires a fresh isolated replay and all pgTAP tests to pass before production application. No production DDL, migration ledger, RLS, Storage policy, bucket, object, or Edge Function was changed.
- Production migration approval was granted conversationally, but application is deliberately paused pending the corrected security regression test. Once CI passes, recheck the exact current candidate SQL and live migration ledger, then apply only this migration. Edge Function deployment remains a separate approval step.


### Production media-collections schema applied — 2026-12-12

- Corrected isolated replay run 48936568117 completed SUCCESS. The workflow replayed baseline and Phase 2 migrations, applied the final media-collections candidate in its isolated local database, and passed the full candidate actor/RLS suite, including the previously failing linked event/announcement publication predicate assertion. The separate active-role matrix covers anonymous, active student, inactive student, admin and super-admin.
- Rechecked production preflight: project ACTIVE_HEALTHY; 16 prior migrations; both collection tables and current_active_role() absent; public schema usage and existing postgres default table grants confirmed for anon/authenticated.
- With the user's approval, applied the media-collections DDL through the Supabase migration mechanism. Production migration ledger now records 20261212053312 / media_collections (17 total migrations).
- Read-only post-apply verification confirmed both tables exist with RLS enabled; all intended collection/item SELECT and admin ALL policies are present; linked event and announcement predicates appear in the collection SELECT policy; active-role helper is SECURITY DEFINER with empty search_path; expected table grants exist; 4 expected triggers and 9 indexes exist.
- Supabase security advisor now flags current_active_role() as a SECURITY DEFINER function executable by anon/authenticated. This is intentional for policy evaluation; the function accepts no user ID and returns only the caller's own active profile role via auth.uid(), with fixed empty search_path. It does not expose profile fields or another user's role. Advisor also continues to flag leaked-password protection disabled (pre-existing plan limitation). Health advisor returned no lints. Review this helper warning before broader production release; do not mistake it for a passed signed-media test.
- Added the exact applied SQL to supabase/migrations/20261212053312_media_collections.sql so repository migration history matches production. Existing media records, Storage buckets, Storage policies and Edge Functions remain unchanged. No media collection UI or assets exist yet.
- Next: build admin collection CRUD/multi-file uploader and public gallery/detail views against the now-live schema. Edge Function deployment remains a separate approval step; no Edge Function has been deployed. Real object signing/upload remains unverified because there are no collection Storage objects and browser automation credits are unavailable.


### Media collection admin/public gallery implementation — 2026-12-12

- Added dedicated admin route `/admin/media-collections` and dashboard quick workflow for creating collections, separate from the legacy single-file media manager.
- Added collection CRUD with title/slug/description/category/year, public/student/admin visibility, optional event/announcement associations, publish/draft controls, archive/restore, cover selection and per-asset caption/alt-text/creator-credit/rights-note editing.
- Added multi-file image/video queue: JPG/PNG/WebP images route to private `gallery` (10 MB per file); MP4/WebM videos route to private `event-media` (100 MB per file); files above 6 MB use the existing resumable upload helper. Each asset row stores the exact bucket/path, MIME, size, type and display order. Upload failures retain the collection as a draft and clean up a just-uploaded object when its metadata insert fails; no hard-delete path was added.
- Added public `/gallery` collection listing and `/gallery/:slug` detail route. Existing legacy media listing remains available beneath curated albums. Public collection items request signed URLs from the source-updated `get-public-media-url` endpoint using record_type=collection_item and exact item/collection/bucket/path values.
- The signed-URL Edge Function source change is NOT deployed. Until its separate approval and deployment, collection previews will show as unavailable; this is intentional and avoids exposing private Storage objects through client-generated public URLs. Student-visible collection delivery also remains dependent on the separate authenticated endpoint deployment.
- The Pages build run 48937041014 passed on an earlier UI commit (514991044a0fc61ffad4164db951ca441115c37f) before the final per-asset metadata editor refinements. Later commits added that editor and CSS; a fresh build for the latest commit is still required. No browser/phone acceptance has been performed.


- Latest frontend deployment verification: GitHub Actions run 48937108147 completed SUCCESS on commit 77a1b1d5dd8530496fd9984115a911abce794780. Vite build, Pages artifact upload and GitHub Pages deploy all passed. The admin collection manager and public gallery routes are now deployed to the Pages site. This is a build/deployment check only; no live visual/browser/device acceptance was performed.
- Remaining production dependency: the public signed-URL Edge Function update and authenticated member-media Edge Function are still source-only. Request explicit approval before deploying them. Without that deployment, collection cards and detail pages can load metadata but asset previews will remain unavailable. Do not claim end-to-end media publishing is complete until the functions are deployed and actual files are uploaded and tested.


### Media Edge Functions deployed to production — 2026-12-12

- User explicitly approved deployment of both media delivery functions.
- Deployed `get-public-media-url` version 7, ACTIVE, `verify_jwt=false` (preserved existing public endpoint behavior and added the collection_item branch). Production function SHA-256: `d7eb11932c33b21b919c21d29531cca7f7d92b83cab168da8b341f6f6f089038`.
- Deployed `get-member-media-url` version 1, ACTIVE, `verify_jwt=true`, with `index.ts` and `deno.json` (`nodeModulesDir=auto`). It validates the bearer JWT using Auth getUser, checks active profile role, collection visibility, linked event/announcement publication state and exact DB item/bucket/path before signing. Production SHA-256: `32f0fcff8b50f5616fe7e44815bbe45adcb138215fe10af62fc2e0ca5cea065c`.
- Post-deploy `list_edge_functions` confirmed both active versions and JWT flags. `get-public-file-url` remains v4 / verify_jwt=false; the other existing functions remain unchanged.
- Supabase changelog/docs review found no relevant breaking change to Edge Function deployment or verify_jwt. Current docs confirm `verify_jwt=true` is appropriate for signed-in user calls and `false` for public callers. References: https://supabase.com/changelog.md and https://supabase.com/docs/guides/functions/auth-headers.
- Limitations: no collection Storage objects exist, so signed URL creation against a real uploaded asset is not yet proven. No live browser/device test was performed. The public gallery calls the public function for public albums; the authenticated member endpoint is deployed and ready but the current gallery UI does not yet expose student/admin-only collections. Admin preview still uses the authenticated Supabase Storage client. Do not mark end-to-end media workflow production-verified until a real file is uploaded and public/member access cases are exercised.


### Role-aware media gallery connected — 2026-12-12

- Updated `src/pages/MediaCollectionsGallery.jsx` to resolve the signed-in user's current database profile and active role before querying collections.
- Public/anonymous viewers receive only public collections. Active students receive public + student-visible collections. Active admins/super-admins receive public + student + admin collections, subject to the live RLS policies.
- Collection detail pages now use the same visibility scope. Public assets call `get-public-media-url`; student/admin assets call `get-member-media-url`, which is deployed with JWT verification enabled and independently checks the live active profile/role and exact asset mapping.
- Auth changes refresh the role; profile lookup is deferred outside the Supabase auth callback to avoid holding the auth lock while making a database request.
- Live read-only verification confirms both collection tables have RLS enabled and two policies each (visible-row SELECT plus admin ALL). The production migration ledger includes `20261212053312_media_collections`.
- GitHub Pages workflow run 48938943725 was triggered for this update and was still in progress at handoff time. Wait for the final build/deploy result before calling the change deployed.
- No browser/phone acceptance has been performed. No real Storage object exists yet, so signed URL generation, media playback, member login flow, and denied-access behavior remain unverified end-to-end.
- Current Supabase security advisor reports the intentional `public.current_active_role()` SECURITY DEFINER function as callable by anon/authenticated, plus the pre-existing leaked-password-protection warning. The helper accepts no user ID, uses `auth.uid()`, returns only the caller's active role (or NULL), and has an empty search_path. This is still an exposed RPC surface; review whether to move it to a non-exposed schema in a separately reviewed migration rather than silently ignoring the advisor.
- Next: verify the Pages workflow, run an access matrix against live test accounts when available, and test public/student/admin signed URL delivery with actual media files. Do not mark end-to-end media publishing production-verified until these checks pass.


- Follow-up verification: GitHub Actions run 48938943725 completed SUCCESS after the role-aware gallery change. Vite build, Pages artifact upload and GitHub Pages deployment all passed. This confirms build/deployment only; it does not replace live browser/device or media authorization testing.


## Admin usability simplification — 2026-12-12

User requested the entire admin area be made as simple as possible before uploading any archive files. Implemented a task-first usability pass while preserving data models, permissions, module coverage, archive identity and existing operations.

### Changes
- Replaced the dashboard's large always-visible module directory and statistics hero with four clear common tasks: upload a document, publish a write-up, add photos/videos as a collection, and create an event.
- Moved the full module directory into a collapsed **All admin tools** section, grouped by archive setup, archive records, people/updates and administration.
- Added a single plain-language search that filters common tasks and the full module directory. Removed the decorative keyboard shortcut hint because no shortcut handler existed.
- Recent admin activity is now collapsed by default and remains accessible.
- Added a consistent **Admin home** and **Sign out** navigation bar to every module page.
- Document upload now starts with only title, category and file. Academic classification, visibility, publication status, description, tags, licence and rights note are under **More details (optional)**. Added an explicit note that new documents remain drafts unless publication status is changed.
- Media collection creation now starts with title, visibility and multi-file selection. Slug, category, year, description and linked records are under optional details. Existing asset captions/credits/rights and cover selection are collapsed under a separate advanced section.
- Generic admin record forms now show required fields (plus the first identifying field) first and place optional fields in a collapsed **More details** section. Empty advanced sections are not shown.
- Site settings categories are collapsed until opened; permanent site identity remains protected.

### Scope and safeguards
- No production database schema, rows, RLS, Storage policies, buckets, Edge Functions, auth rules or content were changed.
- Existing admin modules, data fields, upload limits, publication controls and role permissions remain in place.
- This is a code/build change. No live browser or phone usability test has been performed; do not claim visual acceptance until tested.
- Latest GitHub Pages workflow at time of writing: 48941028464, queued/in progress; final result must be recorded after checking.
- Before real uploads, manually review the mobile admin flow, especially the first-time document and media collection forms.

- Final deployment verification: workflow run **48941074809** completed SUCCESS. The Vite build, Pages artifact upload and GitHub Pages deployment all passed for the simplification changes. This verifies compilation and deployment, not hands-on usability on a phone.


## Document upload confirmation fix — 2026-12-12

User reported uploading a PDF but receiving no clear confirmation. Investigated the production database and private Storage bucket using read-only queries:
- No new `public.documents` rows were found in the preceding 24 hours.
- No new `storage.objects` entries in `archive-documents` were found in the preceding 24 hours.
- Therefore this particular upload could not be verified as completed; the absence of both a record and object suggests it did not finish successfully. Do not ask the user to re-upload until they check for an existing record by title.

Root cause found in the UI: successful save closed the modal and refreshed the list, but never set a success notice for a normal new document. Users were left without confirmation.

Fix committed:
- On successful create, display a persistent, accessible success notice naming the document and explicitly saying whether it was saved as a draft or published.
- On successful edit, display a named save confirmation.
- Success message is shown above the document list after modal closes.
- If the database save fails after Storage upload and cleanup also fails, the error now explicitly warns that an object may remain in Storage and tells the user not to retry blindly.
- Added clear styling for the success message.
- No production data, DB schema, RLS, Storage policies or existing files were changed.
- GitHub Actions build/deploy run 48943526999 was triggered by the UI commit; final result must be checked before calling this fix deployed.


## Production Storage role-policy repair — 2026-12-12

User explicitly approved updating the affected production Storage policies after the PDF upload error showed `permission denied for function current_role`.

- Root cause confirmed from PostgreSQL policy dependencies: the five archive Storage policies referenced `public.current_role()`, whose EXECUTE ACL allows only postgres and service_role. Authenticated administrators therefore could not evaluate the Storage policies.
- The safer `public.current_active_role()` helper already exists. It uses `auth.uid()`, checks the matching profile is active, and returns only that caller's role (or NULL); it does not accept a caller-supplied user ID.
- Applied production migration `repair_archive_storage_role_policies` using Supabase's migration mechanism. Recreated the five existing Storage policies (read, upload, update, delete, and combined manage) to use the schema-qualified `public.current_active_role()`, while preserving the authenticated-only target and the same seven archive buckets and admin/super_admin role requirement. No bucket configuration or file objects were changed.
- Post-change catalog verification confirms all five Storage policies now depend on `public.current_active_role()`; none of them depend on the old `public.current_role()`. Anonymous execution test of the helper returned NULL as expected.
- Security advisor still reports the existing exposed SECURITY DEFINER helper `public.current_active_role()` as callable by anon/authenticated, plus the pre-existing leaked-password-protection warning. This was not silently changed as part of the Storage policy repair; separately review moving the helper to a non-exposed schema and updating dependent policies.
- The original PDF still has no row in `public.documents`, and there are currently zero objects in `storage.objects`; it did not arrive in the archive. Do not tell the user the upload succeeded.
- Important: the screenshot's document-list error needs a final live UI retest. The document table's RLS policies resolve `extensions.current_role()` (a SECURITY DEFINER wrapper), whereas the specific ACL failure identified in this repair was the direct `public.current_role()` dependency in Storage policies. The policy repair addresses Storage authorization; it does not yet prove that the document list query's displayed error is gone.
- Next: check the document list again while signed in; if it still reports `permission denied for function current_role`, inspect the exact failing request and its function dependency before changing the documents RLS policies. Then perform a small controlled PDF upload and verify both the Storage object and matching document row before asking the user to upload archive materials.
