"use strict";
/* Sound tests for Pilot Life v2: the cue player stays silent until a gesture has made the AudioContext run. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const { createSound } = require("./sound.js");

const memory = (init = {}) => { const m = { ...init }; return { get: (k, d) => (k in m ? m[k] : d), set: (k, v) => (m[k] = v) }; };
const fakeAudio = () => {
  const made = [];
  class Ctx {
    constructor() { this.state = "suspended"; this.currentTime = 0; this.destination = {}; made.push(this); }
    resume() { return Promise.resolve().then(() => { if (!this.deny) this.state = "running"; }); }
    createOscillator() { return { frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() { made.starts = (made.starts || 0) + 1; }, stop() {} }; }
    createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
  }
  return { Ctx, made };
};

test("sound is off by default and makes no context until toggled", () => {
  const { Ctx, made } = fakeAudio(), s = createSound(memory(), Ctx);
  s.play("thunk");
  assert.equal(s.on, false);
  assert.equal(made.length, 0);
});

test("a saved 'on' keeps trying to unlock until the context runs, as touch browsers need", async () => {
  const { Ctx, made } = fakeAudio(), s = createSound(memory({ sound: true }), Ctx);
  assert.equal(s.on, true);
  made.deny = true;
  assert.equal(s.unlock(), false);
  made[0].deny = true;
  await Promise.resolve();
  assert.equal(s.unlock(), false);
  made[0].deny = false;
  s.unlock();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(s.unlock(), true);
});

test("toggling on from a click creates the context and plays; toggling off silences it", () => {
  const { Ctx, made } = fakeAudio(), store = memory(), s = createSound(store, Ctx);
  s.toggle();
  assert.equal(store.get("sound"), true);
  assert.equal(made.length, 1);
  const before = made.starts;
  s.toggle();
  s.play("thunk");
  assert.equal(made.starts, before);
});
