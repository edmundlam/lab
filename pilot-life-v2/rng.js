/* Pilot Life v2 rng: seeded generator whose only state is the number `state.rng`. */
(function () {
  "use strict";
  const STEP = 0x6d2b79f5;
  function mix(a) {
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function cyrb53(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  }
  const seedOf = (seed, absurdity) => cyrb53(seed + ":" + absurdity) >>> 0;
  /** Next float in [0,1); advances state.rng. */
  const next = (s) => { s.rng = (s.rng + STEP) >>> 0; return mix(s.rng); };
  const int = (s, lo, hi) => lo + Math.floor(next(s) * (hi - lo + 1));
  const pick = (s, arr) => arr[Math.floor(next(s) * arr.length)];
  /** Weighted pick; items with weight <= 0 are never chosen. Returns undefined when nothing has weight. */
  function weighted(s, items, weightOf) {
    const ws = items.map(weightOf);
    const total = ws.reduce((a, b) => a + Math.max(0, b), 0);
    if (total <= 0) return undefined;
    let r = next(s) * total;
    for (let i = 0; i < items.length; i++) {
      r -= Math.max(0, ws[i]);
      if (r < 0) return items[i];
    }
    return items[items.length - 1];
  }
  function shuffle(s, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = int(s, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const api = { mix, cyrb53, seedOf, next, int, pick, weighted, shuffle };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).rng = api;
})();
