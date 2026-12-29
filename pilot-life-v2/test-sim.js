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

test("violations flags a run with no ending, a meter out of range, or a cause that is not a known one", () => {
  const ok = { ending: "plain", cause: "retired", cards: 5, trips: 2, years: 4, meters: { rest: 0, career: 100 } };
  assert.deepEqual(violations(ok), []);
  assert.match(violations({ ...ok, ending: null })[0], /no ending/);
  assert.match(violations({ ...ok, meters: { rest: 101 } })[0], /rest 101 outside 0-100/);
  assert.match(violations({ ...ok, cause: "boredom" })[0], /unknown cause boredom/);
  assert.match(violations({ ...ok, cards: 0 })[0], /played no cards/);
});

test("sweep plays every mode at every base, hidden ones included, and finds no violation in the real content", () => {
  const content = require("./content/index.js");
  const res = sweep(content, { n: 4 });
  const bases = content.setup.bases.map((b) => b.id), modes = Object.keys(content.tuning.modes);
  assert.ok(bases.length >= 3 && content.setup.bases.some((b) => b.hidden));
  assert.deepEqual(res.combos, bases.flatMap((b) => modes.map((m) => `${b}/${m}`)));
  assert.deepEqual(res.failures, []);
});

test("sweep reports the base and mode of a crash instead of throwing", () => {
  const res = sweep(require("./content/index.js"), { n: 1, simulate: () => { throw new Error("boom"); } });
  assert.match(res.failures[0], /^frousse\/highlights: crashed: boom$/);
});
