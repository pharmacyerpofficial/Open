import test from 'node:test';
import assert from 'node:assert/strict';
import {TROOPS,DEFAULT_DECK,validDeck,selectTroop,stepsForTroop,getLegalMoves} from '../src/tactical-rules.js';
import {chooseCpuMove} from '../src/ai.js';
import {normalizeProfile,loadProfile,saveProfile,completeMatch,rankFor} from '../src/tactical-progress.js';
const starts=[9,48,35,22],safeSquares=[1,9,14,22,27,35,40,48];
const legal=(players,roll,playerIndex=0)=>getLegalMoves({players,playerIndex,roll,starts,safeSquares});

test('all six troops have unique abilities and explicit tradeoffs',()=>{
 assert.equal(TROOPS.length,6);assert.equal(new Set(TROOPS.map(t=>t.id)).size,6);
 for(const t of TROOPS){assert.ok(t.ability&&t.weakness);assert.ok(Object.values(t.modifiers).some(n=>n<0));assert.ok(Object.values(t.modifiers).some(n=>n>0)||t.armor);}
 assert.equal(stepsForTroop('balloon',12,2),4);assert.equal(stepsForTroop('horse',12,5),6);assert.equal(stepsForTroop('tank',12,6),5);assert.equal(stepsForTroop('wizard',12,1),2);assert.equal(stepsForTroop('archer',12,4),5);assert.equal(stepsForTroop('dragon',12,3),5);
});
test('deck allows four unique classes and swaps existing troops instead of duplicating',()=>{
 assert.ok(validDeck(DEFAULT_DECK));const deck=selectTroop(DEFAULT_DECK,0,'archer');assert.equal(deck[0],'archer');assert.ok(validDeck(deck));const swapped=selectTroop(deck,2,'archer');assert.equal(swapped[2],'archer');assert.equal(swapped[0],'wizard');assert.ok(validDeck(swapped));assert.equal(selectTroop(deck,4,'balloon'),null);assert.equal(selectTroop(deck,0,'invalid'),null);assert.equal(validDeck(['tank','tank','wizard','dragon']),false);
});
test('base entry remains six-only and home-lane movement stays ordinary for every class',()=>{
 for(const t of TROOPS){assert.equal(stepsForTroop(t.id,-1,2),0);assert.equal(stepsForTroop(t.id,-1,6),1);assert.equal(stepsForTroop(t.id,55,2),2);assert.equal(stepsForTroop(t.id,57,1),0);}
 const players=[{color:0,tokens:[-1,56,57,57],classes:DEFAULT_DECK}];assert.equal(legal(players,1)[0].to,57);assert.equal(legal(players,2).length,0);assert.deepEqual(legal(players,6).map(m=>m.token),[0]);
});
test('armored tank prevents weak enemy landing off safe squares, but not on strong rolls',()=>{
 const attacker={color:0,tokens:[10,57,57,57],classes:['horse','wizard','archer','dragon']};const defender={color:2,tokens:[37,57,57,57],classes:['tank','wizard','archer','dragon']};
 assert.equal(legal([attacker,defender],1).length,0);
 attacker.tokens[0]=5;assert.equal(legal([attacker,defender],5)[0].to,11);
 attacker.tokens[0]=7;defender.tokens[0]=34;assert.equal(legal([attacker,defender],1)[0].to,8,'safe tile permits stacking');
});
test('dragon flies over a stack only on its soar roll, never landing on a stack',()=>{
 const attacker={color:0,tokens:[10,57,57,57],classes:['dragon','wizard','archer','tank']};const defender={color:2,tokens:[37,37,57,57],classes:DEFAULT_DECK};
 assert.equal(legal([attacker,defender],3)[0].to,15);assert.equal(legal([attacker,defender],2).length,0);
 defender.tokens=[41,41,57,57];assert.equal(legal([attacker,defender],3).length,0);
});
test('CPU and player use the same tactical moves including shield and exact finish',()=>{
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
