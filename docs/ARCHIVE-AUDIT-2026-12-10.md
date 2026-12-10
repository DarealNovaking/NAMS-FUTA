# NAMS FUTA Digital Archive — Architecture & Admin Audit

**Audit date:** 10 December 2026  
**Repository:** `DarealNovaking/NAMS-FUTA`, branch `main`  
**Production database:** Supabase project `amswykapebeevhstmvii` (read-only inspection)  
**Audit scope:** Public archive routes, admin information architecture, upload controls, file handling, metadata, search/discovery, Storage buckets and policies, Edge Functions, and preservation readiness.

## Executive assessment

The archive has a useful first foundation, but its current content model is too narrow for the range of materials NAMS intends to preserve. It is currently a collection of separate administrative tables and upload forms, not yet a coherent archive-management workflow.

The core issue is not simply that more file extensions are needed. The system needs distinct content types, shared descriptive metadata, asset-to-record relationships, publication workflows, and public renderers that understand each asset type. The admin dashboard exposes many database-oriented modules, while staff need task-oriented workflows such as “Publish a write-up”, “Add a photo collection”, “Upload a document”, “Create an event”, and “Attach meeting minutes”.

**Recommendation:** keep the existing specialised institutional tables where they represent real entities (events, meetings, projects, administrations, alumni), but add a coherent general archive content layer and a reusable asset/attachment layer. Do not force every content item into the documents table or announcements table.

## 1. Live production baseline

### Database and archive content

Read-only SQL inspection found 23 public tables. Current live row counts for the primary archive collections:

| Collection | Live records |
|---|---:|
| Documents | 0 |
| Projects | 0 |
| Events | 0 |
| Media | 0 |
| Meetings | 0 |
| Announcements | 1 |
| Alumni | 0 |
| Administrations | 0 |
| Executives | 0 |
| Website files | 0 |
| Archive categories | 17 |

A direct count of `storage.objects` returned **0 objects**. Therefore, there is currently no live upload corpus to validate against. The 7 Storage buckets exist, but upload → record → public rendering has not yet been demonstrated with real content.

### Storage buckets

All seven live buckets are private:

| Bucket | Limit | Accepted MIME types | Intended role observed |
|---|---:|---|---|
| `archive-documents` | 50 MB | PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, TXT | Document library |
| `project-files` | 50 MB | PDF, DOC/DOCX, PPT/PPTX | No dedicated current upload workflow found |
| `gallery` | 10 MB | JPEG, PNG, WebP | Images, announcement/alumni images |
| `executive-photos` | 5 MB | JPEG, PNG, WebP | Executive profile images |
| `event-media` | 100 MB | JPEG, PNG, WebP, MP4, WebM | Event video and cover-image storage |
| `avatars` | 5 MB | JPEG, PNG, WebP | No clear archive admin/public workflow found |
| `website-files` | 50 MB | PDF, JPEG, PNG, WebP, TXT | Website-managed files; public workflow not found |

Storage policies currently give active admins and super-admins broad upload/read/update/delete access across all seven buckets. This is operationally convenient but does not enforce per-field or per-record object boundaries. Frontend MIME checks and labels are not a security boundary. Bucket-level MIME and size limits provide a second check, but not record-level authorization. Any policy redesign must preserve the current private-bucket and signed-URL model and be tested before production rollout.

## 2. High-priority functional gaps

### P0 — Media type and public rendering mismatch

1. `MediaCard` always uses the shared `PublicMedia` component, which renders an HTML `<img>`. A record with `media_type = video` therefore receives an image renderer instead of a video player.
2. Event cover images are uploaded to `event-media`, and the signed-media function supports `record_type = event`, but the public event listing/detail renderer does not call that path or display the cover image.
3. Media records are single-file records. There is no collection-level gallery workflow for a photo album, with ordered photos, captions, alt text, credits and a parent event/collection.
4. The media type selector offers `image`, `video`, `flyer`, and `other`, but the implementation only has image/video bucket semantics. “Other” has no matching file policy or public renderer. Flyers are treated as images without an explicit flyer presentation.
5. Public media does not expose a clear download/open-original action, video poster/thumbnail, transcript/caption, or file-level metadata.

**Required design:** separate image, video, and downloadable-file renderers; support media collections/albums; retain original file and add optional derived thumbnails/posters; require alt text for meaningful images and captions/credits where relevant.

### P0 — Write-ups have no proper content type

There is no dedicated general article/write-up table or publishing workflow. The closest substitutes are:
- announcement `content` (short news/notice use);
- project `abstract` (summary, not a full paper);
- event/meeting `description` (context field);
- About NAMS settings (site copy, not archive content).

This leaves institutional write-ups, reports intended to be read online, articles, explainers, historical notes, speeches, and long-form publications without a natural place. Staff may resort to putting everything in announcements or creating a PDF just to publish text.

**Required design:** add an editorial content type with title, slug, summary, rich body, author/creator, contributor, content category, subject tags, publication date, status, visibility, featured image, attachments, rights note, and optional source/citation. A write-up should be publishable as a responsive web page without requiring a file upload; it should also be possible to attach a PDF or other supporting files.

### P0 — Website files can be uploaded but do not have a public delivery path

The `website-files` admin module accepts a file and stores a row in `website_files`, but no public archive route or signed-file function branch for `website_files` was found. This module should either be explicitly restricted to internal website assets and renamed accordingly, or given a safe public/private delivery workflow. It should not be confused with public archive downloads.

### P1 — Documents are too narrowly defined for a general archive

The dedicated document manager accepts PDF, Word, PowerPoint, Excel and TXT only. It does not accept standalone image files, EPUB, CSV, RTF, ZIP packages, audio, or other formats. That may be correct for the *document library*, but it cannot be the universal ingest path for all archive material.

The `documents` table has useful academic fields (category, level, course, session, semester, year, tags, visibility, status, rights), but it has only one `file_path` and one `thumbnail_path`. It cannot natively represent a record with several attachments, a group of images, or a document with supplementary data. The thumbnail field has no upload control or public rendering workflow in the inspected admin/public code.

**Required design:** preserve a document-specific manager for documents, but support a reusable asset relation for multiple files and image previews. Decide supported file formats by collection policy, not by allowing every format in every upload field.

### P1 — Archive navigation and classification are inconsistent

- The `/library` and `/downloads` routes both query the same published public `documents` set without category filters. They are effectively duplicate collections.
- `/academics` and `/past-questions` use fixed category slugs; other categories are not generally browsable from the taxonomy.
- The database has 17 archive categories, including child categories such as Constitution, Policies, Minutes, Reports, Financial Records and Handover Notes. The public routes are hard-coded rather than generated from the category hierarchy.
- The “Website Files” category is not an equivalent public collection to the `website_files` table.
- The current category picker shows top-level visible categories and all child categories in a separate list; child visibility is not filtered in the same way as top-level visibility.
- “Digital Library” and “Downloads” have separate site settings for category names, but those settings are not used to constrain the public document queries.

**Required design:** make collection/category taxonomy the source of truth. Each collection should have an explicit mapping to content types and category IDs. Build browse pages from published categories and child categories; do not rely on duplicated hard-coded route filters.

### P1 — Search misses important content

The public search covers documents, projects, events, meetings and executives. It does not search announcements/write-ups, media, alumni or website files. The document search RPC searches title, description and filename only; it does not include tags, category names, course codes, authors, rights/source metadata or the eventual rich-text body. Search result links for projects return `#` rather than a project detail route. Meeting search is not explicitly constrained to public/published state in the client query and relies on RLS.

**Required design:** one unified search index/query across public archive content, with filters for content type, category, year/session, course, author and format. Add full-text search for write-up bodies and document metadata. Every result must have a real destination.

### P1 — Admin dashboard is database-oriented rather than staff-oriented

The dashboard groups raw modules (Documents, Event Documents, Meeting Documents, Media, Website Files, etc.) but does not provide a unified “Add archive item” workflow. A staff member has to know which table/module represents their content and which module to use for attachments.

A concrete count defect exists: the dashboard count request for the “Members” module queries a table named `members`, while the actual live table is `membership_records`. The module itself maps to `membership_records`, but the dashboard count uses the wrong table name and can display an incorrect count.

The generic module forms are schema-driven but too technical in places:
- raw lookup IDs and table relationships are exposed as module-specific choices;
- array values are entered as comma-separated strings;
- upload inputs show selected filenames but no real preview or video playback;
- action buttons are mostly icon-only;
- list views display the first four non-file columns, not a staff-friendly summary;
- upload success is not followed by a clear public preview/publish confirmation;
- some module descriptions use internal terminology rather than the staff task.

**Required design:** role-aware task dashboard with plain language, grouped by work:
1. Create content (write-up, document, image collection, video, event, meeting, project).
2. Organise the archive (collections/categories, courses, levels, sessions).
3. Manage institutional records (administrations, executives, alumni, membership).
4. Review and publish (drafts, scheduled, published, archived, needs attention).
5. System administration (admins, audit activity, locked identity, operational settings).

Each workflow should guide staff through content details, upload, classification, preview, visibility, and publication.

### P1 — Upload validation and reliability need stronger guarantees

- The generic upload UI checks MIME and size in the browser and the bucket checks MIME/size again. However, no file signature/magic-byte inspection or malware scanning workflow was found. MIME metadata alone does not prove that the bytes are the claimed format.
- The dedicated document manager allows 50 MB but uses the standard `.upload()` request. Current Supabase guidance says standard uploads are best suited to files up to 6 MB; larger files should use resumable uploads for reliability.
- There is no general multi-file upload, upload queue, progress indicator, retry/resume, or bulk ingest workflow.
- Generic module replacement cleanup errors are not surfaced as a staff-facing warning; the document manager does surface an old-file cleanup warning.
- Generic upload previews are absent.
- There is no explicit duplicate detection (hash/size/name) or duplicate warning.
- There is no preservation checksum recorded for an uploaded asset.
- The current file path uses a date and UUID, which is good for collision avoidance, but there is no stable asset record independent of the storage path.

**Required design:** central upload service with allowlisted MIME + extension, file signature checks where feasible, clear size limits, resumable uploads above 6 MB, progress/retry, generated previews, explicit orphan cleanup, duplicate detection, checksum capture, and a durable asset record. Never overwrite originals silently; replacement should create a new asset version and preserve the previous version or record a documented replacement event.

## 3. Metadata model recommended for the archive

Use a practical Dublin Core-inspired common metadata layer. Do not make every field mandatory; require only the fields necessary for the content type and use optional metadata where known.

### Shared descriptive metadata
- Title
- Summary/description
- Creator/author
- Contributor(s)
- Subject tags/keywords
- Content type/genre (write-up, minutes, policy, report, photo, video, poster, past question, project, etc.)
- Publication/creation date and date range where appropriate
- Publisher/issuing body (NAMS FUTA, committee, administration, department)
- Language
- Identifier/slug
- Source/provenance
- Rights/licence and permitted use
- Access rights/visibility (public, student, admin)
- Collection/category and parent collection
- Related event, meeting, administration, course, level, session or project

### Technical asset metadata
- Original filename
- Storage bucket and object path
- MIME type and verified format
- File size
- Checksum (SHA-256)
- Upload/ingest date and uploader
- Asset role (primary file, cover image, gallery image, attachment, poster, transcript)
- Image dimensions; video duration/resolution where available
- Derivative/thumbnail path and relation to original
- Version number and replacement history

This reflects DCMI's separation of descriptive terms such as title, creator, subject, description, date, type, format, identifier, language and rights. For long-term management, PREMIS/Digital Preservation Coalition guidance also points to technical and preservation metadata, fixity, and logged integrity checks.

## 4. Proposed content and collection architecture

### Staff-facing content types

| Staff task | Content type | Primary representation | Supporting assets |
|---|---|---|---|
| Publish a write-up/article | Editorial item | Rich web text | Featured image, PDF, references |
| Upload a PDF or office file | Document | File record + metadata | Cover/thumbnail, supplementary files |
| Add event photographs | Image collection | Album/gallery | Many images, captions, alt text |
| Publish a video | Video item | Video player + poster | Captions/transcript, thumbnail |
| Publish a flyer/poster | Image/publication | Image preview + accessible download | Original image/PDF |
| Preserve meeting records | Meeting + attachments | Meeting detail page | Notice, agenda, attendance, minutes, resolutions |
| Preserve event records | Event + attachments | Event detail page | Flyer, programme, photos, videos, report |
| Preserve student research | Project | Project detail page | Main report, appendices, datasets |
| Publish policy/constitution/report | Institutional document | Document detail/download | Related versions, adoption metadata |

### Recommended technical structure

1. **Keep specialised domain tables** for events, meetings, projects, administrations, executives, alumni and membership.
2. **Introduce a canonical archive item/content layer** for general editorial items and collection records that do not fit a specialised domain table.
3. **Introduce a reusable archive asset table**. Each asset gets its own ID, bucket/path, verified MIME, size, checksum, original filename, role, visibility, upload metadata and version. Link assets to content through explicit association rows rather than storing only a path string in one table column.
4. **Use explicit relationships** for event media, meeting attachments, project reports and write-up attachments. Avoid arbitrary polymorphic IDs without referential integrity if a typed association table can be used.
5. **Use collections and categories as taxonomy**, not separate hard-coded routes with overlapping result sets.
6. **Use one public rendering layer** that selects the right renderer from content/asset type and applies publication, visibility and archival checks before serving files.

This can be delivered incrementally. Existing documents and institutional tables should be migrated/bridged without breaking current routes or changing site identity.

## 5. Recommended upload policy matrix

| Upload context | Accepted formats | Initial product limit | Public presentation |
|---|---|---:|---|
| Archive document | PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, TXT; consider CSV/EPUB/RTF by collection need | 50 MB current cap; resumable above 6 MB | Metadata card + secure open/download |
| Standalone image | JPEG, PNG, WebP; consider TIFF as preservation master only if needed | 10 MB current cap | Responsive image, caption, alt text, original download where appropriate |
| Executive/alumni portrait | JPEG, PNG, WebP | 5 MB current cap | Cropped/optimised portrait + alt text |
| Event photo gallery | JPEG, PNG, WebP | 10 MB per image current cap | Album with ordered images, captions and event relation |
| Video | MP4, WebM | 100 MB current cap; evaluate larger/resumable workflow | Native video player, poster, captions/transcript |
| Event cover/poster | JPEG, PNG, WebP; PDF flyer may be a separate attachment | 10 MB image cap; PDF attachment in document bucket | Event card cover + accessible PDF download |
| Write-up | Rich text in database; optional PDF/DOCX attachment | Text length limits and attachment rules | Accessible article page + related attachments |
| Website/internal asset | Keep separate from public archive | 50 MB current cap | Admin/internal only unless deliberately published |

This matrix is a proposal, not a claim that every file type should be accepted. The final allowlist should be approved per collection and enforced by both server and Storage.

## 6. Preservation and trust requirements

- Keep the received original unchanged. Create web derivatives (resized images, video poster, extracted text) as separate assets linked to the original.
- Calculate SHA-256 at ingest and store it with the asset. Recheck periodically and log any mismatch.
- Maintain version/replacement history; never make a replacement indistinguishable from the original.
- Keep at least one independent backup/export outside the primary Storage project. A private bucket is access control, not a backup strategy.
- Capture provenance and rights statements. Do not publish materials merely because an administrator can upload them.
- Record upload, metadata edit, publish, unpublish, archive, restore, replacement and download events.
- Keep private materials private; signed URLs must only be issued after checking record publication, visibility, archive state, exact asset relationship and allowed asset role.
- Consider malware scanning for incoming documents and archives before publication.
- Provide accessible text alternatives: alt text for images, captions/transcripts for video, descriptive link names for files, and searchable text/metadata for scanned PDFs.

## 7. Implementation sequence

### Phase A — Fix current defects without schema disruption
- Fix Members dashboard count mapping.
- Fix video rendering (video player, not image tag).
- Display event cover images on event cards/details.
- Restore `get-public-file-url` source and runtime config to GitHub (the function is active in production but was absent from the repository tree at audit time).
- Clarify or remove unused/ambiguous media type “other”.
- Separate `/library` and `/downloads` category filters.
- Make category visibility consistent and make public collection pages use taxonomy IDs.
- Add public image previews for executive profiles and fix executive record listing/detail navigation.
- Add preview and upload error handling to generic upload forms.
- Use resumable uploads for document files larger than 6 MB.
- Ensure all function sources and deploy settings are version controlled.

### Phase B — Add complete archive content workflows
- Editorial/write-up content type with rich text and optional attachments.
- Multi-image gallery/album and event photo collection.
- Video content type with poster/captions/transcript.
- General asset attachment/version layer.
- Public website-file policy: either internal-only or a properly published public collection.
- Unified search across all public content types.

### Phase C — Rebuild admin information architecture
- Task-first dashboard and one “Add archive item” entry point.
- Guided forms that reveal fields based on selected content type.
- Upload queue with file preview, progress, validation, and clear errors.
- Draft → review → scheduled → published → archived workflow.
- Preview public page before publishing.
- Bulk upload/import for legacy collections.
- Staff-friendly archive management, not direct exposure of database table relationships.

### Phase D — Preservation, verification and rollout
- SHA-256 ingest fixity and scheduled integrity checks.
- Backup/restore drill and export manifest.
- File security scanning and content validation.
- End-to-end tests for every asset/content type.
- Mobile and low-bandwidth usability test.
- Controlled data migration with rollback plan.

## 8. Verification and limitations

### Verified in this audit
- Current repository head was inspected; 101 Git tree entries, not truncated.
- Public archive routes, search component, admin dashboard, generic admin module, dedicated document manager and relevant SQL migrations were reviewed.
- Live schema column inventory and primary collection counts were queried.
- Live bucket definitions and allowed MIME/size limits were queried.
- Live Storage object count returned zero.
- Live Storage object policies were inspected.
- Supabase security, performance and health advisors were queried. Security advisor returned one warning: leaked-password protection disabled (known Free-plan limitation from earlier project work). Performance advisor returned 76 unused-index INFO findings and 57 multiple-permissive-policy WARN findings; these are not automatically defects and should not be “fixed” by blind index/policy deletion. Health advisor returned no lints.
- Live Edge Function source was retrieved for `get-public-file-url` (ACTIVE v4, JWT verification disabled, record/path/public-status checks) and `get-public-media-url` (ACTIVE v6). The public-file function source was missing from GitHub at audit start and has now been restored to `supabase/functions/get-public-file-url/`.

### Not yet verified
- No real uploaded file exists in Storage, so file delivery, preview, video playback, download and replacement could not be proven end-to-end.
- No authenticated admin browser session was used; admin form save UX was inspected statically, not exercised.
- No actual mobile visual test was run.
- No production schema, RLS, Storage policy or existing content record was changed during this audit.

## 9. External references and research basis

- Dublin Core Metadata Initiative, *DCMI Metadata Terms*: https://www.dublincore.org/specifications/dublin-core/dcmi-terms/ — shared descriptive metadata vocabulary (title, creator, subject, description, date, type, format, identifier, language, rights).
- Digital Preservation Coalition, *Fixity and Checksums*: https://www.dpconline.org/handbook/technical-solutions-and-tools/fixity-and-checksums — ingest checksums, periodic verification and audit logging.
- Digital Preservation Coalition, *Metadata and Documentation*: https://www.dpconline.org/handbook/organisational-activities/metadata-and-documentation — preservation metadata supports discovery, management and future preservation actions.
- Library of Congress, *Data Integrity Management*: https://www.loc.gov/programs/digital-collections-management/inventory-and-custody/data-integrity-management/ — create fixity information early and maintain integrity-check records.
- Library of Congress, *Recommended Formats Statement*: https://www.loc.gov/preservation/resources/rfs/ — format selection should reflect long-term accessibility and collection policy.
- Supabase, *Storage Buckets*: https://supabase.com/docs/guides/storage/buckets/fundamentals — private/public access models and bucket restrictions.
- Supabase, *Storage Access Control*: https://supabase.com/docs/guides/storage/security/access-control — object-level policies and operation-specific permissions.
- Supabase, *Standard Uploads*: https://supabase.com/docs/guides/storage/uploads/standard-uploads — standard uploads are best suited to files up to 6 MB; larger uploads should use resumable uploads.
- Supabase, *Storage Permissions*: https://supabase.com/docs/guides/storage/security/permissions — permissions required for upload and overwrite operations.

---
**Audit conclusion:** NAMS has a working foundation for document records and selected institutional records, but it is not yet a complete multi-format digital archive. The most important next move is to fix the current render/upload mismatches, then introduce a general content + asset model and task-based admin workflows before large-scale content ingestion.


## 2026-12-11 implementation update — write-up publishing
The existing announcements table already contains the minimum fields needed for a basic article/write-up workflow (content, category, cover image, published flag, publish/expiry timestamps, archive state). A first implementation now reuses that table without schema changes: a formatted Markdown editor with preview, content-type categories, cover images, draft/published state, and schedule/expiry controls. The public news detail renders the article body and signed cover image; public listing/search exclude archived or not-yet-published/expired content. Remaining gaps are authorship display, excerpt/tags, revisions/approval, multi-image body galleries, and end-to-end browser/storage tests. See Master Handoff for exact verification status.
