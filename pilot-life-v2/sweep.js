#!/usr/bin/env node
"use strict";
/* Pilot Life v2 invariant sweep: plays n random-policy runs in every mode at every base, hidden bases included, and fails on a crash, a run that never reaches an ending, or a stat out of range.
   node pilot-life-v2/sweep.js [--n 300]   gates.sh runs n=300; `gates.sh --long` runs n=2000. Each run is sim.js's runOne with the seed sim.js itself would use for `--seed sweep-<base>-<mode>`, so every failure line ends in the `sim.js --trace` command that replays it. */
const { createEngine } = require("./engine.js");
const U = require("./rules.js");
const { POLICIES, runOne: runOneRun } = require("./sim.js");

/** The problems with one finished run record from sim.js's runOne, [] when it is sound. `limits.seniorityMax` is tuning's seniorityMax. */
function violations(r, { seniorityMax = Infinity } = {}) {
  const bad = [];
  if (!r.ending) bad.push("no ending");
  if (!U.CAUSES.includes(r.cause)) bad.push(`unknown cause ${r.cause}`);
  if (!(r.cards > 0)) bad.push("played no cards");
  if (!(r.trips >= 0 && r.years >= 0)) bad.push(`trips ${r.trips}, years ${r.years}`);
  for (const [m, v] of Object.entries(r.meters)) if (!(v >= 0 && v <= 100)) bad.push(`${m} ${v} outside 0-100`);
  if (r.meters.morale > r.moraleCap) bad.push(`morale ${r.meters.morale} above its cap ${r.moraleCap}`);
  if (!(r.seniority >= 0 && r.seniority <= seniorityMax)) bad.push(`seniority ${r.seniority} outside 0-${seniorityMax}`);
  return bad;
}

/** Returns { combos, failures }: the "base/mode" pairs played and one message per crash or bad run, each ending in the sim.js command that replays that run. */
function sweep(content, { n = 300, runOne = runOneRun } = {}) {
  const engine = createEngine(content), combos = [], failures = [], limits = { seniorityMax: content.tuning.seniorityMax };
  for (const { id: base } of content.setup.bases) for (const mode of Object.keys(content.tuning.modes)) {
    const where = `${base}/${mode}`, seed = `sweep-${base}-${mode}`;
    combos.push(where);
    for (let i = 0; i < n; i++) {
      const replay = `Replay: node pilot-life-v2/sim.js --policy random --base ${base} --mode ${mode} --seed ${seed} --trace ${i}`;
      try { violations(runOne(content, engine, POLICIES.random, `${seed}:sim-${i}`, i, false, { mode, base }), limits).forEach((v) => failures.push(`${where} run ${i}: ${v}. ${replay}`)); }
      catch (e) { failures.push(`${where} run ${i}: crashed: ${e.message}. ${replay}`); }
    }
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
