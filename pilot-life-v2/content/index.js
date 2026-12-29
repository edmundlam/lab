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

  // Airline contract. One airline = three files in airlines/<id>-*.js; this list is the one registry (lint reads it, and checks index.html has a script tag per file).
  //   <id>-base.js  { base, cast }: `base` is one setup.bases entry (id, name, sister, region, every rules.js BASE_SLOTS text, blurb; `hidden: true` ships it without offering it; optional `names: { <shared cast id>: "<name>" }` renames that shared person at this airline, and cards say {role.name} rather than the name), `cast` is people only at this airline (roles and fields as in cast.js).
  //   <id>-work.js  { assignment, air, ground, return }: arrays of cards, `beat` equal to the deck key.
  //   <id>-life.js  { home, special }: arrays of cards, `beat` "home" or the special card's own beat.
  // The files never name their airline: assembly adds when.base: [id] to every card and bases: [id] to every cast entry (lint rejects a file that sets either).
  // Listed order is the order bases are offered and cards are appended. Worked example: frousse-*.js.
  const AIRLINE_IDS = ["frousse", "lufthastig", "errways"];
  const PARTS = Object.fromEntries(AIRLINE_IDS.map((id) => [id, node
    ? { base: require(`./airlines/${id}-base.js`), work: require(`./airlines/${id}-work.js`), life: require(`./airlines/${id}-life.js`) }
    : { base: P[id + "Base"], work: P[id + "Work"], life: P[id + "Life"] }]));
  const gated = (id, c) => ({ ...c, when: { base: [id], ...c.when } });
  const added = (deck) => AIRLINE_IDS.flatMap((id) => (PARTS[id].work[deck] || PARTS[id].life[deck] || []).map((c) => gated(id, c)));

  const freeze = (o) => {
    if (o && typeof o === "object" && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); }
    return o;
  };

  const CONTENT = {
    v: 2,
    tuning: P.tuning,
    setup: { ...P.setup, bases: AIRLINE_IDS.map((id) => PARTS[id].base.base) },
    ladder: P.ladder,
    cast: [...P.cast, ...AIRLINE_IDS.flatMap((id) => PARTS[id].base.cast.map((m) => ({ ...m, bases: [id] })))],
    // A card's deck is its key here and its `beat` field; special holds check, out and skeleton cards.
    decks: {
      assignment: [...P.deckAssignment, ...added("assignment")], air: [...P.deckAir, ...added("air")], ground: [...P.deckGround, ...added("ground")],
      return: [...P.deckReturn, ...added("return")], home: [...P.deckHome, ...added("home")], special: [...P.deckSpecial, ...added("special")]
    },
    lines: P.lines,
    endings: P.endings
  };
  // The parts as written, for lint; not enumerable, so nothing that walks the content sees it.
  Object.defineProperty(CONTENT, "airlines", { value: PARTS });
  freeze(CONTENT);

  if (node) module.exports = CONTENT;
  else globalThis.PL2.CONTENT = CONTENT;
})();
