/* Pilot Life v2 rules: the closed Condition/Effect language. Pure except applyFx, which writes the state it is given. */
(function () {
  "use strict";
  const R = typeof module === "object" && module.exports ? require("./rng.js") : globalThis.PL2.rng;

  const BURNERS = ["rest", "home", "friends", "file"];
  const LIFE = ["home", "friends"];
  const METER_MAX = 100;
  /** The job meters that end the run at 0, in the order checked, and the cause each one gives. */
  const ENDERS = { rest: "grounded", file: "released", morale: "burnout" };
  const CAUSES = [...Object.values(ENDERS), "retired"];
  const BALANCE = [...BURNERS, "morale"];
  const METERS = [...BALANCE, "career"];
  const RANGE_KEYS = [...METERS, "seniority", "skill", "years"];
  const FX_KEYS = [...METERS, ..."seniority skill regard flag unflag plant check".split(" ")];
  const NAME = Object.fromEntries([["rest", "REST"], ["home", "HOME"], ["friends", "FRIENDS"], ["file", "FILE"], ["morale", "MORALE"], ["career", "CAREER"], ["seniority", "SENIORITY"], ["skill", "SKILL"], ["years", "YEARS"]]);

  const inRange = (v, [lo, hi]) => v >= lo && v <= hi;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  const perksActive = (s) => BURNERS.filter((b) => !s.out[b] && s.perks[b] && s.meters[b] >= s.perks[b].threshold);

  const rawVal = (s, k) => (k in s.meters ? s.meters[k] : s[k]);
  const strongest = (s) => BALANCE.reduce((best, m) => (s.meters[m] > s.meters[best] ? m : best), BALANCE[0]);

  function holds(s, c) {
    if (!c) return true;
    for (const k of RANGE_KEYS) if (c[k] && !inRange(rawVal(s, k), c[k])) return false;
    if (c.level && !c.level.includes(s.level)) return false;
    if (c.route && !(s.roster && c.route.includes(s.roster.route))) return false;
    if (c.background && !c.background.includes(s.background)) return false;
    if (c.homeSetup && !c.homeSetup.includes(s.homeSetup)) return false;
    if (c.flags && !c.flags.every((f) => s.flags[f])) return false;
    if (c.noFlags && c.noFlags.some((f) => s.flags[f])) return false;
    if (c.out && !c.out.every((b) => s.out[b])) return false;
    if (c.notOut && c.notOut.some((b) => s.out[b])) return false;
    if (c.perk && !c.perk.every((b) => perksActive(s).includes(b))) return false;
    if (c.regard) for (const [role, r] of Object.entries(c.regard)) if (!inRange((s.regard[s.cast[role]] || 0), r)) return false;
    if (c.strongest && strongest(s) !== c.strongest) return false;
    if (c.absurdity !== undefined && s.absurdity < c.absurdity) return false;
    if (c.any && !c.any.some((a) => holds(s, a))) return false;
    return true;
  }

  /** True when the condition reads HOME or FRIENDS while that burner is out: such an option is hidden, not locked. */
  function readsOut(s, c) {
    if (!c) return false;
    if (LIFE.some((b) => c[b] && s.out[b])) return true;
    if (c.perk && c.perk.some((b) => s.out[b])) return true;
    return !!(c.any && c.any.length && c.any.every((a) => readsOut(s, a)));
  }

  const rng = (r) => (r[0] === r[1] ? `${r[0]}` : r[1] >= 100 ? `${r[0]}+` : r[0] <= 0 ? `up to ${r[1]}` : `${r[0]}-${r[1]}`);
  const words = (id) => String(id).replace(/_/g, " ");
  const or = (ids) => ids.map(words).join(" or ");
  const LOCK_TEXT = {
    ...Object.fromEntries(RANGE_KEYS.map((k) => [k, (v) => `${NAME[k]} ${rng(v)}`])),
    level: (v) => "rank " + or(v),
    route: (v) => "a " + or(v) + " roster",
    background: (v) => "a " + or(v) + " background",
    homeSetup: (v) => "a " + or(v) + " home",
    flags: (v) => v.map(words).join(", "),
    noFlags: (v) => v.map((f) => "no " + words(f)).join(", "),
    out: (v) => v.map((b) => `${NAME[b]} gone`).join(", "),
    notOut: (v) => v.map((b) => `${NAME[b]} still in play`).join(", "),
    perk: (v) => v.map((b) => `the ${NAME[b]} perk`).join(", "),
    regard: (v) => Object.entries(v).map(([r, x]) => `${words(r)} regard ${rng(x)}`).join(", "),
    strongest: (v) => `${NAME[v]} as your strongest meter`,
    absurdity: (v, T) => { const ls = T.absurdity.levels, i = ls.findIndex((l) => l.id === v); return `the ${ls[i].name} setting${i < ls.length - 1 ? " or wilder" : ""}`; },
    any: (v, T) => v.map((a) => phrases(a, T)).join(" or "),
  };
  const COND_KEYS = Object.keys(LOCK_TEXT);
  const phrases = (c, T) => Object.keys(c).map((k) => LOCK_TEXT[k](c[k], T)).join(", ");
  const lockedText = (c, T) => "Needs " + phrases(c, T);

  /** Writes meters, seniority, skill, regard, flags and planted on `s`. ctx: { skillMult, seniorityMax }. Returns trace lines. */
  function applyFx(s, fx, ctx = {}) {
    const trace = [];
    for (const m of METERS) {
      if (!fx[m] || s.out[m]) continue;
      s.meters[m] += fx[m];
      trace.push(`${m} ${fx[m] > 0 ? "+" : ""}${fx[m]}`);
    }
    if (fx.seniority) { s.seniority += fx.seniority; trace.push(`seniority ${fx.seniority > 0 ? "+" : ""}${fx.seniority}`); }
    if (fx.skill) s.skill += fx.skill > 0 ? fx.skill * (ctx.skillMult || 1) : fx.skill;
    for (const [role, d] of Object.entries(fx.regard || {})) {
      const id = s.cast[role];
      if (id) s.regard[id] = (s.regard[id] || 0) + d;
    }
    for (const f of fx.flag || []) s.flags[f] = true;
    for (const f of fx.unflag || []) delete s.flags[f];
    if (fx.plant) { const [lo, hi] = fx.plant.in; s.planted.push({ card: fx.plant.card, dueTrip: s.trip + (lo === hi ? lo : R.int(s, lo, hi)) }); }
    for (const m of METERS) s.meters[m] = Math.round(clamp(s.meters[m], 0, m === "morale" ? s.moraleCap : METER_MAX));
    s.seniority = Math.round(clamp(s.seniority, 0, ctx.seniorityMax === undefined ? Infinity : ctx.seniorityMax));
    s.skill = Math.max(0, s.skill);
    return trace;
  }

  /** Preview dots (1-3) for each header meter an effect moves, from tuning.dots = [smallMax, mediumMax]. */
  function previewOf(fx, tuning) {
    const [a, b] = tuning.dots;
    const dots = {};
    for (const m of METERS) if (fx[m]) dots[m] = Math.abs(fx[m]) <= a ? 1 : Math.abs(fx[m]) <= b ? 2 : 3;
    return dots;
  }

  /** Fills `{role.name}`, `{role.blurb}`, `{route}` and `{priority}`, capitalised where a sentence starts. Unknown slots stay as written. */
  function fillText(s, text, content) {
    const atStart = (str, at) => /(^|[.!?]["')]?\s+)["'(]?$/.test(str.slice(0, at));
    return String(text).replace(/\{(\w+)(?:\.(name|blurb))?\}/g, (whole, a, b, at, str) => {
      const v = slot(whole, a, b);
      return v !== whole && atStart(str, at) ? v.charAt(0).toUpperCase() + v.slice(1) : v;
    });
    function slot(whole, a, b) {
      if (b) {
        const id = s.cast[a], c = id && content.cast.find((x) => x.id === id);
        return c ? c[b] : whole;
      }
      if (a === "route" && s.roster) return (content.ladder.routes.find((r) => r.id === s.roster.route) || { name: s.roster.route }).name;
      if (a === "priority" && s.roster) return (content.ladder.priorities.find((p) => p.id === s.roster.priority) || { name: s.roster.priority }).name;
      return whole;
    }
  }

  /** What settling `s` does, without writing it: the life burners that go out now and the run-ending cause, if any.
   *  Each burner going out lowers the MORALE cap by out.capDrop, then takes out.moraleHit off MORALE. */
  function settle(s, T) {
    const outs = LIFE.filter((b) => !s.out[b] && s.meters[b] <= 0);
    let cap = s.moraleCap, morale = s.meters.morale;
    for (let k = 0; k < outs.length; k++) { cap = Math.max(0, cap - T.out.capDrop); morale = Math.round(clamp(morale - T.out.moraleHit, 0, cap)); }
    const ender = Object.keys(ENDERS).find((m) => (m === "morale" ? morale : s.meters[m]) <= 0);
    return { outs, cause: ender ? ENDERS[ender] : null };
  }

  function bidOdds(s, tuning, route) {
    if (route.id === "reserve") return 1;
    const b = tuning.bid, bonus = perksActive(s).includes("file") ? s.perks.file.bidBonus : 0;
    return clamp(b.base + s.seniority * b.perSeniority + s.meters.file * b.perFile + bonus + (route.oddsAdj || 0), b.min, b.max);
  }
  const passOdds = (s, tuning, score) => { const c = tuning.check; return clamp(c.base + (s.skill + score - c.pivot) * c.perPoint, c.min, c.max); };
  /** First label in tuning.oddsLabels (highest `min` first) whose min the chance reaches. */
  const oddsLabel = (p, tuning) => tuning.oddsLabels.find((l) => p >= l.min).label;

  const api = { bidOdds, passOdds, oddsLabel, settle, ENDERS, CAUSES, BURNERS, LIFE, METER_MAX, BALANCE, METERS, RANGE_KEYS, COND_KEYS, FX_KEYS, NAME, clamp, perksActive, strongest, holds, readsOut, lockedText, applyFx, previewOf, fillText };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).rules = api;
})();
