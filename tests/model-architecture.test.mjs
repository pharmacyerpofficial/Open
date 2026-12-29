import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [game, materials, board, environment, warrior, dice, animation, slots, ground, track, territories, lanes, center, bushes, trees, rocks] = await Promise.all([
  readFile(new URL('src/game.js', root), 'utf8'),
  readFile(new URL('src/models/materials.js', root), 'utf8'),
  readFile(new URL('src/models/board.js', root), 'utf8'),
  readFile(new URL('src/models/environment.js', root), 'utf8'),
  readFile(new URL('src/models/warrior.js', root), 'utf8'),
  readFile(new URL('src/models/dice.js', root), 'utf8'),
  readFile(new URL('src/animations/warrior.js', root), 'utf8'),
  readFile(new URL('src/models/model-slots.js', root), 'utf8'),
  readFile(new URL('src/models/board-ground.js', root), 'utf8'),
  readFile(new URL('src/models/board-track.js', root), 'utf8'),
  readFile(new URL('src/models/board-territories.js', root), 'utf8'),
  readFile(new URL('src/models/board-lanes.js', root), 'utf8'),
  readFile(new URL('src/models/board-center.js', root), 'utf8'),
  readFile(new URL('src/models/environment-bushes.js', root), 'utf8'),
  readFile(new URL('src/models/environment-trees.js', root), 'utf8'),
  readFile(new URL('src/models/environment-rocks.js', root), 'utf8')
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


test('board and outside scenery are assembled from independently replaceable model slots', () => {
  assert.match(slots, /export function createModelSlot/);
  assert.match(slots, /export function replaceModel/);
  for (const name of ['buildBoardGround','buildBoardTrack','buildBoardTerritories','buildBoardLanes','buildBoardCenter']) {
    assert.match(board, new RegExp(name));
  }
  for (const name of ['ground','track','territories','lanes','center']) {
    assert.match(board, new RegExp(name+':createModelSlot'));
  }
  for (const name of ['buildEnvironmentBushes','buildEnvironmentTrees','buildEnvironmentRocks']) {
    assert.match(environment, new RegExp(name));
  }
  for (const name of ['bushes','trees','rocks']) {
    assert.match(environment, new RegExp(name+':createModelSlot'));
  }
  assert.match(game, /window\.__ludoModels=/);
  assert.match(game, /replaceBoardPart/);
  assert.match(game, /replaceEnvironmentPart/);
  assert.ok(ground.length && track.length && territories.length && lanes.length && center.length);
  assert.ok(bushes.length && trees.length && rocks.length);
});

test('model slots support named variants and runtime replacement', () => {
  assert.match(slots, /registerModelVariant/);
  assert.match(slots, /setModelVariant/);
  assert.match(board, /registerVariant/);
  assert.match(board, /setVariant/);
  assert.match(environment, /registerVariant/);
  assert.match(environment, /setVariant/);
  assert.match(game, /setBoardVariant/);
  assert.match(game, /setEnvironmentVariant/);
});
