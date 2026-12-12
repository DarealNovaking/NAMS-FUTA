import { useEffect,useState } from 'react';
import { ArrowLeft, CalendarDays, FileText, ImagePlus, LogOut, PenLine, LayoutDashboard } from 'lucide-react';
import AdminLogin from './admin/AdminLogin';
import AdminDashboard from './admin/AdminDashboard';
import AdminDocuments from './admin/AdminDocuments';
import AdminMediaCollections from './admin/AdminMediaCollections';
import AdminModulePage from './admin/AdminModulePage';
import AdminActivity from './admin/AdminActivity';
import AdminHandover from './admin/AdminHandover';
import AdminAdmins from './admin/AdminAdmins';
import AdminSettings from './admin/AdminSettings';
import { supabase } from '../lib/supabase';
import { getCurrentProfile,isAdminProfile,signOut } from '../lib/auth';
import { siteHref } from '../lib/paths';

function Module({name}){if(name==='media-collections')return <AdminMediaCollections/>;if(name==='settings')return <AdminSettings/>;if(name==='documents')return <AdminDocuments/>;if(name==='activity')return <AdminActivity/>;if(name==='handover')return <AdminHandover/>;if(name==='admins')return <AdminAdmins/>;return <AdminModulePage module={name}/>}

function AdminWorkspaceBar({onSignOut}) {
  return <nav className="admin-workspace-bar" aria-label="Admin navigation">
    <a className="admin-workspace-home" href={siteHref('/admin')}><LayoutDashboard size={17}/> Dashboard</a>
    <div className="admin-workspace-shortcuts">
      <a href={siteHref('/admin/announcements')}><PenLine size={15}/> Write-up</a>
      <a href={siteHref('/admin/documents')}><FileText size={15}/> Documents</a>
      <a href={siteHref('/admin/media-collections')}><ImagePlus size={15}/> Gallery</a>
      <a href={siteHref('/admin/events')}><CalendarDays size={15}/> Events</a>
    </div>
    <button type="button" onClick={async()=>{await signOut();onSignOut();}}><LogOut size={15}/> Sign out</button>
  </nav>;
}

export default function AdminPage(){
 const [profile,setProfile]=useState(undefined);
 const baseUrl=import.meta.env.BASE_URL||'/';
 const basePath=baseUrl==='/'?'':baseUrl.replace(/\/$/,'');
 const pathname=basePath&&window.location.pathname.startsWith(basePath+'/')?window.location.pathname.slice(basePath.length):window.location.pathname;
 const path=pathname||'/';
 const isPasswordReset=path==='/admin/reset-password';
 useEffect(()=>{
   if(isPasswordReset)return undefined;
   let active=true;
   getCurrentProfile().then(({profile:next})=>{if(active)setProfile(isAdminProfile(next)?next:null)});
   const subscription=supabase?.auth.onAuthStateChange((_event,session)=>{
     if(!session)setProfile(null);
     else setTimeout(()=>getCurrentProfile().then(({profile:next})=>{if(active)setProfile(isAdminProfile(next)?next:null)}),0);
   });
   return()=>{active=false;subscription?.data?.subscription?.unsubscribe()};
 },[isPasswordReset]);
 if(isPasswordReset)return <AdminLogin forceRecovery onAuthenticated={setProfile}/>;
 if(profile===undefined)return <main className="admin-loading"><p>Checking administrator access…</p></main>;
 if(!profile)return <AdminLogin onAuthenticated={setProfile}/>;
 const module=path.startsWith('/admin/')?path.split('/')[2]:null;
 if(!module||module==='login')return <AdminDashboard profile={profile} onSignOut={()=>setProfile(null)}/>;
 return <div className="admin-workspace"><AdminWorkspaceBar onSignOut={()=>setProfile(null)}/><Module name={module}/></div>;
}
