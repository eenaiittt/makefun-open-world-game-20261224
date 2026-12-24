// Seeded randomness: one deterministic source for the whole vale, so the
// world a player crosses is the world the screenshots show, every load.

// FNV-1a turns a seed word into a 32-bit integer.
export function hashSeed(word) {
  let h = 0x811c9dc5;
  for (let i = 0; i < word.length; i++) {
    h ^= word.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

// mulberry32: small, fast, good enough for trees and towns.
export function makeRng(seed) {
  let state = (typeof seed === "string" ? hashSeed(seed) : seed >>> 0) || 1;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + next() * (hi - lo),
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    chance: (p) => next() < p,
    pick: (list) => list[Math.floor(next() * list.length)],
    // A child stream: changing how many trees we draw never reshuffles towns.
    fork: (label) => makeRng((state ^ hashSeed(label)) >>> 0),
  };
}

// Value noise on a coarse lattice, smoothed, for hills and shorelines.
export function makeNoise(rng, cellsX, cellsY) {
  const grid = new Float32Array((cellsX + 1) * (cellsY + 1));
  for (let i = 0; i < grid.length; i++) grid[i] = rng.next();
  const at = (x, y) => grid[y * (cellsX + 1) + x];
  const smooth = (t) => t * t * (3 - 2 * t);
  return (u, v) => {
    const x = Math.min(cellsX - 0.001, Math.max(0, u * cellsX));
    const y = Math.min(cellsY - 0.001, Math.max(0, v * cellsY));
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = smooth(x - x0), fy = smooth(y - y0);
    const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx;
    const bot = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
    return top + (bot - top) * fy;
  };
}

// Two octaves of the same noise: broad hills with a little detail on top.
export function fbm(noiseA, noiseB, u, v) {
  return noiseA(u, v) * 0.68 + noiseB(u, v) * 0.32;
}

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
