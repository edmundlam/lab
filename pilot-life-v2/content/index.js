/* Pilot Life v2 content: assembles the content files into one frozen CONTENT.
   Node requires the parts; the browser reads the globals the part scripts set (load them before this one). */
(function () {
  const node = typeof module === "object" && module.exports;
  const P = node ? {
    tuning: require("./tuning.js"), setup: require("./setup.js"), ladder: require("./ladder.js"), cast: require("./cast.js"),
    deckAssignment: require("./deck-assignment.js"), deckAir: require("./deck-air.js"), deckGround: require("./deck-ground.js"),
    deckReturn: require("./deck-return.js"), deckHome: require("./deck-home.js"), deckSpecial: require("./deck-special.js"),
    lines: require("./lines.js"), endings: require("./endings.js")
  } : globalThis.PL2;

  const freeze = (o) => {
    if (o && typeof o === "object" && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); }
    return o;
  };

  const CONTENT = freeze({
    v: 2,
    tuning: P.tuning,
    setup: P.setup,
    ladder: P.ladder,
    cast: P.cast,
    // A card's deck is its key here and its `beat` field; special holds check, out and skeleton cards.
    decks: {
      assignment: P.deckAssignment, air: P.deckAir, ground: P.deckGround,
      return: P.deckReturn, home: P.deckHome, special: P.deckSpecial
    },
    lines: P.lines,
    endings: P.endings
  });

  if (node) module.exports = CONTENT;
  else globalThis.PL2.CONTENT = CONTENT;
})();
