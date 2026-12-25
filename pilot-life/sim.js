#!/usr/bin/env node
"use strict";
// Headless balance simulator: node pilot-life/sim.js --policy all --n 300 [--abs 2] [--check] [--trace seed]
const E = require("./engine.js");
const C = require("./content.js");
const { CROSS } = E._internals;

// ---------------------------------------------------------------- seeded rng for bots (never touches engine state)
const botRng = E.makeRng;
const pickOf = (r, xs) => xs[Math.floor(r() * xs.length)];

// ---------------------------------------------------------------- policies
const WEIGHTS = {
  base: { fatigue: -1, health: 1.5, home: 1, morale: 1.5, file: 2, prof: 0.5, goodwill: 3, cash: 0.003 },
  greedyCash: { fatigue: -0.5, health: 1, home: 0.5, morale: 1, file: 1, prof: 0.5, goodwill: 2, cash: 0.02 },
  familyFirst: { fatigue: -1, health: 1.5, home: 2.5, morale: 1.5, file: 0.5, prof: 0.3, goodwill: 2, cash: 0.002 },
  seniorityHoarder: { fatigue: -0.5, health: 1, home: 0.5, morale: 1, file: 2.5, prof: 1.5, goodwill: 3, cash: 0.003 },
};
function fxValue(fx, w) {
  if (!fx) return 0;
  let v = 0;
  for (const k of Object.keys(w)) v += (fx[k] || 0) * w[k];
  if (fx.skel) v -= 4 * fx.skel;
  if ((fx.flag || []).includes("med_concealed")) v -= 60;
  if (fx.published) v += 20 * fx.published;
  return v;
}
function choiceValue(c, w, p) {
  let v = fxValue(c.fx, w);
  if (c.roll) {
    const pr = c.roll.p !== undefined ? c.roll.p : p;
    v += pr * (c.ok ? fxValue(c.ok.fx, w) : 0) + (1 - pr) * (c.fail ? fxValue(c.fail.fx, w) : 0);
  }
  if (c.rk) v -= 2 * c.rk;
  return v;
}
const BADGE_P = { LIKELY: 0.85, EVEN: 0.6, "LONG SHOT": 0.3, "DREAM ON": 0.1 };

function nextHop(from, target) {
  const q = [[from, null]], seen = new Set([from]);
  while (q.length) {
    const [pos, first] = q.shift();
    if (pos === target) return first;
    for (const r of CROSS) if (r.from.includes(pos) && !seen.has(r.to)) { seen.add(r.to); q.push([r.to, first || r.to]); }
  }
  return null;
}

function makePolicy(cfg) {
  const w = WEIGHTS[cfg.base] || WEIGHTS.base;
  const byT = (v, t) => v.actions.filter((a) => a.t === t);
  const policy = {
    name: cfg.name, cfg,
    bid(v, s, r) {
      const acts = byT(v, "bid"), ids = [...new Set(acts.map((a) => a.prefs[0]))];
      const line = (id) => v.bid.lines.find((l) => l.id === id);
      let order;
      if (cfg.base === "random") order = ids.slice().sort(() => r() - 0.5).slice(0, 1 + Math.floor(r() * 3));
      else if (cfg.newcomer) order = ids.filter((id) => !line(id).blocked).sort((x, y) => line(y).slots - line(x).slots || line(y).odds - line(x).odds).slice(0, 3);
      else {
        const wp = cfg.base === "greedyCash" ? 1.5 : 0.6, ws = s.home < 40 ? 14 : s.home < 60 || cfg.base === "familyFirst" ? 7 : 2.5;
        const wf = s.fatigue > 60 ? 0.7 : s.fatigue > 45 ? 0.35 : 0.15;
        const score = (l) => (wp * l.payMult * 10 + ws * l.slots + 0.4 * l.morale - wf * l.fat) * BADGE_P[l.badges[0]] + (l.id === "reserve" ? -2 : 0) + (cfg.fun && (l.tags.includes("berth") || l.tags.includes("position")) ? 6 : 0);
        order = ids.filter((id) => !line(id).blocked).sort((x, y) => score(line(y)) - score(line(x))).slice(0, 3);
      }
      const fav = cfg.base === "random" || order[0] === "reserve" ? 0 : Math.min(v.bid.favourMax, 1);
      return { t: "bid", prefs: order, favour: fav };
    },
    choose(v, s, r) {
      const ev = (v.month || v.skip).event;
      if (!ev.choices) return null;
      const legal = ev.choices.filter((c) => !c.locked);
      const take = (c) => { policy.lastK = c.k; return { t: "choose", i: c.i }; };
      if (ev.id === "boss") {
        const hop = cfg.target && nextHop(s.position, cfg.target);
        const want = legal.find((c) => hop && c.to === hop) || legal[legal.length - 1];
        return take(want);
      }
      if (cfg.pickEvent === "first") return take(legal[0]);
      if (cfg.pickEvent === "last") return take(legal[legal.length - 1]);
      if (cfg.base === "random" || cfg.newcomer) return take(pickOf(r, legal));
      if (ev.id === "berth_fart" && cfg.fun) return take(ev.choices.find((c) => c.k === 1));
      if (ev.id === "gulf_offer" && cfg.gulf) return take(ev.choices.find((c) => c.k === 0));
      const content = C.events.find((e) => e.id === ev.id);
      const eff = ev.choices.map((c) => ({ c, def: content.choices[c.k] }));
      let best = null, bv = -1e9;
      for (const { c, def } of eff) {
        if (c.locked) continue;
        const val = choiceValue(def, w, BADGE_P[c.badge] || 0.5) + r() * 0.01;
        if (val > bv) { bv = val; best = c; }
      }
      return take(best);
    },
    report(v, s, r) {
      if (cfg.base === "random") return { t: "report", style: pickOf(r, ["t", "b", "c", "s"]) };
      return { t: "report", style: cfg.report || (cfg.base === "greedyCash" ? "b" : "t") };
    },
    off(v, s) {
      if (cfg.newcomer) return "home";
      if (s.home < (cfg.homeMin || 50)) return "home";
      if (s.fatigue >= 58) return "sleep";
      if (s.health < 50) return "gym";
      if (cfg.off) return cfg.off(s);
      return cfg.base === "greedyCash" ? "hustle" : cfg.base === "seniorityHoarder" ? "study" : cfg.base === "familyFirst" ? "home" : "gym";
    },
    payslip(v, s, r) {
      if (cfg.base === "random") return pickOf(r, v.actions);
      const buy = byT(v, "buy").find((a) => (cfg.buy || ["earplugs", "curtains"]).includes(a.id));
      if (buy) return buy;
      const pay = byT(v, "pay").filter((a) => a.amount >= 100 && s.cash - a.amount >= 2500).pop();
      if (pay && cfg.pay) return pay;
      const offered = byT(v, "off").map((a) => a.pick), want = policy.off(v, s);
      if (cfg.newcomer) return { t: "off", pick: offered.includes(want) ? want : offered.find((id) => id !== "sleep") || offered[0] };
      return { t: "off", pick: [want, "sleep", "home", "gym", "study"].find((id) => offered.includes(id)) || offered[0] };
    },
    cross(v, s, r) {
      const x = byT(v, "cross").map((a) => a.to);
      if (cfg.base === "random") { const shown = v.crossroads.options.map((o) => o.to); const to = pickOf(r, shown); return { t: "cross", to: x.includes(to) ? to : "stay" }; }
      if (cfg.target === "quit") return { t: "cross", to: "quit" };
      if (cfg.gulf && x.includes("gulf")) return { t: "cross", to: "gulf" };
      const hop = cfg.target && nextHop(s.position, cfg.target);
      return { t: "cross", to: hop && x.includes(hop) ? hop : "stay" };
    },
    skip(v, s) {
      let want = cfg.skip || (cfg.base === "greedyCash" ? "grind" : cfg.base === "familyFirst" ? "home" : "bal");
      const years = v.skip.years;
      const homeAfter = (id) => s.home + years * { grind: -8, bal: -2, home: 6 }[id];
      if (v.skip.flash) return { t: "skip", setting: want };
      for (const id of [want, "bal", "home"]) if (homeAfter(id) >= (cfg.skipHomeMin || 30) || id === "home") { want = id; break; }
      return { t: "skip", setting: want };
    },
    amb(v, s, r) {
      const want = cfg.amb || pickOf(r, C.ambitions).id;
      const a = byT(v, "amb").find((x) => x.id === want);
      return a && (s.phase === "AMBITION" || s.ambition !== want) ? a : null;
    },
  };
  return policy;
}

function decide(p, s, r) {
  const v = E.getView(s);
  switch (s.phase) {
    case "SETUP": {
      if (v.actions[0].t === "bg") return pickOf(r, v.actions.filter((a) => ["selfsponsored", "bonded", "military", "instructor", "secondcareer"].includes(a.id)));
      return v.actions[0];
    }
    case "BID": return p.bid(v, s, r);
    case "MONTH": case "SKIP": case "FLASH":
      if (s.event) return s.event.resolved ? p.report(v, s, r) : p.choose(v, s, r);
      return { t: "skip", setting: s.phase === "FLASH" ? (p.cfg.flashGrind ? "grind" : "home") : p.skip(v, s).setting };
    case "PAYSLIP": return p.payslip(v, s, r);
    case "AMBITION": return p.amb(v, s, r) || v.actions[0];
    case "CROSSROADS": {
      const a = p.cfg.base !== "random" && !s.ambChanged && p.cfg.amb && p.amb(v, s, r);
      return a || p.cross(v, s, r);
    }
  }
}

const BASES = ["random", "greedyCash", "familyFirst", "seniorityHoarder"];
const PRESETS = [
  { name: "bot:gulf", target: "M-SH-CPT", gulf: true, skip: "grind", base: "greedyCash", amb: "tax_free", ending: "gulf", ambition: "tax_free" },
  { name: "bot:legend", fun: true, target: "M-LH-CPT", skip: "home", base: "familyFirst", amb: "four_stripes", ending: "legend", ambition: "four_stripes" },
  { name: "bot:required_reading", target: "stay", report: "c", base: "seniorityHoarder", off: (s) => (s.fatigue >= 60 ? "sleep" : "study"), amb: "required", buy: ["earplugs", "curtains"], ending: "required_reading", ambition: "required" },
  { name: "bot:lh_marriage", fun: true, flashGrind: true, homeMin: 38, target: "M-LH-CPT", skip: "grind", base: "greedyCash", off: (s) => (s.fatigue >= 60 ? "sleep" : "hustle"), amb: "four_stripes", ending: "lh_marriage" },
  { name: "bot:senior_fo", fun: true, target: "M-LH-FO", skip: "bal", base: "familyFirst", amb: "cape_town", ending: "senior_fo", ambition: "cape_town" },
  { name: "bot:dusseldorf", target: "M-SH-CPT", skip: "bal", base: "seniorityHoarder", amb: "left_seat", ending: "dusseldorf", ambition: "left_seat" },
  { name: "bot:lifer", target: "stay", skip: "bal", base: "familyFirst", ending: "lifer" },
  { name: "bot:dead_inside", flashGrind: true, homeMin: 30, target: "M-SH-FO", skip: "grind", base: "greedyCash", pay: true, off: (s) => (s.fatigue >= 70 ? "sleep" : "hustle"), amb: "debt_zero", ending: "dead_inside", ambition: "debt_zero" },
  { name: "sensible", target: "M-SH-CPT", skip: "bal", base: "familyFirst", amb: "left_seat", pay: true, buy: ["earplugs", "curtains"],
    off: (s) => (s.fatigue >= 55 ? "sleep" : s.home < 50 ? "home" : s.health < 50 ? "gym" : s.simDue - s.turn <= 2 && s.prep < 2 ? "study" : "home") },
  // A first-timer: bids the line with the most days off whatever its fatigue, and spends every day off at home.
  { name: "newcomer", newcomer: true, target: "M-LH-CPT", skip: "bal", base: "familyFirst", buy: [] },
  { name: "casual", fun: true, target: "stay", skip: "bal", base: "familyFirst" },
  { name: "bot:happily_grounded", target: "quit", skip: "home", base: "familyFirst", ending: "happily_grounded" },
  { name: "bot:home_dinner", target: "stay", skip: "home", base: "familyFirst", amb: "home_dinner", off: (s) => (s.fatigue >= 55 ? "sleep" : "home"), buy: ["earplugs", "curtains", "counselling"], ambition: "home_dinner" },
];
// Probes: always the first or the last displayed choice. Display order is shuffled per seed, so neither should beat random.
const PROBES = ["first", "last"].map((pickEvent) => ({ name: pickEvent, base: "random", pickEvent }));
const allPolicies = () => BASES.map((b) => makePolicy({ name: b, base: b })).concat(PROBES.map(makePolicy), PRESETS.map(makePolicy));

// ---------------------------------------------------------------- one run
function runOne(p, seed, abs, trace) {
  const r = botRng("bot" + seed);
  let s = E.newGame(seed, { absurdity: abs });
  const rec = { stageEnd: {}, picks: [], awards: [], events: {}, choices: [] };
  let acts = 0;
  while (!E.isOver(s) && acts++ < 500) {
    const a = decide(p, s, r);
    if (a.t === "bid") rec.picks.push({ id: a.prefs[0], phase: s.phase });
    if (a.t === "choose") rec.choices.push([s.event.id, p.lastK]);
    const prev = s;
    if (s.phase === "FLASH" && !s.flags.quit && !s.event) rec.flash = ["grind", "home"].map((k) => E.result(E.act(s, { t: "skip", setting: k }).state).score);
    s = E.act(s, a).state;
    if (trace) console.log(trace(prev, a, s));
    if (a.t === "bid") rec.awards.push({ first: a.prefs[0], got: s.award && s.award.id });
    if (s.event && (!prev.event || prev.event.id !== s.event.id)) rec.events[s.event.id] = (rec.events[s.event.id] || 0) + 1;
    if (prev.phase === "PAYSLIP" && ["AMBITION", "SKIP", "FLASH"].includes(s.phase)) rec.stageEnd[s.stage] = [s.cash, s.debt, s.fatigue, s.home];
  }
  const res = E.result(s);
  rec.ending = res.ending.id;
  rec.fail = res.ending.kind === "fail";
  rec.quit = !!s.flags.quit;
  rec.rosters = s.turn;
  rec.last = { simFails: s.simFails, file: s.file, home: s.home, morale: s.morale, health: s.health, cash: s.cash };
  rec.captain = res.position.endsWith("CPT");
  rec.score = res.score;
  rec.ambMet = res.ambition ? res.ambition.met : false;
  rec.ambition = s.ambition;
  return rec;
}

// ---------------------------------------------------------------- aggregate
const median = (a) => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const sd = (a) => Math.sqrt(mean(a.map((x) => (x - mean(a)) ** 2)));
const pct = (n, d) => Math.round((100 * n) / d);

function simulate(p, n, abs) {
  const runs = [];
  for (let i = 0; i < n; i++) runs.push(runOne(p, "sim" + i, abs));
  const endings = {};
  for (const r of runs) endings[r.ending] = (endings[r.ending] || 0) + 1;
  return { p, runs, endings, n };
}

function report(results, abs) {
  const out = [`PILOT LIFE SIM  n=${results[0].n} abs=${abs}`];
  for (const x of results) {
    const top = Object.entries(x.endings).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${pct(v, x.n)}%`).join(", ");
    const sc = x.runs.map((r) => r.score);
    out.push(`${x.p.name.padEnd(22)} fail ${String(pct(x.runs.filter((r) => r.fail).length, x.n)).padStart(2)}% rost ${median(x.runs.map((r) => r.rosters))} score ${Math.round(mean(sc))}±${Math.round(sd(sc))} | ${top}`);
  }
  for (const x of results.filter((y) => BASES.includes(y.p.name))) {
    const st = [1, 2, 3, 4, 5].map((k) => { const v = x.runs.filter((r) => r.stageEnd[k]).map((r) => r.stageEnd[k]); return v.length ? [0, 1, 2, 3].map((j) => median(v.map((e) => e[j]))).map((m, j) => (j < 2 ? Math.round(m / 1000) + "k" : m)).join("/") : "-"; });
    out.push(`stage-end $/debt/fat/home ${x.p.name}: ${st.join(" ")}`);
  }
  const gp = results.find((x) => x.p.name === "greedyCash") || results[0];
  const picks = {}, wins = {};
  for (const r of gp.runs) for (const a of r.awards) { picks[a.first] = (picks[a.first] || 0) + 1; if (a.got === a.first) wins[a.first] = (wins[a.first] || 0) + 1; }
  const tot = Object.values(picks).reduce((a, b) => a + b, 0);
  out.push("lines (pick%/award% greedy): " + Object.entries(picks).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pct(v, tot)}/${pct(wins[k] || 0, v)}`).join(" "));
  const fired = {};
  for (const x of results) for (const r of x.runs) for (const [k, v] of Object.entries(r.events)) fired[k] = (fired[k] || 0) + v;
  const never = C.events.filter((e) => !fired[e.id]).map((e) => e.id);
  const top = Object.entries(fired).sort((a, b) => b[1] - a[1]);
  out.push(`events fired: ${top.length}/${C.events.length}; top ${top.slice(0, 4).map(([k, v]) => k + " " + v).join(", ")}; rarest ${top.slice(-3).map(([k, v]) => k + " " + v).join(", ")}`);
  out.push("never fired: " + (never.join(", ") || "none"));
  const rnd = results.find((x) => x.p.name === "random");
  if (rnd) {
    const cnt = {};
    for (const r of rnd.runs) for (const [id, i] of r.choices) { cnt[id] = cnt[id] || {}; cnt[id][i] = (cnt[id][i] || 0) + 1; }
    const low = [];
    for (const [id, m] of Object.entries(cnt)) {
      const t = Object.values(m).reduce((a, b) => a + b, 0), nch = C.events.find((e) => e.id === id).choices.length;
      if (t >= 30) for (let i = 0; i < nch; i++) if (id !== "boss" && (m[i] || 0) / t < 0.03) low.push(`${id}#${i + 1}`);
    }
    out.push("choices <3% under random: " + (low.join(", ") || "none"));
  }
  return out;
}

function check(results) {
  const rows = [];
  const add = (ok, msg) => rows.push(`${ok ? "PASS" : "FAIL"} ${msg}`);
  const by = (name) => results.find((x) => x.p.name === name);
  for (const x of results.filter((y) => y.p.cfg.ending)) {
    const v = pct(x.runs.filter((r) => r.ending === x.p.cfg.ending).length, x.n);
    add(v >= 20, `${x.p.name} reaches ${x.p.cfg.ending} in ${v}% (>=20)`);
  }
  const rnd = by("random");
  // Quitters (a quarter of random runs) and the still_flying catch-all are excluded: quitting is a score trap, not a dominant ending.
  const counted = rnd.runs.filter((r) => !r.quit && r.ending !== "still_flying");
  const cnt = {};
  for (const r of counted) cnt[r.ending] = (cnt[r.ending] || 0) + 1;
  const worst = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0] || ["none", 0];
  add(pct(worst[1], rnd.n) <= 30, `random: top non-quit ending ${worst[0]} ${pct(worst[1], rnd.n)}% (<=30)`);
  for (const probe of ["first", "last"].map(by).filter(Boolean)) {
    const ratio = mean(probe.runs.map((r) => r.score)) / mean(rnd.runs.map((r) => r.score));
    add(ratio <= 1.15, `${probe.p.name}-choice script scores ${Math.round(ratio * 100)}% of random (<=115%)`);
  }
  const flashes = results.flatMap((x) => x.runs.filter((r) => r.flash).map((r) => r.flash));
  const grindWins = pct(flashes.filter(([g, h]) => g > h).length, flashes.length || 1);
  add(flashes.length < 50 || (grindWins >= 15 && grindWins <= 85), `final flash: grind beats home in ${grindWins}% of ${flashes.length} runs (15-85)`);
  const sens = by("sensible"), rndRes = by("random");
  if (sens) {
    const failP = pct(sens.runs.filter((r) => r.fail).length, sens.n), capP = pct(sens.runs.filter((r) => r.captain).length, sens.n);
    add(failP <= 15, `sensible fails ${failP}% of runs (<=15)`);
    add(capP >= 50, `sensible reaches captain in ${capP}% of runs (>=50)`);
  }
  const nc = by("newcomer");
  if (nc) {
    // r12 baseline before the crash-home share and the last chance: fail 29%, ghost 16%. A newcomer plays worse than sensible (<=15), so 20 is the ceiling.
    const failP = pct(nc.runs.filter((r) => r.fail).length, nc.n), ghostP = pct(nc.runs.filter((r) => r.ending === "ghost").length, nc.n);
    add(failP <= 20, `newcomer fails ${failP}% of runs (<=20)`);
    add(ghostP <= 5, `newcomer ends as Ghost in ${ghostP}% of runs (<=5)`);
  }
  const casual = by("casual");
  if (casual) {
    const bunk = pct(casual.runs.filter((r) => ["berth_fart", "berth_snore", "rest_seat"].some((id) => r.events[id])).length, casual.n);
    add(bunk >= 60, `casual policy meets a bunk story in ${bunk}% of runs (>=60)`);
  }
  const f = pct(rnd.runs.filter((r) => r.fail).length, rnd.n);
  // r12: lowered from 15 to 10. The last-chance event and the crash-home share cut random's Ghost endings from 11% to 4%; that trap was the bug, not the danger we want.
  add(f >= 10 && f <= 40, `random fail rate ${f}% (10-40)`);
  const short = results.flatMap((x) => x.runs.filter((r) => !r.fail && !r.quit && r.ending !== "gulf" && r.rosters !== 23).map(() => x.p.name));
  add(!short.length, `non-failing runs complete 23 rosters (${short.length} exceptions${short.length ? ", e.g. " + short[0] : ""})`);
  const g = by("greedyCash"), picks = {};
  let tot = 0;
  for (const r of g.runs) for (const a of r.awards) { picks[a.first] = (picks[a.first] || 0) + 1; tot++; }
  const [topLine, topN] = Object.entries(picks).sort((a, b) => b[1] - a[1])[0];
  add(pct(topN, tot) <= 35, `greedy: top line ${topLine} ${pct(topN, tot)}% (<=35)`);
  for (const x of results.filter((y) => y.p.cfg.ambition)) {
    const v = pct(x.runs.filter((r) => r.ambMet && r.ambition === x.p.cfg.ambition).length, x.n);
    // upper bound 95: bots plan with full information, so a human will land well below them.
    add(v >= 15 && v <= 95, `${x.p.name} meets ${x.p.cfg.ambition} in ${v}% (15-95)`);
  }
  return rows;
}

// Warnings repeat every frame; the trace prints one only when it first appears or changes tier.
const warnTier = new Map();
function newWarnings(state) {
  const out = [], seen = new Set();
  for (const w of E.getView(state).warnings) {
    const key = w.text.split(/[:\d]/)[0];
    seen.add(key);
    if (warnTier.get(key) !== w.tier) out.push(["", "! ADVISORY", "!! WARNING", "!!! FINAL WARNING"][w.tier] + " " + w.text);
    warnTier.set(key, w.tier);
  }
  for (const k of [...warnTier.keys()]) if (!seen.has(k)) warnTier.delete(k);
  return out;
}
function traceLine(prev, a, next) {
  const ws = newWarnings(next);
  return (ws.length ? ws.join("\n") + "\n" : "") + traceCore(prev, a, next);
}
function traceCore(prev, a, next) {
  const bars = `T${prev.turn} F${next.fatigue} HP${next.health} HM${next.home} MO${next.morale} FI${next.file} $${next.cash} D${next.debt}`;
  if (a.t === "choose") {
    const v = E.getView(prev);
    const e = (v.month || v.skip).event;
    return `[${e.title}] ${e.text}\n   > ${e.choices[a.i].label}\n   = ${next.log.join(" | ")}   (${bars})`;
  }
  if (a.t === "report") return `   report ${a.style}: ${next.log.join(" | ") || "filed"}`;
  if (a.t === "bid") return `BID ${a.prefs.join(",")} f${a.favour}: ${next.log.join(" | ")}`;
  if (a.t === "off") return `PAYSLIP off ${a.pick}: ${next.log.slice(0, 3).join(" | ")}   (${bars})`;
  return `${prev.phase} ${JSON.stringify(a)}   (${bars})`;
}

const fail = (msg) => { console.error("sim: " + msg); process.exit(2); };

function main() {
  const args = process.argv.slice(2);
  const get = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
  const n = Number(get("--n", 300)), abs = Number(get("--abs", 2)), which = get("--policy", "all");
  if (args.includes("--trace")) {
    const p = allPolicies().find((x) => x.name === (which === "all" ? "greedyCash" : which) || x.name === "bot:" + which);
    runOne(p, get("--trace"), abs, traceLine);
    return;
  }
  const pols = allPolicies().filter((x) => which === "all" || x.name === which || x.name === "bot:" + which);
  if (!pols.length) fail(`unknown policy "${which}"; choose from: all, ${allPolicies().map((x) => x.name).join(", ")}`);
  if (!Number.isInteger(n) || n < 1) fail("--n must be a positive integer");
  const results = pols.map((p) => simulate(p, n, abs));
  console.log(report(results, abs).join("\n"));
  if (args.includes("--check")) {
    const rows = check(results);
    console.log(rows.join("\n"));
    if (rows.some((r) => r.startsWith("FAIL"))) process.exit(1);
  }
}
if (require.main === module) main();
module.exports = { runOne, allPolicies, decide };
