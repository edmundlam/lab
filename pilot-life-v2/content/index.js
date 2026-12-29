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

  // One airline = three files in airlines/: base (setup entry and cast), work (assignment, air, ground, return cards), life (home, special cards).
  // Listed order is the order bases are offered and cards are appended. A base of null means the airline is not offered.
  const AIRLINES = ["frousse", "lufthastig", "errways"].map((id) => {
    return node
      ? { base: require(`./airlines/${id}-base.js`), work: require(`./airlines/${id}-work.js`), life: require(`./airlines/${id}-life.js`) }
      : { base: P[id + "Base"], work: P[id + "Work"], life: P[id + "Life"] };
  });
  const added = (deck) => AIRLINES.flatMap((a) => a.work[deck] || a.life[deck] || []);

  const freeze = (o) => {
    if (o && typeof o === "object" && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); }
    return o;
  };

  const CONTENT = freeze({
    v: 2,
    tuning: P.tuning,
    setup: { ...P.setup, bases: [...P.setup.bases, ...AIRLINES.map((a) => a.base.base).filter(Boolean)] },
    ladder: P.ladder,
    cast: [...P.cast, ...AIRLINES.flatMap((a) => a.base.cast)],
    // A card's deck is its key here and its `beat` field; special holds check, out and skeleton cards.
    decks: {
      assignment: [...P.deckAssignment, ...added("assignment")], air: [...P.deckAir, ...added("air")], ground: [...P.deckGround, ...added("ground")],
      return: [...P.deckReturn, ...added("return")], home: [...P.deckHome, ...added("home")], special: [...P.deckSpecial, ...added("special")]
    },
    lines: P.lines,
    endings: P.endings
  });

  if (node) module.exports = CONTENT;
  else globalThis.PL2.CONTENT = CONTENT;
})();
