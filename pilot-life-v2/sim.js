#!/usr/bin/env node
"use strict";
/* Pilot Life v2 balance sim. Plays bot policies through createEngine and reports what the runs looked like.
   node pilot-life-v2/sim.js --policy all --n 300 [--mode highlights|full] [--base ID] [--check] [--seed PREFIX] [--trace N]
   --seed PREFIX prefixes every run's rng key (default: none), in plain, --check and --trace runs. --trace N replays run N of one --policy NAME (default balanced) exactly as the sweep ran it, so a failing player-policy run can be traced with `--policy NAME --seed S --trace N`. It does not replay the chase or cover runs --check adds.
   Policies get the View and its actions, as a player does. A policy with `oracle: true` also gets ctx.state and
   ctx.content, so it can read the real option effects the preview dots only hint at; the report labels those.
   --check gates on the bands in content/tuning.js `balance`, with `balance.byMode[mode]` overriding them; exit 1 when a gate fails. It plays the runs on worker threads (checkParallel), with the same result as check() on one thread.
   checkParallel runs only the real content (content/index.js), because each worker loads it itself; check() takes any content, the test fixtures included. */
const { createEngine } = require("./engine.js");
const V = require("./view.js");
const U = require("./rules.js");
const R = require("./rng.js");
const { formatMove } = require("./moves.js");
const os = require("os");
const path = require("path");
const { Worker } = require("worker_threads");

const BAL = U.BALANCE;
const LEVELS = require("./content/ladder.js").levels.map((l) => l.id);
const median = (a) => { const s = a.slice().sort((x, y) => x - y); const h = s.length >> 1; return s.length ? (s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2) : 0; };
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
const total = (runs, k) => runs.reduce((t, r) => t + r[k], 0);
const rate = (a, f) => (a.length ? a.filter(f).length / a.length : 0);
const pct = (x) => (100 * x).toFixed(0).padStart(3) + "%";
const clamp100 = (x) => Math.min(100, Math.max(0, x));

const pickRandom = (acts, ctx) => acts[Math.floor(ctx.rnd() * acts.length)];
function best(acts, ctx, score) {
  let top = -Infinity, tied = [];
  for (const a of acts) { const sc = score(a); if (sc > top + 1e-9) { top = sc; tied = [a]; } else if (Math.abs(sc - top) <= 1e-9) tied.push(a); }
  return pickRandom(tied, ctx);
}
// The option as it plays in this mode: `fx` is the effect choosing it applies (scaled in FULL TRIP).
// A risk adds its effect times its odds, so an oracle policy weighs a gamble by its expected value.
const optOf = (ctx, a) => {
  const o = V.visible(ctx.content, ctx.state, V.current(ctx.content, ctx.state).list)[a.i].o, fx = { ...V.optionFx(ctx.content, ctx.state, o) };
  if (o.risk) for (const [k, d] of Object.entries(V.riskFx(ctx.content, ctx.state, o))) if (typeof d === "number") fx[k] = (fx[k] || 0) + o.risk.p * d;
  return { ...o, fx };
};
const after = (ctx, o) => Object.fromEntries(BAL.map((m) => [m, ctx.state.out[m] ? 100 : clamp100(ctx.state.meters[m] + (o.fx[m] || 0))]));
const lowestOpen = (view) => view.header.meters.filter((m) => BAL.includes(m.id) && !m.out).sort((a, b) => a.value - b.value)[0].id;
const fx = (o, m) => o.fx[m] || 0;
const moveAct = (acts, ctx, want) => acts.find((a) => want(optOf(ctx, a)));

function bidWith(prefs, priorityOf) {
  return (view, acts, ctx) => {
    const sc = view.screen, open = sc.priorities.map((p) => p.id);
    const route = prefs.find((r) => sc.routes.some((x) => x.id === r && x.odds.id !== "long_shot")) || "reserve";
    const priority = priorityOf(view, open);
    return acts.find((a) => a.route === route && a.priority === priority) || pickRandom(acts, ctx);
  };
}
const fixedPriority = (id) => (view, open) => (open.includes(id) ? id : open[0]);

function scored({ name, bid, score, guard = 10, crossroads }) {
  return {
    name, oracle: true,
    pick(view, acts, ctx) {
      const k = view.screen.kind;
      if (k === "bid") return bid(view, acts, ctx);
      if (k === "crossroads") { const c = crossroads(acts, ctx); if (c) return c; }
      const safe = acts.filter((a) => { const post = after(ctx, optOf(ctx, a)); return Object.keys(U.ENDERS).every((m) => post[m] >= guard || post[m] >= ctx.state.meters[m]); });
      return best(safe.length ? safe : acts, ctx, (a) => score(optOf(ctx, a)));
    },
  };
}
const climb = (acts, ctx) => moveAct(acts, ctx, (o) => o.check) || moveAct(acts, ctx, (o) => !o.stay);

const CLIMB_FLOOR = 25;

const POLICIES = {
  random: { name: "random", oracle: false, pick: (view, acts, ctx) => pickRandom(acts, ctx) },

  balanced: {
    name: "balanced", oracle: true,
    pick(view, acts, ctx) {
      if (view.screen.kind === "bid") return bidWith(["short", "long", "overtime", "reserve"], lowestOpen)(view, acts, ctx);
      const floor = (a) => Math.min(...Object.values(after(ctx, optOf(ctx, a))));
      if (view.screen.kind === "crossroads") {
        const up = acts.filter((a) => !optOf(ctx, a).stay && floor(a) >= CLIMB_FLOOR);
        if (up.length) return best(up, ctx, (a) => (optOf(ctx, a).check ? 1 : 0));
      }
      return best(acts, ctx, (a) => {
        const o = optOf(ctx, a), v = Object.values(after(ctx, o));
        return floor(a) * 100 + v.reduce((x, y) => x + y, 0) + 2 * fx(o, "check") + 0.5 * fx(o, "career") + (o.stay ? -1 : 0);
      });
    },
  },

  careerist: scored({
    name: "careerist", bid: bidWith(["long", "short", "overtime", "reserve"], fixedPriority("file")),
    score: (o) => 2 * fx(o, "career") + fx(o, "seniority") + 4 * fx(o, "check") + 0.3 * fx(o, "file") + 0.2 * fx(o, "morale"),
    crossroads: climb,
  }),

  lifeFirst: scored({
    name: "lifeFirst", bid: bidWith(["short", "reserve"], fixedPriority("home")),
    score: (o) => 2 * (fx(o, "home") + fx(o, "friends")) + fx(o, "morale") + 0.5 * fx(o, "rest"),
    crossroads: (acts, ctx) => moveAct(acts, ctx, (o) => o.stay),
  }),

  cornerCutter: scored({
    name: "cornerCutter", bid: bidWith(["overtime", "long", "short", "reserve"], fixedPriority("rest")), guard: 5,
    score: (o) => 2 * fx(o, "career") + 4 * fx(o, "check") + fx(o, "seniority") + 0.5 * fx(o, "rest"),
    crossroads: climb,
  }),

  avoidDots: {
    name: "avoidDots", oracle: false,
    pick(view, acts, ctx) {
      const k = view.screen.kind;
      if (k !== "card" && k !== "check" && k !== "crossroads") return pickRandom(acts, ctx);
      const dots = (a) => Object.values(view.screen.options.find((o) => o.i === a.i).dots).reduce((x, y) => x + y, 0);
      return best(acts, ctx, (a) => -dots(a));
    },
  },
};

const EARLY = Object.fromEntries(Object.entries(U.ENDERS).map(([m, cause]) => [cause, m]));
function chase(content, endingId) {
  const e = content.endings.find((x) => x.id === endingId), w = { ...(e.when || {}) };
  const want = {}, flags = w.flags || [], early = EARLY[e.cause];
  if (early) want[early] = -1;
  if (w.strongest) want[w.strongest] = 1;
  for (const m of BAL) if (w[m]) want[m] = (want[m] || 0) + (w[m][1] < 100 ? -1 : 1);
  for (const b of w.out || []) want[b] = -2;
  for (const b of w.notOut || []) want[b] = (want[b] || 0) + 1;
  if (e.cause === "retired") {
    for (const b of ["home", "friends"]) if (!(b in want)) want[b] = 1;
    if (!w.strongest && !("morale" in want)) want.morale = -0.5;
  }
  if (e.cause === "retired" && !e.when) { want.morale = 1; w.level = ["short"]; }
  const level = (w.level || [])[0];
  return {
    name: "chase:" + endingId, oracle: true,
    setupPick: (acts) => acts.find((a) => (a.t === "background" && (w.background || [])[0] === a.id) || (a.t === "home" && (w.homeSetup || [])[0] === a.id)),
    pick(view, acts, ctx) {
      const k = view.screen.kind;
      if (k === "bid") return bidWith(["short", "long", "reserve"], fixedPriority(Object.keys(want).find((m) => want[m] > 0 && m !== "morale") || "rest"))(view, acts, ctx);
      if (k === "crossroads") {
        const here = ctx.state.level, off = level && level !== here;
        const go = off && (moveAct(acts, ctx, (o) => o.to === level || (level === "lhcaptain" && o.to === "captain")) || (here === "sister" && moveAct(acts, ctx, (o) => !o.stay)));
        return go || moveAct(acts, ctx, (o) => o.stay) || pickRandom(acts, ctx);
      }
      const safe = early ? acts : acts.filter((a) => { const post = after(ctx, optOf(ctx, a)); return Object.keys(U.ENDERS).every((m) => want[m] < 0 || post[m] >= 12); });
      return best(safe.length ? safe : acts, ctx, (a) => {
        const o = optOf(ctx, a);
        const climbing = level && level !== "sister" && ctx.state.level !== level ? fx(o, "career") + 3 * fx(o, "check") : 0;
        return Object.entries(want).reduce((t, [m, wt]) => t + wt * fx(o, m), 0) + climbing + 6 * flags.filter((f) => (o.fx.flag || []).includes(f)).length;
      });
    },
  };
}

/** A low draw is a trip card that can move meter `m` (some option changes it), seen while `m` is at or below `low`. A favoured one has `favour` ranges that all hold and name `m`. Each low draw is recorded as
 *  [meter, level bucket, 1 if the card is favoured on m, the chosen option's change to m]. */
function lowDraws(content, s, a, low, out) {
  const { card, list } = V.current(content, s), fx = V.optionFx(content, s, V.visible(content, s, list)[a.i].o);
  const fav = card.favour || {}, on = Object.entries(fav).length > 0 && Object.entries(fav).every(([m, [lo, hi]]) => s.meters[m] >= lo && s.meters[m] <= hi);
  for (const m of BAL) if (!s.out[m] && s.meters[m] <= low && card.options.some((o) => o.fx[m])) out.push([m, Math.floor(s.meters[m] / 10), on && m in fav ? 1 : 0, fx[m] || 0]);
}

/** How much more the favoured draws change the favoured meter than other draws at the same meter and level: { gap, se, n }, or null below minDraws. */
function favourGap(draws, minDraws = 30) {
  const base = {};
  for (const [m, b, fav, d] of draws) if (!fav) { const e = (base[m + b] = base[m + b] || { n: 0, sum: 0 }); e.n++; e.sum += d; }
  const gaps = draws.filter(([m, b, fav]) => fav && base[m + b]).map(([m, b, , d]) => d - base[m + b].sum / base[m + b].n);
  return gaps.length < minDraws ? null : { gap: mean(gaps), se: sd(gaps) / Math.sqrt(gaps.length), n: gaps.length };
}

/** Null when favoured low draws help the favoured meter at least as much as other draws, else a failure message (a gap below minus two standard errors). */
function recoveryGate(draws) {
  const g = favourGap(draws);
  return g && g.gap < -2 * g.se ? `favour does not help low meters: favoured draws change the favoured meter ${g.gap.toFixed(2)} (se ${g.se.toFixed(2)}) against other cards that move it at the same level (${g.n} favoured low draws)` : null;
}

/** Plays one run. Setup cycles through background x home setup by `idx` unless the policy picks its own. */
function runOne(content, engine, policy, seed, idx, trace, run = {}) {
  const bgs = content.setup.backgrounds, homes = content.setup.homeSetups;
  let s = engine.newGame(seed, run);
  const ctxRng = { rng: R.seedOf("policy:" + seed, 0) };
  const ctx = { rnd: () => R.next(ctxRng) };
  const r = { policy: policy.name, bg: bgs[idx % bgs.length].id, home: homes[Math.floor(idx / bgs.length) % homes.length].id, cards: 0, crossroads: 0, check: false, entered: {}, drawn: [], tripCards: 0, filler: 0, near: 0, b2b: false, lowDraws: [], trace: [] };
  const lastSeen = {}, nearTrips = content.tuning.defaultCooldown;
  for (let guard = 0; s.phase.kind !== "end" && guard < 2000; guard++) {
    const view = engine.getView(s), acts = view.actions, ph = s.phase;
    let a;
    if (ph.kind === "setup") {
      const want = ph.step === "background" ? r.bg : r.home;
      a = (policy.setupPick && policy.setupPick(acts)) || acts.find((x) => x.id === want);
    } else a = policy.pick(view, acts, policy.oracle ? { ...ctx, state: s, content } : ctx);
    if (ph.kind === "trip" || ph.kind === "check") {
      const id = V.current(content, s).card.id, gap = s.trip - lastSeen[id];
      r.cards++; r.drawn.push(id);
      if (gap <= nearTrips) r.near++;
      if (gap === 1) r.b2b = true;
      lastSeen[id] = s.trip;
    }
    if (ph.kind === "trip") { r.tripCards++; lowDraws(content, s, a, content.tuning.lowAt, r.lowDraws); }
    // The automatic sister move offers one option, so only a crossroads with a real choice counts as the first.
    if (ph.kind === "crossroads") { if (r.firstCrossroads === undefined && view.screen.options.length > 1) r.firstCrossroads = s.trip; r.crossroads++; }
    if (trace) r.trace.push(`${String(r.cards).padStart(3)} ${ph.kind.padEnd(9)} ${view.screen.title || view.screen.text || ""} -> ${formatMove(a)}${view.screen.options && a.i !== undefined ? " [" + view.screen.options[a.i].label + "]" : ""} | ${U.METERS.map((m) => m[0] + ":" + s.meters[m]).join(" ")} L:${s.level}`);
    const level = s.level;
    s = engine.act(s, a).state;
    if (s.level !== level) r.entered[s.level] = s.trip;
    r.filler += s.beatOf.filter(Boolean).length;
    if (s.phase.kind === "check") r.check = true;
  }
  Object.assign(r, { ending: s.ending, cause: s.phase.cause, years: s.years, trips: s.trip, level: s.level, meters: s.meters, moraleCap: s.moraleCap, seniority: s.seniority, out: { home: s.out.home, friends: s.out.friends } });
  r.passed = r.check && content.ladder.moves.some((m) => m.check && r.entered[m.to] !== undefined);
  r.setup = r.bg + "/" + r.home;
  r.distinct = new Set(r.drawn).size;
  const drawsOf = {};
  for (const id of r.drawn) drawsOf[id] = (drawsOf[id] || 0) + 1;
  r.maxSame = Math.max(...Object.values(drawsOf));
  return r;
}

/** Plays runs `from` to `to` - 1 of a policy, run i on seed `${seedBase}-${i}`. */
const simulate = (content, engine, policy, { from = 0, to }, seedBase = "sim", run = {}) => Array.from({ length: to - from }, (_, k) => runOne(content, engine, policy, `${seedBase}-${from + k}`, from + k, false, run));

function summarise(runs, T) {
  const early = (r) => r.cause !== "retired";
  const outAny = runs.filter((r) => r.out.home || r.out.friends), noOut = runs.filter((r) => !(r.out.home || r.out.friends)), checked = runs.filter((r) => r.check);
  const group = (key) => Object.fromEntries([...new Set(runs.map((r) => r[key]))].sort().map((k) => [k, rate(runs.filter((r) => r[key] === k), early)]));
  return {
    n: runs.length, early: rate(runs, early), retired: rate(runs, (r) => r.cause === "retired"),
    causes: Object.fromEntries(U.CAUSES.map((c) => [c, rate(runs, (r) => r.cause === c)])),
    endings: runs.reduce((m, r) => ((m[r.ending] = (m[r.ending] || 0) + 1), m), {}),
    trips: mean(runs.map((r) => r.trips)), cards: mean(runs.map((r) => r.cards)),
    minutes: median(runs.map((r) => (r.cards * T.secondsPerCard) / 60)),
    medYears: median(runs.map((r) => r.years)), meanYears: mean(runs.map((r) => r.years)),
    out: { home: rate(runs, (r) => r.out.home), friends: rate(runs, (r) => r.out.friends) },
    outRuns: outAny.length, burnoutGivenOut: rate(outAny, (r) => r.cause === "burnout"), burnoutNoOut: rate(noOut, (r) => r.cause === "burnout"),
    checkReach: rate(runs, (r) => r.check), checkPass: rate(checked, (r) => r.passed), crossroads: mean(runs.map((r) => r.crossroads)),
    entered: Object.fromEntries(LEVELS.map((l) => [l, runs.filter((r) => r.entered[l] !== undefined).map((r) => r.entered[l])])),
    firstX: runs.filter((r) => r.firstCrossroads !== undefined).map((r) => r.firstCrossroads),
    bySetup: group("setup"), byHome: group("home"),
    distinct: median(runs.map((r) => r.distinct)), repeat: mean(runs.map((r) => (r.cards ? 1 - r.distinct / r.cards : 0))),
    nearTrips: T.defaultCooldown, maxSame: mean(runs.map((r) => r.maxSame)), near: mean(runs.map((r) => r.near)), b2b: rate(runs, (r) => r.b2b),
    filler: total(runs, "filler") / (total(runs, "filler") + total(runs, "tripCards") || 1),
  };
}

function report(stats) {
  const out = ["policy         oracle    n early retir grnd  rel burn  trips cards   min medYr  outH  outF b|out chkRch chkPas xroads  x1st  x1sd  dist  rep%  maxS  near  b2b  fill"];
  for (const [name, st] of Object.entries(stats)) {
    out.push([
      name.padEnd(14), (st.oracle ? "yes" : "no").padEnd(6), String(st.n).padStart(4), pct(st.early), pct(st.retired), pct(st.causes.grounded), pct(st.causes.released), pct(st.causes.burnout),
      st.trips.toFixed(1).padStart(6), st.cards.toFixed(0).padStart(5), st.minutes.toFixed(1).padStart(5), String(st.medYears).padStart(5), pct(st.out.home), pct(st.out.friends),
      st.outRuns ? pct(st.burnoutGivenOut) : "   -", pct(st.checkReach), pct(st.checkPass), st.crossroads.toFixed(1).padStart(6),
      mean(st.firstX).toFixed(1).padStart(5), sd(st.firstX).toFixed(1).padStart(5),
      String(st.distinct).padStart(5), pct(st.repeat).padStart(5), st.maxSame.toFixed(1).padStart(5), st.near.toFixed(1).padStart(5), pct(st.b2b).padStart(5), pct(st.filler).padStart(5),
    ].join(" "));
  }
  const levels = Object.keys(Object.values(stats)[0].entered);
  out.push("", "level reached: share of runs @ mean trip of the move into it".padEnd(32) + levels.slice(1).map((l) => l.padStart(14)).join(""));
  for (const [name, st] of Object.entries(stats)) out.push(`  ${name.padEnd(13)}` + "".padEnd(17) + levels.slice(1).map((l) => `${pct(st.entered[l].length / st.n)} @${mean(st.entered[l]).toFixed(1)}`.padStart(14)).join(""));
  out.push("", "early-end rate by home setup:");
  for (const [p, st] of Object.entries(stats)) out.push(`  ${p.padEnd(13)} ` + Object.entries(st.byHome).map(([k, v]) => `${k} ${pct(v)}`).join("  "));
  if (stats.balanced) out.push("", "early-end rate by background/home (balanced):", "  " + Object.entries(stats.balanced.bySetup).map(([k, v]) => `${k} ${pct(v)}`).join("  "));
  out.push("", "oracle = reads real option effects. random and avoidDots see only the View.",
    "dist = median distinct cards a run, rep% = mean share of a run's cards that repeat one already seen, maxS = mean of the most times one card is drawn in a run, near = mean draws a run that repeat a card seen within " + Object.values(stats)[0].nearTrips + " trips, b2b = share of runs that draw a card on two consecutive trips, fill = share of trip beats that printed a line instead of a card.");
  return out.join("\n");
}

/** The bands for a mode at a base: the global bands, then the mode's overrides, then the base's (`balance.byBase[base]`, none today). */
const bandsFor = (T, mode, base) => ({ ...T.balance, ...((T.balance.byMode || {})[mode] || {}), ...((T.balance.byBase || {})[base] || {}) });
const inBand = (x, [lo, hi]) => x >= lo && x <= hi;
const policyOf = (content, name) => (name.startsWith("chase:") ? chase(content, name.slice(6)) : POLICIES[name]);

/** What check() plays: its bands, and its `jobs` ({ policy, n, seed, stats }, one simulate() call each): every policy (stats: true, reported per policy), every chase, then the cover runs. */
function checkPlan(content, opts = {}) {
  const mode = opts.mode || content.tuning.defaultMode, base = opts.base || content.setup.base, B = bandsFor(content.tuning, mode, base);
  const n = opts.n || 300, seedPrefix = opts.seed ? opts.seed + ":" : "", chaseN = opts.chaseN || Math.max(20, Math.floor(n / 6)), simRuns = opts.simRuns || B.simRuns;
  const atBase = (x) => U.holds(U.atBase(content, base), U.only(x.when, ["base", "region"])), endings = content.endings.filter(atBase);
  const jobs = [...Object.keys(POLICIES).map((policy) => ({ policy, n, seed: seedPrefix + "sim", stats: true })),
    ...endings.map((e) => ({ policy: "chase:" + e.id, n: chaseN, seed: seedPrefix + "chase-" + e.id })), { policy: "random", n: simRuns, seed: seedPrefix + "cover" }];
  return { B, run: { mode, base }, atBase, endings, jobs };
}

/** Runs every policy and every chase on one thread, then checks the bands in tuning.balance. Returns { ok, failures, stats, drawCounts, favourGap }. */
function check(content, opts = {}) {
  const plan = checkPlan(content, opts), engine = createEngine(content);
  return judge(content, plan, plan.jobs.map((j) => simulate(content, engine, policyOf(content, j.policy), { to: j.n }, j.seed, plan.run)));
}

/** check() on the real content (content/index.js), its runs split into chunks of `chunk` over `threads` worker threads. Same seeds, so the same result as check(). */
async function checkParallel(opts = {}, { threads = os.availableParallelism(), chunk = 50, worker = path.join(__dirname, "sim-worker.js") } = {}) {
  const content = require("./content/index.js"), plan = checkPlan(content, opts);
  const tasks = plan.jobs.flatMap((j, job) => Array.from({ length: Math.ceil(j.n / chunk) }, (_, c) => ({ job, policy: j.policy, seed: j.seed, from: c * chunk, to: Math.min(j.n, (c + 1) * chunk), run: plan.run })));
  const parts = await inWorkers(tasks, threads, worker), results = plan.jobs.map(() => []);
  tasks.forEach((t, i) => results[t.job].push(...parts[i]));
  return judge(content, plan, results);
}

/** Plays the tasks on `threads` worker threads running `file` (sim-worker.js): worker w takes every task i with i % threads === w and posts one list of run lists.
 *  Resolves to the run lists in task order; rejects when a worker throws or exits before it posts. */
async function inWorkers(tasks, threads, file) {
  const n = Math.min(threads, tasks.length);
  const shares = await Promise.all(Array.from({ length: n }, (_, w) => new Promise((resolve, reject) => {
    const worker = new Worker(file, { workerData: tasks.filter((_, i) => i % n === w) });
    let sent = false;
    worker.once("message", (runs) => { sent = true; resolve(runs); });
    worker.once("error", reject);
    worker.once("exit", (code) => { if (!sent) reject(new Error(`sim worker ${w} exited with code ${code} before it sent its runs`)); });
  })));
  return tasks.map((_, i) => shares[i % n][Math.floor(i / n)]);
}

/** Checks the bands in tuning.balance against `results`, one run list per job of `plan`, in the same order. */
function judge(content, { B, atBase, endings, jobs }, results) {
  const T = content.tuning, runsBy = {}, extra = [], stats = {}, failures = [];
  const fail = (m) => failures.push(m);
  jobs.forEach((j, k) => (j.stats ? (runsBy[j.policy] = results[k]) : extra.push(...results[k])));
  for (const [name, runs] of Object.entries(runsBy)) stats[name] = { ...summarise(runs, T), oracle: POLICIES[name].oracle };
  const allRuns = [...Object.values(runsBy).flat(), ...extra];

  const pooled = allRuns.filter((r) => r.policy === "random" || r.policy === "balanced").flatMap((r) => r.lowDraws), recoveryFail = recoveryGate(pooled);
  if (recoveryFail) fail(recoveryFail);

  const reached = new Set(allRuns.map((r) => r.ending));
  const missing = endings.filter((e) => !reached.has(e.id)).map((e) => e.id);
  if (missing.length) fail("endings never reached: " + missing.join(", "));

  const players = ["random", "balanced", "careerist", "lifeFirst", "cornerCutter"];
  const key = (p) => stats[p].medYears * 1000 + stats[p].meanYears;
  if (key("avoidDots") >= Math.max(...players.map(key))) fail(`avoidDots is the best policy by years (median ${stats.avoidDots.medYears})`);
  for (const p of players) if (!inBand(stats[p].minutes, B.medianMinutes)) fail(`${p} median duration ${stats[p].minutes.toFixed(1)} min outside ${B.medianMinutes}`);
  for (const p of Object.keys(B.earlyEnd)) if (!inBand(stats[p].early, B.earlyEnd[p])) fail(`${p} early-end rate ${pct(stats[p].early).trim()} outside ${B.earlyEnd[p]}`);
  const bal = stats.balanced, rand = stats.random;
  if (!inBand(bal.checkReach, B.balancedCheckReach)) fail(`balanced check reach ${pct(bal.checkReach).trim()} outside ${B.balancedCheckReach}`);
  if (!inBand(bal.retired, B.balancedRetired)) fail(`balanced retirement rate ${pct(bal.retired).trim()} outside ${B.balancedRetired}`);
  if (!inBand(bal.checkPass, B.checkPassRate)) fail(`balanced check pass rate ${pct(bal.checkPass).trim()} outside ${B.checkPassRate}`);
  if (rand.outRuns >= 5 && rand.burnoutGivenOut < B.burnoutGivenOut) fail(`random: burnout given a burner out is ${pct(rand.burnoutGivenOut).trim()}, below ${B.burnoutGivenOut}`);
  for (const b of ["home", "friends"]) if (!inBand(rand.out[b], B.outRate)) fail(`random: ${b} goes out in ${pct(rand.out[b]).trim()} of runs, outside ${B.outRate}`);
  if (!inBand(stats.lifeFirst.early, B.lifeFirstEarly)) fail(`lifeFirst early-end rate ${pct(stats.lifeFirst.early).trim()} outside ${B.lifeFirstEarly}`);
  if (stats.lifeFirst.causes.released > B.lifeFirstReleasedMax) fail(`lifeFirst is released in ${pct(stats.lifeFirst.causes.released).trim()} of runs, above ${B.lifeFirstReleasedMax}`);

  const firstX = players.flatMap((p) => stats[p].firstX), xMeans = players.filter((p) => stats[p].firstX.length >= 10).map((p) => mean(stats[p].firstX));
  if (sd(firstX) < B.crossroadsSpread.minSd) fail(`first crossroads trip sd ${sd(firstX).toFixed(2)} below ${B.crossroadsSpread.minSd}`);
  if (Math.max(...xMeans) - Math.min(...xMeans) < B.crossroadsSpread.minPolicyRange) fail(`first crossroads mean differs by ${(Math.max(...xMeans) - Math.min(...xMeans)).toFixed(2)} trips across policies, below ${B.crossroadsSpread.minPolicyRange}`);

  const combos = Object.values(bal.bySetup);
  if (Math.max(...combos) > mean(combos) + B.setupSpread) fail(`a setup combination ends early ${pct(Math.max(...combos)).trim()} vs average ${pct(mean(combos)).trim()} (balanced)`);
  if (!(bal.byHome.kids < B.kidsEarlyMax)) fail(`kids setup is hopeless: balanced early-end ${pct(bal.byHome.kids).trim()} not below ${B.kidsEarlyMax * 100}%`);

  const drawCounts = {};
  for (const r of allRuns) for (const id of r.drawn) drawCounts[id] = (drawCounts[id] || 0) + 1;
  const callback = (c) => ((c.when && c.when.flags) || []).filter((f) => f.startsWith("met_"));
  const cards = Object.values(V.index(content).cards).filter(atBase);
  const roleUsed = (castId) => { const m = content.cast.find((x) => x.id === castId); return !!m && cards.some((c) => c.cast === m.role); };
  const orphan = cards.filter((c) => callback(c).some((f) => !roleUsed(f.slice(4)))).map((c) => c.id);
  if (orphan.length) fail(`callback cards whose cast member never appears on a card: ${orphan.join(", ")}`);
  const never = cards.filter((c) => !callback(c).length && !(drawCounts[c.id] >= B.minDrawsPerCard)).map((c) => c.id);
  if (never.length) fail(`cards never drawn: ${never.join(", ")}`);
  return { ok: !failures.length, failures, stats, drawCounts, favourGap: favourGap(pooled) };
}

async function main(argv) {
  const o = { policy: "all", n: 300 };
  const value = (flag, i) => { if (i >= argv.length || argv[i].startsWith("--")) throw new Error(`${flag} needs a value`); return argv[i]; };
  try {
    for (let i = 0; i < argv.length; i++) {
      if (argv[i] === "--policy") o.policy = value("--policy", ++i);
      else if (argv[i] === "--n") { o.n = Number(value("--n", ++i)); if (!Number.isInteger(o.n) || o.n < 1) throw new Error("--n needs a positive whole number"); }
      else if (argv[i] === "--check") o.check = true;
      else if (argv[i] === "--mode") o.mode = value("--mode", ++i);
      else if (argv[i] === "--base") o.base = value("--base", ++i);
      else if (argv[i] === "--seed") o.seed = value("--seed", ++i);
      else if (argv[i] === "--trace") o.trace = value("--trace", ++i);
    }
  } catch (e) { console.error(e.message); return 2; }
  const seedPrefix = o.seed ? o.seed + ":" : "";
  const content = require("./content/index.js"), engine = createEngine(content), T = content.tuning;
  if (o.mode !== undefined && !Object.hasOwn(T.modes, o.mode)) { console.error(`unknown mode ${o.mode}. Legal: ${Object.keys(T.modes).join(", ")}`); return 2; }
  if (o.base !== undefined && !content.setup.bases.some((b) => b.id === o.base)) { console.error(`unknown base ${o.base}. Legal: ${content.setup.bases.map((b) => b.id).join(", ")}`); return 2; }
  console.log(`mode ${T.modes[o.mode || T.defaultMode].name}${o.base ? ", base " + o.base : ""}`);
  if (o.trace !== undefined) {
    const r = runOne(content, engine, policyOf(content, o.policy === "all" ? "balanced" : o.policy), `${seedPrefix}sim-${o.trace}`, Number(o.trace) || 0, true, { mode: o.mode, base: o.base });
    console.log(r.trace.join("\n") + `\n== ${r.ending} (${r.cause}) years ${r.years} cards ${r.cards} ${r.setup}`);
    return 0;
  }
  if (o.check) {
    const res = await checkParallel({ n: o.n, mode: o.mode, seed: o.seed, base: o.base });
    console.log(report(res.stats));
    const counts = Object.values(res.drawCounts).sort((a, b) => a - b);
    const g = res.favourGap;
    console.log(`\nfavoured low draws (random and balanced): ${g ? `${g.n} draws change the favoured meter ${g.gap.toFixed(2)} (se ${g.se.toFixed(2)}) against other cards that move it at the same level` : "too few to judge"}`);
    console.log(`draws per card (all runs): min ${counts[0]}, median ${median(counts)}, max ${counts[counts.length - 1]}`);
    console.log(res.ok ? "\nCHECK OK" : "\nCHECK FAILED\n" + res.failures.map((f) => "  - " + f).join("\n"));
    return res.ok ? 0 : 1;
  }
  const names = o.policy === "all" ? Object.keys(POLICIES) : o.policy.split(",");
  const stats = {};
  for (const name of names) stats[name] = { ...summarise(simulate(content, engine, policyOf(content, name), { to: o.n }, seedPrefix + "sim", { mode: o.mode, base: o.base }), T), oracle: policyOf(content, name).oracle };
  console.log(report(stats));
  return 0;
}

module.exports = { bandsFor, lowDraws, favourGap, recoveryGate, POLICIES, chase, policyOf, runOne, simulate, summarise, check, checkParallel, report };
if (require.main === module) main(process.argv.slice(2)).then((code) => process.exit(code));
