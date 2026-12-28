import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [game, html] = await Promise.all([
  readFile(new URL('src/game.js', root), 'utf8'),
  readFile(new URL('index.html', root), 'utf8')
]);

test('outer arena architecture stays clear of the mobile camera', () => {
  assert.match(game, /const shellRadius=34\.5/);
  assert.match(game, /Math\.cos\(a\)\*30\.5,z=Math\.sin\(a\)\*30\.5/);
  assert.match(game, /Math\.cos\(a\)\*33\.7,z=Math\.sin\(a\)\*33\.7/);
  assert.match(game, /const dist=IS_MOBILE\?31\.5/);
  assert.match(game, /let cameraRadius=IS_MOBILE\?31\.5/);
  assert.match(game, /const MIN_CAMERA_DISTANCE=IS_MOBILE\?27:15,MAX_CAMERA_DISTANCE=IS_MOBILE\?43:36/);
});

test('inner perimeter posts are shorter and retain their caps', () => {
  assert.match(game, /new THREE\.BoxGeometry\(\.62,2\.05,\.62\)/);
  assert.match(game, /wallDummy\.position\.set\(x,\.88,z\)/);
  assert.match(game, /wallDummy\.position\.y=1\.97/);
});

test('active players have visible status and progress cards', () => {
  assert.match(game, /playerPanel\.innerHTML=players\.map/);
  assert.match(game, /on board/);
  assert.match(game, /finished/);
  assert.match(game, /class="progress"/);
});

test('mobile HUD respects safe areas and keeps touch controls large', () => {
  assert.match(html, /env\(safe-area-inset-top\)/);
  assert.match(html, /@media\(max-width:700px\) and \(orientation:portrait\)/);
  assert.match(html, /\.btn\{min-height:44px/);
});

test('portrait camera framing and die scale stay balanced', () => {
  assert.match(game, /PerspectiveCamera\(IS_MOBILE\?58:38/);
  assert.match(game, /dieGroup\.scale\.setScalar\(IS_MOBILE\?1\.12:1\.45\)/);
  assert.match(game, /const dist=IS_MOBILE\?39:/);
  assert.match(game, /let cameraRadius=IS_MOBILE\?39:/);
  assert.match(game, /const MIN_CAMERA_DISTANCE=IS_MOBILE\?36:15,MAX_CAMERA_DISTANCE=IS_MOBILE\?50:36/);
  assert.match(game, /function resetMobileCamera\(\)/);
  assert.match(game, /makePlayers\(\);\s*resetMobileCamera\(\);/);
});
