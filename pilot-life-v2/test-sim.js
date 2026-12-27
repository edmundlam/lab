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
