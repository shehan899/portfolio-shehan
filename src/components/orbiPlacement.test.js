import test from 'node:test'
import assert from 'node:assert/strict'
import {petSlots,choosePetSlot,overlap} from './orbiPlacement.js'
test('all candidate locations stay in viewport and below header',()=>{
 for(const [w,h] of [[280,568],[390,844],[844,390],[1440,900]]){
  const view={x:0,y:0,w,h},size={w:88,h:88}
  const slots=petSlots(view,size,{left:12,right:12,bottom:10},76)
  assert.ok(slots.length>0)
  assert.ok(slots.every(s=>s.x>=12&&s.y>=88&&s.x+s.w<=w-12&&s.y+s.h<=h-10))
 }
})
test('appearance avoids protected controls and changes location',()=>{
 const slots=petSlots({w:390,h:844},{w:88,h:88},{},68)
 const blocked=[{x:290,y:660,w:100,h:184},{x:0,y:75,w:100,h:140}]
 const first=choosePetSlot(slots,blocked,[])
 assert.ok(first)
 assert.ok(blocked.every(b=>overlap(first,b)===0))
 const second=choosePetSlot(slots,blocked,[],first.id)
 assert.ok(second)
 assert.notEqual(second.id,first.id)
 assert.ok(blocked.every(b=>overlap(second,b)===0))
})
test('does not appear over dense text or controls when no safe slot exists',()=>{
 const slots=petSlots({w:320,h:500},{w:88,h:88},{},68)
 assert.equal(choosePetSlot(slots,[{x:0,y:0,w:320,h:500}],[]),null)
 assert.equal(choosePetSlot(slots,[],[{x:0,y:0,w:320,h:500}]),null)
})
