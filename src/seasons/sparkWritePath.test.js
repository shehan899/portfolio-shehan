import test from 'node:test'
import assert from 'node:assert/strict'
import {DIGIT_TRACES,sparkWriteFrame} from './sparkWritePath.js'
import {resolveEffect,normalizeEffectSettings} from '../data/effectModel.js'
import {makeSeason,PRESETS} from '../data/seasonalModel.js'
test('comet launches before tracing the four digits; burst follows tracing and fades',()=>{
 assert.equal(DIGIT_TRACES.length,4)
 assert.equal(sparkWriteFrame(0).write,0)
 assert.equal(sparkWriteFrame(.12).digit,0)
 assert.equal(sparkWriteFrame(.38).digit,2)
 assert.equal(sparkWriteFrame(.64).burst,true)
 assert.equal(sparkWriteFrame(.70).full,1)
 assert.equal(sparkWriteFrame(1).fade,0)
})
test('legacy year defaults to spark-write, other characters keep their route and invalid routes are rejected',()=>{
 const s=makeSeason(PRESETS[0],Date.now(),'ny')
 assert.equal(resolveEffect(s,'year2027').route,'spark-write')
 assert.equal(resolveEffect(s,'year2027').brightness,106)
 assert.equal(resolveEffect(s,'year2027').size,260)
 assert.equal(normalizeEffectSettings({year2027:{route:'spark-write'}},s,s.effects).errors.length,0)
 assert.ok(normalizeEffectSettings({custom:{route:'spark-write'}},s,s.effects).errors.length)
 assert.equal(resolveEffect({...s,effectSettings:{year2027:{route:'reveal'}}},'year2027').route,'reveal')
})

test('flowing ribbon traces connect all four digits and finish before lifting',async()=>{
 const {RIBBON_TRACES,RIBBON_OUTLINES}=await import('../data/ribbonArtwork.js')
 assert.equal(RIBBON_TRACES.length,4)
 assert.equal(RIBBON_OUTLINES.length,4)
 for(let i=0;i<3;i++)assert.deepEqual(RIBBON_TRACES[i].at(-1),RIBBON_TRACES[i+1][0])
 assert.equal(sparkWriteFrame(.62,true,true).full,0)
 assert.equal(sparkWriteFrame(.70,true,true).full,1)
 const first=sparkWriteFrame(.12,true,true),last=sparkWriteFrame(.63,true,true)
 assert.ok(first.tip[0]<last.tip[0])
})
