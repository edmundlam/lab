/* Pilot Life engine: pure, seeded, JSON-serialisable state. */
(function () {
  "use strict";
  const C = typeof module === "object" && module.exports ? require("./content.js") : globalThis.PILOT_CONTENT;
  const F = typeof module === "object" && module.exports ? require("./format.js") : globalThis.PilotFormat;
  const V = typeof module === "object" && module.exports ? require("./view.js") : globalThis.PilotView;
  const { BARS, RANGE_KEYS, clamp, sum, byId, posParts, posInfo, hasItem, hasTrait, flag, castBy, catSen, netWorth, rule, modSum, holds, nice, lockedText, tracer, addBar, fillTpl, familyOf, fillNames, fillNamesDeep, logOnce, queueFollow, applyFx, failedCond, cyrb53, hashPick } = F;

  // ---------------------------------------------------------------- utils
  const STEP = 0x6d2b79f5;
  function mix(a) {
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const rnd = (s) => { s.rng = (s.rng + STEP) >>> 0; return mix(s.rng); };
  // A standalone stream with the engine's generator, for bots and tests that must not touch game state.
  function makeRng(seed) {
    let a = cyrb53(String(seed)) >>> 0;
    return () => { a = (a + STEP) >>> 0; return mix(a); };
  }
  const rint = (s, lo, hi) => lo + Math.floor(rnd(s) * (hi - lo + 1));
  const pick = (s, arr) => arr[Math.floor(rnd(s) * arr.length)];
  // Commentary: one flavour line per resolved choice. Every key an action can say must exist in C.commentary and vice versa (test.js).
  const HOOKS = ["bid.won", "bid.longshot", "bid.fallback", "bid.reserve", "bid.reserveChosen", "roster.good", "roster.end", "roster.bad", "off.none", "off.crashed", "pay.debt", "cross.stay", "cross.move", "cross.quit", "flash.coast", "flash.grind", "flash.home"]
    .concat(C.picks.map((p) => "off." + p.id), C.items.map((i) => "shop." + i.id), C.reports.styles.map((r) => "report." + r.id), C.skipSettings.map((x) => "skip." + x.id));
  const COMMENTARY = Object.fromEntries(Object.entries(C.commentary).map(([k, ls]) => [k, ls.map((l, i) => ({ i, text: l.text || l, when: l.when || {} }))]));
  // Picks from the lines whose condition holds now, skipping lines already said until all of them have been. Hashed from the seed, not the game rng, so it never shifts a roll.
  function say(s, key) {
    if (!HOOKS.includes(key) || !COMMENTARY[key]) throw new Error("no commentary pool: " + key);
    const lines = COMMENTARY[key].filter((l) => holds(s, l.when, {}));
    let used = (s.said[key] || []).slice();
    let fresh = lines.filter((l) => !used.includes(l.i));
    if (!fresh.length) { used = used.filter((i) => !lines.some((l) => l.i === i)); fresh = lines; }
    if (!fresh.length) return;
    const l = hashPick(s.seed + ":say:" + key + ":" + s.turn + ":" + used.length, fresh);
    s.said[key] = used.concat(l.i);
    s.story.push(fillTpl(s, l.text, {}));
  }
  function pickWeighted(s, items, weightOf) {
    const total = items.reduce((a, it) => a + weightOf(it), 0);
    let r = rnd(s) * total;
    for (const it of items) { r -= weightOf(it); if (r < 0) return it; }
    return items[items.length - 1];
  }
  function shuffle(s, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const money = (n) => (n < 0 ? "-" : "") + "€" + Math.abs(Math.round(n)).toLocaleString("en-US");

  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const ROSTERS = [0, 3, 5, 5, 5, 5];
  const WARN_AT = { health: 25, morale: 25, home: 30, file: 25 };
  const WARN_CASH = -6000;
  const BANKRUPT_LINE = -15000;
  // Crossroads graph: from -> [{to, req(non-boss), effect}]
  const CROSS = [
    { from: ["X-SH-FO"], to: "M-SH-FO", cond: { flagsAll: ["atpl"], file: [40, 100] }, text: "Move to {main}: SENIORITY starts again at the bottom of a longer list, and your pay SCALE restarts", reset: true },
    { from: ["X-SH-FO"], to: "X-SH-CPT", cond: { hours: [3000, 1e9], coSen: [45, 100] }, text: "Left seat at {low}" },
    { from: ["X-SH-CPT"], to: "M-SH-FO", cond: { flagsAll: ["atpl"], file: [40, 100] }, text: "Give up the left seat for the airline: MORALE -15", reset: true, morale: -15 },
    { from: ["M-SH-FO"], to: "M-LH-FO", cond: { coSen: [25, 100] }, text: "Widebody conversion", conv: true },
    { from: ["M-SH-FO", "M-LH-FO"], to: "M-SH-CPT", cond: { hours: [4500, 1e9], coSen: [55, 100] }, text: "Command, back on short haul", convFromLH: true },
    { from: ["M-SH-CPT"], to: "M-LH-CPT", cond: { coSen: [75, 100] }, text: "Widebody command conversion", conv: true },
  ];
  const TOWARD = {
    four_stripes: { "X-SH-FO": "M-SH-FO", "X-SH-CPT": "M-SH-FO", "M-SH-FO": "M-SH-CPT", "M-LH-FO": "M-SH-CPT", "M-SH-CPT": "M-LH-CPT" },
    left_seat: { "X-SH-FO": "X-SH-CPT", "M-SH-FO": "M-SH-CPT", "M-LH-FO": "M-SH-CPT" },
  };

  // ---------------------------------------------------------------- position helpers
  const seniorityN = (s) => 1 + Math.round(posInfo(s.position).size * (1 - catSen(s) / 100));
  const rattle = (s) => (s.skel <= 0 ? 0 : s.skel <= 5 ? 1 : 2);
  const monthsElapsed = (s) => Math.round((s.age - s.startAge) * 12);
  // Calendar year of the career, rolling in January: the first year runs from the start month to DEC.
  const careerYear = (s) => { const m = monthsElapsed(s); return 1 + Math.floor((((s.month - m) % 12 + 12) % 12 + m) / 12); };
  function weekdayShown(s) {
    if (s.fatigue > 70) return hashPick(s.seed + s.turn, DAYS) + "?";
    return DAYS[(cyrb53(s.seed + "wd") + Math.floor(monthsElapsed(s) * 30.44)) % 7];
  }
  const castById = (s, id) => s.cast.find((m) => m.id === id) || null;
  const crewingAtt = (s) => (castBy(s, "crewing")[0] || { att: 0 }).att;
  const examinerAtt = (s) => (castBy(s, "examiner")[0] || { att: 0 }).att;

  // ---------------------------------------------------------------- content access
  function normLine(l, month) {
    const inSeason = l.season && l.season.months.includes(month);
    return {
      id: l.id, name: l.name, tags: l.tags, payMult: l.payMult, slots: l.slots, morale: l.morale, pop: l.pop, hours: l.hrs,
      fat: l.fat + (inSeason ? l.season.fat : 0), months: l.months || null,
    };
  }
  const fleetTable = (fleet, month) => C.lines.filter((l) => l.fleet === fleet).map((l) => normLine(l, month));
  // A line's condition for this roster, hashed from seed, roster and line so the game rng never moves.
  function condOf(s, line) {
    if (line.id === "reserve" || line.id === s.plain) return null;
    const h = cyrb53(s.seed + ":cond:" + s.turn + ":" + line.id);
    if ((h % 1000) / 1000 >= C.pacing.conditionP) return null;
    const pool = C.conditions.filter((c) => (!c.tags || c.tags.some((t) => line.tags.includes(t))) && (!c.months || c.months.includes(s.month)) && (!c.seat || c.seat === posParts(s.position).seat));
    return pool.length ? pool[Math.floor(h / 1000) % pool.length] : null;
  }
  // The one place a condition changes a line: bids, awards and the view all read lines through here.
  function withCond(s, line) {
    const c = condOf(s, line);
    if (!c) return line;
    const f = c.fx;
    return { ...line, cond: c, fat: Math.max(0, line.fat + (f.fat || 0)), payMult: Math.round((line.payMult + (f.payMult || 0)) * 100) / 100, morale: line.morale + (f.morale || 0), pop: clamp(line.pop + (f.pop || 0), 0, 100), slots: clamp(line.slots + (f.slots || 0), 0, 4) };
  }
  const fleetLines = (s) => fleetTable(posParts(s.position).fleet, s.month).map((l) => withCond(s, l));
  const reserveLine = (s) => {
    const r = normLine({ fat: 0, slots: 0, hrs: 0, ...C.reserve }, s.month);
    r.tags = ["reserve", posParts(s.position).fleet.toLowerCase()];
    return r;
  };
  const eventById = (id) => C.events.find((e) => e.id === id);

  // ---------------------------------------------------------------- newGame / setup
  function blankState(seed, absurdity) {
    const abs = absurdity == null || absurdity === "" || !Number.isFinite(Number(absurdity)) ? C.absurdity.default : clamp(Math.round(Number(absurdity)), 1, C.absurdity.levels.length);
    return {
      v: 1, seed: String(seed), absurdity: abs, phase: "SETUP", rng: cyrb53(seed + ":" + abs) >>> 0,
      stage: 1, turnInStage: 1, turn: 1, month: 2, age: 25, startAge: 25,
      position: "X-SH-FO", yearsOnScale: 0, cash: 0, debt: 0,
      fatigue: 20, health: 80, home: 60, morale: 65, file: 50,
      prof: 50, goodwill: 1, karma: 0, said: {}, story: [], coSen: 5, hours: 0, yearHours: 0, hist: [],
      partner: "single", kids: 0, skel: 0, published: 0, reportsFiled: 0, prep: 0,
      simDue: 6, medDue: 12, simFails: 0, cast: [], ambition: null, ambChanged: false,
      items: [], wear: {}, plain: null, stock: [], traits: [], flags: {}, mods: [], eventLog: {}, pending: [], queue: [], event: null,
      sheet: [], offers: [], award: null, rk: 0, rkKind: "e", logbook: [], log: [], setting: null, ending: null, score: null,
      background: null, unlocked: [], offer: null, skipYears: 0, slip: null, lastEvent: null, jokesUsed: [],
    };
  }
  function drawCast(s) {
    const out = [];
    for (const [slot, n] of Object.entries(C.cast.perSeed)) {
      for (const m of shuffle(s, C.cast.pool[slot]).slice(0, n)) out.push({ id: slot + ":" + m.name, slot, name: m.name, type: m.type, att: 0 });
    }
    s.cast = out;
  }
  function newGame(seed, opts) {
    opts = opts || {};
    const s = blankState(seed, opts.absurdity);
    s.family = familyOf(opts.family).id; s.famPicked = !!opts.family;
    s.unlocked = (opts.unlocked || []).slice();
    s.partner = rnd(s) < 0.6 ? "partnered" : "single";
    drawCast(s);
    if (opts.background) {
      applyBackground(s, opts.background);
      if (opts.traits) {
        offerTraits(s);
        const quirkIds = C.traits.filter((x) => x.kind === "quirk").map((q) => q.id);
        s.traits = opts.traits.slice();
        if (!s.traits.some((t) => quirkIds.includes(t))) s.traits.push(s.offer.quirk);
        s.offer = null;
        finishSetup(s);
      } else offerTraits(s);
    }
    return s;
  }
  function applyBackground(s, id) {
    const bg = byId(C.backgrounds, id);
    const st = bg.start || {};
    s.background = id;
    for (const k of Object.keys(st)) {
      if (k === "flags") Object.assign(s.flags, st.flags);
      else if (k === "position") s.position = st.position;
      else s[k] = st[k];
    }
    s.startAge = s.age;
    if (st.stage > 1) { s.stage = st.stage; s.turn = 1 + sum(ROSTERS.slice(1, st.stage)); }
    if (st.stage > 1) { s.simDue = s.turn + 6; s.medDue = s.turn + 12; }
  }
  function offerTraits(s) {
    const perks = shuffle(s, C.traits.filter((x) => x.kind === "perk")).slice(0, 3).map((p) => p.id);
    const quirk = pick(s, C.traits.filter((x) => x.kind === "quirk")).id;
    s.offer = { perks, quirk };
  }
  function chooseTrait(s, id) {
    s.traits = [id, s.offer.quirk];
    s.offer = null;
  }
  function finishSetup(s) {
    for (const t of s.traits) Object.assign(s.flags, (byId(C.traits, t).start || {}).flags);
    stageGoodwill(s);
    if (s.stage > 1) s.phase = "AMBITION";
    else enterBid(s);
  }
  const stageGoodwill = (s) => { s.goodwill = clamp(s.goodwill + modSum(s, "goodwillPerStage"), 0, 6); };

  // ---------------------------------------------------------------- BID
  const JUNIOR_EDGE = 15;
  const FAVOUR_BOOST = 0.2;
  const ftlLeft = (s) => Math.min(1000 - sum(s.hist.slice(-11)), 900 - s.yearHours);
  const isBlocked = (s, line) => line.hours > ftlLeft(s);
  const isDecember = (s) => s.month === 11;
  function effPop(s, line) {
    return line.pop + modSum(s, "popAdj") + (isDecember(s) && line.pop >= 50 ? 20 : 0);
  }
  function drawSheet(s) {
    const fleet = posParts(s.position).fleet;
    s.plain = null;
    const pool = fleetLines(s).filter((l) => (!l.months || l.months.includes(s.month)) && !(l.tags.includes("position") && s.ferryStage === s.stage));
    const sheet = shuffle(s, pool).slice(0, 4);
    const easy = (l) => bidP(s, l, 0, 0) >= 0.5;
    if (!sheet.some(easy)) {
      // The guaranteed easy line is offered plain: a condition must not be able to take the guarantee away.
      const ids = pool.map((l) => l.id);
      const best = fleetTable(fleet, s.month).filter((l) => ids.includes(l.id)).sort((a, b) => a.pop - b.pop)[0];
      if (best && easy(best)) {
        if (!sheet.some((l) => l.id === best.id)) sheet[3] = best;
        s.plain = best.id;
      }
    }
    return sheet.map((l) => l.id).concat("reserve");
  }
  function enterBid(s) {
    s.phase = "BID";
    s.sheet = drawSheet(s);
    s.award = null;
    s.rk = 0;
    s.rkKind = "e";
  }
  const sheetLine = (s, id) => (id === "reserve" ? reserveLine(s) : fleetLines(s).find((l) => l.id === id));
  // Reserve never needs a roll: nobody else bids for it. Favour goes on after the 5% floor, so each step really adds its +20%.
  function bidP(s, line, k, favour) {
    if (line.id === "reserve") return 1;
    const p = 0.5 + (catSen(s) + JUNIOR_EDGE - effPop(s, line)) / 40 - 0.2 * k + 0.1 * s.karma + 0.05 * crewingAtt(s) + rule(s, "bidP", 0);
    return clamp(clamp(p, 0.05, 0.98) + (k === 0 ? FAVOUR_BOOST * favour : 0), 0.05, 0.98);
  }
  const LONG_SHOT = 0.5;
  const badge = (p) => (p >= 0.8 ? "LIKELY" : p >= LONG_SHOT ? "EVEN" : p >= 0.2 ? "LONG SHOT" : "DREAM ON");
  function rollReserve(s, line) {
    const reserveP = rule(s, "reserveP", null);
    const outs = C.reserve.outcomes.map((o, i) => (reserveP ? Object.assign({}, o, { p: reserveP[i] }) : o));
    let r = rnd(s);
    let o = outs[outs.length - 1];
    for (const c of outs) { if (r < c.p) { o = c; break; } r -= c.p; }
    const cap = Math.max(0, ftlLeft(s));
    return { fat: o.fat, slots: o.slots, hours: Math.min(o.hrs, cap), reserveText: hashPick(s.seed + ":res:" + s.turn, o.text), reserveKind: o.id };
  }
  function makeAward(s, line) {
    const isRes = line.id === "reserve";
    const base = { id: line.id, name: line.name, fat: line.fat, slots: line.slots, hours: line.hours, payMult: line.payMult, morale: line.morale, tags: line.tags.slice(), xmas: !isRes && isDecember(s) && line.pop < 50 };
    if (isRes) Object.assign(base, rollReserve(s, line));
    return base;
  }
  function doBid(s, a) {
    if (a.favour) s.goodwill -= a.favour;
    s.monthStart = { morale: s.morale, home: s.home, health: s.health };
    let won = -1, wonP = 1;
    const rolls = [];
    for (let k = 0; k < a.prefs.length && won < 0; k++) {
      const line = sheetLine(s, a.prefs[k]);
      const p = bidP(s, line, k, a.favour), r = rnd(s);
      rolls.push(line.id === "reserve" ? "Reserve: always available." : `${line.name.split(" (")[0]}: needed <= ${Math.round(p * 100)}, rolled ${Math.round(r * 100)}.`);
      if (r < p) { won = k; wonP = p; }
    }
    s.log.push(...rolls);
    const k0karma = s.karma;
    if (won < 0) {
      s.award = makeAward(s, reserveLine(s));
      s.karma = Math.min(C.pacing.fairnessMax, k0karma + 1);
      s.log.push(s.karma > k0karma ? C.strings.awardReserve : C.strings.awardReserveFull);
    } else {
      const line = sheetLine(s, a.prefs[won]);
      s.award = makeAward(s, line);
      if (line.tags.includes("position")) s.ferryStage = s.stage;
      if (won === 0) s.karma = 0;
      s.log.push("AWARDED: " + line.name.toUpperCase() + (won ? " (CHOICE " + (won + 1) + ")." : "."));
      if (line.cond) s.log.push(fillTpl(s, line.cond.label, {}) + ": " + fillTpl(s, line.cond.text, {}));
      if (line.id === "reserve") s.log.push(s.award.reserveText);
    }
    logOnce(s, "award", "First award: " + s.award.name + ".");
    if (catSen(s) < 20) s.log.push("You are No. " + seniorityN(s).toLocaleString("en-US") + " of " + posInfo(s.position).size.toLocaleString("en-US") + ".");
    say(s, won < 0 ? "bid.reserve" : s.award.id === "reserve" && won === 0 ? "bid.reserveChosen" : won > 0 ? "bid.fallback" : wonP < LONG_SHOT ? "bid.longshot" : "bid.won");
    s.phase = "MONTH";
    buildQueue(s);
    advance(s);
  }

  // ---------------------------------------------------------------- queue and event draw
  function scheduledIds(s) {
    const ids = [];
    const last = s.turnInStage === ROSTERS[s.stage];
    if (last && s.stage < 5) { ids.push("boss"); if (s.turn >= s.simDue) s.simDue += 6; }
    else if (s.turn >= s.simDue) { ids.push("sim_check"); s.simDue += 6; }
    const medStage5 = s.stage === 5 && s.turnInStage === 1;
    if (s.turn >= s.medDue) { ids.push("medical"); s.medDue += 12; }
    else if (medStage5) ids.push("medical");
    if (s.stage === 5 && s.turnInStage === 5) ids.push("last_line_check");
    if (rule(s, "stageLineCheck", false) && s.turnInStage === 2) ids.push("line_check");
    return ids;
  }
  function buildQueue(s) {
    const q = [];
    for (const id of scheduledIds(s)) {
      if (id === "medical" && flag(s, "med_concealed") && rnd(s) < 0.3) { s.flags.nondisclosure = 1; s.ending = failState(s); }
      if (!q.includes(id)) q.push(id);
    }
    const due = s.pending.filter((p) => p.due <= s.turn);
    s.pending = s.pending.filter((p) => p.due > s.turn);
    for (const p of due) if (!q.includes(p.id) && holds(s, eventById(p.id).when, {})) q.push(p.id);
    const reserve = s.award.id === "reserve";
    const busy = !reserve && q.length > 0 && rnd(s) < 0.6;
    const drawn = busy ? null : (reserve && rnd(s) < 0.7 && drawEvent(s, s.award.tags, "reserve")) || drawEvent(s, s.award.tags);
    if (drawn) q.push(drawn);
    s.queue = q;
  }
  function eventWeight(s, e) {
    const w = e.weight !== undefined ? e.weight : 3;
    const sink = e.sink && s.cash > C.pacing.idleCash ? C.pacing.sinkBoost : 1;
    return w * sink * byId(C.absurdity.levels, s.absurdity).tier[e.tier] * (e.tags.length === 1 && e.tags[0] === "any" ? 1 : 1.5);
  }
  function eligible(s, e, tags) {
    if (e.scheduled || e.tags.includes("follow") || e.tags.includes("skip") !== (tags === "skip")) return false;
    if (!holds(s, e.when, {})) return false;
    if (s.award && s.award.tags.includes("position") && !e.tags.includes("position") && !e.tags.includes("layover")) return false; // passenger on a deadhead: no crew decisions
    if (tags !== "skip" && !e.tags.includes("any") && !e.tags.some((t) => tags.includes(t))) return false;
    const seen = s.eventLog[e.cooldownKey || e.id];
    if (seen !== undefined && (e.once || s.turn - seen < (e.cooldown !== undefined ? e.cooldown : 8))) return false;
    if (e.cast && !castBy(s, e.cast.slot, e.cast.type).length) return false;
    return true;
  }
  function drawEvent(s, tags, onlyTag) {
    const pool = C.events.filter((e) => eligible(s, e, tags) && (!onlyTag || e.tags.includes(onlyTag)));
    return pool.length ? pickWeighted(s, pool, (e) => eventWeight(s, e)).id : null;
  }
  function serveEvent(s, id) {
    const e = eventById(id);
    let who = null;
    if (e.cast) who = pick(s, castBy(s, e.cast.slot, e.cast.type)).id;
    s.eventLog[e.cooldownKey || id] = s.turn;
    s.evCount = s.evCount || {};
    s.evCount[id] = (s.evCount[id] || 0) + 1;
    s.lastEvent = e.title;
    s.event = { id, who, resolved: false, outcome: null, rk: 0, kind: "e", own: false };
  }
  // Moves the game on from a finished (or absent) event: serve the next one, or hand over to payday / crossroads.
  function advance(s) {
    s.event = null;
    if (s.ending) { s.phase = "END"; return finish(s); }
    if (s.queue.length) { serveEvent(s, s.queue.shift()); return; }
    if (s.phase === "SKIP") { s.phase = "CROSSROADS"; return; }
    payday(s);
  }
  const evCtx = (s) => ({ member: s.event && s.event.who ? castById(s, s.event.who) : null });

  // ---------------------------------------------------------------- choices
  function bossChoices(s) {
    const tpl = JSON.stringify(eventById("boss").choices[0]);
    return CROSS.filter((r) => r.from.includes(s.position)).map((r) => Object.assign(JSON.parse(tpl.split("{toName}").join(posInfo(r.to).name).split("{to}").join(r.to)), { to: r.to }));
  }
  // Choices as displayed: shuffled deterministically per seed and showing, so position carries no signal. `k` is the content index.
  function effectiveChoices(s, e) {
    if (e.id === "boss") return bossChoices(s).concat(e.choices.slice(1)).map((c, k) => Object.assign({ k }, c));
    const r = makeRng(s.seed + ":" + e.id + ":" + ((s.evCount || {})[e.id] || 0));
    const order = e.choices.map((_, k) => k);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    return order.map((k) => Object.assign({ k }, e.choices[k]));
  }
  function rollP(s, roll, ctx) {
    if (roll.p !== undefined) return roll.p;
    let v;
    const st = roll.stat;
    if (st === "goodwill") v = s.goodwill * 15;
    else if (st === "att") v = ((ctx.member ? ctx.member.att : 0) + 2) * 25;
    else if (st === "boss") v = s.prof + 8 * s.prep + 5 * examinerAtt(s) + 10 * flag(s, "boss_retry") + rule(s, "bossP", 0);
    else if (st === "check") v = s.prof + C.pacing.prepCheck * Math.min(s.prep, C.pacing.prepCap);
    else if (st === "coSen") v = s.coSen;
    else v = s[st];
    if ((st === "prof" || st === "check") && ctx.member && ctx.member.slot === "examiner") v += 5 * ctx.member.att;
    return clamp(0.5 + (v + (roll.mod || 0) - 55) / 50, 0.1, 0.9);
  }
  function choiceLock(s, c, ctx) {
    const key = failedCond(s, c.req, ctx);
    return key ? lockedText(key, c.req) : null;
  }
  // What a choice or report changed by itself, before the roster closes: the visible stats plus the hidden ones (skill, crew regard).
  // `who` names the crew member whose regard moved. Read-only on the state, so it cannot disturb the RNG or replays.
  const CHOICE_KEYS = [...BARS, "cash", "debt", "goodwill", "prof", "prep", "skel", "published", "karma"];
  const snapChoice = (s, ctx) => Object.assign(Object.fromEntries(CHOICE_KEYS.map((k) => [k, s[k]])), { att: ctx && ctx.member ? ctx.member.att : 0 });
  const choiceDeltaOf = (s, before, ctx) => {
    const now = snapChoice(s, ctx), d = {};
    for (const k of Object.keys(now)) if (now[k] !== before[k]) d[k] = now[k] - before[k];
    return { d, who: ctx && ctx.member ? ctx.member.name : null };
  };
  function resolveChoice(s, i) {
    const e = eventById(s.event.id);
    const c = effectiveChoices(s, e)[i];
    const ctx = evCtx(s);
    const parts = [c], before = snapChoice(s, ctx);
    applyFx(s, c.fx, ctx);
    const lines = [];
    if (c.log) lines.push(c.log);
    if (!c.roll && c.out) lines.push(c.out);
    if (c.roll) {
      const ok = rnd(s) < rollP(s, c.roll, ctx);
      const out = ok ? c.ok : c.fail;
      const rolledText = ok ? c.outOk : (c.outFailStudied && s.prep >= 2 ? c.outFailStudied : c.outFail);
      if (rolledText) lines.push(rolledText);
      if (out) { applyFx(s, out.fx, ctx); if (out.log) lines.push(out.log); parts.push(out); }
      if (e.verdict) s.event.verdict = ok ? e.verdict.ok : e.verdict.fail;
    }
    const ev = s.event;
    for (const p of parts) {
      if (p.rk) { ev.rk = Math.max(ev.rk, p.rk); }
      if (p.rk && p.kind === "m") ev.kind = "m";
      if (p.own) ev.own = true;
    }
    if (ev.rk > s.rk) s.rk = ev.rk;
    if (ev.kind === "m") s.rkKind = "m";
    s.choiceDelta = choiceDeltaOf(s, before, ctx);
    ev.resolved = true;
    ev.outcome = fillTpl(s, lines.join(" ") || "NOTED.", ctx);
    s.log.push(ev.outcome);
    if (ev.verdict) s.log.push(ev.verdict);
    if (ev.rk === 0 || s.ending) advance(s);
  }
  function fileReport(s, style) {
    const ev = s.event, rk = ev.rk, f = C.reports.fx[style];
    s.reportsFiled += 1;
    const before = snapChoice(s, null);
    if (style === "t") {
      addBar(s, "fatigue", f.fatigue + modSum(s, "thoroughFat"));
      addBar(s, "file", f.filePerRk * rk + (ev.own ? f.ownFile : 0) + modSum(s, "thoroughFile"));
    } else if (style === "b") {
      if (rnd(s) < f.elaborateP) s.pending.push({ id: "please_elaborate", due: s.turn + 1 });
    } else if (style === "c") {
      addBar(s, "morale", f.morale);
      const p = clamp(0.5 + (s[f.rollStat] + modSum(s, "creativeProf") - 55) / 50, 0.1, 0.9);
      if (rnd(s) < p) { applyFx(s, f.okFx); s.log.push(f.okLog); }
      else { applyFx(s, f.failFx); s.log.push(f.failLog); }
    } else {
      addBar(s, "fatigue", f.fatigue);
      s.skel += rk * (ev.kind === "m" ? f.skelM : f.skelE);
    }
    s.choiceDelta = choiceDeltaOf(s, before, null);
    say(s, "report." + style);
    advance(s);
  }

  // ---------------------------------------------------------------- payday
  const payBase = (s) => posInfo(s.position).base * (1 + 0.03 * Math.min(s.yearsOnScale, 15));
  const billsOf = (s) => 1300 + 350 * s.stage + 250 * s.kids + modSum(s, "bills") + sum(s.items.map((i) => byId(C.items, i).monthly || 0));
  const interestRate = (s) => rule(s, "interest", 0.005);
  function payMoney(s, lines) {
    s.debt += Math.round(s.debt * interestRate(s));
    const service = Math.min(s.debt, 900);
    const pay = Math.round(payBase(s) * (s.award.payMult + modSum(s, "payMult")));
    const bills = billsOf(s);
    const extra = modSum(s, "cashPerRoster");
    const net = pay - bills - service + extra;
    s.cash += net;
    s.debt -= service;
    lines.push({ label: "BASIC PAY", amount: pay }, { label: "BILLS", amount: -bills }, { label: "DEBT SERVICE", amount: -service });
    if (extra) lines.push({ label: "ADJUSTMENTS", amount: extra });
    return net;
  }
  // Home decay ramps in over the first rosters of a career and of each later stage.
  function homeDecayEase(s) {
    const p = C.pacing;
    const early = s.turn <= p.easeRosters ? p.easeHomeDecay + ((1 - p.easeHomeDecay) * (s.turn - 1)) / p.easeRosters : 1;
    const entry = s.stage > 1 && s.turnInStage <= p.stageEntryRosters ? p.stageEntryHomeDecay : 1;
    return Math.min(early, entry);
  }
  function payBars(s) {
    const a = s.award, lh = posParts(s.position).fleet === "LH";
    addBar(s, "fatigue", a.fat - 10 + modSum(s, "fatPerRoster") + (lh ? modSum(s, "lhFatPerRoster") : 0));
    if (s.fatigue > 70) addBar(s, "health", -Math.floor((s.fatigue - 70) / 4) * (1 + modSum(s, "healthLoss")));
    if (s.fatigue < 30) addBar(s, "health", 1);
    const p = C.pacing;
    if (s.fatigue > p.healthFatigueFrom && s.fatigue <= 70) addBar(s, "health", -1);
    if (s.age > p.oldAge) addBar(s, "health", -1);
    if (lh && a.tags.some((t) => ["night", "ulr", "asia"].includes(t))) addBar(s, "health", -p.longHaulNightHealth);
    if (s.fatigue >= 95) { addBar(s, "file", -4); addBar(s, "morale", -3); s.log.push("FATIGUE 95+: A COLLEAGUE FILED A CONCERN ABOUT YOU. FILE -4."); }
    if (lh) addBar(s, "health", -1);
    if (s.age > 50) addBar(s, "health", -1);
    if (hasItem(s, "espresso") && s.turn % 3 === 0) addBar(s, "health", -1);
    addBar(s, "home", -(((4 - a.slots) * 3 + s.stage + 2 * s.kids) * (1 + modSum(s, "homeDecay")) * homeDecayEase(s)) + modSum(s, "homePerRoster"));
    let mo = a.morale - 1 + modSum(s, "moralePerRoster");
    const call = { mixed: [1, 2], busy: [4, 4] }[a.reserveKind];
    if (call) { addBar(s, "home", -call[0]); mo -= call[1]; }
    if (catSen(s) < 20) mo -= 2;
    if (mo < 0) mo *= rule(s, "moraleLossMult", 1);
    addBar(s, "morale", mo);
  }
  function payChristmas(s, lines) {
    if (s.award.xmas && !flag(s, "xmas_swap")) { addBar(s, "home", -15); lines.push({ label: "CHRISTMAS ROSTER (UNPOPULAR)", amount: 0 }); }
    delete s.flags.xmas_swap;
    if (hasTrait(s, "gourmand") && s.award.tags.includes("layover")) { s.cash -= 200; addBar(s, "morale", 3); lines.push({ label: "LAYOVER DINNERS", amount: -200 }); }
  }
  function autoFile(s) {
    const n = Math.round(s.award.hours / 2);
    const level = (j) => (j.abs !== undefined ? j.abs : j.absMin || 1);
    let pool = C.jokes.map((j, i) => i).filter((i) => level(C.jokes[i]) <= s.absurdity && !s.jokesUsed.includes(i));
    if (!pool.length) { s.jokesUsed = []; pool = C.jokes.map((j, i) => i).filter((i) => level(C.jokes[i]) <= s.absurdity); }
    const idx = pick(s, pool);
    s.jokesUsed.push(idx);
    // The count always rises; the report line is shown on one roster in three so it does not become a refrain.
    if (cyrb53(s.seed + ":file:" + s.turn) % 3 === 0) s.log.push(C.reports.autoFileFormat.replace("{n}", (4200 + s.reportsFiled).toLocaleString("en-US")).replace("{joke}", C.jokes[idx].text));
    s.reportsFiled += n;
  }
  function payCounters(s) {
    s.coSen = Math.min(100, s.coSen + (s.award.id === "reserve" ? 0.5 : 1));
    s.yearsOnScale = Math.min(15, s.yearsOnScale + 1 / 12);
    s.hours += s.award.hours;
    s.yearHours += s.award.hours;
    s.hist.push(s.award.hours);
    if (s.hist.length > 12) s.hist.shift();
    if (s.prof < 80) s.prof += 1;
    s.age += 1 / 12;
    s.month = (s.month + 1) % 12;
    if (s.month === 0) s.yearHours = 0;
    if (!flag(s, "atpl") && s.hours >= 1500) { s.flags.atpl = 1; s.log.push(C.strings.atplThaw); }
    autoFile(s);
    s.mods = s.mods.filter((m) => s.turn + 1 < m.until);
  }
  // A wearing item loses a roster at each payday and leaves the kit, with its mods, when none are left.
  function wearItems(s) {
    for (const id of Object.keys(s.wear)) {
      if (--s.wear[id] > 0) continue;
      delete s.wear[id];
      s.items = s.items.filter((i) => i !== id);
      s.log.push(byId(C.items, id).wornOut);
    }
  }
  function payQueueNext(s) {
    if (rnd(s) < Math.min(0.5, 0.04 * s.skel)) s.pending.push({ id: "skeleton_surfaces", due: s.turn + 1 });
    if (s.morale <= 25) s.pending.push({ id: "low_month", due: s.turn + 1 });
  }
  // One warning shot before HOME ends the run (Ghost) or the marriage (The Settlement): HOME holds at 1 and an event offers a way back.
  function lastChance(s) {
    if (s.home > C.pacing.lastChanceHome || flag(s, "last_chance")) return;
    s.flags.last_chance = 1;
    s.home = Math.max(s.home, 1);
    s.pending.push({ id: "last_chance", due: s.turn + 1 });
  }
  function checkDivorce(s) {
    if (s.home > 0 || s.partner !== "partnered") return;
    delete s.flags.last_chance;
    if (s.cash > 0) s.cash = Math.round(s.cash / 2);
    s.partner = "divorced";
    s.flags.divorced = 1;
    s.home = 35;
    addBar(s, "morale", -15);
    s.log.push(C.strings.divorce);
    logOnce(s, "settlement", C.strings.settlementLog);
  }
  const isFail = (id) => byId(C.endings, id).kind === "fail";
  function failState(s) {
    if (s.guard && s.guard.cash && s.cash < BANKRUPT_LINE) s.cash = BANKRUPT_LINE;
    const hit = C.endings.find((e) => e.kind === "fail" && holds(s, e.when));
    return hit ? hit.id : null;
  }
  // Days-off menu: the core picks are always offered, plus `offerExtras` drawn from the rest by weight, boosted where `need` holds.
  function drawOffers(s) {
    const out = C.picks.filter((p) => p.core);
    const rest = C.picks.filter((p) => !p.core && holds(s, p.when, {}));
    for (let n = 0; n < C.pacing.offerExtras && rest.length; n++) {
      const x = pickWeighted(s, rest, (p) => (p.need && holds(s, p.need, {}) ? C.pacing.offerBoost : 1));
      out.push(x);
      rest.splice(rest.indexOf(x), 1);
    }
    return out.map((p) => p.id);
  }
  // The crew shop's stock for this payslip: items you do not own, ranked by a hash of seed and roster so the game rng and replays are untouched.
  function drawStock(s) {
    const rank = (id) => cyrb53(s.seed + ":stock:" + s.turn + ":" + id);
    return C.items.filter((i) => !hasItem(s, i.id)).map((i) => i.id).sort((a, b) => rank(a) - rank(b)).slice(0, C.pacing.shopStock);
  }
  // The month as a whole, from the bid to payday: morale, home and health together.
  function monthMood(s) {
    const m = s.monthStart;
    if (!m) return "roster.end";
    const d = s.morale - m.morale + s.home - m.home + s.health - m.health;
    return d >= C.pacing.goodMonth ? "roster.good" : d <= C.pacing.badMonth ? "roster.bad" : "roster.end";
  }
  function payday(s) {
    const lines = [];
    const net = payMoney(s, lines);
    payBars(s);
    payChristmas(s, lines);
    payCounters(s);
    wearItems(s);
    payQueueNext(s);
    lastChance(s);
    checkDivorce(s);
    s.slip = { lines, net };
    const before = s.story.length;
    say(s, monthMood(s));
    s.monthEnd = s.story.length > before ? s.story.pop() : null;
    s.offers = drawOffers(s);
    s.stock = drawStock(s);
    const fail = failState(s);
    if (fail) { s.ending = fail; return finish(s); }
    s.phase = "PAYSLIP";
  }

  // ---------------------------------------------------------------- PAYSLIP
  const crashIdx = (s) => { const n = C.strings.crashLines.length; return ((s.crashIdx || 0) + 1 + (cyrb53(s.seed + s.turn + "crash") % (n - 1))) % n; };
  const crashText = (s) => C.strings.crashLines[crashIdx(s)];
  const crashSlots = (s) => (s.fatigue >= C.pacing.crashAt + modSum(s, "crashAdj") ? 1 : 0) + (s.fatigue >= C.pacing.crashAt + C.pacing.crashDouble + modSum(s, "crashAdj") ? 1 : 0);
  function applyPick(s, id, n) {
    if (!n) return;
    const per = byId(C.picks, id).perSlot;
    for (const k of Object.keys(per)) {
      if (BARS.includes(k)) addBar(s, k, per[k] * n);
      else if (k === "prof") s.prof = clamp(s.prof + per[k] * n, 0, 100);
      else if (k === "cash") s.cash += per[k] * n;
      else s[k] += per[k] * n;
    }
  }
  // A day off lost to a crash is still spent at home if that was the plan: it keeps part of the pick's HOME.
  function crashedHome(s, pickId, crash) {
    const per = byId(C.picks, pickId).perSlot.home || 0;
    return per > 0 ? Math.round(per * Math.min(crash, s.award.slots) * C.pacing.crashHomeShare) : 0;
  }
  const freeSlots = (s, crash) => Math.max(s.award.id === "reserve" ? C.pacing.reserveFreeSlots : 0, s.award.slots - crash);
  // `days` maps pick id to days; with no free days it holds the one tapped pick at 0.
  function closeRoster(s, days) {
    const crash = crashSlots(s);
    const free = freeSlots(s, crash);
    const picks = Object.entries(days).filter(([, n]) => n || !free);
    if (crash) { applyPick(s, "sleep", crash); s.log.push(crashText(s)); logOnce(s, "crash", "First crash: " + crashText(s)); s.crashIdx = crashIdx(s); }
    const crashHome = Math.max(...picks.map(([id]) => crashedHome(s, id, crash)));
    if (crashHome) addBar(s, "home", crashHome);
    for (const [id, n] of picks) applyPick(s, id, n);
    const main = picks.reduce((m, p) => (p[1] > m[1] ? p : m), picks[0])[0];
    say(s, free ? "off." + main : crash ? "off.crashed" : "off.none");
    s.award = null;
    s.slip = null;
    s.monthEnd = null;
    s.offers = [];
    s.stock = [];
    const lastOverall = s.stage === 5 && s.turnInStage === ROSTERS[5];
    if (!lastOverall) s.turn += 1;
    if (s.turnInStage < ROSTERS[s.stage]) { s.turnInStage += 1; return enterBid(s); }
    s.phase = s.stage === 1 ? "AMBITION" : s.stage < 5 ? "SKIP" : "FLASH";
    if (s.phase !== "AMBITION") enterSkip(s);
  }
  // A price-0 item (a subscription, the metal card) needs no cash today, so it can be signed for in the red.
  const affordable = (s, item) => !item.price || s.cash >= item.price;
  function buyItem(s, id) {
    const item = byId(C.items, id);
    s.cash -= item.price;
    s.items.push(id);
    if (item.wears) s.wear[id] = item.wears;
    applyFx(s, item.onBuy);
    say(s, "shop." + id);
  }

  // ---------------------------------------------------------------- SKIP / FLASH
  const retireAge = (s) => (flag(s, "early") ? 60 : 65);
  function enterSkip(s) {
    s.skipYears = s.phase === "FLASH"
      ? Math.max(1, Math.round(retireAge(s) - s.age))
      : Math.min(rint(s, 2, 4), Math.max(1, Math.floor((64 - s.age) / (5 - s.stage))));
  }
  const QUIT_YEAR = { cash: 6000, hours: 0, fatigueTo: 20, health: 0, home: 2, morale: 1 };
  const setting = (id) => byId(C.skipSettings, id);
  // The final flash may soften a setting: its `flash` fields override the mid-career ones.
  const flashSetting = (id) => Object.assign({}, setting(id), setting(id).flash);
  function driftYear(s, set) {
    s.cash += set.cash;
    s.hours += set.hours;
    s.yearHours = Math.min(900, Math.round((set.hours * (s.month + 1)) / 12));
    s.hist = Array(12).fill(Math.round(set.hours / 12));
    for (let m = 0; m < 12; m++) {
      s.debt += Math.round(s.debt * interestRate(s));
      const svc = Math.min(s.debt, 900);
      s.debt -= svc;
      s.cash -= svc;
    }
    s.fatigue = set.fatigueTo;
    for (const k of ["health", "home", "morale"]) s[k] = clamp(s[k] + set[k], 1, 100);
    s.coSen = Math.min(100, s.coSen + 8);
    s.yearsOnScale = Math.min(15, s.yearsOnScale + 1);
    s.age += 1;
    if (!flag(s, "atpl") && s.hours >= 1500) s.flags.atpl = 1;
  }
  function onCourseRoll(s, set) {
    if (quit(s)) return;
    const next = s.ambition && TOWARD[s.ambition] && TOWARD[s.ambition][s.position];
    if (!next) return;
    const rule = CROSS.find((r) => r.to === next && r.from.includes(s.position));
    const probe = Object.assign({}, s, { coSen: Math.min(100, s.coSen + 80), hours: s.hours + 10 * set.hours, flags: Object.assign({}, s.flags, { atpl: 1 }) });
    if (holds(probe, rule.cond, {}) && rnd(s) < 0.6) { moveTo(s, rule); s.log.push(C.strings.flashOnCourse); }
  }
  function doSkip(s, id) {
    s.setting = id;
    const set = s.phase !== "FLASH" ? setting(id) : quit(s) ? QUIT_YEAR : flashSetting(id);
    for (let y = 0; y < s.skipYears; y++) driftYear(s, set);
    say(s, (s.phase === "FLASH" ? "flash." : "skip.") + (s.phase === "FLASH" && quit(s) ? "coast" : id));
    if (s.phase === "FLASH") {
      onCourseRoll(s, set);
      if (flag(s, "pension") && s.cash > 0) s.cash = Math.round(s.cash * 1.3);
      return finish(s);
    }
    s.log.push(`${s.skipYears} YEARS PASS. THE LOGBOOK PAGES TURN.`);
    const ev = drawEvent(s, "skip");
    s.queue = ev ? [ev] : [];
    advance(s);
  }

  // ---------------------------------------------------------------- CROSSROADS
  function crossReqs(s, rule) {
    const out = [];
    for (const k of RANGE_KEYS) {
      const r = rule.cond[k];
      if (r) out.push({ text: `${nice(k)} ${r[0]}${r[1] >= 999999 || r[1] === 100 ? "+" : "-" + r[1]}`, you: Math.round(F.rangeValue(s, k, {})), met: holds(s, { [k]: r }, {}) });
    }
    for (const f of rule.cond.flagsAll || []) out.push({ text: f === "atpl" ? "ATPL (1,500 H)" : f.toUpperCase(), met: flag(s, f) > 0 });
    out.push({ text: "BOARD PASSED", met: flag(s, "boss_ok:" + rule.to) > 0 });
    const fee = buyout(s, rule);
    if (fee) out.push({ text: "BUYOUT EUR " + fee.toLocaleString("en-US") + " IN CASH", met: s.cash >= fee });
    return out;
  }
  const buyout = (s, r) => (r.from.includes("X-SH-FO") && r.to === "M-SH-FO" && s.stage <= 2 ? rule(s, "buyout", 0) : 0);
  function crossOptions(s) {
    const opts = CROSS.filter((r) => r.from.includes(s.position)).map((r) => {
      const reqs = crossReqs(s, r);
      return { to: r.to, name: posInfo(r.to).name, reqs, legal: reqs.every((q) => q.met), effectText: r.text };
    });
    opts.push({ to: "stay", name: "Stay put", reqs: [], legal: true, effectText: "MORALE +5" });
    if (s.hours >= 5000 && flag(s, "gulf_offer")) opts.push({ to: "gulf", name: "Take the Gulf offer", reqs: [], legal: true, effectText: "Tax-free. Ends the run." });
    opts.push({ to: "quit", name: "Leave the airline", reqs: [], legal: true, effectText: `Ends your flying career: ambition missed, score -${C.score.quitPenalty}, modest income to retirement.` });
    return opts;
  }
  function moveTo(s, rule) {
    const from = s.position;
    if (rule.conv || (rule.convFromLH && posParts(from).fleet === "LH")) {
      if (!flag(s, "ccq")) s.prof = Math.max(0, s.prof - 10);
      s.pending.push({ id: "line_check", due: s.turn });
    }
    if (rule.reset) { s.coSen = 2; s.yearsOnScale = 0; }
    if (rule.morale) addBar(s, "morale", rule.morale);
    s.cash -= buyout(s, rule);
    s.position = rule.to;
  }
  function clearBoss(s) {
    for (const k of Object.keys(s.flags)) if (k.startsWith("boss_ok:") || k.startsWith("track:")) delete s.flags[k];
  }
  function doCross(s, to) {
    clearBoss(s);
    if (to === "gulf") { s.ending = "gulf"; return finish(s); }
    say(s, to === "quit" ? "cross.quit" : to === "stay" ? "cross.stay" : "cross.move");
    if (to === "quit") { s.flags.quit = 1; s.phase = "FLASH"; return enterSkip(s); }
    if (to === "stay") addBar(s, "morale", 5);
    else moveTo(s, CROSS.find((r) => r.to === to && r.from.includes(s.position)));
    s.stage += 1;
    s.turnInStage = 1;
    s.prep = 0;
    s.items = s.items.filter((i) => !byId(C.items, i).perStage);
    stageGoodwill(s);
    enterBid(s);
  }
  function changeAmbition(s, id) {
    if (s.goodwill >= 2) s.goodwill -= 2; else addBar(s, "morale", -10);
    s.ambition = id;
    s.ambChanged = true;
  }

  // ---------------------------------------------------------------- endings and score
  const quit = (s) => flag(s, "quit") > 0;
  function endOfRunEnding(s) {
    const hit = C.endings.find((e) => e.kind === "end" && e.when && holds(s, e.when));
    return hit ? hit.id : "still_flying";
  }
  function ambitionMet(s) {
    const g = s.ambition && byId(C.ambitions, s.ambition).goal;
    if (!g || quit(s) || isFail(s.ending)) return false;
    return (!g.position || s.position === g.position) && (!g.seat || posParts(s.position).seat === g.seat)
      && (!g.ending || s.ending === g.ending) && (!g.homeMin || s.home >= g.homeMin) && (!g.neverDivorced || !flag(s, "divorced"))
      && (g.debt === undefined || (s.debt === g.debt && netWorth(s) >= g.netWorthMin)) && (!g.publishedMin || s.published >= g.publishedMin);
  }
  function scoreParts(s) {
    const sc = C.score, nw = clamp(Math.floor(netWorth(s) / 1000), sc.netWorthClamp[0], sc.netWorthClamp[1]);
    const all = [
      ["Career rank", posInfo(s.position).career], ["Flying hours", Math.floor(s.hours / sc.hoursPerPoint)], ["Net worth", nw],
      ["Home", s.home], ["Health", s.health], ["Morale", s.morale],
      ["Published reports", sc.publishedEach * s.published], ["Skeletons", sc.skelEach * s.skel],
      ["Ambition met", ambitionMet(s) ? sc.ambitionBonus : 0], ["Career ended in failure", isFail(s.ending) ? -sc.failPenalty : 0], ["Quit the airline", quit(s) ? -sc.quitPenalty : 0],
    ];
    return all.map(([label, points]) => ({ label, points }));
  }
  const scoreOf = (s) => sum(scoreParts(s).map((p) => p.points));
  function finish(s) {
    if (!s.ending) s.ending = endOfRunEnding(s);
    if (s.ending === "grounded_insured" && !flag(s, "insurer_paid")) { s.flags.insurer_paid = 1; s.cash += byId(C.items, "insurance").payout; }
    if (s.lastEvent) logOnce(s, "last", "Last event: " + s.lastEvent + ".");
    s.score = scoreOf(s);
    s.phase = "END";
    s.event = null;
    s.queue = [];
  }
  function result(s) {
    if (s.phase !== "END") return null;
    const e = byId(C.endings, s.ending);
    let verdict = e.verdict;
    if (flag(s, "nondisclosure") && e.verdictConcealed) verdict = e.verdictConcealed;
    if (e.id === "still_flying" && quit(s)) verdict = e.verdictQuit;
    const best = s.cast.slice().sort((a, b) => b.att - a.att)[0];
    for (const x of C.verdictSuffixes) if (flag(s, x.flag) > 0) verdict += " " + x.text.replace("{best}", best.name);
    const amb = s.ambition && byId(C.ambitions, s.ambition);
    const band = C.score.ranks.find((r) => r.below === null || s.score < r.below);
    const rank = band.name;
    const stamps = C.score.stamps.filter((x) => flag(s, x.flag) > 0 || (x.flag === "ash" && s.eventLog.ash_cloud !== undefined)).map((x) => x.text);
    return fillNamesDeep(s.family, {
      position: s.position, positionName: posInfo(s.position).name, finalAge: Math.floor(s.age),
      ending: { id: e.id, name: e.name, kind: e.kind, verdict }, unlocks: C.backgrounds.filter((b) => (b.unlockedBy || []).includes(e.id)).map((b) => b.id), ambition: amb ? { id: amb.id, name: amb.name, met: ambitionMet(s) } : null,
      score: s.score, breakdown: scoreParts(s).filter((p, i) => i < 6 || p.points !== 0), rank, rankLine: band.line, stamps, logbook: s.logbook.slice(0, C.score.logbookMax),
      cast: s.cast.map((m) => ({ name: m.name, att: m.att })), reportsFiled: s.reportsFiled, seed: s.seed,
    });
  }

  // ---------------------------------------------------------------- actions
  const isFlashOrSkip = (s) => s.phase === "SKIP" || s.phase === "FLASH";
  function actionsOf(s) {
    const A = [];
    const ph = s.phase;
    if (ph === "SETUP") {
      if (!s.background) {
        for (const b of C.backgrounds) { if (!b.locked || s.unlocked.includes(b.id)) A.push({ t: "bg", id: b.id }); }
        if (!s.famPicked) for (const f of C.families) A.push({ t: "fam", id: f.id });
      }
      else for (const id of s.offer.perks) A.push({ t: "trait", id });
    } else if (ph === "BID") {
      const fmax = Math.min(2, s.goodwill);
      for (const id of s.sheet) {
        if (isBlocked(s, sheetLine(s, id))) continue;
        for (let f = 0; f <= (id === "reserve" ? 0 : fmax); f++) A.push({ t: "bid", prefs: [id], favour: f });
      }
    } else if (ph === "MONTH" || (isFlashOrSkip(s) && s.event)) {
      const ev = s.event;
      if (!ev.resolved) {
        const ch = effectiveChoices(s, eventById(ev.id));
        ch.forEach((c, i) => { if (!choiceLock(s, c, evCtx(s))) A.push({ t: "choose", i }); });
      } else for (const r of C.reports.styles) A.push({ t: "report", style: r.id });
    } else if (ph === "PAYSLIP") {
      for (const id of s.stock) if (!hasItem(s, id) && affordable(s, byId(C.items, id))) A.push({ t: "buy", id });
      for (const id of s.items) if (byId(C.items, id).monthly) A.push({ t: "cancel", id });
      const max = Math.min(s.cash, s.debt);
      for (const n of [...new Set([100, 1000, max])]) if (n >= 100 && n <= max) A.push({ t: "pay", amount: n });
      for (const id of s.offers) A.push({ t: "off", pick: id });
    } else if (ph === "AMBITION") for (const a of C.ambitions) A.push({ t: "amb", id: a.id });
    else if (ph === "CROSSROADS") {
      for (const o of crossOptions(s)) if (o.legal) A.push({ t: "cross", to: o.to });
      if (!s.ambChanged) for (const a of C.ambitions) if (a.id !== s.ambition) A.push({ t: "amb", id: a.id });
    } else if (ph === "FLASH") for (const k of quit(s) ? ["home"] : ["grind", "home"]) A.push({ t: "skip", setting: k });
    else if (ph === "SKIP") for (const k of C.skipSettings) A.push({ t: "skip", setting: k.id });
    return A;
  }
  const canon = (a) => JSON.stringify(Object.keys(a).sort().map((k) => [k, a[k]]));
  function isLegal(s, a) {
    if (!a || typeof a !== "object") return false;
    if (s.phase === "BID" && a.t === "bid") {
      const ids = a.prefs;
      return Array.isArray(ids) && ids.length >= 1 && ids.length <= 3 && new Set(ids).size === ids.length
        && ids.every((id) => s.sheet.includes(id) && !isBlocked(s, sheetLine(s, id)))
        && Number.isInteger(a.favour) && a.favour >= 0 && a.favour <= (ids[0] === "reserve" ? 0 : Math.min(2, s.goodwill));
    }
    if (s.phase === "PAYSLIP" && a.t === "pay") return Number.isInteger(a.amount) && a.amount >= 100 && a.amount <= Math.min(s.cash, s.debt);
    if (s.phase === "PAYSLIP" && a.t === "off" && a.days) {
      const e = typeof a.days === "object" ? Object.entries(a.days) : [], free = freeSlots(s, crashSlots(s));
      return e.length > 0 && e.length <= (free ? s.offers.length : 1) && e.every(([id, n]) => s.offers.includes(id) && Number.isInteger(n) && n >= 0) && e.reduce((a, [, n]) => a + n, 0) === free;
    }
    const c = canon(a);
    return actionsOf(s).some((x) => canon(x) === c);
  }

  // ---------------------------------------------------------------- act
  function apply(s, a) {
    switch (a.t) {
      case "fam": s.family = a.id; s.famPicked = true; break;
      case "bg": applyBackground(s, a.id); offerTraits(s); break;
      case "trait": chooseTrait(s, a.id); finishSetup(s); break;
      case "bid": doBid(s, a); break;
      case "choose": resolveChoice(s, a.i); break;
      case "report": fileReport(s, a.style); break;
      case "buy": buyItem(s, a.id); break;
      case "cancel": s.items = s.items.filter((i) => i !== a.id); s.log.push(byId(C.items, a.id).name.toUpperCase() + ": CANCELLED."); break;
      case "pay": s.cash -= a.amount; s.debt -= a.amount; say(s, "pay.debt"); break;
      case "off": closeRoster(s, a.days || { [a.pick]: freeSlots(s, crashSlots(s)) }); break;
      case "amb":
        if (s.phase === "AMBITION") { s.ambition = a.id; if (s.stage === 1) { s.phase = "SKIP"; enterSkip(s); } else enterBid(s); } else changeAmbition(s, a.id);
        break;
      case "cross": doCross(s, a.to); break;
      case "skip": doSkip(s, a.setting); break;
    }
  }
  function act(state, action, opts) {
    const s = structuredClone(state);
    if (!isLegal(s, action)) throw new Error("illegal: " + JSON.stringify(action) + " in " + s.phase);
    s.log = [];
    s.story = [];
    s.choiceDelta = null;
    tracer.log = opts && opts.debug ? [] : null;
    s.guard = { cash: s.cash >= WARN_CASH };
    for (const k of Object.keys(WARN_AT)) s.guard[k] = s[k] > WARN_AT[k];
    try { apply(s, action); } finally { var trace = tracer.log; tracer.log = null; delete s.guard; }
    s.log = s.log.map((l) => fillNames(s.family, l)); s.story = s.story.map((l) => fillNames(s.family, l));
    const out = { state: s, log: s.log };
    if (trace) out.trace = trace;
    return out;
  }
  function parseMove(str) {
    const w = str.trim().split(/\s+/);
    const n = (x) => Number(x);
    switch (w[0]) {
      case "fam": return { t: "fam", id: w[1] };
      case "bg": return { t: "bg", id: w[1] };
      case "trait": return { t: "trait", id: w[1] };
      case "bid": {
        const f = w.slice(1).find((x) => /^f\d$/.test(x));
        return { t: "bid", prefs: w.slice(1).filter((x) => x !== f), favour: f ? n(f[1]) : 0 };
      }
      case "c": return { t: "choose", i: n(w[1]) - 1 };
      case "r": return { t: "report", style: w[1] };
      case "buy": return { t: "buy", id: w[1] };
      case "cancel": return { t: "cancel", id: w[1] };
      case "pay": return { t: "pay", amount: n(w[1]) };
      case "off": {
        if (!/[\d+]/.test(w[1])) return { t: "off", pick: w[1] };
        return { t: "off", days: Object.fromEntries(w[1].split("+").map((x) => { const m = /^(.+?)(\d+)$/.exec(x); if (!m) throw new Error("illegal: unknown move " + JSON.stringify(str)); return [m[1], n(m[2])]; })) };
      }
      case "amb": return { t: "amb", id: w[1] };
      case "x": return { t: "cross", to: w[1] };
      case "skip": return { t: "skip", setting: w[1] };
      default: throw new Error("illegal: unknown move " + JSON.stringify(str));
    }
  }
  function formatMove(a) {
    switch (a.t) {
      case "fam": return "fam " + a.id;
      case "bg": return "bg " + a.id;
      case "trait": return "trait " + a.id;
      case "bid": return ["bid", ...a.prefs, "f" + a.favour].join(" ");
      case "choose": return "c " + (a.i + 1);
      case "report": return "r " + a.style;
      case "buy": return "buy " + a.id;
      case "cancel": return "cancel " + a.id;
      case "pay": return "pay " + a.amount;
      case "off": {
        if (!a.days) return "off " + a.pick;
        const e = Object.entries(a.days), used = e.filter(([, k]) => k);
        return "off " + (used.length ? used : e).map(([id, k]) => id + k).join("+");
      }
      case "amb": return "amb " + a.id;
      case "cross": return "x " + a.to;
      case "skip": return "skip " + a.setting;
      default: throw new Error("illegal: unknown action " + JSON.stringify(a));
    }
  }
  function replay(seed, opts, moves) {
    return moves.reduce((s, m) => act(s, typeof m === "string" ? parseMove(m) : m).state, newGame(seed, opts));
  }
  const isOver = (s) => s.phase === "END";

  const getView = V.createView({ CROSS, FAVOUR_BOOST, MONTHS, QUIT_YEAR, ROSTERS, WARN_AT, WARN_CASH, actionsOf, affordable, badge, bidP, careerYear, choiceLock, crashSlots, crashText, crashedHome, crossOptions, crossReqs, effectiveChoices, evCtx, eventById, flashSetting, freeSlots, isBlocked, isDecember, money, quit, rattle, result, rollP, seniorityN, sheetLine, weekdayShown });

  const PilotEngine = { newGame, getView, act, isOver, result, parseMove, formatMove, replay, cyrb53, hashPick, fillNames, makeRng, money, _internals: { HOOKS, payday, advance, buildQueue, finish, catSen, enterBid, crashSlots, drawEvent, CROSS } };
  typeof module === "object" ? (module.exports = PilotEngine) : (globalThis.PilotEngine = PilotEngine);
})();
