/* Pilot Life format: the closed condition/effect vocabulary content may use, and the interpreter for it. */
(function () {
  "use strict";
  const C = typeof module === "object" && module.exports ? require("./content.js") : globalThis.PILOT_CONTENT;

  const BARS = ["fatigue", "health", "home", "morale", "file"];
  const RANGE_KEYS = ["fatigue", "health", "home", "morale", "file", "prof", "goodwill", "cash", "debt", "kids", "coSen", "catSen", "hours", "age", "skel", "published", "slots", "att", "simFails", "netWorth", "checkIn", "prep"];
  const COND_KEYS = RANGE_KEYS.concat("position award fleet seat airline months stageMin stageMax partner flagsAll flagsNone items trait absMin never".split(" "));
  const FX_KEYS = "fatigue health home morale file prof goodwill cash debt assets kids published skel fileFromSkel prep karma simFails att flag unflag follow mod item set end".split(" ");
  const MOD_KEYS = "payMult cashPerRoster homePerRoster fatPerRoster moralePerRoster popAdj crashAdj healthLoss homeDecay bills lhFatPerRoster thoroughFat thoroughFile creativeProf goodwillPerStage".split(" ");
  const RULE_KEYS = "moraleFloor buyout moraleLossMult reserveP interest bidP bossP stageLineCheck".split(" ");

  // ---------------------------------------------------------------- small helpers
  // Cosmetic picks come from the seed's hash, never the game RNG, so they cannot disturb a replay.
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
  const hashPick = (key, arr) => arr[cyrb53(key) % arr.length];
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const byId = (list, id) => list.find((x) => x.id === id);
  const posParts = (p) => { const [airline, fleet, seat] = p.split("-"); return { airline, fleet, seat }; };
  const posInfo = (p) => C.positions.find((x) => x.id === p);
  const hasItem = (s, id) => s.items.includes(id);
  const hasTrait = (s, id) => s.traits.includes(id);
  const flag = (s, k) => s.flags[k] || 0;
  const castBy = (s, slot, type) => s.cast.filter((m) => m.slot === slot && (!type || m.type === type));
  function catSen(s) {
    const fl = posInfo(s.position).floor;
    return clamp(((s.coSen - fl) / (100 - fl)) * 100, 0, 100);
  }
  const netWorth = (s) => s.cash - s.debt + (s.assets || 0);

  // A background's rule, or the default when it has none.
  function rule(s, key, dflt) {
    const bg = s.background && byId(C.backgrounds, s.background);
    return bg && bg.rules && bg.rules[key] !== undefined ? bg.rules[key] : dflt;
  }
  // Timed mods plus the static mods of traits, items and flags the player holds.
  function modSum(s, key) {
    let v = sum(s.mods.filter((m) => m.key === key).map((m) => m.v));
    for (const id of s.traits) v += (byId(C.traits, id).mods || {})[key] || 0;
    for (const id of s.items) v += (byId(C.items, id).mods || {})[key] || 0;
    for (const f of Object.keys(s.flags)) if (s.flags[f] > 0) v += ((C.flagMods || {})[f] || {})[key] || 0;
    return v;
  }

  // ---------------------------------------------------------------- conditions
  function rangeValue(s, key, ctx) {
    if (key === "catSen") return catSen(s);
    if (key === "netWorth") return netWorth(s);
    if (key === "checkIn") return Math.max(0, s.simDue - s.turn);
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
    if (c.award && !(s.award && c.award.includes(s.award.id))) return "award";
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
  // A condition is an object (all keys must hold) or an array of objects (any may hold).
  const holds = (s, c, ctx) => (Array.isArray(c) ? c.some((x) => failedCond(s, x, ctx) === null) : failedCond(s, c, ctx) === null);
  const JARGON = { COSEN: "SENIORITY SCORE", CATSEN: "FLEET SENIORITY SCORE", ABSMIN: "ABSURDITY SETTING", FILE: "FILE", PROF: "PROFICIENCY", GOODWILL: "GOODWILL", SKEL: "SKELETONS" };
  const nice = (k) => JARGON[k.toUpperCase()] || k.toUpperCase();
  function lockedText(key, c) {
    if (key === "never") return C.strings.mainframe;
    const r = c[key];
    if (RANGE_KEYS.includes(key)) return `NEEDS ${nice(key)} ${r[0]}${r[1] >= 99999 ? "+" : "-" + r[1]}`;
    return `NEEDS ${nice(key)} ${JSON.stringify(r).replace(/["\[\]]/g, "")}`;
  }

  // ---------------------------------------------------------------- effects
  const tracer = { log: null };
  // s.guard (set per action by the engine) marks bars and cash that began the action above their warning line: they may not fall to the fail line within it.
  function setBar(s, k, v) {
    const lo = Math.max(k === "morale" ? rule(s, "moraleFloor", 0) : 0, s.guard && s.guard[k] ? 1 : 0);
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
  const familyOf = (id) => C.families.find((f) => f.id === id) || C.families[0];
  const NAME_RE = /\{(main|low|MAIN|LOW|lang|bye)\}/;
  const fillNames = (famId, str) => {
    const f = familyOf(famId);
    return str.replace(new RegExp(NAME_RE, "g"), (m, k) => (k === k.toUpperCase() ? f[k.toLowerCase()].toUpperCase() : f[k]));
  };
  const fillNamesDeep = (famId, x) => typeof x === "string" ? fillNames(famId, x) : Array.isArray(x) ? x.map((y) => fillNamesDeep(famId, y))
    : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fillNamesDeep(famId, v)])) : x;
  function logOnce(s, key, line) {
    if (flag(s, "lb:" + key)) return;
    s.flags["lb:" + key] = 1;
    s.logbook.push(line);
  }
  function queueFollow(s, f) {
    if (f.in === 0) s.queue.unshift(f.id);
    else s.pending.push({ id: f.id, due: s.turn + f.in });
  }
  function applyFx(s, fx, ctx) {
    if (!fx) return;
    if (tracer.log) tracer.log.push(JSON.stringify(fx));
    for (const k of BARS) if (fx[k]) addBar(s, k, fx[k]);
    if (fx.prof) s.prof = clamp(Math.round(s.prof + fx.prof), 0, 100);
    if (fx.goodwill) s.goodwill = clamp(s.goodwill + fx.goodwill, 0, 6);
    if (fx.cash) s.cash = Math.round(s.cash + fx.cash);
    if (fx.debt) s.debt = Math.max(0, Math.round(s.debt + fx.debt));
    if (fx.assets) s.assets = (s.assets || 0) + fx.assets;
    if (fx.kids) s.kids = clamp(s.kids + fx.kids, 0, 3);
    if (fx.published) { s.published = Math.max(0, s.published + fx.published); logOnce(s, "pub", "First report published: " + (s.lastEvent || "untitled") + "."); }
    if (fx.fileFromSkel) addBar(s, "file", -Math.min(30, fx.fileFromSkel * s.skel));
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

  const PilotFormat = {
    BARS, RANGE_KEYS, COND_KEYS, FX_KEYS, MOD_KEYS, RULE_KEYS,
    clamp, sum, byId, posParts, posInfo, hasItem, hasTrait, flag, castBy, catSen, netWorth, rule, modSum,
    rangeValue, failedCond, holds, nice, lockedText, tracer, cyrb53, hashPick, setBar, addBar, fillTpl, familyOf, fillNames, fillNamesDeep, NAME_RE, logOnce, queueFollow, applyFx,
  };
  typeof module === "object" ? (module.exports = PilotFormat) : (globalThis.PilotFormat = PilotFormat);
})();
