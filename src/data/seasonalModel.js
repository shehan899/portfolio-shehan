import {normalizeEffectSettings} from './effectModel.js'
// Seasonal schedules use Sri Lanka local time, independent of a visitor's timezone.
export const MAX_SEASONS=12
export const EFFECTS=[
 {id:'fireworks',name:'Celestial fireworks',description:'Layered rocket bursts with glowing trails'},
 {id:'snow',name:'Snowfall',description:'Slow, layered snow crystals'},
 {id:'sleigh',name:'Santa’s sleigh',description:'A silver and red illustrated sleigh flyby'},
 {id:'lanterns',name:'Vesak lanterns',description:'Two softly swaying Sri Lankan paper koodu near Contact'},
 {id:'valentine-stars',name:'Starlight heart',description:'One tiny twinkling heart that appears in different safe, empty locations'},
 {id:'valentine-accent',name:'Rose quartz accent',description:'Soft rose atmosphere in the space background, button accents and a delicate Earth rim glow'},
 {id:'petals',name:'Avurudu blossoms',description:'Soft golden and coral petals'},
 {id:'avurudu-sun',name:'Avurudu sunrise',description:'Golden sunlight rising from behind the curved Earth horizon'},
 {id:'erabadu',name:'Erabadu in the breeze',description:'Realistic red-orange flowering branches swaying in the wind'},
 {id:'koha',name:'Perched Koha',description:'A calm Asian koel rests on the Erabadu branch, with subtle head and tail motion'},
 {id:'meteor',name:'Shooting stars',description:'Silver trails across the night sky'},
 {id:'oil-lamps',name:'Oil lamp glow',description:'Natural amber flames and soft light pools'},
 {id:'bokeh',name:'Golden bokeh',description:'Soft-focus photographic festival lights'},
 {id:'moonlight',name:'Crescent moonlight',description:'Quiet silver crescent and star glints'},
 {id:'heritage',name:'Heritage lights',description:'A restrained maroon, gold and green glow'},
 {id:'ghost',name:'Moonlit ghost flyby',description:'Photoreal spectral figure gently floats across the screen'},
 {id:'year2027',name:'Colourful 2027',description:'Cyan, magenta and gold dimensional artwork'},
]
export const FLIGHT_ROUTES=[['fly','Left → Right'],['reverse','Right → Left'],['float','Gentle hover'],['wave','S-curve flyby'],['drift','Floating flyby'],['orbit','Full loop'],['heart','Heart-shaped flight path'],['reveal','Cinematic reveal (no flight line)']]
const routeIds=new Set(FLIGHT_ROUTES.map(([id])=>id))
export const PRESETS=[
 {name:'New Year 2027',message:'Happy New Year 2027!',effects:['fireworks','meteor','year2027'],accent:'#F2C678',characterRoute:'reveal',characterTrailColor:'#FF3DA9',fireworkColor:'#FFC56B',fireworkShape:'mixed',fireworkHeartColor:'#FF4D99',intensity:'high'},
 {name:'Christmas',message:'Merry Christmas!',effects:['snow','sleigh'],accent:'#BDEAFF',characterRoute:'wave'},
 {name:'Vesak',message:'Wishing you a peaceful Vesak',effects:['lanterns','oil-lamps'],accent:'#F8C86E'},
 {name:'Sinhala & Tamil New Year',message:'Happy Sinhala & Tamil New Year!',effects:['avurudu-sun','erabadu','koha'],accent:'#FFB86B'},
 {name:'Celebration',message:'Something wonderful to celebrate',effects:['fireworks','bokeh'],accent:'#A9D8FF'},
 {name:'Poson',message:'Wishing you a peaceful Poson Poya',effects:['lanterns','oil-lamps'],accent:'#F3E4CC'},
 {name:'Deepavali',message:'Wishing you a luminous Deepavali',effects:['oil-lamps','bokeh'],accent:'#FFC16A'},
 {name:'Eid',message:'Eid Mubarak',effects:['moonlight','bokeh'],accent:'#C7E6CE'},
 {name:'Thai Pongal',message:'Happy Thai Pongal',effects:['petals','oil-lamps'],accent:'#E9AE58'},
 {name:'Independence Day',message:'Happy Independence Day, Sri Lanka',effects:['heritage','fireworks'],accent:'#E2B661'},
 {name:'Esala Season',message:'Wishing you a peaceful Esala season',effects:['oil-lamps','lanterns'],accent:'#F6D09A'},
 {name:'Halloween',message:'A little Halloween magic',effects:['ghost','moonlight','bokeh'],accent:'#D6D2EE',characterRoute:'drift'},
 {name:'Valentine’s Day',message:'Happy Valentine’s Day!',effects:['valentine-stars','valentine-accent'],accent:'#F6B7C9'},
]
const ids=new Set(EFFECTS.map(e=>e.id))
const hasControls=text=>[...text].some(char=>char.charCodeAt(0)<32||char.charCodeAt(0)===127)
const datePattern=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/
export function seasonTime(value){
 if(typeof value!=='string'||!datePattern.test(value))return NaN
 const t=Date.parse(value+':00+05:30')
 if(!Number.isFinite(t))return NaN
 return new Date(t+330*60000).toISOString().slice(0,16)===value?t:NaN
}
export const sriLankaInput=time=>new Date(time+330*60000).toISOString().slice(0,16)
export function makeSeason(preset=PRESETS[0],now=Date.now(),id=globalThis.crypto.randomUUID()){
 return {id,name:preset.name,message:preset.message,effects:[...preset.effects],accent:preset.accent,start:sriLankaInput(now),end:sriLankaInput(now+86400000),enabled:true,intensity:preset.intensity||'medium',speed:'normal',assetUrl:'',assetMotion:'fly',assetPosition:'middle',assetSize:110,assetInterval:45,assetTravel:8,characterRoute:preset.characterRoute||'fly',characterInterval:34,characterTravel:11,characterSize:300,characterPosition:'middle',characterTrail:false,characterTrailColor:preset.characterTrailColor||preset.accent,fireworkColor:preset.fireworkColor||preset.accent,fireworkShape:preset.fireworkShape||'round',fireworkHeartColor:preset.fireworkHeartColor||'#FF4D99',fireworkRepeat:24,fireworkCount:4,fireworkSpacing:2,fireworkScale:130,effectSettings:{},pausedUntil:''}
}
export function normalizeSeasons(input){
 const errors=[]
 if(input===undefined)return {data:[],errors}
 if(!Array.isArray(input)||input.length>MAX_SEASONS)return {data:[],errors:['Season list must contain at most '+MAX_SEASONS+' entries.']}
 const unique=new Set()
 const data=input.map((s,i)=>{
  const prefix='Season '+(i+1)+': '
  const name=typeof s?.name==='string'?s.name.trim():''
  const message=typeof s?.message==='string'?s.message.trim():''
  const id=typeof s?.id==='string'?s.id:''
  if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||unique.has(id))errors.push(prefix+'invalid or duplicate ID')
  unique.add(id)
  if(!name||name.length>80||hasControls(name))errors.push(prefix+'enter a name (1–80 characters)')
  if(message.length>160||hasControls(message))errors.push(prefix+'greeting must be at most 160 characters')
  const start=s?.start,end=s?.end
  if(!Number.isFinite(seasonTime(start))||!Number.isFinite(seasonTime(end))||seasonTime(end)<=seasonTime(start))errors.push(prefix+'end must be later than start')
  const effects=Array.isArray(s?.effects)?s.effects:[]
  if(!Array.isArray(s?.effects)||effects.length>3||new Set(effects).size!==effects.length||effects.some(e=>!ids.has(e)))errors.push(prefix+'choose up to three built-in effects')
  if(typeof s?.enabled!=='boolean')errors.push(prefix+'invalid enabled status')
  if(!/^#[0-9a-fA-F]{6}$/.test(s?.accent||''))errors.push(prefix+'choose a valid colour')
  if(!['low','medium','high'].includes(s?.intensity)||!['slow','normal','fast'].includes(s?.speed))errors.push(prefix+'invalid animation settings')
  const assetUrl=typeof s?.assetUrl==='string'?s.assetUrl:''
  // Only our existing public Supabase WebP upload path; no arbitrary scripts, SVG or external hosts.
  if(assetUrl&&!/^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/portfolio-media\/uploads\/[a-f0-9-]{36}\.(?:webp|png)$/i.test(assetUrl))errors.push(prefix+'custom animation must be an uploaded PNG or WebP')
  if(!routeIds.has(s?.assetMotion)||!Number.isInteger(s?.assetSize)||s.assetSize<60||s.assetSize>200||!Number.isInteger(s?.assetInterval)||s.assetInterval<15||s.assetInterval>3600)errors.push(prefix+'invalid custom animation settings')
  const assetTravel=s?.assetTravel??8,characterRoute=s?.characterRoute??'fly',characterInterval=s?.characterInterval??34,characterTravel=s?.characterTravel??11,characterSize=s?.characterSize??300,characterPosition=s?.characterPosition??'middle',characterTrail=s?.characterTrail??false
  if(!Number.isInteger(assetTravel)||assetTravel<3||assetTravel>12)errors.push(prefix+'invalid custom travel duration')
  if(!routeIds.has(characterRoute)||!Number.isInteger(characterInterval)||characterInterval<20||characterInterval>3600||!Number.isInteger(characterTravel)||characterTravel<5||characterTravel>18||!Number.isInteger(characterSize)||characterSize<80||characterSize>450||!['top','middle','bottom'].includes(characterPosition)||typeof characterTrail!=='boolean')errors.push(prefix+'invalid character choreography')
  const assetPosition=s?.assetPosition??'middle'
  if(!['top','middle','bottom'].includes(assetPosition))errors.push(prefix+'invalid animation position')
  const characterTrailColor=s?.characterTrailColor??s?.accent??'#FF3DA9'
  const fireworkColor=s?.fireworkColor??s?.accent??'#FFC56B'
  const fireworkShape=s?.fireworkShape??'round',fireworkHeartColor=s?.fireworkHeartColor??'#FF4D99'
  if(!['round','mixed','heart'].includes(fireworkShape)||!/^#[0-9a-fA-F]{6}$/.test(fireworkHeartColor))errors.push(prefix+'invalid firework burst shape or heart colour')
  const fireworkRepeat=s?.fireworkRepeat??24,fireworkCount=s?.fireworkCount??4,fireworkSpacing=s?.fireworkSpacing??2,fireworkScale=s?.fireworkScale??130
  if(!/^#[0-9a-fA-F]{6}$/.test(characterTrailColor)||!/^#[0-9a-fA-F]{6}$/.test(fireworkColor))errors.push(prefix+'invalid trail or fireworks colour')
  if(!Number.isInteger(fireworkRepeat)||fireworkRepeat<15||fireworkRepeat>3600||!Number.isInteger(fireworkCount)||fireworkCount<1||fireworkCount>5||!Number.isFinite(fireworkSpacing)||fireworkSpacing<1||fireworkSpacing>3||!Number.isInteger(fireworkScale)||fireworkScale<70||fireworkScale>160)errors.push(prefix+'invalid fireworks timing or size')
  const pausedUntil=s?.pausedUntil??''
  if(pausedUntil!==''&&!Number.isFinite(seasonTime(pausedUntil)))errors.push(prefix+'invalid pause time')
  const base={id,name,message,start,end,effects,enabled:s?.enabled,accent:s?.accent,intensity:s?.intensity,speed:s?.speed,assetUrl,assetMotion:s?.assetMotion,assetPosition,assetSize:s?.assetSize,assetInterval:s?.assetInterval,assetTravel,characterRoute,characterInterval,characterTravel,characterSize,characterPosition,characterTrail,characterTrailColor,fireworkColor,fireworkShape,fireworkHeartColor,fireworkRepeat,fireworkCount,fireworkSpacing,fireworkScale,pausedUntil}
  const perEffect=normalizeEffectSettings(s?.effectSettings,base,[...ids]);errors.push(...perEffect.errors.map(e=>prefix+e));return {...base,effectSettings:perEffect.data}
 })
 if(new TextEncoder().encode(JSON.stringify(data)).length>36000)errors.push('Season settings are too large; remove unused schedules or effect configurations.')
 return {data,errors}
}
export function scheduledSeason(seasons,now=Date.now()){
 return seasons?.find(s=>s.enabled&&seasonTime(s.start)<=now&&now<seasonTime(s.end))||null
}
export function isSeasonPaused(season,now=Date.now()){
 return Boolean(season?.pausedUntil&&seasonTime(season.pausedUntil)>now)
}
export function activeSeason(seasons,now=Date.now()){
 const season=scheduledSeason(seasons,now)
 return isSeasonPaused(season,now)?null:season
}
export function seasonStatus(s,now=Date.now()){
 return !s.enabled?'Disabled':now<seasonTime(s.start)?'Scheduled':now>=seasonTime(s.end)?'Ended':isSeasonPaused(s,now)?'Paused':'Active'
}
