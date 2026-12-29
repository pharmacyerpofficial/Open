import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [environment, hills] = await Promise.all([
  readFile(new URL('src/models/environment.js', root), 'utf8'),
  readFile(new URL('src/models/environment-hills.js', root), 'utf8')
]);

test('distant foothills are a separately replaceable scenery model', () => {
  assert.match(environment, /hills:createModelSlot\('environment-hills'/);
  assert.match(environment, /hills:buildEnvironmentHills/);
  assert.match(hills, /export function buildEnvironmentHills/);
  assert.match(hills, /new THREE\.InstancedMesh/);
  assert.match(hills, /IS_MOBILE \? 12 : 18/);
  assert.match(hills, /hills\.frustumCulled = false/);
});
