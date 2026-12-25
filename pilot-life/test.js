"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const E = require("./engine.js");
const C = require("./content.js");

const OPTS = { background: "selfsponsored", traits: ["sleeper"] };
const BARS = ["fatigue", "health", "home", "morale", "file"];

function rng(seed) {
  let a = E.cyrb53(String(seed)) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function randomRun(seed, abs, stopAt) {
  const r = rng("fuzz" + seed);
  let s = E.newGame("fz" + seed, { absurdity: abs });
  let n = 0;
  while (!E.isOver(s) && n < 400 && !(stopAt && stopAt(s))) {
    const v = E.getView(s);
    assert.ok(v.actions.length > 0, "dead end in " + v.phase);
    let a = v.actions[Math.floor(r() * v.actions.length)];
    if (a.t === "bid" && r() < 0.5) {
      const extra = v.actions.filter((x) => x.t === "bid" && x.prefs[0] !== a.prefs[0] && x.favour === 0)[0];
      if (extra) a = { t: "bid", prefs: [a.prefs[0], extra.prefs[0]], favour: 0 };
    }
    s = E.act(s, a).state;
    for (const k of BARS) assert.ok(s[k] >= 0 && s[k] <= 100, `${k}=${s[k]}`);
    n++;
  }
  return { s, n };
}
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

test("each fail state ends the run in table order", () => {
  const cases = [
    ["grounded", (t) => { t.health = 0; t.fatigue = 99; }],
    ["grounded_insured", (t) => { t.health = 0; t.fatigue = 99; t.items = ["insurance"]; }],
    ["burnout", (t) => { t.morale = 0; t.background = "x"; }],
    ["bankrupt", (t) => { t.cash = -20000; }],
    ["fired", (t) => { t.file = 0; }],
    ["fired", (t) => { t.simFails = 2; }],
    ["ghost", (t) => { t.home = 0; t.partner = "single"; }],
  ];
  for (const [id, m] of cases) {
    const t = afterPayday(m);
    assert.equal(t.phase, "END", id);
    assert.equal(E.result(t).ending.id, id);
  }
});

test("a partner leaves at home 0: cash halves and the settlement is logged", () => {
  const t = afterPayday((x) => { x.home = 0; x.partner = "partnered"; x.cash = 10000; });
  assert.equal(t.partner, "divorced");
  assert.equal(t.phase, "PAYSLIP");
  assert.ok(t.cash < 9000);
  assert.ok(t.log.some((l) => l.startsWith("The Settlement.")));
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
  return E.act(t, { t: "report", style }).state;
}

test("reports: skipping adds weighted skeletons, thorough own reports pay in file", () => {
  assert.equal(reportOn(2, "m", false, "s").skel, 6);
  assert.equal(reportOn(1, "e", false, "s").skel, 1);
  assert.equal(reportOn(1, "e", true, "t").file, 55);
  assert.equal(reportOn(1, "e", false, "t").reportsFiled > 0, true);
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
const TAGS = "any sh lh early late biz party winter layover ot pt beach us asia lockdown ulr berth night reserve skip follow".split(" ");
const COND = "fatigue health home morale file prof goodwill cash debt kids coSen catSen hours age skel published slots att position fleet seat airline months stageMin stageMax partner flagsAll flagsNone items trait absMin never".split(" ");
const FX = "fatigue health home morale file prof goodwill cash debt kids published skel prep karma simFails att flag unflag follow mod item set end".split(" ");
const MODS = "payMult cashPerRoster homePerRoster fatPerRoster moralePerRoster popAdj".split(" ");
const CHOICE = "label req fx rk kind own log roll ok fail out outOk outFail".split(" ");
const OUTCOME = "fx rk kind own log".split(" ");
const EVENT = "id title tier tags when cast weight once cooldown scheduled text variants choices".split(" ");
const branches = (c) => [c.fx, c.ok && c.ok.fx, c.fail && c.fail.fx].filter(Boolean);
const allFx = (e) => e.choices.flatMap(branches);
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
    if (e.when) closed(e.when, COND, e.id + ".when");
    for (const c of e.choices) {
      closed(c, CHOICE, e.id);
      if (c.req) closed(c.req, COND, e.id + ".req");
      for (const o of [c.ok, c.fail].filter(Boolean)) closed(o, OUTCOME, e.id);
      for (const fx of branches(c)) {
        closed(fx, FX, e.id + ".fx");
        if (fx.follow) assert.ok(ids.includes(fx.follow.id), e.id + " follow " + fx.follow.id);
        if (fx.mod) assert.ok(MODS.includes(fx.mod.key), e.id + " mod " + fx.mod.key);
        if (fx.end) assert.ok(endings.includes(fx.end));
        if (fx.item) assert.ok(C.items.some((i) => i.id === fx.item));
      }
    }
  }
  assert.ok(!/=>|function\s*\(/.test(fs.readFileSync(path.join(__dirname, "content.js"), "utf8").replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "").replace(/"[^"]*"/g, '""')), "content must be data only");
});

test("effect floor: every choice has one significant branch", () => {
  for (const e of C.events) for (const c of e.choices) assert.ok(branches(c).some(significant), `${e.id}: "${c.label}"`);
});

test("every follow-up event can be reached from some choice", () => {
  const targets = new Set(C.events.flatMap((e) => e.choices.flatMap(branches)).filter((fx) => fx.follow).map((fx) => fx.follow.id));
  for (const e of C.events.filter((x) => x.tags.includes("follow"))) assert.ok(targets.has(e.id) || ["skeleton_surfaces", "low_month", "please_elaborate"].includes(e.id), e.id + " is unreachable");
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
  const warn = (patch) => E.getView(Object.assign(clone(s), patch)).warnings.join(" ");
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
      recent.push(v.warnings.join(" "));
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
  const ev = C.events.find((e) => e.id === "roster_change_2300");
  const c = ev.choices[0], saved = { out: c.out, roll: c.roll };
  try {
    c.out = "TEST OUT"; delete c.roll;
    const s = clone(toMonth("out"));
    s.event = { id: ev.id, who: null, resolved: false, outcome: null, rk: 0, kind: "e", own: false };
    s.queue = [];
    assert.ok(E.act(s, { t: "choose", i: 0 }).log.join(" ").includes("TEST OUT"));
    c.roll = { p: 1 }; c.outOk = "OK TEXT"; c.outFail = "FAIL TEXT"; c.ok = { fx: {} };
    assert.ok(E.act(s, { t: "choose", i: 0 }).log.join(" ").includes("OK TEXT"));
  } finally {
    c.out = saved.out; c.roll = saved.roll; delete c.outOk; delete c.outFail; delete c.ok;
  }
});

test("auto-filed report jokes do not repeat within a run", () => {
  const seen = [];
  const r = rng("jokes");
  let s = E.newGame("jk", OPTS);
  for (let i = 0; i < 400 && !E.isOver(s) && seen.length < 14; i++) {
    const acts = E.getView(s).actions.filter((x) => x.to !== "quit" && x.id !== "porsche");
    const res = E.act(s, acts[Math.floor(r() * acts.length)]);
    s = res.state;
    seen.push(...res.log.filter((l) => /^#[\d,]+ /.test(l)).map((l) => l.replace(/^#[\d,]+ /, "")));
  }
  assert.ok(seen.length >= 8);
  assert.equal(new Set(seen).size, seen.length);
});

test("the berth story is reachable from a stage-1 short-haul line", () => {
  let hits = 0;
  for (let i = 0; i < 80; i++) {
    const s = E.newGame("bf" + i, Object.assign({ absurdity: 3 }, OPTS));
    s.sheet = ["ferry", "reserve"]; s.coSen = 100; s.fatigue = 55;
    const m = E.act(s, E.parseMove("bid ferry")).state;
    if (m.award.id === "ferry" && (m.queue.includes("berth_fart") || m.event.id === "berth_fart")) hits++;
  }
  assert.ok(hits >= 5, "berth_fart drawn " + hits + "/80");
});

test("junior pilots always have an EVEN line at the first-choice rank", () => {
  for (const pos of Object.keys(CAREER)) {
    for (let i = 0; i < 30; i++) {
      const s = E.newGame("ev" + i, OPTS);
      s.position = pos; s.coSen = Math.max(...[0].concat(C.positions.filter((p) => p.id === pos).map((p) => p.floor + 5)));
      E._internals.enterBid(s);
      assert.ok(E.getView(s).bid.lines.some((l) => l.id !== "reserve" && l.badges[0] !== "DREAM ON" && l.badges[0] !== "LONG SHOT"), `${pos} seed ${i}`);
    }
  }
});
const CAREER = { "X-SH-FO": 1, "M-SH-FO": 1, "M-LH-FO": 1, "X-SH-CPT": 1, "M-SH-CPT": 1, "M-LH-CPT": 1 };
