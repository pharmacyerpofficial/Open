import test from 'node:test';
import assert from 'node:assert/strict';
import { createStartController } from '../src/start-controller.js';

class FakeButton {
  disabled = false;
  textContent = 'START GAME';
  listeners = new Map();
  addEventListener(type, fn) { this.listeners.set(type, fn); }
  click() {
    const event = { preventDefault() {} };
    this.listeners.get('click')(event);
  }
}

function setup() {
  const button = new FakeButton();
  const diagnostic = { textContent: '' };
  const controller = createStartController({ button, diagnostic });
  return { button, diagnostic, controller };
}

test('does not start before the game module registers its action', () => {
  const ui = setup();
  ui.button.click();
  assert.equal(ui.controller.getState(), 'loading');
  assert.match(ui.diagnostic.textContent, /ENGINE STILL LOADING/);
});

test('one click starts the game once and duplicate clicks are ignored', () => {
  const ui = setup();
  let starts = 0;
  ui.controller.ready(() => { starts += 1; });
  ui.button.click();
  ui.button.click();
  assert.equal(starts, 1);
  assert.equal(ui.controller.getState(), 'started');
  assert.match(ui.diagnostic.textContent, /GAME STARTED/);
});

test('reset permits a new game to start', () => {
  const ui = setup();
  let starts = 0;
  ui.controller.ready(() => { starts += 1; });
  ui.button.click();
  ui.controller.reset();
  ui.button.click();
  assert.equal(starts, 2);
});

test('a failed start returns the button to a retryable state', () => {
  const ui = setup();
  ui.controller.ready(() => { throw new Error('test failure'); });
  const previousError = console.error;
  console.error = () => {};
  try { ui.button.click(); } finally { console.error = previousError; }
  assert.equal(ui.controller.getState(), 'ready');
  assert.equal(ui.button.disabled, false);
  assert.match(ui.diagnostic.textContent, /START FAILED: test failure/);
});


test('top loading icon and bar stay visible during startup and finish when ready', () => {
  const button = new FakeButton();
  const diagnostic = { textContent: '' };
  const loader = { hidden: false, dataset: { state: 'loading' } };
  const loaderBar = { style: { width: '34%' } };
  const controller = createStartController({ button, diagnostic, loader, loaderBar });
  assert.equal(loader.hidden, false);
  assert.equal(loader.dataset.state, 'loading');
  controller.ready(() => {});
  assert.equal(loader.dataset.state, 'ready');
  assert.equal(loaderBar.style.width, '100%');
  assert.equal(button.disabled, false);
});

test('loading indicator reports a failed game-module load', () => {
  const button = new FakeButton();
  const loader = { hidden: false, dataset: { state: 'loading' } };
  const loaderBar = { style: { width: '34%' } };
  const controller = createStartController({ button, diagnostic: { textContent: '' }, loader, loaderBar });
  controller.fail(new Error('module failed'));
  assert.equal(loader.dataset.state, 'failed');
  assert.equal(loaderBar.style.width, '100%');
  assert.equal(button.disabled, true);
});
