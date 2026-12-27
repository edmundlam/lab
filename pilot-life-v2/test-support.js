"use strict";
/* Shared helpers for the Pilot Life v2 behaviour tests (test.js, test-engine.js, test-lint.js): a fixture engine, replay shortcuts and calm decks. */
const { createEngine } = require("./engine.js");
const { makeFixture, card, o } = require("./test-fixture.js");

const SETUP = ["bg plain", "home single"];
const engineOf = (over, opts) => { const content = makeFixture(over); return { content, e: createEngine(content, opts) }; };
const start = (e, moves = SETUP, seed = "t") => e.replay(seed, {}, moves);
const kind = (e, s) => e.getView(s).screen.kind;
const first = (e, s) => e.legalActions(s)[0];
function drive(e, s, { pick = (v) => v.actions[0], stop = () => false, max = 400 } = {}) {
  for (let n = 0; n < max && s.phase.kind !== "end" && !stop(s); n++) s = e.act(s, pick(e.getView(s), s)).state;
  return s;
}
const toTrip = (e, moves = SETUP, bid = "bid short rest") => e.replay("t", {}, [...moves, bid]);
const calm = (n = 3) => Object.fromEntries(["assignment", "air", "ground", "return"].map((b) => [b, Array.from({ length: n }, (_, i) => card(`${b}_${i}`, b, { options: [o("A", { morale: +1 }, "a"), o("B", { morale: +1 }, "b")] }))]));
const calmDecks = (over = {}) => ({ ...makeFixture().decks, ...calm(), ...over });
const FIX_MODES = makeFixture().tuning.modes;
const cardCount = (lo, hi = lo) => ({ modes: { ...FIX_MODES, highlights: { ...FIX_MODES.highlights, cardsPerTrip: [lo, hi] } } });
const every5 = cardCount(5);
const deepFreeze = (x) => { if (x && typeof x === "object") { Object.values(x).forEach(deepFreeze); Object.freeze(x); } return x; };
const beatsOfTrip = (e, s) => {
  const seen = [];
  let t = s.trip;
  while (s.phase.kind === "trip" && s.trip === t) { seen.push(e.getView(s).screen.beat); s = e.act(s, first(e, s)).state; }
  return seen;
};
const homeNeutral = (id, burner) => card(id, "home", { burner, options: [o("A", { morale: +1 }, "a"), o("B", { morale: +1 }, "b")] });

module.exports = { SETUP, engineOf, start, kind, first, drive, toTrip, calm, calmDecks, cardCount, every5, deepFreeze, beatsOfTrip, homeNeutral };
