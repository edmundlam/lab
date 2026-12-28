"use strict";
/* Endorsement tests. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const { emptyBook, parseBook, record } = require("./endorsements.js");
const { engineOf, start, drive } = require("./test-support.js");

const ended = (ending) => ({ phase: { kind: "end", cause: "retired" }, ending });
const careers = (endings, book = emptyBook()) => endings.reduce((acc, id) => { const r = record(acc.book, ended(id)); return { book: r.book, fresh: [...acc.fresh, ...r.fresh.map((d) => d.id)] }; }, { book, fresh: [] });

test("record counts each ending a career reaches", () => {
  assert.deepEqual(careers(["a", "b", "a"]).book.endings, { a: 2, b: 1 });
});

test("Frequent Flyer is earned on the fifth different ending, once", () => {
  assert.deepEqual(careers(["a", "a", "b", "c", "d"]).fresh, []);
  const r = careers(["a", "b", "c", "d", "e", "f"]);
  assert.deepEqual(r.fresh, ["frequent_flyer"]);
  assert.deepEqual(r.book.earned, ["frequent_flyer"]);
});

test("record leaves the book it is given unchanged", () => {
  const book = emptyBook();
  record(book, ended("a"));
  assert.deepEqual(book, emptyBook());
});

test("record refuses a career that has not ended", () => {
  assert.throws(() => record(emptyBook(), { phase: { kind: "trip" } }), /^Error: illegal/);
});

test("a missing or malformed stored book reads as empty", () => {
  for (const bad of [null, 7, [], { earned: "x", endings: [] }]) assert.deepEqual(parseBook(bad), emptyBook());
  assert.deepEqual(parseBook({ earned: ["frequent_flyer"], endings: { a: 1 } }), { earned: ["frequent_flyer"], endings: { a: 1 } });
});

test("each book field parses on its own: a bad one never wipes the others", () => {
  assert.deepEqual(parseBook({ earned: ["frequent_flyer", 3], endings: "x" }), { earned: ["frequent_flyer"], endings: {} });
  assert.deepEqual(parseBook({ earned: null, endings: { a: 2, b: "x", c: 0, d: 1.5 } }), { earned: [], endings: { a: 2 } });
});

test("a finished engine career records its ending id", () => {
  const { e } = engineOf();
  const s = drive(e, start(e));
  assert.equal(s.phase.kind, "end");
  assert.deepEqual(record(emptyBook(), s).book.endings, { [s.ending]: 1 });
});
