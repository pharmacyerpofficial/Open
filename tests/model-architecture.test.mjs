import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [game, materials, board, environment, warrior, dice, animation] = await Promise.all([
  readFile(new URL('src/game.js', root), 'utf8'),
  readFile(new URL('src/models/materials.js', root), 'utf8'),
  readFile(new URL('src/models/board.js', root), 'utf8'),
  readFile(new URL('src/models/environment.js', root), 'utf8'),
  readFile(new URL('src/models/warrior.js', root), 'utf8'),
  readFile(new URL('src/models/dice.js', root), 'utf8'),
  readFile(new URL('src/animations/warrior.js', root), 'utf8')
]);

test('game controller imports separate model and animation modules', () => {
  for (const path of ['board', 'environment', 'materials', 'warrior', 'dice']) {
    assert.match(game, new RegExp("from './models/" + path + "\\.js'"));
  }
  assert.match(game, /from '\.\/animations\/warrior\.js'/);
});

test('procedural material generation is isolated from game orchestration', () => {
  assert.match(materials, /export function createMaterialSystem/);
  assert.match(materials, /function makeGroundMaps/);
  assert.match(materials, /function makeDetailMaps/);
  assert.match(game, /createMaterialSystem\(\{THREE,renderer,IS_MOBILE\}\)/);
  assert.doesNotMatch(game, /function makeGroundMaps|function makeDetailMaps/);
});

test('each 3D asset family has its own model factory', () => {
  assert.match(board, /export function createBoardScene/);
  assert.match(environment, /export function buildArenaVegetation/);
  assert.match(warrior, /export function createWarriorFactory/);
  assert.match(dice, /export function createDiceModel/);
});

test('warrior animation is separate from the main render loop', () => {
  assert.match(animation, /export function updateWarriorPose/);
  assert.match(animation, /g\.userData\.legs/);
  assert.match(animation, /g\.userData\.attackTime/);
  assert.match(game, /updateWarriorPose\(\{THREE,warrior:g,time,delta,walking,phase,idle\}\)/);
  assert.doesNotMatch(game, /if\(g\.userData\.torso\)/);
});
