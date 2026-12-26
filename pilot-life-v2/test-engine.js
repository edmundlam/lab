"use strict";
/* Engine tests for Pilot Life v2: card draws, cooldowns, planted callbacks and the endTrip effect, on test-fixture.js. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const U = require("./rules.js");
const { makeFixture, card, o, noDrain } = require("./test-fixture.js");
const { SETUP, engineOf, start, kind, first, toTrip, calm, calmDecks, cardCount, every5, homeNeutral } = require("./test-support.js");

test("applyFx plants a card once: a second plant of a card still pending changes nothing", () => {
  const s = { meters: { rest: 0, home: 0, friends: 0, file: 0, morale: 0, career: 0 }, out: {}, cast: {}, regard: {}, flags: {}, planted: [], seniority: 0, skill: 0, moraleCap: 100, trip: 1, seed: "p", rng: 1 };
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
    else assert.equal(v.tripEnd.friends, -4);
  }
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
