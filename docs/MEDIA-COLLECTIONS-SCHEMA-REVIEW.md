# Media Collections — Candidate Schema Review

**Status:** Schema applied to production on 2026-12-12 as migration 20261212053312_media_collections. This document remains the design/review record; the canonical applied SQL is in supabase/migrations/20261212053312_media_collections.sql.
**Purpose:** Add first-class multi-asset collections without changing the existing single-file `public.media` workflow.

## Existing production facts checked
- `public.media` currently stores one `file_path` per record, plus title, description, category, year, event_id, media_type, visibility and archive fields.
- `public.events` and `public.announcements` exist and can optionally be associated with a collection.
- The private `gallery` and `event-media` buckets already exist. Existing Storage object management is admin-only. This candidate does not create buckets or change Storage policies.
- Existing `public.visibility_level`, `public.app_role`, `public.profiles`, `public.prevent_hard_delete()` and `extensions.current_role()` are referenced based on the current production schema/migration history.
- Existing media rows are not migrated, rewritten or deleted.

## Proposed model
### `media_collections`
One album/editorial grouping, with title, slug, description, category, year, optional event or announcement association, visibility, publication state, cover asset and archive metadata.

### `media_collection_items`
One stored asset per row, ordered within a collection. Stores bucket/path, original filename, MIME type, byte size, image/video kind, caption, accessibility alt text, creator credit and rights note.

## Security model in candidate SQL
- RLS enabled on both tables.
- Public users see only published, non-archived public collections and their items.
- Authenticated students may see published student-visible collections and items.
- Admin/super-admin retain management access.
- Hard-delete protection is attached to both tables using the existing archive guard.
- No Storage policy is changed. Assets remain in existing private buckets and must be delivered through the established signed-URL path after record/collection authorization.

## Important review issues before applying
1. Confirm `extensions.current_role()` is still the intended live role helper and its grants/search_path are correct.
2. Confirm the exact `visibility_level` enum values and role enum values in the live database.
3. Confirm the existing hard-delete trigger function is compatible with these new tables and role behavior.
4. Parent visibility is enforced by the candidate collection SELECT policy: linked events must be non-archived and not draft/unpublished; linked announcements must be published, non-archived, within their publication window and not expired. Admin/super-admin retain a separate management branch for draft-linked collections. Re-run the isolated regression test after every policy edit.
5. The circular cover-asset FK is deferred; test insert/update behavior and ensure a selected cover belongs to the same collection. A future trigger or RPC should enforce same-collection ownership.
6. Signed-URL source now contains a candidate collection_item branch. It requires the exact item ID, collection ID, stored bucket and stored path to match; requires a published, non-archived, public collection; restricts image assets to gallery and video assets to event-media; and inherits publication/expiry state from a linked event or announcement. The deployed function remains v6 and has NOT been updated. Because verify_jwt=false, this branch deliberately denies student visibility; student access requires a separate authenticated endpoint or a reviewed JWT-verification change.
7. Add tests for anonymous/student/admin/super-admin reads and writes, archived parents, item ordering, cross-collection cover references, missing objects, and signed URL denial.
8. Confirm rollback procedure: disable collection UI, remove new triggers/policies/tables only after any uploaded collection assets are safely accounted for.

## Recommended implementation sequence
1. Review and refine candidate SQL.
2. Apply only after explicit approval.
3. Add admin collection CRUD and multi-file uploader with progress/retry.
4. Extend signed-URL function with strict collection/item/path checks.
5. Add public collection listing/detail routes and accessible image/video rendering.
6. Run actor-based RLS tests and real upload/view/delete/restore tests.

## Deliberately not included
- No production SQL execution.
- No Storage bucket or Storage policy changes.
- No modification of existing `media` records.
- No broad permission changes.
- No automatic publication of newly uploaded assets.


## Signed delivery source candidate — 2026-12-11

- Added a source-only collection_item authorization branch to supabase/functions/get-public-media-url/index.ts.
- The request must include record_id (asset ID), collection_id, bucket, and path. All identifiers and storage values are checked against the database row; client-supplied paths are never signed unless they exactly match the stored item.
- Only published, non-archived collections with visibility = public are eligible. Linked events must be published and non-archived. Linked announcements must be published, non-archived, within their publication window and not expired.
- The asset bucket must match its stored bucket and media kind: images in gallery, videos in event-media.
- The deployed Edge Function is still version 6 with verify_jwt=false. This code has only been committed to GitHub; it has NOT been deployed to Supabase. No production behavior has changed.
- Student-visible collection delivery is intentionally unsupported by this public endpoint. Do not treat the presence of an Authorization header as authentication: JWT verification is disabled and the function uses a service-role client.
- Before deployment, run the signed-delivery negative/positive test matrix, review service-role authorization and confirm the candidate tables exist after separately approved migration.


## Authenticated student-media delivery source candidate — 2026-12-11

- Added `supabase/functions/get-member-media-url/index.ts` as a separate endpoint for student-visible collections.
- The handler requires a bearer token, validates it with `admin.auth.getUser(token)`, then reads `profiles.role,is_active` from the database. The live profile schema was queried and confirms these exact columns.
- Only active profiles with roles `student`, `admin` or `super_admin` pass the identity gate. Auth metadata alone is never trusted.
- This endpoint only serves published, non-archived collections with `visibility = student`. Public collections remain on the public endpoint; admin-only collections are not served by either public/member endpoint.
- It checks exact item/collection/path/bucket values, image/gallery and video/event-media pairing, and publication/archive/expiry state of linked events and announcements before signing.
- Deployment MUST keep Supabase JWT verification enabled (`verify_jwt=true`). The handler performs a second token validation as defense in depth. Do not deploy using `--no-verify-jwt`.
- Source committed; not deployed. The collection tables do not exist in production yet, so live invocation cannot succeed until the separately approved schema migration is applied.


## RLS refinement — active student eligibility

- Live `profiles` RLS currently has only an admin-management policy; students cannot directly SELECT their own profile row.
- The initial collection candidate used `auth.uid() IS NOT NULL` for student visibility, which would have admitted any authenticated Auth account and was too broad.
- Candidate SQL now defines `public.is_active_student()` as a boolean-only SECURITY DEFINER helper with an empty search_path, fully qualified table references, and execute permission granted only to `authenticated`. It checks for a matching active profile whose database role is exactly `student`.
- Collection and item SELECT policies now use this helper. Admin/super_admin management remains covered by the separate existing role policy. The function does not expose profile data.
- This is candidate SQL only; it has not been applied to production. Validate function owner, grants, RLS behavior and actor matrix in isolated local Supabase before any approval request.


## Authenticated collection delivery — 2026-12-11

- Reused the repository's existing `get-member-media-url` source rather than maintaining a duplicate authenticated endpoint.
- The member endpoint validates the bearer token with Supabase Auth, requires an active `profiles` row and an allowed role, checks the exact item ID / collection ID / bucket / path tuple, and signs only the database-stored object path.
- Extended its visibility rule: active students may access published, non-archived `student` collections; active admins and super-admins may access both `student` and `admin` collections. It continues to reject public/draft/archive bypasses and inherits linked event/announcement publication checks.
- Added `[functions.get-member-media-url] verify_jwt = true` to `supabase/config.toml`. The public endpoint remains `verify_jwt=false` and only signs `public` collections.
- Confirmed the production project currently has no deployed `get-member-media-url` function. This is source/config only; no deployment has occurred.
- The collection RLS candidate now uses a narrowly scoped `public.current_active_role()` SECURITY DEFINER helper. It returns the caller's role only when an active profile exists, has an empty search_path, and is executable only by anon/authenticated (anonymous receives NULL because `auth.uid()` is NULL). This avoids direct student SELECT dependency on `profiles`, whose current live RLS policy does not permit student self-select.
- Candidate SQL remains review-only. Validate the helper and RLS with anon, active student, inactive account, admin and super-admin actors before any migration approval.


## Superseding RLS design correction — active-role helper

The earlier note describing `public.is_active_student()` is superseded by the final candidate SQL. The live `profiles` table has no student self-SELECT policy, so the candidate now uses a single boolean-safe role lookup with the actual role:

- `public.current_active_role()` is SECURITY DEFINER, stable, has an empty search_path, and returns the role only when a matching profile exists and `is_active=true`. It returns NULL for anonymous, missing or inactive profiles; unlike `current_role()`, it does not default those cases to student.
- Execute is revoked from PUBLIC and granted only to anon/authenticated because anonymous RLS evaluation must be able to evaluate the helper; no profile columns are returned.
- Collection and item RLS policies compare the returned role to the allowed visibility roles. Admin/super_admin can manage and view archived/unpublished records via their separate ALL policy.
- The redundant `is_active_student()` helper was removed from the final candidate SQL.
- Fixed the dollar-quoted PL/pgSQL bodies for both updated_at and cover ownership trigger functions. The final candidate SQL now uses paired `$$` delimiters.
- The exact SQL is mirrored to `supabase/candidate-migrations/20261211100000_media_collections.sql` for isolated local replay only. It remains outside `supabase/migrations` and is not applied to production.


### Parent visibility consistency follow-up

- Read the live RLS policies for `events` and `announcements`. Public events are visible when `status` is neither `draft` nor `unpublished` and `archived_at` is null; announcements must be published, non-archived and within their publish/expiry window.
- Aligned both signed-URL functions with the actual event visibility policy. The earlier strict `status === 'published'` check would have denied valid upcoming/ongoing/completed events.
- Tightened the candidate collection SELECT policy so public/student collections inherit the linked event and announcement publication/expiry rules. Admins can still inspect/manage drafts through the admin policy.
- Added a pgTAP assertion for linked parent visibility. This is still awaiting the isolated migration replay result.


## Isolated SQL validation result — 2026-12-11

- The candidate migration was copied into the isolated local replay only and applied successfully after all baseline and Phase 2 candidate migrations.
- GitHub Actions run `48686972410` passed: clean local database replay, candidate migration apply, pgTAP suites (**3 files / 49 assertions**, all passed), and local migration ledger verification.
- This proves SQL syntax and the current structural/policy assertions in an isolated Supabase stack. It does not prove the real production function deployment, signed URL delivery, browser behavior, or full live actor-level RLS visibility.
- Additional role-helper behavior tests (anonymous, active student, inactive student, admin, super_admin) have been added in `supabase/candidate-tests/media_collections_active_role.test.sql`; follow-up run `48687325651` is pending.
- Production remains untouched. Do not move this candidate into `supabase/migrations` or apply it to the connected project without explicit approval.
