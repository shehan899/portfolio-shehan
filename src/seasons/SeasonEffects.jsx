import {useEffect,useState} from 'react'
import StarlightHeart from './StarlightHeart.jsx'
import RoseQuartzAccent from './RoseQuartzAccent.jsx'
import AvuruduDawn from './AvuruduDawn.jsx'
import RealFireworks from './RealFireworks.jsx'
import CharacterFlyby from './CharacterFlyby.jsx'
import HangingLanterns from './HangingLanterns.jsx'
import SparkWrittenYear from './SparkWrittenYear.jsx'
import {resolveEffect,normalizeEffectSettings,CHARACTER_IDS} from '../data/effectModel.js'
import santa from '../assets/seasonal/santa-sleigh.webp'
import ghost from '../assets/seasonal/moonlit-ghost.webp'
import {useArtworkSource} from './useArtworkSource.js'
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
// Fine layered snow: evenly dispersed, with different falling speeds and
// mostly tiny crystals instead of the older handful of large glowing circles.
function snowStyle(i){
 const close=i%9===0
 const size=close?5.2+(i%4)*.6:2.1+((i*17)%29)/10
 return {'--x':((i*137.508)%100)+'%','--delay':(-(i*2.71)%21)+'s','--drift':((i%7)-3)*18+'px','--duration':(11+(i*7)%13)+'s','--size':size+'px','--snow-alpha':close?.9:.42+(i%5)*.09,'--snow-spin':((i%5)-2)*28+'deg'}
}
function Snowfall({compact,intensity}){
 const n=compact?(intensity==='high'?72:intensity==='medium'?58:48):intensity==='high'?108:intensity==='medium'?78:52
 return <div className="fx-particles fx-snow">{Array.from({length:n},(_,i)=><i key={i} style={snowStyle(i)}/>)}</div>
}
function EffectWindow({mode,duration,repeat,children}){
 const [visible,setVisible]=useState(true)
 useEffect(()=>{
  if(mode==='continuous'||duration>=repeat)return
  let timer,started=Date.now()
  const tick=()=>{
   const phase=(Date.now()-started)%(repeat*1000)
   const on=phase<duration*1000
   setVisible(on)
   timer=setTimeout(tick,Math.max(20,(on?duration*1000:repeat*1000)-phase))
  }
  timer=setTimeout(tick,0)
  return()=>clearTimeout(timer)
 },[mode,duration,repeat])
 return mode==='continuous'||duration>=repeat||visible?children:null
}
function SingleEffect({effect,season,compact,fixed}){
 const cfg=resolveEffect(season,effect)
 const yearArt=useArtworkSource(cfg,effect==='year2027')
 if(effect==='koha'&&season.effects.includes('erabadu'))return null
 if(normalizeEffectSettings({[effect]:cfg},season,[effect]).errors.length)return null
 const effective=compact?'low':cfg.intensity
 const count=effective==='high'?24:effective==='medium'?16:9
 const speed=cfg.speed==='slow'?1.4:cfg.speed==='fast'?.75:1
 let content
 if(effect==='year2027'&&cfg.route==='spark-write')content=<SparkWrittenYear src={yearArt} cfg={cfg} compact={compact} preview={!fixed}/>
 else if(CHARACTER_IDS.includes(effect))content=<CharacterFlyby src={effect==='custom'?season.assetUrl:effect==='sleigh'?santa:effect==='ghost'?ghost:yearArt} route={cfg.route} interval={cfg.repeat} travel={cfg.duration} trail={cfg.trail} accent={cfg.trailColor} position={cfg.position} size={cfg.size} compact={compact} speed={speed} mirror={effect==='sleigh'||effect==='ghost'} preview={!fixed} brightness={cfg.brightness} saturation={cfg.saturation} hue={cfg.hue} sleigh={effect==='sleigh'} wakeEnabled={effect==='sleigh'&&cfg.wakeEnabled} wakeColor={cfg.wakeColor} wakeIntensity={cfg.intensity}/>
 else if(effect==='fireworks')content=<RealFireworks accent={cfg.color} intensity={effective} speed={speed} compact={compact} preview={!fixed} repeat={cfg.repeat} volleys={cfg.count} spacing={cfg.spacing} scale={cfg.scale} shape={cfg.shape} heartColor={cfg.heartColor}/>
 else if(effect==='snow')content=<Snowfall compact={compact} intensity={cfg.intensity}/>
 else if(effect==='lanterns')content=<HangingLanterns compact={compact} fixed={fixed} scale={cfg.scale} palette={cfg.lanternPalette} color={cfg.color} color2={cfg.lanternColor2}/>
 else if(effect==='avurudu-sun')content=<AvuruduDawn effect={effect} cfg={cfg} fixed={fixed} compact={compact}/>
 else if(effect==='erabadu')content=<AvuruduDawn effect={effect} cfg={cfg} fixed={fixed} compact={compact} birdCfg={season.effects.includes('koha')?resolveEffect(season,'koha'):null}/>
 else if(effect==='koha')content=<AvuruduDawn effect='erabadu' cfg={resolveEffect(season,'erabadu')} fixed={fixed} compact={compact} birdCfg={{...cfg,opacity:100,mode:'continuous'}}/>
 else if(effect==='valentine-stars')content=<StarlightHeart cfg={cfg} compact={compact} fixed={fixed}/>
 else if(effect==='valentine-accent')content=<RoseQuartzAccent cfg={cfg} fixed={fixed}/>
 else if(effect==='moonlight')content=<div className="fx-moonlight"><span/></div>
 else if(effect==='heritage')content=<div className="fx-heritage-lights">{[0,1,2].slice(0,effective==='high'?3:effective==='medium'?2:1).map(n=><i key={n}/>)}</div>
 else if(effect==='oil-lamps')content=<div className="fx-oil-lamps">{[0,1,2].slice(0,compact||effective==='low'?2:3).map(n=><i key={n} style={{'--lamp-x':(n===0?8:n===1?83:48)+'%','--lamp-delay':(-n*1.1)+'s'}}><span/></i>)}</div>
 else{
  const n=effect==='meteor'?Math.min(4,Math.ceil(count/5)):effect==='bokeh'?Math.min(9,count):count
  content=<div className={'fx-particles fx-'+effect}>{Array.from({length:n},(_,i)=><i key={i} style={particleStyle(i,n)}/>)}</div>
 }
 const body=<div className="fx-effect-layer" style={{'--fx-accent':cfg.color,'--fx-speed':speed,'--fx-effect-scale':cfg.scale/100,opacity:cfg.opacity/100}}>{content}</div>
 return CHARACTER_IDS.includes(effect)||effect==='valentine-stars'?body:<EffectWindow mode={cfg.mode} repeat={cfg.repeat} duration={cfg.duration}>{body}</EffectWindow>
}
export function EffectCanvas({season,paused=false,fixed=false}){
 const {reduced,visible,compact}=useMotion()
 if(!season||paused||!visible)return null
 const effects=reduced?season.effects.filter(effect=>effect==='valentine-accent'):season.effects
 if(reduced&&!effects.length)return null
 return <div className={'fx-layer '+(fixed?'fx-fixed':'fx-contained')} aria-hidden="true">{effects.map(effect=><SingleEffect key={season.id+effect} effect={effect} season={season} compact={compact} fixed={fixed}/>)}{!reduced&&season.assetUrl&&<SingleEffect effect="custom" key={season.id+'custom'} season={season} compact={compact} fixed={fixed}/>}</div>
}
// Public greetings are informational only; the owner controls the schedule.
export function SeasonGreeting({season}){
 if(!season?.message)return null
 return <div className="fx-greeting" style={{'--fx-accent':season.accent}}>
  <span>{season.message}</span>
 </div>
}
