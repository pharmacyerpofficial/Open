import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [game, board, boardGround, environment, html] = await Promise.all([
  readFile(new URL('src/game.js', root), 'utf8'),
  readFile(new URL('src/models/board.js', root), 'utf8'),
  readFile(new URL('src/models/board-ground.js', root), 'utf8'),
  readFile(new URL('src/models/environment.js', root), 'utf8'),
  readFile(new URL('index.html', root), 'utf8')
]);

test('redesigned island preserves an Android-safe surface and unenclosed board', () => {
  assert.match(boardGround, /createIslandSurface\(THREE\)/);
  assert.match(boardGround, /MeshBasicMaterial\(\{color:0x77a94b/);
  assert.doesNotMatch(board, /shellRadius|perimeterWall|outerPillar/);
  assert.match(game, /PerspectiveCamera\(IS_MOBILE\?52:38/);
});

test('board and environment model construction are separated from gameplay', () => {
  assert.match(game, /from '\.\/models\/board\.js'/);
  assert.match(game, /from '\.\/models\/environment\.js'/);
  assert.match(board, /export function createBoardScene/);
  assert.match(environment, /export function buildArenaVegetation/);
  assert.match(game, /batchStaticScene\(\);/);
});

test('active player HUD remains a single compact turn strip', () => {
  assert.match(game, /playerPanel\.innerHTML='<div class="turn-chip"/);
  assert.match(game, /turn-chip-dot/);
  assert.doesNotMatch(game, /playerPanel\.innerHTML=players\.map/);
});

test('mobile HUD respects safe areas and keeps touch controls large', () => {
  assert.match(html, /env\(safe-area-inset-top\)/);
  assert.match(html, /@media\(max-width:700px\) and \(orientation:portrait\)/);
  assert.match(html, /\.btn\{min-height:44px/);
});

test('portrait camera framing and die scale stay balanced', () => {
  assert.match(game, /PerspectiveCamera\(IS_MOBILE\?52:38/);
  assert.match(game, /dieGroup\.scale\.setScalar\(IS_MOBILE\?1\.12:1\.45\)/);
  assert.match(game, /function resetMobileCamera\(\)/);
  assert.match(game, /makePlayers\(\);\s*resetMobileCamera\(\);/);
});


test('lobby stays above the fixed bottom navigation so Start Battle remains tappable', () => {
  assert.match(html, /\.bottom-nav\{[^}]*z-index:120/);
  assert.match(html, /\.royale-lobby\{z-index:130\}/);
  assert.match(html, /id="start" type="button"/);
});
