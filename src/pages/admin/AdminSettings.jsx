import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const keys=['site_identity','footer_credits','contact','about_nams','national_body','quick_access','digital_library','download_centre','archive_labels','search_config'];

export default function AdminSettings(){
  const [values,setValues]=useState({}),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(''),[role,setRole]=useState(null);

  useEffect(()=>{
    let active=true;
    (async()=>{
      try{
        const {data,error}=await supabase.functions.invoke('admin-site-settings',{body:{action:'get'}});
        if(!active)return;
        if(error)throw error;
        if(data?.error)throw new Error(data.error);
        const settings=data?.settings||{};
        setRole(data?.role||null);
        setValues(Object.fromEntries(keys.map(key=>[key,JSON.stringify(settings[key]??{},null,2)])));
      }catch(err){
        if(active)setError(err?.message||'Unable to load site settings. Confirm that you are signed in with an active administrator account.');
      }finally{
        if(active)setLoading(false);
      }
    })();
    return ()=>{active=false;};
  },[]);

  async function save(){
    setSaving(true);setMessage('');setError('');
    try{
      const settings={};
      for(const key of keys){
        if(values[key]===undefined)continue;
        if(key==='site_identity'&&role!=='super_admin')continue;
        try{
          settings[key]=JSON.parse(values[key]);
        }catch{
          setError(`Invalid JSON in ${key}.`);
          return;
        }
        if(!settings[key]||typeof settings[key]!=='object'||Array.isArray(settings[key])){
          setError(`${key} must be a JSON object.`);
          return;
        }
      }
      const {data,error}=await supabase.functions.invoke('admin-site-settings',{body:{action:'save',settings}});
      if(error)throw error;
      if(data?.error)throw new Error(data.error);
      if(data?.success){
        setMessage(data.auditLogged
          ? 'Site settings saved and the change was recorded.'
          : (data.warning||'Settings saved, but audit logging needs administrator attention.'));
      }else{
        throw new Error('The settings service returned an unexpected response.');
      }
    }catch(err){
      setError(err?.message||'Unable to save settings.');
    }finally{
      setSaving(false);
    }
  }

  if(loading)return <main className="admin-shell"><div className="admin-empty"><Loader2 className="spin"/> Loading settings…</div></main>;
  return <main className="admin-shell"><div className="admin-crud-head"><div><p className="eyebrow">SITE CONTROL</p><h1>Settings</h1><p>Edit the structured configuration used by the public archive.</p></div><button className="admin-primary" onClick={save} disabled={saving}><Save size={17}/> {saving?'Saving…':'Save settings'}</button></div>{error&&<div className="form-error admin-error" role="alert">{error}</div>}{message&&<div className="admin-success" role="status">{message}</div>}<div className="settings-grid">{keys.map(key=><label className="settings-card" key={key}><strong>{key.replaceAll('_',' ')}</strong><textarea value={values[key]??'{\n  \n}'} onChange={e=>setValues(v=>({...v,[key]:e.target.value}))} spellCheck="false" disabled={key==='site_identity'&&role!=='super_admin'}/>{key==='site_identity'&&role!=='super_admin'&&<small>Only a super administrator can change site identity.</small>}</label>)}</div></main>;
}
