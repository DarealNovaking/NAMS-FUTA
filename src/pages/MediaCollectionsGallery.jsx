import { useEffect, useState } from 'react';
import { ArrowLeft, ImagePlus, Loader2, LockKeyhole } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getCurrentProfile } from '../lib/auth';
import { siteHref } from '../lib/paths';

export default function MediaCollectionsGallery({ slug }) {
  const [viewerRole, setViewerRole] = useState(null);
  const [roleReady, setRoleReady] = useState(false);
  const [state, setState] = useState({ loading: true, collections: [], items: [], legacy: [], collection: null, error: '' });

  useEffect(() => {
    if (!supabase) { setRoleReady(true); return undefined; }
    let active = true;
    const applyProfile = (profile) => {
      if (!active) return;
      setViewerRole(profile?.is_active && ['student', 'admin', 'super_admin'].includes(profile.role) ? profile.role : null);
      setRoleReady(true);
    };
    getCurrentProfile().then(({ profile }) => applyProfile(profile));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setRoleReady(false);
      const userId = session?.user?.id;
      if (!userId) { applyProfile(null); return; }
      // Defer the profile query until the auth callback releases its internal lock.
      setTimeout(async () => {
        const { data, error } = await supabase.from('profiles')
          .select('id, username, full_name, role, is_active').eq('id', userId).maybeSingle();
        applyProfile(error ? null : data);
      }, 0);
    });
    return () => { active = false; listener?.subscription?.unsubscribe(); };
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) { if (active) setState({ loading: false, collections: [], items: [], legacy: [], collection: null, error: 'Archive service is unavailable.' }); return; }
      if (!roleReady) return;
      const allowedVisibility = viewerRole === 'admin' || viewerRole === 'super_admin'
        ? ['public', 'student', 'admin']
        : viewerRole === 'student' ? ['public', 'student'] : ['public'];
      try {
        if (slug) {
          const found = await supabase.from('media_collections').select('*')
            .eq('slug', slug).eq('published', true).in('visibility', allowedVisibility)
            .is('archived_at', null).maybeSingle();
          if (found.error) throw found.error;
          if (!found.data) throw new Error('This collection is not available to this account.');
          const assets = await supabase.from('media_collection_items').select('*')
            .eq('collection_id', found.data.id).order('display_order', { ascending: true });
          if (assets.error) throw assets.error;
          if (active) setState({ loading: false, collections: [], items: assets.data || [], legacy: [], collection: found.data, error: '' });
          return;
        }
        const [collections, legacy] = await Promise.all([
          supabase.from('media_collections').select('*').eq('published', true)
            .in('visibility', allowedVisibility).is('archived_at', null)
            .order('year', { ascending: false }).order('created_at', { ascending: false }).limit(100),
          supabase.from('media').select('*').eq('visibility', 'public').is('archived_at', null)
            .order('created_at', { ascending: false }).limit(100),
        ]);
        if (collections.error) throw collections.error;
        if (legacy.error) throw legacy.error;
        const ids = (collections.data || []).map((row) => row.id);
        const assets = ids.length ? await supabase.from('media_collection_items').select('*')
          .in('collection_id', ids).order('display_order', { ascending: true }) : { data: [], error: null };
        if (assets.error) throw assets.error;
        if (active) setState({ loading: false, collections: collections.data || [], items: assets.data || [], legacy: legacy.data || [], collection: null, error: '' });
      } catch (error) {
        if (active) setState({ loading: false, collections: [], items: [], legacy: [], collection: null, error: error.message || 'Could not load the gallery.' });
      }
    }
    load();
    return () => { active = false; };
  }, [slug, viewerRole, roleReady]);

  if (!roleReady || state.loading) return <section className="archive-page container"><div className="empty-state"><Loader2 className="spin" size={20}/><div><h3>Loading gallery…</h3><p>Checking account access and retrieving published collections.</p></div></div></section>;
  if (state.error) return <section className="archive-page container"><div className="empty-state"><div><h3>{state.error}</h3><p>Some collections are restricted to active NAMS members. Sign in with an eligible account to view them.</p></div></div></section>;

  const accessLabel = viewerRole === 'student' ? 'MEMBER ACCESS' : ['admin', 'super_admin'].includes(viewerRole) ? 'ADMIN ACCESS' : 'PUBLIC GALLERY';

  if (slug && state.collection) {
    return <section className="content-page container detail-page">
      <a className="text-link" href={siteHref('/gallery')}><ArrowLeft size={15}/> All gallery collections</a>
      <div className="detail-header"><p className="eyebrow">{state.collection.category || 'NAMS FUTA GALLERY'}{state.collection.year ? ` · ${state.collection.year}` : ''} · {accessLabel}</p><h2>{state.collection.title}</h2>{state.collection.description && <p>{state.collection.description}</p>}</div>
      {state.items.length ? <div className="collection-public-grid">{state.items.map((item) => <CollectionAsset key={item.id} item={item} collection={state.collection}/>)}</div> : <div className="empty-state"><ImagePlus size={20}/><div><h3>No published assets yet.</h3><p>This collection does not contain any visible media.</p></div></div>}
    </section>;
  }

  const grouped = state.collections.map((collection) => ({ ...collection, assets: state.items.filter((item) => item.collection_id === collection.id) }));
  return <section className="archive-page container">
    <div className="gallery-section-head"><p className="eyebrow">{accessLabel}</p><h2>Media collections</h2>{viewerRole ? <p><LockKeyhole size={14}/> Your account can view collections shared with your role.</p> : <p>Sign in with an active student account to access member collections.</p>}</div>
    {grouped.length > 0 && <div className="collection-public-grid">{grouped.map((collection) => <a className="collection-public-card" key={collection.id} href={siteHref(`/gallery/${collection.slug}`)}><div className="collection-public-cover">{collection.assets[0] ? <CollectionAsset item={collection.assets[0]} collection={collection} compact/> : <ImagePlus size={24}/>}</div><div className="collection-public-copy"><span>{collection.category || 'NAMS FUTA'}{collection.year ? ` · ${collection.year}` : ''}{collection.visibility !== 'public' ? ' · MEMBERS' : ''}</span><h2>{collection.title}</h2>{collection.description && <p>{collection.description}</p>}<small>{collection.assets.length} item(s) · Open collection →</small></div></a>)}</div>}
    {state.legacy.length > 0 && <><div className="gallery-section-head"><p className="eyebrow">ARCHIVE</p><h2>Earlier media uploads</h2></div><div className="media-grid">{state.legacy.map((item) => <LegacyAsset key={item.id} item={item}/>)}</div></>}
    {!grouped.length && !state.legacy.length && <div className="empty-state"><ImagePlus size={20}/><div><h3>No published media yet.</h3><p>New photo and video collections will appear here when the archive team publishes them.</p></div></div>}
  </section>;
}

function CollectionAsset({ item, collection, compact = false }) {
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    const endpoint = collection.visibility === 'public' ? 'get-public-media-url' : 'get-member-media-url';
    supabase?.functions.invoke(endpoint, { body: { record_type: 'collection_item', record_id: item.id, collection_id: collection.id, bucket: item.storage_bucket, path: item.file_path, expires_in: 1800 } }).then(({ data, error }) => {
      if (!active) return;
      if (error || !data?.url) setFailed(true);
      else setUrl(data.url);
    });
    return () => { active = false; };
  }, [item.id, item.file_path, item.storage_bucket, collection.id, collection.visibility]);
  const label = item.alt_text || item.caption || item.original_file_name || collection.title;
  if (failed) return <div className="collection-asset-placeholder"><ImagePlus size={18}/><span>Preview unavailable</span></div>;
  if (!url) return <div className="collection-asset-placeholder"><Loader2 className="spin" size={18}/><span>Loading media…</span></div>;
  return item.media_type === 'video'
    ? <video className={compact ? 'collection-asset-media is-compact' : 'collection-asset-media'} src={url} controls={!compact} muted={compact} playsInline preload="metadata" aria-label={label}/>
    : <img className={compact ? 'collection-asset-media is-compact' : 'collection-asset-media'} src={url} alt={label} loading="lazy"/>;
}

function LegacyAsset({ item }) {
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  const bucket = item.media_type === 'video' ? 'event-media' : 'gallery';
  useEffect(() => {
    let active = true;
    supabase?.functions.invoke('get-public-media-url', { body: { record_type: 'media', record_id: item.id, bucket, path: item.file_path, expires_in: 1800 } }).then(({ data, error }) => {
      if (!active) return;
      if (error || !data?.url) setFailed(true); else setUrl(data.url);
    });
    return () => { active = false; };
  }, [item.id, item.file_path, bucket]);
  return <article className="media-card">{url ? item.media_type === 'video' ? <video className="archive-media-image" src={url} controls playsInline preload="metadata"/> : <img className="archive-media-image" src={url} alt={item.title || 'NAMS media'} loading="lazy"/> : <div className="media-placeholder">{failed ? <ImagePlus size={18}/> : <Loader2 size={18} className="spin"/>}</div>}<div><strong>{item.title || 'Event media'}</strong><span>{item.category || item.media_type || 'Media'}</span></div></article>;
}
