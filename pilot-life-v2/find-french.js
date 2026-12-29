#!/usr/bin/env node
"use strict";
/* Finds the Air Frousse-specific text in the card decks, lines, endings and ladder, and with --apply rewrites each
   hit into the {slot} that setup.bases[i] fills. Run: node pilot-life-v2/find-french.js [--apply]
   Every slot named here must be in BASE_SLOTS (rules.js) and filled by every base in content/setup.js; lint checks both. */
const fs = require("fs"), path = require("path");

const FILES = ["deck-air", "deck-assignment", "deck-ground", "deck-home", "deck-return", "deck-special", "lines", "endings", "ladder"].map((f) => path.join(__dirname, "content", f + ".js"));
// Order matters: "Capt. Moreau" goes before a bare "Moreau".
const RULES = [
  [/Capt\. Moreau/g, "boatCaptain"], [/\bMoreau\b/g, "boatCaptainShort"],
  [/\bLyon\b/g, "dom1"], [/\bNantes\b/g, "dom2"], [/\bBordeaux\b/g, "dom3"], [/\bToulouse\b/g, "dom4"], [/\bMarseille\b/g, "dom5"],
  [/\bNice\b(?! decision)/g, "dom6"], [/\bClermont-Ferrand\b/g, "dom7"], [/\bReims\b/g, "dom8"], [/\bParis\b/g, "capital"],
  [/\bFrench\b/g, "demonym"], [/Chers collègues/g, "memoGreeting"],
];
// Reported, not moved: food and region jokes that are a call for the content owner.
const REPORT_ONLY = [/croissant/g, /\bEU\d*\b/g, /\bEurope(an)?\b/g];

const apply = process.argv.includes("--apply"), hits = [], noted = [];
for (const file of FILES) {
  const rel = path.relative(path.join(__dirname, ".."), file);
  const lines = fs.readFileSync(file, "utf8").split("\n").map((line, i) => {
    if (/^\s*\/\//.test(line)) return line;
    for (const [re, slot] of RULES) for (const m of line.matchAll(re)) hits.push(`${rel}:${i + 1}\t${m[0]} -> {${slot}}`);
    for (const re of REPORT_ONLY) for (const m of line.matchAll(re)) noted.push(`${rel}:${i + 1}\t${m[0]}`);
    return apply ? RULES.reduce((l, [re, slot]) => l.replace(re, `{${slot}}`), line) : line;
  });
  if (apply) fs.writeFileSync(file, lines.join("\n"));
}
console.log(hits.join("\n") + `\n${hits.length} Air Frousse references${apply ? " moved to slots" : ""}`);
console.log(noted.join("\n") + `\n${noted.length} reported only (not moved)`);
