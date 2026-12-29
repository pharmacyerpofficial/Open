import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseCpuMove } from '../src/ai.js';

const starts=[9,48,35,22],safe=[1,9,14,22,27,35,40,48];
const players=()=>[
 {color:0,tokens:[-1,8,20,56],isCpu:true},
 {color:2,tokens:[-1,14,30,40],isCpu:false}
];

test('computer waits when no legal move exists',()=>{
 const state=players();state[0].tokens=[-1,-1,-1,-1];
 assert.equal(chooseCpuMove({players:state,playerIndex:0,roll:2,starts,safeSquares:safe}),null);
});

test('computer brings a token out only on six',()=>{
 const state=players();state[0].tokens=[-1,56,56,56];
 assert.equal(chooseCpuMove({players:state,playerIndex:0,roll:6,starts,safeSquares:safe,difficulty:'hard',random:()=>0}),0);
});

test('computer prioritizes an exact finish',()=>{
 const state=players();
 state[0].tokens=[-1,10,20,56];
 assert.equal(chooseCpuMove({players:state,playerIndex:0,roll:1,starts,safeSquares:safe,difficulty:'hard',random:()=>0}),3);
});

test('computer prioritizes an available capture over a quiet move',()=>{
 const state=players();
 state[0].tokens=[10,20,-1,-1];
 state[1].tokens=[-1,16,30,40];
 // Red progress 10 is global 51; Red progress 11 is global 50.
 // Blue progress 37 is global 50, matching Red's destination.
 state[1].tokens[1]=37;
 assert.equal(chooseCpuMove({players:state,playerIndex:0,roll:1,starts,safeSquares:safe,difficulty:'hard',random:()=>0}),0);
});

test('computer never chooses a move that overshoots home',()=>{
 const state=players();
 state[0].tokens=[-1,56,20,30];
 assert.notEqual(chooseCpuMove({players:state,playerIndex:0,roll:2,starts,safeSquares:safe,difficulty:'hard',random:()=>0}),1);
});
