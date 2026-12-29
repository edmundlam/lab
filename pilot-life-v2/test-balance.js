"use strict";
/* Pilot Life v2 balance gates: the real content meets tuning.balance at the sim CLI's n=300, in both modes at every offered base. Slow, so apart from test.js; checkParallel spreads each mode's runs over worker threads.
   Run: node --test pilot-life-v2/test-balance.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const contentFile = path.join(__dirname, "content", "index.js");
const skip = fs.existsSync(contentFile) ? false : "content/index.js not built yet";

const bases = skip ? [] : require("./rules.js").offeredBases(require("./content/index.js")).map((b) => b.id);

for (const base of bases) for (const [name, mode] of [["HIGHLIGHTS", "highlights"], ["FULL TRIP", "full"]]) {
  test(`balance gate: ${name} meets its bands at ${base} at the sim CLI's n=300`, { skip }, async () => {
    const { checkParallel } = require("./sim.js");
    assert.deepEqual((await checkParallel({ n: 300, mode, base })).failures, []);
  });
}
