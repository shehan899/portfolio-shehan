import test from 'node:test'
import assert from 'node:assert/strict'
import {planLanternPairs} from './lanternPlacement.js'
test('paired lanterns fit in separate clear areas at phone and desktop widths',()=>{
 for(const [width,height] of [[320,568],[390,844],[1280,900]]){
  const compact=width<760
  const blocked=[{x:0,y:0,width,height:68},{x:20,y:95,width:width*.52,height:height*.44}]
  const pairs=planLanternPairs({width,height,top:68,count:compact?2:3,compact,blocked})
  assert.ok(pairs.length>=1&&pairs.length<=(compact?2:3))
  for(const a of pairs){assert.ok(a.x>=0&&a.y>=68&&a.x+a.width<=width&&a.y+a.height<=height);assert.ok(a.size>=25)}
  for(const [i,a] of pairs.entries())for(const b of pairs.slice(i+1))assert.ok(Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)<=1||Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)<=1)
  if(pairs.length>1)assert.ok(new Set(pairs.map(p=>Math.round(p.y/10))).size>1)
 }
})
test('preview pairs remain within the compact preview with size scaling',()=>{
 const p=planLanternPairs({width:325,height:190,count:2,compact:true,preview:true})
 assert.equal(p.length,2)
 assert.ok(p.every(a=>a.y+a.height<=190))
 const large=planLanternPairs({width:1280,height:900,count:3,scale:1.3})
 assert.ok(large[0].size>planLanternPairs({width:1280,height:900,count:3})[0].size)
})

test('a crowded screen drops an extra pair instead of covering important content',()=>{const blocked=[{x:0,y:120,width:320,height:448}];const pairs=planLanternPairs({width:320,height:568,count:2,compact:true,top:68,blocked});assert.ok(pairs.length<=1)})
