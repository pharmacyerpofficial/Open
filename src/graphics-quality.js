// Device-safe defaults; the cinematic pipeline is always an explicit opt-in on phones.
export const GRAPHICS_PRESETS = Object.freeze({
  performance: { pixelRatio: 1, hdr: false, ao: false, reflection: false, grade: false, bloom: false, particles: 0 },
  baked: { pixelRatio: 1.12, hdr: false, ao: false, reflection: false, grade: false, bloom: false, particles: 28, baked: true },
  balanced: { pixelRatio: 1.15, hdr: true, ao: false, reflection: false, grade: false, bloom: false, particles: 36 },
  cinematic: { pixelRatio: 1.35, hdr: true, ao: true, reflection: true, grade: true, bloom: true, particles: 80 }
});
export function resolveGraphicsPreset(value, mobile, floatTargets=true) {
  const requested = Object.hasOwn(GRAPHICS_PRESETS,value) ? value : mobile?'baked':'balanced';
  return requested==='cinematic'&&!floatTargets?'balanced':requested;
}
