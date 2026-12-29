"use strict";
/* Endorsement tests. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const { ENDORSEMENTS, emptyBook, parseBook, record, listOf, goalOf } = require("./endorsements.js");
const CONTENT = require("./content/index.js");
const { engineOf, start, drive, SETUP } = require("./test-support.js");
const SETUP_MOVES = SETUP;

const ON = "2026-12-28";
const STATS = { bids: 3, standbyBids: 1, stays: 0, redCommand: false };
const ended = (ending, flags = {}, seen = {}, over = {}) => ({ phase: { kind: "end", cause: "void" }, ending, background: "cadet", flags, seen, stats: STATS, ...over });
const ret = (flags, seen, over) => ended("a", flags, seen, { phase: { kind: "end", cause: "retired" }, ...over });
const freshIds = (state, book = emptyBook(), facts) => record(book, state, ON, facts).fresh.map((d) => d.id);
const careers = (endings, book = emptyBook()) => endings.reduce((acc, id) => { const r = record(acc.book, ended(id), ON); return { book: r.book, fresh: [...acc.fresh, ...r.fresh.map((d) => d.id)] }; }, { book, fresh: [] });

test("record counts careers by ending, background and cause, cards seen and flags set", () => {
  const r = record(careers(["a"]).book, ended("a", { gull: true, gone: false }, { air_x: 3 }), ON).book;
  assert.equal(r.careers, 2);
  assert.deepEqual(r.tally, { "ending:a": 2, "background:cadet:void": 2, "card:air_x": 1, "flag:gull": 1 });
});

test("Frequent Flyer is earned on the fifth different ending, once, dated the day it was earned", () => {
  assert.deepEqual(careers(["a", "a", "b", "c", "d"]).fresh, []);
  const r = careers(["a", "b", "c", "d", "e", "f"]);
  assert.deepEqual(r.fresh, ["frequent_flyer"]);
  assert.deepEqual(r.book.earned, [{ id: "frequent_flyer", on: ON }]);
});

test("Frequent Flyer tiers are separate endorsements at 10 and 20 endings", () => {
  const ids = Array.from({ length: 20 }, (_, i) => "e" + i);
  assert.deepEqual(careers(ids).fresh, ["frequent_flyer", "frequent_flyer_10", "frequent_flyer_20"]);
});

test("Dennis is earned by a career that named the seagull", () => {
  assert.deepEqual(record(emptyBook(), ended("a", { gull: true }), ON).fresh.map((d) => d.id), ["dennis"]);
  assert.deepEqual(record(emptyBook(), ended("a"), ON).fresh, []);
});

test("every flag an endorsement needs is set by some option in the real content", () => {
  const set = new Set(Object.values(CONTENT.decks).flat().flatMap((c) => c.options || []).flatMap((o) => (o.fx && o.fx.flag) || []));
  for (const d of ENDORSEMENTS) for (const f of d.flags || []) assert.ok(set.has(f), `${d.id} needs flag ${f}, which no option sets`);
});

test("the list shows every endorsement; a hidden one stays classified until earned", () => {
  const before = listOf(emptyBook());
  assert.deepEqual(before.find((x) => x.id === "dennis"), { id: "dennis", classified: true });
  assert.deepEqual(before.filter((x) => x.classified).map((x) => x.id), ["captain_allegedly", "same_story_slower", "dennis", "never_an_option", "same_toaster"]);
  const after = listOf(record(emptyBook(), ended("a", { gull: true }), ON).book).find((x) => x.id === "dennis");
  assert.deepEqual(after, { id: "dennis", name: "Dennis", text: "He remembers you.", on: ON });
});

test("an unearned visible endorsement shows its hint and progress; an earned one its payoff line", () => {
  const ff = (book) => listOf(book).find((x) => x.id === "frequent_flyer");
  assert.deepEqual(ff(careers(["a", "b", "c"]).book), { id: "frequent_flyer", name: "Frequent Flyer", text: "Reach 5 different endings.", progress: [3, 5] });
  assert.match(ff(careers(["a", "b", "c", "d", "e"]).book).text, /peacock/);
});

test("record leaves the book it is given unchanged", () => {
  const book = emptyBook();
  record(book, ended("a"), ON);
  assert.deepEqual(book, emptyBook());
});

test("record refuses a career that has not ended", () => {
  assert.throws(() => record(emptyBook(), { phase: { kind: "trip" } }, ON), /^Error: illegal/);
});

test("a missing or malformed stored book reads as empty", () => {
  for (const bad of [null, 7, [], { earned: "x", endings: [] }]) assert.deepEqual(parseBook(bad), emptyBook());
  const good = { careers: 2, earned: [{ id: "frequent_flyer", on: ON }], tally: { "ending:a": 1 } };
  assert.deepEqual(parseBook(good), good);
});

test("each book field parses on its own: a bad one never wipes the others", () => {
  assert.deepEqual(parseBook({ careers: 3, earned: [{ id: "frequent_flyer", on: ON }, "dennis", { id: 3, on: ON }], tally: "x" }), { careers: 3, earned: [{ id: "frequent_flyer", on: ON }], tally: {} });
  assert.deepEqual(parseBook({ careers: -1, earned: null, tally: { a: 2, b: "x", c: 0, d: 1.5 } }), { careers: 0, earned: [], tally: { a: 2 } });
});

test("a finished engine career records its ending id", () => {
  const { e } = engineOf();
  const s = drive(e, start(e));
  assert.equal(s.phase.kind, "end");
  const { tally } = record(emptyBook(), s, ON).book;
  assert.equal(tally["ending:" + s.ending], 1);
  assert.equal(tally[`background:${s.background}:${s.phase.cause}`], 1);
  assert.ok(Object.keys(s.seen).length && Object.keys(s.seen).every((id) => tally["card:" + id] === 1));
});

test("Pension, Vested is earned by retiring, and Unscheduled Removal by any other ending", () => {
  assert.deepEqual(freshIds(ret()), ["pension_vested"]);
  for (const cause of ["grounded", "released", "burnout"]) assert.deepEqual(freshIds(ret({}, {}, { phase: { kind: "end", cause } })), ["unscheduled_removal"]);
});

test("Phone on Loud needs every roster request to be Standby and a retirement", () => {
  const only = { ...STATS, bids: 4, standbyBids: 4 };
  assert.deepEqual(freshIds(ret({}, {}, { stats: only })), ["pension_vested", "phone_on_loud"]);
  assert.ok(!freshIds(ret({}, {}, { stats: { ...only, standbyBids: 3 } })).includes("phone_on_loud"));
  assert.ok(!freshIds(ret({}, {}, { stats: { ...only, bids: 0, standbyBids: 0 } })).includes("phone_on_loud"));
  assert.ok(!freshIds(ret({}, {}, { stats: only, phase: { kind: "end", cause: "burnout" } })).includes("phone_on_loud"));
});

test("Somebody Junior Took It needs three stays and a retirement", () => {
  assert.ok(freshIds(ret({}, {}, { stats: { ...STATS, stays: 3 } })).includes("somebody_junior"));
  assert.ok(!freshIds(ret({}, {}, { stats: { ...STATS, stays: 2 } })).includes("somebody_junior"));
  assert.ok(!freshIds(ret({}, {}, { stats: { ...STATS, stays: 3 }, phase: { kind: "end", cause: "released" } })).includes("somebody_junior"));
});

test("Captain, Allegedly is earned by a career that passed command in the red, whatever its ending", () => {
  assert.ok(freshIds(ret({}, {}, { stats: { ...STATS, redCommand: true }, phase: { kind: "end", cause: "burnout" } })).includes("captain_allegedly"));
  assert.ok(!freshIds(ret()).includes("captain_allegedly"));
});

test("Same Story, Slower needs the double down and a retirement", () => {
  assert.ok(freshIds(ret({ skeleton_hit: true })).includes("same_story_slower"));
  assert.ok(!freshIds(ret({ skeleton_hit: true }, {}, { phase: { kind: "end", cause: "released" } })).includes("same_story_slower"));
  assert.ok(!freshIds(ret({ skeleton_caught: true })).includes("same_story_slower"));
});

test("This Was Never an Option is earned by three taps on the locked option and no fewer", () => {
  assert.ok(freshIds(ret(), emptyBook(), { lockedTaps: 3 }).includes("never_an_option"));
  assert.ok(!freshIds(ret(), emptyBook(), { lockedTaps: 2 }).includes("never_an_option"));
  assert.ok(!freshIds(ret()).includes("never_an_option"));
});

test("It Is the Same Toaster is earned on the third career that saw the 03:10 fire alarm", () => {
  const seen = { gnd_fire_alarm: 4 };
  const r = [0, 1, 2].reduce((acc) => { const x = record(acc.book, ret({}, seen), ON); return { book: x.book, ids: x.fresh.map((d) => d.id) }; }, { book: emptyBook() });
  assert.ok(r.ids.includes("same_toaster"));
  assert.ok(!record(record(emptyBook(), ret({}, seen), ON).book, ret({}, seen), ON).fresh.some((d) => d.id === "same_toaster"));
  assert.ok(CONTENT.decks.ground.some((c) => c.id === "gnd_fire_alarm" && c.title === "FIRE ALARM, 03:10"));
});

test("the crewing note is one unearned visible endorsement, changing with the career count, and null once all are earned", () => {
  const goal = goalOf(emptyBook());
  assert.ok(goal.name && goal.text && !goal.classified && !goal.on);
  assert.notEqual(goalOf({ ...emptyBook(), careers: 1 }).id, goal.id);
  assert.deepEqual(goalOf(emptyBook()), goalOf(emptyBook()));
  const all = ENDORSEMENTS.map((d) => ({ id: d.id, on: ON }));
  assert.equal(goalOf({ ...emptyBook(), earned: all }), null);
  assert.ok(!goalOf({ ...emptyBook(), earned: all.filter((e) => e.id !== "pension_vested") }).on);
  assert.equal(goalOf({ ...emptyBook(), earned: all.filter((e) => e.id !== "pension_vested") }).id, "pension_vested");
});

test("the engine counts a career's roster requests, Standby requests, stays and a red command pass", () => {
  const { e } = engineOf();
  let s = start(e);
  assert.deepEqual(s.stats, { bids: 0, standbyBids: 0, stays: 0, redCommand: false });
  s = e.act(s, e.parseMove("bid reserve rest")).state;
  assert.deepEqual([s.stats.bids, s.stats.standbyBids], [1, 1]);
  s = e.replay("t", {}, [...SETUP_MOVES, "bid short rest"]);
  assert.deepEqual([s.stats.bids, s.stats.standbyBids], [1, 0]);
});

test("no visible endorsement's hint ends in two periods", () => {
  for (const d of ENDORSEMENTS.filter((x) => x.hint)) assert.ok(!d.hint.endsWith(".."), `${d.id}: ${d.hint}`);
});
