import {useEffect,useState} from 'react'
import RealFireworks from './RealFireworks.jsx'
import CharacterFlyby from './CharacterFlyby.jsx'
import santa from '../assets/seasonal/santa-sleigh.webp'
import ghost from '../assets/seasonal/moonlit-ghost.webp'
import yearArt from '../assets/seasonal/year-2027.webp'
import './effects.css'


function useMotion(){
 const query=()=>matchMedia('(prefers-reduced-motion: reduce)')
 const [state,setState]=useState(()=>({reduced:query().matches,visible:!document.hidden,compact:innerWidth<760||navigator.hardwareConcurrency<=4}))
 useEffect(()=>{
  const q=query()
  const update=()=>setState({reduced:q.matches,visible:!document.hidden,compact:innerWidth<760||navigator.hardwareConcurrency<=4})
  q.addEventListener('change',update);document.addEventListener('visibilitychange',update);window.addEventListener('resize',update)
  return ()=>{q.removeEventListener('change',update);document.removeEventListener('visibilitychange',update);window.removeEventListener('resize',update)}
 },[])
 return state
}

const colour=['#ffd18a','#9ddcff','#ffffff','#f5a9c9']
function particleStyle(i,n){
 return {'--x':((i*137.508)%100)+'%','--delay':(-i*1.19)+'s','--drift':((i%5)-2)*32+'px','--duration':(8+(i*7)%10)+'s','--size':(3+(i*3)%8)+'px','--tone':colour[i%colour.length],'--i':i,'--n':n}
}
export function EffectCanvas({season,paused=false,fixed=false}){
 const {reduced,visible,compact}=useMotion()
 if(!season||paused||reduced||!visible)return null
 const effective=compact?'low':season.intensity
 const count=effective==='high'?24:effective==='medium'?16:9
 const speed=season.speed==='slow'?1.4:season.speed==='fast'?.75:1
 return <div className={'fx-layer '+(fixed?'fx-fixed':'fx-contained')} aria-hidden="true" style={{'--fx-accent':season.accent,'--fx-speed':speed}}>
  {season.effects.map(effect=>{
   if(['sleigh','ghost','year2027'].includes(effect))return <CharacterFlyby key={effect} src={effect==='sleigh'?santa:effect==='ghost'?ghost:yearArt} route={season.characterRoute} interval={season.characterInterval} travel={season.characterTravel} trail={season.characterTrail} accent={season.characterTrailColor} position={season.characterPosition} size={season.characterSize} compact={compact} speed={speed} mirror={effect!=='year2027'} preview={!fixed}/>
   if(effect==='fireworks')return <RealFireworks key={effect} accent={season.fireworkColor} intensity={effective} speed={speed} compact={compact} preview={!fixed} repeat={season.fireworkRepeat} volleys={season.fireworkCount} spacing={season.fireworkSpacing} scale={season.fireworkScale} shape={season.fireworkShape} heartColor={season.fireworkHeartColor}/>
   if(effect==='moonlight')return <div key={effect} className="fx-moonlight"><span/></div>
   if(effect==='heritage')return <div key={effect} className="fx-heritage-lights"><i/><i/><i/></div>
   if(effect==='oil-lamps')return <div key={effect} className="fx-oil-lamps">{[0,1,2].slice(0,compact?2:3).map(n=><i key={n} style={{'--lamp-x':(n===0?8:n===1?83:48)+'%','--lamp-delay':(-n*1.1)+'s'}}><span/></i>)}</div>
   const n=effect==='lanterns'?Math.min(5,Math.ceil(count/4)):effect==='meteor'?Math.min(4,Math.ceil(count/5)):effect==='bokeh'?Math.min(9,count):count
   return <div key={effect} className={'fx-particles fx-'+effect}>{Array.from({length:n},(_,i)=><i key={i} style={particleStyle(i,n)}>{effect==='lanterns'&&<span/>}</i>)}</div>
  })}
  {season.assetUrl&&<CharacterFlyby src={season.assetUrl} route={season.assetMotion} position={season.assetPosition} size={season.assetSize} interval={season.assetInterval} travel={season.assetTravel} accent={season.characterTrailColor} trail={season.characterTrail} compact={compact} speed={speed} mirror={false} preview={!fixed}/>}
 </div>
}
export function SeasonGreeting({season,paused,onToggle}){
 if(!season)return null
 return <div className="fx-greeting" style={{'--fx-accent':season.accent}}>
  {season.message&&<span>{season.message}</span>}
  {onToggle&&(season.effects.length>0||season.assetUrl)&&<button type="button" aria-pressed={paused} onClick={onToggle}>{paused?'Show effects':'Pause effects'}</button>}
 </div>
}
