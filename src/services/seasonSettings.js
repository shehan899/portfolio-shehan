import {useEffect,useState} from 'react'
import {config,configured} from './portfolioContent.js'
import {normalizeSeasons} from '../data/seasonalModel.js'
import {usePortfolio,usePortfolioPreview} from '../data/portfolioContext.js'
const EMPTY=[]
export async function fetchSeasonSettings(signal){
 if(!configured)return {seasons:EMPTY,revision:0,available:false}
 const response=await fetch(config.url+'/rest/v1/portfolio_season_settings?id=eq.true&select=settings,revision',{headers:{apikey:config.key},signal,cache:'no-store'})
 if(!response.ok)throw new Error('Season settings unavailable. Complete the one-time SQL setup.')
 const rows=await response.json()
 if(!rows[0])throw new Error('Season settings not initialized.')
 const {data,errors}=normalizeSeasons(rows[0].settings)
 if(errors.length)throw new Error('Invalid saved seasonal settings.')
 return {seasons:data,revision:rows[0].revision,available:true}
}
export function usePublishedSeasons(){
 const data=usePortfolio(),preview=usePortfolioPreview()
 const [seasons,setSeasons]=useState(EMPTY)
 useEffect(()=>{
  if(preview)return
  let controller
  const update=()=>{
   if(document.hidden)return
   controller?.abort()
   controller=new AbortController()
   fetchSeasonSettings(controller.signal).then(r=>setSeasons(r.seasons)).catch(()=>{})
  }
  update()
  // Refresh in open tabs, without polling continuously when hidden.
  const timer=setInterval(update,30000)
  document.addEventListener('visibilitychange',update)
  return ()=>{controller?.abort();clearInterval(timer);document.removeEventListener('visibilitychange',update)}
 },[preview])
 return preview?data.seasonalSettings:seasons
}
