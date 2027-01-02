import test from 'node:test'
import assert from 'node:assert/strict'
import {horizonAt,dawnState,perchedKohaState,perchAt,branchBend} from './avuruduMotion.js'
test('Earth limb falls away toward the right like the existing projected planet',()=>{assert.ok(horizonAt(1200,1400,1400,580)>horizonAt(780,1400,1400,580))})
test('Sun emerges progressively, holds then fades before repeating',()=>{assert.equal(dawnState(0).rise,0);assert.ok(dawnState(4).rise<dawnState(8).rise);assert.equal(dawnState(20).rise,1);assert.ok(dawnState(40).alpha<dawnState(20).alpha)})
test('Perched Koha subtle movement varies without moving the foot anchor',()=>{assert.notEqual(perchedKohaState(3.3).glance,perchedKohaState(0).glance);assert.ok(perchedKohaState(2.3).blink>.9);assert.ok(Math.abs(perchedKohaState(1).tail)<.05);const a=perchAt(700,80,300,140,0),b=perchAt(700,80,300,140,3);assert.equal(a.x,b.x);assert.notEqual(a.y,b.y)})
test('Erabadu trunk anchored while flexible twigs respond to wind',()=>{assert.equal(branchBend(1,2),0);assert.notEqual(branchBend(0,1),branchBend(0,2));assert.ok(Math.abs(branchBend(.5,2))<Math.abs(branchBend(0,2)))})
