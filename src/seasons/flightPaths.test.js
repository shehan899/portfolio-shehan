import test from 'node:test'
import assert from 'node:assert/strict'
import {flightPath} from './flightPaths.js'
test('all flight paths scale to portrait and desktop without invalid coordinates',()=>{
 for(const [w,h] of [[390,844],[1440,900],[320,200]]){
  for(const route of ['fly','reverse','float','wave','drift','orbit','heart','reveal']){
   const path=flightPath(route,w,h,'middle',120)
   assert.ok(path.startsWith('M '))
   assert.ok(!/undefined|NaN|Infinity/.test(path))
  }
  assert.ok(flightPath('heart',w,h).split(' C ').length>=6)
 }
})

test('Santa and ghost paths always cross from off-screen left to off-screen right',()=>{
 for(const [w,h] of [[390,844],[1440,900]]){
  for(const route of ['wave','drift']){
   const coords=flightPath(route,w,h,'middle',120).match(/-?\d+(?:\.\d+)?/g).map(Number)
   const xs=coords.filter((_,i)=>i%2===0)
   assert.ok(xs[0]<0);assert.ok(xs.at(-1)>w)
   assert.ok(xs.every((x,i)=>i===0||x>=xs[i-1]),route+' must not trace a loop')
  }
 }
})
