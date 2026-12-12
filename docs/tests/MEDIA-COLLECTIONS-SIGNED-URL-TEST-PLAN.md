# Media Collections — Signed URL Authorization Test Plan

**Status:** Both production delivery functions are deployed; end-to-end asset authorization tests remain pending because no collection Storage objects or test-account sessions are available.
**Environment:** Supabase staging/test project preferred. Do not create test rows or Storage objects in production without explicit approval.

## Positive cases

1. Published, non-archived public collection; valid image item in gallery; exact item ID, collection ID, bucket and path → signed URL returned.
2. Same for a video item in event-media → signed URL returned.
3. Public collection linked to a published, non-archived event → signed URL returned.
4. Public collection linked to a published announcement within its publish/expiry window → signed URL returned.
5. Expiry parameter below/above bounds → TTL clamped to 60/3600 seconds.

## Negative cases — must fail closed

1. Missing collection_id → HTTP 400.
2. Unknown item ID → HTTP 403.
3. Item belongs to another collection → HTTP 403.
4. Supplied path differs from stored file_path → HTTP 403; no URL generated.
5. Supplied bucket differs from stored storage_bucket → HTTP 403; no URL generated.
6. Image item stored in event-media or video item stored in gallery → HTTP 403.
7. Collection is draft/unpublished → HTTP 403.
8. Collection is archived → HTTP 403.
9. Collection visibility is student or admin → HTTP 403 from this public endpoint.
10. Linked event is draft, unpublished or archived → HTTP 403.
11. Linked announcement is unpublished, archived, not yet scheduled or expired → HTTP 403.
12. Asset object is missing from Storage → no usable signed URL; return controlled error.
13. Unsupported record_type → HTTP 400.
14. Request attempts arbitrary bucket/path signing without a matching database row → HTTP 403.

## Operational / regression checks

- Existing media, executive, announcement, alumni and event record types continue to behave exactly as before.
- CORS preflight and POST-only behavior remain intact.
- Confirm the deployed function version/source hash after deployment.
- Confirm signed URL expiry and that private bucket objects are not directly accessible without a signed URL.
- Test anonymous access. Do not infer student identity from an Authorization header while verify_jwt=false.
- If student-visible collections are required, test a separate endpoint that verifies the JWT and checks the user's authenticated role before signing.
- Confirm logs do not include service-role secrets or full signed URLs.

## Release gate

Do not deploy until:
- the media_collections and media_collection_items migration has been explicitly approved and applied in the target test environment;
- every negative case above is denied;
- both positive media types work;
- regression tests pass;
- rollback and deployed-version verification are documented.

No production database, Storage object, RLS policy, Storage policy or Edge Function is modified by this test plan.


## Authenticated student-collection endpoint

Endpoint: `get-member-media-url`. It must be deployed with JWT verification enabled (`verify_jwt=true)); the handler independently validates the bearer token using Supabase Auth and checks the live `profiles` row.

Positive:
1. Valid JWT for active student + published, non-archived student-visible collection + matching image asset in gallery → signed URL.
2. Same for video asset in event-media → signed URL.
3. Active admin/super_admin may retrieve a published student-visible collection for administrative review.
4. TTL is clamped to 60–3600 seconds.

Negative:
1. Missing/invalid/expired JWT → 401.
2. Valid Auth user with no profile, inactive profile, or unsupported role → 403.
3. Student JWT with public collection → denied by this member-only endpoint; public endpoint serves public collections.
4. Anonymous request → rejected by gateway and/or handler.
5. Collection is public/admin visibility, unpublished or archived → 403.
6. Item/collection ID mismatch, bucket mismatch, path mismatch, unsupported bucket or media-kind/bucket mismatch → 403.
7. Linked event is not published or is archived → 403.
8. Linked announcement is unpublished, archived, scheduled for the future or expired → 403.
9. Missing Storage object → controlled failure; no URL.
10. Admin role in user metadata without matching active database profile → denied.

Deployment requirements:
- Confirm the Supabase function settings show JWT verification enabled. Never deploy with `--no-verify-jwt`.
- Verify the function version and `verify_jwt` setting after deployment.
- Test with real student/admin JWTs in a non-production test environment first.
- No production deployment has been performed as part of this code preparation.


## Authenticated member endpoint cases (`get-member-media-url`, verify_jwt=true)

Positive:
- Active student + published, non-archived `student` collection → signed URL for exact matching item.
- Active admin/super-admin + published `student` collection → signed URL.
- Active admin/super-admin + published, non-archived `admin` collection → signed URL.
- Linked event/announcement meets its publication window → signed URL.

Negative:
- Missing, malformed, expired or revoked bearer token → 401.
- Auth user has no profile or `is_active=false` → 403.
- Student role requests an `admin` collection → 403.
- Any role requests a draft or archived collection → 403.
- Item/collection ID mismatch, path mismatch, bucket mismatch, invalid media/bucket pairing → 403.
- Linked event unpublished/archived or linked announcement unpublished/scheduled/expired/archived → 403.
- Anonymous request to this function → denied by platform JWT verification and/or explicit token validation.

## RLS actor matrix for candidate migration

- anon: public published collection only; student/admin collections hidden; active-role helper returns NULL.
- active student: public + student published collections; admin visibility hidden.
- inactive profile: no student/admin collection access and no management rights.
- active admin: public + student + admin collections; management allowed.
- active super_admin: same as admin.
- archived or unpublished collection: hidden from anon/student; active admin/super_admin can still inspect/manage archived and unpublished rows through the separate ALL policy.

The candidate SQL is not yet applied, so this matrix is a required test specification, not a claim of passing tests.


## Linked parent visibility

- Public/student collection linked to event with status `draft` or `unpublished` → collection and items hidden; signed URL denied.
- Public/student collection linked to event with any currently public event status (not `draft`/ `unpublished`) and no archive timestamp → may be listed; signed URL allowed if all other checks pass.
- Public/student collection linked to archived event → hidden/denied.
- Public/student collection linked to announcement not published, scheduled for the future, expired or archived → hidden/denied.
- Admin collection management can still inspect draft parent associations; delivery remains denied until parent is public.


## Deployment status — 2026-12-12

- `get-public-media-url` deployed to production as version 7 (`verify_jwt=false`). Collection-item public signing branch is now live.
- `get-member-media-url` deployed to production as version 1 (`verify_jwt=true`). It verifies the user's JWT and active profile before signing student/admin collection assets.
- Production inventory rechecked after deployment: both functions ACTIVE with expected JWT settings.
- Real asset signing tests remain pending until at least one collection object exists in Storage. Student/admin-only collections are not yet exposed in the public gallery UI; endpoint deployment alone does not make them browsable.


## Role-aware gallery integration — 2026-12-12

- Gallery now resolves the current active profile role before listing collections.
- Anonymous/no-profile: public only.
- Active student: public + student-visible collections.
- Active admin/super-admin: public + student + admin collections.
- Public assets use `get-public-media-url`; non-public assets use `get-member-media-url` (JWT verification enabled).
- Role changes refresh the collection list and detail access scope.
- Build/deploy verification for the UI update is pending the latest GitHub Actions run.
- Browser/device acceptance and actual signed URL delivery remain untested. Do not interpret successful compilation as proof of authorization behavior.
