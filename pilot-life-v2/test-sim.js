"use strict";
/* Sim tests for Pilot Life v2: the low-meter recovery tracker behind the favour gate. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const { lowTracker, recoveryGate } = require("./sim.js");

const BAND = { low: 25, to: 45, within: 3 };
const at = (trip, meters, out = {}) => ({ trip, meters: { rest: 60, home: 60, friends: 60, file: 60, morale: 60, ...meters }, out });

test("a meter that falls to the low line and climbs back to the target within the window recovers", () => {
  const t = lowTracker(BAND);
  [at(1, {}), at(2, { rest: 20 }), at(3, { rest: 30 }), at(4, { rest: 50 })].forEach((s) => t.step(s));
  assert.deepEqual(t.finish("retired"), { n: 1, ok: 1 });
});

test("a meter that stays below the target past the window does not recover, and one slump counts once", () => {
  const t = lowTracker(BAND);
  [at(1, { rest: 20 }), at(2, { rest: 22 }), at(3, { rest: 24 }), at(4, { rest: 24 }), at(5, { rest: 24 }), at(6, { rest: 10 })].forEach((s) => t.step(s));
  assert.deepEqual(t.finish("retired"), { n: 1, ok: 0 });
});

test("an episode still open when the run ends early counts as not recovered; at retirement it is dropped", () => {
  const run = (cause) => { const t = lowTracker(BAND); [at(1, {}), at(2, { morale: 10 })].forEach((s) => t.step(s)); return t.finish(cause); };
  assert.deepEqual(run("burnout"), { n: 1, ok: 0 });
  assert.deepEqual(run("retired"), { n: 0, ok: 0 });
});

test("a burner going out ends its episode as not recovered", () => {
  const t = lowTracker(BAND);
  [at(1, { home: 10 }), at(2, { home: 0 }, { home: true }), at(3, { home: 0 }, { home: true })].forEach((s) => t.step(s));
  assert.deepEqual(t.finish("retired"), { n: 1, ok: 0 });
});

test("the gate fails only when favour makes recovery clearly rarer", () => {
  assert.equal(recoveryGate({ n: 400, ok: 200 }, { n: 400, ok: 200 }), null);
  assert.equal(recoveryGate({ n: 400, ok: 210 }, { n: 400, ok: 200 }), null);
  assert.match(recoveryGate({ n: 400, ok: 140 }, { n: 400, ok: 200 }), /favour makes recovery rarer: 35% with favour, 50% without/);
});
