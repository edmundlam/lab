"use strict";
/* Behaviour tests for Pilot Life v2. Mechanics run on test-fixture.js through createEngine; the real content only gets lint and a smoke run.
   Run: node --test pilot-life-v2/test.js pilot-life-v2/test-balance.js (the slow n=300 balance gates are in test-balance.js) */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { createEngine } = require("./engine.js");
const { lintContent } = require("./lint.js");
const { parseMove, formatMove } = require("./moves.js");
const U = require("./rules.js");
const R = require("./rng.js");
const V = require("./view.js");
const { makeFixture, card, o, noDrain } = require("./test-fixture.js");

const SETUP = ["bg plain", "home single"];
const engineOf = (over) => { const content = makeFixture(over); return { content, e: createEngine(content) }; };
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

test("parseMove(formatMove(a)) is the identity and bad moves throw illegal", () => {
  for (const a of [{ t: "background", id: "x" }, { t: "home", id: "y" }, { t: "choose", i: 2 }, { t: "bid", route: "long", priority: "home" }, { t: "next" }]) assert.deepEqual(parseMove(formatMove(a)), a);
  assert.equal(formatMove({ t: "choose", i: 1 }), "c 2");
  assert.throws(() => parseMove("c 0"), /^Error: illegal/);
  assert.throws(() => parseMove("dance"), /^Error: illegal/);
});

test("rng is deterministic per seed and stays in [0,1)", () => {
  const a = { rng: R.seedOf("x", 2) }, b = { rng: R.seedOf("x", 2) };
  for (let i = 0; i < 50; i++) { const v = R.next(a); assert.equal(v, R.next(b)); assert.ok(v >= 0 && v < 1); }
  assert.notEqual(R.seedOf("x", 2), R.seedOf("y", 2));
  assert.equal(R.weighted({ rng: 1 }, [1, 2], () => 0), undefined);
});

test("applyFx clamps to 0..100 and MORALE to its cap, and drops deltas to a burner that is out", () => {
  const { e } = engineOf();
  const s = JSON.parse(JSON.stringify(start(e)));
  s.moraleCap = 80; s.out.home = true; s.meters.home = 0;
  U.applyFx(s, { morale: +99, rest: -999, home: +20, friends: +99 });
  assert.deepEqual([s.meters.morale, s.meters.rest, s.meters.home, s.meters.friends], [80, 0, 0, 100]);
});

test("applyFx plants a card once: a second plant of a card still pending changes nothing", () => {
  const s = { meters: { rest: 0, home: 0, friends: 0, file: 0, morale: 0, career: 0 }, out: {}, cast: {}, regard: {}, flags: {}, planted: [], seniority: 0, skill: 0, moraleCap: 100, trip: 1, seed: "p", rng: 1 };
  U.applyFx(s, { plant: { card: "cb", in: [2, 2] } });
  U.applyFx(s, { plant: { card: "cb", in: [5, 5] } });
  U.applyFx(s, { plant: { card: "other", in: [2, 2] } });
  assert.deepEqual(s.planted, [{ card: "cb", dueTrip: 3 }, { card: "other", dueTrip: 3 }]);
});

test("applyFx scales positive skill by ctx.skillMult only", () => {
  const s = { meters: { rest: 0, home: 0, friends: 0, file: 0, morale: 0, career: 0 }, out: {}, cast: {}, regard: {}, flags: {}, planted: [], seniority: 0, skill: 1, moraleCap: 100 };
  U.applyFx(s, { skill: 2 }, { skillMult: 2 });
  U.applyFx(s, { skill: -1 }, { skillMult: 2 });
  assert.equal(s.skill, 4);
});

test("previewOf buckets by size and ignores direction; lockedText names what is needed", () => {
  const t = { dots: [3, 7] };
  assert.deepEqual(U.previewOf({ rest: -2, home: +5, morale: -20, skill: 3, seniority: 4 }, t), { rest: 1, home: 2, morale: 3 });
  assert.match(U.lockedText({ friends: [40, 100], perk: ["rest"] }, makeFixture().tuning), /FRIENDS 40\+.*REST perk/);
});

test("setup: background and home setup overlay the start meters, drain and perks", () => {
  const { e } = engineOf();
  const s = start(e, ["bg cadet", "home kids"]);
  assert.equal(s.meters.rest, 80);
  assert.equal(s.meters.home, 70);
  assert.equal(s.drain.home, 3);
  assert.equal(s.perks.friends.threshold, 40);
  assert.equal(s.perks.home.threshold, 70);
  assert.equal(s.flags.kids, true);
  assert.equal(kind(e, s), "bid");
});

test("bid: Reserve is always granted; a failed roll lands on Reserve; the priority drains at half", () => {
  const sure = engineOf({ tuning: { bid: { base: 1, min: 1, max: 1 }, drain: { rest: 4, home: 4, friends: 4, file: 4, morale: 0, priorityMult: 0.5 } } });
  assert.deepEqual(toTrip(sure.e, SETUP, "bid short rest").roster, { route: "short", priority: "rest", granted: true });
  const never = engineOf({ tuning: { bid: { base: 0, min: 0, max: 0 } } });
  assert.deepEqual(toTrip(never.e, SETUP, "bid short rest").roster, { route: "reserve", priority: "rest", granted: false });
  assert.deepEqual(toTrip(never.e, SETUP, "bid reserve rest").roster, { route: "reserve", priority: "rest", granted: true });
  const { e } = engineOf({ tuning: { bid: { base: 1, min: 1, max: 1 }, drain: { rest: 4, home: 4, friends: 4, file: 4, morale: 0, priorityMult: 0.5 }, ...every5 }, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  const s = drive(e, toTrip(e), { stop: (x) => x.trip === 1 });
  assert.equal(s.meters.rest, 70 - 2);
  assert.equal(s.meters.file, 60 - 4);
});
const homeNeutral = (id, burner) => card(id, "home", { burner, options: [o("A", { morale: +1 }, "a"), o("B", { morale: +1 }, "b")] });

test("bid priorities carry name and blurb from content; the end view has no best", () => {
  const { e } = engineOf({ ladder: { ...makeFixture().ladder, priorities: makeFixture().ladder.priorities.map((p) => ({ ...p, blurb: "b-" + p.id })) } });
  assert.deepEqual(e.getView(start(e)).screen.priorities[0], { id: "rest", name: "REST", blurb: "b-rest" });
  const short = engineOf({ tuning: { retireAge: 26 } }).e;
  const end = drive(short, short.replay("t", {}, [...SETUP, "bid short rest"]));
  assert.ok(!("best" in short.getView(end).screen));
});

test("bid screen: hidden routes are absent, odds are labelled, an out burner cannot be the priority, bid recurs every bidEvery trips", () => {
  const { e } = engineOf({ tuning: { bidEvery: 2 }, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  let s = start(e);
  const v = e.getView(s);
  assert.deepEqual(v.screen.routes.map((r) => r.id), ["short", "reserve"]);
  assert.equal(v.screen.routes.find((r) => r.id === "reserve").odds.label, "LIKELY");
  s = drive(e, toTrip(e), { stop: (x) => x.phase.kind === "bid" });
  assert.equal(s.trip, 2);
  assert.ok(e.legalActions(s).some((a) => a.priority === "home"));
  const { e: drained } = engineOf({ tuning: { bidEvery: 2, start: { home: 3 }, drain: { ...noDrain, home: 5 } }, decks: calmDecks({ home: [homeNeutral("h1", "friends"), homeNeutral("h2", "friends"), homeNeutral("h3", "friends")] }) });
  const out = drive(drained, toTrip(drained), { stop: (x) => x.phase.kind === "bid" });
  assert.equal(out.out.home, true);
  assert.ok(!drained.legalActions(out).some((a) => a.priority === "home"));
});

test("a trip walks five beats in order, with two or three cards by default", () => {
  const { e } = engineOf({ decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  for (const seed of ["a", "b", "c", "d", "e"]) {
    const s = e.replay(seed, {}, [...SETUP, "bid short rest"]);
    const beats = beatsOfTrip(e, s);
    assert.ok(beats.length >= 2 && beats.length <= 3, `${beats}`);
    const order = ["assignment", "air", "ground", "return", "home"];
    assert.deepEqual(beats, [...beats].sort((x, y) => order.indexOf(x) - order.indexOf(y)));
  }
  const all = engineOf({ tuning: every5, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  assert.deepEqual(beatsOfTrip(all.e, toTrip(all.e)), ["assignment", "air", "ground", "return", "home"]);
});

test("beats that are not cards print a line into the log, and the bid result opens the trip", () => {
  const { e } = engineOf({ tuning: { ...cardCount(2) } });
  const s = toTrip(e);
  const v = e.getView(s);
  assert.match(v.beats.join(" "), /Awarded: Short haul, feeding REST/);
  assert.deepEqual(v.outcome, []);
  const after = e.getView(e.act(toTrip(e), first(e, toTrip(e))).state);
  assert.equal(after.outcome.length >= 1, true);
  assert.ok(!after.beats.some((l) => /Awarded/.test(l)));
});

test("conditional options: locked keeps its index and shows `why`, generated text otherwise, and cannot be chosen", () => {
  const { e } = engineOf({ tuning: { ...every5, start: { rest: 40 } }, decks: calmDecks({ assignment: [makeFixture().decks.assignment[1]] }) });
  const s = toTrip(e);
  const sc = e.getView(s).screen;
  assert.equal(sc.options.length, 3);
  assert.equal(sc.options[1].locked, "Too tired for this.");
  assert.equal(sc.options[2].locked, undefined);
  assert.ok(!e.legalActions(s).some((a) => a.i === 1));
  assert.throws(() => e.act(s, { t: "choose", i: 1 }), /^Error: illegal/);
  const poor = engineOf({ tuning: { ...every5, start: { friends: 30 } }, decks: calmDecks({ assignment: [makeFixture().decks.assignment[1]] }) });
  assert.match(poor.e.getView(toTrip(poor.e)).screen.options[2].locked, /FRIENDS 40\+/);
});

test("an option that reads an out burner is hidden, not locked: it has no index", () => {
  const { e } = engineOf({ tuning: { ...every5, start: { friends: 0 } }, decks: calmDecks({ assignment: [makeFixture().decks.assignment[1]] }) });
  const s = toTrip(e);
  assert.equal(s.out.friends, false);
  const after = e.act(s, first(e, s)).state;
  assert.equal(after.out.friends, true);
  const again = drive(e, after, { stop: (x) => x.trip > after.trip });
  const sc = e.getView(again).screen;
  const labels = sc.options.map((x) => x.label);
  assert.ok(!labels.includes("Call a friend"));
  assert.deepEqual(sc.options.map((x) => x.i), labels.map((_, i) => i));
});

test("the FRIENDS perk unlocks a covering option; below the threshold it is locked", () => {
  const jump = makeFixture().decks.air[0];
  const opts = (friends) => { const { e } = engineOf({ tuning: { ...every5, start: { friends } }, decks: calmDecks({ air: [jump] }) }); let s = toTrip(e); s = drive(e, s, { stop: (x) => e.getView(x).screen.beat === "air" }); return e.getView(s).screen.options; };
  assert.equal(opts(60)[2].locked, undefined);
  assert.ok(opts(20)[2].locked);
});

test("every option carries preview dots computed from its fx, with no dots for an out burner", () => {
  const { e } = engineOf({ tuning: every5, decks: calmDecks({ assignment: [card("a1", "assignment", { options: [o("X", { rest: -9, home: -2, friends: +5 }, "x"), o("Y", { morale: +1 }, "y")] })] }) });
  const s = toTrip(e);
  assert.deepEqual(e.getView(s).screen.options[0].dots, { rest: 3, home: 1, friends: 2 });
  const out = JSON.parse(JSON.stringify(s)); out.out.home = true;
  assert.deepEqual(e.getView(out).screen.options[0].dots, { rest: 3, friends: 2 });
});

test("cast: roles bind per level, fill text slots, set met_ flags and move regard", () => {
  const { e } = engineOf({ tuning: every5, decks: calmDecks({ air: [makeFixture().decks.air[0]] }) });
  let s = toTrip(e);
  assert.equal(s.cast.captain, "cpt_moreau");
  s = drive(e, s, { stop: (x) => e.getView(x).screen.beat === "air" });
  assert.match(e.getView(s).screen.text, /Capt\. Moreau has a friend/);
  assert.deepEqual(e.getView(s).screen.cast, { name: "Capt. Moreau", role: "captain", blurb: "Loud." });
  s = e.act(s, { t: "choose", i: 1 }).state;
  assert.equal(s.flags.met_cpt_moreau, true);
  assert.equal(s.regard.cpt_moreau, -1);
});

test("an empty or cooling-down deck falls back to a line, never an empty trip with no end", () => {
  const { e } = engineOf({ tuning: every5, decks: calmDecks({ assignment: [card("only", "assignment", { cooldown: 99, options: [o("A", { morale: +1 }, "a"), o("B", { morale: +1 }, "b")] })], air: [], ground: [] }) });
  let s = toTrip(e);
  const cards = [];
  while (s.phase.kind !== "end" && s.trip < 3) { const sc = e.getView(s).screen; if (sc.kind === "card") cards.push(sc.title); s = e.act(s, first(e, s)).state; }
  assert.ok(cards.includes("ONLY"));
  assert.ok(!cards.includes("AIR_0"));
  assert.ok(s.trip >= 3 || s.phase.kind === "bid");
});

test("routes bias draws toward cards that name the granted route", () => {
  const plain = card("plain", "assignment", { cooldown: 0, options: [o("A", { morale: +1 }, "a"), o("B", { morale: +1 }, "b")] });
  const fav = card("fav", "assignment", { cooldown: 0, routes: ["short"], options: [o("A", { morale: +1 }, "a"), o("B", { morale: +1 }, "b")] });
  const { e } = engineOf({ tuning: { ...every5, bid: { base: 1, min: 1, max: 1, routeBias: 50 } }, decks: calmDecks({ assignment: [plain, fav] }) });
  let favs = 0;
  for (let i = 0; i < 40; i++) { const s = e.replay("seed" + i, {}, [...SETUP, "bid short rest"]); if (e.getView(s).screen.title === "FAV") favs++; }
  assert.ok(favs > 30, `favoured ${favs}/40`);
});

test("a let-go report plants a skeleton that replaces a card inside its window", () => {
  const ret = makeFixture().decks.return[0];
  const { e } = engineOf({ tuning: { ...every5, drain: noDrain }, decks: calmDecks({ return: [ret] }) });
  let s = toTrip(e);
  s = drive(e, s, { stop: (x) => e.getView(x).screen.beat === "return" });
  s = e.act(s, { t: "choose", i: 1 }).state;
  assert.equal(s.planted.length, 1);
  const due = s.planted[0].dueTrip;
  assert.ok(due >= s.trip + 1 && due <= s.trip + 2);
  s = drive(e, s, { stop: (x) => x.phase.kind === "trip" && e.getView(x).screen.title === "FLIGHT DATA MONITORING" });
  assert.equal(e.getView(s).screen.title, "FLIGHT DATA MONITORING");
  assert.equal(s.trip, due);
  assert.equal(s.planted.length, 0);
});

test("HOME at zero goes out: lasting MORALE hit and cap, an out card is played, tagged cards stop, the meter is inert", () => {
  const deck = { home: [homeNeutral("h_home", "home"), homeNeutral("h_home2", "home"), homeNeutral("h_fr", "friends"), homeNeutral("h_fr2", "friends")] };
  const { e } = engineOf({ tuning: { ...every5, start: { home: 4 }, drain: { rest: 0, home: 5, friends: 0, file: 0, morale: 0, priorityMult: 1 } }, decks: calmDecks(deck) });
  let s = drive(e, toTrip(e), { stop: (x) => x.out.home });
  assert.equal(s.out.home, true);
  assert.equal(s.moraleCap, 90);
  assert.ok(s.meters.morale <= 90);
  const m = e.getView(s).header.meters.find((x) => x.id === "home");
  assert.equal(m.out, true);
  const titles = [];
  while (s.phase.kind !== "end" && s.trip < 6) { const sc = e.getView(s).screen; if (sc.kind === "card") titles.push(sc.title); s = e.act(s, first(e, s)).state; }
  assert.ok(titles.includes("THE QUIET FLAT"), titles.join());
  assert.ok(!titles.includes("H_HOME") && !titles.includes("H_HOME2"));
  assert.equal(s.meters.home, 0);
});

test("a planted skeleton tagged with a burner that is out when it falls due is discarded, never played", () => {
  const skel = card("skel_h", "skeleton", { burner: "home", title: "HOME SKELETON" });
  const ret = card("ret_plant", "return", { options: [o("Let go", { home: -100, rest: -1, plant: { card: "skel_h", in: [1, 1] } }, "Gone."), o("Hold", { home: -100, rest: -2, plant: { card: "skel_h", in: [1, 1] } }, "Held.")] });
  const base = makeFixture();
  const { e } = engineOf({ tuning: { ...every5, drain: noDrain }, decks: calmDecks({ return: [ret], special: [...base.decks.special, skel] }) });
  let s = toTrip(e);
  const titles = [];
  while (s.phase.kind !== "end" && s.trip < 4) { const sc = e.getView(s).screen; if (sc.kind === "card") titles.push(sc.title); s = e.act(s, first(e, s)).state; }
  assert.ok(titles.includes("THE QUIET FLAT"), titles.join());
  assert.ok(!titles.includes("HOME SKELETON"), titles.join());
});

test("a burner going out mid-trip puts its card into the next card slot of that trip", () => {
  const killer = card("killer", "assignment", { options: [o("A", { home: -9, morale: +1 }, "a"), o("B", { home: -9, morale: +1 }, "b")] });
  const { e } = engineOf({ tuning: { ...every5, start: { home: 5 } }, decks: calmDecks({ assignment: [killer] }) });
  const s = e.act(toTrip(e), { t: "choose", i: 0 }).state;
  assert.equal(s.out.home, true);
  assert.equal(e.getView(s).screen.title, "THE QUIET FLAT");
  assert.equal(e.getView(s).screen.beat, "air");
});

test("two burners out in one drain play two out cards", () => {
  const { e } = engineOf({ tuning: { ...every5, start: { home: 2, friends: 2 }, drain: { rest: 0, home: 5, friends: 5, file: 0, morale: 0, priorityMult: 1 } }, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  let s = drive(e, toTrip(e), { stop: (x) => x.out.home && x.out.friends });
  assert.equal(s.moraleCap, 80);
  const titles = [];
  const t0 = s.trip;
  while (s.phase.kind === "trip" && s.trip === t0) { titles.push(e.getView(s).screen.title); s = e.act(s, first(e, s)).state; }
  assert.ok(titles.includes("THE QUIET FLAT") && titles.includes("THE PHONE STOPS"), titles.join());
});

test("REST, FILE or MORALE at zero ends the run with grounded, released or burnout", () => {
  for (const [meter, cause, id] of [["rest", "grounded", "grounded_wrong_thursday"], ["file", "released", "released"], ["morale", "burnout", "burnout"]]) {
    const killer = card("killer", "assignment", { options: [o("A", { [meter]: -99, home: +1 }, "a"), o("B", { [meter]: -99, home: +1 }, "b")] });
    const { e } = engineOf({ tuning: every5, decks: calmDecks({ assignment: [killer] }) });
    const s = e.act(toTrip(e), { t: "choose", i: 0 }).state;
    const v = e.getView(s);
    assert.equal(v.screen.kind, "end");
    assert.equal(v.screen.cause, cause);
    assert.equal(v.screen.ending.id, id);
    assert.deepEqual(e.legalActions(s), [{ t: "next" }]);
  }
});

test("the drain can end a run the same way a card does", () => {
  const { e } = engineOf({ tuning: { start: { file: 3 }, drain: { rest: 0, home: 0, friends: 0, file: 5, morale: 0, priorityMult: 1 } }, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  const s = drive(e, toTrip(e));
  assert.equal(e.getView(s).screen.cause, "released");
  assert.equal(s.trip, 1);
});

test("retirement comes at retireAge and the highest-priority matching ending wins", () => {
  const calmT = { retireAge: 28, seniorityPerTrip: 0, careerPerTrip: 0, drain: noDrain };
  const decks = calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] });
  const run = (tuning, bg) => { const { e } = engineOf({ tuning: { ...calmT, ...tuning }, decks, setup: { ...makeFixture().setup, backgrounds: [bg] } }); const s = drive(e, e.replay("t", {}, [`bg ${bg.id}`, "home single", "bid short rest"])); return { s, v: e.getView(s) }; };
  const vet = run({ start: { home: 100, friends: 10 } }, { id: "vet", name: "Vet", blurb: "", seniority: 95 });
  assert.equal(vet.s.trip, 3);
  assert.equal(vet.v.screen.cause, "retired");
  assert.equal(vet.v.screen.ending.id, "tycoon");
  assert.equal(vet.v.screen.years, 3);
  assert.equal(run({ start: { home: 100, friends: 10 } }, { id: "jr", name: "Jr", blurb: "", seniority: 5 }).v.screen.ending.id, "homebody");
  assert.equal(run({ start: { home: 10, friends: 100 } }, { id: "jr", name: "Jr", blurb: "", seniority: 5 }).v.screen.ending.id, "plain");
});

test("the HOME perk refills MORALE each trip, the REST perk doubles skill gains, the FILE perk lifts bid odds", () => {
  const dr = noDrain;
  const decks = calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] });
  const morale = (home) => { const { e } = engineOf({ tuning: { drain: dr, start: { home } }, decks }); return drive(e, toTrip(e), { stop: (x) => x.trip === 1 }).meters.morale; };
  assert.equal(morale(90) - morale(10), 5);
  const skill = (rest) => { const { e } = engineOf({ tuning: { ...every5, drain: dr, start: { rest } }, decks: calmDecks({ return: [card("sk", "return", { options: [o("A", { skill: +1, morale: +1 }, "a"), o("B", { skill: +1, morale: +1 }, "b")] })], home: decks.home }) }); const s = drive(e, e.replay("t", {}, [...SETUP, "bid short rest"]), { stop: (x) => e.getView(x).screen.beat === "return" }); return e.act(s, first(e, s)).state.skill; };
  assert.equal(skill(90) - skill(40), 1);
  const odds = (file) => { const { e } = engineOf({ tuning: { bid: { base: 0.4, perFile: 0, perSeniority: 0 }, start: { file }, perks: { file: { threshold: 80, bidBonus: 0.3 } } } }); return e.getView(start(e)).screen.routes[0].odds.label; };
  assert.equal(odds(90), "LIKELY");
  assert.equal(odds(50), "EVEN");
});

const ladderTuning = (extra = {}) => ({ careerPerTrip: 100, seniorityPerTrip: 0, retireAge: 99, drain: noDrain, ...extra });
const ladderContent = (extra) => ({ tuning: ladderTuning(extra), decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
const stopAt = (k) => ({ stop: (x) => x.phase.kind === k });
const pickMove = (e, id) => { const labels = { to_short: "Move to the main airline", to_long: "Go long haul", to_captain: "Take the upgrade check", stay: "Stay put" }; return (v) => v.actions.find((a) => v.screen.options[a.i].label === labels[id]) || v.actions[0]; };

test("a full CAREER bar opens a crossroads whose move changes the level, resets CAREER and rebinds the cast", () => {
  const { e } = engineOf(ladderContent());
  let s = drive(e, toTrip(e), stopAt("crossroads"));
  const v = e.getView(s);
  assert.deepEqual(v.screen.options.map((x) => x.label), ["Move to the main airline", "Stay put"]);
  assert.ok(v.screen.options.every((x) => !x.check && x.odds === undefined));
  assert.equal(v.screen.checkOdds, undefined);
  s = e.act(s, v.actions.find((a) => v.screen.options[a.i].label === "Move to the main airline")).state;
  assert.equal(s.level, "short");
  assert.equal(s.meters.career, 0);
  assert.equal(s.seniority, 10 - 4);
  assert.equal(e.getView(s).header.level, "Short-haul FO");
  s = drive(e, s, stopAt("crossroads"));
  const labels = e.getView(s).screen.options.map((x) => x.label);
  assert.deepEqual(labels, ["Go long haul", "Take the upgrade check", "Stay put"]);
  const opts = e.getView(s).screen.options;
  assert.deepEqual(opts.filter((x) => x.check).map((x) => x.label), ["Take the upgrade check"]);
  assert.match(opts.find((x) => x.check).odds.label, /LIKELY|EVEN|LONG SHOT/);
  assert.ok(opts.filter((x) => !x.check).every((x) => x.odds === undefined));
  assert.equal(e.getView(s).screen.checkOdds, undefined);
});

function atFork(e) {
  let s = drive(e, toTrip(e), { ...stopAt("crossroads") });
  s = e.act(s, pickMove(e, "to_short")(e.getView(s))).state;
  return drive(e, s, stopAt("crossroads"));
}

test("the upgrade check is a three-card trip; a pass makes the pilot captain and rebinds the cast", () => {
  const { e } = engineOf(ladderContent({ check: { base: 1, pivot: 0, perPoint: 0, min: 1, max: 1, careerAfterFail: 50 } }));
  let s = atFork(e);
  s = e.act(s, pickMove(e, "to_captain")(e.getView(s))).state;
  const steps = [];
  while (s.phase.kind === "check") { const sc = e.getView(s).screen; steps.push(`${sc.kind}${sc.step}`); s = e.act(s, first(e, s)).state; }
  assert.deepEqual(steps, ["check1", "check2", "check3"]);
  assert.equal(s.level, "captain");
  assert.equal(s.checkFails, 0);
  assert.equal(s.cast.captain, "cpt_vidal");
  assert.equal(s.trip, 3);
  const rest = drive(e, s, { stop: (x) => x.trip >= 6 });
  assert.notEqual(rest.phase.kind, "crossroads");
  assert.equal(rest.meters.career, 100);
});

test("a failed check keeps the level, counts the failure and sets CAREER to careerAfterFail", () => {
  const { e } = engineOf(ladderContent({ careerPerTrip: 60, careerFromSeniority: 0, check: { base: 0, pivot: 0, perPoint: 0, min: 0, max: 0, careerAfterFail: 10 } }));
  let s = atFork(e);
  s = e.act(s, pickMove(e, "to_captain")(e.getView(s))).state;
  s = drive(e, s, { stop: (x) => x.phase.kind !== "check" });
  assert.equal(s.level, "short");
  assert.equal(s.checkFails, 1);
  assert.equal(s.meters.career, 10 + 60);
});

test("check options move the pass score: honest answers pass, wild ones fail, with odds from skill", () => {
  const t = { check: { base: 0, pivot: 0, perPoint: 0.5, min: 0, max: 1, careerAfterFail: 0 } };
  const run = (label) => {
    const { e } = engineOf(ladderContent(t));
    let s = atFork(e);
    s = e.act(s, pickMove(e, "to_captain")(e.getView(s))).state;
    s = drive(e, s, { stop: (x) => x.phase.kind !== "check", pick: (v) => v.actions.find((a) => v.screen.options[a.i].label === label) });
    return s.level;
  };
  assert.equal(run("By the book"), "captain");
  assert.equal(run("Improvise"), "short");
});

test("replay is deterministic and act leaves its input untouched", () => {
  const { e } = engineOf();
  const moves = [...SETUP, "bid short rest", "c 1", "c 1", "c 1"];
  assert.deepEqual(e.replay("seed", { absurdity: 2 }, moves), e.replay("seed", { absurdity: 2 }, moves));
  assert.notDeepEqual(e.replay("seed", {}, moves), e.replay("other", {}, moves));
  const s = deepFreeze(e.replay("seed", {}, moves));
  const before = JSON.stringify(s);
  e.act(s, first(e, s));
  assert.equal(JSON.stringify(s), before);
});

test("random play over many seeds: state survives a JSON round trip after every act, moves round-trip, and runs end", () => {
  const { e } = engineOf();
  const ends = new Set();
  for (let seed = 0; seed < 60; seed++) {
    const rnd = R.makeRng ? R.makeRng(seed) : (() => { const st = { rng: R.seedOf("r" + seed, 0) }; return () => R.next(st); })();
    let s = e.newGame("seed" + seed, { absurdity: 1 + (seed % 3) });
    for (let n = 0; n < 300 && s.phase.kind !== "end"; n++) {
      const legal = e.legalActions(s);
      assert.ok(legal.length > 0, "a screen with no legal action");
      for (const a of legal) assert.deepEqual(parseMove(formatMove(a)), a);
      const a = legal[Math.floor(rnd() * legal.length)];
      const nxt = e.act(s, a).state;
      assert.deepEqual(JSON.parse(JSON.stringify(nxt)), nxt);
      e.getView(nxt);
      s = nxt;
    }
    assert.equal(s.phase.kind, "end", `seed ${seed} did not end`);
    ends.add(e.getView(s).screen.cause);
  }
  assert.ok(ends.size >= 1);
});

test("an end screen offers only `next`, which starts a fresh setup", () => {
  const { e } = engineOf({ tuning: { retireAge: 26 } });
  const s = drive(e, e.replay("t", {}, [...SETUP, "bid short rest"]));
  assert.equal(kind(e, s), "end");
  const n = e.act(s, { t: "next" }).state;
  assert.equal(kind(e, n), "setup");
  assert.equal(n.years, 0);
});

test("an illegal action throws `illegal:` and lists the legal moves", () => {
  const { e } = engineOf();
  assert.throws(() => e.act(e.newGame("x"), { t: "choose", i: 0 }), /^Error: illegal: .*bg pilot_kid/);
});

test("the fixture lints clean", () => assert.deepEqual(lintContent(makeFixture()), []));

test("lintContent catches each class of content mistake", () => {
  const bad = (mutate, re) => {
    const c = makeFixture();
    mutate(c);
    const p = lintContent(c);
    assert.ok(p.some((x) => re.test(x)), `expected ${re} in ${JSON.stringify(p)}`);
  };
  bad((c) => (c.decks.air[1].options[0].dots = 1), /banned key "dots"/);
  bad((c) => (c.decks.air[1].options[0].fx = { rest: -2 }), /at least two header meters/);
  bad((c) => (c.decks.air[1].options[0].fx = { rest: +2, morale: +2 }), /at least one header meter down/);
  bad((c) => (c.decks.air[1].options[0].fx = { friends: -2, morale: +2 }), /free option when friends is out/);
  bad((c) => (c.decks.air[1].options[0].fx.nope = 1), /unknown effect key "nope"/);
  bad((c) => (c.decks.air[1].when = { nope: 1 }), /unknown condition key "nope"/);
  bad((c) => (c.decks.air[1].when = { rest: [9, 1] }), /bad range/);
  bad((c) => (c.decks.return[0].options[1].fx.plant.card = "ghost"), /plant\.card ghost/);
  bad((c) => (c.ladder.moves[0].to = "nowhere"), /unknown to nowhere/);
  bad((c) => (c.decks.air[0].cast = "pilot"), /unknown cast role/);
  bad((c) => c.cast.splice(0, 2), /no captain in the cast/);
  bad((c) => c.decks.air[1].options.push(o("C", { rest: -1, morale: +1 }, "c"), o("D", { rest: -1, morale: +1 }, "d")), /2 or 3 options/);
  bad((c) => c.decks.air[1].options.forEach((x) => (x.when = { rest: [0, 100] })), /without `when`/);
  bad((c) => delete c.decks.home[0].burner, /burner tag/);
  bad((c) => (c.decks.air[1].beat = "ground"), /does not match its deck/);
  bad((c) => (c.decks.air.length = 1), /only 1 drawable cards/);
  bad((c) => (c.endings = c.endings.filter((e) => e.id !== "plain")), /cause retired needs a fallback/);
  bad((c) => (c.decks.air[1].id = "air_c"), /duplicate id air_c/);
  bad((c) => (c.decks.air[1].text = "Hello {pilot.name}"), /unknown text slot/);
  bad((c) => (c.ladder.levels[0].name = "FO, {airlne}"), /level sister\.name: unknown text slot \{airlne\}/);
  bad((c) => (c.endings[0].name = "{sistr} Lifer"), /unknown text slot \{sistr\}/);
  bad((c) => (c.setup.backgrounds[0].blurb = "{airlin} paid"), /setup background pilot_kid\.blurb: unknown text slot/);
  bad((c) => (c.ladder.priorities[0].name = "{rout}"), /priority rest\.name: unknown text slot/);
  bad((c) => (c.cast[0].blurb = "{pilot.name}"), /cast cpt_moreau\.blurb: unknown text slot/);
  bad((c) => (c.decks.air[1].options[0].why = "{airlne}"), /\.why: unknown text slot/);
  bad((c) => (c.ladder.routes = c.ladder.routes.filter((r) => r.id !== "reserve")), /reserve route/);
  bad((c) => (c.decks.special = c.decks.special.filter((x) => x.id !== "check_3")), /no card for step 3/);
  bad((c) => (c.ladder.moves = c.ladder.moves.filter((m) => !m.stay)), /no unconditional stay move/);
  bad((c) => (c.decks.air[1].options[1].when = { any: [] }), /empty `any`/);
  bad((c) => (c.ladder.levels[0].crossroads = ["Fine.", ""]), /level sister: crossroads/);
  bad((c) => delete c.ladder.levels[1].crossroads, /level short: crossroads/);
  bad((c) => delete c.tuning.career, /tuning: missing career/);
  bad((c) => delete c.tuning.oddsLabels[1].id, /oddsLabels entry needs id/);
  bad((c) => delete c.ladder.moves.find((m) => m.check).to, /move to_captain: a check move needs `to`/);
  bad((c) => delete c.lines.check.logFail, /lines\.check: missing logFail/);
  bad((c) => (c.decks.air[1].when = { absurdity: 7 }), /unknown absurdity level 7/);
  bad((c) => (c.decks.air[1].when = { any: [{ level: ["moon"] }] }), /air_b\.when\.any\[0\]: unknown level moon/);
  bad((c) => delete c.tuning.perks.file.bidBonus, /tuning: missing perks\.file\.bidBonus/);
  bad((c) => (c.tuning.seniorityListSize = "900"), /tuning: seniorityListSize must be a number/);
  bad((c) => delete c.tuning.absurdity.levels[0].weight[2], /absurdity level 1 needs a weight for abs 2/);
  bad((c) => (c.tuning.absurdity.default = 9), /absurdity default 9 is not a level/);
  bad((c) => (c.tuning.defaultMode = "marathon"), /defaultMode marathon is not a mode/);
  bad((c) => (c.tuning.modes.full.cardsPerTrip = [5, 6]), /modes\.full\.cardsPerTrip must be within 0\.\.5/);
  bad((c) => delete c.tuning.modes.full.fxScale, /tuning: missing modes\.full\.fxScale/);
  bad((c) => (c.setup.backgrounds[0].start = { stamina: 5 }), /unknown meter stamina/);
  bad((c) => delete c.lines.beatLabels.long.ground, /lines\.beatLabels: missing ground label for route long/);
  bad((c) => (c.lines.beats.ground = [{ text: "The hotel has a lobby.", when: { route: ["long", "reserve"] } }]), /lines\.ground: needs a line for route short/);
  bad((c) => c.decks.air.forEach((x) => (x.when = { ...x.when, route: ["long"] })), /only 0 drawable cards on short/);
});

test("cli replays moves, exits 2 on an illegal move and lists what is legal", () => {
  const cli = path.join(__dirname, "cli.js");
  const run = (...args) => spawnSync(process.execPath, [cli, "--fixture", "--seed", "7", ...args], { encoding: "utf8" });
  const ok = run("--moves", "bg pilot_kid; home single; bid short rest");
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /> c 1-/);
  assert.ok(JSON.parse(run("--json", "--moves", "bg pilot_kid").stdout).view.screen);
  const bad = run("--moves", "bg nobody");
  assert.equal(bad.status, 2);
  assert.match(bad.stdout, /bg pilot_kid/);
  const abs = run("--abs", "7");
  assert.equal(abs.status, 2);
  assert.match(abs.stdout, /unknown absurdity 7.*1, 2, 3/);
  const mode = run("--mode", "marathon");
  assert.equal(mode.status, 2);
  assert.match(mode.stdout, /unknown mode marathon.*highlights, full/);
  assert.match(run("--mode", "full", "--moves", "bg pilot_kid; home single; bid short rest").stdout, /> c 1-/);
});

test("newGame rejects an absurdity that is not a tuning level", () => {
  const { e } = engineOf();
  assert.throws(() => e.newGame("t", { absurdity: 7 }), /^Error: illegal: unknown absurdity 7/);
});

test("mode: newGame rejects an unknown mode, and a game started without one (an old save) plays as highlights", () => {
  const { e } = engineOf();
  assert.throws(() => e.newGame("t", { mode: "marathon" }), /^Error: illegal: unknown mode marathon. Legal: highlights, full/);
  assert.throws(() => e.newGame("t", { mode: "toString" }), /unknown mode toString/);
  const moves = [...SETUP, "bid short rest", "c 1", "c 1"];
  assert.equal(e.newGame("t").mode, "highlights");
  assert.deepEqual(e.replay("t", { absurdity: 2 }, moves), e.replay("t", { absurdity: 2, mode: "highlights" }, moves));
  assert.deepEqual(e.getView(e.newGame("t", { mode: "full" })).screen.mode, { modes: [{ id: "highlights", name: "HIGHLIGHTS" }, { id: "full", name: "FULL TRIP" }], current: "full" });
});

test("full mode deals a card on every beat of every trip while the decks can supply one, and NEW RUN keeps the mode", () => {
  const homes = [1, 2, 3].map((k) => homeNeutral("h" + k, k === 3 ? "friends" : "home"));
  const { e } = engineOf({ tuning: { retireAge: 99, drain: noDrain }, decks: calmDecks({ home: homes }) });
  let s = e.replay("t", { mode: "full" }, [...SETUP, "bid short rest"]);
  for (let trip = 0; trip < 3; trip++) {
    assert.deepEqual(beatsOfTrip(e, s), ["assignment", "air", "ground", "return", "home"], `trip ${trip}`);
    s = drive(e, s, { stop: (x) => x.phase.kind === "trip" && x.trip > trip });
    s = drive(e, s, { stop: (x) => x.phase.kind === "trip" });
  }
  const ended = drive(e, s);
  assert.equal(e.act(ended, { t: "next" }).state.mode, "full");
});

test("scaleFx scales balance-meter and CAREER deltas by their own factors, keeps the sign and at least 1, and leaves other effects alone", () => {
  const fx = { rest: -1, home: 3, friends: -5, file: 2, morale: 10, career: 7, skill: 4, seniority: 3, check: 2, flag: ["x"], regard: { captain: 2 } };
  assert.deepEqual(U.scaleFx(fx, 0.5, 0.5), { ...fx, rest: -1, home: 2, friends: -3, file: 1, morale: 5, career: 4 });
  assert.deepEqual(U.scaleFx(fx, 0.5, 1), { ...fx, rest: -1, home: 2, friends: -3, file: 1, morale: 5, career: 7 });
  assert.equal(U.scaleFx(fx, 1, 1), fx);
});

test("full mode applies scaled trip-card effects, and the dots and danger warning read the scaled effect", () => {
  const big = card("big", "assignment", { options: [o("Hard", { rest: -10, morale: +4 }, "hard"), o("Easy", { rest: +1, morale: -1 }, "easy")] });
  const lone = (id, b) => card(id, b, { options: [o("A", { morale: +1, rest: -1 }, "a"), o("B", { morale: +1, rest: -1 }, "b")] });
  const decks = calmDecks({ assignment: [big], air: [lone("a1", "air")], ground: [lone("g1", "ground")], return: [lone("r1", "return")], home: [homeNeutral("h1", "home")] });
  const at = (mode, start) => {
    const { e } = engineOf({ tuning: { start: { ...makeFixture().tuning.start, rest: start }, drain: noDrain, ...(mode === "highlights" ? every5 : {}) }, decks });
    return { e, s: e.replay("t", { mode }, [...SETUP, "bid short rest"]) };
  };
  const hl = at("highlights", 70), full = at("full", 70);
  assert.equal(hl.e.getView(hl.s).screen.title, "BIG");
  assert.deepEqual(hl.e.getView(hl.s).screen.options[0].dots, { rest: 3, morale: 2 });
  assert.deepEqual(full.e.getView(full.s).screen.options[0].dots, { rest: 2, morale: 1 });
  assert.equal(full.e.act(full.s, { t: "choose", i: 0 }).state.meters.rest, full.s.meters.rest - 5);
  const edge = at("full", 8);
  assert.ok(!edge.e.getView(edge.s).screen.options[0].danger, "rest 8 - 5 survives in full mode");
  const edgeHl = at("highlights", 8);
  assert.ok(edgeHl.e.getView(edgeHl.s).screen.options[0].danger, "rest 8 - 10 ends a highlights run");
});

test("replay is deterministic per mode, and the two modes deal different trips from one seed", () => {
  const { e } = engineOf();
  const moves = [...SETUP, "bid short rest", "c 1", "c 1", "c 1"];
  for (const mode of ["highlights", "full"]) assert.deepEqual(e.replay("seed", { mode }, moves), e.replay("seed", { mode }, moves));
  assert.notDeepEqual(e.replay("seed", { mode: "full" }, moves).phase, e.replay("seed", { mode: "highlights" }, moves).phase);
});

const contentFile = path.join(__dirname, "content", "index.js");
test("real content lints clean and a seeded smoke run reaches an ending", { skip: fs.existsSync(contentFile) ? false : "content/index.js not present yet" }, () => {
  const CONTENT = require(contentFile);
  assert.deepEqual(lintContent(CONTENT), []);
  const e = createEngine(CONTENT);
  for (let seed = 0; seed < 20; seed++) {
    let s = e.newGame("smoke" + seed);
    for (let n = 0; n < 600 && s.phase.kind !== "end"; n++) { const l = e.legalActions(s); s = e.act(s, l[(seed + n) % l.length]).state; e.getView(s); }
    assert.equal(s.phase.kind, "end", `smoke seed ${seed}`);
  }
});

test("a background's age replaces the start age, so an older start retires sooner", () => {
  const bg = { id: "old", name: "Old", blurb: "", age: 28, seniority: 5 };
  const { e } = engineOf({ tuning: { retireAge: 31, drain: noDrain }, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }), setup: { ...makeFixture().setup, backgrounds: [bg] } });
  const s = drive(e, e.replay("t", {}, ["bg old", "home single", "bid short rest"]));
  assert.equal(s.trip, 3);
  assert.equal(e.getView(s).screen.years, 3);
});

test("tuning.absurdity re-weights cards by abs instead of cutting them", () => {
  const deck = [card("tame", "assignment", { abs: 1, cooldown: 0 }), card("wild", "assignment", { abs: 3, cooldown: 0 })];
  const absurdity = { levels: [{ id: 1, weight: { 1: 1, 3: 0 } }, { id: 2, weight: { 1: 1, 3: 1 } }, { id: 3, weight: { 1: 0, 3: 1 } }] };
  const first = (abs) => { const { e } = engineOf({ tuning: { ...every5, absurdity }, decks: calmDecks({ assignment: deck }) }); return e.getView(e.replay("t", { absurdity: abs }, [...SETUP, "bid short rest"])).screen.title; };
  assert.equal(first(1), "TAME");
  assert.equal(first(3), "WILD");
});

test("seniorityListSize shows seniority as a place on the list", () => {
  const { e } = engineOf({ tuning: { seniorityListSize: 900 } });
  const h = e.getView(start(e)).header.seniority;
  assert.equal(h.of, 900);
  assert.ok(h.n > 700 && h.n < 900);
});

const ladderPatched = (patch) => { const l = makeFixture().ladder; return { ...l, moves: l.moves.map((m) => (patch[m.id] ? { ...m, fx: { ...m.fx, ...patch[m.id] } } : m)) }; };
const specialPatched = (id, fx) => makeFixture().decks.special.map((c) => (c.id === id ? { ...c, options: c.options.map((x) => ({ ...x, fx: { ...x.fx, ...fx } })) } : c));
const causeOf = (e, s) => (s.phase.kind === "end" ? e.getView(s).screen.cause : s.phase.kind);

test("settle: a crossroads move, stay or check move that empties REST ends the run before anything else opens", () => {
  for (const id of ["to_short", "stay"]) {
    const { e } = engineOf({ ...ladderContent(), ladder: ladderPatched({ [id]: { rest: -99 } }) });
    const s = drive(e, toTrip(e), stopAt("crossroads"));
    assert.equal(causeOf(e, e.act(s, pickMove(e, id)(e.getView(s))).state), "grounded", id);
  }
  const { e } = engineOf({ ...ladderContent(), ladder: ladderPatched({ to_captain: { rest: -99 } }) });
  const s = atFork(e);
  assert.equal(causeOf(e, e.act(s, pickMove(e, "to_captain")(e.getView(s))).state), "grounded");
});

test("settle: each upgrade check step that empties REST ends the run at that step", () => {
  for (const step of [1, 2, 3]) {
    const base = ladderContent();
    const { e } = engineOf({ ...base, decks: { ...base.decks, special: specialPatched(`check_${step}`, { rest: -99 }) } });
    let s = atFork(e);
    s = e.act(s, pickMove(e, "to_captain")(e.getView(s))).state;
    for (let k = 1; k < step; k++) s = e.act(s, first(e, s)).state;
    assert.equal(causeOf(e, e.act(s, first(e, s)).state), "grounded", `step ${step}`);
  }
});

test("settle: a bid whose trip has no cards ends the run if the drain empties REST", () => {
  const empty = Object.fromEntries(["assignment", "air", "ground", "return", "home"].map((b) => [b, []]));
  const { e } = engineOf({ tuning: { start: { rest: 3 }, drain: { rest: 5, home: 0, friends: 0, file: 0, morale: 0, priorityMult: 1 } }, decks: { ...empty, special: makeFixture().decks.special } });
  assert.equal(causeOf(e, e.act(start(e), { t: "bid", route: "short", priority: "home" }).state), "grounded");
});

test("settle: an out card or a skeleton that empties a job meter ends the run", () => {
  const home = [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")];
  const out = engineOf({ tuning: { ...every5, start: { home: 1 } }, decks: calmDecks({ home, special: specialPatched("out_home", { morale: -99 }) }) });
  const s = drive(out.e, toTrip(out.e), { stop: (x) => x.phase.kind === "trip" && out.e.getView(x).screen.title === "THE QUIET FLAT" });
  assert.equal(causeOf(out.e, out.e.act(s, first(out.e, s)).state), "burnout");
  const sk = engineOf({ tuning: every5, decks: calmDecks({ home, special: specialPatched("skel_long_landing", { file: -99 }) }) });
  const t = JSON.parse(JSON.stringify(toTrip(sk.e)));
  t.planted.push({ card: "skel_long_landing", dueTrip: t.trip });
  const at = sk.e.act(t, first(sk.e, t)).state;
  assert.equal(sk.e.getView(at).screen.title, "FLIGHT DATA MONITORING");
  assert.equal(causeOf(sk.e, sk.e.act(at, first(sk.e, at)).state), "released");
});

const linesOf3 = () => ({
  beatLabels: makeFixture().lines.beatLabels,
  beats: Object.fromEntries(["assignment", "air", "ground", "return", "home"].map((b) => [b, [1, 2, 3].map((k) => `${b} line ${k}.`)])),
  bid: { granted: { short: ["Short A.", "Short B."], long: ["Long A."], reserve: ["Reserve A."] }, refused: ["Refused A."] },
});

test("beat one-liners do not repeat until the beat's pool is used up", () => {
  const noCards = Object.fromEntries(["assignment", "air", "ground", "return", "home"].map((b) => [b, []]));
  const { e } = engineOf({ tuning: { ...cardCount(0), bidEvery: 6, retireAge: 99, careerPerTrip: 0, drain: noDrain }, lines: linesOf3(), decks: { ...noCards, special: makeFixture().decks.special } });
  const s = e.act(start(e), { t: "bid", route: "short", priority: "rest" }).state;
  assert.equal(s.trip, 6);
  for (const b of ["assignment", "air", "ground", "return", "home"]) {
    const seen = s.beats.filter((l) => l.startsWith(b + " line"));
    assert.equal(seen.length, 6);
    assert.equal(new Set(seen.slice(0, 3)).size, 3, b);
    assert.equal(new Set(seen.slice(3)).size, 3, b);
  }
});

test("bid result lines do not repeat until their pool is used up, and print only on the trip after a bid", () => {
  const { e } = engineOf({ tuning: { bidEvery: 1, bid: { base: 1, min: 1, max: 1 }, retireAge: 99 }, lines: linesOf3() });
  let s = start(e);
  const got = [];
  for (let k = 0; k < 2; k++) {
    s = e.act(s, { t: "bid", route: "short", priority: "rest" }).state;
    got.push(...s.beats.filter((l) => /^Short/.test(l)));
    s = drive(e, s, stopAt("bid"));
  }
  assert.deepEqual(got.sort(), ["Short A.", "Short B."]);
  const { e: e2 } = engineOf({ tuning: { ...cardCount(1), bidEvery: 4, bid: { base: 1, min: 1, max: 1 } }, lines: linesOf3() });
  let t = e2.act(start(e2), { t: "bid", route: "short", priority: "rest" }).state;
  t = drive(e2, t, { stop: (x) => x.trip === 1 && x.beats.length > 0 });
  assert.ok(!t.beats.some((l) => /^Short/.test(l)), t.beats.join(" | "));
});

test("cards respect tuning.defaultCooldown when the deck has enough cards", () => {
  const { e } = engineOf({ tuning: { ...every5, defaultCooldown: 3, retireAge: 99, drain: noDrain }, decks: calmDecks({ ...calm(4), home: [1, 2, 3, 4].map((k) => homeNeutral("h" + k, "home")) }) });
  let s = toTrip(e);
  const last = {};
  while (s.trip < 8) {
    if (s.phase.kind === "trip") {
      const id = s.phase.plan[s.phase.at].card;
      if (last[id] !== undefined) assert.ok(s.trip - last[id] >= 3, `${id} at ${last[id]} and ${s.trip}`);
      last[id] = s.trip;
    }
    s = e.act(s, first(e, s)).state;
  }
});

test("full mode keeps a scaled cooldown of at least 2, so a card never returns on the very next trip", () => {
  const { e } = engineOf({ tuning: { defaultCooldown: 2, retireAge: 99, drain: noDrain }, decks: calmDecks({ ...calm(3), home: [1, 2, 3].map((k) => homeNeutral("h" + k, "home")) }) });
  let s = e.replay("t", { mode: "full" }, [...SETUP, "bid short rest"]);
  const last = {};
  while (s.trip < 8) {
    if (s.phase.kind === "trip") {
      const id = s.phase.plan[s.phase.at].card;
      if (last[id] !== undefined) assert.ok(s.trip - last[id] >= 2, `${id} at ${last[id]} and ${s.trip}`);
      last[id] = s.trip;
    }
    s = e.act(s, first(e, s)).state;
  }
});

test("full mode leaves an out card's effects unscaled: it comes once per burner going out in either mode", () => {
  const { e } = engineOf({ tuning: { bidEvery: 9, retireAge: 99, start: { ...makeFixture().tuning.start, home: 3 }, drain: { ...noDrain, home: 5 } }, decks: calmDecks({ home: [1, 2, 3].map((k) => homeNeutral("h" + k, "friends")) }) });
  const s = drive(e, e.replay("t", { mode: "full" }, [...SETUP, "bid short rest"]), { stop: (x) => x.phase.kind === "trip" && e.getView(x).screen.title === "THE QUIET FLAT" });
  const accept = e.getView(s).screen.options[0];
  assert.deepEqual(accept.dots, U.previewOf({ morale: -5, rest: +2 }, makeFixture().tuning));
  assert.equal(e.act(s, { t: "choose", i: 0 }).state.meters.rest, s.meters.rest + 2);
});

test("staying put at a crossroads sets CAREER to tuning.career.afterStay and skips the next trip's crossroads", () => {
  for (const want of [50, 30]) {
    const { e } = engineOf(ladderContent({ career: { afterStay: want } }));
    let s = drive(e, toTrip(e), stopAt("crossroads"));
    const t0 = s.trip;
    s = e.act(s, pickMove(e, "stay")(e.getView(s))).state;
    assert.equal(s.meters.career, want);
    s = drive(e, s, stopAt("crossroads"));
    assert.equal(s.trip, t0 + 2);
  }
});

test("fillText capitalises a slot that starts a sentence and leaves mid-sentence slots alone", () => {
  const content = { cast: [{ id: "mum", role: "parent", name: "your mother" }], ladder: { routes: [], priorities: [] } };
  const s = { cast: { parent: "mum" }, roster: null };
  assert.equal(U.fillText(s, "{parent.name} calls. Then {parent.name} calls again! {parent.name}? Ask {parent.name}.", content),
    "Your mother calls. Then your mother calls again! Your mother? Ask your mother.");
  assert.equal(U.fillText(s, "\"{parent.name} again.\"", content), "\"Your mother again.\"");
});

test("fillText fills {airline} and {sister} from the run's base and leaves them alone when the base is unknown", () => {
  const content = { cast: [], ladder: { routes: [], priorities: [] }, setup: { bases: [{ id: "frousse", name: "Air Frousse", sister: "Transavachi" }] } };
  assert.equal(U.fillText({ cast: {}, roster: null, base: "frousse" }, "{airline} owns {sister}. {sister} flies.", content), "Air Frousse owns Transavachi. Transavachi flies.");
  assert.equal(U.fillText({ cast: {}, roster: null, base: "nope" }, "{airline}", content), "{airline}");
});

test("fillText of a missing text is the empty string, not \"undefined\"", () => {
  const content = { cast: [], ladder: { routes: [], priorities: [] }, setup: { bases: [] } };
  for (const missing of [undefined, null]) assert.equal(U.fillText({ cast: {}, roster: null }, missing, content), "");
});

test("lockedText describes every condition key in words and never falls back to a placeholder", () => {
  const sample = { level: ["short"], route: ["long"], background: ["cadet"], homeSetup: ["kids"], flags: ["union_member"], noFlags: ["gulf_dream"], out: ["home"], notOut: ["friends"], perk: ["friends"], regard: { captain: [2, 99] }, strongest: "home", absurdity: 3, any: [{ rest: [60, 100] }, { flags: ["commuter"] }] };
  for (const k of U.COND_KEYS) {
    const text = U.lockedText({ [k]: k in sample ? sample[k] : [40, 100] }, makeFixture().tuning);
    assert.match(text, /^Needs \S/, k);
    assert.doesNotMatch(text, /something else|undefined|_/, `${k}: ${text}`);
  }
  assert.equal(U.lockedText({ absurdity: 3 }, makeFixture().tuning), "Needs the Wild setting");
  assert.match(U.lockedText({ flags: ["union_member"] }, makeFixture().tuning), /union member/);
});

test("the header names the current roster once a bid is in, and seniority says which way is senior", () => {
  const { e } = engineOf({ tuning: { bid: { base: 1, min: 1, max: 1 } } });
  assert.equal(e.getView(start(e)).header.roster, null);
  assert.deepEqual(e.getView(toTrip(e, SETUP, "bid short home")).header.roster, { route: "Short haul", priority: "HOME" });
  assert.equal(e.getView(start(e)).header.seniority.mostSenior, 1);
  assert.equal(e.getView(start(e)).header.meters.find((m) => m.id === "career").low, false);
});

test("an option whose fx would take REST, FILE or MORALE to 0 is marked danger; others carry no mark", () => {
  const risky = card("risky", "assignment", { options: [o("Push on", { rest: -30, morale: +1 }, "a"), o("Let it slide", { home: -5, rest: +1 }, "b"), o("Rest", { rest: +5, file: -1 }, "c")] });
  const view = (startM) => { const { e } = engineOf({ tuning: { ...every5, start: startM }, decks: calmDecks({ assignment: [risky] }) }); return e.getView(toTrip(e)).screen.options; };
  const safe = view({ rest: 70, home: 60, morale: 70 });
  assert.ok(safe.every((x) => x.danger === undefined), JSON.stringify(safe));
  const low = view({ rest: 30, home: 4, morale: 10 });
  assert.deepEqual(low.map((x) => !!x.danger), [true, true, false]);
});

test("the crossroads text is one of the level's crossroads texts, fixed per run and crossroads, with no shift in the game rng", () => {
  const variants = ["Variant A.", "Variant B.", "Variant C."];
  const withVariants = () => { const f = makeFixture(ladderContent()); f.ladder.levels[0].crossroads = variants; return f; };
  const at = (content, seed) => { const e = createEngine(content); return { e, s: drive(e, e.replay(seed, {}, [...SETUP, "bid short rest"]), stopAt("crossroads")) }; };
  const seen = new Set();
  for (let k = 0; k < 12; k++) {
    const a = at(withVariants(), "x" + k), b = at(withVariants(), "x" + k), plain = at(makeFixture(ladderContent()), "x" + k);
    const text = a.e.getView(a.s).screen.text;
    assert.ok(variants.includes(text), text);
    assert.equal(b.e.getView(b.s).screen.text, text);
    assert.deepEqual(a.s, plain.s);
    assert.equal(plain.e.getView(plain.s).screen.text, "The main airline is hiring from the sister airline.");
    seen.add(text);
  }
  assert.ok(seen.size > 1);
});

test("absurdity: the default comes from tuning and the setup screen lists the levels by name", () => {
  const { e } = engineOf({ tuning: { absurdity: { ...makeFixture().tuning.absurdity, default: 3 } } });
  const s = e.newGame("t");
  assert.equal(s.absurdity, 3);
  assert.deepEqual(e.getView(s).screen.absurdity, { levels: [{ id: 1, name: "Tame" }, { id: 2, name: "Normal" }, { id: 3, name: "Wild" }], current: 3 });
});

test("a passed check moves the pilot to the check move's `to` and prints the content's pass lines", () => {
  const base = ladderContent({ check: { base: 1, pivot: 0, perPoint: 0, min: 1, max: 1, careerAfterFail: 50 } });
  const ladder = makeFixture().ladder;
  ladder.moves.find((m) => m.id === "to_captain").to = "long";
  const { e } = engineOf({ ...base, ladder });
  let s = atFork(e);
  s = e.act(s, pickMove(e, "to_captain")(e.getView(s))).state;
  s = drive(e, s, { stop: (x) => x.phase.kind !== "check" });
  assert.equal(s.level, "long");
  assert.ok(e.getView(s).outcome.includes("Cleared for command."));
  assert.ok(s.logbook.some((l) => /passed the check\./.test(l)));
});

test("choosing the check at a crossroads on a bid trip still holds that bid season after the check", () => {
  const { e } = engineOf(ladderContent({ bidEvery: 2, check: { base: 0, pivot: 0, perPoint: 0, min: 0, max: 0, careerAfterFail: 0 } }));
  let s = atFork(e);
  assert.equal(s.trip % 2, 0);
  s = e.act(s, pickMove(e, "to_captain")(e.getView(s))).state;
  s = drive(e, s, { stop: (x) => x.phase.kind !== "check" });
  if (s.phase.kind === "crossroads") s = e.act(s, pickMove(e, "stay")(e.getView(s))).state;
  assert.equal(s.phase.kind, "bid");
});

test("setup meter and seniority deltas are written through applyFx, so they show in the trace", () => {
  const { e } = engineOf();
  const bg = e.act(e.newGame("t"), { t: "background", id: "cadet" });
  assert.ok(bg.trace.includes("rest +10"), bg.trace.join());
  assert.ok(bg.trace.includes("seniority +4"), bg.trace.join());
  assert.equal(bg.state.skill, 2);
});

test("danger matches the real settle: a cap drop that empties MORALE is marked, and every danger option ends the run", () => {
  const risky = card("risky", "assignment", { options: [o("Let it slide", { home: -5, rest: +1 }, "b"), o("Rest", { rest: +5, file: -1 }, "c")] });
  const { e } = engineOf({ tuning: { ...every5, start: { home: 3, morale: 20 }, out: { moraleHit: 10, capDrop: 100 } }, decks: calmDecks({ assignment: [risky] }) });
  const s = toTrip(e);
  assert.deepEqual(e.getView(s).screen.options.map((x) => !!x.danger), [true, false]);
  assert.equal(e.act(s, { t: "choose", i: 0 }).state.phase.kind, "end");
  const { e: f } = engineOf();
  for (let seed = 0; seed < 40; seed++) {
    let t = f.newGame("d" + seed);
    for (let k = 0; k < 200 && t.phase.kind !== "end"; k++) {
      const v = f.getView(t), acts = v.actions, a = acts[(seed + k) % acts.length];
      const opt = v.screen.options && v.screen.options.find((x) => x.i === a.i);
      const next = f.act(t, a).state;
      if (opt && opt.danger) assert.equal(next.phase.kind, "end", `${seed}:${k} ${opt.label}`);
      t = next;
    }
  }
});

test("a trip always has a card when any beat deck can supply one", () => {
  const empty = Object.fromEntries(["assignment", "air", "return", "home"].map((b) => [b, []]));
  const { e } = engineOf({ tuning: { ...cardCount(1), retireAge: 99, careerPerTrip: 0, drain: noDrain }, decks: { ...makeFixture().decks, ...empty, ground: calm().ground } });
  let s = toTrip(e);
  for (let trip = 0; trip < 8; trip++) {
    assert.equal(s.phase.kind, "trip", `trip ${s.trip} had no card`);
    assert.equal(e.getView(s).screen.beat, "ground");
    s = e.act(s, first(e, s)).state;
    if (s.phase.kind === "bid") s = e.act(s, { t: "bid", route: "short", priority: "rest" }).state;
  }
});

test("a planted deck card injected mid-trip starts its own cooldown", () => {
  const { e } = engineOf({ tuning: every5, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  const t = JSON.parse(JSON.stringify(toTrip(e)));
  t.planted.push({ card: "ground_0", dueTrip: t.trip });
  t.phase.plan = t.phase.plan.map((x) => (x.card === "ground_0" ? { beat: x.beat, card: "ground_1" } : x));
  delete t.seen.ground_0;
  const at = e.act(t, first(e, t)).state;
  assert.equal(at.seen.ground_0, at.trip);
});

test("the trip strip names its beats by the route flown: a turnaround on short haul, a layover on long haul, standby on reserve", { skip: fs.existsSync(contentFile) ? false : "content/index.js not present yet" }, () => {
  const C = JSON.parse(JSON.stringify(require(contentFile)));
  C.tuning.bid = { ...C.tuning.bid, base: 1, min: 1, max: 1 };
  const e = createEngine(C);
  const setup = e.replay("labels", {}, ["bg cadet", "home single"]);
  assert.equal(e.getView(setup).beatLabels, null);
  const strip = (s) => { const v = e.getView(s); return V.BEATS.map((b) => v.beatLabels[b]).join(" · "); };
  assert.equal(strip(e.act(setup, { t: "bid", route: "short", priority: "rest" }).state), "REPORT · OUTBOUND · TURNAROUND · INBOUND · DAYS OFF");
  assert.equal(strip(e.act(setup, { t: "bid", route: "overtime", priority: "rest" }).state), "REPORT · OUTBOUND · NIGHTSTOP · INBOUND · DAYS OFF");
  assert.equal(strip(e.act(setup, { t: "bid", route: "reserve", priority: "rest" }).state), "STANDBY · OUTBOUND · DOWNROUTE · INBOUND · DAYS OFF");
  const onLong = { ...setup, level: "long" };
  assert.equal(strip(e.act(onLong, { t: "bid", route: "long", priority: "rest" }).state), "REPORT · OUTBOUND · LAYOVER · INBOUND · DAYS OFF");
  const refused = createEngine({ ...C, tuning: { ...C.tuning, bid: { ...C.tuning.bid, base: 0, min: 0, max: 0 } } });
  assert.equal(strip(refused.act(setup, { t: "bid", route: "short", priority: "rest" }).state), "STANDBY · OUTBOUND · DOWNROUTE · INBOUND · DAYS OFF");
});

test("a short-haul trip comes home the same day: over many seeds it never deals a hotel or night-away card or line, planted cards included", { skip: fs.existsSync(contentFile) ? false : "content/index.js not present yet" }, () => {
  const C = require(contentFile), e = createEngine(C), cards = V.index(C).cards;
  const AWAY_RE = /hotel|layover|nightstop|room key|crew dinner|karaoke|minibar|old town|club sandwich|body clock|this city|marina|parked on Tuesday|Tokyo time|ring road/i;
  const text = (x) => (x.card ? `${cards[x.card].title} ${cards[x.card].text}` : x.line);
  let shortTrips = 0, turnarounds = 0, specials = 0;
  for (let seed = 0; seed < 150; seed++) {
    let s = e.newGame("away" + seed, { absurdity: 1 + (seed % 3) }), lastTrip = -1;
    for (let n = 0; n < 600 && s.phase.kind !== "end"; n++) {
      // Every step, because a planted card can be injected into the plan mid-trip.
      if (s.phase.kind === "trip" && s.roster.route === "short") {
        const plan = s.phase.plan.slice(s.phase.at);
        for (const x of plan) assert.ok(!AWAY_RE.test(text(x)), `short-haul trip ${s.trip} of seed ${seed} dealt: ${text(x)}`);
        if (s.trip !== lastTrip) {
          lastTrip = s.trip; shortTrips++;
          turnarounds += plan.filter((x) => x.beat === "ground" && /^gnd_turn_/.test(x.card || "")).length;
          specials += plan.filter((x) => x.special).length;
        }
      }
      const l = e.legalActions(s);
      s = e.act(s, l[(seed * 7 + n) % l.length]).state;
    }
  }
  assert.ok(shortTrips > 300 && turnarounds > 20 && specials > 10, `probe too thin: ${shortTrips} short trips, ${turnarounds} turnaround cards, ${specials} planted cards`);
});

test("after the A350 move a long-haul FO flies long haul until the next bid, never a stale short-haul roster", { skip: fs.existsSync(contentFile) ? false : "content/index.js not present yet" }, () => {
  const C = JSON.parse(JSON.stringify(require(contentFile)));
  C.tuning.bid = { ...C.tuning.bid, base: 1, min: 1, max: 1 };
  C.tuning.bidEvery = 99;
  const e = createEngine(C);
  for (let seed = 0; seed < 20; seed++) {
    let s = e.act(e.replay("a350-" + seed, {}, ["bg cadet", "home single"]), { t: "bid", route: "short", priority: "rest" }).state;
    s = { ...s, level: "short", phase: { kind: "crossroads", options: ["short_long", "stay"] } };
    const a350 = e.getView(s).screen.options.find((o) => /A350/.test(o.label));
    s = e.act(s, { t: "choose", i: a350.i }).state;
    assert.equal(s.level, "long");
    for (let trips = 0; trips < 4 && s.phase.kind === "trip"; ) {
      const v = e.getView(s);
      assert.equal(v.beatLabels.ground, "LAYOVER");
      assert.ok(!/^gnd_turn_/.test(s.phase.plan[s.phase.at].card), `seed ${seed}: turnaround card on long haul`);
      const t = s.trip;
      s = e.act(s, v.actions[0]).state;
      if (s.trip !== t) trips++;
    }
  }
});

test("every trip-strip label has a glossary entry, so each label explains itself on tap", { skip: fs.existsSync(contentFile) ? false : "content/index.js not present yet" }, () => {
  const G = require("./gloss.js");
  for (const [route, labels] of Object.entries(require(contentFile).lines.beatLabels))
    for (const label of Object.values(labels)) assert.ok(G.labelKey(label), `${route} label ${label} has no glossary entry`);
});

test("passing the upgrade check adds moraleOnPass MORALE; failing does not", () => {
  const afterCheck = (base) => {
    const { e } = engineOf(ladderContent({ start: { rest: 70, home: 60, friends: 60, file: 60, morale: 40, career: 0 }, check: { base, pivot: 0, perPoint: 0, min: base, max: base, careerAfterFail: 50, moraleOnPass: 15 } }));
    let s = atFork(e);
    s = e.act(s, pickMove(e, "to_captain")(e.getView(s))).state;
    while (s.phase.kind === "check") s = e.act(s, first(e, s)).state;
    return s;
  };
  const pass = afterCheck(1), fail = afterCheck(0);
  assert.equal(pass.level, "captain");
  assert.equal(fail.level, "short");
  assert.equal(pass.meters.morale - fail.meters.morale, 15);
});

test("an endTrip option skips the flying beats still to come and keeps DAYS OFF; the strip counts the skipped beats as done", () => {
  const leave = card("leave", "assignment", { options: [o("Go home", { morale: +1, home: +1, endTrip: true }, "left"), o("Carry on", { morale: +1 }, "on")] });
  const { e } = engineOf({ tuning: every5, decks: calmDecks({ assignment: [leave], home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  const seen = (label) => {
    let s = toTrip(e), beats = [], t = s.trip;
    while (s.phase.kind === "trip" && s.trip === t) {
      const v = e.getView(s);
      beats.push(v.screen.beat);
      s = e.act(s, v.actions.find((a) => v.screen.options[a.i].label === label) || v.actions[0]).state;
    }
    return { beats, s };
  };
  assert.deepEqual(seen("Go home").beats, ["assignment", "home"]);
  assert.deepEqual(seen("Carry on").beats, ["assignment", "air", "ground", "return", "home"]);
  let s = toTrip(e);
  s = e.act(s, e.getView(s).actions.find((a) => e.getView(s).screen.options[a.i].label === "Go home")).state;
  assert.equal(e.getView(s).screen.beatsDone.length, 4);
});

test("an endTrip cut replants the planted callbacks it skips for the next trip", () => {
  const leave = card("leave", "assignment", { options: [o("Go home", { morale: +1, home: +1, endTrip: true }, "left"), o("Carry on", { morale: +1 }, "on")] });
  const { e } = engineOf({ tuning: every5, decks: calmDecks({ assignment: [leave], home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  let s = start(e);
  s.planted.push(...["leave", "air_0", "ground_0"].map((c) => ({ card: c, dueTrip: 0 })));
  s = e.act(s, { t: "bid", route: "short", priority: "rest" }).state;
  assert.equal(e.getView(s).screen.title, "LEAVE");
  s = e.act(s, e.getView(s).actions.find((a) => e.getView(s).screen.options[a.i].label === "Go home")).state;
  assert.deepEqual(s.planted.map((p) => [p.card, p.dueTrip]).sort(), [["air_0", s.trip + 1], ["ground_0", s.trip + 1]]);
});

test("an endTrip cut gives a skipped drawn card its earlier seen trip back", () => {
  const leave = card("leave", "assignment", { options: [o("Go home", { morale: +1, home: +1, endTrip: true }, "left"), o("Carry on", { morale: +1 }, "on")] });
  const { e } = engineOf({ tuning: every5, decks: calmDecks({ assignment: [leave], air: [card("air_0", "air")], ground: [card("ground_0", "ground")], home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  let s = start(e);
  s.seen = { air_0: -2 };
  s = e.act(s, { t: "bid", route: "short", priority: "rest" }).state;
  assert.equal(s.seen.air_0, 0);
  s = e.act(s, e.getView(s).actions.find((a) => e.getView(s).screen.options[a.i].label === "Go home")).state;
  assert.equal(s.seen.air_0, -2);
  assert.equal(s.seen.ground_0, undefined);
});

test("lint: endTrip must be true and belongs on assignment, air or ground cards", () => {
  const mk = (deckName, fx) => {
    const base = makeFixture();
    const c = { ...base.decks[deckName][0], options: [o("A", { rest: -1, morale: 1, ...fx }, "a"), o("B", { rest: 1, morale: -1 }, "b")] };
    return lintContent({ ...base, decks: { ...base.decks, [deckName]: [c, ...base.decks[deckName].slice(1)] } });
  };
  assert.deepEqual(mk("air", { endTrip: true }), []);
  assert.match(mk("air", { endTrip: false }).join("\n"), /endTrip must be true/);
  assert.match(mk("return", { endTrip: true }).join("\n"), /endTrip only skips/);
});

test("an endTrip cut does not replant a callback that is already pending", () => {
  const leave = card("leave", "assignment", { options: [o("Go home", { morale: +1, home: +1, endTrip: true }, "left"), o("Carry on", { morale: +1 }, "on")] });
  const { e } = engineOf({ tuning: every5, decks: calmDecks({ assignment: [leave], home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  let s = start(e);
  s.planted.push(...["leave", "air_0", "ground_0"].map((c) => ({ card: c, dueTrip: 0 })), { card: "air_0", dueTrip: 9 });
  s = e.act(s, { t: "bid", route: "short", priority: "rest" }).state;
  s = e.act(s, e.getView(s).actions.find((a) => e.getView(s).screen.options[a.i].label === "Go home")).state;
  assert.deepEqual(s.planted.map((p) => p.card).sort(), ["air_0", "ground_0"]);
});

test("a planted callback that displaces a drawn card gives that card its earlier seen trip back", () => {
  const plantMe = card("plant_me", "assignment", { options: [o("Plant", { morale: +1, plant: { card: "late", in: [0, 0] } }, "planted"), o("Skip", { morale: +1 }, "skip")] });
  const { e } = engineOf({ tuning: every5, decks: calmDecks({ assignment: [plantMe], air: [card("air_0", "air")], return: [card("late", "return")], home: [homeNeutral("h1", "home"), homeNeutral("h2", "home"), homeNeutral("h3", "friends")] }) });
  let s = start(e);
  s.seen = { air_0: -2 };
  s = e.act(s, { t: "bid", route: "short", priority: "rest" }).state;
  assert.equal(s.seen.air_0, 0);
  s = e.act(s, e.getView(s).actions.find((a) => e.getView(s).screen.options[a.i].label === "Plant")).state;
  assert.equal(e.getView(s).screen.title, "LATE");
  assert.equal(s.seen.air_0, -2);
  assert.equal(s.seen.late, 0);
});
