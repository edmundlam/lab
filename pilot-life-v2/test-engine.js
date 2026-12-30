"use strict";
/* Engine tests for Pilot Life v2: card draws, cooldowns, planted callbacks and the endTrip effect, on test-fixture.js. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const U = require("./rules.js");
const { makeFixture, card, o, noDrain } = require("./test-fixture.js");
const { SETUP, engineOf, start, kind, first, toTrip, calm, calmDecks, cardCount, every5, homeNeutral } = require("./test-support.js");

test("applyFx plants a card once: a second plant of a card still pending changes nothing", () => {
  const s = { meters: { rest: 0, home: 0, friends: 0, file: 0, morale: 0, career: 0 }, out: {}, cast: {}, regard: {}, flags: {}, planted: [], seniority: 0, moraleCap: 100, trip: 1, seed: "p", rng: 1 };
  U.applyFx(s, { plant: { card: "cb", in: [2, 2] } });
  U.applyFx(s, { plant: { card: "cb", in: [5, 5] } });
  U.applyFx(s, { plant: { card: "other", in: [2, 2] } });
  assert.deepEqual(s.planted, [{ card: "cb", dueTrip: 3 }, { card: "other", dueTrip: 3 }]);
});

test("routes bias draws toward cards that name the granted route", () => {
  const plain = card("plain", "assignment", { cooldown: 0, options: [o("A", { morale: +1 }, "a"), o("B", { morale: +1 }, "b")] });
  const fav = card("fav", "assignment", { cooldown: 0, routes: ["short"], options: [o("A", { morale: +1 }, "a"), o("B", { morale: +1 }, "b")] });
  const { e } = engineOf({ tuning: { ...every5, bid: { base: 1, min: 1, max: 1, routeBias: 50 } }, decks: calmDecks({ assignment: [plain, fav] }) });
  let favs = 0;
  for (let i = 0; i < 40; i++) { const s = e.replay("seed" + i, {}, [...SETUP, "bid short rest"]); if (e.getView(s).screen.title === "FAV") favs++; }
  assert.ok(favs > 30, `favoured ${favs}/40`);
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

test("the action that ends a trip reports the trip-end meter changes apart from the card's own", () => {
  const { e } = engineOf({ tuning: { ...every5, retireAge: 99, drain: { ...noDrain, friends: 4 } }, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home")] }) });
  let s = toTrip(e);
  const t0 = s.trip;
  while (s.trip === t0) {
    s = e.act(s, first(e, s)).state;
    const v = e.getView(s);
    if (s.trip === t0) assert.equal(v.tripEnd, null);
    else {
      assert.equal(v.tripEnd.friends, -4);
      assert.ok(v.tripEnd.seniority > 0);
      const f = v.headerBefore.meters.find((m) => m.id === "friends"), now = v.header.meters.find((m) => m.id === "friends");
      assert.equal(f.value, now.value + 4);
      assert.ok(v.headerBefore.seniority.n > v.header.seniority.n);
    }
  }
});

test("a perk the trip-end drain switches off is named in perkFlips, and perks that hold are not", () => {
  const { e } = engineOf({ tuning: { ...every5, retireAge: 99, start: { friends: 52, rest: 90 }, drain: { ...noDrain, friends: 4 } }, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home")] }) });
  let s = toTrip(e);
  assert.equal(e.getView(s).perkFlips, undefined);
  const t0 = s.trip;
  while (s.trip === t0) s = e.act(s, first(e, s)).state;
  assert.deepEqual(e.getView(s).perkFlips, [{ id: "friends", name: "FRIENDS", on: false, text: "FRIENDS perk lost" }]);
});

test("a burner that goes out on the trip-end drain is not also reported as a lost perk", () => {
  const { e } = engineOf({ tuning: { ...every5, retireAge: 99, start: { home: 72, morale: 90 }, drain: { ...noDrain, home: 80 } }, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home")] }) });
  let s = toTrip(e);
  assert.ok(e.getView(s).header.meters.find((m) => m.id === "home").perk);
  const t0 = s.trip;
  while (s.trip === t0) s = e.act(s, first(e, s)).state;
  assert.equal(s.out.home, true);
  assert.equal(e.getView(s).perkFlips, undefined);
});

test("the slip header before TRIP ENDS keeps the years, age and trip of the trip just flown", () => {
  const { e } = engineOf({ tuning: { ...every5, retireAge: 99 }, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home")] }) });
  let s = toTrip(e);
  const before = e.getView(s).header, t0 = s.trip;
  while (s.trip === t0) s = e.act(s, first(e, s)).state;
  const v = e.getView(s);
  assert.deepEqual([v.headerBefore.years, v.headerBefore.age, v.headerBefore.trip], [before.years, before.age, before.trip]);
  assert.ok(v.header.years > before.years && v.header.trip === before.trip + 1);
});

test("a burner that goes out on the trip-end drain is in the trip-end changes, and the slip header still shows it alive at the pre-drain cap", () => {
  const { e } = engineOf({ tuning: { ...every5, retireAge: 99, drain: { ...noDrain, home: 4 } }, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home")] }) });
  let s = toTrip(e);
  const t0 = s.trip;
  while (s.trip === t0) {
    s.meters.home = 1; s.meters.morale = 80;
    s = e.act(s, first(e, s)).state;
  }
  const v = e.getView(s), was = (id) => v.headerBefore.meters.find((m) => m.id === id);
  assert.equal(s.out.home, true);
  assert.equal(was("home").out, undefined);
  assert.equal(was("home").value, 1);
  assert.deepEqual([was("morale").value, was("morale").max], [81, 100]);
  assert.equal(v.header.meters.find((m) => m.id === "morale").max, 90);
  assert.equal(v.tripEnd.morale, s.meters.morale - 81);
  assert.ok(v.tripEnd.morale <= -10, "the out hit is in the changes");
});

test("a failed check at MORALE 16 offers a move with no MORALE cost and no Stayed-put line, so the fail is not forced into burnout", () => {
  const { e } = engineOf({ tuning: { retireAge: 99, drain: noDrain, careerPerTrip: 100, seniorityPerTrip: 0, check: { base: 0, pivot: 0, perPoint: 0, min: 0, max: 0, careerAfterFail: 50, moraleOnFail: -15 } }, decks: calmDecks({ home: [homeNeutral("h1", "home"), homeNeutral("h2", "home")] }) });
  let s = e.replay("t", {}, [...SETUP, "bid short rest"]);
  s.level = "short";
  while (s.phase.kind !== "crossroads") s = e.act(s, first(e, s)).state;
  const check = e.getView(s).screen.options.findIndex((x) => x.check);
  s = e.act(s, { t: "choose", i: check }).state;
  s.meters.morale = 31;
  while (s.phase.kind === "check") s = e.act(s, first(e, s)).state;
  s.meters.morale = 16;
  const sc = e.getView(s).screen;
  assert.deepEqual(sc.options.map((x) => x.label), ["Go long haul", "Back to the roster"]);
  assert.ok(!sc.options.find((x) => x.label === "Back to the roster").danger);
  const logs = s.logbook.length;
  s = e.act(s, { t: "choose", i: 1 }).state;
  assert.equal(s.meters.morale, 16);
  assert.ok(s.logbook.slice(logs).every((l) => !/Stayed put/.test(l)));
  assert.notEqual(s.phase.kind, "end");
});

test("a short-haul captain at full CAREER can take the long-haul conversion with no check, and may then bid the long route", () => {
  const e = require("./engine.js").createEngine(require("./content/index.js"));
  const s0 = e.replay("lh", {}, ["bg cadet", "home single"]);
  const opened = { ...s0, level: "captain", meters: { ...s0.meters, career: 100 }, phase: { kind: "crossroads", options: ["captain_lhcaptain", "stay"] } };
  const v = e.getView(opened);
  const convert = v.actions.find((a) => v.screen.options[a.i].label === "Take the long-haul conversion");
  assert.ok(convert && !v.screen.options[convert.i].check, "the conversion is offered and needs no check");
  const after = e.act(opened, convert).state;
  assert.equal(after.level, "lhcaptain");
  assert.ok(after.meters.rest > opened.meters.rest, "a type rating course rests the pilot");
  const routes = (s) => e.getView({ ...s, phase: { kind: "bid" } }).screen.routes.map((r) => r.id);
  assert.ok(routes(after).includes("long"));
  assert.ok(!routes({ ...after, level: "captain" }).includes("long"));
  assert.ok(!routes(after).includes("short"));
});

const V = require("./view.js");
const { drive } = require("./test-support.js");
const CHECK = { base: 0.5, pivot: 0, perPoint: 0.1, min: 0, max: 1, fileMid: 50, filePerPoint: 0.2, regardPerPoint: 1.5, regardCap: 5, skeletonCost: 4, pointDots: [1, 2] };
const atCrossroads = (e) => {
  let s = drive(e, toTrip(e), { stop: (x) => x.phase.kind === "crossroads" });
  s = e.act(s, e.legalActions(s)[0]).state;
  return drive(e, s, { stop: (x) => x.phase.kind === "crossroads" });
};
const withCheck = (check = {}) => engineOf({ tuning: { careerPerTrip: 100, seniorityPerTrip: 0, retireAge: 99, drain: noDrain, check: { ...CHECK, ...check } }, decks: calmDecks() });

test("recordPoints adds (FILE - 50) / 5, capped regard of the chief, and a cost per pending skeleton", () => {
  const { content, e } = withCheck();
  const s = atCrossroads(e), at = (f) => { const t = JSON.parse(JSON.stringify(s)); f(t); return V.recordPoints(content, t); };
  const base = at((t) => { t.meters.file = 50; });
  assert.equal(base, 0);
  assert.equal(at((t) => { t.meters.file = 80; }), 6);
  assert.equal(at((t) => { t.meters.file = 20; }), -6);
  assert.equal(at((t) => { t.meters.file = 50; t.regard[t.cast.chief] = 2; }), 3);
  assert.equal(at((t) => { t.meters.file = 50; t.regard[t.cast.chief] = 9; }), 5);
  assert.equal(at((t) => { t.meters.file = 50; t.planted.push({ card: "skel_long_landing", dueTrip: 9 }); }), -4);
});

test("the crossroads badge uses the average check points, and a check card re-reads it from the points banked so far", () => {
  const { content, e } = withCheck({ perPoint: 0.2 });
  let s = atCrossroads(e);
  s.meters.file = 50;
  assert.equal(V.checkOdds(content, s), 0.5, "fixture options +1 and -1 average to zero");
  s = e.act(s, e.legalActions(s).find((a) => e.getView(s).screen.options[a.i].check)).state;
  const bank = (score) => V.checkOdds(content, { ...s, meters: { ...s.meters, file: 50 }, phase: { ...s.phase, step: 2, score } }, 2);
  assert.ok(Math.abs(bank(1) - 0.7) < 1e-9);
  assert.ok(Math.abs(bank(-2) - 0.1) < 1e-9);
  assert.ok(e.getView(s).screen.odds.label);
});

test("check options carry check dots, bucketed by tuning.check.pointDots", () => {
  const { e } = withCheck();
  let s = atCrossroads(e);
  s = e.act(s, e.legalActions(s).find((a) => e.getView(s).screen.options[a.i].check)).state;
  assert.deepEqual(e.getView(s).screen.options.map((x) => x.dots.check), [1, 1]);
  const big = engineOf({ tuning: { careerPerTrip: 100, seniorityPerTrip: 0, retireAge: 99, drain: noDrain, check: { ...CHECK, pointDots: [0, 0] } }, decks: calmDecks() });
  let t = atCrossroads(big.e);
  t = big.e.act(t, big.e.legalActions(t).find((a) => big.e.getView(t).screen.options[a.i].check)).state;
  assert.deepEqual(big.e.getView(t).screen.options.map((x) => x.dots.check), [3, 3]);
});

test("the REST perk multiplies the CAREER a card option gives, and not the trip-end fill", () => {
  const study = card("study", "assignment", { options: [o("Study", { career: +4, rest: -1 }, "You study."), o("Skip", { rest: +3 }, "You skip.")] });
  const decks = calmDecks({ assignment: [study, study, study].map((c, i) => ({ ...c, id: "study" + i })) });
  const careerAfter = (rest) => {
    const { e } = engineOf({ tuning: { ...every5, careerPerTrip: 0, careerFromSeniority: 0, start: { rest, career: 0 } }, decks });
    const s = e.replay("t", {}, [...SETUP, "bid short rest"]);
    return e.act(s, e.legalActions(s)[0]).state.meters.career;
  };
  assert.equal(careerAfter(90), 8);
  assert.equal(careerAfter(40), 4);
  const { e } = engineOf({ tuning: { ...every5, careerPerTrip: 10, careerFromSeniority: 0, drain: noDrain, start: { rest: 90, career: 0 } }, decks: calmDecks() });
  assert.equal(drive(e, toTrip(e), { stop: (x) => x.trip === 1 }).meters.career, 10);
});

const favourDecks = (favour) => calmDecks({ assignment: [
  card("plain", "assignment", { cooldown: 0, options: [o("A", { morale: +1 }, "a"), o("B", { morale: +1 }, "b")] }),
  card("fav", "assignment", { cooldown: 0, favour, options: [o("A", { morale: +1 }, "a"), o("B", { morale: +1 }, "b")] })] });
const favShare = (favour, meters, opts, engineOpts) => {
  const { e } = engineOf({ tuning: { ...every5, favour: { mult: [9, 19, 39], minSpan: 35, lowMax: 40 }, bid: { base: 1, min: 1, max: 1, routeBias: 1 } }, decks: favourDecks(favour) }, engineOpts);
  let favs = 0;
  for (let i = 0; i < 40; i++) {
    const s = e.replay("seed" + i, {}, SETUP);
    Object.assign(s.meters, meters);
    if (e.getView(e.act(s, { t: "bid", route: "short", priority: "rest" }).state).screen.title === "FAV") favs++;
  }
  return favs;
};

test("favour boosts a card while its meter is in range, and only then", () => {
  assert.ok(favShare({ rest: [0, 40] }, { rest: 20 }) > 30);
  assert.ok(favShare({ rest: [0, 40] }, { rest: 90 }) < 30);
});

test("favour needs every named range to hold", () => {
  assert.ok(favShare({ rest: [0, 40], home: [0, 40] }, { rest: 20, home: 20 }) > 30);
  assert.ok(favShare({ rest: [0, 40], home: [0, 40] }, { rest: 20, home: 90 }) < 30);
});

test("favour can be switched off for the sim", () => {
  assert.ok(favShare({ rest: [0, 40] }, { rest: 20 }, null, { favour: false }) < 30);
});

test("an option's log line is written to the logbook as 'Year N: ...', up to the cap", () => {
  const logged = card("logged", "assignment", { cooldown: 0, options: [o("A", { morale: +1 }, "a", { log: "The {route} crew owes you one." }), o("B", { morale: +1 }, "b", { log: "A second line." })] });
  const { e } = engineOf({ tuning: { log: { cap: 2 }, drain: noDrain, retireAge: 99 }, decks: calmDecks({ assignment: [logged] }) });
  let s = toTrip(e), n = 0;
  while (s.phase.kind !== "end" && s.trip < 6) { if (s.phase.kind === "trip" && s.phase.plan[s.phase.at].card === "logged") n++; s = e.act(s, first(e, s)).state; }
  assert.ok(n >= 3, `drew the logged card ${n} times`);
  const lines = s.logbook.filter((l) => /owes you one|second line/.test(l));
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^Year \d+: \S/);
  assert.ok(!lines[0].includes("{"));
});

test("a retire option ends the run at once as the highest-priority retirement ending that holds", () => {
  const quit = card("quit", "assignment", { options: [o("Take the ground job", { morale: +1, home: +1, retire: true, flag: ["ground_job"] }, "left"), o("Carry on", { morale: +1 }, "on")] });
  const { e } = engineOf({ tuning: every5, decks: calmDecks({ assignment: [quit] }) });
  let s = toTrip(e);
  assert.equal(s.phase.kind, "trip");
  const v = e.getView(s);
  s = e.act(s, v.actions.find((a) => v.screen.options[a.i].label === "Take the ground job")).state;
  assert.equal(s.phase.kind, "end");
  assert.equal(s.phase.cause, "retired");
  assert.equal(s.years, 0);
});

const signsOf = (e, s) => e.getView(s).screen.options.map((x) => x.signs);
const retireDecks = () => calmDecks({ assignment: [card("a0", "assignment", { options: [o("Ground job", { rest: +8, morale: -4, retire: true }, "g"), o("Fly on", { rest: -2, morale: +1 }, "f")] })] });

test("every crossroads option, the fail card's included, signs each dotted meter, and a stay put loses CAREER", () => {
  const { e } = withCheck();
  const s = atCrossroads(e), opts = e.getView(s).screen.options;
  const stay = opts.find((x) => /stay/i.test(x.label)) || opts[opts.length - 1];
  assert.ok(opts.every((x) => Object.keys(x.dots).filter((m) => m !== "check").every((m) => x.signs[m] === 1 || x.signs[m] === -1)));
  assert.equal(stay.signs.career, -1);
  const check = opts.findIndex((x) => x.check);
  let t = e.act(s, { t: "choose", i: check }).state;
  while (t.phase.kind === "check") t = e.act(t, first(e, t)).state;
  if (t.phase.kind === "crossroads") for (const x of e.getView(t).screen.options) assert.ok(Object.keys(x.dots).every((m) => x.signs[m]), "fail card options are signed");
});

test("an ordinary card with no low meter has no signs key", () => {
  const { e } = engineOf({ decks: calmDecks() });
  for (const x of e.getView(toTrip(e)).screen.options) assert.ok(!("signs" in x));
});

test("a low meter signs only that meter, on every option that moves it", () => {
  const { e } = engineOf({ tuning: { start: { rest: 20, home: 60, friends: 60, file: 60, morale: 70, career: 0 } }, decks: calmDecks({ assignment: [card("a0", "assignment", { options: [o("A", { rest: +3, morale: -4 }, "a"), o("B", { rest: -3, morale: +4 }, "b"), o("C", { morale: +1, file: -2 }, "c")] })], air: [], ground: [], return: [] }) });
  const s = toTrip(e);
  assert.deepEqual(signsOf(e, s), [{ rest: 1 }, { rest: -1 }, undefined]);
});

test("a retire option is fully signed and its sibling is not", () => {
  const { e } = engineOf({ decks: retireDecks() });
  const s = drive(e, toTrip(e), { stop: (x) => x.phase.kind === "trip" && e.getView(x).screen.options.some((y) => y.ends) });
  assert.deepEqual(signsOf(e, s), [{ rest: 1, morale: -1 }, undefined]);
});

test("CHECK is never signed, even on a check card", () => {
  const { e } = withCheck();
  let s = atCrossroads(e);
  s = e.act(s, { t: "choose", i: e.getView(s).screen.options.findIndex((x) => x.check) }).state;
  assert.equal(s.phase.kind, "check");
  for (const x of e.getView(s).screen.options) assert.ok(!x.signs || !("check" in x.signs));
});

test("a stay put counts as a stay, and a command check passed with two meters at 25 or lower records a red command", () => {
  const { e } = withCheck({ base: 1, min: 1, max: 1 });
  const labelAt = (s, label) => e.getView(s).screen.options.findIndex((x) => x.label === label);
  const stayed = e.act(atCrossroads(e), { t: "choose", i: labelAt(atCrossroads(e), "Stay put") }).state;
  assert.equal(stayed.stats.stays, 1);
  for (const [meters, red] of [[{ rest: 10, home: 10 }, true], [{ rest: 10 }, false]]) {
    let s = atCrossroads(e);
    s = e.act(s, { t: "choose", i: labelAt(s, "Take the upgrade check") }).state;
    Object.assign(s.meters, { rest: 60, home: 60, friends: 60, file: 60, morale: 60 }, meters);
    while (s.phase.kind === "check") s = e.act(s, first(e, s)).state;
    assert.equal(s.level, "captain");
    assert.equal(s.stats.redCommand, red);
  }
});

const gamble = (p, riskFx = { morale: -10 }) => card("gamble", "assignment", { cooldown: 0, options: [o("Cut it fine", { rest: +4, morale: -1 }, "Done.", { risk: { p, fx: riskFx, out: "It bit." } }), o("Safe", { rest: -1, morale: +1 }, "Safe.")] });
const gambleEngine = (p, extra = {}) => engineOf({ tuning: { ...every5, retireAge: 99, drain: noDrain }, decks: calmDecks({ assignment: [gamble(p, extra.fx)] }) });
const atGamble = (e, seed) => { const s = e.replay(seed, {}, [...SETUP, "bid short rest"]); return e.getView(s).screen.title === "GAMBLE" ? s : null; };

test("a risk that always hits applies its effect and text after the option's own", () => {
  const { e } = gambleEngine(1);
  const s = atGamble(e, "r1");
  const next = e.act(s, { t: "choose", i: 0 }).state, view = e.getView(next);
  assert.equal(next.meters.morale, s.meters.morale - 11);
  assert.deepEqual(view.outcome, ["Done.", "It bit."]);
  assert.deepEqual(view.risk, { hit: true, at: 1 });
});

test("a risk that never hits is a close call: no effect, no text, and the view still reports the roll", () => {
  const { e } = gambleEngine(0.0000001);
  const s = atGamble(e, "r2");
  const next = e.act(s, { t: "choose", i: 0 }).state, view = e.getView(next);
  assert.equal(next.meters.morale, s.meters.morale - 1);
  assert.deepEqual(view.outcome, ["Done."]);
  assert.deepEqual(view.risk, { hit: false });
});

test("an option without a risk rolls no dice and reports no risk", () => {
  const { e } = gambleEngine(1);
  const s = atGamble(e, "r3"), next = e.act(s, { t: "choose", i: 1 }).state;
  assert.equal(next.risk, null);
  assert.equal(e.getView(next).risk, undefined);
});

test("risk rolls come off the run's seeded rng, so a replay repeats them", () => {
  const { e } = gambleEngine(0.5);
  const hits = new Set();
  for (let k = 0; k < 20; k++) {
    const s = atGamble(e, "seed" + k);
    if (!s) continue;
    const a = e.act(s, { t: "choose", i: 0 }).state, b = e.act(JSON.parse(JSON.stringify(s)), { t: "choose", i: 0 }).state;
    assert.deepEqual(a, b);
    hits.add(a.risk.hit);
  }
  assert.deepEqual([...hits].sort(), [false, true]);
});

test("the view shows a risk before the choice: odds label, its own dots, and a danger flag when the hit could end the run", () => {
  const { e } = gambleEngine(0.5, { fx: { morale: -200 } });
  const opt = e.getView(atGamble(e, "r4")).screen.options[0];
  assert.deepEqual(opt.risk.odds, { id: "even", label: "EVEN" });
  assert.deepEqual(opt.risk.dots, { morale: 3 });
  assert.deepEqual(opt.risk.signs, { morale: -1 });
  assert.equal(opt.danger, true);
  assert.equal(e.getView(atGamble(e, "r4")).screen.options[1].risk, undefined);
});

test("full mode scales a risk's effect like the option's own", () => {
  const { e } = engineOf({ tuning: { ...every5, retireAge: 99, drain: noDrain }, decks: calmDecks({ assignment: [gamble(1, { morale: -10 })] }) });
  let s = e.replay("f1", { mode: "full" }, [...SETUP, "bid short rest"]);
  while (s.phase.kind === "trip" && e.getView(s).screen.title !== "GAMBLE") s = e.act(s, first(e, s)).state;
  const next = e.act(s, { t: "choose", i: 0 }).state;
  assert.equal(next.meters.morale, s.meters.morale - 1 - 5);
});

const lucky = (p) => card("gamble", "assignment", { cooldown: 0, options: [o("Chance it", { rest: -2, morale: -1 }, "Done.", { risk: { p, good: true, fx: { morale: +6 }, out: "It paid." } }), o("Safe", { rest: -1, morale: +1 }, "Safe.")] });
const luckEngine = (p) => engineOf({ tuning: { ...every5, retireAge: 99, drain: noDrain }, decks: calmDecks({ assignment: [lucky(p)] }) });

test("a luck roll that hits pays its effect and flags the roll as good", () => {
  const { e } = luckEngine(1);
  const s = atGamble(e, "l1"), next = e.act(s, { t: "choose", i: 0 }).state, view = e.getView(next);
  assert.equal(next.meters.morale, s.meters.morale + 5);
  assert.deepEqual(view.outcome, ["Done.", "It paid."]);
  assert.deepEqual(view.risk, { hit: true, good: true, at: 1 });
});

test("a luck roll that misses changes nothing and says nothing", () => {
  const { e } = luckEngine(0.0000001);
  const s = atGamble(e, "l2"), next = e.act(s, { t: "choose", i: 0 }).state, view = e.getView(next);
  assert.equal(next.meters.morale, s.meters.morale - 1);
  assert.deepEqual(view.outcome, ["Done."]);
  assert.deepEqual(view.risk, { hit: false, good: true });
});

test("the view marks a luck option so the card can show LUCK, never a danger flag", () => {
  const { e } = luckEngine(0.5);
  const opt = e.getView(atGamble(e, "l3")).screen.options[0];
  assert.equal(opt.risk.good, true);
  assert.deepEqual(opt.risk.signs, { morale: 1 });
  assert.equal(opt.danger, undefined);
});

test("a move and a stay report careerReset in the view, a card gain does not", () => {
  const e = require("./engine.js").createEngine(require("./content/index.js"));
  const s0 = e.replay("cr", {}, ["bg cadet", "home single"]);
  const opened = { ...s0, level: "captain", meters: { ...s0.meters, career: 100 }, phase: { kind: "crossroads", options: ["captain_lhcaptain", "stay"] } };
  const v = e.getView(opened);
  for (const a of v.actions) assert.equal(e.getView(e.act(opened, a).state).careerReset, true);
  const trip = e.replay("cr2", {}, ["bg cadet", "home single", "bid short rest"]);
  assert.equal(e.getView(e.act(trip, e.legalActions(trip)[0]).state).careerReset, undefined);
});

test("crossroadsStatus lists each level move with whether it would be offered at trip end, and why not", () => {
  const { e, content } = engineOf();
  const T = content.tuning, s = { ...start(e), level: "short", trip: 3, noCrossroadsThrough: 0 };
  const status = (over) => Object.fromEntries(V.crossroadsStatus(content, { ...s, ...over, meters: { ...s.meters, career: 100 - Math.floor(U.careerGain(U.seniorityAfterTrip(s, T), T)), ...over.meters } }).map((r) => [r.id, r]));
  assert.deepEqual(Object.keys(status({})), ["to_short", "to_long", "to_captain"]);
  assert.deepEqual([status({}).to_long.met, status({}).to_long.why], [true, ""]);
  assert.equal(status({}).to_short.why, "you are at level short, it needs sister");
  assert.match(status({ meters: { career: 40 } }).to_long.why, /^CAREER \d+ of 100 at trip end$/);
  assert.equal(status({ noCrossroadsThrough: 4 }).to_long.why, "skipped until trip 5");
  const last = status({ years: content.tuning.retireAge - content.tuning.startAge - content.tuning.yearsPerTrip });
  assert.deepEqual(Object.values(last).map((r) => [r.met, r.why]), Object.keys(last).map(() => [false, "retires at trip end"]));
});

test("on the last card of a trip, the debug panel says a move is met exactly when the trip ends in a crossroads", () => {
  const content = require("./content/index.js"), e = require("./engine.js").createEngine(content);
  let compared = 0, crossroads = 0;
  for (let seed = 0; seed < 60; seed++) {
    let s = e.replay("panel-" + seed, {}, ["bg cadet", "home single"]), pick = seed * 7919 + 1;
    for (let guard = 0; s.phase.kind !== "end" && guard < 600; guard++) {
      const acts = e.getView(s).actions;
      if (s.phase.kind === "trip") for (const a of acts) {
        const next = e.act(s, a).state, o = V.visible(content, s, V.current(content, s).list)[a.i].o;
        if (next.trip === s.trip || (next.phase.kind === "end" && next.phase.cause !== "retired") || o.risk) continue;
        const career = Math.round(U.clamp(s.meters.career + (V.optionFx(content, s, o).career || 0), 0, 100));
        const says = V.crossroadsStatus(content, { ...s, meters: { ...s.meters, career } }).some((r) => r.met);
        assert.equal(says, next.phase.kind === "crossroads", `seed ${seed} trip ${s.trip}: panel ${says}, engine went to ${next.phase.kind}`);
        compared++; crossroads += says;
      }
      pick = (pick * 1103515245 + 12345) % 2147483648;
      s = e.act(s, acts[pick % acts.length]).state;
    }
  }
  assert.ok(compared > 300 && crossroads > 10, `only ${compared} trip ends compared, ${crossroads} at a crossroads`);
});

const { createEngine, jsonClone } = require("./engine.js");
const viaJson = (x) => JSON.parse(JSON.stringify(x));

test("jsonClone copies what JSON would: undefined drops from objects and turns null in arrays, non-finite numbers turn null, -0 turns 0", () => {
  const odd = { a: undefined, f: () => 1, n: NaN, i: -Infinity, z: -0, holes: [1, , undefined, NaN, [[-0, { u: undefined }]]], deep: { s: "x", t: true, nil: null, list: [] } };
  assert.deepStrictEqual(jsonClone(odd), viaJson(odd));
  const s = { nested: { arr: [1, { b: 2 }] } }, c = jsonClone(s);
  c.nested.arr[1].b = 3;
  assert.equal(s.nested.arr[1].b, 2);
});

test("jsonClone matches the JSON copy on every state of real runs, late game included", () => {
  const content = require("./content/index.js"), e = createEngine(content);
  let states = 0;
  for (const base of content.setup.bases.map((b) => b.id)) for (const mode of Object.keys(content.tuning.modes)) for (let k = 0; k < 3; k++) {
    let s = e.newGame(`clone-${base}-${mode}-${k}`, { mode, base }), x = k + 1;
    for (let n = 0; n < 2000 && s.phase.kind !== "end"; n++) {
      assert.deepStrictEqual(jsonClone(s), viaJson(s));
      const acts = e.legalActions(s);
      s = e.act(s, acts[(x = (x * 7919 + 13) % 104729) % acts.length]).state;
      states++;
    }
    assert.deepStrictEqual(jsonClone(s), viaJson(s));
    assert.ok(s.years > 0, "the run reached the late game");
  }
  assert.ok(states > 500);
});
