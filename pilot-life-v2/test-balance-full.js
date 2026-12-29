"use strict";
/* Pilot Life v2 balance gate for one mode: the real content meets tuning.balance at the sim CLI's n=300. Slow, so each mode has its own file and node --test runs them in parallel.
   Run: node --test pilot-life-v2/test-balance-*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const contentFile = path.join(__dirname, "content", "index.js");
const skip = fs.existsSync(contentFile) ? false : "content/index.js not built yet";

test("balance gate: FULL TRIP meets its bands at the sim CLI's n=300", { skip }, () => {
  const { check } = require("./sim.js");
  assert.deepEqual(check(require("./content/index.js"), { n: 300, mode: "full" }).failures, []);
});
