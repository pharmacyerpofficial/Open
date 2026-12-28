export function createStartController({button,diagnostic}) {
  let action = null;
  let state = 'loading';

  function show(message) {
    if (diagnostic) diagnostic.textContent = message;
  }

  function setReady() {
    state = 'ready';
    button.disabled = false;
    button.textContent = 'START GAME';
    show('READY — choose players and tap START GAME.');
  }

  button.addEventListener('click', event => {
    event.preventDefault();
    if (state === 'starting' || state === 'started') return;
    if (!action) {
      const stage = typeof window !== 'undefined' ? window.__ludoStartupStage : 'waiting for game module';
      show('ENGINE STILL LOADING — ' + (stage || 'waiting for game module'));
      return;
    }
    state = 'starting';
    button.disabled = true;
    button.textContent = 'STARTING…';
    show('START REQUEST RECEIVED — creating players…');
    try {
      action();
      state = 'started';
      button.textContent = 'GAME STARTED';
      show('GAME STARTED — the setup menu should now close.');
    } catch (error) {
      setReady();
      show('START FAILED: ' + String(error?.message || error).slice(0, 180));
      if (typeof console !== 'undefined') console.error('Start game failed:', error);
    }
  });

  return {
    ready(startAction) {
      if (typeof startAction !== 'function') throw new TypeError('Start action must be a function');
      action = startAction;
      setReady();
    },
    fail(error) {
      action = null;
      state = 'failed';
      button.disabled = true;
      show('GAME MODULE FAILED: ' + String(error?.message || error).slice(0, 180));
    },
    reset() {
      if (!action) {
        state = 'loading';
        button.disabled = false;
        button.textContent = 'START GAME';
        show('ENGINE STILL LOADING — ' + (window.__ludoStartupStage || 'waiting for game module'));
        return;
      }
      setReady();
    },
    getState() { return state; }
  };
}
