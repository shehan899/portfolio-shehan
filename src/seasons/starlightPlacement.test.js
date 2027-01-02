import test from 'node:test'
import assert from 'node:assert/strict'
import {heartStarSize,isSafeStarSpot,planStarlightSpot,STAR_POINTS,makeConstellation,quartzUiColour} from './starlightPlacement.js'
const area={w:1280,h:800,top:80,size:84,obstacles:[{left:85,top:100,right:650,bottom:700}]}
test('one constellation moves to a new safe position on the next appearance',()=>{const a=planStarlightSpot(area),b=planStarlightSpot({...area,previous:a,sequence:1});assert.ok(a&&b);assert.ok(isSafeStarSpot(a,area.obstacles));assert.ok(isSafeStarSpot(b,area.obstacles));assert.notDeepEqual(a,b);assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=area.size*1.75)})
test('small screen heart never covers text, header or controls and skips crowded viewport',()=>{const size=heartStarSize(320,568);assert.ok(size<=76);const a={w:320,h:568,top:80,size,obstacles:[{left:16,top:100,right:238,bottom:260}]};const p=planStarlightSpot(a);assert.ok(p&&isSafeStarSpot(p,a.obstacles));assert.equal(planStarlightSpot({...a,obstacles:[{left:0,top:0,right:320,bottom:568}]}),null)})
test('a single constellation is made solely of small star points',()=>{assert.equal(STAR_POINTS.length,78);assert.equal(STAR_POINTS.filter(p=>p.kind==='outline').length,48);assert.notDeepEqual(makeConstellation(0),makeConstellation(1));assert.deepEqual(makeConstellation(7),makeConstellation(7));assert.ok(STAR_POINTS.every(p=>p.x>0&&p.x<100&&p.y>0&&p.y<100&&p.r<2))})

test('dark owner-selected palettes are lightened for accessible dark-text buttons',()=>{assert.equal(quartzUiColour('#F6B7C9'),'#f8c5d4');assert.ok(parseInt(quartzUiColour('#000000').slice(1,3),16)>=115)})
