import {useEffect,useState} from 'react'
import {activeSeason,scheduledSeason} from '../data/seasonalModel.js'
export function useActiveSeason(seasons,includePaused=false){
 const select=includePaused?scheduledSeason:activeSeason
 const [active,setActive]=useState(()=>select(seasons))
 useEffect(()=>{
  const tick=()=>setActive(select(seasons))
  tick()
  if(!seasons?.length)return
  const timer=setInterval(tick,1000)
  document.addEventListener('visibilitychange',tick)
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',tick)}
 },[seasons,select])
 return active
}
