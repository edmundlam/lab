"use strict";
/* Multi-airline tests for Pilot Life v2: cast binding per base, the `base` condition, base lint, resolving a base from a link or save, and the sim's bands per base. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const { createEngine } = require("./engine.js");
const U = require("./rules.js");
const { lintContent } = require("./lint.js");
const { bandsFor, simulate, POLICIES } = require("./sim.js");
const { makeFixture, card, o } = require("./test-fixture.js");

const PLACES = Object.fromEntries(U.BASE_SLOTS.map((k) => [k, k]));
const BASES = [
  { id: "frousse", name: "Air Frousse", sister: "Transavachi", region: "EU", blurb: "French.", ...PLACES },
  { id: "nordic", name: "Nordair", sister: "Nordlet", region: "US", blurb: "Nordic.", ...PLACES },
];
const withBases = (over = {}) => makeFixture({
  setup: { ...makeFixture().setup, bases: structuredClone(BASES) },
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

test("the setup screen offers an airline picker only when more than one base exists", () => {
  assert.equal(createEngine(makeFixture()).getView(createEngine(makeFixture()).newGame("s")).screen.base, undefined);
  const e = createEngine(withBases()), sc = e.getView(e.newGame("s", { base: "nordic" })).screen;
  assert.deepEqual(sc.base, { bases: [{ id: "frousse", name: "Air Frousse" }, { id: "nordic", name: "Nordair" }], current: "nordic" });
});

test("a hidden base is not offered in the airline picker, but a run at it still plays", () => {
  const c = withBases();
  c.setup.bases[1].hidden = true;
  const e = createEngine(c);
  assert.equal(e.getView(e.newGame("s")).screen.base, undefined, "one visible base: no picker");
  c.setup.bases.push({ ...structuredClone(BASES[0]), id: "third", name: "Third" });
  const sc = createEngine(c), v = sc.getView(sc.newGame("s", { base: "nordic" })).screen;
  assert.deepEqual(v.base.bases.map((b) => b.id), ["frousse", "third"]);
  assert.equal(sc.newGame("s", { base: "nordic" }).base, "nordic");
  assert.equal(simulate(c, sc, POLICIES.random, { to: 2 }, "h", { base: "nordic" }).length, 2, "sim at a hidden base runs");
});

test("sim bands: a base's own overrides win over the mode's, then the global bands", () => {
  const T = { balance: { a: 1, b: 2, byMode: { full: { b: 3 } }, byBase: { nordic: { a: 9 }, nordicfull: {} } } };
  assert.deepEqual(bandsFor(T, "highlights", "frousse"), { a: 1, b: 2, byMode: T.balance.byMode, byBase: T.balance.byBase });
  assert.equal(bandsFor(T, "full", "frousse").b, 3);
  assert.equal(bandsFor(T, "full", "nordic").a, 9);
  assert.equal(bandsFor(T, "full", "nordic").b, 3);
});

test("a run carries its base's region, and `when.region` holds for every base in that region", () => {
  const e = createEngine(withBases());
  assert.equal(e.newGame("s").region, "EU");
  assert.equal(e.newGame("s", { base: "nordic" }).region, "US");
  assert.equal(U.holds({ region: "US" }, { region: ["US", "UK"] }), true);
  assert.equal(U.holds({ region: "EU" }, { region: ["US", "UK"] }), false);
  assert.equal(U.lockedText({ region: ["US"] }, {}), "Needs a US region");
  assert.equal(U.neverHolds({ region: "EU" }, { region: ["US"] }), true);
});

test("a region-gated card is drawn only in its region, and an ungated card at every base", () => {
  const c = withBases();
  c.decks.air = [...c.decks.air, card("air_us", "air", { when: { region: ["US"] } })];
  const e = createEngine(c);
  const seen = (base) => { for (let i = 0; i < 40; i++) if (JSON.stringify(e.replay("g" + i, { base }, ["bg plain", "home single", "bid short rest"]).phase).includes("air_us")) return true; return false; };
  assert.equal(seen("frousse"), false);
  assert.equal(seen("nordic"), true);
});

test("lint fails a `when.region` no base has, a base with no region, and a gate that leaves a base's deck thin", () => {
  const c = withBases();
  c.decks.air[1].when = { region: ["MARS"] };
  delete c.setup.bases[1].region;
  const p = lintContent(c);
  assert.ok(p.some((x) => /card air_b.*unknown region MARS/.test(x)), p.join("\n"));
  assert.ok(p.some((x) => /setup base nordic: needs region/.test(x)), p.join("\n"));
  const t = withBases();
  t.decks.air.forEach((x) => (x.when = { ...x.when, region: ["EU"] }));
  assert.ok(lintContent(t).some((x) => /deck air: only 0 drawable cards .* at base nordic/.test(x)));
});

test("lint fails a base that leaves a text slot unfilled, and a card text that names a slot no base defines", () => {
  const c = withBases();
  delete c.setup.bases[1].wineAlternate;
  assert.ok(lintContent(c).some((p) => /setup base nordic: needs wineAlternate/.test(p)));
  const d = withBases();
  d.decks.air[1].text = "Over {dom9}.";
  assert.ok(lintContent(d).some((p) => /unknown text slot \{dom9\}/.test(p)));
});

test("a per-base slot fills from the run's base", () => {
  const c = withBases();
  c.setup.bases[1].enRouteCity = "Bergen";
  const s = createEngine(c).newGame("s", { base: "nordic" });
  assert.equal(U.fillText(s, "Over {enRouteCity}.", c), "Over Bergen.");
});

test("lint checks a region-gated card's cast only at the bases in that region", () => {
  const c = withBases();
  c.cast = c.cast.filter((m) => m.id !== "cpt_fr");
  c.decks.air.push(card("air_us_cast", "air", { cast: "captain", when: { region: ["US"] } }));
  assert.deepEqual(lintContent(c).filter((p) => /air_us_cast/.test(p)), []);
});

test("all three airlines are offered to players", () => {
  const content = require("./content/index.js");
  assert.deepEqual(U.offeredBases(content).map((b) => b.id), ["frousse", "lufthastig", "errways"]);
  assert.deepEqual(content.setup.bases.map((b) => b.id), Object.keys(content.airlines));
});

test("a base's `names` rename a shared cast member in that base's runs only, in name and blurb", () => {
  const content = require("./content/index.js"), E = createEngine(content);
  const shown = (base) => {
    const s = E.newGame("n", { base });
    s.cast.fo = "fo_kev";
    const kev = U.castOf(s, content, "fo");
    return { name: kev.name, blurb: U.fillText(s, kev.blurb, content), partner: U.fillText(s, "HOME is {partner.name}.", content) };
  };
  assert.deepEqual([shown("frousse").name, shown("lufthastig").name], ["Kev", "Kai"]);
  assert.match(shown("lufthastig").blurb, /^Nobody has seen Kai's full name/);
  assert.match(shown("frousse").blurb, /^Nobody has seen Kev's full name/);
  assert.match(shown("lufthastig").partner, /Sabine/);
});

test("lint fails a card that hard-codes a shared name a base renames, and a rename of a non-shared entry", () => {
  const c = withBases();
  c.setup.bases[1].names = { chief_roux: "Chief Rau" };
  c.decks.air[1].text = "Chief Roux waves.";
  const problems = lintContent(c);
  assert.ok(problems.some((p) => /names Chief Roux, whom nordic calls Chief Rau; use \{chief\.name\}/.test(p)));
  c.decks.air[1].text = "Roux waves, and Rouxine does not.";
  assert.ok(lintContent(c).some((p) => /card .*names Chief Roux/.test(p)));
  c.decks.air[1].text = "Rouxine waves.";
  assert.ok(!lintContent(c).some((p) => /names Chief Roux/.test(p)));
  c.setup.bases[1].names = { chief_roux: "Dr Roux" };
  c.decks.air[1].text = "Dr Roux waves.";
  assert.ok(!lintContent(c).some((p) => /names Chief Roux/.test(p)), "a base that keeps the surname may write it");
  c.setup.bases[1].names = { cpt_nord: "Capt. Bjorn" };
  assert.ok(lintContent(c).some((p) => /names cpt_nord, which is not a cast entry shared by every airline/.test(p)));
});
