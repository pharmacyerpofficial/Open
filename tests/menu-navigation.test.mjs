import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [html,game]=await Promise.all([
 readFile(new URL('../index.html',import.meta.url),'utf8'),
 readFile(new URL('../src/game.js',import.meta.url),'utf8')
]);

test('3D board and match HUD are hidden before a match starts',()=>{
 assert.match(html,/<div id="world" class="hidden">/);
 assert.match(html,/<div class="hud hidden" id="hud">/);
 assert.match(html,/<button id="dieDebugToggle" class="hidden"/);
 assert.match(html,/<pre id="dieDebugPanel" class="hidden">/);
});

test('main menu has exactly the requested four navigation tabs',()=>{
 for(const tab of ['play','troops','rank','profile'])assert.match(html,new RegExp('data-nav="'+tab+'"'));
 assert.match(html,/id="playPage"/);
 assert.match(html,/id="troopsPage"/);
 assert.match(html,/id="rankPage"/);
 assert.match(html,/id="profilePage"/);
 assert.match(html,/aria-label="Main navigation"/);
});

test('starting a match reveals the board and hides menu navigation',()=>{
 assert.match(game,/document\.querySelector\('#world'\)\.classList\.remove\('hidden'\)/);
 assert.match(game,/document\.querySelector\('#hud'\)\.classList\.remove\('hidden'\)/);
 assert.match(game,/document\.querySelector\('#bottomNav'\)\.classList\.add\('hidden'\)/);
});

test('returning to menu hides the board and restores navigation',()=>{
 assert.match(game,/document\.querySelector\('#world'\)\.classList\.add\('hidden'\)/);
 assert.match(game,/document\.querySelector\('#hud'\)\.classList\.add\('hidden'\)/);
 assert.match(game,/document\.querySelector\('#bottomNav'\)\.classList\.remove\('hidden'\)/);
});
