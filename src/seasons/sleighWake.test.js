import test from 'node:test'
import assert from 'node:assert/strict'
import {createSleighWake,sleighWakeOrigin,wakeProfile} from './sleighWake.js'
const source={x:100,y:100,dx:1,dy:0,spread:16}
test('wake is emitted behind a right or left facing sleigh, at the lower runner',()=>{
 const right=sleighWakeOrigin({x:200,y:100},{x:10,y:0},1,0,200,60,1)
 const left=sleighWakeOrigin({x:200,y:100},{x:-10,y:0},-1,0,200,60,1)
 assert.ok(right.x<200&&left.x>200)
 assert.equal(right.y,118);assert.equal(left.y,118)
 assert.equal(right.dx,1);assert.equal(left.dx,-1)
})
test('dense moving snow trails remain in world space and expire after the sleigh passes',()=>{
 const wake=createSleighWake({random:()=>.5,intensity:'high'})
 let particles=[]
 for(let i=0;i<90;i++)particles=wake.step(1/30,{...source,x:100+i*5})
 assert.ok(particles.length>1000)
 assert.ok(particles.length<=wakeProfile(false,'high').cap)
 assert.ok(particles.some(p=>p.x<300))
 for(let i=0;i<150;i++)particles=wake.step(1/30)
 assert.equal(particles.length,0)
})
test('mobile density is bounded and user density choice changes emission',()=>{
 const low=createSleighWake({compact:true,intensity:'low',random:()=>.7})
 const high=createSleighWake({compact:true,intensity:'high',random:()=>.7})
 let l=[],h=[]
 for(let i=0;i<220;i++){l=low.step(1/30,source);h=high.step(1/30,source)}
 assert.ok(h.length>l.length)
 assert.ok(h.length<=wakeProfile(true,'high').cap)
 high.reset();assert.equal(high.step(.05).length,0)
})

test('grand wake can sustain thousands of tiny particles without exceeding the device budget',()=>{
 const desktop=createSleighWake({intensity:'high',random:()=>.55})
 let particles=[];for(let i=0;i<180;i++)particles=desktop.step(1/30,source)
 assert.ok(particles.length>1800);assert.ok(particles.length<=wakeProfile(false,'high').cap)
 assert.ok(particles.every(p=>p.size<2.5))
})
