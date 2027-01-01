import test from 'node:test'
import assert from 'node:assert/strict'
import {flightPath} from './flightPaths.js'
test('all six flight paths scale to portrait and desktop without invalid coordinates',()=>{
 for(const [w,h] of [[390,844],[1440,900],[320,200]]){
  for(const route of ['fly','reverse','float','wave','orbit','heart','reveal']){
   const path=flightPath(route,w,h,'middle',120)
   assert.ok(path.startsWith('M '))
   assert.ok(!/undefined|NaN|Infinity/.test(path))
  }
  assert.ok(flightPath('heart',w,h).split(' C ').length>=6)
 }
})
