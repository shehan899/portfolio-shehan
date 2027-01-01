import test from 'node:test'
import assert from 'node:assert/strict'
import {makeSeason,PRESETS,normalizeSeasons} from './seasonalModel.js'
import {resolveEffect,effectDefaults,normalizeEffectSettings} from './effectModel.js'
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
