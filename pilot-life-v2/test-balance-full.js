"use strict";
/* Pilot Life v2 balance gate for one mode: the real content meets tuning.balance at the sim CLI's n=300. Slow, so each mode has its own file, which node --test runs in its own process, and checkParallel spreads the runs over worker threads.
   Run: node --test pilot-life-v2/test-balance-*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const contentFile = path.join(__dirname, "content", "index.js");
const skip = fs.existsSync(contentFile) ? false : "content/index.js not built yet";

test("balance gate: FULL TRIP meets its bands at the sim CLI's n=300", { skip }, async () => {
  const { checkParallel } = require("./sim.js");
  assert.deepEqual((await checkParallel({ n: 300, mode: "full" })).failures, []);
});
