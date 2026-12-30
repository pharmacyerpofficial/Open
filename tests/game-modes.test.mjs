import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [game,html]=await Promise.all([
 readFile(new URL('../src/game.js',import.meta.url),'utf8'),
 readFile(new URL('../index.html',import.meta.url),'utf8')
]);

test('lobby offers local multiplayer and computer modes',()=>{
 assert.match(html,/data-mode="local"/);
 assert.match(html,/data-mode="cpu"/);
 assert.match(html,/id="difficulty"/);
 assert.match(html,/value="easy"/);
 assert.match(html,/value="normal"/);
 assert.match(html,/value="hard"/);
});

test('computer opponents are assigned only in versus-computer mode',()=>{
 assert.match(game,/isCpu:gameMode==='cpu'&&index>0/);
 assert.match(game,/players\[turn\]\?\.isCpu/);
 assert.match(game,/scheduleComputerTurn\(\)/);
});

test('computer rolls and selects a legal token using the shared rule state',()=>{
 assert.match(game,/if\(players\[turn\]\?\.isCpu\)/);
 assert.match(game,/chooseCpuMove\(\{players,playerIndex:turn,roll:result,starts:STARTS,safeSquares:\[\.\.\.SAFE\],difficulty\}\)/);
 assert.match(game,/if\(dieDragging\|\|!players\.length\|\|players\[turn\]\?\.isCpu\)return/);
});

test('match completion offers rematch and return to menu',()=>{
 assert.match(html,/id="resultOverlay"/);
 assert.match(html,/id="rematch"/);
 assert.match(html,/id="resultMenu"/);
 assert.match(game,/resultOverlay'\)\.classList\.remove\('hidden'\)/);
});

test('new match invalidates delayed rolls and computer actions',()=>{
 assert.match(game,/matchGeneration\+\+;activeMove=null;activeCombat=null;rolling=false;dieThrowing=false/);
 assert.match(game,/if\(rollGeneration!==matchGeneration\)return/);
 assert.match(game,/if\(rollGeneration===matchGeneration\)finishTurn/);
});
