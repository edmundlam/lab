"use strict";
/* Endorsement tests. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const { emptyBook, parseBook, record, listOf } = require("./endorsements.js");
const { engineOf, start, drive } = require("./test-support.js");

const ON = "2026-12-28";
const ended = (ending, flags = {}) => ({ phase: { kind: "end", cause: "retired" }, ending, flags });
const careers = (endings, book = emptyBook()) => endings.reduce((acc, id) => { const r = record(acc.book, ended(id), ON); return { book: r.book, fresh: [...acc.fresh, ...r.fresh.map((d) => d.id)] }; }, { book, fresh: [] });

test("record counts each ending a career reaches", () => {
  assert.deepEqual(careers(["a", "b", "a"]).book.endings, { a: 2, b: 1 });
});

test("Frequent Flyer is earned on the fifth different ending, once, dated the day it was earned", () => {
  assert.deepEqual(careers(["a", "a", "b", "c", "d"]).fresh, []);
  const r = careers(["a", "b", "c", "d", "e", "f"]);
  assert.deepEqual(r.fresh, ["frequent_flyer"]);
  assert.deepEqual(r.book.earned, [{ id: "frequent_flyer", on: ON }]);
});

test("Dennis is earned by a career that named the seagull", () => {
  assert.deepEqual(record(emptyBook(), ended("a", { gull: true }), ON).fresh.map((d) => d.id), ["dennis"]);
  assert.deepEqual(record(emptyBook(), ended("a"), ON).fresh, []);
});

test("the list shows every endorsement; a hidden one stays classified until earned", () => {
  const before = listOf(emptyBook());
  assert.ok(before.every((x) => x.on === null));
  assert.deepEqual(before.filter((x) => x.classified).map((x) => x.id), ["dennis", "never_an_option", "same_toaster"]);
  const after = listOf(record(emptyBook(), ended("a", { gull: true }), ON).book).find((x) => x.id === "dennis");
  assert.deepEqual([after.on, after.classified], [ON, false]);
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
  const good = { earned: [{ id: "frequent_flyer", on: ON }], endings: { a: 1 } };
  assert.deepEqual(parseBook(good), good);
});

test("each book field parses on its own: a bad one never wipes the others", () => {
  assert.deepEqual(parseBook({ earned: [{ id: "frequent_flyer", on: ON }, "dennis", { id: 3, on: ON }], endings: "x" }), { earned: [{ id: "frequent_flyer", on: ON }], endings: {} });
  assert.deepEqual(parseBook({ earned: null, endings: { a: 2, b: "x", c: 0, d: 1.5 } }), { earned: [], endings: { a: 2 } });
});

test("a finished engine career records its ending id", () => {
  const { e } = engineOf();
  const s = drive(e, start(e));
  assert.equal(s.phase.kind, "end");
  assert.deepEqual(record(emptyBook(), s, ON).book.endings, { [s.ending]: 1 });
});
