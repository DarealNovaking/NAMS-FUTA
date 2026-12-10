import { useEffect, useMemo, useRef, useState } from 'react';
import { Archive, Loader2, Pencil, Plus, RotateCcw, Search, Upload, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getCurrentProfile } from '../../lib/auth';
import { uploadStorageFileResumable } from '../../lib/resumableStorageUpload';
import MarkdownContent from '../../lib/MarkdownContent';

const visibilityOptions = ['public', 'student', 'admin'];
const orderColumns = { levels: 'display_order', courses: 'code', sessions: 'start_year', semesters: 'name', archive_categories: 'display_order' };
const archivableTables = new Set(['administrations','alumni','announcements','courses','events','executives','media','meetings','projects','sessions','website_files']);
const configs = {
  'archive-categories': { table:'archive_categories', title:'Archive Categories', description:'Manage the taxonomy used to classify documents and public archive sections.', fields:[['name','Name','text',true],['slug','Slug','text',true],['parent_id','Parent category','lookup','archive_categories'],['description','Description','textarea'],['display_order','Display order','number',true],['is_public','Public category','checkbox']], required:['name','slug','display_order'] },
  levels: { title:'Academic Levels', description:'Manage the academic levels available across the archive.', fields:[['name','Name','text',true],['display_order','Display order','number',true]], required:['name','display_order'] },
  courses: { title:'Courses', description:'Maintain course codes and titles used to classify academic archive materials.', fields:[['code','Course code','text',true],['title','Course title','text',true],['level_id','Academic level','lookup','levels'],['description','Description','textarea']], required:['code','title'] },
  sessions: { title:'Academic Sessions', description:'Manage academic sessions used throughout documents, administrations and membership records.', fields:[['name','Session name','text',true],['start_year','Start year','number'],['end_year','End year','number']], required:['name'] },
  semesters: { title:'Semesters', description:'Manage semester labels used to classify academic archive documents.', fields:[['name','Name','text',true]], required:['name'] },
  'website-files': { table:'website_files', title:'Website Files', description:'Manage private files used by the website itself, separate from the public archive document library.', fields:[['name','File name','text',true],['description','Description','textarea'],['file_path','Website file','file',true,'website-files',50],['file_type','File type'],['file_size','File size','number']], required:['name','file_path'] },
  projects: { title: 'Projects', description: 'Manage archived student research and project records.', fields: [['title','Title','text',true],['abstract','Abstract','textarea'],['authors','Authors','array',true],['supervisor','Supervisor'],['department','Department'],['research_area','Research area'],['level_id','Academic level','lookup','levels'],['session_id','Academic session','lookup','sessions'],['keywords','Keywords','array',true],['document_id','Archive document','lookup','documents'],['visibility','Visibility','select',true,visibilityOptions]], required:['title','authors','keywords','visibility'] },
  events: { title: 'Events', description: 'Manage institutional events and their archive metadata.', fields: [['title','Title','text',true],['description','Description','textarea'],['event_date','Date','date'],['start_time','Start time','time'],['end_time','End time','time'],['venue','Venue'],['cover_image_path','Cover image','file',false,'event-media',10],['status','Status','select',true,['draft','published','archived']],['event_category','Category']], required:['title','status'] },
  media: { title: 'Media', description: 'Manage image, flyer and video records with bucket-aware file handling.', fields: [['title','Title'],['description','Description','textarea'],['file_path','Media file','file',true,'event-media',100],['category','Category'],['year','Year','number'],['event_id','Event','lookup','events'],['media_type','Media type','select',true,['image','video','flyer','other']],['visibility','Visibility','select',true,visibilityOptions]], required:['file_path','visibility','media_type'] },
  meetings: { title: 'Meetings', description: 'Manage executive, congress, emergency and committee meetings.', fields: [['administration_id','Administration','lookup','administrations'],['year','Year','number',true],['meeting_type','Meeting type','select',true,['executive','congress','emergency','committee']],['title','Title','text',true],['meeting_date','Date','date'],['venue','Venue'],['description','Description','textarea']], required:['year','meeting_type','title'] },
  'event-documents': { table:'event_documents', title:'Event Documents', description:'Attach published archive documents to institutional events with a clear document role.', fields:[['event_id','Event','lookup','events',true],['document_id','Document','lookup','documents',true],['document_type','Document type','select',true,['proposal','budget','invitation','speakers','programme','attendance','slides','report','supporting_document']],['display_order','Display order','number',true]], required:['event_id','document_id','document_type','display_order'] },
  'meeting-documents': { table:'meeting_documents', title:'Meeting Documents', description:'Attach published archive documents to meetings and preserve their order and purpose.', fields:[['meeting_id','Meeting','lookup','meetings',true],['document_id','Document','lookup','documents',true],['document_type','Document type','select',true,['notice','agenda','attendance','minutes','resolution','supporting_document']],['display_order','Display order','number',true]], required:['meeting_id','document_id','document_type','display_order'] },
  administrations: { title: 'Administrations', description: 'Manage the succession history of NAMS FUTA administrations.', fields: [['name','Name','text',true],['session_id','Academic session','lookup','sessions'],['start_date','Start date','date'],['end_date','End date','date'],['is_current','Current administration','checkbox']], required:['name','is_current'] },
  executives: { title: 'Executives', description: 'Manage executive council profiles and display order.', fields: [['name','Name','text',true],['position','Position','text',true],['administration_id','Administration','lookup','administrations',true],['photo_path','Photo','file',false,'executive-photos',5],['biography','Biography','textarea'],['display_order','Display order','number',true]], required:['name','position','administration_id','display_order'] },
  announcements: { title: 'Announcements', description: 'Publish news, notices, articles, features and reports with a formatted editor, preview and scheduled publication.', fields: [['title','Title','text',true],['content','Content','textarea',true],['cover_image_path','Cover image','file',false,'gallery',10],['priority','Priority','number',true],['published','Published','checkbox'],['publish_at','Publish at','datetime-local'],['expires_at','Expires at','datetime-local'],['category','Content type','select',false,['News','Announcement','Notice','Article','Feature','Report','Update']],], required:['title','content','priority','published'] },
  alumni: { title: 'Alumni', description: 'Maintain the alumni directory.', fields: [['name','Full name','text',true],['graduation_year','Graduation year','number'],['session_id','Academic session','lookup','sessions'],['profession','Profession'],['organization','Organization'],['bio','Biography','textarea'],['photo_path','Profile photo','file',false,'gallery',10],['visibility','Visibility','select',true,visibilityOptions]], required:['name','visibility'] },
  members: { title: 'Membership', description: 'Private membership records. Access remains controlled by RLS.', table:'membership_records', fields: [['full_name','Full name'],['matric_number','Matric number'],['membership_number','Membership number'],['user_id','User ID'],['session_id','Academic session','lookup','sessions'],['level_id','Academic level','lookup','levels'],['email','Email','email'],['phone','Phone','tel'],['status','Status','select',true,['active','inactive','suspended','graduated']],['joined_at','Joined at','date']], required:['status'] }
};

const slugify=(value)=>String(value||'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
function emptyFor(cfg){return Object.fromEntries((cfg.fields||[]).map(([name,,type])=>[name,type==='checkbox'?false:'']));}
function normalizeValue(value,type){if(type==='checkbox')return Boolean(value);if(type==='number')return value===''?null:Number(value);if(type==='array')return Array.isArray(value)?value:String(value||'').split(',').map((item)=>item.trim()).filter(Boolean);return value===''?null:value;}
function labelForLookup(row,table){if(table==='levels'||table==='sessions'||table==='administrations')return row.name;if(table==='events'||table==='documents')return row.title;if(table==='meetings')return `${row.title||'Meeting'}${row.meeting_date?` · ${row.meeting_date}`:''}`;return row.name||row.title||row.code||row.id;}
const fileRules={'event-media':{max:100*1024*1024,types:['image/jpeg','image/png','image/webp','video/mp4','video/webm']},gallery:{max:10*1024*1024,types:['image/jpeg','image/png','image/webp']},'executive-photos':{max:5*1024*1024,types:['image/jpeg','image/png','image/webp']},'website-files':{max:50*1024*1024,types:['application/pdf','image/jpeg','image/png','image/webp','text/plain']}};
function safeFileName(name){return String(name||'file').toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/-+/g,'-');}
function filePath(file){return `admin/${new Date().toISOString().slice(0,10)}/${crypto.randomUUID()}-${safeFileName(file.name)}`;}

export default function AdminModulePage({module}){
  const cfg=configs[module];const table=cfg?.table||module;
  const [rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[query,setQuery]=useState('');
  const [editing,setEditing]=useState(null),[show,setShow]=useState(false),[saving,setSaving]=useState(false),[profile,setProfile]=useState(null),[lookups,setLookups]=useState({}),[files,setFiles]=useState({}),[uploadProgress,setUploadProgress]=useState({});
  const [form,setForm]=useState(()=>cfg?emptyFor(cfg):{}),[contentMode,setContentMode]=useState('write');
  const contentEditorRef=useRef(null);
  const modalRef = useRef(null);
  async function load(){if(!supabase||!cfg)return;setLoading(true);setError('');const orderColumn=orderColumns[table]||'created_at';const result=await supabase.from(table).select('*').order(orderColumn,{ascending:table==='levels'||table==='archive_categories'}).limit(200);if(result.error)setError(result.error.message);else setRows(result.data||[]);setLoading(false);}
  async function loadLookups(){if(!supabase||!cfg)return;const tables=[...new Set((cfg.fields||[]).filter(([, ,type])=>type==='lookup').map(([, , ,lookup])=>lookup))];const entries=await Promise.all(tables.map(async(lookup)=>{const orderColumn=['events','documents','administrations','meetings'].includes(lookup)?'created_at':'name';const result=await supabase.from(lookup).select('*').order(orderColumn,{ascending:false}).limit(300);return [lookup,result.data||[]];}));setLookups(Object.fromEntries(entries));}
  useEffect(()=>{getCurrentProfile().then(({profile:current})=>setProfile(current));load();loadLookups();},[table]);
  useEffect(()=>{
    if(!show) return undefined;
    const onKeyDown=(event)=>{
      if(event.key==='Escape'&&!saving){event.preventDefault();setShow(false);return;}
      if(event.key!=='Tab') return;
      const root=modalRef.current;if(!root) return;
      const focusable=[...root.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])')];
      if(!focusable.length) return;
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    };
    document.addEventListener('keydown',onKeyDown);
    return()=>document.removeEventListener('keydown',onKeyDown);
  },[show,saving]);
  const filtered=useMemo(()=>{const needle=query.trim().toLowerCase();if(!needle)return rows;return rows.filter((row)=>Object.values(row).join(' ').toLowerCase().includes(needle));},[rows,query]);
  function edit(row){setContentMode('write');setEditing(row);const nextForm=Object.fromEntries((cfg.fields||[]).map(([name,,type])=>[name,type==='array'?(Array.isArray(row[name])?row[name].join(', '):row[name]||''):(row[name]??'')]));setForm(nextForm);setFiles({});setShow(true);}
  function create(){setContentMode('write');setEditing(null);setForm(emptyFor(cfg));setFiles({});setShow(true);setError('');}
  function change(event){const{name,type,checked,value,files:inputFiles}=event.target;if(type==='file'){setFiles((current)=>({...current,[name]:inputFiles?.[0]||null}));return;}setForm((current)=>({...current,[name]:type==='checkbox'?checked:value}));}
  function formatAnnouncement(mark) {
    const editor=contentEditorRef.current;
    if(!editor)return;
    const start=editor.selectionStart;
    const end=editor.selectionEnd;
    const value=String(form.content||'');
    const selected=value.slice(start,end);
    let before='',after='',replacement='';
    if(mark==='bold'){before='**';after='**';replacement=selected||'bold text';}
    else if(mark==='italic'){before='*';after='*';replacement=selected||'italic text';}
    else if(mark==='heading'){before='## ';replacement=selected||'Section heading';}
    else if(mark==='bullet'){before='- ';replacement=selected||'List item';}
    else if(mark==='quote'){before='> ';replacement=selected||'Quoted text';}
    const next=value.slice(0,start)+before+replacement+after+value.slice(end);
    setForm((current)=>({...current,content:next}));
    requestAnimationFrame(()=>{editor.focus();const caret=start+before.length+replacement.length+after.length;editor.setSelectionRange(caret,caret);});
  }
  async function writeActivity(action,resourceId,metadata={}){if(!supabase||!profile?.id)return;const result=await supabase.from('activity_logs').insert({user_id:profile.id,action,resource_type:table,resource_id:resourceId,metadata});if(result.error)console.warn('Activity log failed:',result.error.message);}
  async function uploadFile(field,bucket,file,fieldMaxMb){if(!file)return null;const rule=fileRules[bucket];if(!rule)throw new Error(`Unsupported storage bucket: ${bucket}`);const effectiveMax=Math.min(rule.max,fieldMaxMb?fieldMaxMb*1024*1024:rule.max);if(file.size>effectiveMax)throw new Error(`${field} is too large for this upload. Maximum allowed size is ${Math.round(effectiveMax/1024/1024)}MB.`);if(!rule.types.includes(file.type))throw new Error(`${field} does not accept ${file.type||'this file type'} in ${bucket}.`);const path=filePath(file);if(file.size>6*1024*1024){await uploadStorageFileResumable({bucket,path,file,onProgress:(value)=>setUploadProgress((current)=>({...current,[field]:value}))});}else{const result=await supabase.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});if(result.error)throw result.error;setUploadProgress((current)=>({...current,[field]:100}));}return path;}
  async function save(event){event.preventDefault();setSaving(true);setError('');setUploadProgress({});let createdId=null;const uploaded=[];const oldFiles=[];try{
    const payload={};for(const[name,,type]of cfg.fields)if(type!=='file')payload[name]=normalizeValue(form[name],type);
    if(module==='projects'){payload.slug=editing?.slug||slugify(form.title);if(!payload.slug)throw new Error('A project title is required to generate its slug.');}
    if(module==='announcements'&&payload.published&&payload.publish_at&&new Date(payload.publish_at).toString()==='Invalid Date')throw new Error('The publication date is invalid.');
    if(profile?.id){if(module==='events'||module==='meetings')payload.created_by=editing?.created_by||profile.id;if(module==='media')payload.uploaded_by=editing?.uploaded_by||profile.id;if(module==='announcements')payload.created_by=editing?.created_by||profile.id;if(module==='website-files')payload.uploaded_by=editing?.uploaded_by||profile.id;}
    if(module==='events'){
      if(payload.status==='archived'){
        payload.archived_at=editing?.archived_at||new Date().toISOString();
        payload.archived_by=editing?.archived_by||profile?.id||null;
      }else{
        payload.archived_at=null;
        payload.archived_by=null;
      }
    }
    const missing=(cfg.required||[]).filter((name)=>{const value=payload[name];if(name==='file_path'&&(editing?.file_path||files.file_path))return false;return value===null||value===undefined||value===''||(Array.isArray(value)&&value.length===0);});if(missing.length)throw new Error(`Please provide: ${missing.join(', ')}.`);
    if(module==='website-files'&&files.file_path){payload.file_type=files.file_path.type;payload.file_size=files.file_path.size;}
    if((module==='event-documents'||module==='meeting-documents')&&payload.document_id){const doc=await supabase.from('documents').select('id,status,visibility').eq('id',payload.document_id).maybeSingle();if(doc.error)throw doc.error;if(!doc.data||doc.data.status!=='published'||doc.data.visibility!=='public')throw new Error('Only published public documents can be attached to public event or meeting records.');}
    if(module==='media'&&editing&&payload.media_type!==editing.media_type&&!files.file_path)throw new Error('Choose a replacement file when changing the media type so the file is moved to the correct Storage bucket.');
    for(const[name,,type,,bucket,fieldMaxMb] of cfg.fields){
      if(type!=='file')continue;
      const file=files[name];
      if(!file){if(editing?.[name])payload[name]=editing[name];continue;}
      const targetBucket=module==='media'&&name==='file_path'?(payload.media_type==='video'?'event-media':'gallery'):bucket;
      const path=await uploadFile(name,targetBucket,file,fieldMaxMb);
      uploaded.push({bucket:targetBucket,path});
      if(editing?.[name])oldFiles.push({bucket:module==='media'?(editing.media_type==='video'?'event-media':'gallery'):bucket,path:editing[name]});
      payload[name]=path;
    }
    if(module==='administrations'&&payload.is_current){const currentResult=await supabase.from('administrations').select('id,name').eq('is_current',true).neq('id',editing?.id||'').limit(1);if(currentResult.error)throw currentResult.error;if(currentResult.data?.length)throw new Error(`“${currentResult.data[0].name}” is already marked as the current administration. End or transition that administration before selecting a new current administration.`);}
    const result=editing?await supabase.from(table).update(payload).eq('id',editing.id).select().single():await supabase.from(table).insert(payload).select().single();if(result.error)throw result.error;
    createdId=result.data?.id;await writeActivity(editing?'update':'create',createdId,{title:form.title||form.name||form.full_name||null,files:Object.keys(files).filter((key)=>files[key]).length});
    if(oldFiles.length)await Promise.all(oldFiles.map(({bucket,path})=>supabase.storage.from(bucket).remove([path])));
    setShow(false);setFiles({});await load();
  }catch(err){if(!editing&&createdId)await supabase.from(table).delete().eq('id',createdId);if(uploaded.length)await Promise.all(uploaded.map(({bucket,path})=>supabase.storage.from(bucket).remove([path])));setError(err?.message||'Unable to save this record.');}finally{setSaving(false);}}
  async function toggleArchive(row){
    if(!archivableTables.has(table))return;
    if(!profile?.id){setError('Your administrator profile could not be verified. Refresh and try again.');return;}
    const restoring=Boolean(row.archived_at);
    const action=restoring?'restore':'archive';
    if(!confirm(`${restoring?'Restore':'Archive'} this ${cfg.title.toLowerCase()} record? Stored files will be retained.`))return;
    setError('');
    const patch={archived_at:restoring?null:new Date().toISOString(),archived_by:restoring?null:profile?.id||null};
    if(table==='events')patch.status=restoring?'draft':'archived';
    const result=await supabase.from(table).update(patch).eq('id',row.id);
    if(result.error){setError(result.error.message);return;}
    await writeActivity(action,row.id,{title:row.title||row.name||row.full_name||null,storage_retained:true});
    await load();
  }
  if(!cfg)return <main className="admin-shell"><div className="admin-empty"><p>This administration module is not configured yet.</p></div></main>;
  return <main className="admin-shell"><div className="admin-crud-head"><div><p className="eyebrow">ADMIN MODULE</p><h1>{cfg.title}</h1><p>{cfg.description}</p></div><button className="admin-primary" onClick={create}><Plus size={17}/> New record</button></div><div className="admin-toolbar"><label className="admin-search"><Search size={16}/><input placeholder="Search records…" value={query} onChange={(event)=>setQuery(event.target.value)}/></label><span>{filtered.length} records</span></div>{error&&<div className="form-error admin-error">{error}</div>}{loading?<div className="admin-empty"><Loader2 size={18} className="spin"/> Loading…</div>:filtered.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr>{cfg.fields.filter(([, ,type])=>type!=='file').slice(0,4).map(([name,label])=><th key={name}>{label}</th>)}<th>Actions</th></tr></thead><tbody>{filtered.map((row)=><tr key={row.id}>{cfg.fields.filter(([, ,type])=>type!=='file').slice(0,4).map(([name,,type,lookup])=><td key={name}>{type==='lookup'?labelForLookup((lookups[lookup]||[]).find((item)=>item.id===row[name])||{},lookup):typeof row[name]==='boolean'?(row[name]?'Yes':'No'):Array.isArray(row[name])?row[name].join(', '):String(row[name]??'—').slice(0,90)}</td>)}<td><div className="admin-row-actions"><button onClick={()=>edit(row)} aria-label="Edit record"><Pencil size={15}/></button>{archivableTables.has(table)&&<button onClick={()=>toggleArchive(row)} aria-label={row.archived_at?'Restore record':'Archive record'} title={row.archived_at?'Restore':'Archive'}>{row.archived_at?<RotateCcw size={15}/>:<Archive size={15}/>}</button>}</div></td></tr>)}</tbody></table></div>:<div className="admin-empty"><p>No records yet.</p></div>}{show&&<div className="admin-modal-backdrop" role="presentation" onMouseDown={(event)=>event.target===event.currentTarget&&!saving&&setShow(false)}><form ref={modalRef} className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-modal-title" onSubmit={save}><div className="admin-modal-head"><div><p className="eyebrow">{editing?'EDIT':'CREATE'}</p><h2 id="admin-modal-title">{editing?'Update record':'New record'}</h2></div><button type="button" onClick={()=>setShow(false)} aria-label="Close" disabled={saving}><X/></button></div><div className="admin-form-grid">{cfg.fields.map(([name,label,type,required,options,maxMb])=><label key={name} className={type==='textarea'||type==='file'?'full':''}>{label}{required?' *':''}{type==='textarea'&&module==='announcements'&&name==='content'?<div className="announcement-editor full">
                <div className="announcement-editor-tabs"><button type="button" className={contentMode==='write'?'active':''} onClick={()=>setContentMode('write')}>Write</button><button type="button" className={contentMode==='preview'?'active':''} onClick={()=>setContentMode('preview')}>Preview</button></div>
                {contentMode==='write'?<><div className="announcement-format-toolbar"><button type="button" onClick={()=>formatAnnouncement('heading')}>Heading</button><button type="button" onClick={()=>formatAnnouncement('bold')}><strong>B</strong></button><button type="button" onClick={()=>formatAnnouncement('italic')}><em>I</em></button><button type="button" onClick={()=>formatAnnouncement('bullet')}>• List</button><button type="button" onClick={()=>formatAnnouncement('quote')}>Quote</button><small>Basic formatting supported</small></div><textarea ref={contentEditorRef} name={name} rows="16" value={form[name]??''} onChange={change} placeholder="Write the full article or announcement here…&#10;&#10;Use headings, paragraphs, bullet lists, bold text and links." /></>:<div className="announcement-preview"><MarkdownContent content={form.content||''}/></div>}
                <small>Write a complete update, article, notice or report. Preview before publishing. Drafts stay hidden until published.</small>
              </div>:type==='textarea'?<textarea name={name} rows="4" value={form[name]??''} onChange={change}/>:type==='checkbox'?<input type="checkbox" name={name} checked={Boolean(form[name])} onChange={change}/>:type==='lookup'?<select name={name} value={form[name]??''} onChange={change}><option value="">Select {label.toLowerCase()}</option>{(lookups[options]||[]).filter((item)=>!(options==='archive_categories'&&editing?.id===item.id)).map((item)=><option key={item.id} value={item.id}>{labelForLookup(item,options)}</option>)}</select>:type==='select'?<select name={name} value={form[name]??''} onChange={change}><option value="">Select {label.toLowerCase()}</option>{options.map((option)=><option key={option} value={option}>{option}</option>)}</select>:type==='file'?<div className="admin-file-field"><input type="file" name={name} onChange={change} accept={options==='event-media'&&module==='media'?(form.media_type==='video'?'video/mp4,video/webm':'image/jpeg,image/png,image/webp'):options==='event-media'?'image/jpeg,image/png,image/webp':options==='website-files'?'application/pdf,image/jpeg,image/png,image/webp,text/plain':'image/jpeg,image/png,image/webp'}/>{files[name]&&<span><Upload size={14}/> {files[name].name} · {(files[name].size/1024/1024).toFixed(1)}MB</span>}{saving&&files[name]&&<small role="status" aria-live="polite">{files[name].size>6*1024*1024?'Resumable upload':'Uploading'}: {uploadProgress[name]||0}%</small>}{!files[name]&&form[name]&&<span>Existing file attached. Choose a new file to replace it.</span>}{maxMb&&<small>Maximum {module==='media'&&name==='file_path'&&form.media_type!=='video'?10:maxMb}MB. {options==='event-media'&&module==='media'?(form.media_type==='video'?'Accepted: MP4 or WebM video.':'Accepted: JPG, PNG or WebP image.') : options==='event-media'?'Accepted: JPG, PNG or WebP image.':options==='executive-photos'?'Accepted: JPG, PNG or WebP image.':options==='website-files'?'Accepted: PDF, JPG, PNG, WebP or TXT.':'Accepted: JPG, PNG or WebP image.'}</small>}</div>:type==='array'?<input type="text" name={name} value={form[name]??''} onChange={change} placeholder="Separate values with commas"/>:<input type={type||'text'} name={name} autoFocus={name===cfg.fields[0][0] && show} value={form[name]??''} onChange={change} required={required}/>}</label>)}</div><div className="admin-modal-actions"><button type="button" className="admin-secondary" onClick={()=>setShow(false)} disabled={saving}>Cancel</button><button className="admin-primary" disabled={saving}>{saving?<><Loader2 size={16} className="spin"/> Saving…</>:<><Plus size={16}/> Save</>}</button></div></form></div>}</main>;
}
