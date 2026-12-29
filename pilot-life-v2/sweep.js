#!/usr/bin/env node
"use strict";
/* Pilot Life v2 invariant sweep: plays n random-policy runs in every mode at every base, hidden bases included, and fails on a crash, a run that never reaches an ending, or a stat out of range.
   node pilot-life-v2/sweep.js [--n 300]   gates.sh runs n=300; pl-ship runs n=2000. It reuses sim.js's simulate(), so a failing seed replays with sim.js --trace. */
const { createEngine } = require("./engine.js");
const U = require("./rules.js");
const { POLICIES, simulate: simulateRuns } = require("./sim.js");

/** The problems with one finished run record from sim.js's runOne, [] when it is sound. */
function violations(r) {
  const bad = [];
  if (!r.ending) bad.push("no ending");
  if (!U.CAUSES.includes(r.cause)) bad.push(`unknown cause ${r.cause}`);
  if (!(r.cards > 0)) bad.push("played no cards");
  if (!(r.trips >= 0 && r.years >= 0)) bad.push(`trips ${r.trips}, years ${r.years}`);
  for (const [m, v] of Object.entries(r.meters)) if (!(v >= 0 && v <= 100)) bad.push(`${m} ${v} outside 0-100`);
  return bad;
}

/** Returns { combos, failures }: the "base/mode" pairs played and one message per crash or bad run. */
function sweep(content, { n = 300, simulate = simulateRuns } = {}) {
  const engine = createEngine(content), combos = [], failures = [];
  for (const { id: base } of content.setup.bases) for (const mode of Object.keys(content.tuning.modes)) {
    const where = `${base}/${mode}`;
    combos.push(where);
    try {
      simulate(content, engine, POLICIES.random, n, `sweep-${where}`, { mode, base }).forEach((r, i) => violations(r).forEach((v) => failures.push(`${where} run ${i} (seed sweep-${where}-${i}): ${v}`)));
    } catch (e) { failures.push(`${where}: crashed: ${e.message}`); }
  }
  return { combos, failures };
}

module.exports = { sweep, violations };

if (require.main === module) {
  const i = process.argv.indexOf("--n"), n = i < 0 ? 300 : Number(process.argv[i + 1]);
  if (!Number.isInteger(n) || n < 1) { console.error("--n needs a positive whole number"); process.exit(2); }
  const res = sweep(require("./content/index.js"), { n });
  console.log(`swept ${res.combos.join(", ")} at n=${n}`);
  console.log(res.failures.length ? res.failures.join("\n") : "sweep: ok");
  process.exit(res.failures.length ? 1 : 0);
}
