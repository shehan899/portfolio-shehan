import {useEffect,useState} from 'react'
import {Sparkles,Plus,CalendarDays,Eye,Globe,LogOut,ShieldCheck,ChevronUp,ChevronDown,Trash2,Upload,ArrowUpRight,Clock,Play,Pause,RotateCcw} from 'lucide-react'
import {login,supabase,uploadMedia} from '../admin/adminService.js'
import {fetchPublished,previewKey} from '../services/portfolioContent.js'
import {createPreviewEnvelope} from '../data/previewSession.js'
import {defaultContent,validateContent} from '../data/contentModel.js'
import {EFFECTS,PRESETS,FLIGHT_ROUTES,MAX_SEASONS,makeSeason,normalizeSeasons,scheduledSeason,seasonStatus,seasonTime,sriLankaInput,isSeasonPaused} from '../data/seasonalModel.js'
import {resolveEffect,effectDefaults,CHARACTER_IDS,routeAllowed} from '../data/effectModel.js'
import {ART_PALETTES} from '../data/artworkPalette.js'
import {TYPE_PALETTES,TYPE_VARIANTS} from '../data/yearTypography.js'
import {cssGradient} from '../data/gradientPalette.js'
import {useArtworkSource} from './useArtworkSource.js'
import {EffectCanvas,SeasonGreeting} from './SeasonEffects.jsx'
import {loadSeasonData,applySeasonData} from './seasonService.js'
const demoAllowed=import.meta.env.DEV&&['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)
const clone=x=>JSON.parse(JSON.stringify(x))
const day=86400000
function Login({onLogin,onDemo,error,busy}){
 const [email,setEmail]=useState(''),[password,setPassword]=useState('')
 return <main className="ad-login"><div className="ad-login-box fx-login">
  <div className="ad-brand"><img className="ad-mark" src="../favicon.svg?v=4" alt=""/><div>SEASONAL FX <small>CELESTIAL EFFECTS STUDIO</small></div></div>
  <h1>Make the moment shine.</h1><p>Schedule seasonal experiences from a secure owner-only workspace.</p>
  {supabase?<form onSubmit={e=>{e.preventDefault();onLogin(email,password)}}><label className="ad-field">Owner email<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="ad-field">Password<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="ad-primary" disabled={busy}>Sign in</button></form>:<p>Supabase is not configured in this build.</p>}
  {error&&<div role="alert" className="ad-error">{error}</div>}{demoAllowed&&<button className="ad-secondary" onClick={onDemo}>Open local demo</button>}
  <a href="../">← Back to portfolio</a><a href="../admin/">Main portfolio admin</a>
 </div></main>
}
function RepeatInput({label,value,onChange,min=20}){
 const [unit,setUnit]=useState(value%60===0?'minutes':'seconds')
 const divisor=unit==='minutes'?60:1
 return <label className="ad-field"><span>{label}</span><div className="fx-repeat"><input aria-label={label+' interval'} type="number" min={min/divisor} max={3600/divisor} step={unit==='minutes'?'any':'1'} value={Number((value/divisor).toFixed(3))} onChange={e=>onChange(Math.round(Number(e.target.value)*divisor))}/><select aria-label={label+' unit'} value={unit} onChange={e=>setUnit(e.target.value)}><option value="seconds">Seconds</option><option value="minutes">Minutes</option></select></div><small>Repeat every {Math.floor(value/60)}m {value%60}s</small></label>
}
function ArtworkPalette({cfg,onChange}){
 const src=useArtworkSource(cfg)
 const typography=TYPE_VARIANTS.includes(cfg.artVariant)
 const fields=[['Start / main colour','palettePrimary'],['Middle / highlight','paletteSecondary'],['End / accent','paletteTrim']]
 return <div className="fx-palette ad-wide">
  <div className="fx-palette-preview"><img src={src} alt="2027 artwork colour preview" style={{filter:`brightness(${cfg.brightness}%) saturate(${cfg.saturation}%) hue-rotate(${cfg.hue}deg)`}}/></div>
  <label className="ad-field"><span>2027 artwork style</span><select value={cfg.artVariant} onChange={e=>onChange({artVariant:e.target.value})}><option value="ribbon">Flowing 3D ribbon lettering</option><option value="script">Signature calligraphy · metallic</option><option value="elegant">Elegant modern · champagne</option><option value="minimal">Modern slim · geometric</option><option value="vibrant">Original chrome cyan / pink / gold</option><option value="gold">Classic metallic gold</option><option value="custom">Custom colour combination</option></select></label>
  <div className="fx-palette-presets">{[...TYPE_PALETTES,...ART_PALETTES].map(({name,colors})=><button type="button" className="fx-palette-choice" key={name} aria-pressed={(typography||cfg.artVariant==='custom'||cfg.gradientMode!=='auto')&&fields.every(([,key],i)=>cfg[key].toLowerCase()===colors[i].toLowerCase())} onClick={()=>onChange({artVariant:typography||cfg.gradientMode!=='auto'?cfg.artVariant:'custom',palettePrimary:colors[0],paletteSecondary:colors[1],paletteTrim:colors[2],hue:0,saturation:typography?112:122,brightness:typography?106:116})}><span aria-hidden="true">{colors.map((c,i)=><i key={i} style={{backgroundColor:c}}/>)}</span>{name}</button>)}</div>
  <label className="ad-field"><span>Colour finish</span><select value={cfg.gradientMode} onChange={e=>onChange({gradientMode:e.target.value})}><option value="auto">Original / metallic palette</option><option value="solid">Solid colour</option><option value="linear">Linear gradient (3 colours)</option><option value="radial">Radial gradient (3 colours)</option></select></label>
  <div className="fx-gradient-swatch" aria-label="Selected colour blend" style={{background:cssGradient(cfg)}}/>
  {cfg.gradientMode==='linear'&&<label className="ad-field"><span>Gradient direction ({cfg.gradientAngle}°)</span><input type="range" min="0" max="360" step="5" value={cfg.gradientAngle} onChange={e=>onChange({gradientAngle:Number(e.target.value)})}/></label>}
  {(cfg.gradientMode==='linear'||cfg.gradientMode==='radial')&&<label className="ad-field"><span>Middle colour position ({cfg.gradientMiddle}%)</span><input type="range" min="10" max="90" step="1" value={cfg.gradientMiddle} onChange={e=>onChange({gradientMiddle:Number(e.target.value)})}/></label>}
  {(typography||cfg.artVariant==='custom'||cfg.gradientMode!=='auto')&&<div className="fx-palette-colors">{fields.map(([label,key])=><label className="ad-field" key={key}>{label}<input type="color" value={cfg[key]} onChange={e=>onChange({[key]:e.target.value})}/></label>)}</div>}
  <small>Mix any three colours. Choose a solid, angled or radial gradient, or keep the original metallic shading.</small>
 </div>
}
function EffectOptions({effect,season,onChange}){
 const id=effect.id,cfg=resolveEffect(season,id),character=CHARACTER_IDS.includes(id),fw=id==='fireworks',star=id==='valentine-stars',accent=id==='valentine-accent'
 const update=(key,value)=>{
  const next={...cfg,[key]:value}
  // Keep timing valid when the repeat window is shortened.
  if(key==='repeat'&&next.mode==='timed')next.duration=Math.min(next.duration,Math.max(character?3:fw?4:star?2:1,value-(character||star?2:0)))
  onChange({...season,effectSettings:{...season.effectSettings,[id]:next}})
 }
 const n=(label,key,min,max,step=1)=><label className="ad-field"><span>{label}</span><input type="number" min={min} max={max} step={step} value={cfg[key]} onChange={e=>update(key,Number(e.target.value))}/></label>
 const sel=(label,key,options)=><label className="ad-field"><span>{label}</span><select value={cfg[key]} onChange={e=>update(key,e.target.value)}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
 const color=(label,key)=><label className="ad-field"><span>{label}</span><input type="color" value={cfg[key]} onChange={e=>update(key,e.target.value)}/></label>
 return <details className="fx-effect-options" open={fw||id==='year2027'}>
 <summary><strong>{effect.name}</strong><span>{cfg.mode==='continuous'?'Continuous':cfg.duration+'s · every '+Math.floor(cfg.repeat/60)+'m '+cfg.repeat%60+'s'}</span></summary>
 <div className="fx-effect-body"><p>These settings affect only {effect.name.toLowerCase()}, not the other effects.</p>
 <div className="ad-field-grid">
 {!character&&!fw&&!star&&sel('Display mode','mode',[['continuous','Continuous while season is active'],['timed','Repeat in a timed window']])}
 {cfg.mode==='timed'&&<>{n(character?'Visible / travel duration (seconds)':'Visible duration (seconds)','duration',character?3:fw?4:star?2:1,character?30:star?20:600)}<RepeatInput label={effect.name+' repeat'} min={character?5:fw?8:5} value={cfg.repeat} onChange={v=>update('repeat',v)}/></>}
 {!accent&&sel('Animation speed','speed',[['slow','Slow'],['normal','Normal'],['fast','Fast']])}
 {n(accent?'Background & rim glow opacity (%)':'Opacity (%)','opacity',20,100)}
 {!character&&<>{id==='lanterns'?<>{sel('Lantern palette','lanternPalette',[['classic','Traditional multicolour'],['custom','Custom two colours']])}{cfg.lanternPalette==='custom'&&<>{color('Lantern colour 1','color')}{color('Lantern colour 2','lanternColor2')}</>}</>:['erabadu','koha'].includes(id)?null:color('Effect colour','color')}{!accent&&!['lanterns','erabadu','koha'].includes(id)&&sel(star?'Star brightness':'Intensity / density','intensity',[['low','Low'],['medium','Balanced'],['high','High (device adapts)']])}{!accent&&n(fw?'Burst size (%)':'Effect size (%)','scale',50,160)}</>}
 {fw&&<>{n('Rockets per show','count',1,5)}{n('Launch separation (seconds)','spacing',1,3,.5)}{sel('Burst shape','shape',[['round','Classic spherical'],['mixed','Classic + heart sparks'],['heart','Heart-shaped sparks']])}{cfg.shape!=='round'&&color('Heart spark colour','heartColor')}</>}
 {character&&<>{id==='year2027'&&<ArtworkPalette cfg={cfg} onChange={patch=>onChange({...season,effectSettings:{...season.effectSettings,[id]:{...cfg,...patch}}})}/>}{sel('Movement / reveal','route',[...(id==='year2027'?[['spark-write','Firework write-on & finale']]:[]),...FLIGHT_ROUTES].filter(([route])=>routeAllowed(id,route)))}{id==='year2027'&&cfg.route==='spark-write'&&<>{color('Writing spark colour','color')}{color('Finale burst colour','trailColor')}{sel('Finale intensity','intensity',[['low','Soft'],['medium','Balanced'],['high','Grand finale']])}</>}{id==='sleigh'&&<><label className="ad-check"><input type="checkbox" checked={cfg.wakeEnabled} onChange={e=>update('wakeEnabled',e.target.checked)}/> Magical snow wake</label>{cfg.wakeEnabled&&<>{sel('Snow wake density','intensity',[['low','Soft'],['medium','Magical'],['high','Grand snowy wake']])}{color('Snow wake colour','wakeColor')}</>}</>}{sel('Vertical placement','position',[['top','Upper screen'],['middle','Middle screen'],['bottom','Lower screen']])}{n('Artwork size (px)','size',60,450)}{n('Brightness (%)','brightness',60,160)}{n('Colour saturation (%)','saturation',30,200)}{n('Hue shift (degrees)','hue',-180,180)}{cfg.route!=='spark-write'&&<><label className="ad-check"><input type="checkbox" checked={cfg.trail} onChange={e=>update('trail',e.target.checked)}/> Optional path trace</label>{cfg.trail&&color('Trail colour','trailColor')}</>}</>}
 </div><button className="ad-small" onClick={()=>onChange({...season,effectSettings:{...season.effectSettings,[id]:effectDefaults(season,id)}})}><RotateCcw size={14}/> Reset this effect</button></div>
 </details>
}
function ScheduleEditor({season,onChange,onUpload,busy,demo}){
 const set=(key,value)=>onChange({...season,[key]:value,...(key==='end'&&season.pausedUntil===season.end?{pausedUntil:value}:{})})
 const toggle=id=>set('effects',season.effects.includes(id)?season.effects.filter(e=>e!==id):[...season.effects,id])
 const extend=days=>{const t=seasonTime(season.end);if(Number.isFinite(t))set('end',sriLankaInput(t+days*day))}
 return <>
 <div className="ad-field-grid">
  <label className="ad-field"><span>Season name</span><input maxLength={80} value={season.name} onChange={e=>set('name',e.target.value)}/></label>
  <label className="ad-field"><span>Greeting</span><input maxLength={160} value={season.message} onChange={e=>set('message',e.target.value)}/></label>
  <label className="ad-field"><span>Starts (Sri Lanka time)</span><input type="datetime-local" value={season.start} onChange={e=>set('start',e.target.value)}/></label>
  <label className="ad-field"><span>Ends (Sri Lanka time)</span><input type="datetime-local" value={season.end} onChange={e=>set('end',e.target.value)}/></label>
  <div className="fx-extend ad-wide"><Clock size={17}/><span>Extend end date</span><button className="ad-small" onClick={()=>extend(1)}>+1 day</button><button className="ad-small" onClick={()=>extend(7)}>+7 days</button></div>
  <label className="ad-check"><input type="checkbox" checked={season.enabled} onChange={e=>set('enabled',e.target.checked)}/> Enabled schedule</label>
  <label className="ad-field"><span>Accent colour</span><input type="color" value={season.accent} onChange={e=>set('accent',e.target.value)}/></label>
 </div>
 <div className="fx-divider"/>
 <div className="fx-section-title"><div><h3>Free effect library</h3><p>Mix up to three original, lightweight effects.</p></div><span className="ad-pill">{season.effects.length}/3</span></div>
 <div className="fx-library">{EFFECTS.map((effect,i)=><button key={effect.id} className={'fx-effect-card '+(season.effects.includes(effect.id)?'fx-selected':'')} onClick={()=>toggle(effect.id)} disabled={!season.effects.includes(effect.id)&&season.effects.length>=3} aria-pressed={season.effects.includes(effect.id)}><span className={'fx-art fx-art-'+effect.id} aria-hidden="true">{['✦','❄','✧','◇','✿','☄','◉','◌','☾','✧','☾','✦'][i]}</span><div><strong>{effect.name}</strong><small>{effect.description}</small></div><span className="fx-check">{season.effects.includes(effect.id)?'✓':'+'}</span></button>)}</div>
 <div className="fx-divider"/>
 <div className="fx-section-title"><div><h3>Customize each effect</h3><p>Set independent duration, frequency, colours and visual settings. Deselecting an effect preserves its configuration.</p></div></div>
 {season.effects.map(id=><EffectOptions key={id} effect={EFFECTS.find(e=>e.id===id)} season={season} onChange={onChange}/>)}
 <div className="fx-divider"/>
 <div className="fx-section-title"><div><h3>Custom animation</h3><p>Upload a transparent PNG, WebP or animated WebP (maximum 2 MB). No scripts or paid services.</p></div></div>
 <div className="ad-field-grid">
  <div className="ad-field ad-wide">{season.assetUrl&&<img className="fx-custom-preview" src={season.assetUrl} alt="Selected animation asset"/>}
   <label className="ad-upload"><Upload size={16}/> Upload PNG / WebP<input type="file" accept="image/png,image/webp" disabled={busy||demo} onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(file){const url=await onUpload(file);if(url)set('assetUrl',url)}}}/></label>
   {demo&&<small>Uploads are available only with the real owner account.</small>}{season.assetUrl&&<button className="ad-small ad-danger" onClick={()=>set('assetUrl','')}>Remove animation</button>}</div>
 </div>
 {season.assetUrl&&<EffectOptions key="custom" effect={{id:'custom',name:'Uploaded animation'}} season={season} onChange={onChange}/>}

 </>
}
export default function SeasonStudio(){
 const [demo,setDemo]=useState(demoAllowed&&new URLSearchParams(location.search).get('demo')==='1')
 const [owner,setOwner]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState('')
 const [seasons,setSeasons]=useState([]),[saved,setSaved]=useState([]),[revision,setRevision]=useState(0),[selected,setSelected]=useState(null)
 const [ready,setReady]=useState(false),[publicContent,setPublicContent]=useState(defaultContent),[pausedPreview,setPausedPreview]=useState(false)
 const [now,setNow]=useState(Date.now)
 const dirty=JSON.stringify(seasons)!==JSON.stringify(saved)
 const current=seasons.find(s=>s.id===selected)||seasons[0]
 const live=scheduledSeason(saved,now)
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),10000);return()=>clearInterval(t)},[])
 useEffect(()=>{if(!dirty)return;const warn=e=>{e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty])
 useEffect(()=>{if(!supabase)return;const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){setOwner(false);setReady(false);setSeasons([]);setSaved([]);setRevision(0);setSelected(null)}});return()=>subscription.unsubscribe()},[])
 const load=async()=>{const r=await loadSeasonData();setSeasons(r.seasons);setSaved(clone(r.seasons));setRevision(r.revision);setSelected(r.seasons[0]?.id||null);setReady(r.available);setNotice('Schedules loaded.')}
 const signIn=async(email,password)=>{setBusy(true);setError('');try{await login(email,password);setOwner(true);const content=await fetchPublished();if(content)setPublicContent(content);try{await load()}catch(e){setError('Signed in. '+e.message+' Run the one-time SQL setup to enable schedules.')}}catch{setError('Sign-in or owner verification failed.');await supabase?.auth.signOut()}finally{setBusy(false)}}
 const add=preset=>{if(seasons.length>=MAX_SEASONS)return;const next=makeSeason(preset);setSeasons(prev=>[...prev,next]);setSelected(next.id);setPausedPreview(false);setError('')}
 const change=next=>setSeasons(prev=>prev.map(s=>s.id===next.id?next:s))
 const move=(index,delta)=>{setSeasons(prev=>{const n=[...prev];[n[index],n[index+delta]]=[n[index+delta],n[index]];return n})}
 const remove=id=>{if(!window.confirm('Remove this season from the editable schedule? No change is public until applied.'))return;setSeasons(prev=>prev.filter(s=>s.id!==id));if(selected===id)setSelected(null)}
 const apply=async()=>{const v=normalizeSeasons(seasons);if(v.errors.length){setError(v.errors.join(' · '));return}
  if(demo){setSaved(clone(v.data));setSeasons(v.data);setRevision(n=>n+1);setNotice('Demo schedule saved locally in memory. Nothing public changed.');setError('');return}
  if(!ready)return
  if(!window.confirm('Apply the seasonal schedule and effects to your public portfolio? Future schedules start automatically.'))return
  setBusy(true);setError('')
  try{const result=await applySeasonData(v.data,revision);setSeasons(result.seasons);setSaved(clone(result.seasons));setRevision(result.revision);setNotice('Season schedules applied securely. The portfolio content is unchanged.')}
  catch(e){setError(e.message)}finally{setBusy(false)}
 }
 const upload=async file=>{if(!['image/png','image/webp'].includes(file.type)||file.size>2*1024*1024){setError('Choose a PNG or WebP file under 2 MB.');return null}
  if(!window.confirm('Uploaded animation files are public immediately even before scheduling. Continue?'))return null
  setBusy(true);try{return await uploadMedia(file,'image/png,image/webp')}catch{setError('Upload failed. Verify storage access.');return null}finally{setBusy(false)}}
 const preview=()=>{if(!current)return;const checked=normalizeSeasons([current]);if(checked.errors.length){setError(checked.errors[0]);return}
  const forced={...current,start:sriLankaInput(Date.now()-60000),end:sriLankaInput(Date.now()+1800000),enabled:true,pausedUntil:''}
  const {data,errors}=validateContent({...publicContent,seasonalSettings:[forced]},{stored:true});if(errors.length){setError(errors[0]);return}
  try{sessionStorage.setItem(previewKey,JSON.stringify(createPreviewEnvelope(data)));const tab=window.open(new URL('../?adminPreview=1',location.href),'_blank');if(!tab)throw Error();tab.opener=null;setNotice('Private website preview opened for 30 minutes. No public changes.')}
  catch{setError('Could not open the preview. Allow pop-ups.')}finally{try{sessionStorage.removeItem(previewKey)}catch{/* storage unavailable */}}}
 const exit=async()=>{if(dirty&&!window.confirm('Discard unsaved seasonal changes?'))return;if(demo){setDemo(false);setSeasons([]);setSaved([]);return}await supabase.auth.signOut()}
 if(!demo&&!owner)return <Login onLogin={signIn} onDemo={()=>setDemo(true)} busy={busy} error={error}/>
 return <div className="fx-studio">
  <header className="fx-top"><div className="ad-brand"><img className="ad-mark" src="../favicon.svg?v=4" alt=""/><div>SEASONAL FX <small>OWNER WORKSPACE</small></div></div><div className="fx-top-actions"><a href="../" className="ad-secondary" target="_blank" rel="noopener noreferrer"><Globe size={16}/> View website</a><a href="../admin/" className="ad-secondary"><ArrowUpRight size={16}/> Portfolio admin</a><button className="ad-icon" aria-label="Sign out" onClick={exit}><LogOut size={18}/></button></div></header>
  <main className="fx-workspace">
   <section className="fx-intro"><div><span className="ad-kicker">SCHEDULE · CUSTOMIZE · CELEBRATE</span><h1>Every season,<br/>a little magic.</h1><p>Give your portfolio a fresh atmosphere without changing its original design. Schedule in Sri Lanka time and let the effects start and stop automatically.</p></div><div className="fx-live"><div className="ad-pill"><ShieldCheck size={14}/> {demo?'Local demo': 'Owner verified'}</div><small>Current published season</small><strong>{live?live.name:'Original theme'}</strong><span>{live?seasonStatus(live,now):'No active schedule'}</span><small>Revision {revision}</small></div></section>
   {error&&<div className="ad-error" role="alert">{error}</div>}{notice&&<div className="ad-notice" role="status">{notice}</div>}
   {!demo&&!ready&&<div className="ad-panel"><h2>One-time database setup needed</h2><p>Seasonal settings are stored separately from portfolio content. Complete the SQL setup first, then reload.</p><button className="ad-secondary" onClick={async()=>{setBusy(true);try{await load();setError('')}catch(e){setError(e.message)}finally{setBusy(false)}}} disabled={busy}>Retry connection</button></div>}
   <section className="ad-panel"><div className="fx-section-title"><div><h2>Start from a preset</h2><p>Choose a free seasonal design and customize it.</p></div><span className="ad-pill">{seasons.length}/{MAX_SEASONS}</span></div><div className="fx-presets">{PRESETS.map((p,i)=><button key={p.name} className="fx-preset" disabled={seasons.length>=MAX_SEASONS||(!ready&&!demo)} onClick={()=>add(p)} style={{'--preset-accent':p.accent}}><span aria-hidden="true">{['✦','❄','◇','✿','✧','◇','◉','☾','✿','✧','◉','☾','♡'][i]}</span><strong>{p.name}</strong><small><Plus size={13}/> Add season</small></button>)}</div></section>
   <div className="fx-columns">
    <section className="ad-panel fx-schedules"><div className="fx-section-title"><div><h2>Schedules</h2><p>Top entries have priority if dates overlap.</p></div><button className="ad-small" disabled={seasons.length>=MAX_SEASONS||(!ready&&!demo)} onClick={()=>add({name:'Custom season',message:'',effects:[],accent:'#9CDDFF'})}><Plus size={16}/> New</button></div>
    {!seasons.length&&<div className="ad-empty">No schedules yet. Pick a preset or create your own.</div>}
    {seasons.map((s,i)=><div key={s.id} className={'fx-schedule-row '+(current?.id===s.id?'fx-selected':'')}><button className="fx-schedule-select" aria-pressed={current?.id===s.id} onClick={()=>{setSelected(s.id);setPausedPreview(false)}}><strong>{s.name||'Untitled season'}</strong><small><CalendarDays size={12}/> {s.start?.slice(0,10)} – {s.end?.slice(0,10)}</small><span>{seasonStatus(s,now)}</span></button><div className="fx-schedule-tools"><button className="ad-icon" aria-label="Move schedule up" disabled={i===0} onClick={()=>move(i,-1)}><ChevronUp size={16}/></button><button className="ad-icon" aria-label="Move schedule down" disabled={i===seasons.length-1} onClick={()=>move(i,1)}><ChevronDown size={16}/></button><button className="ad-icon ad-danger" aria-label="Delete schedule" onClick={()=>remove(s.id)}><Trash2 size={16}/></button></div></div>)}
    </section>
    <section className="ad-panel fx-editor">{current?<><div className="fx-section-title"><div><h2>{current.name||'Untitled season'}</h2><p>Changes remain in this workspace until you apply them.</p></div></div>
    <div className="fx-preview"><div className="fx-preview-text"><span>ORBITAL / PREVIEW</span><h3>Shehan Kavinda</h3><SeasonGreeting season={current}/></div><EffectCanvas season={current} paused={pausedPreview}/></div>
    <div className="fx-preview-actions"><button className="ad-small" onClick={()=>setPausedPreview(v=>!v)}>{pausedPreview?<Play size={15}/>:<Pause size={15}/>} {pausedPreview?'Play preview':'Pause preview'}</button><button className="ad-secondary" onClick={preview}><Eye size={16}/> Preview on website</button></div>
    {current.enabled&&seasonTime(current.start)<=now&&now<seasonTime(current.end)&&<div className="fx-preview-actions">
      {isSeasonPaused(current,now)?<><span>Suspended until {current.pausedUntil.replace('T',' ')}</span><button className="ad-small" onClick={()=>change({...current,pausedUntil:''})}><Play size={15}/> Resume</button></>:<><button className="ad-small" onClick={()=>change({...current,pausedUntil:sriLankaInput(Math.min(now+3600000,seasonTime(current.end)))})}><Pause size={15}/> Pause 1 hour</button><button className="ad-small ad-danger" onClick={()=>change({...current,pausedUntil:current.end})}>Suspend until end</button></>}
    </div>}
    <ScheduleEditor key={current.id} season={current} onChange={change} onUpload={upload} busy={busy} demo={demo}/></>:<div className="ad-empty">Choose a preset to start editing.</div>}</section>
   </div>
   <div className="ad-bottom fx-bottom"><span><Sparkles size={16}/> {dirty?'Unsaved seasonal changes':'No unsaved changes'} · {demo?'DEMO':'Owner only'}</span><button className="ad-secondary" disabled={busy||!dirty} onClick={()=>{setSeasons(clone(saved));setSelected(saved[0]?.id||null);setError('')}}><RotateCcw size={15}/> Undo edits</button><button className="ad-primary" disabled={busy||!dirty||(!ready&&!demo)} onClick={apply}><Globe size={16}/> {demo?'Save demo':'Apply schedule'}</button></div>
  </main>
 </div>
}
