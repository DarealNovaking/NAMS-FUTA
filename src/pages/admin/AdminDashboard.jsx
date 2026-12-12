import { useEffect, useMemo, useState } from 'react';
import { Activity, Bell, BookOpen, CalendarDays, ClipboardList, FileText, FolderOpen, LogOut, Search, ShieldCheck, Users, UserCog, Settings, PenLine, ImagePlus, ChevronDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { signOut } from '../../lib/auth';
import { siteHref } from '../../lib/paths';

const groups = [
  { label: 'Archive setup', items: [['Categories', 'archive-categories', FolderOpen], ['Academic levels', 'levels', BookOpen], ['Courses', 'courses', BookOpen], ['Academic sessions', 'sessions', CalendarDays], ['Semesters', 'semesters', CalendarDays], ['Website files', 'website-files', FileText]] },
  { label: 'Archive records', items: [['Documents', 'documents', FileText], ['Projects', 'projects', FolderOpen], ['Events', 'events', CalendarDays], ['Event documents', 'event-documents', FileText], ['Media', 'media', Activity], ['Media collections', 'media-collections', ImagePlus], ['Meetings', 'meetings', CalendarDays], ['Meeting documents', 'meeting-documents', FileText]] },
  { label: 'People & NAMS', items: [['Administrations', 'administrations', Users], ['Executives', 'executives', Users], ['Members', 'members', Users], ['Alumni', 'alumni', Users], ['Announcements', 'announcements', Bell]] },
  { label: 'Admin tools', items: [['Handover notes', 'handover', ClipboardList], ['Activity log', 'activity', Activity], ['Administrators', 'admins', UserCog], ['Site settings', 'settings', Settings]] }
];

const commonTasks = [
  { title: 'Publish a write-up', note: 'News, articles, notices and reports', path: '/admin/announcements', icon: PenLine, action: 'Write-up' },
  { title: 'Upload a document', note: 'PDFs, Word, PowerPoint and more', path: '/admin/documents', icon: FileText, action: 'Document' },
  { title: 'Add photos or videos', note: 'Create an album and upload multiple files', path: '/admin/media-collections', icon: ImagePlus, action: 'Gallery' },
  { title: 'Create an event', note: 'Add event details and a cover image', path: '/admin/events', icon: CalendarDays, action: 'Event' }
];

export default function AdminDashboard({ profile, onSignOut }) {
  const [counts, setCounts] = useState({});
  const [recent, setRecent] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showTools, setShowTools] = useState(false);
  const modules = useMemo(() => groups.flatMap((group) => group.items.map(([label, table, Icon]) => ({ label, table, Icon, group: group.label }))), []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!supabase) { if (active) setLoading(false); return; }
      const sourceNames = { members: 'membership_records', 'archive-categories': 'archive_categories', 'event-documents': 'event_documents', 'meeting-documents': 'meeting_documents', 'media-collections': 'media_collections', 'website-files': 'website_files' };\n      const tables = modules.map(({ table }) => ({ key: table, source: sourceNames[table] || table })).filter(({ key }) => !['handover', 'settings', 'admins', 'activity'].includes(key));
      const results = await Promise.all(tables.map(async ({ key, source }) => [key, await supabase.from(source).select('id', { count: 'exact', head: true })]));
      const next = Object.fromEntries(results.map(([key, result]) => [key, result.count ?? 0]));
      const logs = await supabase.from('activity_logs').select('id,action,resource_type,resource_id,metadata,created_at').order('created_at', { ascending: false }).limit(5);
      if (active) { setCounts(next); setRecent(logs.data || []); setLoading(false); }
    })();
    return () => { active = false; };
  }, [modules]);

  async function logout() { await signOut(); onSignOut(); }
  const filteredGroups = groups.map((group) => ({ ...group, items: group.items.filter(([label, table]) => `${label} ${table} ${group.label}`.toLowerCase().includes(query.trim().toLowerCase())) })).filter((group) => group.items.length);
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0);

  return <main className="admin-shell admin-home">
    <header className="admin-home-head">
      <div><p className="eyebrow">NAMS FUTA · ADMIN</p><h1>What would you like to do?</h1><p>Choose a task below. You can manage existing records or update archive settings from the other tools.</p></div>
      <div className="admin-home-account"><span><ShieldCheck size={15}/>{profile?.full_name || profile?.username || 'Administrator'}</span><button className="admin-logout" onClick={logout}><LogOut size={16}/> Sign out</button></div>
    </header>

    <section className="admin-simple-tasks" aria-label="Common tasks">
      {commonTasks.map(({ title, note, path, icon: Icon }) => <a href={siteHref(path)} className="admin-simple-task" key={path}><span className="admin-simple-icon"><Icon size={21}/></span><span className="admin-simple-copy"><strong>{title}</strong><small>{note}</small></span><span className="admin-simple-arrow">→</span></a>)}
    </section>

    <section className="admin-manage-section">
      <div className="admin-simple-section-head"><div><p className="eyebrow">MANAGE EXISTING CONTENT</p><h2>Open a section</h2></div><span>{loading ? 'Loading counts…' : 'Counts shown where available'}</span></div>
      <div className="admin-manage-grid">
        <a href={siteHref('/admin/documents')}><FileText size={18}/><span><strong>Documents</strong><small>{counts.documents ?? '—'} records</small></span></a>
        <a href={siteHref('/admin/announcements')}><PenLine size={18}/><span><strong>Write-ups</strong><small>{counts.announcements ?? '—'} records</small></span></a>
        <a href={siteHref('/admin/media-collections')}><ImagePlus size={18}/><span><strong>Photo & video albums</strong><small>{counts['media-collections'] ?? '—'} collections</small></span></a>
        <a href={siteHref('/admin/events')}><CalendarDays size={18}/><span><strong>Events</strong><small>{counts.events ?? '—'} records</small></span></a>
      </div>
    </section>

    <section className="admin-tools-section">
      <button className="admin-tools-toggle" type="button" aria-expanded={showTools} onClick={() => setShowTools(value => !value)}><span><Settings size={18}/><span><strong>More admin tools</strong><small>Categories, courses, people, settings, permissions and activity</small></span></span><ChevronDown className={showTools ? 'is-open' : ''} size={19}/></button>
      {showTools && <div className="admin-tools-content">
        <label className="admin-command-bar" role="search"><Search size={18}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search admin tools…" aria-label="Search admin tools"/></label>
        {filteredGroups.map((group) => <div className="admin-tools-group" key={group.label}><h3>{group.label}</h3><div>{group.items.map(([label, table, Icon]) => <a href={siteHref(`/admin/${table}`)} key={table}><Icon size={17}/><span>{label}</span><small>{counts[table] ?? (['handover','settings','admins','activity'].includes(table) ? 'Tools' : '—')}</small></a>)}</div></div>)}
        {!filteredGroups.length && <p className="admin-tools-empty">No tools match that search.</p>}
      </div>}
    </section>

    <section className="admin-recent-section">
      <div className="admin-simple-section-head"><div><p className="eyebrow">RECENT CHANGES</p><h2>Latest activity</h2></div><a href={siteHref('/admin/activity')}>View activity log →</a></div>
      {recent.length ? <div className="admin-recent-list">{recent.map(log => <div key={log.id}><Activity size={16}/><span><strong>{log.action || 'Activity'}</strong><small>{log.metadata?.title || log.resource_type || 'Archive'} · {new Date(log.created_at).toLocaleString()}</small></span></div>)}</div> : <p className="admin-recent-empty">No recent activity to show.</p>}
    </section>
  </main>;
}
