#!/usr/bin/env node
"use strict";
/* Pilot Life v2 balance sim. Plays bot policies through createEngine and reports what the runs looked like.
   node pilot-life-v2/sim.js --policy all --n 300 [--check] [--trace SEED]
   Policies get the View and its actions, as a player does. A policy with `oracle: true` also gets ctx.state and
   ctx.content, so it can read the real option effects the preview dots only hint at; the report labels those.
   --check gates on the bands in content/tuning.js `balance`; exit 1 when a gate fails. */
const { createEngine } = require("./engine.js");
const V = require("./view.js");
const U = require("./rules.js");
const R = require("./rng.js");
const { formatMove } = require("./moves.js");

const BAL = U.BALANCE;
const median = (a) => { const s = a.slice().sort((x, y) => x - y); const h = s.length >> 1; return s.length ? (s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2) : 0; };
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
const rate = (a, f) => (a.length ? a.filter(f).length / a.length : 0);
const pct = (x) => (100 * x).toFixed(0).padStart(3) + "%";
const clamp100 = (x) => Math.min(100, Math.max(0, x));

// ---------------------------------------------------------------- policy helpers
const pickRandom = (acts, ctx) => acts[Math.floor(ctx.rnd() * acts.length)];
/** Highest score wins; ties go to a random one. */
function best(acts, ctx, score) {
  let top = -Infinity, tied = [];
  for (const a of acts) { const sc = score(a); if (sc > top + 1e-9) { top = sc; tied = [a]; } else if (Math.abs(sc - top) <= 1e-9) tied.push(a); }
  return pickRandom(tied, ctx);
}
/** The real option (or crossroads move) behind a `choose` action. Oracle only. */
const optOf = (ctx, a) => V.visible(ctx.state, V.current(ctx.content, ctx.state).list)[a.i].o;
const after = (ctx, o) => Object.fromEntries(BAL.map((m) => [m, ctx.state.out[m] ? 100 : clamp100(ctx.state.meters[m] + (o.fx[m] || 0))]));
const lowestOpen = (view) => view.header.meters.filter((m) => BAL.includes(m.id) && !m.out).sort((a, b) => a.value - b.value)[0].id;
const fx = (o, m) => o.fx[m] || 0;
const moveAct = (acts, ctx, want) => acts.find((a) => want(optOf(ctx, a)));

/** Bid choice: first preferred route not marked LONG SHOT, with a priority. */
function bidWith(prefs, priorityOf) {
  return (view, acts, ctx) => {
    const sc = view.screen, open = sc.priorities.map((p) => p.id);
    const route = prefs.find((r) => sc.routes.some((x) => x.id === r && x.odds !== "LONG SHOT")) || "reserve";
    const priority = priorityOf(view, open);
    return acts.find((a) => a.route === route && a.priority === priority) || pickRandom(acts, ctx);
  };
}
const fixedPriority = (id) => (view, open) => (open.includes(id) ? id : open[0]);

/** A policy from an option score and a crossroads rule. `guard` skips options that sink REST, FILE or MORALE below it. */
function scored({ name, bid, score, guard = 10, crossroads }) {
  return {
    name, oracle: true,
    pick(view, acts, ctx) {
      const k = view.screen.kind;
      if (k === "bid") return bid(view, acts, ctx);
      if (k === "crossroads") { const c = crossroads(acts, ctx); if (c) return c; }
      const safe = acts.filter((a) => { const post = after(ctx, optOf(ctx, a)); return ["rest", "file", "morale"].every((m) => post[m] >= guard || post[m] >= ctx.state.meters[m]); });
      return best(safe.length ? safe : acts, ctx, (a) => score(optOf(ctx, a)));
    },
  };
}
const climb = (acts, ctx) => moveAct(acts, ctx, (o) => o.check) || moveAct(acts, ctx, (o) => !o.stay);

/** The balanced bot takes a promotion move when it would leave every balance meter at or above this. */
const CLIMB_FLOOR = 25;

const POLICIES = {
  random: { name: "random", oracle: false, pick: (view, acts, ctx) => pickRandom(acts, ctx) },

  /** Maximises the lowest balance meter after each option. */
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
    score: (o) => 2 * fx(o, "career") + 3 * fx(o, "skill") + fx(o, "seniority") + 4 * fx(o, "check") + 0.3 * fx(o, "file") + 0.2 * fx(o, "morale"),
    crossroads: climb,
  }),

  lifeFirst: scored({
    name: "lifeFirst", bid: bidWith(["short", "reserve"], fixedPriority("home")),
    score: (o) => 2 * (fx(o, "home") + fx(o, "friends")) + fx(o, "morale") + 0.5 * fx(o, "rest"),
    crossroads: (acts, ctx) => moveAct(acts, ctx, (o) => o.stay),
  }),

  /** Chases CAREER and skill and ignores what it costs FILE. */
  cornerCutter: scored({
    name: "cornerCutter", bid: bidWith(["overtime", "long", "short", "reserve"], fixedPriority("rest")), guard: 5,
    score: (o) => 2 * fx(o, "career") + 3 * fx(o, "skill") + 4 * fx(o, "check") + fx(o, "seniority") + 0.5 * fx(o, "rest"),
    crossroads: climb,
  }),

  /** Picks the option with the fewest preview dots. It needs no oracle: that is the point. */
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

const EARLY = { grounded: "rest", released: "file", burnout: "morale" };
/** A policy that steers toward one ending, read from its `when` and cause. */
function chase(content, endingId) {
  const e = content.endings.find((x) => x.id === endingId), w = { ...(e.when || {}) };
  const want = {}, flags = w.flags || [], early = EARLY[e.cause];
  if (early) want[early] = -1;
  if (w.strongest) want[w.strongest] = 1;
  for (const m of BAL) if (w[m]) want[m] = (want[m] || 0) + (w[m][1] < 100 ? -1 : 1);
  for (const b of w.out || []) want[b] = -2;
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
        const go = off && (moveAct(acts, ctx, (o) => (level === "captain" ? o.check : o.to === level)) || (here === "sister" && moveAct(acts, ctx, (o) => !o.stay)));
        return go || moveAct(acts, ctx, (o) => o.stay) || pickRandom(acts, ctx);
      }
      const safe = early ? acts : acts.filter((a) => { const post = after(ctx, optOf(ctx, a)); return ["rest", "file", "morale"].every((m) => want[m] < 0 || post[m] >= 12); });
      return best(safe.length ? safe : acts, ctx, (a) => {
        const o = optOf(ctx, a);
        // CAREER comes from choices, so an ending that needs a higher rung chases CAREER and check points until it gets there.
        const climbing = level && level !== "sister" && ctx.state.level !== level ? fx(o, "career") + 3 * fx(o, "check") : 0;
        return Object.entries(want).reduce((t, [m, wt]) => t + wt * fx(o, m), 0) + climbing + 6 * flags.filter((f) => (o.fx.flag || []).includes(f)).length;
      });
    },
  };
}

// ---------------------------------------------------------------- one run
/** Plays one run. Setup cycles through background x home setup by `idx` unless the policy picks its own. */
function runOne(content, engine, policy, seed, idx, trace) {
  const bgs = content.setup.backgrounds, homes = content.setup.homeSetups;
  let s = engine.newGame(seed);
  const ctxRng = { rng: R.seedOf("policy:" + seed, 0) };
  const ctx = { rnd: () => R.next(ctxRng) };
  const r = { policy: policy.name, bg: bgs[idx % bgs.length].id, home: homes[Math.floor(idx / bgs.length) % homes.length].id, cards: 0, crossroads: 0, check: false, drawn: [], trace: [] };
  for (let guard = 0; s.phase.kind !== "end" && guard < 2000; guard++) {
    const view = engine.getView(s), acts = view.actions, ph = s.phase;
    let a;
    if (ph.kind === "setup") {
      const want = ph.step === "background" ? r.bg : r.home;
      a = (policy.setupPick && policy.setupPick(acts)) || acts.find((x) => x.id === want);
    } else a = policy.pick(view, acts, policy.oracle ? { ...ctx, state: s, content } : ctx);
    if (ph.kind === "trip" || ph.kind === "check") { r.cards++; r.drawn.push(V.current(content, s).card.id); }
    if (ph.kind === "crossroads") { if (!r.crossroads) r.firstCrossroads = s.trip; r.crossroads++; }
    if (trace) r.trace.push(`${String(r.cards).padStart(3)} ${ph.kind.padEnd(9)} ${view.screen.title || view.screen.text || ""} -> ${formatMove(a)}${view.screen.options && a.i !== undefined ? " [" + view.screen.options[a.i].label + "]" : ""} | ${U.METERS.map((m) => m[0] + ":" + s.meters[m]).join(" ")} L:${s.level}`);
    s = engine.act(s, a).state;
    if (s.phase.kind === "check") r.check = true;
  }
  Object.assign(r, { ending: s.ending, cause: s.phase.cause, years: s.years, trips: s.trip, level: s.level, out: { home: s.out.home, friends: s.out.friends } });
  r.passed = r.check && s.level === "captain";
  r.setup = r.bg + "/" + r.home;
  return r;
}

const simulate = (content, engine, policy, n, seedBase = "sim") => Array.from({ length: n }, (_, i) => runOne(content, engine, policy, `${seedBase}-${i}`, i));

// ---------------------------------------------------------------- stats
function summarise(runs, T) {
  const early = (r) => r.cause !== "retired";
  const outAny = runs.filter((r) => r.out.home || r.out.friends), noOut = runs.filter((r) => !(r.out.home || r.out.friends)), checked = runs.filter((r) => r.check);
  const group = (key) => Object.fromEntries([...new Set(runs.map((r) => r[key]))].sort().map((k) => [k, rate(runs.filter((r) => r[key] === k), early)]));
  return {
    n: runs.length, early: rate(runs, early), retired: rate(runs, (r) => r.cause === "retired"),
    causes: Object.fromEntries(["retired", "grounded", "released", "burnout"].map((c) => [c, rate(runs, (r) => r.cause === c)])),
    endings: runs.reduce((m, r) => ((m[r.ending] = (m[r.ending] || 0) + 1), m), {}),
    trips: mean(runs.map((r) => r.trips)), cards: mean(runs.map((r) => r.cards)),
    minutes: median(runs.map((r) => (r.cards * T.secondsPerCard) / 60)),
    medYears: median(runs.map((r) => r.years)), meanYears: mean(runs.map((r) => r.years)),
    out: { home: rate(runs, (r) => r.out.home), friends: rate(runs, (r) => r.out.friends) },
    outRuns: outAny.length, burnoutGivenOut: rate(outAny, (r) => r.cause === "burnout"), burnoutNoOut: rate(noOut, (r) => r.cause === "burnout"),
    checkReach: rate(runs, (r) => r.check), checkPass: rate(checked, (r) => r.passed), crossroads: mean(runs.map((r) => r.crossroads)),
    firstX: runs.filter((r) => r.firstCrossroads !== undefined).map((r) => r.firstCrossroads),
    bySetup: group("setup"), byHome: group("home"),
  };
}

function report(stats) {
  const out = ["policy         oracle    n early retir grnd  rel burn  trips cards   min medYr  outH  outF b|out chkRch chkPas xroads  x1st  x1sd"];
  for (const [name, st] of Object.entries(stats)) {
    out.push([
      name.padEnd(14), (st.oracle ? "yes" : "no").padEnd(6), String(st.n).padStart(4), pct(st.early), pct(st.retired), pct(st.causes.grounded), pct(st.causes.released), pct(st.causes.burnout),
      st.trips.toFixed(1).padStart(6), st.cards.toFixed(0).padStart(5), st.minutes.toFixed(1).padStart(5), String(st.medYears).padStart(5), pct(st.out.home), pct(st.out.friends),
      st.outRuns ? pct(st.burnoutGivenOut) : "   -", pct(st.checkReach), pct(st.checkPass), st.crossroads.toFixed(1).padStart(6),
      mean(st.firstX).toFixed(1).padStart(5), sd(st.firstX).toFixed(1).padStart(5),
    ].join(" "));
  }
  out.push("", "early-end rate by home setup:");
  for (const [p, st] of Object.entries(stats)) out.push(`  ${p.padEnd(13)} ` + Object.entries(st.byHome).map(([k, v]) => `${k} ${pct(v)}`).join("  "));
  if (stats.balanced) out.push("", "early-end rate by background/home (balanced):", "  " + Object.entries(stats.balanced.bySetup).map(([k, v]) => `${k} ${pct(v)}`).join("  "));
  out.push("", "oracle = reads real option effects. random and avoidDots see only the View.");
  return out.join("\n");
}

// ---------------------------------------------------------------- gates
const inBand = (x, [lo, hi]) => x >= lo && x <= hi;
/** Runs every policy and every chase, then checks the bands in tuning.balance. Returns { ok, failures, stats, drawCounts }. */
function check(content, opts = {}) {
  const T = content.tuning, B = T.balance, engine = createEngine(content);
  const n = opts.n || 300, chaseN = opts.chaseN || Math.max(20, Math.floor(n / 6)), simRuns = opts.simRuns || B.simRuns;
  const runsBy = {}, stats = {}, failures = [];
  const fail = (m) => failures.push(m);
  for (const [name, p] of Object.entries(POLICIES)) runsBy[name] = simulate(content, engine, p, n);
  const extra = content.endings.flatMap((e) => simulate(content, engine, chase(content, e.id), chaseN, "chase-" + e.id));
  extra.push(...simulate(content, engine, POLICIES.random, simRuns, "cover"));
  for (const [name, runs] of Object.entries(runsBy)) stats[name] = { ...summarise(runs, T), oracle: POLICIES[name].oracle };
  const allRuns = [...Object.values(runsBy).flat(), ...extra];

  const reached = new Set(allRuns.map((r) => r.ending));
  const missing = content.endings.filter((e) => !reached.has(e.id)).map((e) => e.id);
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

  // Crossroads timing should come from play, not a timer: the first crossroads trip varies within a policy and between policies.
  const firstX = players.flatMap((p) => stats[p].firstX), xMeans = players.filter((p) => stats[p].firstX.length >= 10).map((p) => mean(stats[p].firstX));
  if (sd(firstX) < B.crossroadsSpread.minSd) fail(`first crossroads trip sd ${sd(firstX).toFixed(2)} below ${B.crossroadsSpread.minSd}`);
  if (Math.max(...xMeans) - Math.min(...xMeans) < B.crossroadsSpread.minPolicyRange) fail(`first crossroads mean differs by ${(Math.max(...xMeans) - Math.min(...xMeans)).toFixed(2)} trips across policies, below ${B.crossroadsSpread.minPolicyRange}`);

  const combos = Object.values(bal.bySetup);
  if (Math.max(...combos) > mean(combos) + B.setupSpread) fail(`a setup combination ends early ${pct(Math.max(...combos)).trim()} vs average ${pct(mean(combos)).trim()} (balanced)`);
  if (!(bal.byHome.kids < B.kidsEarlyMax)) fail(`kids setup is hopeless: balanced early-end ${pct(bal.byHome.kids).trim()} not below ${B.kidsEarlyMax * 100}%`);

  const drawCounts = {};
  for (const r of allRuns) for (const id of r.drawn) drawCounts[id] = (drawCounts[id] || 0) + 1;
  // Callback cards (when.flags met_<castId>) depend on a chain of luck, so they are checked structurally instead:
  // the flag's cast member must exist and its role must be used by some card that sets the flag when resolved.
  const callback = (c) => ((c.when && c.when.flags) || []).filter((f) => f.startsWith("met_"));
  const cards = Object.values(V.index(content).cards);
  const roleUsed = (castId) => { const m = content.cast.find((x) => x.id === castId); return !!m && cards.some((c) => c.cast === m.role); };
  const orphan = cards.filter((c) => callback(c).some((f) => !roleUsed(f.slice(4)))).map((c) => c.id);
  if (orphan.length) fail(`callback cards whose cast member never appears on a card: ${orphan.join(", ")}`);
  const never = cards.filter((c) => !callback(c).length && !(drawCounts[c.id] >= B.minDrawsPerCard)).map((c) => c.id);
  if (never.length) fail(`cards never drawn: ${never.join(", ")}`);
  return { ok: !failures.length, failures, stats, drawCounts };
}

// ---------------------------------------------------------------- cli
function main(argv) {
  const o = { policy: "all", n: 300 };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--policy") o.policy = argv[++i];
    else if (argv[i] === "--n") o.n = Number(argv[++i]);
    else if (argv[i] === "--check") o.check = true;
    else if (argv[i] === "--trace") o.trace = argv[++i];
  }
  const content = require("./content/index.js"), engine = createEngine(content), T = content.tuning;
  const policyOf = (name) => (name.startsWith("chase:") ? chase(content, name.slice(6)) : POLICIES[name]);
  if (o.trace !== undefined) {
    const r = runOne(content, engine, policyOf(o.policy === "all" ? "balanced" : o.policy), `trace-${o.trace}`, Number(o.trace) || 0, true);
    console.log(r.trace.join("\n") + `\n== ${r.ending} (${r.cause}) years ${r.years} cards ${r.cards} ${r.setup}`);
    return 0;
  }
  if (o.check) {
    const res = check(content, { n: o.n });
    console.log(report(res.stats));
    const counts = Object.values(res.drawCounts).sort((a, b) => a - b);
    console.log(`\ndraws per card (all runs): min ${counts[0]}, median ${median(counts)}, max ${counts[counts.length - 1]}`);
    console.log(res.ok ? "\nCHECK OK" : "\nCHECK FAILED\n" + res.failures.map((f) => "  - " + f).join("\n"));
    return res.ok ? 0 : 1;
  }
  const names = o.policy === "all" ? Object.keys(POLICIES) : o.policy.split(",");
  const stats = {};
  for (const name of names) stats[name] = { ...summarise(simulate(content, engine, policyOf(name), o.n), T), oracle: policyOf(name).oracle };
  console.log(report(stats));
  return 0;
}

module.exports = { POLICIES, chase, runOne, simulate, summarise, check, report };
if (require.main === module) process.exit(main(process.argv.slice(2)));
