import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [html,game]=await Promise.all([
 readFile(new URL('../index.html',import.meta.url),'utf8'),
 readFile(new URL('../src/game.js',import.meta.url),'utf8')
]);

test('arena lobby includes profile, battle modes and prominent start action',()=>{
 for(const id of ['setup','start','openRules','countLabel','difficulty','difficultyRow'])assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(html,/data-mode="cpu"/);
 assert.match(html,/data-mode="local"/);
 assert.match(html,/START BATTLE/);
 assert.match(html,/royale-lobby/);
});

test('how-to-play overlay has working open and close controls',()=>{
 assert.match(html,/id="rulesOverlay"/);
 assert.match(html,/id="closeRules"/);
 assert.match(game,/querySelector\('#openRules'\)\.addEventListener\('click'/);
 assert.match(game,/querySelector\('#closeRules'\)\.addEventListener\('click'/);
});

test('arena interface has phone-safe touch sizing and responsive layout',()=>{
 assert.match(html,/min-height:55px/);
 assert.match(html,/max-height:calc\(100dvh - 24px\)/);
 assert.match(html,/@media\(max-width:390px\)/);
 assert.match(html,/safe-area-inset-top/);
});

test('in-match HUD uses matching arena card styling',()=>{
 assert.match(html,/In-match HUD uses the same raised arena-card/);
 assert.match(html,/\.hud \.player\.active/);
});
