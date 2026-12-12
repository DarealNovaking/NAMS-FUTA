import { useEffect, useMemo, useState } from 'react';
import { Activity, Bell, BookOpen, CalendarDays, ClipboardList, FileText, FolderOpen, LogOut, Search, ShieldCheck, Users, UserCog, Settings, PenLine, ImagePlus, ChevronDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { signOut } from '../../lib/auth';
import { siteHref } from '../../lib/paths';
const groups = [
 {label:'Archive setup',items:[['Categories','archive-categories',FolderOpen],['Academic levels','levels',BookOpen],['Courses','courses',BookOpen],['Academic sessions','sessions',CalendarDays],['Semesters','semesters',CalendarDays],['Website files','website-files',FileText]]},
 {label:'Archive records',items:[['Documents','documents',FileText],['Projects','projects',FolderOpen],['Events','events',CalendarDays],['Event documents','event-documents',FileText],['Media','media',Activity],['Meetings','meetings',CalendarDays],['Meeting documents','meeting-documents',FileText]]},
 {label:'People & updates',items:[['Administrations','administrations',Users],['Executives','executives',Users],['Members','members',Users],['Alumni','alumni',Users],['Announcements','announcements',Bell]]},
 {label:'Administration',items:[['Handover','handover',ClipboardList],['Activity log','activity',Activity],['Admin accounts','admins',UserCog],['Site settings','settings',Settings]]}
];
const quickTasks=[
 {title:'Upload a document',description:'PDFs, past questions, notes and other files',href:'/admin/documents',Icon:FileText,action:'Upload'},
 {title:'Publish a write-up',description:'News, notices, articles and reports',href:'/admin/announcements',Icon:PenLine,action:'Write'},
 {title:'Add photos or videos',description:'Create an album and add multiple files',href:'/admin/media-collections',Icon:ImagePlus,action:'Add media'},
 {title:'Create an event',description:'Add event details and dates',href:'/admin/events',Icon:CalendarDays,action:'Create'}
];
export default function AdminDashboard({profile,onSignOut}){
 const [counts,setCounts]=useState({}),[recent,setRecent]=useState([]),[query,setQuery]=useState(''),[loading,setLoading]=useState(true);
 const modules=useMemo(()=>groups.flatMap(group=>group.items.map(([label,table,Icon])=>({label,table,Icon,group:group.label}))),[]);
 useEffect(()=>{let active=true;(async()=>{if(!supabase){if(active)setLoading(false);return;}const sourceNames={members:'membership_records','archive-categories':'archive_categories','event-documents':'event_documents','meeting-documents':'meeting_documents','website-files':'website_files'};const tables=modules.map(({table})=>({key:table,source:sourceNames[table]||table})).filter(({key})=>!['handover','settings','admins','activity'].includes(key));const results=await Promise.all(tables.map(async({key,source})=>[key,await supabase.from(source).select('id',{count:'exact',head:true})]));const next=Object.fromEntries(results.map(([key,result])=>[key,result.count??0]));const logs=await supabase.from('activity_logs').select('id,action,resource_type,resource_id,metadata,created_at').order('created_at',{ascending:false}).limit(5);if(active){setCounts(next);setRecent(logs.data||[]);setLoading(false);}})();return()=>{active=false;}},[modules]);
 async function logout(){await signOut();onSignOut();}
 const needle=query.trim().toLowerCase();
 const filteredGroups=groups.map(group=>({...group,items:group.items.filter(([label,table])=>`${label} ${table} ${group.label}`.toLowerCase().includes(needle))})).filter(group=>group.items.length);
 const taskMatches=quickTasks.filter(task=>`${task.title} ${task.description}`.toLowerCase().includes(needle));
 return <main className="admin-shell admin-home">
  <header className="admin-home-head"><div><p className="eyebrow">NAMS FUTA · ADMIN</p><h1>What do you need to do?</h1><p>Choose a task below. You don't need to understand the archive system to use it.</p></div><div className="admin-home-account"><span><ShieldCheck size={15}/>{profile?.full_name||profile?.username||'Administrator'}</span><button className="admin-logout" onClick={logout}><LogOut size={15}/> Sign out</button></div></header>
  <section className="admin-start-here"><div className="admin-simple-section-title"><div><p className="eyebrow">START HERE</p><h2>Common tasks</h2></div></div><div className="admin-simple-task-grid">{taskMatches.map(({title,description,href,Icon,action})=><a className="admin-simple-task" href={siteHref(href)} key={href}><span className="admin-simple-task-icon"><Icon size={21}/></span><span className="admin-simple-task-copy"><strong>{title}</strong><small>{description}</small></span><b>{action} <span>→</span></b></a>)}</div>{!taskMatches.length&&needle&&<p className="admin-no-results">No common task matches that search. Check “All admin tools” below.</p>}</section>
  <section className="admin-tools-section"><label className="admin-simple-search"><Search size={18}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search for anything, e.g. members, courses, events…"/></label><details className="admin-tools-details" open={Boolean(needle)}><summary><span><strong>All admin tools</strong><small>For less common tasks and archive maintenance</small></span><ChevronDown size={19}/></summary><div className="admin-tools-content">{filteredGroups.map(group=><section className="admin-tools-group" key={group.label}><h3>{group.label}</h3><div className="admin-tools-grid">{group.items.map(([label,table,Icon])=><a href={siteHref(`/admin/${table}`)} key={table}><Icon size={17}/><span>{label}</span><small>{loading?'…':counts[table]??0}</small></a>)}</div></section>)}{!filteredGroups.length&&<p className="admin-no-results">No tools match your search.</p>}</div></details></section>
  <details className="admin-recent-details"><summary><span><strong>Recent admin activity</strong><small>{loading?'Loading…':`${recent.length} recent actions`}</small></span><ChevronDown size={18}/></summary>{recent.length?<div className="admin-recent-list">{recent.map(log=><div key={log.id}><Activity size={15}/><span><strong>{log.action||'Activity'}</strong><small>{log.metadata?.title||log.resource_type||'Archive'} · {new Date(log.created_at).toLocaleString()}</small></span></div>)}</div>:<p className="admin-no-results">No recent activity recorded.</p>}<a href={siteHref('/admin/activity')}>Open full activity log →</a></details>
 </main>;
}
