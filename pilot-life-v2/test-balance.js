"use strict";
/* Pilot Life v2 balance gates: the real content meets tuning.balance at the sim CLI's n=300, in both modes. Slow, so apart from test.js; checkParallel spreads each mode's runs over worker threads.
   Run: node --test pilot-life-v2/test-balance.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const contentFile = path.join(__dirname, "content", "index.js");
const skip = fs.existsSync(contentFile) ? false : "content/index.js not built yet";

test("balance gate: HIGHLIGHTS meets its bands at the sim CLI's n=300", { skip }, async () => {
  const { checkParallel } = require("./sim.js");
  assert.deepEqual((await checkParallel({ n: 300 })).failures, []);
});

test("balance gate: FULL TRIP meets its bands at the sim CLI's n=300", { skip }, async () => {
  const { checkParallel } = require("./sim.js");
  assert.deepEqual((await checkParallel({ n: 300, mode: "full" })).failures, []);
});
