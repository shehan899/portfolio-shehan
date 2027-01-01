import {useEffect,useState} from 'react'
import {Pause,Play,Clock,Sparkles} from 'lucide-react'
import {loadSeasonData,applySeasonData} from '../seasons/seasonService.js'
import {scheduledSeason,isSeasonPaused,sriLankaInput,seasonTime} from '../data/seasonalModel.js'

export default function SeasonQuickControl(){
 const [data,setData]=useState(null),[now,setNow]=useState(Date.now),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const active=scheduledSeason(data?.seasons,now)
 useEffect(()=>{
  let mounted=true
  const load=()=>loadSeasonData().then(r=>{if(mounted)setData(r)}).catch(()=>{})
  load()
  const refresh=setInterval(load,30000),clock=setInterval(()=>setNow(Date.now()),1000)
  document.addEventListener('visibilitychange',load)
  return()=>{mounted=false;clearInterval(refresh);clearInterval(clock);document.removeEventListener('visibilitychange',load)}
 },[])
 if(!active)return null
 const paused=isSeasonPaused(active,now)
 const action=async mode=>{
  const message=mode==='resume'?'Resume this seasonal effect now?':mode==='pause'?'Pause the seasonal effect for up to one hour?':'Suspend this seasonal effect until its scheduled end?'
  if(!window.confirm(message))return
  setBusy(true);setError('')
  const until=mode==='resume'?'':mode==='pause'?sriLankaInput(Math.min(now+3600000,seasonTime(active.end))):active.end
  const next=data.seasons.map(s=>s.id===active.id?{...s,pausedUntil:until}:s)
  try{setData(await applySeasonData(next,data.revision))}
  catch(e){setError(e.message);try{setData(await loadSeasonData())}catch{/* preserve error */}}
  finally{setBusy(false)}
 }
 return <section className="ad-panel ad-season-control" aria-label="Active season quick control">
  <div><span className="ad-kicker"><Sparkles size={13}/> SEASONAL FX · LIVE SCHEDULE</span><h2>{active.name}</h2><p>{paused?'Suspended until '+active.pausedUntil.replace('T',' ')+' (Sri Lanka time)':'Active until '+active.end.replace('T',' ')+' (Sri Lanka time)'}</p>{error&&<p className="ad-error" role="alert">{error}</p>}</div>
  <div className="ad-season-actions">{paused?<button className="ad-primary" disabled={busy} onClick={()=>action('resume')}><Play size={16}/> Resume now</button>:<><button className="ad-secondary" disabled={busy} onClick={()=>action('pause')}><Clock size={16}/> Pause 1 hour</button><button className="ad-secondary ad-danger" disabled={busy} onClick={()=>action('suspend')}><Pause size={16}/> Suspend until end</button></>}</div>
 </section>
}
