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
  const FX_KEYS = [...METERS, ..."seniority skill regard flag unflag plant check endTrip retire".split(" ")];
  const NAME = Object.fromEntries([["rest", "REST"], ["home", "HOME"], ["friends", "FRIENDS"], ["file", "FILE"], ["morale", "MORALE"], ["career", "CAREER"], ["check", "CHECK"], ["seniority", "SENIORITY"], ["skill", "SKILL"], ["years", "YEARS"]]);

  const inRange = (v, [lo, hi]) => v >= lo && v <= hi;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  const perksActive = (s) => BURNERS.filter((b) => !s.out[b] && s.perks[b] && s.meters[b] >= s.perks[b].threshold);

  const rawVal = (s, k) => (k in s.meters ? s.meters[k] : s[k]);
  const strongest = (s) => BALANCE.reduce((best, m) => (s.meters[m] > s.meters[best] ? m : best), BALANCE[0]);

  /** Cast members of `role` who can appear at `level` in the airline `base`. An entry without `levels` or `bases` fits any. */
  const castFor = (content, role, level, base) => content.cast.filter((c) => c.role === role && (!c.levels || c.levels.includes(level)) && (!c.bases || c.bases.includes(base)));

  /** The bases a player may pick: every base not marked `hidden` (content that ships before its airline is offered). */
  const offeredBases = (content) => content.setup.bases.filter((b) => !b.hidden);
  /** The fixed facts of the airline `id` that conditions read: `{ base, region }`. */
  const atBase = (content, id) => ({ base: id, region: content.setup.bases.find((b) => b.id === id).region });
  /** `cond` cut down to `keys`, so a state that carries only those keys can test it. */
  const only = (cond, keys) => Object.fromEntries(keys.filter((k) => cond && k in cond).map((k) => [k, cond[k]]));
  const holds = (s, c) => !c || Object.entries(c).every(([k, v]) => COND[k].test(s, v));
  /** The route the roster flies at the pilot's level: its own when the level allows it, else the first route the level
   *  flies (an A350 move turns a short-haul roster into long haul until the next bid). */
  const routeAt = (routes, s) => (routes.find((r) => r.id === s.roster.route && holds(s, r.when)) || routes.find((r) => holds(s, r.when))).id;

  /** True when the condition reads HOME or FRIENDS while that burner is out: such an option is hidden, not locked. */
  function readsOut(s, c) {
    if (!c) return false;
    if (LIFE.some((b) => c[b] && s.out[b])) return true;
    if (c.perk && c.perk.some((b) => s.out[b])) return true;
    return !!(c.any && c.any.length && c.any.every((a) => readsOut(s, a)));
  }

  /** True when no state this run can reach meets the condition: it reads an out burner or fails a setup key. Such an option is hidden, not locked. */
  function neverHolds(s, c) {
    if (!c) return false;
    if (readsOut(s, c) || SETUP_KEYS.some((k) => k in c && !COND[k].test(s, c[k]))) return true;
    return !!(c.any && c.any.length && c.any.every((a) => neverHolds(s, a)));
  }

  const rng = (r) => (r[0] === r[1] ? `${r[0]}` : r[1] >= 100 ? `${r[0]}+` : r[0] <= 0 ? `up to ${r[1]}` : `${r[0]}-${r[1]}`);
  const words = (id) => String(id).replace(/_/g, " ");
  const or = (ids) => ids.map(words).join(" or ");
  const rangeOk = (r) => Array.isArray(r) && r.length === 2 && r.every(Number.isFinite) && r[0] <= r[1];
  const known = (kind) => (v, ref) => v.filter((x) => !ref[kind].includes(x)).map((x) => `unknown ${kind} ${x}`);
  const burnersOnly = (k) => (v) => v.filter((b) => !BURNERS.includes(b)).map((b) => `${k} needs a burner, got ${b}`);
  const none = () => [];
  const range = (k) => ({ test: (s, v) => inRange(rawVal(s, k), v), text: (v) => `${NAME[k]} ${rng(v)}`, check: (v) => (rangeOk(v) ? [] : [`bad range for ${k}`]) });
  /** The condition language, one entry per key: `test` decides it on a state, `text` says what a locked option needs,
   *  and `check(v, ref)` lists lint problems, where `ref` holds the content ids and `sub(cond, i)` lints a nested condition. */
  const COND = {
    ...Object.fromEntries(RANGE_KEYS.map((k) => [k, range(k)])),
    level: { test: (s, v) => v.includes(s.level), text: (v) => "rank " + or(v), check: known("level") },
    route: { test: (s, v) => !!s.roster && v.includes(s.roster.route), text: (v) => "a " + or(v) + " roster", check: known("route") },
    background: { fixed: true, test: (s, v) => v.includes(s.background), text: (v) => "a " + or(v) + " background", check: known("background") },
    homeSetup: { fixed: true, test: (s, v) => v.includes(s.homeSetup), text: (v) => "a " + or(v) + " home", check: known("homeSetup") },
    region: { fixed: true, test: (s, v) => v.includes(s.region), text: (v) => "a " + or(v) + " region", check: known("region") },
    base: { fixed: true, test: (s, v) => v.includes(s.base), text: (v) => "a " + or(v) + " airline", check: known("base") },
    flags: { test: (s, v) => v.every((f) => s.flags[f]), text: (v) => v.map(words).join(", "), check: none },
    noFlags: { test: (s, v) => !v.some((f) => s.flags[f]), text: (v) => v.map((f) => "no " + words(f)).join(", "), check: none },
    out: { test: (s, v) => v.every((b) => s.out[b]), text: (v) => v.map((b) => `${NAME[b]} gone`).join(", "), check: burnersOnly("out") },
    notOut: { test: (s, v) => !v.some((b) => s.out[b]), text: (v) => v.map((b) => `${NAME[b]} still in play`).join(", "), check: burnersOnly("notOut") },
    perk: { test: (s, v) => v.every((b) => perksActive(s).includes(b)), text: (v) => v.map((b) => `the ${NAME[b]} perk`).join(", "), check: burnersOnly("perk") },
    regard: {
      test: (s, v) => Object.entries(v).every(([role, r]) => inRange(s.regard[s.cast[role]] || 0, r)),
      text: (v) => Object.entries(v).map(([r, x]) => `${words(r)} regard ${rng(x)}`).join(", "),
      check: (v, ref) => Object.entries(v).flatMap(([r, rg]) => [...(ref.role.includes(r) ? [] : [`unknown role ${r}`]), ...(rangeOk(rg) ? [] : [`bad regard range for ${r}`])]),
    },
    strongest: { test: (s, v) => strongest(s) === v, text: (v) => `${NAME[v]} as your strongest meter`, check: (v) => (BALANCE.includes(v) ? [] : [`unknown strongest ${v}`]) },
    absurdity: {
      fixed: true,
      test: (s, v) => s.absurdity >= v,
      text: (v, T) => { const ls = T.absurdity.levels, i = ls.findIndex((l) => l.id === v); return `the ${ls[i].name} setting${i < ls.length - 1 ? " or wilder" : ""}`; },
      check: (v, ref) => (ref.absurdity.includes(v) ? [] : [`unknown absurdity level ${v}`]),
    },
    any: {
      test: (s, v) => v.some((a) => holds(s, a)),
      text: (v, T) => v.map((a) => phrases(a, T)).join(" or "),
      check: (v, ref) => (v.length ? v.flatMap((a, i) => ref.sub(a, i)) : ["empty `any` (it can never hold and has no lock text)"]),
    },
  };
  /** Condition keys fixed once setup is done: the run can never change their answer. */
  const SETUP_KEYS = Object.keys(COND).filter((k) => COND[k].fixed);
  const COND_KEYS = Object.keys(COND);
  const phrases = (c, T) => Object.keys(c).map((k) => COND[k].text(c[k], T)).join(", ");
  const lockedText = (c, T) => "Needs " + phrases(c, T);

  /** Plants `card` due at `dueTrip` unless that card is already pending, so one callback never plays twice. */
  function plantOnce(s, card, dueTrip) {
    if (!s.planted.some((p) => p.card === card)) s.planted.push({ card, dueTrip });
  }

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
    if (fx.plant) { const [lo, hi] = fx.plant.in; plantOnce(s, fx.plant.card, s.trip + (lo === hi ? lo : R.int(s, lo, hi))); }
    for (const m of METERS) s.meters[m] = Math.round(clamp(s.meters[m], 0, m === "morale" ? s.moraleCap : METER_MAX));
    s.seniority = Math.round(clamp(s.seniority, 0, ctx.seniorityMax === undefined ? Infinity : ctx.seniorityMax));
    s.skill = Math.max(0, s.skill);
    return trace;
  }

  /** `fx` with its balance-meter deltas times k and its CAREER delta times kCareer, rounded half away from zero;
   *  a non-zero delta keeps its sign and at least 1. */
  function scaleFx(fx, k, kCareer) {
    if (k === 1 && kCareer === 1) return fx;
    const out = { ...fx };
    for (const m of METERS) if (fx[m]) out[m] = Math.sign(fx[m]) * Math.max(1, Math.round(Math.abs(fx[m]) * (m === "career" ? kCareer : k)));
    return out;
  }

  /** Preview dots (1-3) for each header meter and for seniority an effect moves, from tuning.dots = [smallMax, mediumMax]. */
  const dotsFor = (delta, [a, b]) => (Math.abs(delta) <= a ? 1 : Math.abs(delta) <= b ? 2 : 3);
  const signed = (d) => (d > 0 ? "+" : "") + d;
  /** How a meter's dots read: signed ones are ▲/▼ (tone good/bad, word gain/loss), unsigned ones show `plain` with no tone or word. */
  const dotGlyph = (n, sign, plain) => (sign ? { text: (sign > 0 ? "▲" : "▼").repeat(n), tone: sign > 0 ? "good" : "bad", word: sign > 0 ? "gain" : "loss" } : { text: plain, tone: null, word: "" });
  function previewOf(fx, tuning) {
    const dots = {};
    for (const m of [...METERS, "seniority"]) if (fx[m]) dots[m] = dotsFor(fx[m], tuning.dots);
    return dots;
  }

  const nameOf = (list, id) => (list.find((x) => x.id === id) || { name: id }).name;
  const baseOf = (s, content) => content.setup.bases.find((x) => x.id === s.base);
  /** A cast entry as the run's airline names it: `base.names[id]` replaces its name. */
  const castEntry = (s, content, id) => {
    const c = content.cast.find((x) => x.id === id), n = c && baseOf(s, content)?.names?.[id];
    return n ? { ...c, name: n } : c;
  };
  /** The cast member bound to `role` in this run, as the run's airline names them; undefined when the role is unbound. */
  const castOf = (s, content, role) => s.cast[role] && castEntry(s, content, s.cast[role]);
  /** The per-base text slots: a string field of every `setup.bases` entry, named `{field}` in cards, lines, endings and the ladder. Each name says the role the place plays:
   *  enRouteCity is a big city on the way to the Alps (a stag party flies over it); medicalDiversion a city to divert to for a medical case; wineAlternate an alternate with a river and a wine list;
   *  stormCity a city with storms near it; marinaCity a coastal layover with a marina and an ATC centre; sunnyTurn a sunny short turn; drabNightstop a dull nightstop, set against Cape Town;
   *  mealLegOrigin the city a crew eats a tray meal after, before Geneva; capital the capital; demonym fills "{demonym} air traffic control"; memoGreeting opens a company memo. */
  const BASE_SLOTS = ["enRouteCity", "medicalDiversion", "wineAlternate", "stormCity", "marinaCity", "sunnyTurn", "drabNightstop", "mealLegOrigin", "capital", "demonym", "memoGreeting"];
  /** The non-role text slots, `{name}` -> value or undefined (slot stays as written). Lint reads the keys. */
  const SLOTS = {
    ...Object.fromEntries(BASE_SLOTS.map((k) => [k, (s, c) => baseOf(s, c)[k]])),
    route: (s, c) => s.roster && nameOf(c.ladder.routes, s.roster.route),
    priority: (s, c) => s.roster && nameOf(c.ladder.priorities, s.roster.priority),
    airline: (s, c) => baseOf(s, c).name,
    sister: (s, c) => baseOf(s, c).sister,
  };

  /** Fills `{role.name}`, `{role.blurb}` and the SLOTS (`{route}`, `{priority}`, `{airline}` the run's base name, `{sister}` its low-cost sister), capitalised where a sentence starts. Unknown slots stay as written; a missing text gives "". */
  function fillText(s, text, content) {
    if (text == null) return "";
    const atStart = (str, at) => /(^|[.!?]["')]?\s+)["'(]?$/.test(str.slice(0, at));
    return String(text).replace(/\{(\w+)(?:\.(name|blurb))?\}/g, (whole, a, b, at, str) => {
      const v = slot(whole, a, b);
      return v !== whole && atStart(str, at) ? v.charAt(0).toUpperCase() + v.slice(1) : v;
    });
    function slot(whole, a, b) {
      if (b) {
        const c = castOf(s, content, a);
        return c ? c[b] : whole;
      }
      return (Object.hasOwn(SLOTS, a) && SLOTS[a](s, content)) || whole;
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
  const oddsLabel = (p, tuning) => { const { id, label } = tuning.oddsLabels.find((l) => p >= l.min); return { id, label }; };

  /** True once the run's age reaches retirement age, which retires it at trip end before any crossroads. */
  const atRetireAge = (s, T) => s.startAge + s.years >= T.retireAge;
  /** The seniority a run has after the next trip-end step, before any card changes it. */
  const seniorityAfterTrip = (s, T) => clamp(s.seniority + T.seniorityPerTrip, 0, T.seniorityMax);
  /** The CAREER a trip-end step adds at `seniority` (the value after that step's own seniority gain). */
  const careerGain = (seniority, T) => T.careerPerTrip + seniority * T.careerFromSeniority;

  const api = { atRetireAge, seniorityAfterTrip, careerGain, signed, dotGlyph, COND, rangeOk, castFor, offeredBases, atBase, only, BASE_SLOTS, bidOdds, passOdds, oddsLabel, settle, dotsFor, ENDERS, CAUSES, BURNERS, LIFE, METER_MAX, BALANCE, METERS, RANGE_KEYS, COND_KEYS, FX_KEYS, NAME, clamp, perksActive, strongest, holds, routeAt, readsOut, neverHolds, lockedText, applyFx, plantOnce, scaleFx, previewOf, fillText, castOf, nameOf, SLOTS };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).rules = api;
})();
