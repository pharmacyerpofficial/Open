import test from 'node:test';
import assert from 'node:assert/strict';
import {TROOPS,DEFAULT_DECK,validDeck,selectTroop,stepsForTroop,getLegalMoves,combatThreshold,evaluateCombat,applyCombatOutcome} from '../src/tactical-rules.js';
import {chooseCpuMove} from '../src/ai.js';
import {normalizeProfile,loadProfile,saveProfile,completeMatch,rankFor} from '../src/tactical-progress.js';
const starts=[9,48,35,22],safeSquares=[1,9,14,22,27,35,40,48];
const legal=(players,roll,playerIndex=0)=>getLegalMoves({players,playerIndex,roll,starts,safeSquares});

test('all six classes have balanced combat matchups and identical die movement',()=>{
 assert.equal(TROOPS.length,6);assert.equal(new Set(TROOPS.map(t=>t.id)).size,6);
 for(const t of TROOPS){
   assert.ok(t.ability&&t.weakness);assert.equal(t.counters.length,2);
   assert.equal(TROOPS.filter(o=>o.counters.includes(t.id)).length,2);
   for(const opponent of TROOPS){const threshold=combatThreshold(t.id,opponent.id);assert.ok([1,3,5].includes(threshold));assert.equal(threshold+combatThreshold(opponent.id,t.id),6);}
   for(let roll=1;roll<=6;roll++)assert.equal(stepsForTroop(t.id,12,roll),roll);
 }
});
test('deck allows four unique classes and swaps existing troops instead of duplicating',()=>{
 assert.ok(validDeck(DEFAULT_DECK));const deck=selectTroop(DEFAULT_DECK,0,'archer');assert.equal(deck[0],'archer');assert.ok(validDeck(deck));const swapped=selectTroop(deck,2,'archer');assert.equal(swapped[2],'archer');assert.equal(swapped[0],'wizard');assert.ok(validDeck(swapped));assert.equal(selectTroop(deck,4,'balloon'),null);assert.equal(selectTroop(deck,0,'invalid'),null);assert.equal(validDeck(['tank','tank','wizard','dragon']),false);
});
test('base entry remains six-only and home-lane movement stays ordinary for every class',()=>{
 for(const t of TROOPS){assert.equal(stepsForTroop(t.id,-1,2),0);assert.equal(stepsForTroop(t.id,-1,6),1);assert.equal(stepsForTroop(t.id,55,2),2);assert.equal(stepsForTroop(t.id,57,1),0);}
 const players=[{color:0,tokens:[-1,56,57,57],classes:DEFAULT_DECK}];assert.equal(legal(players,1)[0].to,57);assert.equal(legal(players,2).length,0);assert.deepEqual(legal(players,6).map(m=>m.token),[0]);
});
test('combat is resolved on landing while movement stays legal: strong, neutral, weak',()=>{
 const attacker={color:0,tokens:[10,57,57,57],classes:['horse','wizard','archer','dragon']};const defender={color:2,tokens:[37,57,57,57],classes:['tank','wizard','archer','dragon']};
 const weak=legal([attacker,defender],1)[0];assert.equal(weak.to,11);assert.equal(weak.combat.kind,'repelled');assert.equal(weak.combat.threshold,5);
 attacker.tokens[0]=6;const win=legal([attacker,defender],5)[0];assert.equal(win.to,11);assert.equal(win.combat.kind,'capture');
 attacker.tokens[0]=10;attacker.classes[0]='balloon';const strong=legal([attacker,defender],1)[0];assert.equal(strong.combat.threshold,1);assert.equal(strong.combat.kind,'capture');
 attacker.classes[0]='tank';const neutral=legal([attacker,defender],1)[0];assert.equal(neutral.combat.threshold,3);assert.equal(neutral.combat.kind,'repelled');
});
test('safe squares and base, home and stacked pieces retain ordinary Ludo rules',()=>{
 const attacker={color:0,tokens:[10,57,57,57],classes:['dragon','wizard','archer','tank']};const defender={color:2,tokens:[37,37,57,57],classes:DEFAULT_DECK};
 assert.equal(legal([attacker,defender],3).length,0,'no class flies over a stack');
 defender.tokens=[34,57,57,57];attacker.tokens[0]=7;const safe=legal([attacker,defender],1)[0];assert.equal(safe.to,8);assert.equal(safe.combat,null);
 attacker.tokens[0]=-1;assert.equal(legal([attacker,defender],6)[0].combat,null);
 attacker.tokens[0]=55;assert.equal(legal([attacker,defender],2)[0].combat,null);
});
test('combat outcome sends only losing warrior home, and Classic still always captures',()=>{
 const make=(att='horse',def='tank')=>[{color:0,tokens:[11,57,57,57],classes:att?[att,'wizard','archer','dragon']:null},{color:2,tokens:[37,57,57,57],classes:def?[def,'wizard','archer','dragon']:null}];
 for(const [att,def,roll,kind] of [['horse','tank',1,'repelled'],['balloon','tank',1,'capture'],['tank','tank',2,'repelled'],['tank','tank',3,'capture'],[null,null,1,'capture']]){
   const players=make(att,def),before=JSON.stringify(players),outcome=evaluateCombat({players,playerIndex:0,token:0,to:11,roll,starts,safeSquares});
   assert.equal(JSON.stringify(players),before);assert.equal(outcome.kind,kind);
   assert.equal(applyCombatOutcome(players,0,0,outcome),kind==='capture');
   assert.equal(players[0].tokens[0],kind==='capture'?11:-1);assert.equal(players[1].tokens[0],kind==='capture'?-1:37);
   assert.deepEqual(players[0].tokens.slice(1),[57,57,57]);assert.deepEqual(players[1].tokens.slice(1),[57,57,57]);
 }
});
test('CPU picks winning combat and avoids a losing clash when a quiet move exists',()=>{
 const players=[{color:0,tokens:[10,20,57,57],classes:['horse','wizard','archer','dragon']},{color:2,tokens:[37,57,57,57],classes:['tank','wizard','archer','dragon']}];
 assert.equal(chooseCpuMove({players,playerIndex:0,roll:1,starts,safeSquares,difficulty:'hard',random:()=>0}),1);
 players[0].classes[0]='balloon';assert.equal(chooseCpuMove({players,playerIndex:0,roll:1,starts,safeSquares,difficulty:'hard',random:()=>0}),0);
});
test('CPU and player use the same tactical moves including combat and exact finish',()=>{
 const players=[{color:0,tokens:[10,55,57,-1],classes:['dragon','wizard','archer','tank']},{color:2,tokens:[37,37,57,57],classes:DEFAULT_DECK}];
 for(let roll=1;roll<=6;roll++){const possible=legal(players,roll);const cpu=chooseCpuMove({players,playerIndex:0,roll,starts,safeSquares,difficulty:'hard',random:()=>0});assert.equal(cpu===null,possible.length===0);if(cpu!==null)assert.ok(possible.some(m=>m.token===cpu));}
});
test('classic legal moves match the established rules across 2, 3, 4 players',()=>{
 let seed=17;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 function before(players,p,roll){return players[p].tokens.map((v,t)=>({v,t})).filter(({v})=>{if(v===-1)return roll===6;const to=v+roll;if(to>57)return false;for(let step=v+1;step<=Math.min(to,51);step++){const global=(starts[players[p].color]-step+52)%52;if(players.some(o=>o.tokens.filter(w=>w>=0&&w<52&&(starts[o.color]-w+52)%52===global).length>=2))return false;}return true;}).map(o=>o.t);}
 for(const count of [2,3,4])for(let i=0;i<100;i++){const state=Array.from({length:count},(_,color)=>({color,tokens:Array.from({length:4},()=>Math.floor(rand()*59)-1)}));const roll=1+Math.floor(rand()*6),p=i%count;assert.deepEqual(legal(state,roll,p).map(m=>m.token),before(state,p,roll));}
});
test('local profile is resilient to invalid storage and records exactly one supplied result',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 let profile=loadProfile(storage);assert.equal(profile.ruleset,'tactical');profile=completeMatch(profile,true);profile=completeMatch(profile,false);saveProfile(storage,profile);assert.deepEqual(loadProfile(storage),{...profile,matches:2,wins:1,points:30});assert.equal(rankFor(100).label,'Bronze I');assert.equal(normalizeProfile({matches:1,wins:9}).wins,1);assert.doesNotThrow(()=>saveProfile(undefined,profile));assert.ok(validDeck(loadProfile(undefined).deck));
});
