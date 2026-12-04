/**
 * Pure deterministic math, easing curves, and seeded PRNG utilities.
 * Zero Date.now() / Math.random() usage.
 */

export function clamp(value: number, min = 0, max = 1): number {
  if (Number.isNaN(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function inverseLerp(a: number, b: number, value: number): number {
  if (a === b) {
    return 0;
  }
  return clamp((value - a) / (b - a), 0, 1);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = inverseLerp(edge0, edge1, x);
  return t * t * (3 - 2 * t);
}

export function easeOutPower4(t: number): number {
  const c = clamp(t);
  return 1 - Math.pow(1 - c, 4);
}

export function easeOutPower3(t: number): number {
  const c = clamp(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeInOutSine(t: number): number {
  const c = clamp(t);
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

/**
 * Deterministic seeded PRNG (Mulberry32).
 * Produces reproducible [0, 1) floats for window illumination, palms, etc.
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
