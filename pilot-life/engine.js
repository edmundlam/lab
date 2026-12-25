/* Pilot Life engine: pure, seeded, JSON-serialisable state. See docs/specs/pilot-life-design.md */
(function () {
  "use strict";
  const C = typeof module === "object" && module.exports ? require("./content.js") : globalThis.PILOT_CONTENT;

  // ---------------------------------------------------------------- utils
  function cyrb53(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  }
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const rnd = (s) => {
    s.rng = (s.rng + 0x6d2b79f5) >>> 0;
    let t = s.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rint = (s, lo, hi) => lo + Math.floor(rnd(s) * (hi - lo + 1));
  const pick = (s, arr) => arr[Math.floor(rnd(s) * arr.length)];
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
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const money = (n) => (n < 0 ? "-" : "") + "€" + Math.abs(Math.round(n)).toLocaleString("en-US");
  const byId = (list, id) => list.find((x) => x.id === id);

  const BARS = ["fatigue", "health", "home", "morale", "file"];
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const ROSTERS = [0, 3, 5, 5, 5, 5];
  const REPORT_STYLES = [
    { id: "t", label: "File it thoroughly", risk: "none" },
    { id: "b", label: "NIL FURTHER.", risk: "low" },
    { id: "c", label: "File it creatively", risk: "high" },
    { id: "s", label: "Skip the paperwork", risk: "high" },
  ];
  const ABS_W = { 1: [1.5, 1.0, 0.1], 2: [1.0, 1.0, 0.6], 3: [0.6, 1.0, 2.0] };

  // Crossroads graph: from -> [{to, req(non-boss), effect}]
  const CROSS = [
    { from: ["X-SH-FO"], to: "M-SH-FO", cond: { flagsAll: ["atpl"], file: [40, 100] }, text: "Move to the airline proper: coSen resets, scale resets", reset: true },
    { from: ["X-SH-FO"], to: "X-SH-CPT", cond: { hours: [3000, 1e9], coSen: [45, 100] }, text: "Left seat at the Shuttle" },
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
  const posParts = (p) => { const [airline, fleet, seat] = p.split("-"); return { airline, fleet, seat }; };
  const posInfo = (p) => C.positions.find((x) => x.id === p);
  const hasItem = (s, id) => s.items.includes(id);
  const hasTrait = (s, id) => s.traits.includes(id);
  const flag = (s, k) => s.flags[k] || 0;

  function catSen(s) {
    const fl = posInfo(s.position).floor;
    return clamp(((s.coSen - fl) / (100 - fl)) * 100, 0, 100);
  }
  const seniorityN = (s) => 1 + Math.round(posInfo(s.position).size * (1 - catSen(s) / 100));
  const rattle = (s) => (s.skel <= 0 ? 0 : s.skel <= 5 ? 1 : 2);
  const monthsElapsed = (s) => Math.round((s.age - s.startAge) * 12);
  function weekdayShown(s) {
    if (s.fatigue > 70) return DAYS[cyrb53(s.seed + s.turn) % 7] + "?";
    return DAYS[(cyrb53(s.seed + "wd") + Math.floor(monthsElapsed(s) * 30.44)) % 7];
  }
  const castBy = (s, slot, type) => s.cast.filter((m) => m.slot === slot && (!type || m.type === type));
  const castById = (s, id) => s.cast.find((m) => m.id === id) || null;
  const crewingAtt = (s) => (castBy(s, "crewing")[0] || { att: 0 }).att;
  const examinerAtt = (s) => (castBy(s, "examiner")[0] || { att: 0 }).att;

  // ---------------------------------------------------------------- conditions
  const RANGE_KEYS = ["fatigue", "health", "home", "morale", "file", "prof", "goodwill", "cash", "debt", "kids", "coSen", "catSen", "hours", "age", "skel", "published", "slots", "att"];
  function rangeValue(s, key, ctx) {
    if (key === "catSen") return catSen(s);
    if (key === "slots") return s.award ? s.award.slots : 0;
    if (key === "att") return ctx && ctx.member ? ctx.member.att : 0;
    return s[key];
  }
  function failedCond(s, c, ctx) {
    if (!c) return null;
    if (c.never) return "never";
    for (const k of RANGE_KEYS) {
      if (c[k] && !(rangeValue(s, k, ctx) >= c[k][0] && rangeValue(s, k, ctx) <= c[k][1])) return k;
    }
    const pp = posParts(s.position);
    if (c.position && !c.position.includes(s.position)) return "position";
    if (c.fleet && c.fleet !== pp.fleet) return "fleet";
    if (c.seat && c.seat !== pp.seat) return "seat";
    if (c.airline && c.airline !== pp.airline) return "airline";
    if (c.months && !c.months.includes(s.month)) return "months";
    if (c.stageMin && s.stage < c.stageMin) return "stageMin";
    if (c.stageMax && s.stage > c.stageMax) return "stageMax";
    if (c.partner && !c.partner.includes(s.partner)) return "partner";
    if (c.flagsAll && !c.flagsAll.every((k) => flag(s, k) > 0)) return "flagsAll";
    if (c.flagsNone && c.flagsNone.some((k) => flag(s, k) > 0)) return "flagsNone";
    if (c.items && !c.items.every((i) => hasItem(s, i))) return "items";
    if (c.trait && !hasTrait(s, c.trait)) return "trait";
    if (c.absMin && s.absurdity < c.absMin) return "absMin";
    return null;
  }
  const holds = (s, c, ctx) => failedCond(s, c, ctx) === null;
  const JARGON = { COSEN: "COMPANY SENIORITY", CATSEN: "FLEET SENIORITY", ABSMIN: "ABSURDITY SETTING", FILE: "FILE", PROF: "PROFICIENCY", GOODWILL: "GOODWILL", SKEL: "SKELETONS" };
  const nice = (k) => JARGON[k.toUpperCase()] || k.toUpperCase();
  function lockedText(key, c) {
    if (key === "never") return "THE MAINFRAME IS NOT THAT KIND OF GAME.";
    const r = c[key];
    if (RANGE_KEYS.includes(key)) return `NEEDS ${nice(key)} ${r[0]}${r[1] >= 99999 ? "+" : "-" + r[1]}`;
    return `NEEDS ${nice(key)} ${JSON.stringify(r).replace(/["\[\]]/g, "")}`;
  }

  // ---------------------------------------------------------------- effects
  let TRACE = null;
  function setBar(s, k, v) {
    const lo = k === "morale" && s.background === "selfsponsored" ? 10 : 0;
    s[k] = clamp(Math.round(v), lo, 100);
  }
  const addBar = (s, k, d) => setBar(s, k, s[k] + d);
  const fillTpl = (s, str, ctx) => {
    if (typeof str !== "string") return str;
    const track = Object.keys(s.flags).find((k) => k.startsWith("track:"));
    return str.replace(/\{(\w+)\}/g, (m, k) => {
      if (k === "track" || k === "to") return track ? track.slice(6) : (ctx && ctx.to) || m;
      if (k === "type") return ctx && ctx.member ? ctx.member.type : m;
      const bound = ctx && ctx.member && ctx.member.slot === k ? ctx.member : castBy(s, k)[0];
      return bound ? bound.name : m;
    });
  };
  function applyFx(s, fx, ctx) {
    if (!fx) return;
    if (TRACE) TRACE.push(JSON.stringify(fx));
    for (const k of BARS) if (fx[k]) addBar(s, k, fx[k]);
    if (fx.prof) s.prof = clamp(Math.round(s.prof + fx.prof), 0, 100);
    if (fx.goodwill) s.goodwill = clamp(s.goodwill + fx.goodwill, 0, 6);
    if (fx.cash) s.cash = Math.round(s.cash + fx.cash);
    if (fx.debt) s.debt = Math.max(0, Math.round(s.debt + fx.debt));
    if (fx.kids) s.kids = clamp(s.kids + fx.kids, 0, 3);
    if (fx.published) { s.published = Math.max(0, s.published + fx.published); logOnce(s, "pub", "First report published: " + (s.lastEvent || "untitled") + "."); }
    if (fx.skel) s.skel = Math.max(0, s.skel + fx.skel);
    if (fx.prep) s.prep = Math.max(0, s.prep + fx.prep);
    if (fx.karma) s.karma = clamp(s.karma + fx.karma, 0, 3);
    if (fx.simFails) s.simFails = clamp(s.simFails + fx.simFails, 0, 2);
    if (fx.att && ctx && ctx.member) ctx.member.att = clamp(ctx.member.att + fx.att, -2, 2);
    for (const k of fx.flag || []) { const key = fillTpl(s, k, ctx); s.flags[key] = (s.flags[key] || 0) + 1; }
    for (const k of fx.unflag || []) delete s.flags[fillTpl(s, k, ctx)];
    if (fx.follow) queueFollow(s, fx.follow);
    if (fx.mod) s.mods.push({ key: fx.mod.key, v: fx.mod.v, until: s.turn + fx.mod.turns });
    if (fx.item && !hasItem(s, fx.item)) s.items.push(fx.item);
    if (fx.set) {
      if (fx.set.partner) s.partner = fx.set.partner;
      if (fx.set.simFails !== undefined) s.simFails = fx.set.simFails;
      if (fx.set.skel !== undefined) s.skel = fx.set.skel;
    }
    if (fx.end) s.ending = fx.end;
  }
  function queueFollow(s, f) {
    if (f.in === 0) s.queue.unshift(f.id);
    else s.pending.push({ id: f.id, due: s.turn + f.in });
  }
  function logOnce(s, key, line) {
    if (flag(s, "lb:" + key)) return;
    s.flags["lb:" + key] = 1;
    s.logbook.push(line);
  }
  const modSum = (s, key) => sum(s.mods.filter((m) => m.key === key).map((m) => m.v));

  // ---------------------------------------------------------------- content access
  function normLine(l, month) {
    const inSeason = l.season && l.season.months.includes(month);
    return {
      id: l.id, name: l.name, tags: l.tags, payMult: l.payMult, slots: l.slots, morale: l.morale, pop: l.pop, hours: l.hrs,
      fat: l.fat + (inSeason ? l.season.fat : 0), months: l.months || null,
    };
  }
  const fleetTable = (fleet, month) => C.lines.filter((l) => l.fleet === fleet).map((l) => normLine(l, month));
  const reserveLine = (s) => {
    const r = normLine({ fat: 0, slots: 0, hrs: 0, ...C.reserve }, s.month);
    r.tags = ["reserve", posParts(s.position).fleet.toLowerCase()];
    return r;
  };
  const eventById = (id) => C.events.find((e) => e.id === id);

  // ---------------------------------------------------------------- newGame / setup
  function blankState(seed, absurdity) {
    const abs = absurdity || 2;
    return {
      v: 1, seed: String(seed), absurdity: abs, phase: "SETUP", rng: cyrb53(seed + ":" + abs) >>> 0,
      stage: 1, turnInStage: 1, turn: 1, month: 2, age: 25, startAge: 25,
      position: "X-SH-FO", yearsOnScale: 0, cash: 0, debt: 0,
      fatigue: 20, health: 80, home: 60, morale: 65, file: 50,
      prof: 50, goodwill: 1, karma: 0, coSen: 5, hours: 0, yearHours: 0, hist: [],
      partner: "single", kids: 0, skel: 0, published: 0, reportsFiled: 0, prep: 0,
      simDue: 6, medDue: 12, simFails: 0, cast: [], ambition: null, ambChanged: false,
      items: [], traits: [], flags: {}, mods: [], eventLog: {}, pending: [], queue: [], event: null,
      sheet: [], award: null, rk: 0, rkKind: "e", logbook: [], log: [], setting: null, ending: null, score: null,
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
    if (s.background === "gulfreturnee") s.simDue = s.turn + 6, s.medDue = s.turn + 12;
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
    for (const t of s.traits) applyTraitStart(s, t);
    enterBid(s);
  }
  function applyTraitStart(s, id) {
    if (id === "airbuslifer") s.flags.ccq = 1;
    if (id === "commuter") s.flags.commuter = 1;
    if (id === "unionrep") s.goodwill = clamp(s.goodwill + 1, 0, 6);
  }

  // ---------------------------------------------------------------- BID
  const JUNIOR_EDGE = 15;
  const ftlLeft = (s) => Math.min(1000 - sum(s.hist.slice(-11)), 900 - s.yearHours);
  const isBlocked = (s, line) => line.hours > ftlLeft(s);
  const isDecember = (s) => s.month === 11;
  function effPop(s, line) {
    return line.pop + modSum(s, "popAdj") + (isDecember(s) && line.pop >= 50 ? 20 : 0);
  }
  function drawSheet(s) {
    const fleet = posParts(s.position).fleet;
    const pool = fleetTable(fleet, s.month).filter((l) => !l.months || l.months.includes(s.month));
    const sheet = shuffle(s, pool).slice(0, 4);
    const easy = (l) => bidP(s, l, 0, 0) >= 0.5;
    if (!sheet.some(easy)) {
      const best = pool.filter((l) => !sheet.includes(l)).sort((a, b) => a.pop - b.pop)[0];
      if (best && easy(best)) sheet[3] = best;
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
  const sheetLine = (s, id) => (id === "reserve" ? reserveLine(s) : fleetTable(posParts(s.position).fleet, s.month).find((l) => l.id === id));
  function bidP(s, line, k, favour) {
    const p = 0.5 + (catSen(s) + JUNIOR_EDGE - effPop(s, line)) / 40 - 0.2 * k + 0.1 * s.karma
      + (k === 0 ? 0.2 * favour : 0) + 0.05 * crewingAtt(s) + (s.background === "dynasty" ? 0.1 : 0);
    return clamp(p, 0.05, 0.98);
  }
  const badge = (p) => (p >= 0.8 ? "LIKELY" : p >= 0.5 ? "EVEN" : p >= 0.2 ? "LONG SHOT" : "DREAM ON");
  function rollReserve(s, line) {
    const outs = C.reserve.outcomes.map((o, i) => Object.assign({}, o, s.background === "instructor" ? { p: C.reserve.instructorP[i] } : {}));
    let r = rnd(s);
    let o = outs[outs.length - 1];
    for (const c of outs) { if (r < c.p) { o = c; break; } r -= c.p; }
    const cap = Math.max(0, ftlLeft(s));
    return { fat: o.fat, slots: o.slots, hours: Math.min(o.hrs, cap), reserveText: o.text, reserveKind: o.id };
  }
  function makeAward(s, line) {
    const isRes = line.id === "reserve";
    const base = { id: line.id, name: line.name, fat: line.fat, slots: line.slots, hours: line.hours, payMult: line.payMult, morale: line.morale, tags: line.tags.slice(), xmas: !isRes && isDecember(s) && line.pop < 50 };
    if (isRes) Object.assign(base, rollReserve(s, line));
    return base;
  }
  function doBid(s, a) {
    if (a.favour) s.goodwill -= a.favour;
    let won = -1;
    for (let k = 0; k < a.prefs.length && won < 0; k++) {
      const line = sheetLine(s, a.prefs[k]);
      if (rnd(s) < bidP(s, line, k, a.favour)) won = k;
    }
    const k0karma = s.karma;
    if (won < 0) {
      s.award = makeAward(s, reserveLine(s));
      s.karma = Math.min(3, k0karma + 1);
      s.log.push("AWARDED: RESERVE. CONGRATULATIONS ON YOUR FLEXIBILITY. FAIRNESS POINTS +1.");
    } else {
      const line = sheetLine(s, a.prefs[won]);
      s.award = makeAward(s, line);
      if (won === 0) s.karma = 0;
      s.log.push("AWARDED: " + line.name.toUpperCase() + (won ? " (CHOICE " + (won + 1) + ")." : "."));
      if (line.id === "reserve") s.log.push(s.award.reserveText);
    }
    logOnce(s, "award", "First award: " + s.award.name + ".");
    if (catSen(s) < 20) s.log.push("You are No. " + seniorityN(s).toLocaleString("en-US") + " of " + posInfo(s.position).size.toLocaleString("en-US") + ".");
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
    const medStage5 = s.stage === 5 && (s.turnInStage === 1 || s.turnInStage === 4);
    if (s.turn >= s.medDue) { ids.push("medical"); s.medDue += s.age >= 60 ? 6 : 12; }
    else if (medStage5) ids.push("medical");
    if (s.stage === 5 && s.turnInStage === 5) ids.push("last_line_check");
    if (s.background === "returner" && s.turnInStage === 2) ids.push("line_check");
    return ids;
  }
  function buildQueue(s) {
    const q = [];
    for (const id of scheduledIds(s)) {
      if (id === "medical" && flag(s, "med_concealed") && rnd(s) < 0.3) { s.flags.nondisclosure = 1; s.ending = hasItem(s, "insurance") ? "grounded_insured" : "grounded"; }
      if (!q.includes(id)) q.push(id);
    }
    const due = s.pending.filter((p) => p.due <= s.turn);
    s.pending = s.pending.filter((p) => p.due > s.turn);
    for (const p of due) if (!q.includes(p.id)) q.push(p.id);
    const busy = q.length > 0 && rnd(s) < 0.6;
    const drawn = busy ? null : drawEvent(s, s.award.tags);
    if (drawn) q.push(drawn);
    s.queue = q;
  }
  function eventWeight(s, e) {
    const w = e.weight !== undefined ? e.weight : 3;
    return w * ABS_W[s.absurdity][e.tier - 1] * (e.tags.length === 1 && e.tags[0] === "any" ? 1 : 1.5);
  }
  function eligible(s, e, tags) {
    if (e.scheduled || e.tags.includes("follow") || e.tags.includes("skip") !== (tags === "skip")) return false;
    if (!holds(s, e.when, {})) return false;
    if (tags !== "skip" && !e.tags.includes("any") && !e.tags.some((t) => tags.includes(t))) return false;
    const seen = s.eventLog[e.id];
    if (seen !== undefined && (e.once || s.turn - seen < (e.cooldown !== undefined ? e.cooldown : 8))) return false;
    if (e.cast && !castBy(s, e.cast.slot, e.cast.type).length) return false;
    return true;
  }
  function drawEvent(s, tags) {
    const pool = C.events.filter((e) => eligible(s, e, tags));
    return pool.length ? pickWeighted(s, pool, (e) => eventWeight(s, e)).id : null;
  }
  function serveEvent(s, id) {
    const e = eventById(id);
    let who = null;
    if (e.cast) who = pick(s, castBy(s, e.cast.slot, e.cast.type)).id;
    else if (e.id === "boss" || e.id === "boss_test" || e.id === "line_check" || e.id === "last_line_check" || e.id === "sim_check" || e.id === "sim_retest") who = (castBy(s, "examiner")[0] || {}).id || null;
    s.eventLog[id] = s.turn;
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
    return CROSS.filter((r) => r.from.includes(s.position)).map((r) => JSON.parse(tpl.split("{to}").join(r.to)));
  }
  function effectiveChoices(s, e) {
    let ch = e.choices;
    if (e.id === "boss") ch = bossChoices(s).concat(ch.slice(1));
    return ch;
  }
  function rollP(s, roll, ctx) {
    if (roll.p !== undefined) return roll.p;
    let v;
    const st = roll.stat;
    if (st === "goodwill") v = s.goodwill * 15;
    else if (st === "att") v = ((ctx.member ? ctx.member.att : 0) + 2) * 25;
    else if (st === "boss") v = s.prof + 8 * s.prep + 5 * examinerAtt(s) + 10 * flag(s, "boss_retry") - (s.background === "dynasty" ? 10 : 0);
    else if (st === "coSen") v = s.coSen;
    else v = s[st];
    if (st === "prof" && ctx.member && ctx.member.slot === "examiner") v += 5 * ctx.member.att;
    return clamp(0.5 + (v + (roll.mod || 0) - 55) / 50, 0.1, 0.9);
  }
  function choiceLock(s, c, ctx) {
    const key = failedCond(s, c.req, ctx);
    return key ? lockedText(key, c.req) : null;
  }
  function resolveChoice(s, i) {
    const e = eventById(s.event.id);
    const c = effectiveChoices(s, e)[i];
    const ctx = evCtx(s);
    const parts = [c];
    applyFx(s, c.fx, ctx);
    if (e.id === "skeleton_surfaces" && i === 0) addBar(s, "file", -Math.min(30, 3 * s.skel));
    const lines = [];
    if (c.log) lines.push(c.log);
    if (!c.roll && c.out) lines.push(c.out);
    if (c.roll) {
      const ok = rnd(s) < rollP(s, c.roll, ctx);
      const out = ok ? c.ok : c.fail;
      const rolledText = ok ? c.outOk : c.outFail;
      if (rolledText) lines.push(rolledText);
      if (out) { applyFx(s, out.fx, ctx); if (out.log) lines.push(out.log); parts.push(out); }
    }
    const ev = s.event;
    for (const p of parts) {
      if (p.rk) { ev.rk = Math.max(ev.rk, p.rk); }
      if (p.rk && p.kind === "m") ev.kind = "m";
      if (p.own) ev.own = true;
    }
    if (ev.rk > s.rk) s.rk = ev.rk;
    if (ev.kind === "m") s.rkKind = "m";
    ev.resolved = true;
    ev.outcome = fillTpl(s, lines.join(" ") || "NOTED.", ctx);
    s.log.push(ev.outcome);
    if (ev.rk === 0 || s.ending) advance(s);
  }
  function fileReport(s, style) {
    const ev = s.event;
    const rk = ev.rk;
    s.reportsFiled += 1;
    if (style === "t") {
      addBar(s, "fatigue", 6 + (hasTrait(s, "overexplainer") ? 3 : 0));
      addBar(s, "file", 3 * rk + (ev.own ? 2 : 0) + (hasTrait(s, "overexplainer") ? 1 : 0));
    } else if (style === "b") {
      if (rnd(s) < 0.35) s.pending.push({ id: "please_elaborate", due: s.turn + 1 });
    } else if (style === "c") {
      addBar(s, "morale", 6);
      const p = clamp(0.5 + (s.prof + (hasTrait(s, "silver") ? 20 : 0) - 55) / 50, 0.1, 0.9);
      if (rnd(s) < p) { applyFx(s, { published: 1, file: 2 }); s.log.push("REPORT PUBLISHED."); }
      else { addBar(s, "file", -8); s.log.push("A chat with the Chief Pilot."); }
    } else {
      addBar(s, "fatigue", -3);
      s.skel += rk * (ev.kind === "m" ? 3 : 1);
    }
    advance(s);
  }

  // ---------------------------------------------------------------- payday
  const payBase = (s) => posInfo(s.position).base * (1 + 0.03 * Math.min(s.yearsOnScale, 15));
  const billsOf = (s) => 1300 + 350 * s.stage + 250 * s.kids + (flag(s, "commuter") ? 300 : 0) + sum(s.items.map((i) => byId(C.items, i).monthly || 0));
  const interestRate = (s) => (s.background === "secondcareer" ? 0.0025 : 0.005);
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
  function payBars(s) {
    const a = s.award, lh = posParts(s.position).fleet === "LH";
    addBar(s, "fatigue", a.fat - 10 + modSum(s, "fatPerRoster") + (lh && hasItem(s, "headset") ? -3 : 0)
      + (hasItem(s, "espresso") ? -2 : 0) + (flag(s, "commuter") ? 6 : 0));
    if (s.fatigue > 70) addBar(s, "health", -Math.floor((s.fatigue - 70) / 4) * (hasTrait(s, "iron") ? 0.7 : 1));
    if (s.fatigue < 35) addBar(s, "health", 2);
    if (s.fatigue >= 95) { addBar(s, "file", -4); addBar(s, "morale", -3); s.log.push("FATIGUE 95+: A COLLEAGUE FILED A CONCERN ABOUT YOU. FILE -4."); }
    if (lh) addBar(s, "health", -1);
    if (s.age > 50) addBar(s, "health", -1);
    if (hasItem(s, "espresso") && s.turn % 3 === 0) addBar(s, "health", -1);
    const cut = hasItem(s, "counselling") ? 0.6 : 1;
    addBar(s, "home", -(((4 - a.slots) * 3 + s.stage + 2 * s.kids) * cut) + modSum(s, "homePerRoster") - (hasTrait(s, "dog") ? 1 : 0));
    let mo = a.morale - 1 + modSum(s, "moralePerRoster") + (hasItem(s, "wheelie") ? 1 : 0) + (hasItem(s, "porsche") ? 1 : 0) + (hasTrait(s, "dog") ? 1 : 0);
    const call = { mixed: [1, 2], busy: [4, 4] }[a.reserveKind];
    if (call) { addBar(s, "home", -call[0]); mo -= call[1]; }
    if (catSen(s) < 20) mo -= 2;
    if (mo < 0 && s.background === "military") mo *= 0.75;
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
    s.log.push(C.reports.autoFileFormat.replace("{n}", (4200 + s.reportsFiled).toLocaleString("en-US")).replace("{joke}", C.jokes[idx].text));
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
  function payQueueNext(s) {
    if (rnd(s) < Math.min(0.5, 0.04 * s.skel)) s.pending.push({ id: "skeleton_surfaces", due: s.turn + 1 });
    if (s.morale <= 25) s.pending.push({ id: "low_month", due: s.turn + 1 });
  }
  function checkDivorce(s) {
    if (s.home > 0 || s.partner !== "partnered") return;
    if (s.cash > 0) s.cash = Math.round(s.cash / 2);
    s.partner = "divorced";
    s.flags.divorced = 1;
    s.home = 35;
    addBar(s, "morale", -15);
    s.log.push(C.strings.divorce);
    logOnce(s, "settlement", C.strings.divorce);
  }
  function failState(s) {
    if (s.health <= 0 || flag(s, "nondisclosure")) return hasItem(s, "insurance") ? "grounded_insured" : "grounded";
    if (s.morale <= 0) return "burnout";
    if (s.cash < -15000) return "bankrupt";
    if (s.file <= 0 || s.simFails >= 2) return "fired";
    if (s.home <= 0 && s.partner !== "partnered") return "ghost";
    return null;
  }
  function payday(s) {
    const lines = [];
    const net = payMoney(s, lines);
    payBars(s);
    payChristmas(s, lines);
    payCounters(s);
    payQueueNext(s);
    checkDivorce(s);
    s.slip = { lines, net };
    const fail = failState(s);
    if (fail) { s.ending = fail; return finish(s); }
    s.phase = "PAYSLIP";
  }

  // ---------------------------------------------------------------- PAYSLIP
  const crashIdx = (s) => { const n = C.strings.crashLines.length; return ((s.crashIdx || 0) + 1 + (cyrb53(s.seed + s.turn + "crash") % (n - 1))) % n; };
  const crashText = (s) => C.strings.crashLines[crashIdx(s)];
  const crashAdj = (s) => (hasTrait(s, "sleeper") ? 10 : 0) + (hasItem(s, "curtains") ? 10 : 0) - (hasTrait(s, "lightsleeper") ? 10 : 0);
  const crashSlots = (s) => (s.fatigue >= 60 + crashAdj(s) ? 1 : 0) + (s.fatigue >= 85 + crashAdj(s) ? 1 : 0);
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
  function closeRoster(s, pickId) {
    const crash = crashSlots(s);
    const free = Math.max(0, s.award.slots - crash);
    if (crash) { applyPick(s, "sleep", crash * 0.5); s.log.push(crashText(s)); logOnce(s, "crash", "First crash: " + crashText(s)); s.crashIdx = crashIdx(s); }
    applyPick(s, pickId, free);
    s.award = null;
    s.slip = null;
    const lastOverall = s.stage === 5 && s.turnInStage === ROSTERS[5];
    if (!lastOverall) s.turn += 1;
    if (s.turnInStage < ROSTERS[s.stage]) { s.turnInStage += 1; return enterBid(s); }
    s.phase = s.stage === 1 ? "AMBITION" : s.stage < 5 ? "SKIP" : "FLASH";
    if (s.phase !== "AMBITION") enterSkip(s);
  }
  function buyItem(s, id) {
    s.cash -= byId(C.items, id).price;
    s.items.push(id);
    if (id === "porsche") { addBar(s, "morale", 15); addBar(s, "home", -5); }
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
    const set = s.phase !== "FLASH" ? setting(id) : quit(s) ? QUIT_YEAR : setting(id);
    for (let y = 0; y < s.skipYears; y++) driftYear(s, set);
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
      if (r) out.push({ text: `${nice(k)} ${r[0]}${r[1] >= 999999 || r[1] === 100 ? "+" : "-" + r[1]}`, met: holds(s, { [k]: r }, {}) });
    }
    for (const f of rule.cond.flagsAll || []) out.push({ text: f === "atpl" ? "ATPL (1,500 H)" : f.toUpperCase(), met: flag(s, f) > 0 });
    out.push({ text: "BOARD PASSED", met: flag(s, "boss_ok:" + rule.to) > 0 });
    if (buyout(s, rule)) out.push({ text: "BUYOUT EUR 20,000 IN CASH", met: s.cash >= 20000 });
    return out;
  }
  const buyout = (s, rule) => s.background === "bonded" && rule.from.includes("X-SH-FO") && rule.to === "M-SH-FO" && s.stage <= 2;
  function crossOptions(s) {
    const opts = CROSS.filter((r) => r.from.includes(s.position)).map((r) => {
      const reqs = crossReqs(s, r);
      return { to: r.to, name: posInfo(r.to).name, reqs, legal: reqs.every((q) => q.met), effectText: r.text };
    });
    opts.push({ to: "stay", name: "Stay put", reqs: [], legal: true, effectText: "MORALE +5" });
    if (s.hours >= 5000 && flag(s, "gulf_offer")) opts.push({ to: "gulf", name: "Take the Gulf offer", reqs: [], legal: true, effectText: "Tax-free. Ends the run." });
    opts.push({ to: "quit", name: "Leave the airline", reqs: [], legal: true, effectText: "Ends your flying career: ambition missed, score -300, modest income to retirement." });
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
    if (buyout(s, rule)) s.cash -= 20000;
    s.position = rule.to;
  }
  function clearBoss(s) {
    for (const k of Object.keys(s.flags)) if (k.startsWith("boss_ok:") || k.startsWith("track:")) delete s.flags[k];
  }
  function doCross(s, to) {
    clearBoss(s);
    if (to === "gulf") { s.ending = "gulf"; return finish(s); }
    if (to === "quit") { s.flags.quit = 1; s.phase = "FLASH"; return enterSkip(s); }
    if (to === "stay") addBar(s, "morale", 5);
    else moveTo(s, CROSS.find((r) => r.to === to && r.from.includes(s.position)));
    s.stage += 1;
    s.turnInStage = 1;
    s.prep = 0;
    enterBid(s);
  }
  function changeAmbition(s, id) {
    if (s.goodwill >= 2) s.goodwill -= 2; else addBar(s, "morale", -10);
    s.ambition = id;
    s.ambChanged = true;
  }

  // ---------------------------------------------------------------- endings and score
  const netWorth = (s) => s.cash - s.debt;
  const quit = (s) => flag(s, "quit") > 0;
  function endOfRunEnding(s) {
    const pp = posParts(s.position);
    const tests = [
      ["legend", s.position === "M-LH-CPT" && s.home >= 60 && s.health >= 50 && !quit(s)],
      ["required_reading", s.published >= 4 && s.file >= 70],
      ["lh_marriage", s.position === "M-LH-CPT" && (s.home < 40 || s.partner === "divorced") && !quit(s)],
      ["senior_fo", s.position === "M-LH-FO" && catSen(s) >= 70 && s.morale >= 60 && !quit(s)],
      ["dusseldorf", pp.seat === "CPT" && pp.fleet === "SH" && !quit(s)],
      ["lifer", pp.airline === "X" && !quit(s)],
      ["dead_inside", netWorth(s) >= 400000 && s.morale < 35],
      ["happily_grounded", quit(s) && s.home >= 60],
    ];
    const hit = tests.find((t) => t[1]);
    return hit ? hit[0] : "still_flying";
  }
  function ambitionMet(s) {
    const g = s.ambition && byId(C.ambitions, s.ambition).goal;
    if (!g || quit(s) || byId(C.endings, s.ending).kind === "fail") return false;
    const pp = posParts(s.position);
    return (!g.position || s.position === g.position) && (!g.seat || pp.seat === g.seat)
      && (!g.ending || s.ending === g.ending) && (!g.homeMin || (s.home >= g.homeMin && !flag(s, "divorced")))
      && (g.debt === undefined || (s.debt === g.debt && netWorth(s) >= g.netWorthMin)) && (!g.publishedMin || s.published >= g.publishedMin);
  }
  function scoreOf(s) {
    const fail = byId(C.endings, s.ending).kind === "fail";
    return posInfo(s.position).career + Math.floor(s.hours / 50) + clamp(Math.floor(netWorth(s) / 1000), -100, 300)
      + s.home + s.health + s.morale + 25 * s.published - 10 * s.skel + (ambitionMet(s) ? 500 : 0) - (fail ? 150 : 0) - (quit(s) ? 300 : 0);
  }
  function finish(s) {
    if (!s.ending) s.ending = endOfRunEnding(s);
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
    const rank = (C.score.ranks.find((r) => r.below === null || s.score < r.below)).name;
    const stamps = C.score.stamps.filter((x) => flag(s, x.flag) > 0 || (x.flag === "ash" && s.eventLog.ash_cloud !== undefined)).map((x) => x.text);
    return {
      position: s.position, positionName: posInfo(s.position).name, finalAge: Math.floor(s.age),
      ending: { id: e.id, name: e.name, verdict }, ambition: amb ? { id: amb.id, name: amb.name, met: ambitionMet(s) } : null,
      score: s.score, rank, stamps, logbook: s.logbook.slice(0, C.score.logbookMax),
      cast: s.cast.map((m) => ({ name: m.name, att: m.att })), reportsFiled: s.reportsFiled, seed: s.seed,
    };
  }

  // ---------------------------------------------------------------- actions
  const isFlashOrSkip = (s) => s.phase === "SKIP" || s.phase === "FLASH";
  function actionsOf(s) {
    const A = [];
    const ph = s.phase;
    if (ph === "SETUP") {
      if (!s.background) for (const b of C.backgrounds) { if (!b.locked || s.unlocked.includes(b.id)) A.push({ t: "bg", id: b.id }); }
      else for (const id of s.offer.perks) A.push({ t: "trait", id });
    } else if (ph === "BID") {
      const fmax = Math.min(2, s.goodwill);
      for (const id of s.sheet) {
        if (isBlocked(s, sheetLine(s, id))) continue;
        for (let f = 0; f <= fmax; f++) A.push({ t: "bid", prefs: [id], favour: f });
      }
    } else if (ph === "MONTH" || (isFlashOrSkip(s) && s.event)) {
      const ev = s.event;
      if (!ev.resolved) {
        const ch = effectiveChoices(s, eventById(ev.id));
        ch.forEach((c, i) => { if (!choiceLock(s, c, evCtx(s))) A.push({ t: "choose", i }); });
      } else for (const r of REPORT_STYLES) A.push({ t: "report", style: r.id });
    } else if (ph === "PAYSLIP") {
      for (const it of C.items) if (!hasItem(s, it.id) && s.cash >= it.price) A.push({ t: "buy", id: it.id });
      const max = Math.min(s.cash, s.debt);
      for (const n of [...new Set([100, 1000, max])]) if (n >= 100 && n <= max) A.push({ t: "pay", amount: n });
      for (const p of C.picks) A.push({ t: "off", pick: p.id });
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
        && Number.isInteger(a.favour) && a.favour >= 0 && a.favour <= Math.min(2, s.goodwill);
    }
    if (s.phase === "PAYSLIP" && a.t === "pay") return Number.isInteger(a.amount) && a.amount >= 100 && a.amount <= Math.min(s.cash, s.debt);
    const c = canon(a);
    return actionsOf(s).some((x) => canon(x) === c);
  }

  // ---------------------------------------------------------------- act
  function apply(s, a) {
    switch (a.t) {
      case "bg": applyBackground(s, a.id); offerTraits(s); break;
      case "trait": chooseTrait(s, a.id); finishSetup(s); break;
      case "bid": doBid(s, a); break;
      case "choose": resolveChoice(s, a.i); break;
      case "report": fileReport(s, a.style); break;
      case "buy": buyItem(s, a.id); break;
      case "pay": s.cash -= a.amount; s.debt -= a.amount; break;
      case "off": closeRoster(s, a.pick); break;
      case "amb":
        if (s.phase === "AMBITION") { s.ambition = a.id; s.phase = "SKIP"; enterSkip(s); } else changeAmbition(s, a.id);
        break;
      case "cross": doCross(s, a.to); break;
      case "skip": doSkip(s, a.setting); break;
    }
  }
  function act(state, action, opts) {
    const s = structuredClone(state);
    if (!isLegal(s, action)) throw new Error("illegal: " + JSON.stringify(action) + " in " + s.phase);
    s.log = [];
    TRACE = opts && opts.debug ? [] : null;
    try { apply(s, action); } finally { var trace = TRACE; TRACE = null; }
    const out = { state: s, log: s.log };
    if (trace) out.trace = trace;
    return out;
  }
  function parseMove(str) {
    const w = str.trim().split(/\s+/);
    const n = (x) => Number(x);
    switch (w[0]) {
      case "bg": return { t: "bg", id: w[1] };
      case "trait": return { t: "trait", id: w[1] };
      case "bid": {
        const f = w.slice(1).find((x) => /^f\d$/.test(x));
        return { t: "bid", prefs: w.slice(1).filter((x) => x !== f), favour: f ? n(f[1]) : 0 };
      }
      case "c": return { t: "choose", i: n(w[1]) - 1 };
      case "r": return { t: "report", style: w[1] };
      case "buy": return { t: "buy", id: w[1] };
      case "pay": return { t: "pay", amount: n(w[1]) };
      case "off": return { t: "off", pick: w[1] };
      case "amb": return { t: "amb", id: w[1] };
      case "x": return { t: "cross", to: w[1] };
      case "skip": return { t: "skip", setting: w[1] };
      default: throw new Error("illegal: unknown move " + JSON.stringify(str));
    }
  }
  function replay(seed, opts, moves) {
    return moves.reduce((s, m) => act(s, typeof m === "string" ? parseMove(m) : m).state, newGame(seed, opts));
  }
  const isOver = (s) => s.phase === "END";

  // ---------------------------------------------------------------- views
  function headerOf(s) {
    const info = posInfo(s.position);
    const amb = s.ambition && byId(C.ambitions, s.ambition);
    return {
      month: MONTHS[s.month], year: 1 + Math.floor(monthsElapsed(s) / 12), weekday: weekdayShown(s),
      position: s.position, positionName: info.name, airline: info.airline === "X" ? "Ptarmigan Shuttle" : "Ptarmigan Airways", type: info.type,
      bars: { fatigue: s.fatigue, health: s.health, home: s.home, morale: s.morale, file: s.file },
      cash: s.cash, debt: s.debt, goodwill: s.goodwill, seniority: { n: seniorityN(s), of: info.size },
      rattle: rattle(s), ambition: amb ? { id: amb.id, name: amb.name } : null,
    };
  }
  function rollBadge(s, c, ctx) { return c.roll ? badge(rollP(s, c.roll, ctx)) : undefined; }
  function eventText(s, e) {
    const texts = [e.text].concat((e.variants || []).map((v) => v.text));
    return texts[((s.evCount || {})[e.id] - 1 || 0) % texts.length];
  }
  function eventView(s) {
    const ev = s.event, e = eventById(ev.id), ctx = evCtx(s);
    const out = { id: e.id, title: e.title, tier: e.tier, text: fillTpl(s, eventText(s, e), ctx) };
    if (ctx.member) out.cast = { name: ctx.member.name, slot: ctx.member.slot, type: ctx.member.type, att: ctx.member.att };
    if (!ev.resolved) {
      out.choices = effectiveChoices(s, e).map((c, i) => {
        const o = { i, label: fillTpl(s, c.label, ctx) + (e.id === "boss" && i === effectiveChoices(s, e).length - 1 ? " (NO BOARD: next career step stays locked until a later board)" : "") };
        const lock = choiceLock(s, c, ctx);
        if (lock) o.locked = lock;
        const b = rollBadge(s, c, ctx);
        if (b) o.badge = b;
        return o;
      });
    } else {
      out.outcome = ev.outcome;
      if (ev.rk >= 1) out.report = { rk: ev.rk, kind: ev.kind, styles: REPORT_STYLES.map((r) => ({ id: r.id, label: r.label, risk: r.risk })) };
    }
    if (e.id === "last_line_check") out.castList = s.cast.map((m) => ({ name: m.name, slot: m.slot, att: m.att }));
    return out;
  }
  function bidView(s) {
    const exact = hasTrait(s, "spreadsheet");
    const lines = s.sheet.map((id) => {
      const l = sheetLine(s, id);
      const ps = [0, 1, 2].map((k) => bidP(s, l, k, 0));
      const o = { id: l.id, name: l.name, payMult: l.payMult, fat: l.fat, slots: l.slots, morale: l.morale, tags: l.tags, xmas: isDecember(s) && l.pop < 50 && id !== "reserve" };
      if (isBlocked(s, l)) o.blocked = "FTL";
      o.badges = ps.map(badge);
      o.odds = Math.round(ps[0] * 100);
      if (exact) o.exact = ps.map((p) => Math.round(p * 100) / 100);
      return o;
    });
    return { lines, maxPrefs: 3, favourMax: Math.min(2, s.goodwill), karma: s.karma };
  }
  function slipView(s) {
    const crash = crashSlots(s);
    return {
      lines: s.slip.lines, net: s.slip.net,
      crash: { slots: crash, text: crash ? crashText(s) : "" }, free: Math.max(0, s.award.slots - crash),
      picks: C.picks.map((p) => ({ id: p.id, label: p.id === "home" && s.partner !== "partnered" ? p.singleLabel : p.label, perSlotText: p.perSlotText })),
      shop: C.items.map((i) => ({ id: i.id, name: i.name, blurb: i.blurb, price: i.price, monthly: i.monthly || 0, owned: hasItem(s, i.id), affordable: s.cash >= i.price })),
      debtMin: 900,
    };
  }
  function viewBody(s) {
    switch (s.phase) {
      case "SETUP":
        return { setup: s.background
          ? { step: "trait", perks: s.offer.perks.map((id) => byId(C.traits, id)).map((t) => ({ id: t.id, name: t.name, blurb: t.blurb })), quirk: (({ id, name, blurb }) => ({ id, name, blurb }))(byId(C.traits, s.offer.quirk)) }
          : { step: "background", backgrounds: C.backgrounds.map((b) => ({ id: b.id, name: b.name, blurb: b.blurb, locked: !!b.locked && !s.unlocked.includes(b.id), unlockHint: b.unlockHint || null })) } };
      case "BID": return { bid: bidView(s) };
      case "MONTH": return { month: { award: { id: s.award.id, name: s.award.name, reserveText: s.award.reserveText }, queueLeft: s.queue.length, event: eventView(s) } };
      case "PAYSLIP": return { payslip: slipView(s) };
      case "AMBITION": return { ambition: { options: C.ambitions.map((a) => ({ id: a.id, name: a.name, blurb: a.blurb, payoff: "+" + C.score.ambitionBonus + " SCORE IF MET AT RETIREMENT. QUITTING MISSES IT." })), current: s.ambition, scoreNote: "Score = career rank + hours + net worth + home + health + morale + published reports - skeletons + ambition bonus." } };
      case "SKIP": case "FLASH": {
        const flash = s.phase === "FLASH";
        const settings = flash
          ? (quit(s) ? [{ id: "home", label: "Coast to retirement", perYearText: "A modest non-aviation income (+6k a year, no flying hours)." }]
            : [{ id: "grind", label: "Keep grinding", perYearText: setting("grind").perYearText + ". Net worth points cap at 300, so this is for the ending, not the score." },
              { id: "home", label: "Wind down", perYearText: setting("home").perYearText }])
          : C.skipSettings.map((x) => ({ id: x.id, label: x.label, perYearText: x.perYearText }));
        const k = { years: s.skipYears, flash, settings };
        if (s.event) k.event = eventView(s);
        return { skip: k };
      }
      case "CROSSROADS": {
        const k = { options: crossOptions(s) };
        if (!s.ambChanged) k.ambitionChange = { cost: s.goodwill >= 2 ? "GW -2" : "MORALE -10", options: C.ambitions.filter((a) => a.id !== s.ambition).map((a) => ({ id: a.id, name: a.name })) };
        return { crossroads: k };
      }
      default: return { end: result(s) };
    }
  }
  const WARN_AT = { health: 25, morale: 25, home: 30, file: 25 };
  function warningsOf(s) {
    const w = [];
    const single = s.partner !== "partnered";
    if (s.health <= WARN_AT.health) w.push(`HEALTH ${s.health}: the Class 1 doctor has started using your first name. At 0 your medical is suspended.`);
    if (s.morale <= WARN_AT.morale) w.push(`MORALE ${s.morale}: you have drafted a resignation PA. At 0 you read it out.`);
    if (s.home <= WARN_AT.home) w.push(single ? `HOME ${s.home}: reception knows your name and nobody else does. At 0 you are a Ghost.` : `HOME ${s.home}: your partner has started a spreadsheet. At 0 comes The Settlement.`);
    if (s.file <= WARN_AT.file) w.push(`FILE ${s.file}: HR has bought a bigger folder. At 0 your badge stops opening doors.`);
    if (s.cash < -6000) w.push(`CASH ${money(s.cash)}: the bank is calling. Below -€15,000 it stops calling.`);
    if (s.simFails === 1) w.push("SIM: one failed check on record. A second one ends your employment.");
    if (s.fatigue >= 90) w.push(`FATIGUE ${s.fatigue}: you are one coffee from a very long sleep. At 95 colleagues file concerns.`);
    if (flag(s, "med_concealed")) w.push("MEDICAL: you left things out. Each Class 1 renewal now risks a licence offence.");
    return w;
  }
  function getView(s) {
    return Object.assign({
      v: 1, phase: s.phase, seed: s.seed, absurdity: s.absurdity, turn: Math.min(s.turn, 23), stage: s.stage,
      turnInStage: s.turnInStage, rostersInStage: ROSTERS[s.stage], header: headerOf(s), warnings: s.phase === "END" ? [] : warningsOf(s), log: s.log.slice(), actions: actionsOf(s),
    }, viewBody(s));
  }

  const PilotEngine = { newGame, getView, act, isOver, result, parseMove, replay, cyrb53, _internals: { payday, advance, buildQueue, finish, catSen, enterBid, crashSlots, drawEvent, CROSS } };
  typeof module === "object" ? (module.exports = PilotEngine) : (globalThis.PilotEngine = PilotEngine);
})();
