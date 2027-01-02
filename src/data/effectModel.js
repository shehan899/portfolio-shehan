import {GRADIENT_MODES} from './gradientPalette.js'
export const CHARACTER_IDS=['sleigh','ghost','year2027','custom']
const routes=['fly','reverse','float','wave','drift','orbit','heart','reveal','spark-write']
// Built-in characters have their own choreography, not a shared season-wide route.
const characterRoutes={sleigh:'wave',ghost:'drift',year2027:'spark-write'}
export function routeAllowed(id,route){
 return routes.includes(route)&&!(route==='spark-write'&&id!=='year2027')&&!(route==='heart'&&id in characterRoutes)&&!(route==='orbit'&&id==='ghost')
}
// Existing saved copies of the former heart/loop defaults must render correctly too.
// A custom upload may still use an intentionally selected heart path.
function compatibleRoute(id,route){
 if((route==='heart'&&id in characterRoutes)||(route==='orbit'&&id==='ghost'))return characterRoutes[id]
 return route
}
const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)
const num=(v,min,max,integer=true)=>Number.isFinite(v)&&(!integer||Number.isInteger(v))&&v>=min&&v<=max
export function effectDefaults(season,id){
 const character=CHARACTER_IDS.includes(id), custom=id==='custom', fireworks=id==='fireworks'
 const isYear=id==='year2027',newYear=season.effects?.includes('year2027')
 // Translate the old global settings into each effect without requiring a DB migration.
 // The untouched old New Year defaults become a frequent fireworks show and an occasional 2027 reveal.
 const repeat=character?(custom?season.assetInterval:isYear&&season.characterInterval===34?120:season.characterInterval):fireworks?(newYear&&season.fireworkRepeat===24?15:season.fireworkRepeat):60
 const duration=character?(custom?season.assetTravel:isYear&&season.characterTravel===11?8:id==='sleigh'&&season.characterTravel===11?14:season.characterTravel):fireworks?Math.min(repeat,Math.ceil(season.fireworkCount*season.fireworkSpacing+4)):15
 return {
  mode:character||fireworks||id==='valentine-stars'?'timed':'continuous',repeat:id==='valentine-stars'?14:repeat,duration:id==='valentine-stars'?5:duration,
  color:fireworks?season.fireworkColor:isYear?'#F6CE89':season.accent,intensity:season.intensity,speed:season.speed,opacity:100,scale:fireworks?season.fireworkScale:100,
  route:custom?season.assetMotion:characterRoutes[id]||'fly',position:custom?season.assetPosition:season.characterPosition,size:custom?season.assetSize:isYear&&season.characterSize===300?260:season.characterSize,trail:custom?season.characterTrail:false,trailColor:isYear&&season.characterTrailColor==='#FF3DA9'?'#CBEAFF':season.characterTrailColor,
  count:fireworks&&newYear&&season.fireworkCount===4?5:season.fireworkCount,spacing:fireworks&&newYear&&season.fireworkSpacing===2?1.5:season.fireworkSpacing,shape:newYear?season.fireworkShape:'round',heartColor:season.fireworkHeartColor,
  ...(id==='sleigh'?{wakeEnabled:true,wakeColor:'#E6F5FF'}:{}),
  ...(id==='lanterns'?{lanternPalette:'classic',lanternColor2:'#F23A48',lanternColor3:'#FFE638'}:{}),
  brightness:isYear?106:100,saturation:isYear?112:100,hue:0,artVariant:'ribbon',palettePrimary:'#61C5FF',paletteSecondary:'#F62FAE',paletteTrim:'#FFD95E',gradientMode:'linear',gradientAngle:90,gradientMiddle:52,
 }
}
export function resolveEffect(season,id){
 const cfg={...effectDefaults(season,id),...season.effectSettings?.[id]}
 const route=compatibleRoute(id,cfg.route)
 return {...cfg,route,trail:route!==cfg.route?false:cfg.trail}
}
export function normalizeEffectSettings(input,season,validIds){
 if(input===undefined)return {data:{},errors:[]}
 const errors=[],data={}
 if(!input||typeof input!=='object'||Array.isArray(input))return {data,errors:['Effect settings must be an object.']}
 for(const [id,raw] of Object.entries(input)){
  if(!validIds.includes(id)&&id!=='custom'){errors.push('Unknown effect settings: '+id);continue}
  if(!raw||typeof raw!=='object'||Array.isArray(raw)){errors.push(id+': invalid settings');continue}
  const defaults=effectDefaults(season,id)
  const c=Object.fromEntries(Object.keys(defaults).map(key=>[key,raw[key]??defaults[key]]))
  const route=compatibleRoute(id,c.route)
  if(route!==c.route)c.trail=false
  c.route=route
  const char=CHARACTER_IDS.includes(id), fw=id==='fireworks',star=id==='valentine-stars'
  if(!['timed','continuous'].includes(c.mode)||((char||fw||star)&&c.mode!=='timed'))errors.push(id+': invalid display mode')
  if(!num(c.repeat,5,3600)||!num(c.duration,1,600)||(c.mode==='timed'&&c.duration>c.repeat)|| (char&&(c.duration<3||c.duration>30||c.repeat<c.duration+2))||(fw&&c.duration<4)||(star&&(c.duration<2||c.duration>20||c.repeat<c.duration+2)))errors.push(id+': invalid visible duration or repeat timing')
  if(!hex(c.color)||!hex(c.trailColor)||!hex(c.heartColor)||!['low','medium','high'].includes(c.intensity)||!['slow','normal','fast'].includes(c.speed)||!num(c.opacity,20,100)||!num(c.scale,50,160))errors.push(id+': invalid visual settings')
  if(!routeAllowed(id,c.route)||!['top','middle','bottom'].includes(c.position)||!num(c.size,60,450)||typeof c.trail!=='boolean'||!num(c.brightness,60,160)||!num(c.saturation,30,200)||!num(c.hue,-180,180)||!['vibrant','gold','custom','ribbon','script','elegant','minimal'].includes(c.artVariant)||!hex(c.palettePrimary)||!hex(c.paletteSecondary)||!hex(c.paletteTrim)||!GRADIENT_MODES.includes(c.gradientMode)||!num(c.gradientAngle,0,360)||!num(c.gradientMiddle,10,90))errors.push(id+': invalid character appearance')
  if(id==='lanterns'&&(!['classic','custom'].includes(c.lanternPalette)||!hex(c.lanternColor2)||!hex(c.lanternColor3)))errors.push(id+': invalid paper lantern palette')
  if(id==='sleigh'&&(typeof c.wakeEnabled!=='boolean'||!hex(c.wakeColor)))errors.push(id+': invalid snow wake options')
  if(!num(c.count,1,5)||!num(c.spacing,1,3,false)||!['round','mixed','heart'].includes(c.shape))errors.push(id+': invalid fireworks options')
  data[id]=c
 }
 return {data,errors}
}
