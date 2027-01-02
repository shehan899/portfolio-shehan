import test from 'node:test'
import assert from 'node:assert/strict'
import {ORBI_QUESTIONS,ORBI_DAYPARTS,questionAt,daypart,voicePath,moodDuration,idleMood} from './orbiQuestions.js'
import {thoughtPlacement,overlap} from './orbiPlacement.js'
import {readFileSync} from 'node:fs'
test('pet questions rotate, remain short, are paired with local voice clips',()=>{
 assert.equal(ORBI_QUESTIONS.length,24)
 assert.equal(new Set(ORBI_QUESTIONS.map(q=>q.id)).size,24)
 for(const q of ORBI_QUESTIONS){assert.ok(/[?!]$/.test(q.text)&&q.text.split(/\s+/).length<=4&&q.text.length<=26);assert.ok(readFileSync(new URL('../../public/orbit/orbi-voice/'+q.id+'.mp3',import.meta.url)).length>1000)}
 for(const hour of [7,14,19,1]){assert.equal(questionAt(6,hour),questionAt(0,hour));assert.equal(new Set(Array.from({length:6},(_,i)=>questionAt(i,hour).id)).size,6)}assert.equal(voicePath('../bad'),null)
})
test('local-daypart greetings, moods and sleep thresholds are distinct',()=>{
 for(const [hour,part] of [[0,'night'],[4,'night'],[5,'morning'],[11,'morning'],[12,'afternoon'],[16,'afternoon'],[17,'evening'],[21,'evening'],[22,'night'],[23,'night']])assert.equal(daypart(hour),part)
 assert.equal(questionAt(0,8).id,'morning-1');assert.equal(questionAt(0,14).id,'afternoon-1');assert.equal(questionAt(0,20).id,'evening-1');assert.equal(questionAt(0,2).mood,'sleep')
 assert.ok(ORBI_DAYPARTS.morning[0].text.startsWith('Good morning'))
 assert.equal(idleMood('night'),'sleep');assert.ok(moodDuration('sleep')>moodDuration('jump'))
})
test('thought cloud has room above mascot and avoids protected elements at all common widths',()=>{
 for(const w of [320,390,1440]){
  const config={view:{x:0,y:0,w,h:844},size:{w:88,h:88},header:72,blocked:[{x:0,y:0,w,h:72},{x:w-95,y:720,w:95,h:124}],textRects:[]}
  const p=thoughtPlacement(config,{id:'right-0',x:w-98,y:84,w:88,h:88})
  assert.ok(p)
  const bubble={x:p.slot.x+p.x,y:p.slot.y+p.y,w:p.width,h:p.height}
  assert.ok(bubble.x>=0&&bubble.y>=72&&bubble.x+bubble.w<=w&&bubble.y+bubble.h<p.slot.y)
  assert.ok(config.blocked.every(b=>!overlap(b,p.slot)&&!overlap(b,bubble)))
 }
})
test('crowded layouts skip the bubble instead of blocking controls',()=>{
 const conf={view:{x:0,y:0,w:320,h:500},size:{w:88,h:88},header:72,blocked:[{x:0,y:0,w:320,h:500}],textRects:[]}
 assert.equal(thoughtPlacement(conf,{id:'left-0',x:10,y:84,w:88,h:88}),null)
})
