"use strict";
/* Sim tests for Pilot Life v2: the favour gate's per-draw statistic. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const { favourGap, recoveryGate } = require("./sim.js");

// A draw row is [meter, level bucket, 1 if favoured, the option's change to the meter].
const rows = (fav, other, level = 1) => [...fav.map((d) => ["rest", level, 1, d]), ...other.map((d) => ["rest", level, 0, d])];
const many = (xs, k) => Array.from({ length: k }, (_, i) => xs[i % xs.length]);

test("favourGap compares each favoured draw with other draws of the same meter and level", () => {
  const draws = [...rows(many([4, 6], 40), many([0, 2], 40)), ...rows(many([-2, 0], 40), many([-4, -2], 40), 3)];
  assert.ok(Math.abs(favourGap(draws).gap - 3) < 1e-9);
});

test("favourGap says nothing without enough favoured draws or a baseline", () => {
  assert.equal(favourGap(rows([5, 5], [0, 0])), null);
  assert.equal(favourGap(rows(many([5], 40), [], 1)), null);
});

test("the gate passes when favoured draws raise the meter more, and fails when clearly less", () => {
  assert.equal(recoveryGate(rows(many([4, 6], 60), many([0, 2], 60))), null);
  assert.equal(recoveryGate(rows(many([0, 2], 60), many([0, 2], 60))), null);
  assert.match(recoveryGate(rows(many([-3, -1], 60), many([0, 2], 60))), /favour does not help low meters: favoured draws change the favoured meter -3\.00/);
});

const { sweep, violations } = require("./sweep.js");
const { runOne } = require("./sim.js");

test("violations flags a run with no ending, a stat out of range, or a cause that is not a known one", () => {
  const ok = { ending: "plain", cause: "retired", cards: 5, trips: 2, years: 4, meters: { rest: 0, career: 100, morale: 60 }, moraleCap: 80, seniority: 20 };
  const limits = { seniorityMax: 100 };
  assert.deepEqual(violations(ok, limits), []);
  assert.match(violations({ ...ok, ending: null }, limits)[0], /no ending/);
  assert.match(violations({ ...ok, meters: { rest: 101, morale: 60 } }, limits)[0], /rest 101 outside 0-100/);
  assert.match(violations({ ...ok, meters: { morale: 81 } }, limits)[0], /morale 81 above its cap 80/);
  assert.match(violations({ ...ok, seniority: 101 }, limits)[0], /seniority 101 outside 0-100/);
  assert.match(violations({ ...ok, cause: "boredom" }, limits)[0], /unknown cause boredom/);
  assert.match(violations({ ...ok, cards: 0 }, limits)[0], /played no cards/);
});

test("sweep plays every mode at every base, hidden ones included, and finds no violation in the real content", () => {
  const content = require("./content/index.js");
  const res = sweep(content, { n: 4 });
  const bases = content.setup.bases.map((b) => b.id), modes = Object.keys(content.tuning.modes);
  assert.ok(bases.length >= 3 && content.setup.bases.some((b) => b.hidden));
  assert.deepEqual(res.combos, bases.flatMap((b) => modes.map((m) => `${b}/${m}`)));
  assert.deepEqual(res.failures, []);
});

test("a failing sweep run names the sim.js command that replays it, and that command's seed reproduces the run", () => {
  const content = require("./content/index.js"), engine = require("./engine.js").createEngine(content), { POLICIES } = require("./sim.js");
  const played = [];
  const res = sweep(content, { n: 3, runOne: (c, e, p, seed, i, ...rest) => { const r = runOne(c, e, p, seed, i, ...rest); played.push({ seed, r, rest }); return i === 1 ? { ...r, ending: null } : r; } });
  assert.equal(res.failures.length, content.setup.bases.length * Object.keys(content.tuning.modes).length);
  assert.equal(res.failures[0], "frousse/highlights run 1: no ending. Replay: node pilot-life-v2/sim.js --policy random --base frousse --mode highlights --seed sweep-frousse-highlights --trace 1");
  assert.equal(played[1].seed, "sweep-frousse-highlights:sim-1");
  assert.deepEqual(runOne(content, engine, POLICIES.random, played[1].seed, 1, false, ...played[1].rest), played[1].r);
});

test("a crash in one run is reported with its index and the other runs still play", () => {
  let played = 0;
  const content = require("./content/index.js");
  const res = sweep(content, { n: 3, runOne: (c, e, p, seed, i) => { played++; if (i === 1) throw new Error("boom"); return runOne(c, e, p, seed, i, false, { mode: "highlights", base: "frousse" }); } });
  assert.equal(played, 3 * content.setup.bases.length * Object.keys(content.tuning.modes).length);
  assert.match(res.failures[0], /^frousse\/highlights run 1: crashed: boom\. Replay: node pilot-life-v2\/sim\.js .* --trace 1$/);
});

test("checkParallel gives exactly check()'s result, with runs split into chunks over worker threads", async () => {
  const { check, checkParallel } = require("./sim.js");
  const opts = { n: 12, chaseN: 3, simRuns: 17, mode: "full", seed: "par" };
  assert.deepStrictEqual(await checkParallel(opts, { threads: 3, chunk: 5 }), check(require("./content/index.js"), opts));
});

test("checkParallel rejects when a worker exits before it posts its runs", async () => {
  const { checkParallel } = require("./sim.js"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
  const worker = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pl2-")), "exits.js");
  fs.writeFileSync(worker, "process.exit(0);\n");
  await assert.rejects(checkParallel({ n: 12, chaseN: 3, simRuns: 17 }, { threads: 2, chunk: 5, worker }), /exited with code 0 before it sent its runs/);
});

test("sim.js with no --check prints a report row for every policy and exits 0", () => {
  const { spawnSync } = require("node:child_process"), path = require("node:path");
  const res = spawnSync(process.execPath, [path.join(__dirname, "sim.js"), "--policy", "all", "--n", "2"], { encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr);
  for (const name of Object.keys(require("./sim.js").POLICIES)) assert.match(res.stdout, new RegExp(`^  ${name} `, "m"));
});
