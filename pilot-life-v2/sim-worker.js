"use strict";
/* Worker thread for sim.js checkParallel: plays its share of tasks ({ policy, seed, from, to, run }) on the real content and posts one run list per task. */
const { parentPort, workerData } = require("worker_threads");
const { createEngine } = require("./engine.js");
const { simulate, policyOf } = require("./sim.js");

const content = require("./content/index.js"), engine = createEngine(content);
parentPort.postMessage(workerData.map((t) => simulate(content, engine, policyOf(content, t.policy), { from: t.from, to: t.to }, t.seed, t.run)));
