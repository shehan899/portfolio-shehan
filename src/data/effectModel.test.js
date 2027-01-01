import test from 'node:test'
import assert from 'node:assert/strict'
import {makeSeason,PRESETS,normalizeSeasons} from './seasonalModel.js'
import {resolveEffect,effectDefaults,normalizeEffectSettings,routeAllowed} from './effectModel.js'
const sample=()=>makeSeason(PRESETS[0],Date.parse('2027-01-01T00:00:00+05:30'),'new-year')
test('independent New Year effects default to frequent fireworks and occasional artwork',()=>{
 const s=sample(),fw=resolveEffect(s,'fireworks'),art=resolveEffect(s,'year2027')
 assert.equal(fw.repeat,15);assert.equal(fw.count,5);assert.equal(art.repeat,120);assert.equal(art.duration,8)
 assert.equal(art.route,'spark-write');assert.equal(art.trail,false)
})
test('all presets and custom animation can independently save effect configuration',()=>{
 for(const [i,preset] of PRESETS.entries()){
  const s=makeSeason(preset,Date.now(),'season-'+i)
  for(const id of [...s.effects,'custom']){
   const d=effectDefaults(s,id)
   s.effectSettings[id]={...d,repeat:180,duration:9,color:'#22D4FF',opacity:75}
  }
  const result=normalizeSeasons([s]);assert.deepEqual(result.errors,[],preset.name)
  assert.deepEqual(result.data[0].effectSettings,s.effectSettings)
 }
})
test('changing fireworks timing never changes artwork timing, disabled effects retain settings',()=>{
 const s=sample()
 s.effectSettings.fireworks={...resolveEffect(s,'fireworks'),repeat:45,duration:12,count:3}
 s.effectSettings.year2027={...resolveEffect(s,'year2027'),repeat:180,duration:6,brightness:135,saturation:160,hue:30}
 const data=normalizeSeasons([s]).data[0]
 assert.equal(resolveEffect(data,'fireworks').repeat,45)
 assert.equal(resolveEffect(data,'year2027').repeat,180)
 data.effects=data.effects.filter(x=>x!=='year2027')
 assert.equal(normalizeSeasons([data]).data[0].effectSettings.year2027.repeat,180)
})
test('invalid per-effect configuration rejected and legacy schedules still valid',()=>{
 const s=sample();delete s.effectSettings
 assert.deepEqual(normalizeSeasons([s]).errors,[])
 for(const invalid of [{unknown:{}},{fireworks:{repeat:0}},{fireworks:{duration:900}},{year2027:{repeat:5,duration:4}},{year2027:{hue:900}},{fireworks:{color:'url(javascript)'}},{meteor:{opacity:0}},{snow:{mode:'fake'}}]){
  assert.ok(normalizeEffectSettings(invalid,s,s.effects).errors.length)
 }
})

test('Christmas, Halloween, New Year and uploaded art have independent movement defaults',()=>{
 const s=sample()
 s.effects=['sleigh','ghost','year2027']
 s.characterRoute='heart'
 assert.equal(resolveEffect(s,'sleigh').route,'wave')
 assert.equal(resolveEffect(s,'ghost').route,'drift')
 assert.equal(resolveEffect(s,'year2027').route,'spark-write')
 assert.equal(resolveEffect(s,'custom').route,'fly')
 assert.equal(resolveEffect(s,'sleigh').trail,false)
 for(const id of ['sleigh','ghost','year2027'])assert.equal(routeAllowed(id,'heart'),false)
 assert.equal(routeAllowed('custom','heart'),true)
})
test('legacy saved hearts and Halloween loops automatically migrate without losing appearance or timing',()=>{
 const s=sample()
 s.effects=['sleigh','ghost','year2027']
 s.characterRoute='heart'
 s.effectSettings={
  sleigh:{route:'heart',repeat:77,size:250,trail:true},
  ghost:{route:'orbit',repeat:55},
  year2027:{route:'heart',repeat:90},
  custom:{route:'heart',repeat:88},
 }
 const result=normalizeSeasons([s])
 assert.deepEqual(result.errors,[])
 const normalized=result.data[0]
 for(const record of [s,normalized]){
  assert.equal(resolveEffect(record,'sleigh').route,'wave')
  assert.equal(resolveEffect(record,'sleigh').repeat,77)
  assert.equal(resolveEffect(record,'sleigh').size,250)
  assert.equal(resolveEffect(record,'sleigh').trail,false)
  assert.equal(resolveEffect(record,'ghost').route,'drift')
  assert.equal(resolveEffect(record,'ghost').repeat,55)
  assert.equal(resolveEffect(record,'year2027').route,'spark-write')
  assert.equal(resolveEffect(record,'custom').route,'heart')
 }
 s.effectSettings.sleigh.route='reverse'
 assert.equal(resolveEffect(s,'sleigh').route,'reverse')
})
test('non-New-Year legacy fireworks are round by default and explicit shape selection still works',()=>{
 const s=sample();s.effects=['fireworks','sleigh']
 assert.equal(resolveEffect(s,'fireworks').shape,'round')
 s.effectSettings.fireworks={shape:'heart'}
 assert.equal(resolveEffect(s,'fireworks').shape,'heart')
})

test('sleigh snow wake defaults on for legacy records and stays independently customizable',()=>{
 const s=sample();s.effects=['sleigh','snow']
 s.effectSettings={sleigh:{route:'wave',repeat:60}}
 let data=normalizeSeasons([s]);assert.deepEqual(data.errors,[])
 assert.equal(resolveEffect(data.data[0],'sleigh').wakeEnabled,true)
 s.effectSettings.sleigh={...s.effectSettings.sleigh,wakeEnabled:false,wakeColor:'#E8D8FF',intensity:'high'}
 data=normalizeSeasons([s]);assert.deepEqual(data.errors,[])
 assert.equal(resolveEffect(data.data[0],'sleigh').wakeEnabled,false)
 assert.equal(resolveEffect(data.data[0],'sleigh').wakeColor,'#E8D8FF')
 assert.equal(resolveEffect(data.data[0],'snow').wakeEnabled,undefined)
 assert.ok(normalizeEffectSettings({sleigh:{wakeColor:'url(invalid)'}},s,s.effects).errors.length)
})

test('Santa uses a slower default crossing without overriding a custom travel duration',()=>{
 const s=sample();s.effects=['sleigh']
 assert.equal(resolveEffect(s,'sleigh').duration,14)
 s.effectSettings.sleigh={duration:9,repeat:35}
 assert.equal(resolveEffect(s,'sleigh').duration,9)
 assert.deepEqual(normalizeSeasons([s]).errors,[])
})

test('paper lanterns use a traditional multicolour palette with independently editable colours',()=>{
 const s=sample();s.effects=['lanterns']
 assert.equal(resolveEffect(s,'lanterns').lanternPalette,'classic')
 s.effectSettings.lanterns={lanternPalette:'custom',color:'#1EAEF2',lanternColor2:'#FF0000',lanternColor3:'#FFFF00'}
 const checked=normalizeSeasons([s]);assert.deepEqual(checked.errors,[])
 assert.equal(resolveEffect(checked.data[0],'lanterns').lanternColor3,'#FFFF00')
 assert.ok(normalizeEffectSettings({lanterns:{lanternColor2:'url(bad)'}},s,s.effects).errors.length)
})
