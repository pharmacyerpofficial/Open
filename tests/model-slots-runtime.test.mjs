import test from 'node:test';
import assert from 'node:assert/strict';
import { createModelSlot, registerModelVariant, setModelVariant } from '../src/models/model-slots.js';

class Group {
  constructor() {
    this.children = [];
    this.parent = null;
    this.name = '';
  }
  add(child) {
    child.parent = this;
    this.children.push(child);
  }
  clear() {
    for (const child of this.children) child.parent = null;
    this.children.length = 0;
  }
}

const THREE = { Group };

test('replacing one model slot clears only that slot and preserves sibling models', () => {
  const scene = new Group();
  const args = { THREE };
  const first = createModelSlot('first', scene, ({ scene: target }) => {
    target.add({ id: 'first-default' });
  }, args);
  const second = createModelSlot('second', scene, ({ scene: target }) => {
    target.add({ id: 'second-default' });
  }, args);

  first.replace(({ scene: target }) => target.add({ id: 'first-replacement' }));

  assert.deepEqual(first.group.children.map(item => item.id), ['first-replacement']);
  assert.deepEqual(second.group.children.map(item => item.id), ['second-default']);
  assert.equal(scene.children.length, 2);
});

test('named variants replace only their matching model slot', () => {
  const scene = new Group();
  const args = { THREE };
  const trees = createModelSlot('trees', scene, ({ scene: target }) => {
    target.add({ id: 'default-tree' });
  }, args);
  const rocks = createModelSlot('rocks', scene, ({ scene: target }) => {
    target.add({ id: 'default-rock' });
  }, args);
  const variants = {};

  registerModelVariant(variants, 'trees', 'pine', ({ scene: target }) => {
    target.add({ id: 'pine-tree' });
  });
  setModelVariant({ trees, rocks }, variants, 'trees', 'pine', args);

  assert.deepEqual(trees.group.children.map(item => item.id), ['pine-tree']);
  assert.deepEqual(rocks.group.children.map(item => item.id), ['default-rock']);
});

test('unknown slot and invalid builders fail clearly', () => {
  const scene = new Group();
  const slot = createModelSlot('trees', scene, () => {}, { THREE });
  assert.throws(() => slot.replace(null), /must be a function/);
  assert.throws(() => setModelVariant({ trees: slot }, {}, 'trees', 'missing', { THREE }), /Unknown model variant/);
});
