import SeasonQuickControl from './SeasonQuickControl.jsx'
import React,{useEffect,useMemo,useState} from 'react'
import {ArrowUpRight,LayoutDashboard,UserRound,Image,BriefcaseBusiness,GraduationCap,Code2,FolderKanban,History,Search,LogOut,Plus,Trash2,ChevronUp,ChevronDown,Save,Eye,CheckCircle2,Upload,Menu,X,ShieldCheck,Globe} from 'lucide-react'
import {contentSchema,defaultContent,defaultValue,validateContent,safeLink} from '../data/contentModel'
import {previewKey} from '../services/portfolioContent'
import {createPreviewEnvelope} from '../data/previewSession.js'
import {supabase,login,loadAdmin,loadRevision,saveDraft,publishDraft,uploadMedia,mediaLibrary} from './adminService'

const navigation=[
  ['overview','Overview',LayoutDashboard],['personalInfo','Profile & contact',UserRound],['aboutData','About & photos',Image],
  ['projectsData','Projects',FolderKanban],['skillsData','Skills',Code2],['experienceData','Experience',BriefcaseBusiness],
  ['educationAndCertifications','Education & courses',GraduationCap],['media','Media library',Image],['seo','SEO settings',Search],['history','Publish history',History]
]
const clone=x=>JSON.parse(JSON.stringify(x))
const demoAllowed=import.meta.env.DEV&&['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)
const standalonePreview=import.meta.env.VITE_ADMIN_PREVIEW_BUILD==='1'&&location.protocol==='file:'
const demoRequested=standalonePreview||(demoAllowed&&new URLSearchParams(location.search).get('demo')==='1')

function Record({item,index,children,initialOpen}){
  const [open,setOpen]=useState(initialOpen)
  return <details className="ad-record" open={open} onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary><span>{typeof item==='string'?item||'New entry':item.title||item.name||item.role||item.degree||item.label||'Entry '+(index+1)}</span></summary>
    {children}
  </details>
}
function CustomFieldsEditor({def,value,onChange}){
  const update=(i,key,next)=>onChange(value.map((f,n)=>n===i?{...f,[key]:next}:f))
  const move=(i,offset)=>{const fields=[...value];[fields[i],fields[i+offset]]=[fields[i+offset],fields[i]];onChange(fields)}
  return <div className="ad-list ad-custom">
    <div className="ad-list-head"><h3>{def.label} <small>{value.length}</small></h3><button type="button" className="ad-small" disabled={value.length>=def.max} onClick={()=>onChange([...value,{label:'',type:def.linksOnly?'link':'text',value:''}])}><Plus size={16}/> {def.linksOnly?'Add link':'Add field'}</button></div>
    <p className="ad-muted">Create your own {def.linksOnly?'named HTTPS links':'label and value pairs or HTTPS links'}. These will appear publicly only after you publish.</p>
    {value.map((f,i)=><fieldset className="ad-group ad-custom-row" key={i}><legend>{f.label||'New field '+(i+1)}</legend>
      <div className="ad-row-tools"><button type="button" className="ad-icon" disabled={i===0} onClick={()=>move(i,-1)} aria-label="Move field up"><ChevronUp size={17}/></button><button type="button" className="ad-icon" disabled={i===value.length-1} onClick={()=>move(i,1)} aria-label="Move field down"><ChevronDown size={17}/></button><button type="button" className="ad-icon ad-danger" onClick={()=>onChange(value.filter((_,n)=>n!==i))} aria-label="Remove custom field"><Trash2 size={17}/></button></div>
      <div className="ad-field-grid"><label className="ad-field"><span>Field name</span><input maxLength={80} value={f.label} placeholder={def.linksOnly?'e.g. Behance':'e.g. Languages'} onChange={e=>update(i,'label',e.target.value)}/></label>
      {!def.linksOnly&&<label className="ad-field"><span>Field type</span><select value={f.type} onChange={e=>update(i,'type',e.target.value)}><option value="text">Text / details</option><option value="link">HTTPS link</option></select></label>}
      <label className="ad-field ad-wide"><span>{f.type==='link'?'HTTPS URL':'Information'}</span>{f.type==='link'?<input type="url" maxLength={2000} placeholder="https://…" value={f.value} onChange={e=>update(i,'value',e.target.value)}/>:<textarea rows={3} maxLength={2000} placeholder="Enter details" value={f.value} onChange={e=>update(i,'value',e.target.value)}/>}</label></div>
    </fieldset>)}
  </div>
}
function Field({def,value,onChange,upload,library,demo}){
  const [localPreview,setLocalPreview]=useState('')
  useEffect(()=>()=>{if(localPreview)URL.revokeObjectURL(localPreview)},[localPreview])
  const label=def.label||'Field'
  if(def.type==='custom')return <CustomFieldsEditor def={def} value={value} onChange={onChange}/>
  if(def.type==='object')return <fieldset className="ad-group">{def.label&&<legend>{label}</legend>}<div className="ad-field-grid">{Object.entries(def.fields).map(([k,v])=><Field key={k} def={v} value={value[k]} onChange={next=>onChange({...value,[k]:next})} upload={upload} library={library} demo={demo}/>)}</div></fieldset>
  if(def.type==='list'){
    const change=(i,v)=>onChange(value.map((x,n)=>i===n?v:x))
    const move=(i,offset)=>{const next=[...value];[next[i],next[i+offset]]=[next[i+offset],next[i]];onChange(next)}
    return <div className="ad-list">
      <div className="ad-list-head"><h3>{label} <small>{value.length}</small></h3><button type="button" className="ad-small" disabled={value.length>=def.max} onClick={()=>{let next=defaultValue(def.item);if(def.item.type==='object'&&'id'in next)next.id=crypto.randomUUID();onChange([...value,next])}}><Plus size={16}/> Add</button></div>
      {!value.length&&<p className="ad-empty">Nothing added yet. Use Add to create an entry.</p>}
      {value.map((item,i)=><Record key={item?.id||i} item={item} index={i} initialOpen={def.item.type!=='object'||!((item.title||item.name||item.role||item.degree)?.trim())}>
        <div className="ad-record-body"><div className="ad-row-tools">
          <button type="button" className="ad-icon" disabled={i===0} onClick={()=>move(i,-1)} aria-label="Move entry up"><ChevronUp size={17}/></button>
          <button type="button" className="ad-icon" disabled={i===value.length-1} onClick={()=>move(i,1)} aria-label="Move entry down"><ChevronDown size={17}/></button>
          <button type="button" className="ad-icon ad-danger" onClick={()=>onChange(value.filter((_,n)=>i!==n))} aria-label="Remove entry from draft"><Trash2 size={17}/></button>
        </div>
        <Field def={def.item} value={item} onChange={v=>change(i,v)} upload={upload} library={library} demo={demo}/>
        </div></Record>)}
    </div>
  }
  if(def.type==='media'){
    const isImage=def.accept.startsWith('image')
    const available=library.filter(x=>def.accept.includes(x.type||'')||(isImage?/\.(jpg|jpeg|png|webp)$/i:/\.pdf$/i).test(x.name))
    return <div className="ad-field ad-media"><span>{label}</span>
      {(localPreview||(value&&safeLink(value,true)))&&isImage&&<img className="ad-thumb" alt={label} src={localPreview||(value.startsWith("./")?"../"+value.slice(2):value)}/>}
      {value&&safeLink(value,true)&&!isImage&&<a href={value.startsWith("./")?"../"+value.slice(2):value} target="_blank" rel="noopener noreferrer">Open current PDF</a>}
      <label className="ad-upload"><Upload size={16}/> Choose file<input type="file" accept={def.accept} onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;if(demo){if(f.size<=10*1024*1024&&def.accept.includes(f.type)){setLocalPreview(URL.createObjectURL(f));await upload(f,def.accept)}return}let url=await upload(f,def.accept);if(url){setLocalPreview('');onChange(url)}}}/></label>
      {available.length>0&&<label>Choose uploaded asset<select value="" onChange={e=>{if(e.target.value){setLocalPreview('');onChange(e.target.value)}}}><option value="">Media library…</option>{available.map(x=><option key={x.url} value={x.url}>{x.name}</option>)}</select></label>}
      <label className="ad-url">Existing public URL<input value={value} onChange={e=>{setLocalPreview('');onChange(e.target.value)}} placeholder="https://… or ./orbit/..."/></label>
      {(value||localPreview)&&<button type="button" className="ad-small ad-danger" onClick={()=>{setLocalPreview('');onChange('')}}>Remove from draft</button>}
      <small>Only public portfolio files; never upload confidential documents.</small>
    </div>
  }
  if(def.type==='boolean')return <label className="ad-check"><input type="checkbox" checked={value} onChange={e=>onChange(e.target.checked)}/>{label}</label>
  return <label className={'ad-field '+(def.type==='textarea'?'ad-wide':'')}><span>{label}</span>
    {def.type==='textarea'?<textarea value={value} rows={4} onChange={e=>onChange(e.target.value)}/>:<input readOnly={def.readOnly} type={def.type==='link'?'text':def.type} min={0} max={100} value={value} onChange={e=>onChange(def.type==='number'?Number(e.target.value):e.target.value)}/>}
  </label>
}

function Login({onLogin,onDemo,busy,error}){
  const [email,setEmail]=useState(''),[password,setPassword]=useState('')
  return <div className="ad-login"><div className="ad-login-box"><div className="ad-brand"><img className="ad-mark" src="../favicon.svg?v=4" alt="" /><div>ORBITAL <small>PORTFOLIO ADMIN</small></div></div><h1>Welcome back.</h1><p>Manage your public portfolio from one secure workspace.</p>
    {!supabase?<div className="ad-notice"><ShieldCheck/>Supabase is not connected. The public website is unchanged. Configure your dedicated project when ready.</div>:
    <form onSubmit={e=>{e.preventDefault();onLogin(email,password)}}><label className="ad-field">Admin email<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="ad-field">Password<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="ad-primary" disabled={busy}>Sign in</button></form>}
    {error&&<p role="alert" className="ad-error">{error}</p>}{(demoAllowed||standalonePreview)&&<button className="ad-secondary" onClick={onDemo}>Open local demo (no real data)</button>}<a href="../">← Back to portfolio</a>
  </div></div>
}

export default function Admin(){
  const [demo,setDemo]=useState(demoRequested)
  const [owner,setOwner]=useState(null)
  const [draft,setDraft]=useState(()=>clone(defaultContent))
  const [saved,setSaved]=useState(()=>clone(defaultContent))
  const [revision,setRevision]=useState(0),[published,setPublished]=useState(0)
  const [history,setHistory]=useState([]),[library,setLibrary]=useState([])
  const [section,setSection]=useState('overview'),[menu,setMenu]=useState(false)
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('')
  const dirty=useMemo(()=>JSON.stringify(draft)!==JSON.stringify(saved),[draft,saved])
  const hasAccess=demo||!!owner
  useEffect(()=>{
    if(!dirty)return
    const warn=e=>{e.preventDefault();e.returnValue=''}
    window.addEventListener('beforeunload',warn)
    return()=>window.removeEventListener('beforeunload',warn)
  },[dirty])
  useEffect(()=>{
    if(!supabase)return
    const {data:{subscription}}=supabase.auth.onAuthStateChange((event)=>{
      if(event==='SIGNED_OUT'){setOwner(null);setDraft(clone(defaultContent));setSaved(clone(defaultContent));setRevision(0);setPublished(0);setLibrary([]);setHistory([])}
    })
    return()=>subscription.unsubscribe()
  },[])
  useEffect(()=>{
    if(!menu)return
    const onKey=e=>{if(e.key==='Escape')setMenu(false)}
    window.addEventListener('keydown',onKey)
    return()=>window.removeEventListener('keydown',onKey)
  },[menu])
  const choose=key=>{setSection(key);setMenu(false);window.scrollTo({top:0,behavior:'instant'})}
  const applyLoaded=r=>{setDraft(r.data);setSaved(clone(r.data));setRevision(r.revision);setPublished(r.publishedRevision);setHistory(r.history)}
  const authenticate=async(email,password)=>{
    setBusy(true);setError('')
    try{const user=await login(email,password);const data=await loadAdmin();let assets=await mediaLibrary();applyLoaded(data);setLibrary(assets);setOwner(user);setNotice('Signed in securely.')}
    catch{setError('Sign-in or admin verification failed. Check your owner account and setup.');await supabase?.auth.signOut()}
    finally{setBusy(false)}
  }
  const upload=async(f,accept)=>{
    setError('');if(demo){setNotice('Local file selected. Real upload becomes available after Supabase connection.');return null}
    if(!window.confirm('This uploaded file is public immediately, even before publishing the draft. Upload only public portfolio media. Continue?'))return null
    setBusy(true)
    try{const url=await uploadMedia(f,accept);setLibrary(await mediaLibrary());setNotice('Public media uploaded; save and publish the draft to display it.');return url}
    catch{setError('Upload failed. Check file type, size (10 MB), storage access and connection.');return null}
    finally{setBusy(false)}
  }
  const save=async()=>{
    const {data,errors}=validateContent(draft)
    if(errors.length){setError(errors.slice(0,3).join(' · '));return false}
    setError('');setBusy(true)
    try{const next=demo?revision+1:await saveDraft(data,revision);setRevision(next);setDraft(data);setSaved(clone(data));setNotice(demo?'Demo draft saved in memory.':'Draft saved privately. Public site is unchanged.');return true}
    catch(e){setError(e.code==='40001'?'Another editor saved a newer draft. Reload after copying your edits.':'Draft not saved. Check connection or permissions.');return false}
    finally{setBusy(false)}
  }
  const publish=async()=>{
    if(demo){setNotice('Demo mode: real publishing is disabled until Supabase is connected.');return}
    if(dirty||revision===0){setError('Save and review the draft before publishing.');return}
    if(!window.confirm('Publish this saved draft to your public portfolio?'))return
    setBusy(true);setError('')
    try{let version=await publishDraft(revision);setPublished(version);setNotice('Published revision '+version+'. Public content will update on next page load.');const latest=await loadAdmin();applyLoaded(latest)}
    catch{setError('Could not verify publication. Reload and check the published revision before trying again.')}
    finally{setBusy(false)}
  }
  const preview=()=>{
    if(standalonePreview){setNotice('This self-contained preview is for reviewing the dashboard. Run the complete project locally for the public-site draft preview.');return}
    const {data,errors}=validateContent(draft)
    if(errors.length){setError(errors.slice(0,3).join(' · '));return}
    try{sessionStorage.setItem(previewKey,JSON.stringify(createPreviewEnvelope(data)));const url=new URL('../?adminPreview=1',location.href);const tab=window.open(url,'_blank');if(!tab)throw Error();tab.opener=null;setNotice('Draft preview opened privately for 30 minutes. Nothing published.')}
    catch{setError('Preview could not be opened. Allow pop-ups for this local/site origin.')}finally{try{sessionStorage.removeItem(previewKey)}catch{/* storage unavailable */}}
  }
  const reload=async()=>{if(dirty&&!window.confirm('Discard unsaved edits and reload the saved draft?'))return;setBusy(true);setError('');try{applyLoaded(await loadAdmin());setLibrary(await mediaLibrary());setNotice('Saved draft loaded.')}catch{setError('Could not reload saved content.')}finally{setBusy(false)}}
  const restore=async version=>{if(!window.confirm('Load this historical revision into the editable draft? Current unsaved edits will be replaced.'))return;setBusy(true);try{setDraft(await loadRevision(version));setNotice('Historical version loaded. Save and publish only if approved.')}catch{setError('Could not load historical version.')}finally{setBusy(false)}}
  const signOut=async()=>{if(dirty&&!window.confirm('Leave with unsaved changes?'))return;sessionStorage.removeItem(previewKey);if(demo){setDemo(false);setDraft(clone(defaultContent));setSaved(clone(defaultContent));setRevision(0);return}await supabase.auth.signOut();setOwner(null)}
  if(!hasAccess)return <Login onLogin={authenticate} onDemo={()=>setDemo(true)} busy={busy} error={error}/>
  const current=navigation.find(([key])=>key===section)
  const stats=[['Projects',draft.projectsData.length,'projectsData',FolderKanban],['Experience',draft.experienceData.length,'experienceData',BriefcaseBusiness],['Courses & certificates',draft.educationAndCertifications.certifications.length,'educationAndCertifications',GraduationCap],['Skills',Object.entries(draft.skillsData).filter(([key])=>key!=='customFields').flatMap(([,items])=>items).length,'skillsData',Code2]]
  return <div className="ad-shell">
    {menu&&<button className="ad-menu-backdrop" aria-label="Close navigation menu" onClick={()=>setMenu(false)} />}
    <aside id="ad-navigation" aria-label="Admin navigation" className={'ad-sidebar '+(menu?'ad-mobile-open':'')}><div className="ad-brand"><img className="ad-mark" src="../favicon.svg?v=4" alt="" /><div>ORBITAL <small>COMMAND CENTER</small></div><button className="ad-mobile-toggle ad-icon" onClick={()=>setMenu(false)} aria-label="Close navigation"><X/></button></div>
      <div className="ad-sidebar-label">MANAGEMENT</div><nav>{navigation.map(([key,label,Icon])=><button key={key} onClick={()=>choose(key)} className={section===key?'ad-active':''} aria-current={section===key?'page':undefined}><Icon size={19}/><span>{label}</span></button>)}</nav>
      <div className="ad-sidebar-footer"><span className="ad-status-dot"/>{demo?'Local demo':'Owner session'}<button onClick={signOut}><LogOut size={17}/> Sign out</button></div>
    </aside>
    <main className="ad-main">
      <header className="ad-topbar"><button className="ad-mobile-toggle ad-icon" onClick={()=>setMenu(true)} aria-label="Open navigation" aria-expanded={menu} aria-controls="ad-navigation"><Menu/></button><div className="ad-heading"><small>PORTFOLIO STUDIO</small><h1>{current?.[1]}</h1></div><div className="ad-top-actions"><a href={standalonePreview?"https://shehankavinda.com/":"../"} target="_blank" rel="noopener noreferrer" className="ad-secondary"><Globe size={16}/> View live site <ArrowUpRight size={14}/></a><button onClick={preview} className="ad-secondary"><Eye size={17}/> Preview draft</button><button className="ad-primary" disabled={busy} onClick={save}><Save size={17}/> Save draft</button></div></header>
      <div className="ad-workspace">
        <div className="ad-statebar"><span className="ad-pill"><span className="ad-status-dot"/>{demo?'LOCAL DEMO — not connected':'Authenticated owner'}</span><span>Draft {revision||'new'} · Live {published||'bundled'}</span><span className={dirty?'ad-unsaved':''}>{dirty?'Unsaved changes':'No unsaved changes'}</span></div>
        {error&&<div className="ad-error" role="alert">{error}<button className="ad-icon" onClick={()=>setError('')} aria-label="Dismiss error"><X size={16}/></button></div>}
        {notice&&<div className="ad-notice" role="status"><CheckCircle2 size={18}/>{notice}<button className="ad-icon" onClick={()=>setNotice('')} aria-label="Dismiss notice"><X size={16}/></button></div>}
        {section==='overview'&&<>
          {!demo&&<SeasonQuickControl/>}
          <section className="ad-welcome"><div><span className="ad-kicker">YOUR ORBIT, YOUR CONTROL</span><h2>Hello, {draft.personalInfo.brandName}.</h2><p>Keep your experience, skills and portfolio up to date. Review your drafts before making them public.</p><button className="ad-primary" onClick={()=>choose('personalInfo')}>Edit my profile <ArrowUpRight size={16}/></button></div>{draft.personalInfo.profileImage&&<img src={draft.personalInfo.profileImage.startsWith('./')?'../'+draft.personalInfo.profileImage.slice(2):draft.personalInfo.profileImage} alt="Profile preview"/>}</section>
          <div className="ad-stats">{stats.map(([label,count,key,Icon])=><button className="ad-stat" key={label} onClick={()=>choose(key)}><Icon size={23}/><strong>{count}</strong><span>{label}</span><ArrowUpRight className="ad-stat-arrow" size={16}/></button>)}</div>
          <div className="ad-panels"><section className="ad-panel"><h2>Quick actions</h2><p>Choose any section to update, add images or rearrange entries.</p><div className="ad-quick">{navigation.slice(1,7).map(([key,label,Icon])=><button key={key} onClick={()=>choose(key)}><Icon size={20}/>{label}<ArrowUpRight size={16}/></button>)}</div></section>
          <section className="ad-panel"><h2>Publishing workflow</h2><ol><li>Make changes in the content editor.</li><li>Preview the full portfolio in another tab.</li><li>Save a private draft.</li><li>Publish the reviewed revision only.</li></ol><p>{demo?'Demo changes do not reach the real site.':'The public page keeps its fallback content if Supabase is temporarily unavailable.'}</p></section></div>
        </>}
        {contentSchema.fields[section]&&<section className="ad-panel ad-editor"><div className="ad-panel-title"><div><h2>{current[1]}</h2><p>Changes remain in your draft until you publish.</p></div></div><Field def={contentSchema.fields[section]} value={draft[section]} onChange={v=>setDraft(prev=>({...prev,[section]:v}))} upload={upload} library={library} demo={demo}/>{section==='seo'&&<p className="ad-muted">Updating these fields affects browser metadata. Rebuild and deploy once for static HTML/social preview bots to see changed SEO metadata; the canonical domain stays fixed.</p>}</section>}
        {section==='media'&&<section className="ad-panel"><h2>Media library</h2><p>Upload images/PDFs intended for public use. Reuse files in profile, projects, courses or CV. Removing a link does not delete a file used by another entry.</p><label className="ad-upload"><Plus size={17}/> Upload file<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(f)await upload(f,'image/jpeg,image/png,image/webp,application/pdf')}}/></label><div className="ad-assets">{library.map(x=><article key={x.name}>{/\.(jpg|jpeg|png|webp)$/i.test(x.name)?<img src={x.url} alt="Uploaded media"/>:<span>PDF</span>}<a href={x.url} target="_blank" rel="noopener noreferrer">{x.name}</a></article>)}</div>{!library.length&&<p className="ad-empty">No uploaded media yet. Existing portfolio assets stay available.</p>}</section>}
        {section==='history'&&<section className="ad-panel"><h2>Publish history</h2><p>Restore a published revision into your draft to review it before publishing again.</p>{history.map(x=><article className="ad-history" key={x.revision}><div>Revision {x.revision}<small>{new Date(x.published_at).toLocaleString()}</small></div><button className="ad-secondary" onClick={()=>restore(x.revision)}>Load as draft</button></article>)}{!history.length&&<p className="ad-empty">There are no published revisions in this environment.</p>}</section>}
        <div className="ad-bottom"><span><ShieldCheck size={19}/> {demo?'Demo only — changes are not live.':'Owner-only protected editing'}</span>{!demo&&<button className="ad-secondary" disabled={busy} onClick={reload}>Reload saved draft</button>}<button className="ad-secondary" disabled={busy} onClick={preview}><Eye size={16}/> Preview</button><button className="ad-primary" disabled={busy} onClick={save}><Save size={16}/> Save draft</button><button className="ad-publish" disabled={busy||dirty||revision===0||demo} onClick={publish}><Globe size={16}/> Publish site content</button></div>
      </div>
    </main>
  </div>
}
