import test from 'node:test'
import assert from 'node:assert/strict'
import {enableOrbiAudio,playOrbiCue} from './orbiSound.js'

class MockAudio {
  constructor(){this.state='suspended';this.currentTime=0;this.destination={};this.voices=[]}
  async resume(){this.state='running'}
  async close(){this.state='closed'}
  createOscillator(){const o={frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(t){o.startTime=t},stop(t){o.stopTime=t}};this.voices.push(o);return o}
  createGain(){const values=[];return {gain:{setValueAtTime(v){values.push(v)},exponentialRampToValueAtTime(v){values.push(v)}},values,connect(){},disconnect(){}}}
}
test('audio is explicitly enabled and gracefully unsupported',async()=>{
  assert.equal(await enableOrbiAudio(null),null)
  const c=await enableOrbiAudio(MockAudio)
  assert.equal(c.state,'running')
  assert.equal(c.voices.length,0)
})
test('cues do nothing unless audio context is active; reply is short and bounded',async()=>{
  const c=new MockAudio()
  assert.equal(playOrbiCue(c,'reply'),false)
  assert.equal(c.voices.length,0)
  await c.resume()
  assert.equal(playOrbiCue(c,'reply'),true)
  assert.equal(c.voices.length,3)
  assert.ok(c.voices.every(o=>o.stopTime-o.startTime<.2))
  assert.equal(playOrbiCue(c,'unknown'),false)
  assert.equal(playOrbiCue(c,'prompt'),true)
  assert.equal(c.voices.length,6)
  await c.close()
  assert.equal(playOrbiCue(c,'tap'),false)
})

test('signature touch moods each have their own bounded effect',async()=>{
 const c=await enableOrbiAudio(MockAudio)
 for(const cue of ['tap','wiggle','hop','orbit','squish'])assert.equal(playOrbiCue(c,cue),true)
 assert.equal(c.voices.length,10)
 assert.ok(c.voices.every(o=>o.stopTime-o.startTime<.2))
})
