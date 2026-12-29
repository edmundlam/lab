#!/usr/bin/env node
"use strict";
/* Pilot Life v2 airline scaffold: writes content/airlines/<id>-{base,work,life}.js stubs for a hidden base, adds the id to AIRLINE_IDS in content/index.js and the three script tags to index.html.
   node pilot-life-v2/new-base.js <id> "<Airline name>" "<Sister airline name>"
   The stubs follow the Lufthastig and Errways files and the contract in content/index.js. Fill in the TODOs, add cards, then drop `hidden: true` to offer the base. */
const fs = require("fs");
const path = require("path");

const SLOTS = ["enRouteCity", "medicalDiversion", "wineAlternate", "stormCity", "marinaCity", "sunnyTurn", "drabNightstop", "mealLegOrigin", "capital", "demonym", "memoGreeting"];
const CAST = [["cpt_a", "captain", ["short", "long"]], ["cpt_b", "captain", ["sister", "short"]], ["chf", "chief"], ["par", "parent"]];

const wrap = (id, kind, body) => `/* Pilot Life v2, ${id} ${kind} file. STUB: replace every TODO. Contract: content/index.js. */
(function () {
  const ${kind.toUpperCase()} = ${body};

  if (typeof module === "object" && module.exports) module.exports = ${kind.toUpperCase()};
  else (globalThis.PL2 = globalThis.PL2 || {}).${id}${kind[0].toUpperCase() + kind.slice(1)} = ${kind.toUpperCase()};
})();
`;

const stubs = ({ id, name, sister }) => ({
  base: wrap(id, "base", `{
    base: { id: ${JSON.stringify(id)}, name: ${JSON.stringify(name)}, sister: ${JSON.stringify(sister)}, region: "EU", hidden: true,
      ${SLOTS.map((k) => `${k}: "TODO ${k}"`).join(", ")},
      blurb: "TODO one-line blurb for the base picker." },
    cast: [
${CAST.map(([cid, role, levels]) => `      { id: "${cid}_${id}", role: "${role}", name: "TODO ${role} name", ${levels ? `levels: ${JSON.stringify(levels).replace(/,/g, ", ")}, ` : ""}regard: 0, blurb: "TODO ${role} blurb." }`).join(",\n")}
    ]
  }`),
  work: wrap(id, "work", "{\n    assignment: [],\n    air: [],\n    ground: [],\n    return: []\n  }"),
  life: wrap(id, "life", "{\n    home: [],\n    special: []\n  }"),
});

/** Writes the stubs under `dir` (default: this folder) and registers them. Throws before writing anything if `id` is malformed or already a base. */
function scaffold({ id, name, sister }, { dir = __dirname } = {}) {
  if (!/^[a-z]+$/.test(id || "")) throw new Error("id must be lowercase letters only");
  if (!name || !sister) throw new Error("name and sister are required");
  const indexJs = path.join(dir, "content/index.js"), indexHtml = path.join(dir, "index.html");
  const js = fs.readFileSync(indexJs, "utf8"), html = fs.readFileSync(indexHtml, "utf8");
  const ids = js.match(/const AIRLINE_IDS = \[(.*?)\];/);
  if (!ids) throw new Error("content/index.js has no AIRLINE_IDS list");
  if (ids[1].includes(`"${id}"`) || fs.existsSync(path.join(dir, `content/airlines/${id}-base.js`))) throw new Error(`${id} already exists`);
  const lastLife = [...html.matchAll(/^<script src="content\/airlines\/[a-z]+-life\.js\?v=(\w+)"><\/script>\n/gm)].pop();
  if (!lastLife) throw new Error("index.html has no airline script tags to follow");
  const tags = ["base", "work", "life"].map((k) => `<script src="content/airlines/${id}-${k}.js?v=${lastLife[1]}"></script>\n`).join("");
  for (const [k, text] of Object.entries(stubs({ id, name, sister }))) fs.writeFileSync(path.join(dir, `content/airlines/${id}-${k}.js`), text);
  fs.writeFileSync(indexJs, js.replace(ids[0], `const AIRLINE_IDS = [${ids[1]}, "${id}"];`));
  fs.writeFileSync(indexHtml, html.slice(0, lastLife.index + lastLife[0].length) + tags + html.slice(lastLife.index + lastLife[0].length));
}

module.exports = { scaffold };

if (require.main === module) {
  const [id, name, sister] = process.argv.slice(2);
  try { scaffold({ id, name, sister }); } catch (e) { console.error(`${e.message}\nusage: node pilot-life-v2/new-base.js <id> "<Airline name>" "<Sister airline name>"`); process.exit(2); }
  console.log(`added ${id}: edit content/airlines/${id}-*.js, then run pilot-life-v2/gates.sh`);
}
