/* Pilot Life v2 line printer: the outcome slip feeds out one line at a time. Pure timing, so it runs under node too.
   `paceFor(setting)` returns a pace or null (printing off); `plan(count, pace)` returns each line's reveal time in ms and the total. */
(function () {
  "use strict";
  const INTRO = 120;
  const PACES = {
    normal: { feed: 90, line: 260, cap: 2600 },
    fast: { feed: 50, line: 90, cap: 1000 },
  };
  const paceFor = (setting) => PACES[setting] || null;

  // Too much text squeezes every line to fit the cap, so no slip takes longer than `cap` ms.
  function plan(count, pace) {
    if (!pace) return { at: Array(count).fill(0), total: 0 };
    const per = pace.feed + pace.line, k = Math.min(1, (pace.cap - INTRO) / Math.max(1, count * per));
    const at = Array.from({ length: count }, (_, i) => Math.round(INTRO + i * per * k));
    return { at, total: Math.round(INTRO + count * per * k) };
  }

  const api = { paceFor, plan };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).printer = api;
})();
