"use strict";
/* Tests for new-base.js, the airline scaffold. It runs on a temp copy of pilot-life-v2, so the real content is never touched. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { scaffold } = require("./new-base.js");

const copy = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pl2-new-base-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(__dirname, dir, { recursive: true, filter: (src) => !/[\\/]art([\\/]|$)/.test(src) });
  return dir;
};

test("scaffold writes three hidden-base stubs that are registered, loaded by index.html and lint clean", (t) => {
  const dir = copy(t);
  scaffold({ id: "testair", name: "Test Air", sister: "Test Lite" }, { dir });
  for (const k of ["base", "work", "life"]) assert.ok(fs.existsSync(path.join(dir, `content/airlines/testair-${k}.js`)), `${k} stub exists`);
  const content = require(path.join(dir, "content/index.js")), lint = require(path.join(dir, "lint.js"));
  const base = content.setup.bases.find((b) => b.id === "testair");
  assert.deepEqual([base.name, base.sister, base.hidden], ["Test Air", "Test Lite", true]);
  assert.deepEqual(content.setup.bases.map((b) => b.id), [...Object.keys(require("./content/index.js").airlines), "testair"]);
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  assert.deepEqual(lint.lintContent(content), []);
  assert.deepEqual(lint.lintAirlines(content.airlines), []);
  assert.deepEqual(lint.lintScripts(html, Object.keys(content.airlines)), []);
  assert.equal(new Set(Array.from(html.matchAll(/\?v=(\w+)/g), (m) => m[1])).size, 1, "new script tags reuse the page's ?v=");
  const browser = {};
  browser.globalThis = browser;
  vm.createContext(browser);
  for (const [, src] of html.matchAll(/<script src="(content\/[^"?]+)\?v=\w+"><\/script>/g)) vm.runInContext(fs.readFileSync(path.join(dir, src), "utf8"), browser, { filename: src });
  assert.ok(browser.PL2.CONTENT.setup.bases.some((b) => b.id === "testair" && b.hidden), "the browser assembles the new base from index.html's scripts");
});

test("scaffold refuses a bad id and an id that is already a base", (t) => {
  const dir = copy(t);
  assert.throws(() => scaffold({ id: "Test Air", name: "X", sister: "Y" }, { dir }), /id must be lowercase letters/);
  assert.throws(() => scaffold({ id: "errways", name: "X", sister: "Y" }, { dir }), /errways already exists/);
});
