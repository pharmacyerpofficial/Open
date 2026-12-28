import { createStartController } from './start-controller.js';

const button = document.querySelector('#start');
const diagnostic = document.querySelector('#startDiag');
const controller = createStartController({ button, diagnostic });

window.__ludoStartupStage = 'UI controller ready; loading Three.js game module';
window.__registerLudoStart = action => controller.ready(action);
window.__resetLudoStart = () => controller.reset();

import('./game.js').catch(error => {
  controller.fail(error);
  console.error('Game module failed to load:', error);
});
