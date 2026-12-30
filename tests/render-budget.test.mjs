import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdaptiveBudget,createRefreshGate,MOBILE_CINEMATIC_TIERS,DESKTOP_CINEMATIC_TIER} from '../src/render-budget.js';
test('stable 30fps keeps the highest mobile cinematic budget',()=>{
 const b=createAdaptiveBudget({mobile:true});for(let i=0;i<300;i++)b.tick(i*1000/30);assert.equal(b.tier,0);
});
test('sustained lag reduces resolution and bounded pass frequency, then recovers gradually',()=>{
 const b=createAdaptiveBudget({mobile:true});let now=0;for(let i=0;i<80;i++){b.tick(now);now+=72;}assert.equal(b.tier,MOBILE_CINEMATIC_TIERS.length-1);assert.ok(b.profile.scale<.8);
 assert.equal(b.profile.reflectEvery,8);assert.equal(b.profile.normalEvery,4);
 // A momentary fast frame should not cause a resolution jump.
 for(let i=0;i<10;i++){b.tick(now);now+=33;}assert.equal(b.tier,3);
 for(let i=0;i<700;i++){b.tick(now);now+=33;}assert.equal(b.tier,0);
});
test('desktop preserves its full quality settings; tab suspensions do not fake lag',()=>{
 const b=createAdaptiveBudget({mobile:false});for(let i=0;i<100;i++)b.tick(i*100);
 assert.deepEqual(b.profile,DESKTOP_CINEMATIC_TIER);assert.equal(b.tier,0);
 const mobile=createAdaptiveBudget({mobile:true});mobile.tick(0);mobile.tick(60000);mobile.tick(60033);assert.equal(mobile.tier,0);assert.ok(mobile.meanMs<36);
});
test('cached passes refresh on schedule or immediately when the view changes',()=>{
 const gate=createRefreshGate();assert.equal(gate.shouldRefresh(1,4),true);
 assert.equal(gate.shouldRefresh(2,4),false);assert.equal(gate.shouldRefresh(3,4,true),true);
 assert.equal(gate.shouldRefresh(4,4),false);assert.equal(gate.shouldRefresh(7,4),true);
 gate.reset();assert.equal(gate.shouldRefresh(8,4),true);
});
