/* Pilot Life v2, Lufthastig work cards. STUB: fill in, do not rename or move.
   Export { assignment, air, ground, return }: arrays of cards in the same shape as content/deck-*.js; each card's beat is its deck. Worked example: frousse-work.js.
   Gating: every card must carry when: { base: ["lufthastig"], ... } (other when keys allowed). lint.js fails a card that is not gated to lufthastig. Own this file only. Cards are offered only once lufthastig-base.js sets a base. */
(function () {
  const WORK = { assignment: [], air: [], ground: [], return: [] };

  if (typeof module === "object" && module.exports) module.exports = WORK;
  else (globalThis.PL2 = globalThis.PL2 || {}).lufthastigWork = WORK;
})();
