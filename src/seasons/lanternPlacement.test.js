import test from 'node:test'
import assert from 'node:assert/strict'
import {planLanterns} from './lanternPlacement.js'
const intersects=(a,b)=>Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)>0&&Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)>0
test('only two single lanterns stay near Contact below the header',()=>{
 for(const [width,height] of [[390,844],[1280,900],[1900,916]]){
  const top=68,anchorX=width*.88,compact=width<760
  const blocked=[{x:0,y:0,width,height:68},{x:20,y:100,width:width*.52,height:height*.48}]
  const lanterns=planLanterns({width,height,anchorX,top,compact,blocked})
  assert.equal(lanterns.length,2)
  for(const a of lanterns){assert.ok(a.x>=0&&a.x+a.width<=width&&a.y>=top&&a.y+a.height<=height);assert.ok(a.x>width*.50);assert.ok(a.y<top+100)}
  assert.ok(!intersects(lanterns[0],lanterns[1]))
 }
})
test('crowded screens omit a lantern rather than cover important content',()=>{
 const blocked=[{x:0,y:68,width:320,height:500}]
 const lanterns=planLanterns({width:320,height:568,top:68,compact:true,blocked})
 assert.equal(lanterns.length,0)
})
test('preview and size control preserve the single lantern layout',()=>{
 const preview=planLanterns({width:325,height:190,compact:true,preview:true})
 assert.ok(preview.length>=1&&preview.length<=2)
 assert.ok(preview.every(a=>a.y+a.height<=190))
 const small=planLanterns({width:1280,height:900,top:68})
 const large=planLanterns({width:1280,height:900,top:68,scale:1.3})
 assert.ok(large[0].size>small[0].size)
})
