"use strict";
/* Multi-airline tests for Pilot Life v2: cast binding per base, the `base` condition, base lint, resolving a base from a link or save, and the sim's bands per base. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const { createEngine } = require("./engine.js");
const U = require("./rules.js");
const { lintContent } = require("./lint.js");
const { bandsFor } = require("./sim.js");
const { makeFixture, card, o } = require("./test-fixture.js");

const BASES = [
  { id: "frousse", name: "Air Frousse", sister: "Transavachi", blurb: "French." },
  { id: "nordic", name: "Nordair", sister: "Nordlet", blurb: "Nordic." },
];
const withBases = (over = {}) => makeFixture({
  setup: { ...makeFixture().setup, bases: BASES },
  cast: [
    { id: "cpt_fr", role: "captain", name: "Capt. Moreau", blurb: "Loud.", regard: 0, bases: ["frousse"] },
    { id: "cpt_nord", role: "captain", name: "Capt. Berg", blurb: "Dry.", regard: 0, bases: ["nordic"] },
    { id: "chief_roux", role: "chief", name: "Chief Roux", blurb: "Sceptical.", regard: 0 },
  ],
  ...over,
});

test("a new run binds only the cast of its base; a cast entry without bases fits every base", () => {
  const e = createEngine(withBases());
  for (let i = 0; i < 20; i++) {
    assert.equal(e.newGame("s" + i, { base: "nordic" }).cast.captain, "cpt_nord");
    assert.equal(e.newGame("s" + i, { base: "frousse" }).cast.captain, "cpt_fr");
    assert.equal(e.newGame("s" + i, { base: "nordic" }).cast.chief, "chief_roux");
  }
});

test("a run without a base plays at the content's default base", () => {
  const e = createEngine(withBases());
  assert.equal(e.newGame("s").base, "frousse");
  assert.equal(e.newGame("s").cast.captain, "cpt_fr");
});

test("an unknown base is an illegal run", () => {
  assert.throws(() => createEngine(withBases()).newGame("s", { base: "nope" }), /illegal: unknown base nope\. Legal: frousse, nordic/);
});

test("NEXT RUN keeps the airline", () => {
  const e = createEngine(withBases());
  const s = e.newGame("s", { base: "nordic" });
  s.phase = { kind: "end", cause: "retired" };
  assert.equal(e.act(s, { t: "next" }).state.base, "nordic");
});

test("a card or ending gated by `when.base` holds only at that base, and its lock text names it", () => {
  const at = (base) => ({ base });
  assert.equal(U.holds(at("nordic"), { base: ["nordic"] }), true);
  assert.equal(U.holds(at("frousse"), { base: ["nordic"] }), false);
  assert.equal(U.holds(at("frousse"), { base: ["nordic", "frousse"] }), true);
  assert.equal(U.lockedText({ base: ["nordic"] }, {}), "Needs a nordic airline");
  assert.equal(U.neverHolds(at("frousse"), { base: ["nordic"] }), true);
});

test("a base-gated card is drawn only at its base", () => {
  const c = withBases();
  c.decks.air = [...c.decks.air, card("air_nord", "air", { when: { base: ["nordic"] } })];
  const e = createEngine(c);
  const seen = (base) => { let hit = false; for (let i = 0; i < 40 && !hit; i++) { const s = e.replay("g" + i, { base }, ["bg plain", "home single", "bid short rest"]); hit = JSON.stringify(s.phase).includes("air_nord"); } return hit; };
  assert.equal(seen("frousse"), false);
  assert.equal(seen("nordic"), true);
});

test("lint passes a two-base fixture", () => assert.deepEqual(lintContent(withBases()), []));

test("lint fails a base that leaves a role unfilled at a level", () => {
  const c = withBases();
  c.cast = c.cast.filter((m) => m.id !== "cpt_nord");
  c.decks.air[0].cast = "captain";
  assert.ok(lintContent(c).some((p) => /no captain in the cast at level \w+ for base nordic/.test(p)), lintContent(c).join("\n"));
});

test("lint fails a cast entry that names an unknown base, and a `when.base` that does", () => {
  const c = withBases();
  c.cast[0].bases = ["frousse", "atlantis"];
  c.decks.air[1].when = { base: ["atlantis"] };
  const p = lintContent(c);
  assert.ok(p.some((x) => /cast cpt_fr: unknown base atlantis/.test(x)), p.join("\n"));
  assert.ok(p.some((x) => /unknown base atlantis/.test(x) && /card air_b/.test(x)), p.join("\n"));
});

test("lint fails a deck that is too thin at one base only", () => {
  const c = withBases();
  c.decks.air.forEach((x) => (x.when = { ...x.when, base: ["frousse"] }));
  assert.ok(lintContent(c).some((p) => /deck air: only 0 drawable cards .* at base nordic/.test(p)), lintContent(c).join("\n"));
});

test("resolveBase reads a link or save value: a known id, else the default", () => {
  const c = withBases();
  assert.equal(U.resolveBase(c, "nordic"), "nordic");
  assert.equal(U.resolveBase(c, "atlantis"), "frousse");
  assert.equal(U.resolveBase(c, undefined), "frousse");
  assert.equal(U.resolveBase(c, null), "frousse");
});

test("the setup screen offers an airline picker only when more than one base exists", () => {
  assert.equal(createEngine(makeFixture()).getView(createEngine(makeFixture()).newGame("s")).screen.base, undefined);
  const e = createEngine(withBases()), sc = e.getView(e.newGame("s", { base: "nordic" })).screen;
  assert.deepEqual(sc.base, { bases: [{ id: "frousse", name: "Air Frousse" }, { id: "nordic", name: "Nordair" }], current: "nordic" });
});

test("sim bands: a base's own overrides win over the mode's, then the global bands", () => {
  const T = { balance: { a: 1, b: 2, byMode: { full: { b: 3 } }, byBase: { nordic: { a: 9 }, nordicfull: {} } } };
  assert.deepEqual(bandsFor(T, "highlights", "frousse"), { a: 1, b: 2, byMode: T.balance.byMode, byBase: T.balance.byBase });
  assert.equal(bandsFor(T, "full", "frousse").b, 3);
  assert.equal(bandsFor(T, "full", "nordic").a, 9);
  assert.equal(bandsFor(T, "full", "nordic").b, 3);
});
