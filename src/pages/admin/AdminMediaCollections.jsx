import { useEffect, useMemo, useState } from 'react';
import { Archive, ImagePlus, Loader2, Pencil, Plus, RotateCcw, Search, Upload, Video, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getCurrentProfile } from '../../lib/auth';
import { uploadStorageFileResumable } from '../../lib/resumableStorageUpload';

const EMPTY = { title: '', slug: '', description: '', category: '', year: '', visibility: 'public', published: false, event_id: '', announcement_id: '', cover_asset_id: '' };
const MAX_IMAGE = 10 * 1024 * 1024;
const MAX_VIDEO = 100 * 1024 * 1024;
const TUS_THRESHOLD = 6 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/webm'];

const slugify = (value) => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 200);
const safeName = (value) => String(value || 'file').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-');
const bytes = (value) => value ? `${(value / 1024 / 1024).toFixed(1)} MB` : '—';

export default function AdminMediaCollections() {
  const [collections, setCollections] = useState([]);
  const [items, setItems] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState({});
  const [itemEdits, setItemEdits] = useState({});
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  async function load() {
    if (!supabase) { setError('Supabase is not configured.'); setLoading(false); return; }
    setLoading(true);
    const [c, i, e, a, p] = await Promise.all([
      supabase.from('media_collections').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('media_collection_items').select('*').order('display_order', { ascending: true }),
      supabase.from('events').select('id,title,status').order('created_at', { ascending: false }).limit(200),
      supabase.from('announcements').select('id,title,published').order('created_at', { ascending: false }).limit(200),
      getCurrentProfile(),
    ]);
    const firstError = [c, i, e, a].find((result) => result.error);
    if (firstError) setError(firstError.error.message);
    else {
      setCollections(c.data || []);
      setItems(i.data || []);
      setEvents(e.data || []);
      setAnnouncements(a.data || []);
      setProfile(p.profile || null);
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return collections;
    return collections.filter((row) => [row.title, row.slug, row.description, row.category, row.year, row.visibility].filter(Boolean).join(' ').toLowerCase().includes(needle));
  }, [collections, query]);

  function openCreate() {
    setEditing(null); setForm(EMPTY); setFiles([]); setProgress({}); setItemEdits({}); setError(''); setNotice(''); setShow(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ title: row.title || '', slug: row.slug || '', description: row.description || '', category: row.category || '', year: row.year ?? '', visibility: row.visibility || 'public', published: Boolean(row.published), event_id: row.event_id || '', announcement_id: row.announcement_id || '', cover_asset_id: row.cover_asset_id || '' });
    setFiles([]); setProgress({}); setItemEdits(Object.fromEntries(items.filter((item) => item.collection_id === row.id).map((item) => [item.id, { caption: item.caption || '', alt_text: item.alt_text || '', creator_credit: item.creator_credit || '', rights_note: item.rights_note || '' }]))); setError(''); setNotice(''); setShow(true);
  }

  function chooseFiles(event) {
    const selected = Array.from(event.target.files || []);
    const invalid = selected.find((file) => {
      const video = VIDEO_TYPES.includes(file.type);
      return (!video && !IMAGE_TYPES.includes(file.type)) || file.size > (video ? MAX_VIDEO : MAX_IMAGE);
    });
    if (invalid) {
      setError(`Unsupported file or size: ${invalid.name}. Images: JPG/PNG/WebP up to 10 MB; videos: MP4/WebM up to 100 MB.`);
      event.target.value = '';
      return;
    }
    setError('');
    setFiles((current) => [...current, ...selected]);
    event.target.value = '';
  }

  function removeQueuedFile(index) {
    setFiles((current) => current.filter((_, i) => i !== index));
  }

  async function uploadOne(file, collectionId, displayOrder) {
    const isVideo = VIDEO_TYPES.includes(file.type);
    const bucket = isVideo ? 'event-media' : 'gallery';
    const path = `collections/${collectionId}/${crypto.randomUUID()}-${safeName(file.name)}`;
    if (file.size > TUS_THRESHOLD) {
      await uploadStorageFileResumable({ bucket, path, file, onProgress: (value) => setProgress((current) => ({ ...current, [file.name]: value })) });
    } else {
      const uploaded = await supabase.storage.from(bucket).upload(path, file, { upsert: false, contentType: file.type, cacheControl: '3600' });
      if (uploaded.error) throw uploaded.error;
      setProgress((current) => ({ ...current, [file.name]: 100 }));
    }
    const inserted = await supabase.from('media_collection_items').insert({
      collection_id: collectionId,
      storage_bucket: bucket,
      file_path: path,
      original_file_name: file.name,
      mime_type: file.type,
      file_size: file.size,
      media_type: isVideo ? 'video' : 'image',
      alt_text: isVideo ? null : file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
      display_order: displayOrder,
    }).select().single();
    if (inserted.error) {
      await supabase.storage.from(bucket).remove([path]);
      throw inserted.error;
    }
    return inserted.data;
  }

  async function save(event) {
    event.preventDefault();
    setError(''); setNotice('');
    if (!form.title.trim()) { setError('Collection title is required.'); return; }
    if (!supabase) { setError('Supabase is not configured.'); return; }
    setSaving(true); setProgress({});
    let collectionId = editing?.id;
    let added = 0;
    try {
      const desiredPublished = Boolean(form.published);
      const payload = {
        title: form.title.trim(),
        slug: (form.slug.trim() || slugify(form.title)).replace(/^-|-$/g, ''),
        description: form.description.trim() || null,
        category: form.category.trim() || null,
        year: form.year ? Number(form.year) : null,
        visibility: form.visibility,
        published: files.length ? false : desiredPublished,
        event_id: form.event_id || null,
        announcement_id: form.announcement_id || null,
        cover_asset_id: form.cover_asset_id || null,
      };
      let saved;
      if (editing) saved = await supabase.from('media_collections').update(payload).eq('id', editing.id).select().single();
      else saved = await supabase.from('media_collections').insert({ ...payload, created_by: profile?.id || null }).select().single();
      if (saved.error) throw saved.error;
      collectionId = saved.data.id;
      if (editing) {
        for (const item of items.filter((asset) => asset.collection_id === collectionId)) {
          const metadata = itemEdits[item.id];
          if (!metadata) continue;
          const updated = await supabase.from('media_collection_items').update({ caption: metadata.caption || null, alt_text: metadata.alt_text || null, creator_credit: metadata.creator_credit || null, rights_note: metadata.rights_note || null }).eq('id', item.id);
          if (updated.error) throw updated.error;
        }
      }

      const existing = items.filter((item) => item.collection_id === collectionId);
      let order = existing.reduce((max, item) => Math.max(max, Number(item.display_order) || 0), -1) + 1;
      for (let index = 0; index < files.length; index += 1) {
        try {
          const inserted = await uploadOne(files[index], collectionId, order++);
          added += 1;
          if (!payload.cover_asset_id && !existing.length && added === 1) {
            const cover = await supabase.from('media_collections').update({ cover_asset_id: inserted.id }).eq('id', collectionId);
            if (cover.error) setNotice(`Asset uploaded, but the cover image could not be set: ${cover.error.message}`);
          }
          setFiles(files.slice(index + 1));
        } catch (uploadError) {
          setFiles(files.slice(index));
          throw new Error(`Collection saved; ${added} file(s) uploaded. Remaining upload stopped at ${files[index].name}: ${uploadError.message}`);
        }
      }

      if (files.length) {
        const publish = await supabase.from('media_collections').update({ published: desiredPublished }).eq('id', collectionId);
        if (publish.error) throw publish.error;
      }
      setNotice(added ? `Collection saved and ${added} asset(s) added.` : 'Collection saved.');
      setShow(false); setFiles([]); await load();
    } catch (err) {
      setError(err?.message || 'Could not save media collection.');
      if (collectionId) {
        setNotice('The collection record has been kept. Resolve the upload issue and edit the collection to continue; existing assets were not deleted.');
      }
    } finally {
      setSaving(false);
    }
  }

  async function archive(row) {
    const result = await supabase.from('media_collections').update({ archived_at: new Date().toISOString(), archived_by: profile?.id || null, published: false }).eq('id', row.id);
    if (result.error) setError(result.error.message);
    else { setNotice('Collection archived. Its assets remain in Storage.'); await load(); }
  }

  async function restore(row) {
    const result = await supabase.from('media_collections').update({ archived_at: null, archived_by: null, published: false }).eq('id', row.id);
    if (result.error) setError(result.error.message);
    else { setNotice('Collection restored as an unpublished draft.'); await load(); }
  }

  async function openAsset(item) {
    const result = await supabase.storage.from(item.storage_bucket).createSignedUrl(item.file_path, 300, { download: false });
    if (result.error) setError(result.error.message);
    else window.open(result.data.signedUrl, '_blank', 'noopener,noreferrer');
  }

  function close() { if (!saving) { setShow(false); setFiles([]); } }

  return <main className="admin-shell">
    <header className="admin-crud-head">
      <div><p className="eyebrow">MEDIA COLLECTIONS</p><h1>Gallery collections</h1><p>Group event photos, flyers and videos into ordered albums with captions, credits and publication controls.</p></div>
      <button className="admin-primary" onClick={openCreate}><Plus size={17}/> New collection</button>
    </header>
    <div className="admin-toolbar"><label className="admin-search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search collections, category, year…"/></label><span>{filtered.length} collections</span></div>
    {error && <div className="form-error admin-error" role="alert">{error}</div>}
    {notice && <div className="admin-notice" role="status">{notice}</div>}
    {loading ? <div className="admin-empty"><Loader2 size={18} className="spin"/> Loading collections…</div> : filtered.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Collection</th><th>Assets</th><th>Visibility</th><th>Publishing</th><th>Actions</th></tr></thead><tbody>{filtered.map((row) => {
      const count = items.filter((item) => item.collection_id === row.id).length;
      return <tr key={row.id}><td><strong>{row.title}</strong><small>{row.category || 'Uncategorised'}{row.year ? ` · ${row.year}` : ''}</small></td><td>{count} file(s)</td><td>{row.visibility}</td><td><span className={`status-pill ${row.archived_at ? 'status-archived' : row.published ? 'status-published' : 'status-draft'}`}>{row.archived_at ? 'archived' : row.published ? 'published' : 'draft'}</span></td><td><div className="admin-row-actions"><button title="Edit collection" onClick={() => openEdit(row)}><Pencil size={15}/></button>{row.archived_at ? <button title="Restore collection" onClick={() => restore(row)}><RotateCcw size={15}/></button> : <button title="Archive collection" onClick={() => archive(row)}><Archive size={15}/></button>}</div></td></tr>;
    })}</tbody></table></div> : <div className="admin-empty"><ImagePlus size={20}/><p>No collections yet. Create the first album when you are ready.</p></div>}

    {show && <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="collection-modal-title">
        <div className="admin-modal-head"><div><p className="eyebrow">ARCHIVE MEDIA</p><h2 id="collection-modal-title">{editing ? 'Edit collection' : 'Create collection'}</h2></div><button type="button" onClick={close} disabled={saving} aria-label="Close"><X size={18}/></button></div>
        <form onSubmit={save}>
          <div className="admin-form-grid">
            <label>Collection title<input required value={form.title} onChange={(event) => setForm((v) => ({ ...v, title: event.target.value, slug: v.slug ? v.slug : slugify(event.target.value) }))}/></label>
            <label>Visibility<select value={form.visibility} onChange={(event) => setForm((v) => ({ ...v, visibility: event.target.value }))}><option value="public">Everyone</option><option value="student">Signed-in students</option><option value="admin">Administrators only</option></select></label>
            <label className="admin-span-all admin-main-file-input">Add photos, flyers or videos<input type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={chooseFiles}/><small>Select one or more files. Images up to 10 MB each; videos up to 100 MB each. Larger files resume if interrupted.</small></label>
            <details className="admin-advanced-details admin-span-all">
              <summary>More album details (optional) <span>Category, year, description and links</span></summary>
              <div className="admin-form-grid">
                <label>URL slug<input value={form.slug} onChange={(event) => setForm((v) => ({ ...v, slug: slugify(event.target.value) }))}/></label>
                <label>Category<input value={form.category} onChange={(event) => setForm((v) => ({ ...v, category: event.target.value }))} placeholder="e.g. Freshers, Congress, Excursion"/></label>
                <label>Year<input type="number" min="1900" max="2200" value={form.year} onChange={(event) => setForm((v) => ({ ...v, year: event.target.value }))}/></label>
                <label>Linked event<select value={form.event_id} onChange={(event) => setForm((v) => ({ ...v, event_id: event.target.value }))}><option value="">No linked event</option>{events.map((row) => <option key={row.id} value={row.id}>{row.title}</option>)}</select></label>
                <label>Linked announcement<select value={form.announcement_id} onChange={(event) => setForm((v) => ({ ...v, announcement_id: event.target.value }))}><option value="">No linked announcement</option>{announcements.map((row) => <option key={row.id} value={row.id}>{row.title}</option>)}</select></label>
                <label className="admin-span-all">Description<textarea rows="3" value={form.description} onChange={(event) => setForm((v) => ({ ...v, description: event.target.value }))}/></label>
              </div>
            </details>
          </div>
          {files.length > 0 && <div className="collection-upload-queue"><strong>{files.length} file(s) queued</strong>{files.map((file, index) => <div key={`${file.name}-${file.lastModified}-${index}`}><span>{VIDEO_TYPES.includes(file.type) ? <Video size={15}/> : <ImagePlus size={15}/>} {file.name} · {bytes(file.size)}</span><small>{progress[file.name] ?? 0}%</small><button type="button" onClick={() => removeQueuedFile(index)} disabled={saving} aria-label={`Remove ${file.name}`}><X size={14}/></button></div>)}</div>}
          {editing && items.filter((item) => item.collection_id === editing.id).length > 0 && <details className="admin-advanced-details"><summary>Manage existing files <span>Preview, captions, credits and cover image</span></summary><strong>Existing assets · captions and rights</strong>{items.filter((item) => item.collection_id === editing.id).map((item) => <div className="collection-item-edit" key={item.id}><div className="collection-item-edit-head"><span>{item.original_file_name || item.file_path} · {item.media_type} · {bytes(item.file_size)}</span><button type="button" className="admin-secondary" onClick={() => openAsset(item)}>Preview</button></div><div className="admin-form-grid"><label>Caption<input value={itemEdits[item.id]?.caption ?? ''} onChange={(event) => setItemEdits((current) => ({ ...current, [item.id]: { ...current[item.id], caption: event.target.value } }))}/></label><label>Alt text<input value={itemEdits[item.id]?.alt_text ?? ''} onChange={(event) => setItemEdits((current) => ({ ...current, [item.id]: { ...current[item.id], alt_text: event.target.value } }))}/></label><label>Creator credit<input value={itemEdits[item.id]?.creator_credit ?? ''} onChange={(event) => setItemEdits((current) => ({ ...current, [item.id]: { ...current[item.id], creator_credit: event.target.value } }))}/></label><label>Rights note<input value={itemEdits[item.id]?.rights_note ?? ''} onChange={(event) => setItemEdits((current) => ({ ...current, [item.id]: { ...current[item.id], rights_note: event.target.value } }))}/></label></div></div>)}
            <label className="admin-field-block">Cover image<select value={form.cover_asset_id} onChange={(event) => setForm((v) => ({ ...v, cover_asset_id: event.target.value }))}><option value="">Use first asset automatically</option>{items.filter((item) => item.collection_id === editing.id).map((item) => <option key={item.id} value={item.id}>{item.original_file_name || item.file_path}</option>)}</select></label>
          </details>}
          <label className="admin-publish-toggle"><input type="checkbox" checked={Boolean(form.published)} onChange={(event) => setForm((v) => ({ ...v, published: event.target.checked }))}/> Publish collection after all queued uploads finish</label>
          <div className="admin-modal-actions"><button type="button" className="admin-secondary" onClick={close} disabled={saving}>Cancel</button><button className="admin-primary" disabled={saving}>{saving ? <><Loader2 size={16} className="spin"/> Saving…</> : <><Upload size={16}/> Save collection</>}</button></div>
        </form>
      </div>
    </div>}
  </main>;
}
