#!/usr/bin/env node
"use strict";
/* Stateless frontend: replays --moves from --seed, then prints the screen and the legal moves.
   node pilot-life-v2/cli.js --seed 42 --moves "bg cadet; home kids; bid short rest; c 1" [--abs 1-3] [--mode highlights|full] [--base ID] [--json] [--fixture] */
const { createEngine } = require("./engine.js");
const U = require("./rules.js");

function parseArgs(argv) {
  const o = { moves: "", abs: undefined, mode: undefined, base: undefined, json: false, fixture: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--seed") o.seed = argv[++i];
    else if (a === "--abs") o.abs = Number(argv[++i]);
    else if (a === "--mode") o.mode = argv[++i];
    else if (a === "--base") o.base = argv[++i];
    else if (a === "--moves") o.moves = argv[++i];
    else if (a === "--json") o.json = true;
    else if (a === "--fixture") o.fixture = true;
  }
  return o;
}

function loadContent(useFixture) {
  if (useFixture) return require("./test-fixture.js").FIXTURE;
  try { return require("./content/index.js"); } catch (e) {
    if (e.code !== "MODULE_NOT_FOUND" || !/content\/index/.test(e.message)) throw e;
    console.error("No content/index.js yet. Use --fixture to run the test content.");
    process.exit(1);
  }
}

const dotsText = (o) => Object.entries(o.dots).map(([m, n]) => m.toUpperCase().slice(0, 3) + U.dotGlyph(n, o.signs && o.signs[m], ".".repeat(n)).text).join(" ");
const opt = (o) => ` ${o.i + 1}. ${o.label}${Object.keys(o.dots).length ? `  [${dotsText(o)}]` : ""}${o.check ? "  <UPGRADE CHECK: " + o.odds.label + ">" : ""}${o.danger ? "  !DANGER: could end the run" : ""}${o.locked ? "  (LOCKED: " + o.locked + ")" : ""}`;

function body(v) {
  const sc = v.screen;
  switch (sc.kind) {
    case "setup": return [`== ${sc.title} == ${sc.text}`, ...sc.options.map((o) => `${o.id}: ${o.name}. ${o.blurb} [${o.changes.map((c) => c.text).join("; ")}]`)];
    case "bid": return ["== ROSTER REQUESTS ==", ...sc.routes.map((r) => `${r.id}: ${r.name} (${r.odds.label}). ${r.blurb}`), "priority: " + sc.priorities.map((p) => p.id).join("|")];
    case "card": return [`== ${v.beatLabels[sc.beat]}: ${sc.title} ==${sc.cast ? " " + sc.cast.name + " (" + sc.cast.role + ")" : ""}`, sc.text, ...sc.options.map(opt)];
    case "check": return [`== UPGRADE CHECK ${sc.step}/3: ${sc.title} == ODDS: ${sc.odds.label}`, sc.text, ...sc.options.map(opt)];
    case "crossroads": return [`== ${sc.failed ? sc.title : "CROSSROADS"} ==`, sc.text, ...sc.options.map(opt)];
    default: return [`== END: ${sc.ending.name} (${sc.cause}) == ${sc.ending.verdict}`, `Years flown ${sc.years}. Seed ${sc.seed}`, "Logbook: " + sc.logbook.join(" ")];
  }
}

function legalLine(E, v) {
  const acts = v.actions.map(E.formatMove);
  const choose = acts.filter((m) => m.startsWith("c "));
  return "> " + (choose.length ? `c ${choose[0].slice(2)}-${choose[choose.length - 1].slice(2)}${choose.length < Number(choose[choose.length - 1].slice(2)) ? " (some locked)" : ""}` : acts.join(" | "));
}

function frame(E, v, movesText) {
  const h = v.header;
  const m = h.meters.map((x) => `${x.id.toUpperCase()} ${x.out ? "OUT" : x.value}${x.low && !x.out ? "!" : ""}${x.perk ? "*" : ""}`).join(" ");
  const roster = h.roster ? ` | ${h.roster.route.toUpperCase()} · PROTECTING ${h.roster.priority.toUpperCase()}` : "";
  const legend = `(* perk on, ! low, SEN ${h.seniority.mostSenior} = most senior, DANGER = can end the run, ▲▼ = direction on career choices and low meters)`;
  // Same order as the browser: the card's result, the trip's beat lines, then TRIP ENDS.
  const tripEnd = v.tripEnd ? ["~ TRIP ENDS: " + (Object.entries(v.tripEnd).map(([m, d]) => `${m} ${U.signed(d)}`).join(", ") || "no change") + (v.perkFlips || []).map((f) => ` | perk ${f.on ? "on" : "lost"}: ${f.name}`).join("")] : [];
  return ["moves: " + movesText, ...v.outcome, ...v.beats.map((l) => "~ " + l), ...tripEnd, `Y${h.years} AGE ${h.age} | ${h.level.toUpperCase()}${roster} | SEN ${h.seniority.n} of ${h.seniority.of} | TRIP ${h.trip}`, m, legend, ...body(v), legalLine(E, v)].join("\n");
}

function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.seed === undefined) { console.error('usage: cli.js --seed X [--abs 1-3] [--mode highlights|full] [--base ID] [--moves "m1; m2"] [--json] [--fixture]'); process.exit(1); }
  const E = createEngine(loadContent(o.fixture));
  const moves = o.moves.split(";").map((m) => m.trim()).filter(Boolean);
  let s;
  try { s = E.newGame(o.seed, { absurdity: o.abs, mode: o.mode, base: o.base }); } catch (err) {
    if (!/^illegal:/.test(err.message)) throw err;
    console.log(err.message);
    process.exit(2);
  }
  for (let i = 0; i < moves.length; i++) {
    try { s = E.act(s, E.parseMove(moves[i])).state; } catch (err) {
      if (!/^illegal:/.test(err.message)) { console.error(`ENGINE ERROR on move ${i + 1} "${moves[i]}":\n${err.stack}`); process.exit(3); }
      console.log(`ILLEGAL move ${i + 1} "${moves[i]}": ${err.message}`);
      console.log(legalLine(E, E.getView(s)));
      process.exit(2);
    }
  }
  const v = E.getView(s);
  console.log(o.json ? JSON.stringify({ view: v, moves: moves.join("; ") }) : frame(E, v, moves.join("; ")));
}
if (require.main === module) main();
module.exports = { frame };
