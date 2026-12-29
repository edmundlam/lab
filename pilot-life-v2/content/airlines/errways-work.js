/* Pilot Life v2, British Errways work cards. STUB: fill in, do not rename or move.
   Export { assignment, air, ground, return }: arrays of cards in the same shape as content/deck-*.js; each card's beat is its deck. Worked example: frousse-work.js.
   Gating: every card must carry when: { base: ["errways"], ... } (other when keys allowed). lint.js fails a card that is not gated to errways. Own this file only. Cards are offered only once errways-base.js sets a base. */
(function () {
  const WORK = { assignment: [], air: [], ground: [], return: [] };

  if (typeof module === "object" && module.exports) module.exports = WORK;
  else (globalThis.PL2 = globalThis.PL2 || {}).errwaysWork = WORK;
})();
