/* Pilot Life v2, Lufthastig life cards. STUB: fill in, do not rename or move.
   Export { home, special }: arrays of cards in the same shape as content/deck-home.js and deck-special.js (special holds check, callback, out and skeleton cards, each with its own beat). Worked example: frousse-life.js.
   Gating: every card must carry when: { base: ["lufthastig"], ... } (other when keys allowed). lint.js fails a card that is not gated to lufthastig. Own this file only. */
(function () {
  const LIFE = { home: [], special: [] };

  if (typeof module === "object" && module.exports) module.exports = LIFE;
  else (globalThis.PL2 = globalThis.PL2 || {}).lufthastigLife = LIFE;
})();
