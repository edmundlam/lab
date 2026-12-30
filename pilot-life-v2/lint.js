/* Pilot Life v2 content lint: lintContent(content) -> string[] of problems, [] when the content is sound. Pure. */
(function () {
  "use strict";
  const node = typeof module === "object" && module.exports;
  const U = node ? require("./rules.js") : globalThis.PL2.rules;
  const V = node ? require("./view.js") : globalThis.PL2.view;
  const { BEATS } = V;
  const BANNED = ["dots", "preview", "badge"];
  const OUT_SETS = [["home"], ["friends"], ["home", "friends"]];

  // The closed tuning shape: "n" is a finite number, "range" a [lo, hi] pair, "list" a non-empty array, an object nests.
  // `balance` belongs to sim.js and is checked there.
  const n = "n";
  const TUNING = {
    startAge: n, retireAge: n, yearsPerTrip: n, defaultCooldown: n, defaultWeight: n, bidEvery: n,
    start: { rest: n, home: n, friends: n, file: n, morale: n, career: n },
    drain: { rest: n, home: n, friends: n, file: n, morale: n, priorityMult: n },
    bid: { base: n, perSeniority: n, perFile: n, min: n, max: n, routeBias: n },
    perks: { rest: { threshold: n, careerMult: n }, home: { threshold: n, moraleRefill: n }, friends: { threshold: n }, file: { threshold: n, bidBonus: n } },
    out: { moraleHit: n, capDrop: n },
    seniorityPerTrip: n, seniorityMax: n, seniorityListSize: n, careerPerTrip: n, careerFromSeniority: n, career: { afterStay: n, afterMove: n },
    favour: { mult: "list", minSpan: n, lowMax: n }, log: { cap: n },
    check: { base: n, pivot: n, perPoint: n, min: n, max: n, careerAfterFail: n, moraleOnPass: n, restOnPass: n, moraleOnFail: n, fileMid: n, filePerPoint: n, regardPerPoint: n, regardCap: n, skeletonCost: n, pointDots: "range" },
    oddsLabels: "list", lowAt: n, lintMinDrawable: n, dots: "range", secondsPerCard: n,
    absurdity: { default: n, levels: "list" },
  };

  const asList = (x) => (x === undefined ? [] : Array.isArray(x) ? x : [x]);
  const textList = (v) => Array.isArray(v) && v.length && v.every((t) => typeof t === "string" && t.trim());
  const lifeOut = (outs) => ({ out: { home: outs.includes("home"), friends: outs.includes("friends") } });

  function checkShape(spec, v, path, bad) {
    for (const [k, want] of Object.entries(spec)) {
      const x = v[k], at = path ? `${path}.${k}` : k;
      if (x === undefined) bad("tuning", `missing ${at}`);
      else if (want === n && !Number.isFinite(x)) bad("tuning", `${at} must be a number`);
      else if (want === "string" && !(typeof x === "string" && x.trim())) bad("tuning", `${at} must be a non-empty string`);
      else if (want === "range" && !(Array.isArray(x) && x.length === 2 && x.every(Number.isFinite))) bad("tuning", `${at} must be [lo, hi]`);
      else if (want === "list" && !(Array.isArray(x) && x.length)) bad("tuning", `${at} must be a non-empty list`);
      else if (typeof want === "object") typeof x === "object" ? checkShape(want, x, at, bad) : bad("tuning", `${at} must be an object`);
    }
  }

  const MODE = { name: "string", cardsPerTrip: "range", fxScale: n, careerScale: n, cooldownScale: n };

  function checkTuning({ T, bad }) {
    checkShape(TUNING, T, "", bad);
    if (!(T.modes && typeof T.modes === "object")) bad("tuning", "missing modes");
    else {
      for (const [id, m] of Object.entries(T.modes)) {
        checkShape(MODE, m, "modes." + id, bad);
        if (Array.isArray(m.cardsPerTrip) && !(m.cardsPerTrip[0] >= 0 && m.cardsPerTrip[0] <= m.cardsPerTrip[1] && m.cardsPerTrip[1] <= BEATS.length)) bad("tuning", `modes.${id}.cardsPerTrip must be within 0..${BEATS.length}, lo <= hi`);
        if (m.fxScale <= 0 || m.careerScale <= 0 || m.cooldownScale < 0) bad("tuning", `modes.${id} needs fxScale and careerScale > 0 and cooldownScale >= 0`);
      }
      if (!Object.hasOwn(T.modes, T.defaultMode)) bad("tuning", `defaultMode ${T.defaultMode} is not a mode`);
    }
    for (const l of asList(T.oddsLabels)) if (!(typeof l.id === "string" && typeof l.label === "string" && Number.isFinite(l.min))) bad("tuning", "each oddsLabels entry needs id, label and min");
    if (!(T.absurdity && Array.isArray(T.absurdity.levels))) return;
    for (const l of T.absurdity.levels) for (const a of [1, 2, 3]) if (!Number.isFinite((l.weight || {})[a])) bad("tuning", `absurdity level ${l.id} needs a weight for abs ${a}`);
    if (!T.absurdity.levels.some((l) => l.id === T.absurdity.default)) bad("tuning", `absurdity default ${T.absurdity.default} is not a level`);
  }

  function checkIds({ content, cards, levelIds, bad }) {
    const dupes = (where, ids) => ids.forEach((id, i) => ids.indexOf(id) !== i && bad(where, `duplicate id ${id}`));
    dupes("cards", cards.map((x) => x.c.id));
    dupes("cast", content.cast.map((c) => c.id));
    dupes("endings", content.endings.map((e) => e.id));
    dupes("moves", content.ladder.moves.map((m) => m.id));
    dupes("levels", levelIds);
    dupes("routes", content.ladder.routes.map((r) => r.id));
    dupes("backgrounds", content.setup.backgrounds.map((b) => b.id));
    dupes("homeSetups", content.setup.homeSetups.map((b) => b.id));
  }

  function checkBanned({ content, bad }) {
    (function walk(v, path) {
      if (!v || typeof v !== "object") return;
      for (const [k, x] of Object.entries(v)) { if (BANNED.includes(k) && path !== "content.tuning") bad(path, `banned key "${k}" (dots are derived)`); walk(x, `${path}.${k}`); }
    })(content, "content");
  }

  /** Builds the condition and option checks that the other passes share. */
  function languageChecks({ content, levelIds, roles, cardIds, specialIds, bad }) {
    const ref = {
      level: levelIds, route: content.ladder.routes.map((r) => r.id), role: roles,
      base: content.setup.bases.map((b) => b.id), region: [...new Set(content.setup.bases.map((b) => b.region))], background: content.setup.backgrounds.map((b) => b.id), homeSetup: content.setup.homeSetups.map((h) => h.id),
      absurdity: content.tuning.absurdity.levels.map((l) => l.id),
    };
    function checkCond(c, where) {
      if (!c) return;
      for (const [k, v] of Object.entries(c)) {
        if (!U.COND[k]) { bad(where, `unknown condition key "${k}"`); continue; }
        const sub = (a, i) => (checkCond(a, `${where}.${k}[${i}]`), []);
        U.COND[k].check(v, { ...ref, sub }).forEach((m) => bad(where, m));
      }
    }
    function checkFx(f, where) {
      for (const [k, v] of Object.entries(f)) {
        if (!U.FX_KEYS.includes(k)) bad(where, `unknown effect key "${k}"`);
        if (k === "regard") for (const r of Object.keys(v)) roles.includes(r) || bad(where, `unknown role ${r}`);
        if ((k === "endTrip" || k === "retire") && v !== true) bad(where, `${k} must be true`);
        if (k === "plant") {
          if (!cardIds.has(v.card)) bad(where, `plant.card ${v.card} does not exist`);
          else if (!specialIds.has(v.card)) bad(where, `plant.card ${v.card} is not a special card; a planted card fills the next free slot of any beat, so gate a home or deck card with a flag instead`);
          U.rangeOk(v.in) || bad(where, "plant.in must be [min,max] with min <= max");
        }
      }
    }
    /** Cards and moves share one option shape. */
    function checkOption(o, where, burner) {
      checkCond(o.when, `${where}.when`);
      checkFx(o.fx, `${where}.fx`);
      if (o.log !== undefined && !(typeof o.log === "string" && o.log.trim())) bad(where, "log must be a non-empty string");
      const moved = U.METERS.filter((m) => o.fx[m]);
      if (moved.length < 2) bad(where, "must move at least two header meters");
      if (!moved.some((m) => o.fx[m] < 0)) bad(where, "must move at least one header meter down");
      for (const outs of OUT_SETS) {
        const fake = lifeOut(outs);
        if (U.readsOut(fake, o.when) || (burner && fake.out[burner])) continue;
        if (!U.METERS.some((m) => !outs.includes(m) && o.fx[m] < 0)) bad(where, `free option when ${outs.join("+")} is out (no negative delta left)`);
      }
    }
    /** A risk is a second roll on the run's rng after the option's own effect: `{ p, fx, out, good? }`. A `good` risk is luck: its fx pays out instead of costing. */
    function checkRisk(r, where) {
      for (const k of Object.keys(r)) if (!RISK_KEYS.includes(k)) bad(where, `unknown risk key "${k}" (allowed: ${RISK_KEYS.join(", ")})`);
      if (!(typeof r.p === "number" && r.p > 0 && r.p < 1)) bad(where, "risk.p must be a number in (0,1)");
      if (!r.fx || typeof r.fx !== "object") return bad(where, "risk.fx must be an effect object");
      checkFx(r.fx, `${where}.risk.fx`);
      for (const k of ["retire", "endTrip", "check"]) if (k in r.fx) bad(where, `risk.fx cannot carry ${k}`);
      if (r.good) { if (!U.METERS.some((m) => r.fx[m] > 0)) bad(where, "luck risk.fx must move at least one header meter up"); }
      else if (!U.METERS.some((m) => r.fx[m] < 0)) bad(where, "risk.fx must move at least one header meter down");
      if (!(typeof r.out === "string" && r.out.trim())) bad(where, "risk.out must be a non-empty string");
    }
    return { checkCond, checkOption, checkRisk };
  }

  const RISK_KEYS = ["p", "fx", "out", "good"];
  /** Decks whose cards may carry `endTrip`: it skips the flying beats still to come, never the home beat (DAYS OFF), so a return or home card has nothing to skip. */
  const CAN_END_TRIP = ["assignment", "air", "ground"];

  function checkFavour(c, { T, bad, warn }) {
    const w = `card ${c.id}.favour`, f = Object.entries(c.favour);
    if (f.length > T.favour.mult.length) bad(w, `names ${f.length} meters, tuning.favour.mult covers ${T.favour.mult.length}`);
    for (const [m, r] of f) {
      if (!U.BALANCE.includes(m)) { bad(w, `unknown meter ${m}`); continue; }
      if (!U.rangeOk(r)) { bad(w, `bad range for ${m}`); continue; }
      if (f.length > 1 && r[1] - r[0] < T.favour.minSpan) warn(w, `${m} range ${r[0]}-${r[1]} is narrower than ${T.favour.minSpan} points`);
      // A raising option counts only if it can be picked while `m` sits in the favour range: no perk gate on `m`, no `m` range outside it.
      const pickable = (o) => { const wh = o.when || {}; return !(wh.perk || []).includes(m) && (!wh[m] || (wh[m][0] <= r[1] && wh[m][1] >= r[0])); };
      if (r[1] <= T.favour.lowMax && !c.options.some((o) => pickable(o) && o.fx[m] > 0 && U.METERS.some((x) => x !== m && o.fx[x] < 0))) bad(w, `no option raises ${m} while costing another meter (a low-meter favour must offer a way back up)`);
    }
  }

  function checkCards({ T, cards, special, roles, bad, warn, checkCond, checkOption, checkRisk }) {
    for (const { c, deck } of cards) {
      const w = `card ${c.id}`;
      if (c.beat !== deck) bad(w, `beat "${c.beat}" does not match its deck "${deck}"`);
      checkCond(c.when, `${w}.when`);
      if (c.favour !== undefined) checkFavour(c, { T, bad, warn });
      if (c.abs !== undefined && ![1, 2, 3].includes(c.abs)) bad(w, "abs must be 1, 2 or 3");
      if (c.cast && !roles.includes(c.cast)) bad(w, `unknown cast role ${c.cast}`);
      if (c.burner && !U.LIFE.includes(c.burner)) bad(w, "burner tag must be home or friends");
      if (deck === "home" && !c.burner) bad(w, "every home-deck card needs a burner tag");
      if (deck === "out" && !c.burner) bad(w, "out cards need a burner tag");
      if (deck === "check" && ![1, 2, 3].includes(c.step)) bad(w, "check cards need step 1, 2 or 3");
      if (c.options.length < 2 || c.options.length > 3) bad(w, "needs 2 or 3 options");
      if (!c.options.some((o) => !o.when)) bad(w, "needs an option without `when`");
      c.options.forEach((o, i) => {
        checkOption(o, `${w}.options[${i}]`, deck === "out" ? null : c.burner);
        if (o.risk) { if (deck === "check" || deck === "out") bad(`${w}.options[${i}]`, "a risk belongs on a trip card, not a check or out card"); else checkRisk(o.risk, `${w}.options[${i}]`); }
        if (o.fx.retire && deck === "check") bad(`${w}.options[${i}]`, "retire is read only on trip cards, so a check card cannot carry it");
        if (o.fx.endTrip && !CAN_END_TRIP.includes(deck)) bad(`${w}.options[${i}]`, `endTrip only skips the beats between this card and DAYS OFF, so it belongs on a ${CAN_END_TRIP.join(", ")} card`);
      });
    }
    for (const step of [1, 2, 3]) special.check.some((c) => c.step === step) || bad("special.check", `no card for step ${step}`);
    for (const b of U.LIFE) special.out.some((c) => c.burner === b) || bad("special.out", `no out card for ${b}`);
  }

  function checkLadder({ ladder, levelIds, bad, checkCond, checkOption }) {
    for (const m of ladder.moves) {
      const w = `move ${m.id}`;
      if (m.from !== "*" && !levelIds.includes(m.from)) bad(w, `unknown from ${m.from}`);
      if (m.to && !levelIds.includes(m.to)) bad(w, `unknown to ${m.to}`);
      if (!m.to && !m.stay && !m.check && !m.failOnly) bad(w, "needs to, stay, check or failOnly");
      if (m.check && !m.to) bad(w, "a check move needs `to`");
      checkOption(m, w);
      if (m.risk) bad(w, "a ladder move cannot carry a risk");
      if (m.fx.retire) bad(w, "retire is read only on trip cards, so a ladder move cannot carry it");
    }
    for (const l of ladder.levels) if ((l.crossroads !== undefined || ladder.moves.some((m) => m.from === l.id)) && !textList(l.crossroads)) bad(`level ${l.id}`, "crossroads must be a non-empty list of non-empty strings");
    for (const l of ladder.levels.filter((x) => x.autoMove)) {
      const a = l.autoMove, w = `level ${l.id}.autoMove`;
      if (!(a && Number.isFinite(a.careerAt) && a.careerAt > 0 && a.careerAt <= 100 && Number.isInteger(a.byTrip) && a.byTrip >= 1)) bad(w, "needs careerAt (1-100) and byTrip (whole trips, at least 1)");
      if (!ladder.moves.some((m) => m.from === l.id && !m.stay && !m.check && !m.failOnly)) bad(w, "needs a plain move from the level, which is all it offers");
    }
    for (const l of levelIds) if (ladder.moves.some((m) => m.from === l) && !ladder.moves.some((m) => (m.from === l || m.from === "*") && m.stay && !m.when)) bad("ladder", `level ${l} has moves but no unconditional stay move`);
    if (!ladder.routes.some((r) => r.id === "reserve" && !r.when)) bad("ladder", "needs a reserve route with no `when`");
    ladder.routes.forEach((r) => checkCond(r.when, `route ${r.id}.when`));
    for (const b of U.BURNERS) if (!ladder.priorities.some((p) => p.id === b)) bad("ladder.priorities", `missing ${b}`);
  }

  function checkSetup({ content, bad }) {
    for (const b of content.setup.bases) for (const id of Object.keys(b.names || {})) {
      const m = content.cast.find((x) => x.id === id);
      if (!m || m.bases) bad(`setup base ${b.id}`, `names ${id}, which is not a cast entry shared by every airline`);
    }
    for (const step of ["background", "home"]) {
      const p = (content.setup.prompts || {})[step];
      if (!(p && p.title && p.text)) bad("setup.prompts", `missing title and text for ${step}`);
    }
    const def = content.setup.bases.find((b) => b.id === content.setup.base);
    if (!def) bad("setup", `default base ${content.setup.base} is not a base`);
    else if (def.hidden) bad("setup", `default base ${content.setup.base} is hidden`);
    for (const b of content.setup.bases) for (const k of ["region", ...U.BASE_SLOTS]) if (!(typeof b[k] === "string" && b[k].trim())) bad(`setup base ${b.id}`, `needs ${k}`);
    for (const e of [...content.setup.backgrounds, ...content.setup.homeSetups]) {
      for (const m of Object.keys(e.start || {})) U.METERS.includes(m) || bad(`setup ${e.id}`, `unknown meter ${m}`);
      for (const b of Object.keys(e.perks || {})) U.BURNERS.includes(b) || bad(`setup ${e.id}`, `unknown perk ${b}`);
    }
  }

  /** Every cast member has a portrait and every card prop has its file. Skipped without `hasArt`, e.g. in the browser. Cast who appear only at hidden bases need no portrait yet. */
  function checkArt({ content, cards, bad, hasArt }) {
    if (!hasArt) return;
    const hiddenIds = new Set(content.setup.bases.filter((b) => b.hidden).map((b) => b.id));
    const onlyHidden = (m) => Boolean(m.bases && m.bases.length && m.bases.every((b) => hiddenIds.has(b)));
    for (const m of content.cast) if (!onlyHidden(m) && !hasArt(V.art.face(m.id))) bad(`cast ${m.id}`, `no portrait ${V.art.face(m.id)}`);
    for (const { c } of cards) if (c.prop !== undefined && !hasArt(V.art.prop(c.prop))) bad(`card ${c.id}`, `no prop ${V.art.prop(c.prop)}`);
  }

  /** Every cast role a card uses is bound at every level the card can appear. */
  function checkCast({ content, cards, levelIds, baseIds, bad }) {
    const checkFrom = content.ladder.moves.filter((m) => m.check).map((m) => m.from);
    for (const { c } of cards) {
      if (c.prop !== undefined && !c.cast) bad(`card ${c.id}`, "a prop needs a cast role to sit on");
      if (!c.cast) continue;
      const levels = c.when && c.when.level ? c.when.level : c.beat === "check" ? checkFrom : levelIds;
      const where = baseIds.filter((b) => U.holds(U.atBase(content, b), U.only(c.when, ["base", "region"])));
      for (const b of where) for (const l of levels) if (!U.castFor(content, c.cast, l, b).length) bad(`card ${c.id}`, `no ${c.cast} in the cast at level ${l} for base ${b}`);
    }
    content.cast.forEach((m) => {
      (m.levels || []).forEach((l) => levelIds.includes(l) || bad(`cast ${m.id}`, `unknown level ${l}`));
      (m.bases || []).forEach((b) => baseIds.includes(b) || bad(`cast ${m.id}`, `unknown base ${b}`));
    });
  }

  /** Each beat deck keeps lintMinDrawable cards on every route at every level it can be flown, and with each set of life burners out. */
  function checkCoverage({ content, T, levelIds, baseIds, bad }) {
    const structural = (w) => U.only(w, ["level", "route", "base", "region", "out", "notOut"]);
    for (const base of baseIds) for (const deck of BEATS) for (const l of levelIds) for (const r of content.ladder.routes.filter((x) => U.holds({ level: l }, x.when))) for (const outs of [[], ...OUT_SETS]) {
      if (deck === "home" && outs.length === 2) continue;
      const fake = { ...U.atBase(content, base), level: l, roster: { route: r.id }, ...lifeOut(outs) };
      const count = content.decks[deck].filter((c) => {
        const w = c.when || {};
        return !(c.burner && fake.out[c.burner]) && !U.readsOut(fake, w) && U.holds(fake, structural(w)) && !(c.cast && !U.castFor(content, c.cast, l, base).length);
      }).length;
      if (count < T.lintMinDrawable) bad(`deck ${deck}`, `only ${count} drawable cards on ${r.id} at level ${l} at base ${base} with ${outs.join("+") || "nothing"} out (need ${T.lintMinDrawable})`);
    }
  }

  function checkEndings({ content, bad, checkCond }) {
    for (const e of content.endings) {
      checkCond(e.when, `ending ${e.id}.when`);
      if (!U.CAUSES.includes(e.cause)) bad(`ending ${e.id}`, `unknown cause ${e.cause}`);
      if (!Number.isFinite(e.priority)) bad(`ending ${e.id}`, "needs a numeric priority");
    }
    for (const cause of U.CAUSES) if (!content.endings.some((e) => e.cause === cause && !e.when)) bad("endings", `cause ${cause} needs a fallback ending without \`when\``);
  }

  function checkLines({ content, bad, checkCond }) {
    for (const b of BEATS) {
      const ls = (content.lines.beats[b] || []).map((l) => (typeof l === "string" ? { text: l } : l));
      // A line with no `when`, or one that names only the route, can always fill the beat on that route.
      const open = (l, r) => !l.when || (Object.keys(l.when).join() === "route" && l.when.route.includes(r));
      for (const r of content.ladder.routes) if (!ls.some((l) => open(l, r.id))) bad(`lines.${b}`, `needs a line for route ${r.id} with no other \`when\``);
      ls.forEach((l) => checkCond(l.when, `lines.${b}.when`));
    }
    for (const k of ["pass", "fail", "logPass", "logFail"]) if (!(content.lines.check && typeof content.lines.check[k] === "string")) bad("lines.check", `missing ${k}`);
    for (const m of content.ladder.moves.filter((x) => x.check)) {
      const f = (content.lines.failCard || {})[m.from];
      if (!(f && typeof f.title === "string" && f.title.trim() && typeof f.text === "string" && f.text.trim())) bad("lines.failCard", `needs a title and text for level ${m.from}`);
      else if (!content.ladder.moves.some((x) => (x.from === m.from || x.from === "*") && x.failOnly)) bad("lines.failCard", `level ${m.from} has no failOnly move to offer after a fail`);
    }
    const bid = content.lines.bid || {};
    if (!bid.refused || !asList(bid.refused).length) bad("lines.bid", "missing refused");
    for (const r of content.ladder.routes) if (!bid.granted || !asList(bid.granted[r.id]).length) bad("lines.bid", `missing granted line for route ${r.id}`);
    const labels = content.lines.beatLabels || {};
    for (const r of content.ladder.routes) for (const b of BEATS) if (!(labels[r.id] && typeof labels[r.id][b] === "string" && labels[r.id][b].trim())) bad("lines.beatLabels", `missing ${b} label for route ${r.id}`);
  }

  function checkSlots({ content, cards, roles, bad }) {
    const slotsIn = (text, where) => {
      for (const m of String(text || "").matchAll(/\{(\w+)(?:\.(\w+))?\}/g)) {
        const [, a, b] = m;
        if (b ? !(roles.includes(a) && ["name", "blurb"].includes(b)) : !Object.hasOwn(U.SLOTS, a)) bad(where, `unknown text slot ${m[0]}`);
      }
    };
    for (const { c } of cards) {
      slotsIn(c.title, `card ${c.id}.title`); slotsIn(c.text, `card ${c.id}.text`);
      c.options.forEach((o, i) => { slotsIn(o.label, `card ${c.id}.options[${i}].label`); slotsIn(o.out, `card ${c.id}.options[${i}].out`); if (o.risk) slotsIn(o.risk.out, `card ${c.id}.options[${i}].risk.out`); slotsIn(o.log, `card ${c.id}.options[${i}].log`); slotsIn(o.why, `card ${c.id}.options[${i}].why`); });
    }
    for (const m of content.ladder.moves) { slotsIn(m.label, `move ${m.id}.label`); slotsIn(m.out, `move ${m.id}.out`); slotsIn(m.log, `move ${m.id}.log`); }
    for (const l of content.ladder.levels) asList(l.crossroads).forEach((t) => slotsIn(t, `level ${l.id}.crossroads`));
    for (const b of BEATS) (content.lines.beats[b] || []).forEach((l) => slotsIn(typeof l === "string" ? l : l.text, `lines.${b}`));
    const bid = content.lines.bid || {};
    [...asList(bid.refused), ...Object.values(bid.granted || {}).flatMap(asList)].forEach((t) => slotsIn(t, "lines.bid"));
    Object.values(content.lines.check || {}).forEach((t) => slotsIn(t, "lines.check"));
    Object.values(content.lines.failCard || {}).forEach((f) => { slotsIn(f.title, "lines.failCard"); slotsIn(f.text, "lines.failCard"); });
    content.endings.forEach((e) => { slotsIn(e.name, `ending ${e.id}.name`); slotsIn(e.verdict, `ending ${e.id}`); });
    for (const l of content.ladder.levels) slotsIn(l.name, `level ${l.id}.name`);
    const named = [["setup background", content.setup.backgrounds], ["setup home", content.setup.homeSetups], ["route", content.ladder.routes], ["priority", content.ladder.priorities], ["cast", content.cast]];
    for (const [what, list] of named) for (const x of list) { slotsIn(x.name, `${what} ${x.id}.name`); slotsIn(x.blurb, `${what} ${x.id}.blurb`); }
  }

  const strings = (x) => (typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(strings) : []);

  /** Every text a card, cast entry, the ladder, lines, endings or setup carries, with the airlines it is gated to (`gate` undefined: all of them). A `person` target is a cast entry, whose own name and `short` are not scanned. */
  function textTargets({ content, cards }) {
    return [
      ...cards.map(({ c }) => ({ where: `card ${c.id}`, x: c, gate: c.when && c.when.base })),
      ...content.cast.map((m) => ({ where: `cast ${m.id}`, x: m, gate: m.bases, person: true })),
      ...["ladder", "lines", "endings"].map((k) => ({ where: k, x: content[k] })),
      { where: "setup", x: { ...content.setup, bases: [] } },
      ...content.setup.bases.map((b) => ({ where: `setup.bases ${b.id}`, x: b, gate: [b.id] })),
    ];
  }

  /** A base's name or sister name, in any case, belongs in text only where the text is gated to that base (`when.base` on a card, `bases` on a cast member, the base's own entry); everywhere else the text says {airline} or {sister}. */
  function checkBaseNames({ content, bad, ...ctx }) {
    for (const { where, x, gate } of textTargets({ content, ...ctx })) {
      const texts = strings(x).map((t) => t.toLowerCase());
      for (const b of content.setup.bases) if (!asList(gate).includes(b.id)) for (const n of [b.name, b.sister]) if (texts.some((t) => t.includes(n.toLowerCase()))) bad(where, `names ${n}; use {airline} or {sister}, or gate it to ${b.id}`);
    }
  }

  /** A shared cast member a base renames (`names`), by full name or by the word that names them (`short`, else the last word), belongs in text only as {role.name}, at the bases that rename them.
   *  A base whose new name keeps that word may write it. */
  function checkSharedNames({ content, bad, ...ctx }) {
    const word = (m) => m.short || m.name.split(" ").pop();
    const hasWord = (text, w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(text);
    for (const { where, x, gate, person } of textTargets({ content, ...ctx })) {
      const texts = strings(person ? { ...x, name: undefined, short: undefined } : x);
      for (const b of content.setup.bases) if (gate === undefined || asList(gate).includes(b.id)) for (const [id, local] of Object.entries(b.names || {})) {
        const m = content.cast.find((y) => y.id === id);
        if (!m) continue;
        const bare = !hasWord(local, word(m));
        if (texts.some((t) => t.includes(m.name) || (bare && hasWord(t, word(m))))) bad(where, `names ${m.name}, whom ${b.id} calls ${local}; use {${m.role}.name}`);
      }
    }
  }

  /** A TODO left in any text is a warning: the new-base.js stubs are full of them, and they must not ship. */
  function checkTodo({ content, warn, ...ctx }) {
    for (const { where, x } of textTargets({ content, ...ctx })) if (strings(x).some((t) => /\bTODO\b/.test(t))) warn(where, "TODO left in text");
  }

  /** `hasArt(path)`, when given, says whether an art file exists relative to pilot-life-v2/; without it the art is not checked. */
  function lintAll(content, { hasArt } = {}) {
    const problems = [], warnings = [];
    const bad = (where, msg) => problems.push(`${where}: ${msg}`);
    const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
    checkTuning({ T: content.tuning, bad });
    if (problems.length) return { problems, warnings };
    const cards = [...BEATS.flatMap((b) => content.decks[b].map((c) => ({ c, deck: b }))), ...content.decks.special.map((c) => ({ c, deck: c.beat }))];
    const ctx = {
      content, T: content.tuning, bad, warn, hasArt, cards, ladder: content.ladder, special: V.special(content),
      levelIds: content.ladder.levels.map((l) => l.id), baseIds: content.setup.bases.map((b) => b.id), roles: [...new Set(content.cast.map((c) => c.role))], cardIds: new Set(cards.map((x) => x.c.id)), specialIds: new Set(content.decks.special.map((c) => c.id)),
    };
    Object.assign(ctx, languageChecks(ctx));
    for (const pass of [checkIds, checkBanned, checkCards, checkLadder, checkSetup, checkCast, checkArt, checkCoverage, checkEndings, checkLines, checkSlots, checkBaseNames, checkSharedNames, checkTodo]) pass(ctx);
    return { problems, warnings };
  }
  const lintContent = (content, opts) => lintAll(content, opts).problems;
  const lintWarnings = (content, opts) => lintAll(content, opts).warnings;

  /** `airlines` is { id: { base, work, life } }, the parts content/index.js assembles (CONTENT.airlines). The files must not name their airline: assembly adds when.base and bases. */
  function lintAirlines(airlines) {
    const problems = [];
    const bad = (where, msg) => problems.push(`${where}: ${msg}`);
    const DECKS = { work: ["assignment", "air", "ground", "return"], life: ["home", "special"] }, SPECIAL = ["check", "callback", "out", "skeleton"];
    for (const [id, { base, work, life }] of Object.entries(airlines)) {
      const file = (kind) => `airlines/${id}-${kind}.js`;
      if (base.base.id !== id) bad(file("base"), `base id is ${base.base.id}, expected ${id}`);
      for (const m of base.cast) if (m.bases !== undefined) bad(file("base"), `cast ${m.id} must not set bases; assembly adds ["${id}"]`);
      for (const [kind, part] of [["work", work], ["life", life]]) {
        for (const k of Object.keys(part)) if (!DECKS[kind].includes(k)) bad(file(kind), `unknown deck ${k}; use ${DECKS[kind].join(", ")}`);
        for (const deck of DECKS[kind]) for (const c of part[deck] || []) {
          if (c.when && c.when.base !== undefined) bad(file(kind), `card ${c.id} must not set when.base; assembly adds ["${id}"]`);
          if (!(deck === "special" ? SPECIAL.includes(c.beat) : c.beat === deck)) bad(file(kind), `card ${c.id} has beat ${c.beat} but sits in ${deck}`);
        }
      }
    }
    return problems;
  }

  /** `html` must load the three files of every airline in `ids`, since the browser has no require. */
  function lintScripts(html, ids) {
    return ids.flatMap((id) => ["base", "work", "life"].filter((k) => !html.includes(`src="content/airlines/${id}-${k}.js`)).map((k) => `index.html: no script tag for airlines/${id}-${k}.js`));
  }

  const api = { lintContent, lintWarnings, lintAirlines, lintScripts };
  if (node) {
    const fs = require("fs"), path = require("path");
    api.hasArtOnDisk = (p) => fs.existsSync(path.join(__dirname, p));
    module.exports = api;
  }
  else (globalThis.PL2 = globalThis.PL2 || {}).lint = api;

  if (node && require.main === module) {
    const content = require("./content/index.js");
    const { problems, warnings } = lintAll(content, { hasArt: api.hasArtOnDisk });
    problems.push(...lintAirlines(content.airlines), ...lintScripts(require("fs").readFileSync(require("path").join(__dirname, "index.html"), "utf8"), Object.keys(content.airlines)));
    warnings.forEach((w) => console.log("warning: " + w));
    console.log(problems.length ? problems.join("\n") : "lint: ok");
    process.exitCode = problems.length ? 1 : 0;
  }
})();
