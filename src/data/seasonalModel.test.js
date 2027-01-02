import test from 'node:test'
import assert from 'node:assert/strict'
import {makeSeason,normalizeSeasons,activeSeason,scheduledSeason,seasonTime,sriLankaInput,isSeasonPaused,seasonStatus,PRESETS} from './seasonalModel.js'
import {defaultContent,validateContent} from './contentModel.js'
const start=Date.parse('2027-01-01T00:00:00+05:30')
const sample=()=>makeSeason(PRESETS[0],start,'new-year')
test('Sri Lanka schedules have timezone-independent inclusive start and exclusive end',()=>{
 const s=sample()
 assert.equal(s.start,'2027-01-01T00:00')
 assert.equal(seasonTime(s.start),start)
 assert.equal(activeSeason([s],start-1),null)
 assert.equal(activeSeason([s],start),s)
 assert.equal(activeSeason([s],start+86400000),null)
 assert.ok(Number.isNaN(seasonTime('2027-02-30T00:00')))
 assert.ok(Number.isNaN(seasonTime('2027-01-01T25:00')))
})
test('priority, temporary pause, suspend to end and resume do not delete the schedule',()=>{
 const s=sample(),second={...sample(),id:'second'}
 assert.equal(activeSeason([s,second],start),s)
 s.pausedUntil=sriLankaInput(start+3600000)
 assert.equal(scheduledSeason([s,second],start),s)
 assert.equal(activeSeason([s,second],start),null)
 assert.ok(isSeasonPaused(s,start))
 assert.equal(seasonStatus(s,start),'Paused')
 assert.equal(activeSeason([s,second],start+3600000),s)
 s.pausedUntil=s.end
 assert.equal(activeSeason([s,second],start+60000),null)
 s.pausedUntil=''
 assert.equal(activeSeason([s,second],start+60000),s)
 s.enabled=false
 assert.equal(activeSeason([s,second],start),second)
})
test('all free presets and custom WebP options validate, round trip and extend end date',()=>{
 const records=PRESETS.map((p,i)=>makeSeason(p,start,'season-'+i))
 records[0].assetUrl='https://project.supabase.co/storage/v1/object/public/portfolio-media/uploads/11111111-1111-4111-8111-111111111111.webp'
 records[0].assetPosition='bottom'
 records[0].end=sriLankaInput(seasonTime(records[0].end)+7*86400000)
 for(let i=0;i<records.length;i+=12){const batch=records.slice(i,i+12);assert.deepEqual(normalizeSeasons(batch),{data:batch,errors:[]});assert.deepEqual(validateContent({...defaultContent,seasonalSettings:batch},{stored:true}).data.seasonalSettings,batch)}
})
test('old portfolio saves and public snapshots without seasonal fields are compatible',()=>{
 const legacy=structuredClone(defaultContent);delete legacy.seasonalSettings
 assert.deepEqual(validateContent(legacy,{stored:true}),{data:defaultContent,errors:[]})
})
test('reject invalid effects, dates, unsafe assets, injected colours, oversized and duplicate schedules',()=>{
 for(const change of [{effects:['script']},{effects:['snow','snow']},{effects:['snow','fireworks','lanterns','meteor']},{start:'tomorrow'},{end:'2026-01-01T00:00'},{assetUrl:'javascript:alert(1)'},{assetUrl:'https://example.org/animation.webp'},{accent:'red;opacity:0'},{assetSize:1000},{assetPosition:'fixed'},{assetInterval:1},{pausedUntil:'invalid'}]){
  assert.ok(normalizeSeasons([{...sample(),...change}]).errors.length,JSON.stringify(change))
 }
 assert.ok(normalizeSeasons([sample(),sample()]).errors.length)
 assert.ok(normalizeSeasons(Array.from({length:13},(_,i)=>({...sample(),id:String(i)}))).errors.length)
 assert.ok(normalizeSeasons('bad').errors.length)
})

test('cinematic character paths, custom PNG and distinct timing controls validate',()=>{
 const christmas=makeSeason(PRESETS.find(p=>p.name==='Christmas'),start,'christmas')
 const halloween=makeSeason(PRESETS.find(p=>p.name==='Halloween'),start,'halloween')
 assert.equal(christmas.characterRoute,'wave')
 assert.equal(halloween.characterRoute,'drift')
 assert.ok(halloween.effects.includes('ghost'))
 assert.ok(PRESETS[0].effects.includes('year2027'))
 christmas.assetUrl='https://project.supabase.co/storage/v1/object/public/portfolio-media/uploads/11111111-1111-4111-8111-111111111111.png'
 christmas.assetMotion='heart';christmas.assetTravel=12
 assert.deepEqual(normalizeSeasons([christmas,halloween]).errors,[])
 for(const v of [{characterRoute:'script'},{characterTravel:25},{characterInterval:5},{characterTrail:'true'},{assetMotion:'unknown'},{assetTravel:20}]){
  assert.ok(normalizeSeasons([{...christmas,...v}]).errors.length)
 }
})

test('neon trail and independent second/minute firework and character repeat timing round trip safely',()=>{
 const s=sample()
 assert.equal(s.characterTrailColor,'#FF3DA9')
 const updated={...s,characterInterval:120,assetInterval:300,fireworkRepeat:60,fireworkCount:5,fireworkSpacing:1.5,fireworkScale:150,fireworkColor:'#FF66A9',characterTrailColor:'#FF0099'}
 assert.deepEqual(normalizeSeasons([updated]),{data:[updated],errors:[]})
 for(const change of [{characterTrailColor:'pink'},{fireworkColor:'url()'},{fireworkRepeat:0},{fireworkRepeat:3601},{fireworkCount:6},{fireworkSpacing:.1},{fireworkScale:200},{characterInterval:4000},{assetInterval:4000}]){
  assert.ok(normalizeSeasons([{...updated,...change}]).errors.length)
 }
 const legacy=structuredClone(s)
 for(const key of ['characterTrailColor','fireworkColor','fireworkRepeat','fireworkCount','fireworkSpacing','fireworkScale'])delete legacy[key]
 assert.equal(normalizeSeasons([legacy]).errors.length,0)
})

test('cinematic New Year preset reveals artwork without tracing a path and uses heart sparks',()=>{
 const s=sample()
 assert.equal(s.characterRoute,'reveal')
 assert.equal(s.characterTrail,false)
 assert.equal(s.fireworkShape,'mixed')
 assert.equal(s.fireworkHeartColor,'#FF4D99')
 assert.deepEqual(normalizeSeasons([s]),{data:[s],errors:[]})
 for(const change of [{fireworkShape:'script'},{fireworkHeartColor:'url()'}])assert.ok(normalizeSeasons([{...s,...change}]).errors.length)
})

test('season presets express their own traditions rather than reusing a heart motif',()=>{
 const preset=name=>PRESETS.find(p=>p.name===name)
 assert.deepEqual(preset('Christmas').effects,['snow','sleigh'])
 assert.deepEqual(preset('Vesak').effects,['lanterns','oil-lamps'])
 assert.deepEqual(preset('Sinhala & Tamil New Year').effects,['avurudu-sun','erabadu','koha'])
 assert.ok(preset('Poson').effects.includes('lanterns'))
 assert.ok(preset('Halloween').effects.includes('ghost'))
 assert.ok(preset('Eid').effects.includes('moonlight'))
 assert.deepEqual(preset('Valentine’s Day').effects,['valentine-stars','valentine-accent'])
 assert.ok(PRESETS.every(p=>p.characterRoute!=='heart'))
 assert.ok(PRESETS.filter(p=>p.fireworkShape==='mixed').every(p=>p.name==='New Year 2027'))
})
