#!/usr/bin/env node
"use strict";
const E = require("./engine.js");

function parseArgs(argv) {
  const o = { moves: "", abs: 2, json: false, debug: false, unlocked: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--seed") o.seed = argv[++i];
    else if (a === "--abs") o.abs = Number(argv[++i]);
    else if (a === "--moves") o.moves = argv[++i];
    else if (a === "--unlocked") o.unlocked = argv[++i].split(",");
    else if (a === "--json") o.json = true;
    else if (a === "--debug") o.debug = true;
  }
  return o;
}

const moveStr = (a) => {
  switch (a.t) {
    case "bg": return "bg " + a.id;
    case "trait": return "trait " + a.id;
    case "bid": return ["bid", ...a.prefs, "f" + a.favour].join(" ");
    case "choose": return "c " + (a.i + 1);
    case "report": return "r " + a.style;
    case "buy": return "buy " + a.id;
    case "pay": return "pay " + a.amount;
    case "off": return "off " + a.pick;
    case "amb": return "amb " + a.id;
    case "cross": return "x " + a.to;
    case "skip": return "skip " + a.setting;
  }
};

function legalLine(v) {
  const by = {};
  for (const a of v.actions) (by[a.t] = by[a.t] || []).push(a);
  const out = [];
  for (const [t, list] of Object.entries(by)) {
    if (t === "bid") {
      const ids = [...new Set(list.map((a) => a.prefs[0]))];
      out.push(`bid ${ids.join("|")} [+2nd [+3rd]] [f0-f${Math.max(...list.map((a) => a.favour))}]`);
    } else if (t === "choose") out.push(`c ${list[0].i + 1}-${list[list.length - 1].i + 1}` + (list.length < list[list.length - 1].i + 1 ? " (some locked)" : ""));
    else if (t === "pay") out.push(`pay ${list.map((a) => a.amount).join("|")}`);
    else if (list.length > 4 || t === "off") out.push(`${moveStr(list[0]).split(" ")[0]} ${list.map((a) => moveStr(a).split(" ").slice(1).join(" ")).join("|")}`);
    else out.push(list.map(moveStr).join(" | "));
  }
  return out.map((x) => "> " + x);
}

const fmtLine = (l) => `${l.id} ${l.name.split(" (")[0]} x${l.payMult} FAT${l.fat} SL${l.slots} MOR${l.morale} ${l.blocked ? "[FTL BLOCKED]" : "[" + l.badges.join("/") + "]"}${l.xmas ? " [XMAS]" : ""}${l.exact ? " p=" + l.exact.join("/") : ""}`;
function eventLines(e, head) {
  const out = [`== ${head}: ${e.title} (T${e.tier}) ==${e.cast ? " " + e.cast.name + " (" + e.cast.type + ", att " + e.cast.att + ")" : ""}`, e.text];
  if (e.choices) out.push(e.choices.map((c) => ` ${c.i + 1} ${c.label}${c.badge ? " [" + c.badge + "]" : ""}${c.locked ? " (LOCKED: " + c.locked + ")" : ""}`).join(""));
  if (e.outcome) out.push("OUTCOME: " + e.outcome);
  if (e.report) out.push(`REPORT DUE (severity ${e.report.rk}, ${e.report.kind === "m" ? "mandatory" : "embarrassment"}): ` + e.report.styles.map((s) => `${s.id}=${s.label}(${s.risk})`).join(" "));
  if (e.castList) out.push("CAST: " + e.castList.map((m) => `${m.name} ${m.att}`).join(", "));
  return out;
}

function body(v) {
  if (v.setup) {
    const s = v.setup;
    return s.step === "background"
      ? s.backgrounds.map((b) => `${b.id}${b.locked ? " [LOCKED: " + b.unlockHint + "]" : ""}: ${b.name}. ${b.blurb}`)
      : [...s.perks.map((p) => `${p.id}: ${p.name}. ${p.blurb}`), `QUIRK (added): ${s.quirk.name}. ${s.quirk.blurb}`];
  }
  if (v.bid) return ["== BID SHEET == favour max " + v.bid.favourMax + ", fairness " + v.bid.karma, ...v.bid.lines.map(fmtLine)];
  if (v.month) return eventLines(v.month.event, `THE MONTH ${v.turnInStage}/${v.rostersInStage}, ${v.month.award.name}, ${v.month.queueLeft} more`);
  if (v.skip) return v.skip.event ? eventLines(v.skip.event, "SKIP EVENT") : [`== ${v.skip.flash ? "FLASH TO RETIREMENT" : "SKIP"}: ${v.skip.years} YEARS ==`, ...v.skip.settings.map((x) => `${x.id}: ${x.perYearText}`)];
  if (v.payslip) {
    const p = v.payslip;
    return ["== PAYSLIP == " + p.lines.map((l) => `${l.label} ${l.amount}`).join(", ") + ` NET ${p.net}`,
      `crash ${p.crash.slots}${p.crash.text ? " (" + p.crash.text + ")" : ""}, free day slots ${p.free}`,
      "picks: " + p.picks.map((x) => `${x.id} (${x.perSlotText})`).join("; "),
      "shop: " + p.shop.filter((x) => !x.owned).map((x) => `${x.id} ${x.price}${x.affordable ? "" : "!"}`).join(" ")];
  }
  if (v.ambition) return ["== AMBITION ==", ...v.ambition.options.map((a) => `${a.id}: ${a.name}. ${a.blurb}`)];
  if (v.crossroads) return ["== CROSSROADS ==", ...v.crossroads.options.map((o) => `${o.to}: ${o.name}${o.legal ? "" : " [UNMET]"} ${o.reqs.map((r) => (r.met ? "+" : "-") + r.text).join(" ")}`)];
  const e = v.end;
  return [`== END: ${e.ending.name} == ${e.ending.verdict}`, `Ambition: ${e.ambition ? e.ambition.name + (e.ambition.met ? " MET" : " MISSED") : "none"}. Score ${e.score} (${e.rank}). Stamps: ${e.stamps.join(", ") || "-"}`,
    "Logbook: " + e.logbook.join(" "), `Reports filed: ${e.reportsFiled}. Seed ${e.seed}`];
}

function frame(v, movesText, state) {
  const h = v.header, b = h.bars;
  const head = [
    "moves: " + movesText,
    ...v.log.slice(-3),
    `T${String(v.turn).padStart(2, "0")} ${h.month} Y${h.year} ${h.weekday} | ${h.positionName.toUpperCase()} ${h.type} | No. ${h.seniority.n} of ${h.seniority.of} | ${h.cash < 0 ? "-" : ""}€${Math.abs(h.cash).toLocaleString("en-US")} DEBT ${Math.round(h.debt / 1000)}k | GW ${h.goodwill}`,
    `FAT ${b.fatigue} HP ${b.health} HOME ${b.home} MOR ${b.morale} FILE ${b.file} | RATTLE ${["-", "rattle", "RATTLE!"][h.rattle]} | AMBITION ${h.ambition ? h.ambition.name : "-"}`,
  ];
  return [...head, ...body(v).slice(0, 25 - head.length - 4), ...legalLine(v).slice(0, 3)].slice(0, 25).join("\n");
}

function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.seed === undefined) { console.error("usage: cli.js --seed X [--abs 1-3] [--moves \"m1; m2\"] [--json] [--debug] [--unlocked id,id]"); process.exit(1); }
  const moves = o.moves.split(";").map((m) => m.trim()).filter(Boolean);
  let s = E.newGame(o.seed, { absurdity: o.abs, unlocked: o.unlocked });
  const traces = [];
  for (let i = 0; i < moves.length; i++) {
    try {
      const r = E.act(s, E.parseMove(moves[i]), { debug: o.debug });
      s = r.state;
      if (o.debug) traces.push(moves[i] + " => " + (r.trace.join(" ") || "no fx"));
    } catch (err) {
      const v = E.getView(s);
      console.log(`ILLEGAL move ${i + 1} "${moves[i]}": ${err.message}`);
      console.log(`state after ${i} moves; legal:`);
      console.log(legalLine(v).join("\n"));
      process.exit(2);
    }
  }
  const v = E.getView(s);
  const movesText = moves.join("; ");
  if (o.json) console.log(JSON.stringify({ view: v, moves: movesText, trace: o.debug ? traces : undefined }));
  else {
    console.log(frame(v, movesText, s));
    if (o.debug) console.log("DEBUG: " + traces.slice(-5).join(" | "));
  }
}
main();
