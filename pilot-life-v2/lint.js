/* Pilot Life v2 content lint: lintContent(content) -> string[] of problems, [] when the content is sound. Pure. */
(function () {
  "use strict";
  const U = typeof module === "object" && module.exports ? require("./rules.js") : globalThis.PL2.rules;
  const BEATS = ["assignment", "air", "ground", "return", "home"];
  const CAUSES = ["retired", "grounded", "released", "burnout"];
  const BANNED = ["dots", "preview", "badge"];

  // The closed tuning shape: "n" is a finite number, "range" a [lo, hi] pair, "list" a non-empty array, an object nests.
  // `balance` belongs to sim.js and is checked there.
  const n = "n";
  const TUNING = {
    startAge: n, retireAge: n, yearsPerTrip: n, cardsPerTrip: "range", defaultCooldown: n, defaultWeight: n, bidEvery: n,
    start: { rest: n, home: n, friends: n, file: n, morale: n, career: n },
    drain: { rest: n, home: n, friends: n, file: n, morale: n, priorityMult: n },
    bid: { base: n, perSeniority: n, perFile: n, min: n, max: n, routeBias: n },
    perks: { rest: { threshold: n, skillMult: n }, home: { threshold: n, moraleRefill: n }, friends: { threshold: n }, file: { threshold: n, bidBonus: n } },
    out: { moraleHit: n, capDrop: n },
    seniorityPerTrip: n, seniorityMax: n, seniorityListSize: n, careerPerTrip: n, careerFromSeniority: n, career: { afterStay: n },
    check: { base: n, pivot: n, perPoint: n, min: n, max: n, careerAfterFail: n },
    oddsLabels: "list", lowAt: n, lintMinDrawable: n, dots: "range", secondsPerCard: n,
    absurdity: { default: n, levels: "list" },
  };
  function checkShape(spec, v, path, bad) {
    for (const [k, want] of Object.entries(spec)) {
      const x = v[k], at = path ? `${path}.${k}` : k;
      if (x === undefined) bad("tuning", `missing ${at}`);
      else if (want === n && !Number.isFinite(x)) bad("tuning", `${at} must be a number`);
      else if (want === "range" && !(Array.isArray(x) && x.length === 2 && x.every(Number.isFinite))) bad("tuning", `${at} must be [lo, hi]`);
      else if (want === "list" && !(Array.isArray(x) && x.length)) bad("tuning", `${at} must be a non-empty list`);
      else if (typeof want === "object") typeof x === "object" ? checkShape(want, x, at, bad) : bad("tuning", `${at} must be an object`);
    }
  }

  const asList = (x) => (x === undefined ? [] : Array.isArray(x) ? x : [x]);
  function lintContent(content) {
    const P = [];
    const bad = (where, msg) => P.push(`${where}: ${msg}`);
    const T = content.tuning, ladder = content.ladder, levelIds = ladder.levels.map((l) => l.id);
    checkShape(TUNING, T, "", bad);
    if (T.absurdity && Array.isArray(T.absurdity.levels)) {
      for (const l of T.absurdity.levels) for (const a of [1, 2, 3]) if (!Number.isFinite((l.weight || {})[a])) bad("tuning", `absurdity level ${l.id} needs a weight for abs ${a}`);
      if (!T.absurdity.levels.some((l) => l.id === T.absurdity.default)) bad("tuning", `absurdity default ${T.absurdity.default} is not a level`);
    }
    const roles = [...new Set(content.cast.map((c) => c.role))];

    const cards = [];
    for (const b of BEATS) for (const c of content.decks[b]) cards.push({ c, deck: b });
    for (const c of content.decks.special) cards.push({ c, deck: c.beat });
    const special = { check: content.decks.special.filter((c) => c.beat === "check"), out: content.decks.special.filter((c) => c.beat === "out") };
    const cardIds = new Set(cards.map((x) => x.c.id));

    const dupes = (where, ids) => ids.forEach((id, i) => ids.indexOf(id) !== i && bad(where, `duplicate id ${id}`));
    dupes("cards", cards.map((x) => x.c.id));
    dupes("cast", content.cast.map((c) => c.id));
    dupes("endings", content.endings.map((e) => e.id));
    dupes("moves", ladder.moves.map((m) => m.id));
    dupes("levels", levelIds);
    dupes("routes", ladder.routes.map((r) => r.id));
    dupes("backgrounds", content.setup.backgrounds.map((b) => b.id));
    dupes("homeSetups", content.setup.homeSetups.map((b) => b.id));

    (function walk(v, path) {
      if (!v || typeof v !== "object") return;
      for (const [k, x] of Object.entries(v)) { if (BANNED.includes(k) && path !== "content.tuning") bad(path, `banned key "${k}" (dots are derived)`); walk(x, `${path}.${k}`); }
    })(content, "content");

    const rangeOk = (r) => Array.isArray(r) && r.length === 2 && r.every(Number.isFinite) && r[0] <= r[1];
    function checkCond(c, where) {
      if (!c) return;
      for (const [k, v] of Object.entries(c)) {
        if (!U.COND_KEYS.includes(k)) { bad(where, `unknown condition key "${k}"`); continue; }
        if (U.RANGE_KEYS.includes(k) && !rangeOk(v)) bad(where, `bad range for ${k}`);
        if (k === "level") v.forEach((l) => levelIds.includes(l) || bad(where, `unknown level ${l}`));
        if (k === "route") v.forEach((r) => ladder.routes.some((x) => x.id === r) || bad(where, `unknown route ${r}`));
        if (k === "background") v.forEach((r) => content.setup.backgrounds.some((x) => x.id === r) || bad(where, `unknown background ${r}`));
        if (k === "homeSetup") v.forEach((r) => content.setup.homeSetups.some((x) => x.id === r) || bad(where, `unknown homeSetup ${r}`));
        if (["out", "notOut", "perk"].includes(k)) v.forEach((b) => U.BURNERS.includes(b) || bad(where, `${k} needs a burner, got ${b}`));
        if (k === "strongest" && !U.BALANCE.includes(v)) bad(where, `unknown strongest ${v}`);
        if (k === "regard") for (const [r, rg] of Object.entries(v)) { roles.includes(r) || bad(where, `unknown role ${r}`); rangeOk(rg) || bad(where, `bad regard range for ${r}`); }
        if (k === "any") { if (!v.length) bad(where, "empty `any` (it can never hold and has no lock text)"); v.forEach((a, i) => checkCond(a, `${where}.any[${i}]`)); }
      }
    }
    function checkFx(f, where) {
      for (const [k, v] of Object.entries(f)) {
        if (!U.FX_KEYS.includes(k)) bad(where, `unknown effect key "${k}"`);
        if (k === "regard") for (const r of Object.keys(v)) roles.includes(r) || bad(where, `unknown role ${r}`);
        if (k === "plant") {
          cardIds.has(v.card) || bad(where, `plant.card ${v.card} does not exist`);
          rangeOk(v.in) || bad(where, "plant.in must be [min,max] with min <= max");
        }
      }
    }

    const header = U.METERS;
    function checkOption(o, where, burner) {
      checkCond(o.when, `${where}.when`);
      checkFx(o.fx, `${where}.fx`);
      const moved = header.filter((m) => o.fx[m]);
      if (moved.length < 2) bad(where, "must move at least two header meters");
      if (!moved.some((m) => o.fx[m] < 0)) bad(where, "must move at least one header meter down");
      for (const outs of [["home"], ["friends"], ["home", "friends"]]) {
        const fake = { out: { home: outs.includes("home"), friends: outs.includes("friends") } };
        if (U.readsOut(fake, o.when) || (burner && fake.out[burner])) continue;
        if (!header.some((m) => !outs.includes(m) && o.fx[m] < 0)) bad(where, `free option when ${outs.join("+")} is out (no negative delta left)`);
      }
    }

    for (const { c, deck } of cards) {
      const w = `card ${c.id}`;
      if (c.beat !== deck) bad(w, `beat "${c.beat}" does not match its deck "${deck}"`);
      checkCond(c.when, `${w}.when`);
      if (c.abs !== undefined && ![1, 2, 3].includes(c.abs)) bad(w, "abs must be 1, 2 or 3");
      if (c.cast && !roles.includes(c.cast)) bad(w, `unknown cast role ${c.cast}`);
      if (c.burner && !["home", "friends"].includes(c.burner)) bad(w, "burner tag must be home or friends");
      if (deck === "home" && !c.burner) bad(w, "every home-deck card needs a burner tag");
      if (deck === "out" && !c.burner) bad(w, "out cards need a burner tag");
      if (deck === "check" && ![1, 2, 3].includes(c.step)) bad(w, "check cards need step 1, 2 or 3");
      if (c.options.length < 2 || c.options.length > 3) bad(w, "needs 2 or 3 options");
      if (!c.options.some((o) => !o.when)) bad(w, "needs an option without `when`");
      c.options.forEach((o, i) => checkOption(o, `${w}.options[${i}]`, deck === "out" ? null : c.burner));
    }
    for (const step of [1, 2, 3]) special.check.some((c) => c.step === step) || bad("special.check", `no card for step ${step}`);
    for (const b of ["home", "friends"]) special.out.some((c) => c.burner === b) || bad("special.out", `no out card for ${b}`);

    for (const m of ladder.moves) {
      const w = `move ${m.id}`;
      if (m.from !== "*" && !levelIds.includes(m.from)) bad(w, `unknown from ${m.from}`);
      if (m.to && !levelIds.includes(m.to)) bad(w, `unknown to ${m.to}`);
      if (!m.to && !m.stay && !m.check) bad(w, "needs to, stay or check");
      if (m.check && !m.to) bad(w, "a check move needs `to`");
      checkOption(m, w);
    }
    const textList = (v) => Array.isArray(v) && v.length && v.every((t) => typeof t === "string" && t.trim());
    for (const l of ladder.levels) if ((l.crossroads !== undefined || ladder.moves.some((m) => m.from === l.id)) && !textList(l.crossroads)) bad(`level ${l.id}`, "crossroads must be a non-empty list of non-empty strings");
    for (const l of levelIds) if (ladder.moves.some((m) => m.from === l) && !ladder.moves.some((m) => (m.from === l || m.from === "*") && m.stay && !m.when)) bad("ladder", `level ${l} has moves but no unconditional stay move`);
    if (!ladder.routes.some((r) => r.id === "reserve" && !r.when)) bad("ladder", "needs a reserve route with no `when`");
    ladder.routes.forEach((r) => checkCond(r.when, `route ${r.id}.when`));
    for (const b of U.BURNERS) if (!ladder.priorities.some((p) => p.id === b)) bad("ladder.priorities", `missing ${b}`);

    for (const e of [...content.setup.backgrounds, ...content.setup.homeSetups]) {
      for (const m of Object.keys(e.start || {})) header.includes(m) || bad(`setup ${e.id}`, `unknown meter ${m}`);
      for (const b of Object.keys(e.perks || {})) U.BURNERS.includes(b) || bad(`setup ${e.id}`, `unknown perk ${b}`);
    }

    const checkFrom = ladder.moves.filter((m) => m.check).map((m) => m.from);
    for (const { c } of cards) {
      if (!c.cast) continue;
      const levels = c.when && c.when.level ? c.when.level : c.beat === "check" ? checkFrom : levelIds;
      for (const l of levels) if (!content.cast.some((m) => m.role === c.cast && (!m.levels || m.levels.includes(l)))) bad(`card ${c.id}`, `no ${c.cast} in the cast at level ${l}`);
    }
    content.cast.forEach((m) => (m.levels || []).forEach((l) => levelIds.includes(l) || bad(`cast ${m.id}`, `unknown level ${l}`)));

    const min = T.lintMinDrawable;
    for (const deck of BEATS) for (const l of levelIds) for (const outs of [[], ["home"], ["friends"], ["home", "friends"]]) {
      if (deck === "home" && outs.length === 2) continue;
      const fake = { out: { home: outs.includes("home"), friends: outs.includes("friends") } };
      const n = content.decks[deck].filter((c) => {
        const w = c.when || {};
        return !(c.burner && fake.out[c.burner]) && !U.readsOut(fake, w) && (!w.level || w.level.includes(l)) &&
          !(w.out && w.out.some((b) => !fake.out[b])) && !(w.notOut && w.notOut.some((b) => fake.out[b])) &&
          !(c.cast && !content.cast.some((m) => m.role === c.cast && (!m.levels || m.levels.includes(l))));
      }).length;
      if (n < min) bad(`deck ${deck}`, `only ${n} drawable cards at level ${l} with ${outs.join("+") || "nothing"} out (need ${min})`);
    }

    for (const e of content.endings) { checkCond(e.when, `ending ${e.id}.when`); if (!CAUSES.includes(e.cause)) bad(`ending ${e.id}`, `unknown cause ${e.cause}`); if (!Number.isFinite(e.priority)) bad(`ending ${e.id}`, "needs a numeric priority"); }
    for (const cause of CAUSES) if (!content.endings.some((e) => e.cause === cause && !e.when)) bad("endings", `cause ${cause} needs a fallback ending without \`when\``);

    for (const b of BEATS) {
      const ls = (content.lines.beats[b] || []).map((l) => (typeof l === "string" ? { text: l } : l));
      if (!ls.some((l) => !l.when)) bad(`lines.${b}`, "needs a line without `when`");
      ls.forEach((l) => checkCond(l.when, `lines.${b}.when`));
    }
    for (const k of ["pass", "fail", "logPass", "logFail"]) if (!(content.lines.check && typeof content.lines.check[k] === "string")) bad("lines.check", `missing ${k}`);
    const bid = content.lines.bid || {};
    if (!bid.refused || !asList(bid.refused).length) bad("lines.bid", "missing refused");
    for (const r of ladder.routes) if (!bid.granted || !asList(bid.granted[r.id]).length) bad("lines.bid", `missing granted line for route ${r.id}`);

    const slotsIn = (text, where) => { for (const m of String(text || "").matchAll(/\{(\w+)(?:\.(\w+))?\}/g)) { const [, a, b] = m; if (b ? !(roles.includes(a) && ["name", "blurb"].includes(b)) : !["route", "priority"].includes(a)) bad(where, `unknown text slot ${m[0]}`); } };
    for (const { c } of cards) { slotsIn(c.title, `card ${c.id}.title`); slotsIn(c.text, `card ${c.id}.text`); c.options.forEach((o, i) => { slotsIn(o.label, `card ${c.id}.options[${i}].label`); slotsIn(o.out, `card ${c.id}.options[${i}].out`); slotsIn(o.why, `card ${c.id}.options[${i}].why`); }); }
    for (const m of ladder.moves) { slotsIn(m.label, `move ${m.id}.label`); slotsIn(m.out, `move ${m.id}.out`); }
    for (const b of BEATS) (content.lines.beats[b] || []).forEach((l) => slotsIn(typeof l === "string" ? l : l.text, `lines.${b}`));
    [...asList(bid.refused), ...Object.values(bid.granted || {}).flatMap(asList)].forEach((t) => slotsIn(t, "lines.bid"));
    content.endings.forEach((e) => slotsIn(e.verdict, `ending ${e.id}`));
    return P;
  }

  const api = { lintContent };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).lint = api;
})();
