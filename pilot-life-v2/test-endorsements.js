"use strict";
/* Endorsement tests. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const { ENDORSEMENTS, emptyBook, parseBook, record, listOf } = require("./endorsements.js");
const CONTENT = require("./content/index.js");
const { engineOf, start, drive } = require("./test-support.js");

const ON = "2026-12-28";
const ended = (ending, flags = {}, seen = {}) => ({ phase: { kind: "end", cause: "retired" }, ending, background: "cadet", flags, seen });
const careers = (endings, book = emptyBook()) => endings.reduce((acc, id) => { const r = record(acc.book, ended(id), ON); return { book: r.book, fresh: [...acc.fresh, ...r.fresh.map((d) => d.id)] }; }, { book, fresh: [] });

test("record counts careers by ending, background and cause, cards seen and flags set", () => {
  const r = record(careers(["a"]).book, ended("a", { gull: true, gone: false }, { air_x: 3 }), ON).book;
  assert.equal(r.careers, 2);
  assert.deepEqual(r.tally, { "ending:a": 2, "background:cadet:retired": 2, "card:air_x": 1, "flag:gull": 1 });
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
  assert.deepEqual(before.filter((x) => x.classified).map((x) => x.id), ["dennis", "never_an_option", "same_toaster"]);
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
