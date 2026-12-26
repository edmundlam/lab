"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const E = require("./engine.js");
const C = require("./content.js");
const { COND_KEYS, FX_KEYS, MOD_KEYS, RULE_KEYS, NAME_RE } = require("./format.js");

const OPTS = { background: "selfsponsored", traits: ["sleeper"] };
const BARS = ["fatigue", "health", "home", "morale", "file"];

const rng = E.makeRng;
const anyAction = (actions, r) => {
  const a = actions[Math.floor(r() * actions.length)];
  if (a.t === "bid" && r() < 0.5) {
    const extra = actions.filter((x) => x.t === "bid" && x.prefs[0] !== a.prefs[0] && x.favour === 0)[0];
    if (extra) return { t: "bid", prefs: [a.prefs[0], extra.prefs[0]], favour: 0 };
  }
  return a;
};
const notShopping = (actions) => actions.filter((a) => a.t !== "buy" && a.t !== "pay");
// `start` replaces the fresh game, `pick(actions, r, n)` chooses each move, and `onStep(view, out)` sees every move made.
function randomRun(seed, abs, stopAt, { start, max = 400, pick = anyAction, onStep } = {}) {
  const r = rng("fuzz" + seed);
  let s = start || E.newGame("fz" + seed, { absurdity: abs });
  let n = 0;
  while (!E.isOver(s) && n < max && !(stopAt && stopAt(s))) {
    const v = E.getView(s);
    assert.ok(v.actions.length > 0, "dead end in " + v.phase);
    const out = E.act(s, pick(v.actions, r, n));
    if (onStep) onStep(v, out);
    s = out.state;
    for (const k of BARS) assert.ok(s[k] >= 0 && s[k] <= 100, `${k}=${s[k]}`);
    n++;
  }
  return { s, n };
}
const shown = (s, k) => E.getView(s).month.event.choices.find((c) => c.k === k).i;
const toPhase = (phase, seed = "p1") => randomRun(seed, 2, (s) => s.phase === phase).s;
const clone = (x) => JSON.parse(JSON.stringify(x));
function toMonth(seed) {
  let s = E.newGame(seed, OPTS);
  s = E.act(s, E.getView(s).actions.find((a) => a.prefs[0] === "reserve" && a.favour === 0)).state;
  return s;
}

test("same seed and moves give equal states, and JSON round trip resumes exactly", () => {
  const moves = ["bg selfsponsored", "trait " + E.newGame("d1", { background: "selfsponsored" }).offer.perks[0]];
  const a = E.replay("d1", {}, moves), b = E.replay("d1", {}, moves);
  assert.deepEqual(a, b);
  let s, t = null;
  for (let seed = 0; seed < 60 && !t; seed++) {
    const r = rng("resume" + seed);
    s = E.newGame("res" + seed, OPTS);
    for (let i = 0; i < 400 && !E.isOver(s); i++) {
      if (!t && s.turn >= 12) t = clone(s);
      const acts = E.getView(s).actions.filter((x) => x.to !== "quit" && x.id !== "porsche");
      const a2 = acts[Math.floor(r() * acts.length)];
      s = E.act(s, a2).state;
      if (t) t = E.act(t, a2).state;
    }
  }
  assert.ok(t, "reached turn 12");
  assert.deepEqual(t, s);
});

test("fuzz: 200 seeds never throw, bars hold, runs end with a result", () => {
  for (let i = 0; i < 200; i++) {
    const { s, n } = randomRun(i, 1 + (i % 3));
    assert.ok(E.isOver(s), "seed " + i + " did not end in " + n);
    assert.ok(E.result(s));
    assert.deepEqual(E.getView(s).actions, []);
  }
});

test("every listed action is accepted; bad moves throw", () => {
  const s = toMonth("leg");
  for (const a of E.getView(s).actions) E.act(s, a);
  assert.throws(() => E.act(s, { t: "choose", i: 9 }), /illegal/);
  assert.throws(() => E.act(s, { t: "report", style: "t" }), /illegal/);
  const b = E.newGame("leg2", OPTS);
  assert.throws(() => E.act(b, E.parseMove("bid nosuchline")), /illegal/);
  assert.throws(() => E.act(b, E.parseMove("bid reserve reserve")), /illegal/);
  assert.throws(() => E.act(b, E.parseMove("bid reserve f2")), /illegal/);
  const two = E.act(b, E.parseMove("bid " + b.sheet[0] + " " + b.sheet[1]));
  assert.ok(two.state.award);
  const p = toPhase("PAYSLIP");
  const broke = Object.assign(clone(p), { cash: 5 });
  assert.throws(() => E.act(broke, { t: "buy", id: "porsche" }), /illegal/);
});

test("parseMove maps the grammar", () => {
  assert.deepEqual(E.parseMove("bid c a f1"), { t: "bid", prefs: ["c", "a"], favour: 1 });
  assert.deepEqual(E.parseMove("c 2"), { t: "choose", i: 1 });
  assert.deepEqual(E.parseMove("x stay"), { t: "cross", to: "stay" });
});

function bidWith(sheet, tweak, moves, seed) {
  const s = E.newGame(seed, OPTS);
  s.sheet = sheet;
  tweak(s);
  return E.act(s, E.parseMove(moves)).state;
}

test("bidding: top seniority wins low-pop lines, karma resets on a first-choice win", () => {
  let wins = 0;
  for (let i = 0; i < 40; i++) {
    const s = bidWith(["hoover", "reserve"], (x) => { x.coSen = 100; x.karma = 3; }, "bid hoover", "w" + i);
    if (s.award.id === "hoover") { wins++; assert.equal(s.karma, 0); }
  }
  assert.ok(wins >= 36);
});

test("bidding: failing every preference awards Reserve with fairness +1", () => {
  let seen = 0;
  for (let i = 0; i < 40; i++) {
    const s = bidWith(["ski", "reserve"], (x) => { x.coSen = 0; }, "bid ski", "l" + i);
    if (s.award.id === "reserve") { seen++; assert.equal(s.karma, 1); assert.match(s.log.join(" "), /FAIRNESS POINTS \+1/); }
  }
  assert.ok(seen > 20);
});

test("junior pilots are told their number", () => {
  const s = bidWith(["hoover", "reserve"], (x) => { x.coSen = 5; }, "bid hoover", "j1");
  assert.match(s.log.join(" "), /You are No\. 4\d\d of 420/);
});

test("odds badges track seniority", () => {
  const s = E.newGame("odds", OPTS);
  s.sheet = ["hoover", "reserve"];
  s.coSen = 100;
  assert.equal(E.getView(s).bid.lines[0].badges[0], "LIKELY");
  s.coSen = 0;
  assert.equal(E.getView(s).bid.lines[0].badges[2], "DREAM ON");
});

test("FTL: a roster with 910 h in the last 11 blocks the overtime line", () => {
  const s = E.newGame("ftl", OPTS);
  s.sheet = ["hoover", "earlies", "reserve"];
  s.hist = Array(11).fill(83);
  const lines = E.getView(s).bid.lines;
  assert.equal(lines.find((l) => l.id === "hoover").blocked, "FTL");
  assert.throws(() => E.act(s, E.parseMove("bid hoover")), /illegal/);
});

test("FTL: the 900 h calendar-year cap blocks lines until January resets it", () => {
  const s = E.newGame("ftl2", OPTS);
  s.sheet = ["earlies", "parttime", "reserve"];
  const blocked = (yearHours) => E.getView(Object.assign(clone(s), { yearHours })).bid.lines.filter((l) => l.blocked).map((l) => l.id);
  assert.deepEqual(blocked(800), []);
  assert.deepEqual(blocked(840), ["earlies"]);
  assert.deepEqual(blocked(880), ["earlies", "parttime"]);

  const rollover = (month) => { const t = clone(toMonth("jan")); t.queue = []; t.month = month; t.yearHours = 500; E._internals.payday(t); return t; };
  const dec = rollover(11), jun = rollover(5);
  assert.equal(dec.month, 0);
  assert.equal(dec.yearHours, 0);
  assert.equal(jun.yearHours, 500 + jun.hist[jun.hist.length - 1]);
});

test("FTL: reserve hours are capped by the hours left, and a skip rebuilds the year", () => {
  for (let i = 0; i < 40; i++) {
    const s = E.newGame("cap" + i, OPTS);
    s.hist = Array(11).fill(90);
    assert.ok(E.act(s, E.parseMove("bid reserve")).state.award.hours <= 10);
  }
  const k = toPhase("SKIP");
  const after = E.act(k, { t: "skip", setting: "grind" }).state;
  const years = k.skipYears;
  assert.equal(after.hist.length, 12);
  assert.ok(after.hist.every((h) => h === Math.round(800 / 12)));
  assert.equal(after.yearHours, Math.min(900, Math.round((800 * (k.month + 1)) / 12)));
  assert.equal(after.hours, k.hours + 800 * years);
});

test("crash slots follow fatigue, curtains and traits", () => {
  const s = toPhase("PAYSLIP");
  const crashAt = (st) => E.getView(st).payslip.crash.slots;
  const at = (f, extra) => Object.assign(clone(s), { fatigue: f, items: [], traits: [] }, extra);
  assert.equal(crashAt(at(59)), 0);
  assert.equal(crashAt(at(60)), 1);
  assert.equal(crashAt(at(85)), 2);
  assert.equal(crashAt(at(60, { traits: ["sleeper"] })), 0);
  assert.equal(crashAt(at(60, { items: ["curtains"] })), 0);
  assert.equal(crashAt(at(49, { traits: ["lightsleeper"] })), 0);
  assert.equal(crashAt(at(50, { traits: ["lightsleeper"] })), 1);
});

function afterPayday(mutate) {
  const s = toMonth("pd");
  const t = clone(s);
  t.queue = [];
  mutate(t);
  E._internals.advance(t);
  return t;
}

test("each fail state ends the run, and the first listed wins when several hold at once", () => {
  const cases = [
    ["grounded", (t) => { t.health = 0; t.fatigue = 99; }],
    ["grounded_insured", (t) => { t.health = 0; t.fatigue = 99; t.items = ["insurance"]; }],
    ["grounded", (t) => { t.flags.nondisclosure = 1; }],
    ["burnout", (t) => { t.morale = 0; t.background = "x"; }],
    ["bankrupt", (t) => { t.cash = -20000; }],
    ["fired", (t) => { t.file = 0; }],
    ["fired", (t) => { t.simFails = 2; }],
    ["ghost", (t) => { t.home = 0; t.partner = "single"; t.flags.last_chance = 1; }],
    ["ghost", (t) => { t.home = 0; t.partner = "divorced"; t.flags.last_chance = 1; }],
    ["grounded", (t) => { t.health = 0; t.fatigue = 99; t.cash = -20000; t.morale = 0; t.background = "x"; }],
    ["grounded_insured", (t) => { t.flags.nondisclosure = 1; t.items = ["insurance"]; t.morale = 0; t.background = "x"; }],
    ["burnout", (t) => { t.morale = 0; t.background = "x"; t.cash = -20000; t.file = 0; }],
    ["bankrupt", (t) => { t.cash = -20000; t.file = 0; t.home = 0; t.partner = "single"; }],
    ["fired", (t) => { t.file = 0; t.home = 0; t.partner = "single"; }],
  ];
  for (const [id, m] of cases) {
    const t = afterPayday(m);
    assert.equal(t.phase, "END", id);
    assert.equal(E.result(t).ending.id, id);
  }
});

test("the selfsponsored morale floor keeps a zero-morale pilot flying", () => {
  const t = afterPayday((x) => { x.morale = 0; });
  assert.equal(t.phase, "PAYSLIP");
  assert.ok(t.morale >= 10);
});

test("secondcareer pays less debt interest than the default", () => {
  const debtAfter = (bg) => afterPayday((x) => { x.background = bg; x.debt = 100000; x.cash = 5000; }).debt;
  assert.equal(debtAfter("selfsponsored"), 100000 + 500 - 900);
  assert.equal(debtAfter("secondcareer"), 100000 + 250 - 900);
});

test("Union Rep grants goodwill at every stage, not only at setup", () => {
  let s = E.newGame("ur", { background: "selfsponsored", traits: ["unionrep"] });
  assert.equal(s.goodwill, 2);
  for (let seed = 0; seed < 40; seed++) {
    const r = rng("ur" + seed);
    s = E.newGame("ur" + seed, { background: "selfsponsored", traits: ["unionrep"] });
    for (let i = 0; i < 400 && !E.isOver(s) && s.phase !== "CROSSROADS"; i++) {
      const acts = E.getView(s).actions;
      s = E.act(s, acts[Math.floor(r() * acts.length)]).state;
    }
    if (s.phase !== "CROSSROADS") continue;
    const before = s.goodwill, stage = s.stage;
    const next = E.act(s, { t: "cross", to: "stay" }).state;
    assert.equal(next.stage, stage + 1);
    assert.equal(next.goodwill, Math.min(6, before + 1));
    return;
  }
  assert.fail("no run reached a crossroads");
});

test("a partner leaves at home 0: cash halves and the settlement is logged", () => {
  const t = afterPayday((x) => { x.home = 0; x.partner = "partnered"; x.cash = 10000; x.flags.last_chance = 1; });
  assert.equal(t.partner, "divorced");
  assert.equal(t.phase, "PAYSLIP");
  assert.ok(t.cash < 9000);
  assert.ok(t.log.some((l) => l.startsWith("The Settlement.")));
});

test("the first time HOME runs out there is a last chance, with a real choice, before Ghost", () => {
  const t = afterPayday((x) => { x.home = 0; x.partner = "single"; });
  assert.equal(t.phase, "PAYSLIP");
  assert.equal(t.home, 1);
  let s = E.act(t, { t: "off", pick: "home" }).state;
  s = E.act(s, E.getView(s).actions.find((a) => a.t === "bid" && a.prefs[0] === "reserve" && a.favour === 0)).state;
  while (s.event && s.event.id !== "last_chance") s = E.act(s, E.getView(s).actions[0]).state;
  assert.equal(s.event && s.event.id, "last_chance");
  const v = E.getView(s).month.event;
  assert.match(v.text, /sister/);
  assert.equal(v.choices.filter((c) => !c.locked).length, 3);
  const homes = v.choices.map((c) => E.act(s, { t: "choose", i: c.i }).state.home);
  assert.ok(Math.max(...homes) - Math.min(...homes) >= 10, "the options differ: " + homes);
  const again = clone(s);
  again.queue = [];
  again.event = null;
  again.home = 0;
  E._internals.advance(again);
  assert.equal(E.result(again).ending.id, "ghost", "the second time it is final");
});

test("a partner gets the last chance too, before The Settlement", () => {
  const t = afterPayday((x) => { x.home = 0; x.partner = "partnered"; x.cash = 10000; });
  assert.equal(t.partner, "partnered");
  assert.equal(t.cash >= 9000, true);
  assert.ok(t.pending.some((p) => p.id === "last_chance"));
});

test("a day off lost to a crash still gives half the HOME of a home pick", () => {
  const s = clone(afterPayday(() => {}));
  s.award.slots = 2;
  s.home = 50;
  s.offers = ["home", "sleep", "gym"];
  s.fatigue = 0;
  while (E._internals.crashSlots(s) < 1) s.fatigue += 1;
  const home = E.act(s, { t: "off", pick: "home" }).state.home;
  const sleep = E.act(s, { t: "off", pick: "sleep" }).state.home;
  assert.equal(home - sleep, 6 + 3, "one free day at +6, the crashed day at +3");
  assert.match(E.getView(s).payslip.picks.find((p) => p.id === "home").slotsText, /HOME \+3/);
});

test("a crashed day rests you as much as a day of Sleep it off, and the payslip says by how much", () => {
  const s = clone(afterPayday(() => {}));
  s.award.slots = 2;
  s.offers = ["home", "sleep", "gym"];
  s.traits = [];
  s.items = [];
  const sleepDay = C.picks.find((p) => p.id === "sleep").perSlot.fatigue;
  for (const crashed of [1, 2]) {
    s.fatigue = C.pacing.crashAt + (crashed - 1) * C.pacing.crashDouble;
      assert.equal(E.act(s, { t: "off", pick: "home" }).state.fatigue, s.fatigue + crashed * sleepDay);
    assert.equal(E.getView(s).payslip.crash.fatigue, crashed * sleepDay);
  }
});

test("a reserve roster with every day crashed shows the free days the engine applies", () => {
  const s = clone(afterPayday(() => {}));
  s.award.id = "reserve";
  s.award.slots = 1;
  s.offers = ["home", "sleep", "gym"];
  s.traits = [];
  s.fatigue = 100;
  assert.ok(E._internals.crashSlots(s) >= 1);
  const p = E.getView(s).payslip;
  assert.equal(p.free, C.pacing.reserveFreeSlots);
  assert.match(p.picks[0].slotsText, new RegExp("^x" + C.pacing.reserveFreeSlots + " free day"));
});

test("favour lifts a line stuck at the 5% floor by its full +20% a step", () => {
  const s = E.newGame("fl", OPTS);
  s.coSen = 0;
  s.goodwill = 2;
  const floor = E.getView(s).bid.lines.find((l) => l.odds === 5);
  assert.ok(floor, "a line at the floor");
  for (const [f, want] of [[0, 5], [1, 25], [2, 45]]) {
    const log = E.act(s, { t: "bid", prefs: [floor.id], favour: f }).log;
    assert.ok(log[0].includes("needed <= " + want), f + ": " + log[0]);
  }
});

test("Reserve listed as a choice is always awarded as that choice, with no fairness point", () => {
  const s = E.newGame("fl", OPTS);
  s.coSen = 0;
  const v = E.getView(s);
  assert.equal(v.bid.lines.find((l) => l.id === "reserve").odds, 100);
  const floors = v.bid.lines.filter((l) => l.odds === 5).map((l) => l.id);
  for (let i = 0; i < 20; i++) {
    const t = clone(s);
    t.rng = i * 7919;
    const out = E.act(t, { t: "bid", prefs: floors.concat("reserve"), favour: 0 });
    assert.ok(!out.log.includes(C.strings.awardReserve), "never the all-failed Reserve");
    if (out.state.award.id === "reserve") assert.equal(out.state.karma, s.karma, "no fairness point when Reserve was asked for");
    assert.ok(!out.log.some((l) => /Reserve: needed/.test(l)));
  }
});

test("the year label rolls in January, not on the career anniversary", () => {
  const s = E.newGame("yr", OPTS);
  const at = (months) => { const t = clone(s); t.month = (s.month + months) % 12; t.age = s.startAge + months / 12; return E.getView(t).header; };
  assert.deepEqual([at(0).month, at(0).year], ["MAR", 1]);
  assert.deepEqual([at(9).month, at(9).year], ["DEC", 1]);
  assert.deepEqual([at(10).month, at(10).year], ["JAN", 2]);
  assert.deepEqual([at(12).month, at(12).year], ["MAR", 2]);
  assert.deepEqual([at(22).month, at(22).year], ["JAN", 3]);
});

test("buying the flat keeps net worth: the down payment becomes equity", () => {
  const F = require("./format.js");
  const buy = C.events.find((e) => e.id === "flat_or_rent").choices[0];
  const s = clone(E.newGame("flat", OPTS));
  s.cash = 30000;
  const before = F.netWorth(s);
  F.applyFx(s, buy.fx);
  assert.equal(F.netWorth(s), before);
  assert.equal(s.cash, 10000);
});

test("the shop stock is five unowned items, fixed for a seed and roster", () => {
  const t = afterPayday((x) => { x.items = ["curtains", "earplugs", "counselling"]; });
  const stock = E.getView(t).payslip.shop.map((i) => i.id);
  assert.equal(stock.length, C.pacing.shopStock);
  assert.ok(!stock.some((id) => t.items.includes(id)), "never an owned item");
  assert.deepEqual(afterPayday((x) => { x.items = ["curtains", "earplugs", "counselling"]; }).stock, stock, "same seed and roster, same stock");
  const buys = E.getView(t).actions.filter((a) => a.t === "buy").map((a) => a.id);
  assert.ok(buys.every((id) => stock.includes(id)), "only stock can be bought");
  const later = clone(t);
  later.turn += 1;
  E._internals.payday(later);
  assert.notDeepEqual(later.stock, stock, "the next roster restocks");
  const bought = E.act(t, { t: "buy", id: buys[0] }).state;
  assert.deepEqual(bought.stock, stock, "buying does not reroll the stock");
});

test("a subscription can be cancelled on the payslip, and its fee stops", () => {
  const t = afterPayday((x) => { x.items = ["counselling", "curtains"]; });
  const v = E.getView(t);
  assert.deepEqual(v.payslip.owned.map((i) => i.id), ["counselling", "curtains"]);
  assert.deepEqual(v.actions.filter((a) => a.t === "cancel").map((a) => a.id), ["counselling"], "only subscriptions cancel");
  const s = E.act(t, { t: "cancel", id: "counselling" }).state;
  assert.deepEqual(s.items, ["curtains"]);
});

test("goodwill favour cannot be spent on a Reserve first choice", () => {
  const s = E.newGame("fl", OPTS);
  s.goodwill = 2;
  assert.deepEqual(E.getView(s).actions.filter((a) => a.prefs[0] === "reserve").map((a) => a.favour), [0]);
  assert.throws(() => E.act(s, { t: "bid", prefs: ["reserve"], favour: 1 }), /illegal/);
});

test("price-0 items, the metal card included, can be bought in the red", () => {
  const t = afterPayday((x) => { x.cash = -500; });
  const free = E.getView(t).payslip.shop.filter((i) => i.price === 0).map((i) => i.id);
  const buys = E.getView(t).actions.filter((a) => a.t === "buy").map((a) => a.id);
  assert.ok(free.length, "the stock has a price-0 item");
  assert.deepEqual(buys, free);
});

test("ending priority: quitters never get a captain ending", () => {
  const end = (m) => { const t = clone(toMonth("e")); t.queue = []; t.event = null; m(t); E._internals.finish(t); return E.result(t).ending.id; };
  assert.equal(end((t) => { t.position = "M-LH-CPT"; t.home = 80; t.health = 80; }), "legend");
  assert.equal(end((t) => { t.position = "M-LH-CPT"; t.home = 80; t.health = 80; t.flags.quit = 1; }), "happily_grounded");
  assert.equal(end((t) => { t.position = "M-LH-CPT"; t.home = 20; }), "lh_marriage");
  assert.equal(end((t) => { t.position = "M-LH-CPT"; t.home = 20; t.published = 4; t.file = 90; }), "required_reading");
  assert.equal(end((t) => { t.position = "M-SH-CPT"; }), "dusseldorf");
  assert.equal(end((t) => { t.position = "M-SH-FO"; t.cash = 500000; t.debt = 0; t.morale = 10; }), "dead_inside");
});

function reportOn(rk, kind, own, style) {
  const s = toMonth("rep");
  const t = clone(s);
  t.queue = [];
  t.skel = 0;
  t.file = 50;
  t.traits = [];
  t.event = { id: "eng_fire_warning", who: null, resolved: true, outcome: "x", rk, kind, own };
  return { before: t, after: E.act(t, { t: "report", style }).state };
}

test("reports: skipping adds weighted skeletons, thorough own reports pay in file and fatigue", () => {
  assert.equal(reportOn(2, "m", false, "s").after.skel, 6);
  assert.equal(reportOn(1, "e", false, "s").after.skel, 1);
  const thorough = reportOn(1, "e", true, "t");
  assert.equal(thorough.after.file, 55);
  assert.equal(thorough.after.fatigue - reportOn(1, "e", true, "b").after.fatigue, 6);
});

test("the view carries the contract fields for every phase reached", () => {
  const seen = new Set();
  for (let i = 0; i < 6; i++) {
    let s = E.newGame("vw" + i);
    const r = rng("vw" + i);
    while (!E.isOver(s)) {
      const v = E.getView(s);
      seen.add(v.phase);
      assert.ok(v.header && v.header.bars && Array.isArray(v.log));
      const key = { SETUP: "setup", BID: "bid", MONTH: "month", PAYSLIP: "payslip", AMBITION: "ambition", SKIP: "skip", FLASH: "skip", CROSSROADS: "crossroads" }[v.phase];
      assert.ok(v[key], v.phase + " lacks " + key);
      s = E.act(s, v.actions[Math.floor(r() * v.actions.length)]).state;
    }
    assert.ok(E.getView(s).end.stamps);
  }
  for (const p of ["SETUP", "BID", "MONTH", "PAYSLIP", "AMBITION", "SKIP", "CROSSROADS"]) assert.ok(seen.has(p), p);
});

// ---------------------------------------------------------------- lints
const TAGS = "any sh lh early late biz party winter layover ot pt beach us asia lockdown ulr berth night reserve skip follow position".split(" ");
const CHOICE = "label req fx rk kind own log roll ok fail out outOk outFail outFailStudied".split(" ");
const OUTCOME = "fx rk kind own log".split(" ");
const EVENT = "id title tier tags when textWhen cast weight once cooldown cooldownKey scheduled text variants choices verdict sink".split(" ");
const branches = (c) => [c.fx, c.ok && c.ok.fx, c.fail && c.fail.fx].filter(Boolean);
const closed = (obj, keys, what) => { for (const k of Object.keys(obj)) assert.ok(keys.includes(k), `${what}: unknown key ${k}`); };

function significant(fx) {
  if (BARS.concat("prof").some((k) => Math.abs(fx[k] || 0) >= 10)) return true;
  if (Math.abs(fx.cash || 0) >= 500 || Math.abs(fx.goodwill || 0) >= 2) return true;
  return ["att", "flag", "unflag", "follow", "mod", "item", "set", "end", "published", "skel", "kids", "prep"].some((k) => fx[k] !== undefined);
}

test("content lint: ids, refs, tiers, closed keys, no functions", () => {
  const ids = C.events.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length);
  const endings = C.endings.map((x) => x.id);
  for (const id of ["boss", "boss_test", "skeleton_surfaces", "low_month", "please_elaborate", "sim_check", "sim_retest", "medical", "line_check", "last_line_check"]) assert.ok(ids.includes(id), "engine needs event " + id);
  for (const e of C.events) {
    closed(e, EVENT, e.id);
    assert.ok([1, 2, 3].includes(e.tier), e.id + " tier");
    assert.ok(e.choices.length >= 2, e.id + " needs 2 choices");
    for (const t of e.tags) assert.ok(TAGS.includes(t), e.id + " tag " + t);
    if (e.when) closed(e.when, COND_KEYS, e.id + ".when");
    if (e.textWhen) closed(e.textWhen, COND_KEYS, e.id + ".textWhen");
    for (const v of e.variants || []) { closed(v, ["text", "when"], e.id + ".variant"); if (v.when) closed(v.when, COND_KEYS, e.id + ".variant.when"); }
    for (const c of e.choices) {
      closed(c, CHOICE, e.id);
      if (c.req) closed(c.req, COND_KEYS, e.id + ".req");
      for (const o of [c.ok, c.fail].filter(Boolean)) closed(o, OUTCOME, e.id);
      for (const fx of branches(c)) {
        closed(fx, FX_KEYS, e.id + ".fx");
        if (fx.follow) assert.ok(ids.includes(fx.follow.id), e.id + " follow " + fx.follow.id);
        if (fx.mod) assert.ok(MOD_KEYS.includes(fx.mod.key), e.id + " mod " + fx.mod.key);
        if (fx.end) assert.ok(endings.includes(fx.end));
        if (fx.item) assert.ok(C.items.some((i) => i.id === fx.item));
      }
    }
  }
  assert.deepEqual(JSON.parse(JSON.stringify(C)), C, "content must be data only");
});

test("content lint: background rules, trait and item mods, endings and report fx use closed keys", () => {
  const conds = (w) => (Array.isArray(w) ? w : [w]);
  for (const b of C.backgrounds) closed(b.rules || {}, RULE_KEYS, b.id + ".rules");
  for (const x of C.traits.concat(C.items)) {
    closed(x.mods || {}, MOD_KEYS, x.id + ".mods");
    if (x.onBuy) closed(x.onBuy, FX_KEYS, x.id + ".onBuy");
    if (x.wears) assert.ok(Number.isInteger(x.wears) && x.wears > 0 && x.wornOut, x.id + " needs whole wears and a wornOut line");
    assert.ok(!x.wears || !x.monthly, x.id + " cannot be both a subscription and wearing");
  }
  for (const [flagName, m] of Object.entries(C.flagMods)) closed(m, MOD_KEYS, flagName);
  for (const e of C.endings) for (const c of conds(e.when || {})) closed(c, COND_KEYS, e.id + ".when");
  for (const e of C.endings.filter((x) => x.kind === "fail")) assert.ok(e.when, e.id + " needs a when");
  for (const [style, fx] of Object.entries(C.reports.fx)) assert.ok(C.reports.styles.some((s) => s.id === style), "report fx for " + style);
  for (const s of C.reports.styles) assert.ok(C.reports.fx[s.id], "report fx missing for " + s.id);
  for (const k of ["ambitionBonus", "failPenalty", "quitPenalty", "publishedEach", "skelEach", "hoursPerPoint", "netWorthClamp"]) assert.ok(C.score[k] !== undefined, "score." + k);
});

test("effect floor: every choice has one significant branch", () => {
  for (const e of C.events) for (const c of e.choices) assert.ok(branches(c).some(significant), `${e.id}: "${c.label}"`);
});

test("every follow-up event can be reached from some choice", () => {
  const targets = new Set(C.events.flatMap((e) => e.choices.flatMap(branches)).filter((fx) => fx.follow).map((fx) => fx.follow.id));
  for (const e of C.events.filter((x) => x.tags.includes("follow"))) assert.ok(targets.has(e.id) || ["skeleton_surfaces", "low_month", "please_elaborate", "last_chance"].includes(e.id), e.id + " is unreachable");
});

test("no non-reserve line dominates another in its table", () => {
  for (const fleet of ["SH", "LH"]) {
    const t = C.lines.filter((l) => l.fleet === fleet);
    const v = (l) => [l.payMult, -l.fat, l.slots, l.morale, -l.pop];
    for (const a of t) for (const b of t) {
      if (a === b) continue;
      const x = v(a), y = v(b);
      assert.ok(!(x.every((n, i) => n >= y[i]) && x.some((n, i) => n > y[i])), `${a.id} dominates ${b.id}`);
    }
  }
});

test("engine.js stays pure: no Math.random, Date or document", () => {
  const src = fs.readFileSync(path.join(__dirname, "engine.js"), "utf8").replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "");
  assert.ok(!/Math\.random|\bDate\b|\bdocument\b/.test(src));
});

// ---------------------------------------------------------------- round 2
test("quitting is penalised: no ambition, -300 score, no flying hours in the flash", () => {
  const base = toMonth("q1");
  base.queue = [];
  base.event = null;
  base.position = "M-SH-CPT";
  base.ambition = "left_seat";
  const end = (quit) => { const t = clone(base); if (quit) t.flags.quit = 1; E._internals.finish(t); return E.result(t); };
  const stay = end(false), left = end(true);
  assert.equal(stay.ambition.met, true);
  assert.equal(left.ambition.met, false);
  assert.equal(stay.score - left.score, 500 + 300);

  const flash = clone(base);
  flash.phase = "FLASH"; flash.flags.quit = 1; flash.skipYears = 10; flash.age = 40;
  const hours = flash.hours;
  assert.deepEqual(E.getView(flash).actions, [{ t: "skip", setting: "home" }]);
  assert.equal(E.act(flash, { t: "skip", setting: "home" }).state.hours, hours);
});

test("retirement flash offers a real trade-off, or a single option for quitters", () => {
  const f = clone(toMonth("fl"));
  f.phase = "FLASH"; f.event = null; f.queue = []; f.skipYears = 5;
  assert.deepEqual(E.getView(f).actions.map((a) => a.setting), ["grind", "home"]);
});

test("fail states are announced in view warnings before they arrive", () => {
  const s = toPhase("PAYSLIP");
  const warn = (patch) => E.getView(Object.assign(clone(s), patch)).warnings.map((w) => w.text).join(" ");
  assert.match(warn({ home: 20, partner: "partnered" }), /HOME 20.*spreadsheet/);
  assert.match(warn({ home: 20, partner: "single" }), /Ghost/);
  assert.match(warn({ morale: 20 }), /MORALE/);
  assert.match(warn({ health: 20 }), /HEALTH/);
  assert.match(warn({ file: 20 }), /FILE/);
  assert.match(warn({ simFails: 1 }), /SIM/);
  assert.match(warn({ fatigue: 92 }), /FATIGUE/);
  assert.equal(warn({ home: 80, morale: 80, health: 80, file: 80, fatigue: 30, simFails: 0, cash: 5000 }), "");
});

test("random runs that fail were warned on the last roster before the end", () => {
  const need = { ghost: /HOME/, burnout: /MORALE/, fired: /FILE|SIM/, bankrupt: /CASH/, grounded: /HEALTH|MEDICAL/ };
  let fails = 0, warned = 0;
  for (let i = 0; i < 200; i++) {
    const r = rng("warn" + i);
    let s = E.newGame("w" + i), recent = [];
    while (!E.isOver(s)) {
      const v = E.getView(s);
      recent.push(v.warnings.map((w) => w.text).join(" "));
      if (recent.length > 12) recent.shift();
      s = E.act(s, v.actions[Math.floor(r() * v.actions.length)]).state;
    }
    const id = s.ending;
    if (need[id]) { fails++; if (need[id].test(recent.join(" "))) warned++; }
  }
  assert.ok(fails > 20, "enough fails sampled");
  assert.ok(warned / fails >= 0.9, `warned ${warned}/${fails}`);
});

test("choice.out, outOk and outFail text reaches the act log", () => {
  const plain = (s) => typeof s === "string" && !s.includes("{");
  const asEvent = (e) => ({ id: e.id, who: null, resolved: false, outcome: null, rk: 0, kind: "e", own: false });
  const logOf = (e, i, seed) => {
    const s = clone(toMonth(seed));
    s.event = asEvent(e);
    s.queue = [];
    return E.act(s, { t: "choose", i: shown(s, i) }).log.join(" ");
  };
  const ev = C.events.find((e) => !e.cast && e.choices.some((c) => !c.roll && plain(c.out)));
  const i = ev.choices.findIndex((c) => !c.roll && plain(c.out));
  assert.ok(logOf(ev, i, "out").includes(ev.choices[i].out));

  const rolled = C.events.find((e) => !e.cast && e.choices.some((c) => c.roll && c.roll.p === undefined && plain(c.outOk) && plain(c.outFail)));
  const k = rolled.choices.findIndex((c) => c.roll && c.roll.p === undefined && plain(c.outOk) && plain(c.outFail));
  const c = rolled.choices[k];
  const logs = Array.from({ length: 60 }, (_, n) => logOf(rolled, k, "roll" + n));
  assert.ok(logs.some((l) => l.includes(c.outOk)), "outOk shown");
  assert.ok(logs.some((l) => l.includes(c.outFail)), "outFail shown");
});

test("auto-filed report jokes do not repeat within a run", () => {
  const seen = [];
  const r = rng("j3");
  let s = E.newGame("jk", OPTS);
  for (let i = 0; i < 400 && !E.isOver(s); i++) {
    const acts = E.getView(s).actions.filter((x) => x.to !== "quit" && x.id !== "porsche");
    const res = E.act(s, acts[Math.floor(r() * acts.length)]);
    s = res.state;
    seen.push(...res.log.filter((l) => /^#[\d,]+ /.test(l)).map((l) => l.replace(/^#[\d,]+ /, "")));
  }
  assert.ok(seen.length >= 4, "the report line shows on about one roster in three");
  assert.equal(new Set(seen).size, seen.length);
  assert.equal(new Set(s.jokesUsed).size, s.jokesUsed.length);
});

test("the bunk story is reachable from the stage-1 positioning line", () => {
  let hits = 0;
  for (let i = 0; i < 80; i++) {
    const s = E.newGame("bf" + i, Object.assign({ absurdity: 3 }, OPTS));
    s.sheet = ["ferry", "reserve"]; s.coSen = 100; s.fatigue = 55;
    const m = E.act(s, E.parseMove("bid ferry")).state;
    if (m.award.id === "ferry" && (m.queue.includes("berth_snore") || m.event.id === "berth_snore")) hits++;
  }
  assert.ok(hits >= 5, "berth_snore drawn " + hits + "/80");
});

test("junior pilots always have an EVEN line at the first-choice rank", () => {
  for (const { id: pos } of C.positions) {
    for (let i = 0; i < 30; i++) {
      const s = E.newGame("ev" + i, OPTS);
      s.position = pos; s.coSen = C.positions.find((p) => p.id === pos).floor + 5;
      E._internals.enterBid(s);
      assert.ok(E.getView(s).bid.lines.some((l) => l.id !== "reserve" && l.badges[0] !== "DREAM ON" && l.badges[0] !== "LONG SHOT"), `${pos} seed ${i}`);
    }
  }
});

// ---------------------------------------------------------------- round 3a regressions
test("confessing the skeletons costs 1.5 file for each skeleton, capped at 30", () => {
  const confess = (skel) => {
    const t = clone(toMonth("sk"));
    t.queue = []; t.skel = skel; t.file = 60;
    t.event = { id: "skeleton_surfaces", who: null, resolved: false, outcome: null, rk: 0, kind: "e", own: false };
    return E.act(t, { t: "choose", i: shown(t, 0) }).state;
  };
  assert.equal(confess(8).file, 60 - 12);
  assert.equal(confess(8).skel, 0);
  assert.equal(confess(14).file, 60 - 21);
  assert.equal(confess(40).file, 60 - 30);
});

test("a background that starts at stage 2 still picks an ambition before its first bid", () => {
  let s = E.newGame("g1", { unlocked: ["gulfreturnee"] });
  s = E.act(s, E.parseMove("bg gulfreturnee")).state;
  s = E.act(s, { t: "trait", id: s.offer.perks[0] }).state;
  assert.equal(s.phase, "AMBITION");
  s = E.act(s, { t: "amb", id: "left_seat" }).state;
  assert.equal(s.phase, "BID");
  assert.equal(s.stage, 2);
  assert.equal(s.ambition, "left_seat");
});

test("absurdity is rounded into 1-3, and the default is 2, so no value soft-locks the bid", () => {
  const cases = [[1.5, 2], [4, 3], [0, 1], ["x", 2], [undefined, 2], [NaN, 2], [3, 3]];
  for (const [abs, want] of cases) {
    const s = E.newGame("a1", Object.assign({ absurdity: abs }, OPTS));
    assert.equal(s.absurdity, want, String(abs));
    assert.doesNotThrow(() => E.act(s, E.parseMove("bid reserve")));
  }
});

const run = (script, ...args) => require("node:child_process").spawnSync(process.execPath, [path.join(__dirname, script), ...args], { encoding: "utf8" });

test("sim.js rejects an unknown policy and a non-positive --n with a clear error", () => {
  const bad = run("sim.js", "--policy", "nosuch");
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /unknown policy "nosuch"/);
  const zero = run("sim.js", "--n", "0", "--check");
  assert.notEqual(zero.status, 0);
  assert.match(zero.stderr, /--n must be a positive integer/);
});

test("cli.js reports an illegal move as ILLEGAL", () => {
  const r = run("cli.js", "--seed", "1", "--moves", "bg nosuch");
  assert.equal(r.status, 2);
  assert.match(r.stdout, /^ILLEGAL move 1/);
});

test("formatMove is the inverse of parseMove for every action reached in play", () => {
  const seen = new Set();
  for (let i = 0; i < 8; i++) {
    const r = rng("fm" + i);
    let s = E.newGame("fm" + i);
    while (!E.isOver(s)) {
      const v = E.getView(s);
      for (const a of v.actions) { assert.deepEqual(E.parseMove(E.formatMove(a)), a); seen.add(a.t); }
      s = E.act(s, v.actions[Math.floor(r() * v.actions.length)]).state;
    }
  }
  const multi = { t: "bid", prefs: ["a", "b"], favour: 2 };
  assert.deepEqual(E.parseMove(E.formatMove(multi)), multi);
  assert.equal(seen.size, 13);
});

test("the result lists the backgrounds an ending unlocks and whether it was a failure", () => {
  const end = (id) => { const t = clone(toMonth("un")); t.queue = []; t.event = null; t.ending = id; E._internals.finish(t); return E.result(t); };
  assert.deepEqual(end("fired").unlocks, ["returner"]);
  assert.equal(end("fired").ending.kind, "fail");
  assert.deepEqual(end("gulf").unlocks, ["gulfreturnee"]);
  assert.deepEqual(end("legend").unlocks, ["dynasty"]);
  assert.deepEqual(end("lifer").unlocks, []);
  assert.equal(end("lifer").ending.kind, "end");
});

// ---------------------------------------------------------------- round 3b
test("every failed run was warned in the view before the fatal action", () => {
  let fails = 0;
  for (let i = 0; i < 400; i++) {
    const r = rng("warn3b" + i);
    let s = E.newGame("w3" + i), prevWarn = [];
    while (!E.isOver(s)) {
      const v = E.getView(s);
      const next = E.act(s, v.actions[Math.floor(r() * v.actions.length)]).state;
      if (E.isOver(next) && E.result(next).ending.kind === "fail") { fails++; assert.ok(v.warnings.length > 0, `seed ${i}: ${next.ending} with no warning in the view before`); }
      s = next;
    }
  }
  assert.ok(fails > 40, "enough fails sampled: " + fails);
});

test("choice display order is shuffled deterministically, so position carries no signal", () => {
  const ev = C.events.find((e) => e.id === "crew_meals") || C.events.find((e) => e.choices.length === 3 && !e.cast);
  const orderAt = (seed) => { const s = clone(toMonth(seed)); s.event = { id: ev.id, who: null, resolved: false, outcome: null, rk: 0, kind: "e", own: false }; return E.getView(s).month.event.choices.map((c) => c.k); };
  assert.deepEqual(orderAt("sh1"), orderAt("sh1"));
  const firsts = Array.from({ length: 90 }, (_, n) => orderAt("sh" + n)[0]);
  for (let k = 0; k < ev.choices.length; k++) assert.ok(firsts.filter((x) => x === k).length >= 15, "content choice " + k + " shown first too rarely");
});

test("a single event cannot take cash from above the warning line straight to bankruptcy", () => {
  const t = clone(toMonth("boat"));
  t.queue = []; t.cash = -5000;
  t.event = { id: "retirement_plan", who: null, resolved: false, outcome: null, rk: 0, kind: "e", own: false };
  const next = E.act(t, { t: "choose", i: shown(t, 1) }).state;
  assert.notEqual(next.ending, "bankrupt");
  assert.ok(next.cash >= -15000);
});

test("bunk text follows the line: deadhead on positioning, crew rest on long haul", () => {
  const ev = C.events.find((e) => e.id === "berth_snore");
  const textOn = (position, award, n) => {
    const s = clone(toMonth("bt"));
    s.position = position; s.award = Object.assign({}, s.award, { id: award }); s.queue = [];
    s.evCount = { berth_snore: n };
    s.event = { id: ev.id, who: s.cast.find((m) => m.slot === "captain").id, resolved: false, outcome: null, rk: 0, kind: "e", own: false };
    return E.getView(s).month.event.text;
  };
  for (let n = 1; n <= 4; n++) assert.ok(textOn("X-SH-FO", "ferry", n).includes("deadheading"), "positioning line shows only the deadhead text");
  for (let n = 1; n <= 4; n++) assert.ok(!textOn("M-LH-FO", "tokyo", n).includes("deadheading"), "long haul never shows the deadhead text");
});

test("the divorce settlement is logged once in the logbook, with its own short entry", () => {
  const t = afterPayday((x) => { x.home = 0; x.partner = "partnered"; x.cash = 10000; x.flags.last_chance = 1; });
  assert.deepEqual(t.logbook.filter((l) => /Settlement/.test(l)), [C.strings.settlementLog]);
  assert.notEqual(C.strings.settlementLog, C.strings.divorce);
});

test("cli.js prints view warnings as ALERT lines and the bid legend", () => {
  let found = null;
  for (let n = 0; n < 30 && !found; n++) {
    const r = rng("cliwarn" + n);
    let s = E.newGame("cliw" + n), moves = [];
    while (!E.isOver(s) && !E.getView(s).warnings.length) {
      const acts = E.getView(s).actions, a = acts[Math.floor(r() * acts.length)];
      moves.push(E.formatMove(a)); s = E.act(s, a).state;
    }
    if (!E.isOver(s)) found = { seed: "cliw" + n, moves };
  }
  assert.ok(found, "reached a warning");
  assert.match(run("cli.js", "--seed", found.seed, "--moves", found.moves.join("; ")).stdout, /!+ (ADVISORY|WARNING|FINAL WARNING) /);
  assert.match(run("cli.js", "--seed", "1", "--moves", "bg selfsponsored; trait " + E.newGame("1", { background: "selfsponsored" }).offer.perks[0]).stdout, /ODDS: 1st choice/);
});

test("once-per-run events fire at most once, and the logbook never repeats a line", () => {
  const once = C.events.filter((e) => ["discretion_heraklion", "kid_news", "berth_fart"].includes(e.id));
  assert.equal(once.length, 3);
  for (const e of once) assert.equal(e.once, true, e.id);
  for (let i = 0; i < 120; i++) {
    const { s } = randomRun(i + 500, 3);
    assert.equal(new Set(s.logbook).size, s.logbook.length, "logbook repeats in run " + i);
    for (const e of once) assert.ok((s.evCount[e.id] || 0) <= 1, `${e.id} fired ${s.evCount[e.id]}x`);
  }
});

test("the action guard keeps a bar above the fail line, and never outlives the action", () => {
  const F = require("./format.js");
  const s = clone(toMonth("grd"));
  s.home = 40;
  s.guard = { home: true };
  F.applyFx(s, { home: -80 });
  assert.equal(s.home, 1);
  delete s.guard;
  F.applyFx(s, { home: -80 });
  assert.equal(s.home, 0);
  const p = toPhase("PAYSLIP");
  assert.equal("guard" in E.act(p, E.getView(p).actions.find((a) => a.t === "off")).state, false);
});

test("a bid shows what each choice needed and what was rolled", () => {
  for (let i = 0; i < 30; i++) {
    const s = bidWith(["hoover", "ski", "reserve"], (x) => { x.coSen = 50; }, "bid hoover ski", "roll" + i);
    const rolls = s.log.filter((l) => /needed <= \d+, rolled \d+/.test(l)).map((l) => l.match(/needed <= (\d+), rolled (\d+)/).slice(1).map(Number));
    assert.ok(rolls.length >= 1 && rolls.length <= 2);
    const [needed, rolled] = rolls[rolls.length - 1];
    const won = s.award.id !== "reserve";
    if (rolls.length === 2) assert.ok(rolls[0][1] >= rolls[0][0], "a fallback is only tried after a miss");
    if (won) assert.ok(rolled <= needed); else assert.ok(rolls.every(([n, r]) => r >= n));
  }
});

test("a crash is announced before the payslip, and ambitions say the next concrete step", () => {
  const m = clone(toMonth("crashw"));
  m.traits = []; m.fatigue = 61;
  const warns = (st) => E.getView(st).warnings.map((w) => w.text).join(" ");
  assert.match(warns(Object.assign(clone(m), { fatigue: 61, award: Object.assign({}, m.award, { fat: 10 }) })), /CRASH AHEAD/);
  assert.doesNotMatch(warns(Object.assign(clone(m), { fatigue: 20, award: Object.assign({}, m.award, { fat: 10 }) })), /CRASH/);
  const b = E.newGame("crashb", OPTS); b.traits = []; b.fatigue = 55;
  assert.match(warns(b), /FATIGUE 55/);

  const a = clone(toMonth("amb")); a.ambition = "left_seat";
  const needs = E.getView(a).header.ambition.needs;
  assert.match(needs[0], /^Next: .*still needs .*HOURS/);
  a.position = "M-SH-CPT";
  assert.match(E.getView(a).header.ambition.needs[0], /In position/);
  a.ambition = "home_dinner";
  assert.match(E.getView(a).header.ambition.needs[0], /HOME 70\+ at retirement \(now \d+\)/);
});

test("warnings are tiered by distance to the fail line, and the end card has a score breakdown", () => {
  const s = toPhase("PAYSLIP");
  const tier = (patch) => E.getView(Object.assign(clone(s), patch)).warnings.find((w) => /^HOME/.test(w.text));
  assert.equal(tier({ home: 25 }).tier, 1);
  assert.equal(tier({ home: 12 }).tier, 2);
  assert.equal(tier({ home: 3 }).tier, 3);
  assert.equal(E.getView(Object.assign(clone(s), { simFails: 2 })).warnings.find((w) => /^SIM/.test(w.text)).tier, 3);
  const { s: end } = randomRun(7, 2);
  const r = E.result(end);
  assert.equal(r.breakdown.reduce((a, p) => a + p.points, 0), r.score);
  assert.ok(r.breakdown.every((p) => p.label && Number.isInteger(p.points)));
});

test("the days-off menu is the four core picks plus one extra", () => {
  const core = C.picks.filter((p) => p.core).map((p) => p.id);
  assert.deepEqual(core, ["sleep", "home", "study", "hustle"]);
  const extras = new Set();
  for (let i = 0; i < 40; i++) {
    const p = toPhase("PAYSLIP", "off" + i);
    const offered = E.getView(p).actions.filter((a) => a.t === "off").map((a) => a.pick);
    assert.equal(offered.length, 5);
    assert.equal(new Set(offered).size, 5);
    for (const id of core) assert.ok(offered.includes(id), id + " missing");
    offered.filter((id) => !core.includes(id)).forEach((id) => extras.add(id));
    assert.equal(E.getView(p).payslip.picks.length, 5);
    assert.throws(() => E.act(p, { t: "off", pick: C.picks.map((x) => x.id).find((id) => !offered.includes(id)) }), /illegal/);
  }
  assert.ok(extras.size >= 3, "the extra slot should vary: " + [...extras]);
});

test("skip settings carry a description and a preview of what the years do", () => {
  const k = toPhase("SKIP");
  const v = E.getView(k).skip;
  for (const x of v.settings) { assert.ok(x.desc); assert.match(x.preview, /^After \d+ years?: cash /); }
});

// ---------------------------------------------------------------- round 5
test("days off always offer home, sleep and study whatever the state", () => {
  for (let i = 0; i < 60; i++) {
    const m = clone(toMonth("must" + i)); m.queue = []; m.traits = [];
    m.home = 5 + (i % 24); m.fatigue = 66 + (i % 30); m.partner = i % 2 ? "single" : "partnered";
    E._internals.payday(m);
    if (E.isOver(m)) continue;
    const offered = E.getView(m).actions.filter((a) => a.t === "off").map((a) => a.pick);
    if (m.fatigue > 65) assert.ok(offered.includes("sleep"), "sleep missing at fatigue " + m.fatigue);
    if (m.home < 30) assert.ok(offered.includes("home"), "home missing at home " + m.home);
    assert.ok(offered.includes("study"), "study missing before a check");
  }
});

test("board and sim results are announced in the outcome line", () => {
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    const m = clone(toMonth("verdict" + i)); m.queue = ["sim_check"];
    E._internals.advance(m);
    const c = E.getView(m).month.event.choices.find((x) => x.badge);
    const out = E.act(m, { t: "choose", i: c.i }).log.join(" ");
    const mm = /SIM CHECK: (PASSED|FAILED)/.exec(out);
    assert.ok(mm, "no verdict in: " + out);
    seen.add(mm[1]);
  }
  assert.equal(seen.size, 2);
});

test("reserve on the bid sheet shows its call-out fatigue range, not +0", () => {
  const v = E.getView(E.newGame("resv", OPTS));
  const r = v.bid.lines.find((l) => l.id === "reserve");
  assert.match(r.fatText, /about \+19 \(call-outs: \+5 to \+30\)/);
  assert.equal(v.header.seniority.label, "SENIORITY");
  assert.ok(v.header.seniority.text);
});

test("positioning: capped at one award per stage, and the passenger sees no crew-decision events", () => {
  const s = E.newGame("ferry1", OPTS);
  for (let i = 0; i < 30; i++) {
    const t = clone(s); t.ferryStage = t.stage; t.rng += i;
    E._internals.enterBid(t);
    assert.ok(!t.sheet.includes("ferry"));
  }
  const m = clone(toMonth("ferry2"));
  m.award = { id: "ferry", tags: ["sh", "position", "layover"], slots: 2, fat: 18, hours: 40, payMult: 0.75, morale: 0 };
  for (let i = 0; i < 80; i++) {
    m.rng += 7919;
    const id = E._internals.drawEvent(m, m.award.tags);
    if (!id) continue;
    const e = C.events.find((x) => x.id === id);
    assert.ok(e.tags.includes("position") || e.tags.includes("layover"), id + " is a crew decision");
  }
  assert.ok(C.events.find((e) => e.id === "downturn").once);
});

test("health sinks with age, fatigue and long-haul nights", () => {
  const m = clone(toMonth("hp")); m.queue = []; m.traits = [];
  m.health = 100; m.fatigue = 60; m.age = 50; m.turn = 4;
  E._internals.payday(m);
  assert.ok(m.health < 100, "health stayed " + m.health);
});

test("every commentary pool has a live hook and every hook has a pool", () => {
  const hooks = E._internals.HOOKS.slice().sort(), pools = Object.keys(C.commentary).sort();
  assert.deepEqual(hooks, pools);
});

test("each resolved choice yields a commentary line, without repeating inside a pool until it is exhausted", () => {
  const seen = {};
  for (let k = 0; k < 40; k++) {
    let s = toPhase("PAYSLIP", "story" + k);
    const id = E.getView(s).payslip.picks[0].id, key = "off." + id;
    s = E.act(s, { t: "off", pick: id }).state;
    assert.equal(s.story.length, 1, key);
    assert.equal(E.getView(s).story[0], s.story[0]);
  }
  let s = toPhase("PAYSLIP", "repeat1");
  const lines = [];
  for (let k = 0; k < 4; k++) {
    s = toPhase("PAYSLIP", "repeat1");
    s.said = { "pay.debt": lines.map((l) => C.commentary["pay.debt"].findIndex((x) => (x.text || x) === l)) };
    s.cash = 5000; s.debt = 5000;
    const out = E.act(s, { t: "pay", amount: 100 }).state.story[0];
    assert.ok(!lines.includes(out));
    lines.push(out);
  }
});

test("the stage-end board offers a human name and keeps the position code for the explain chip", () => {
  const s = randomRun("boss1", 3, (st) => st.event && st.event.id === "boss").s;
  const labels = E.getView(s).month.event.choices.map((c) => c.label);
  assert.ok(labels.some((l) => /^Apply: .+ \([XM]-(SH|LH)-(FO|CPT)\)$/.test(l)), labels.join(" | "));
});

test("the briefing's crash number comes from the engine's config", () => {
  const s = toPhase("PAYSLIP");
  const slots = (f) => E.getView(Object.assign(clone(s), { fatigue: f, traits: [], items: [] })).payslip.crash.slots;
  assert.equal(slots(C.pacing.crashAt - 1) + 1, slots(C.pacing.crashAt));
});

test("glossary: every entry has text, match forms are unique, and the UI's header keys exist", () => {
  const seen = {};
  for (const [k, e] of Object.entries(C.glossary)) {
    assert.ok(e.title && e.text, k);
    for (const m of e.match || []) { assert.equal(seen[m], undefined, `${m} is matched by ${seen[m]} and ${k}`); seen[m] = k; }
  }
  for (const k of ["fat", "hp", "home", "mor", "file", "cash", "debt", "gw", "prep", "checkin", "seniority", "fairness", "poscode", "haul", "notam", "v1", "opc", "radome", "deferred"]) assert.ok(C.glossary[k], k);
  for (const m of ["MEL", "APU", "FDM", "PA", "FAT", "Fatigue"]) assert.ok(seen[m], m);
});

const poolLines = (key) => C.commentary[key].map((l) => E.fillNames(C.families[0].id, l.text || l));
const inPool = (key, line) => poolLines(key).includes(line);

test("a roster with every free day lost to a crash, or none, never gets a day-off line from a chosen pick", () => {
  for (let k = 0; k < 20; k++) {
    const base = toPhase("PAYSLIP", "noff" + k);
    const id = E.getView(base).payslip.picks[0].id;
    const crashed = Object.assign(clone(base), { fatigue: 100 });
    crashed.award.slots = 2; crashed.award.id = "x";
    const c = E.act(crashed, { t: "off", pick: id }).state.story[0];
    assert.ok(inPool("off.crashed", c), "crash: " + c);
    const partial = Object.assign(clone(base), { fatigue: 100 });
    partial.award.slots = 3; partial.award.id = "x";
    const p = E.act(partial, { t: "off", pick: id }).state.story[0];
    assert.ok(inPool("off." + id, p), "a crash that leaves a free day still gets the pick's line: " + p);
    const none = clone(base); none.fatigue = 0; none.award.slots = 0; none.award.id = "x";
    const n = E.act(none, { t: "off", pick: id }).state.story[0];
    assert.ok(inPool("off.none", n), "0 free days: " + n);
  }
});

test("partner lines are never shown to a single player", () => {
  const partnerOnly = [];
  for (const [key, pool] of Object.entries(C.commentary)) for (const l of pool) if (l.when && l.when.partner && !l.when.partner.some((p) => p !== "partnered")) partnerOnly.push(l.text);
  assert.ok(partnerOnly.length > 5);
  for (let k = 0; k < 12; k++) {
    const r = rng("single" + k);
    let s = E.newGame("sg" + k, { absurdity: 2 });
    s.partner = "single";
    for (let n = 0; n < 300 && !E.isOver(s); n++) {
      const v = E.getView(s);
      s = E.act(s, v.actions[Math.floor(r() * v.actions.length)]).state;
      for (const l of s.story.concat(s.monthEnd || [])) assert.ok(!partnerOnly.includes(l), l);
    }
  }
});

test("bid.longshot only follows a first-choice win at under 50% odds", () => {
  let longs = 0, evens = 0;
  for (let k = 0; k < 400; k++) {
    const s = E.newGame("ls" + k, OPTS), v = E.getView(s);
    const a = v.actions.filter((x) => x.t === "bid" && x.prefs[0] !== "reserve")[k % 5] || v.actions[0];
    const r = E.act(s, a);
    const m = /needed <= (\d+), rolled (\d+)/.exec(r.log[0]);
    if (!m || !(+m[2] < +m[1]) || r.state.award.id !== a.prefs[0]) continue;
    const line = r.state.story[0];
    if (inPool("bid.longshot", line)) { longs++; assert.ok(+m[1] < 50, r.log[0]); }
    if (inPool("bid.won", line)) { evens++; assert.ok(+m[1] >= 50, r.log[0]); }
  }
  assert.ok(longs > 0 && evens > 0, `${longs} ${evens}`);
});

test("the month's summary is its own field, not part of the reaction to the last choice", () => {
  const s = toPhase("PAYSLIP", "mend");
  const v = E.getView(s);
  assert.ok(["roster.good", "roster.end", "roster.bad"].some((k) => inPool(k, v.monthEnd)), v.monthEnd);
  assert.ok(!["roster.good", "roster.end", "roster.bad"].some((k) => v.story.some((l) => inPool(k, l))));
});

test("the board's underprepared line only shows below PREP 2", () => {
  const boss = C.events.find((e) => e.id === "boss_test"), c = boss.choices[1];
  assert.ok(c.outFailStudied && !/underprepared/.test(c.outFailStudied));
});

test("each airline family resolves every placeholder and never shows another family's names", () => {
  const others = (f) => C.families.filter((x) => x.id !== f.id).flatMap((x) => [x.main, x.low]);
  for (const f of C.families) {
    const seen = [];
    randomRun(f.id, 3, null, { start: E.replay("fam1", { absurdity: 3 }, ["fam " + f.id]), pick: (acts, r) => anyAction(notShopping(acts), r),
      onStep: (v, out) => seen.push(JSON.stringify(v), JSON.stringify([out.log, out.state.story])) });
    const all = seen.join("");
    assert.doesNotMatch(all, NAME_RE, f.id);
    assert.match(all, new RegExp(f.low), f.id);
    for (const name of others(f)) assert.ok(!all.includes(name), `${f.id} run shows ${name}`);
  }
  assert.doesNotMatch(JSON.stringify(E.getView(E.newGame("x", { family: "lufthastig" }))), /Frousse|Transavachi/);
});

test("the family move is optional, so older move lists keep their default family", () => {
  const withFam = E.replay("fam2", {}, ["fam frousse", "bg bonded"]), without = E.replay("fam2", {}, ["bg bonded"]);
  assert.equal(withFam.family, without.family);
  assert.equal(withFam.rng, without.rng);
});

test("the reserve award only claims a fairness point when it was given", () => {
  const lose = (karma) => { let s = E.newGame("res1", OPTS); s.karma = karma;
    const bid = E.getView(s).actions.find((a) => a.t === "bid" && a.prefs[0] !== "reserve" && a.favour === 0);
    for (let i = 0; i < 60; i++) { const t = structuredClone(s); t.rng = i * 7919 + 1; const r = E.act(t, bid); if (r.log.some((l) => /RESERVE/.test(l))) return r.log.join(" "); }
    return ""; };
  assert.match(lose(0), /FAIRNESS POINTS \+1/);
  const full = lose(C.pacing.fairnessMax);
  assert.match(full, /RESERVE/);
  assert.doesNotMatch(full, /POINTS \+1/);
});

const P = require("./printer.js");
const bidRun = (picks, won, n = 210, of = 420) => P.describe({ prefs: Array.from({ length: picks }, (_, i) => "p" + i), awardId: won < 0 ? "reserve" : "p" + won, awardName: won < 0 ? "Reserve" : "p" + won,
  names: (id) => id, n, of, turn: 3, seed: "s", fair: true }, E.cyrb53);
// A slip as the page builds it: two header lines, the bid rows, then `rest` lines of narrative and small print.
const slip = (rows, rest) => [{ wait: "line" }, { wait: "line" }, ...rows.map((r) => ({ wait: r.stamp ? "check" : "line", stamp: !!r.stamp })), { wait: "nar" }, ...Array.from({ length: rest }, () => ({ wait: "line" }))];

test("a bid slip lists the taken lines in order, then the award, then the lines it never needed", () => {
  const rows = P.rows(bidRun(4, 2));
  assert.deepEqual(rows.map((r) => r.label), ["P0", "P1", "P2", "P3"]);
  assert.match(rows[0].stamp, /^TAKEN by No\. \d{4}$/);
  assert.match(rows[1].stamp, /^TAKEN by No\. \d{4}$/);
  assert.deepEqual([rows[2].stamp, rows[2].ok], ["AWARDED", true]);
  assert.deepEqual([rows[3].stamp, rows[3].status], [undefined, "NOT NEEDED"]);
});

test("a bid that gets nothing on its list is stamped reserve, with the fairness point only when it was given", () => {
  const rows = P.rows(bidRun(2, -1));
  assert.deepEqual(rows.map((r) => r.label), ["P0", "P1", "RESERVE"]);
  assert.equal(rows[2].stamp, "AWARDED +1 FAIRNESS");
  assert.equal(P.rows({ ...bidRun(2, -1), fair: false })[2].stamp, "AWARDED");
  assert.equal(P.rows(bidRun(2, -1, 1)).some((r) => /TAKEN by No/.test(r.stamp || "")), false, "nobody ranks above No. 1");
});

test("a stamp lands only on a line that has one, after its line has fed out", () => {
  const lines = slip(P.rows(bidRun(3, 1)), 4), { steps } = P.plan(lines, P.paceFor("normal", true));
  steps.forEach((s, i) => {
    assert.equal(s.stampAt != null, !!lines[i].stamp, `line ${i}`);
    if (s.stampAt != null) assert.ok(s.stampAt >= s.at + s.feed, `line ${i} stamps before it prints`);
    if (i) assert.ok(s.at > steps[i - 1].at, "lines print in order");
  });
});

test("a Normal bid slip prints in 3.5 to 5.5 s, however many picks and lines it has", () => {
  for (let picks = 1; picks <= 3; picks++) for (const won of [-1, 0, picks - 1]) for (const rest of [0, 6, 60]) {
    const { total } = P.plan(slip(P.rows(bidRun(picks, won)), rest), P.paceFor("normal", true));
    assert.ok(total >= 3500 && total <= 5500, `picks=${picks} won=${won} rest=${rest}: ${total} ms`);
  }
});

test("other Normal slips print within 3 s, and Fast is quicker than Normal", () => {
  for (const rest of [1, 8, 80]) for (const stamp of [false, true]) {
    const lines = [{ wait: "line" }, { wait: "nar" }, ...Array.from({ length: rest }, () => ({ wait: "line" })), ...(stamp ? [{ wait: "check", stamp: true }] : [])];
    const normal = P.plan(lines, P.paceFor("normal", false)).total, fast = P.plan(lines, P.paceFor("fast", false)).total;
    assert.ok(normal <= 3000, `rest=${rest}: ${normal} ms`);
    assert.ok(fast < normal, `rest=${rest}: fast ${fast} vs normal ${normal}`);
  }
  const bid = slip(P.rows(bidRun(3, 2)), 6);
  assert.ok(P.plan(bid, P.paceFor("fast", true)).total < P.plan(bid, P.paceFor("normal", true)).total);
});

test("a bid with Reserve ranked first cannot fail, so its slip prints at the pace of any other slip", () => {
  const run = P.describe({ prefs: ["reserve", "p1"], awardId: "reserve", awardName: "Reserve", names: (id) => id, n: 210, of: 420, turn: 3, seed: "s", fair: false }, E.cyrb53);
  assert.deepEqual(P.rows(run).map((r) => [r.label, r.stamp || r.status]), [["RESERVE", "AWARDED"], ["P1", "NOT NEEDED"]]);
  const lines = slip(P.rows(run), 6);
  assert.deepEqual(P.plan(lines, P.paceFor("normal", run)), P.plan(lines, P.paceFor("normal", false)));
  assert.ok(P.plan(lines, P.paceFor("normal", bidRun(1, 0))).total >= 3500, "a first pick that could have failed keeps its suspense");
});

test("printing Off takes no time at all", () => {
  const { steps, total } = P.plan(slip(P.rows(bidRun(3, 2)), 6), P.paceFor("off", true));
  assert.equal(total, 0);
  assert.ok(steps.every((s) => s.at === 0 && s.feed === 0 && (s.stampAt == null || s.stampAt === 0)));
});

test("every cast member has a four-line bio in the file-card format, in the game's voice", () => {
  const labels = ["SERVICE", "KNOWN FOR", "ON FILE", "QUOTE"];
  for (const m of Object.values(C.cast.pool).flat()) {
    assert.equal(m.bio.length, 4, m.name);
    m.bio.forEach((line, i) => {
      assert.ok(line.startsWith(labels[i] + ": "), `${m.name}: ${line}`);
      assert.ok(line.length <= 120, `${m.name}: ${line.length} chars`);
      assert.deepEqual((line.match(/\{[^}]*\}/g) || []).filter((p) => p !== "{main}"), [], `${m.name}: placeholder`);
      if (i < 3) assert.doesNotMatch(line, /\b(he|she|his|her|him|hers)\b/i, `${m.name}: pronoun in ${line}`);
    });
  }
});

test("a cast event's view carries the bio of the member it names", () => {
  const ev = C.events.find((e) => e.cast && e.cast.slot === "captain");
  const s = E.newGame("bio", OPTS);
  const m = E.act(s, E.getView(s).actions.find((a) => a.t === "bid" && a.prefs[0] !== "reserve")).state;
  const who = m.cast.find((c) => c.slot === "captain");
  m.event = { id: ev.id, who: who.id, resolved: false, outcome: null, rk: 0, kind: "e", own: false };
  assert.deepEqual(E.getView(m).month.event.cast.bio, C.cast.pool.captain.find((p) => p.name === who.name).bio);
});

test("a choice reports its own effects, hidden stats included, apart from the roster's", () => {
  let seen = 0;
  for (let i = 0; i < 400 && !seen; i++) {
    const s = E.newGame("cl" + i, Object.assign({ absurdity: 3 }, OPTS));
    const m = E.act(s, E.getView(s).actions.find((a) => a.t === "bid" && a.prefs[0] !== "reserve")).state;
    if (m.event.id !== "captain_legend" || m.phase !== "MONTH") continue;
    const advice = E.getView(m).month.event.choices.find((c) => c.label === "Ask for advice");
    const r = E.act(m, { t: "choose", i: advice.i }).state;
    assert.equal(r.choiceDelta.d.prof, 10);
    assert.equal(r.choiceDelta.d.att, 1);
    assert.equal(r.choiceDelta.who, E.getView(m).month.event.cast.name);
    assert.equal(r.choiceDelta.d.fatigue, undefined, "the roster's fatigue is not the choice's");
    assert.equal(E.act(r, E.getView(r).actions[0]).state.choiceDelta, null, "cleared on the next action");
    seen++;
  }
  assert.ok(seen, "captain_legend never drawn in 400 seeds");
});

test("the ending result and every view fill the family names, and no sentence puts an article before them", () => {
  for (const f of C.families) {
    const s = E.replay("res" + f.id, { absurdity: 2 }, ["fam " + f.id]);
    assert.doesNotMatch(JSON.stringify(E.getView(s)), NAME_RE);
  }
  const raw = JSON.stringify(C);
  assert.doesNotMatch(raw, /\b[Aa]n? \{(main|low)\}/, "a/an before a family name breaks for some families");
  const { s: end } = randomRun("endr", 2, null, { max: 500, start: E.newGame("endr", { absurdity: 2, family: "errways" }), pick: (acts, _r, n) => notShopping(acts)[n % notShopping(acts).length] });
  assert.ok(E.isOver(end));
  assert.doesNotMatch(JSON.stringify(E.result(end)), NAME_RE);
});

const barIds = (status) => C.events.filter((e) => new RegExp("^hotel_bar_.*_" + status + "$").test(e.id)).map((e) => e.id);

test("the hotel bar costs a partnered pilot home and a single pilot nothing at home, with any crew member", () => {
  const run = (id, partner) => {
    const ev = C.events.find((e) => e.id === id);
    const s = E.newGame("bar" + id, Object.assign({ absurdity: 2 }, OPTS));
    const m = E.act(s, E.getView(s).actions.find((a) => a.t === "bid" && a.prefs[0] !== "reserve")).state;
    m.partner = partner;
    m.event = { id, who: m.cast.find((c) => c.slot === ev.cast.slot).id, resolved: false, outcome: null, rk: 0, kind: "e", own: false };
    const night = E.getView(m).month.event.choices.find((c) => c.label === "See where the night goes");
    return E.act(m, { t: "choose", i: night.i }).state.choiceDelta.d;
  };
  assert.equal(barIds("partnered").length, 3);
  assert.equal(barIds("single").length, 3);
  for (const id of barIds("partnered")) { const d = run(id, "partnered"); assert.ok(d.home < 0 && d.morale > 0 && d.fatigue > 0, id); }
  for (const id of barIds("single")) { const d = run(id, "single"); assert.equal(d.home, undefined, id); assert.ok(d.morale > 0 && d.fatigue > 0, id); }
});

test("a due follow-up whose condition no longer holds is dropped, so the bar photo never reaches a divorced pilot", () => {
  const queued = (partner) => {
    const s = clone(toMonth("fol"));
    s.partner = partner;
    s.pending = [{ id: "bar_secret", due: s.turn }];
    E._internals.buildQueue(s);
    return { queued: s.queue.includes("bar_secret"), pending: s.pending.length };
  };
  assert.deepEqual(queued("partnered"), { queued: true, pending: 0 });
  assert.deepEqual(queued("divorced"), { queued: false, pending: 0 });
});

test("the hotel bar is one event to the player: once served in any version, no version returns for 12 rosters", () => {
  const isBar = (id) => /^hotel_bar_/.test(id);
  for (const partner of ["single", "partnered"]) {
    const s = clone(toMonth("barcd" + partner));
    s.partner = partner;
    const served = barIds(partner).find((id) => { const ev = C.events.find((e) => e.id === id); return s.cast.some((c) => c.slot === ev.cast.slot); });
    s.queue = [served];
    E._internals.advance(s);
    assert.equal(s.event.id, served);
    for (let gap = 0; gap < 12; gap++) {
      for (let k = 0; k < 50; k++) assert.ok(!isBar(E._internals.drawEvent(s, ["layover"], "layover") || ""), `${partner}: a bar ${gap} rosters after ${served}`);
      s.turn += 1;
    }
    let back = false;
    for (let k = 0; k < 400 && !back; k++) back = isBar(E._internals.drawEvent(s, ["layover"], "layover") || "");
    assert.ok(back, partner + ": the bar comes back after its cooldown");
  }
});

test("the view has no brand until the airline family or a background is picked", () => {
  const fresh = E.newGame("brand1", { absurdity: 2 });
  assert.equal(E.getView(fresh).brand, null);
  const picked = E.act(fresh, { t: "fam", id: "errways" }).state;
  assert.equal(E.getView(picked).brand.main, "British Errways");
  const skipped = E.act(fresh, { t: "bg", id: "selfsponsored" }).state;
  assert.equal(E.getView(skipped).brand.id, C.families[0].id);
});

test("the family action is offered only until a family is picked", () => {
  const fresh = E.newGame("fam3", { absurdity: 2 });
  assert.ok(E.getView(fresh).actions.some((a) => a.t === "fam"));
  const picked = E.act(fresh, { t: "fam", id: "errways" }).state;
  assert.ok(!E.getView(picked).actions.some((a) => a.t === "fam"));
  assert.throws(() => E.act(picked, { t: "fam", id: "lufthastig" }), /illegal/);
});

test("the view carries what the last choice changed, and clears it on the next action", () => {
  const m = toPhase("MONTH", "cdv");
  assert.equal(E.getView(m).choiceDelta, null);
  const after = E.act(m, E.getView(m).actions[0]).state;
  assert.deepEqual(E.getView(after).choiceDelta, after.choiceDelta);
});

// Split days off: the free days can be shared across the offered picks.
const dayOffSetup = (slots, crashed) => {
  const s = clone(afterPayday(() => {}));
  s.award.id = "line"; s.award.slots = slots;
  s.offers = ["home", "sleep", "gym"];
  s.traits = [];
  s.items = [];
  s.home = 40; s.health = 50; s.morale = 40;
  s.fatigue = crashed ? C.pacing.crashAt + (crashed - 1) * C.pacing.crashDouble : 20;
  return s;
};
const perSlot = (id) => C.picks.find((p) => p.id === id).perSlot;

test("a 2+1 split applies each pick's per-day effect that many times", () => {
  const s = dayOffSetup(3, 0), after = E.act(s, { t: "off", days: { home: 2, gym: 1 } }).state;
  assert.equal(after.home - s.home, 2 * perSlot("home").home);
  assert.equal(after.health - s.health, perSlot("gym").health);
  assert.equal(after.fatigue - s.fatigue, perSlot("gym").fatigue);
});

test("crashed days still sleep, and only the remaining free days are split", () => {
  const s = dayOffSetup(3, 1), after = E.act(s, { t: "off", days: { gym: 1, sleep: 1 } }).state;
  assert.equal(after.fatigue - s.fatigue, perSlot("sleep").fatigue * 2 + perSlot("gym").fatigue);
  assert.equal(after.health - s.health, perSlot("sleep").health * 2 + perSlot("gym").health);
});

test("the crashed days keep half a Home day's HOME only when at least one day goes on Home", () => {
  const s = dayOffSetup(3, 1), kept = Math.round(perSlot("home").home * C.pacing.crashHomeShare);
  const homeBase = (days) => E.act(s, { t: "off", days }).state.home - s.home;
  assert.equal(homeBase({ home: 1, gym: 1 }), perSlot("home").home + kept);
  assert.equal(homeBase({ gym: 1, sleep: 1 }), 0);
  const all = dayOffSetup(1, 1);
  assert.equal(E.act(all, { t: "off", days: { home: 0 } }).state.home - all.home, kept, "0 free days: the one tapped pick decides");
  assert.equal(E.act(all, { t: "off", days: { gym: 0 } }).state.home - all.home, 0);
});

test("a split that does not fit the free days or the offers is illegal", () => {
  const s = dayOffSetup(3, 0);
  for (const days of [{ home: 1, gym: 1 }, { home: 3, gym: 1 }, { home: 4, gym: -1 }, { home: 1.5, gym: 1.5 }, { home: 2, hobby: 1 }, { home: "3" }, {}])
    assert.throws(() => E.act(s, { t: "off", days }), /illegal/, JSON.stringify(days));
  assert.throws(() => E.act(dayOffSetup(1, 1), { t: "off", days: { home: 1 } }), /illegal/);
  assert.throws(() => E.act(dayOffSetup(1, 1), { t: "off", days: { home: 0, gym: 0 } }), /illegal/);
});

test("the single-pick action still means all free days, and splits are never enumerated", () => {
  const s = dayOffSetup(3, 0), offs = E.getView(s).actions.filter((a) => a.t === "off");
  assert.deepEqual(offs.map((a) => a.pick), s.offers);
  assert.equal(E.act(s, { t: "off", pick: "home" }).state.home - s.home, 3 * perSlot("home").home);
});

test("the old off move parses to all days on one pick, and split moves round-trip", () => {
  assert.deepEqual(E.parseMove("off home"), { t: "off", pick: "home" });
  assert.equal(E.formatMove({ t: "off", pick: "home" }), "off home");
  assert.deepEqual(E.parseMove("off home2+sleep1"), { t: "off", days: { home: 2, sleep: 1 } });
  for (const m of ["off home2+sleep1", "off gym1+home1+sleep1", "off home0"]) assert.equal(E.formatMove(E.parseMove(m)), m);
});

test("the payslip view says the free days are shared out", () => {
  const t = E.getView(dayOffSetup(3, 0)).payslip.picks[0].slotsText;
  assert.match(t, /^x3 free days/);
  assert.doesNotMatch(t, /All of them go on this/);
});

test("a split of the free days shown is legal after curtains remove the crash", () => {
  const s = dayOffSetup(3, 1);
  assert.equal(E.getView(s).payslip.free, 2);
  s.stock = ["curtains"]; s.cash = 5000;
  const bought = E.act(s, { t: "buy", id: "curtains" }).state, p = E.getView(bought).payslip;
  assert.equal(p.crash.slots, 0);
  assert.equal(p.free, 3);
  assert.equal(E.act(bought, { t: "off", days: { home: 2, gym: 1 } }).state.home - s.home, 2 * perSlot("home").home);
  assert.throws(() => E.act(bought, { t: "off", days: { home: 1, gym: 1 } }), /illegal/);
});

test("a malformed split move is an illegal move, not a crash", () => {
  for (const m of ["off +home2", "off home+2", "off home2+", "off home2++gym1"]) assert.throws(() => E.parseMove(m), /^Error: illegal:/, m);
});

test("the payslip text reads sensibly for no free days, one, and a crashed home day", () => {
  const picks = (slots, crashed) => E.getView(dayOffSetup(slots, crashed)).payslip.picks;
  const none = picks(1, 1).find((p) => p.id === "home").slotsText;
  assert.match(none, /^No free days\./);
  assert.match(none, /If you pick this, the crashed day still gives HOME \+3/);
  assert.doesNotMatch(none, /x0|share out/);
  assert.match(picks(3, 1).find((p) => p.id === "home").slotsText, /If any day goes here, the crashed day still gives HOME \+3 \(not added up across picks\)/);
  assert.match(picks(4, 2).find((p) => p.id === "home").slotsText, /crashed days still give HOME/);
});

test("the glossary no longer says every free day goes on one thing", () => {
  assert.doesNotMatch(C.glossary.daysoff.text, /on one thing/);
});

// ---------------------------------------------------------------- item wear
test("a wearing item works for its rosters, then breaks, says so, and can be bought again", () => {
  const F = require("./format.js");
  const s = clone(toPhase("PAYSLIP", "wear"));
  s.items = []; s.wear = {}; s.traits = []; s.mods = []; delete s.flags.commuter; s.stock = ["wheelie"]; s.cash = 5000;
  const bought = E.act(s, { t: "buy", id: "wheelie" }).state;
  const days = C.items.find((i) => i.id === "wheelie").wears;
  assert.equal(bought.wear.wheelie, days);
  assert.equal(F.modSum(bought, "fatPerRoster"), -1);
  assert.match(E.getView(bought).payslip.shop[0].blurb, new RegExp("Wears out after " + days + " rosters"));
  assert.equal(E.getView(bought).payslip.owned[0].left, days);
  const m = clone(bought); m.queue = [];
  const rested = () => Object.assign(m, { fatigue: 20, health: 80, home: 60, morale: 65, file: 50, cash: 5000, debt: 0 });
  for (let i = 1; i < days; i++) {
    rested(); E._internals.payday(m);
    assert.equal(F.modSum(m, "fatPerRoster"), -1, "still working at payday " + i);
    assert.equal(E.getView(m).payslip.owned.find((o) => o.id === "wheelie").left, days - i);
  }
  m.log = [];
  rested(); E._internals.payday(m);
  assert.ok(!m.items.includes("wheelie") && !("wheelie" in m.wear));
  assert.equal(F.modSum(m, "fatPerRoster"), 0);
  assert.ok(m.log.includes(C.items.find((i) => i.id === "wheelie").wornOut));
  m.stock = ["wheelie"]; m.cash = 5000;
  assert.equal(E.act(m, { t: "buy", id: "wheelie" }).state.wear.wheelie, days);
});

test("subscriptions and curtains are permanent", () => {
  for (const i of C.items) if (i.monthly || i.id === "curtains") assert.ok(!i.wears, i.id);
});

// ---------------------------------------------------------------- line conditions
const withP = (p, fn) => { const old = C.pacing.conditionP; C.pacing.conditionP = p; try { return fn(); } finally { C.pacing.conditionP = old; } };
const biddingGame = (seed) => { const s = E.newGame(seed, OPTS); s.coSen = 100; E._internals.enterBid(s); return s; };

test("content lint: every condition is a closed trade-off that some line can carry", () => {
  const FX = { fat: -1, payMult: 1, morale: 1, slots: 1, pop: -1 };
  assert.ok(C.conditions.length >= 12);
  const lineTags = new Set(C.lines.flatMap((l) => l.tags));
  for (const c of C.conditions) {
    assert.ok(c.id && c.label && c.text, c.id + " needs label and text");
    closed(c.fx, Object.keys(FX), c.id + ".fx");
    const good = Object.entries(c.fx).filter(([k, v]) => v * FX[k] > 0), bad = Object.entries(c.fx).filter(([k, v]) => v * FX[k] < 0);
    assert.ok(good.length && bad.length, c.id + " must give something and cost something");
    for (const t of c.tags || []) assert.ok(lineTags.has(t), c.id + " tag " + t);
    for (const m of c.months || []) assert.ok(m >= 0 && m < 12);
    assert.ok(!c.seat || ["FO", "CPT"].includes(c.seat), c.id + ".seat");
    assert.ok(!/\{(?!captain\})/.test(c.label + c.text), c.id + " uses an unknown placeholder");
    assert.ok(C.lines.some((l) => !c.tags || c.tags.some((t) => l.tags.includes(t))), c.id + " fits no line");
  }
});

test("a condition shows on the bid sheet, and the awarded line carries its adjusted numbers", () => {
  let checked = 0;
  for (let i = 0; i < 60 && checked < 8; i++) {
    const s = biddingGame("cond" + i);
    const line = E.getView(s).bid.lines.find((l) => l.cond);
    if (!line) continue;
    assert.ok(line.cond.label && line.cond.text && !/[{}]/.test(line.cond.label + line.cond.text));
    const base = C.lines.find((l) => l.id === line.id);
    const c = C.conditions.find((x) => line.cond.label === x.label.replace("{captain}", (s.cast.find((m) => m.slot === "captain") || {}).name));
    assert.ok(c, "condition found by label");
    assert.equal(line.payMult, Math.round((base.payMult + (c.fx.payMult || 0)) * 100) / 100);
    const after = E.act(s, { t: "bid", prefs: [line.id], favour: 0 }).state;
    if (after.award.id !== line.id) continue;
    checked++;
    assert.equal(after.award.fat, line.fat);
    assert.equal(after.award.slots, line.slots);
    assert.equal(after.award.payMult, line.payMult);
    assert.equal(after.award.morale, line.morale);
    assert.ok(after.log.some((l) => l.startsWith(line.cond.label + ": ")));
  }
  assert.ok(checked >= 3, "too few conditioned awards checked: " + checked);
});

test("conditions never touch the game rng: the same seed plays the same events with or without them", () => {
  for (let i = 0; i < 8; i++) {
    const [off, on] = [0, 0.6].map((p) => withP(p, () => {
      const s = biddingGame("rng" + i);
      const after = E.act(s, E.parseMove("bid reserve")).state;
      return { rngAtBid: s.rng, rngAfter: after.rng, queue: after.queue.concat(after.event ? [after.event.id] : []), sheet: s.sheet.length };
    }));
    assert.deepEqual(on, off);
  }
});

test("sheets vary in their conditions, and Reserve never carries one", () => {
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    const s = biddingGame("cyc" + i);
    for (const l of E.getView(s).bid.lines) if (l.cond) seen.add(l.cond.label);
    assert.ok(!E.getView(s).bid.lines.find((l) => l.id === "reserve").cond);
  }
  assert.ok(seen.size >= 6, "variety of conditions seen: " + seen.size);
});

test("a captain never sees a condition that rosters another captain beside them", () => {
  const fo = C.conditions.filter((c) => c.seat === "FO").map((c) => c.label.split("{")[0]);
  assert.ok(fo.length);
  for (let i = 0; i < 80; i++) {
    const s = E.newGame("cpt" + i, OPTS);
    s.position = "M-SH-CPT"; s.coSen = 100;
    E._internals.enterBid(s);
    for (const l of E.getView(s).bid.lines) assert.ok(!l.cond || !fo.some((p) => l.cond.label.startsWith(p)), l.cond && l.cond.label);
  }
});

test("the sheet's guaranteed winnable line is offered without a condition", () => {
  let seen = 0;
  for (let i = 0; i < 80; i++) {
    const s = E.newGame("plain" + i, OPTS);
    s.coSen = 0;
    E._internals.enterBid(s);
    if (!s.plain) continue;
    seen++;
    const line = E.getView(s).bid.lines.find((l) => l.id === s.plain);
    assert.ok(line && !line.cond && line.odds >= 50, s.plain);
  }
  assert.ok(seen > 0, "the guarantee never triggered");
});

// ---------------------------------------------------------------- line table
test("content lint: lines have unique ids, finite numbers and their fleet tag", () => {
  const ids = C.lines.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const l of C.lines) {
    for (const k of ["payMult", "fat", "slots", "morale", "pop", "hrs"]) assert.ok(Number.isFinite(l[k]), l.id + "." + k);
    assert.ok(l.name && l.tags.includes(l.fleet.toLowerCase()), l.id + " carries its fleet tag");
    assert.ok(l.slots >= 0 && l.slots <= 4 && l.pop >= 0 && l.pop <= 100, l.id);
  }
});

test("every month has at least seven lines per fleet to draw a sheet from", () => {
  for (const fleet of ["SH", "LH"]) for (let month = 0; month < 12; month++) {
    const n = C.lines.filter((l) => l.fleet === fleet && (!l.months || l.months.includes(month))).length;
    assert.ok(n >= 7, fleet + " month " + month + ": " + n);
  }
});

test("crossing to a new job comments on the new job, not the one left", () => {
  const lines = C.commentary["cross.move"].filter((l) => l.when && l.when.position);
  for (let seed = 0; seed < 300; seed++) {
    const r = rng("cm" + seed);
    let s = E.newGame("cm" + seed, OPTS);
    for (let i = 0; i < 600 && !E.isOver(s) && !(s.phase === "CROSSROADS" && E.getView(s).actions.some((a) => a.t === "cross" && !["stay", "quit", "gulf"].includes(a.to))); i++) {
      const acts = E.getView(s).actions;
      s = E.act(s, acts[Math.floor(r() * acts.length)]).state;
    }
    const move = s.phase === "CROSSROADS" && E.getView(s).actions.find((a) => a.t === "cross" && !["stay", "quit", "gulf"].includes(a.to));
    if (!move) continue;
    const from = s.position;
    const next = E.act(s, move).state;
    assert.notEqual(next.position, from);
    const said = lines.filter((l) => next.story.some((t) => t.startsWith(l.text.split("{")[0].slice(0, 20))));
    assert.ok(said.every((l) => l.when.position.includes(next.position)), "said a line for " + from + " after moving to " + next.position);
    if (said.length) return;
  }
  assert.fail("no run crossed into a job with its own line");
});

test("a roster with a due follow-up still draws a story event", () => {
  const follow = C.events.find((e) => e.tags.includes("follow") && !e.when);
  assert.ok(follow, "needs an unconditional follow event");
  for (let seed = 0; seed < 40; seed++) {
    const s = clone(toPhase("PAYSLIP", "fq" + seed));
    s.pending = [{ id: follow.id, due: s.turn }];
    E._internals.buildQueue(s);
    assert.ok(s.queue.includes(follow.id) && s.queue.length > 1, "seed " + seed + ": " + s.queue);
  }
});

test("a roster never serves the same event twice, even when the draw could pick one already queued", () => {
  for (let i = 0; i < 1500; i++) {
    const s = E.newGame("dup" + i, OPTS);
    s.coSen = 100;
    E._internals.enterBid(s);
    s.pending.push({ id: "line_check", due: s.turn });
    const after = E.act(s, { t: "bid", prefs: [s.sheet[0]], favour: 0 }).state;
    const served = (after.event ? [after.event.id] : []).concat(after.queue);
    assert.equal(new Set(served).size, served.length, "dup" + i + ": " + served.join(","));
  }
});
