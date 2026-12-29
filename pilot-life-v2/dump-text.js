#!/usr/bin/env node
"use strict";
/* Text dump for before/after diffs: every content string filled for two fixed casts, plus whole runs, at every base, rendered with the CLI frame.
   node pilot-life-v2/dump-text.js > before.txt; change content; node pilot-life-v2/dump-text.js > after.txt; diff before.txt after.txt */
const { createEngine } = require("./engine.js");
const U = require("./rules.js");
const { frame } = require("./cli.js");
const content = require("./content/index.js");
const E = createEngine(content);

const out = [];
function walk(v, path, s) {
  if (typeof v === "string") out.push(`${path}\t${U.fillText(s, v, content)}`);
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`, s);
}
const roles = [...new Set(content.cast.map((c) => c.role))];
for (const { id: base } of content.setup.bases) for (const pick of ["first", "last"]) {
  const s = E.newGame("dump", { base });
  s.cast = Object.fromEntries(roles.map((r) => { const m = content.cast.filter((c) => c.role === r && (!c.bases || c.bases.includes(base))); return [r, (pick === "first" ? m[0] : m[m.length - 1]).id]; }));
  s.roster = { route: "short", priority: "rest", granted: true };
  for (const [k, v] of Object.entries(content)) if (k !== "tuning" && k !== "v") walk(v, `${base}:${pick}:${k}`, s);
}
for (const { id: base } of content.setup.bases) for (const seed of ["dump1", "pub1", "pub2", "pub3"]) for (const abs of [1, 3]) {
  let s = E.newGame(seed, { absurdity: abs, base }), moves = [];
  for (let n = 0; n < 500 && s.phase.kind !== "end"; n++) {
    const v = E.getView(s);
    out.push(frame(E, v, moves.join("; ")));
    const a = v.actions[(n * 7 + 3) % v.actions.length];
    moves.push(E.formatMove(a));
    s = E.act(s, a).state;
  }
  out.push(frame(E, E.getView(s), moves.join("; ")));
}
console.log(out.join("\n"));
