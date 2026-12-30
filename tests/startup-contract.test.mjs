import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [html, main, game] = await Promise.all([
  readFile(new URL('index.html', root), 'utf8'),
  readFile(new URL('src/main.js', root), 'utf8'),
  readFile(new URL('src/game.js', root), 'utf8')
]);

test('HTML loads the independent startup bootstrap', () => {
  assert.match(html, /type="module" src="\/src\/main\.js"/);
  assert.doesNotMatch(html, /<script type="module">/);
});

test('startup controller is installed before the game module is imported', () => {
  assert.ok(main.indexOf('createStartController') < main.indexOf("import('./game.js')"));
  assert.match(main, /window\.__registerLudoStart = action => controller\.ready\(action\)/);
  assert.match(main, /controller\.fail\(error\)/);
});

test('game registers its start action after lazy player-token setup is available', () => {
  const tokenFactory = game.indexOf('const makeToken = createWarriorFactory');
  const lazySetup = game.indexOf('function makePlayers()');
  const register = game.indexOf('window.__registerLudoStart(startGameFromMenu)');
  assert.ok(tokenFactory >= 0 && lazySetup > tokenFactory && register > lazySetup);
  assert.match(game, /g=id\?makeTacticalToken\(pl\.color,t,id\):makeToken\(pl\.color,t\);cache\[index\]=g;/);
  assert.doesNotMatch(game, /startDiagReport|document\.addEventListener\('pointerdown',e=>\{if\(e\.target.*#start/);
});

test('new game resets both game state and start-controller state', () => {
  assert.ok(game.includes("document.querySelector('#resultMenu').addEventListener('click',()=>{gameStarted=false;matchGeneration++;activeMove=null;activeCombat=null;rolling=false;dieThrowing=false;"));
  assert.ok(game.includes('window.__resetLudoStart?.()'));
});
