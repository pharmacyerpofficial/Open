// Preserve the target cadence even when requestAnimationFrame timestamps are
// slightly early or a display refresh rate is not a multiple of the target.
export function createFrameClock(fps, maxDelta = 0.05) {
  const interval = 1000 / fps;
  const tolerance = 0.5;
  let nextFrame = null;
  let lastRendered = null;
  return {
    tick(now) {
      if (nextFrame === null) {
        nextFrame = now + interval;
        lastRendered = now;
        return 0;
      }
      if (now + tolerance < nextFrame) return null;
      const delta = Math.min(Math.max(0, now - lastRendered) / 1000, maxDelta);
      // Advance from the intended deadline, not the latest callback; otherwise
      // a 28 fps limit on a 60 Hz screen falls to roughly 20 fps.
      const elapsedIntervals = Math.max(1, Math.floor((now + tolerance - nextFrame) / interval) + 1);
      nextFrame += elapsedIntervals * interval;
      lastRendered = now;
      return delta;
    },
    reset() {
      nextFrame = null;
      lastRendered = null;
    }
  };
}
