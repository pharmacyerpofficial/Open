import { createStartController } from './start-controller.js';

const button = document.querySelector('#start');
const diagnostic = document.querySelector('#startDiag');
const loader = document.querySelector('#gameLoader');
const loaderBar = document.querySelector('#gameLoaderBar');
const controller = createStartController({ button, diagnostic, loader, loaderBar });

window.__ludoStartupStage = 'UI controller ready; loading Three.js game module';
window.__registerLudoStart = action => controller.ready(action);
window.__resetLudoStart = () => controller.reset();
window.__ludoGameLoadFailed = error => controller.fail(error);

// Let the browser paint the complete HTML menu before loading the heavy 3D module.
requestAnimationFrame(() => {
  setTimeout(() => {
    import('./game.js').catch(error => {
      controller.fail(error);
      console.error('Game module failed to load:', error);
    });
  }, 0);
});
