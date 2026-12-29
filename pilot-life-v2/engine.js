/* Pilot Life v2 engine: one reducer over a phase union. `createEngine(content)` never imports content. */
(function () {
  "use strict";
  const node = typeof module === "object" && module.exports;
  const R = node ? require("./rng.js") : globalThis.PL2.rng;
  const U = node ? require("./rules.js") : globalThis.PL2.rules;
  const M = node ? require("./moves.js") : globalThis.PL2.moves;
  const V = node ? require("./view.js") : globalThis.PL2.view;
  const { BEATS } = V;
  const dropped = (v) => v === undefined || typeof v === "function" || typeof v === "symbol";
  /** Deep-copies plain data exactly as JSON.parse(JSON.stringify(x)) would, without the string round trip: undefined, function and symbol values
   *  leave objects and turn null in arrays, non-finite numbers turn null, -0 turns 0. Saves and replays depend on that equality (test-engine.js). */
  function clone(x) {
    if (typeof x === "number") return Number.isFinite(x) ? (x === 0 ? 0 : x) : null;
    if (typeof x !== "object" || x === null) return x;
    if (Array.isArray(x)) {
      const a = new Array(x.length);
      for (let i = 0; i < x.length; i++) a[i] = dropped(x[i]) ? null : clone(x[i]);
      return a;
    }
    const o = {};
    for (const k of Object.keys(x)) if (!dropped(x[k])) o[k] = clone(x[k]);
    return o;
  }

  function createEngine(content, opts = {}) {
    const T = content.tuning, ix = V.index(content), special = V.special(content);

    const ctxOf = (s) => ({ skillMult: U.perksActive(s).includes("rest") ? s.perks.rest.skillMult : 1, seniorityMax: T.seniorityMax });
    const fx = (s, tr, effect) => tr.push(...U.applyFx(s, effect, ctxOf(s)));
    const fill = (s, t) => U.fillText(s, t, content);

    function bindCast(s) {
      for (const role of [...new Set(content.cast.map((c) => c.role))]) {
        const fits = U.castFor(content, role, s.level, s.base);
        if (!fits.some((c) => c.id === s.cast[role])) {
          if (fits.length) s.cast[role] = R.pick(s, fits).id; else delete s.cast[role];
        }
      }
    }

    function setLevel(s, level) {
      s.level = level;
      bindCast(s);
      if (s.roster) s.roster.route = U.routeAt(content.ladder.routes, s);
    }

    function newGame(seed, opts = {}) {
      const absurdity = opts.absurdity || T.absurdity.default, levels = T.absurdity.levels.map((l) => l.id);
      if (!levels.includes(absurdity)) throw new Error(`illegal: unknown absurdity ${absurdity}. Legal: ${levels.join(", ")}`);
      const mode = opts.mode || T.defaultMode;
      if (!Object.hasOwn(T.modes, mode)) throw new Error(`illegal: unknown mode ${mode}. Legal: ${Object.keys(T.modes).join(", ")}`);
      const base = opts.base || content.setup.base, bases = content.setup.bases.map((b) => b.id);
      if (!bases.includes(base)) throw new Error(`illegal: unknown base ${base}. Legal: ${bases.join(", ")}`);
      const s = {
        v: 2, seed: String(seed), rng: R.seedOf(String(seed), absurdity), absurdity, mode,
        phase: { kind: "setup", step: "background" }, background: null, homeSetup: null, ...U.atBase(content, base),
        meters: { rest: 0, home: 0, friends: 0, file: 0, morale: 0, career: 0, ...T.start }, moraleCap: U.METER_MAX, out: { home: false, friends: false },
        startAge: T.startAge, seniority: 0, skill: 0, years: 0, trip: 0, level: content.ladder.levels[0].id, checkFails: 0, roster: null, lastBid: 0, noCrossroadsThrough: 0,
        cast: {}, regard: Object.fromEntries(content.cast.map((c) => [c.id, c.regard || 0])), flags: {}, planted: [], seen: {}, used: {},
        stats: { bids: 0, standbyBids: 0, stays: 0, redCommand: false }, outcome: [], careerReset: false, risk: null, beats: [], beatOf: [], tripEnd: null, tripBefore: null, logbook: [], personalLogs: 0, logged: {}, ending: null, drain: clone(T.drain), perks: clone(T.perks),
      };
      bindCast(s);
      return s;
    }

    function applySetup(s, tr, e) {
      const set = (k) => (e[k] === undefined ? 0 : e[k] - s[k]);
      tr.push(...U.applyFx(s, { ...e.start, seniority: set("seniority"), skill: set("skill"), flag: e.flags }, { seniorityMax: T.seniorityMax }));
      if (e.age !== undefined) s.startAge = e.age;
      Object.assign(s.drain, e.drain);
      for (const [b, p] of Object.entries(e.perks || {})) s.perks[b] = { ...s.perks[b], ...p };
    }

    function end(s, cause) {
      const fits = content.endings.filter((e) => e.cause === cause && U.holds(s, e.when));
      const e = fits.reduce((a, b) => (b.priority > a.priority ? b : a));
      s.ending = e.id;
      s.phase = { kind: "end", cause };
      s.logbook.push(`${fill(s, e.name)}: ${s.years} years flown.`);
    }

    function settleOrEnd(s, tr) {
      const { outs, cause } = U.settle(s, T);
      for (const b of outs) {
        s.out[b] = true;
        s.moraleCap = Math.max(0, s.moraleCap - T.out.capDrop);
        fx(s, tr, { morale: -T.out.moraleHit });
        fx(s, tr, { plant: { card: R.pick(s, special.out.filter((c) => c.burner === b)).id, in: [0, 0] } });
        s.outcome.push(`${U.NAME[b]} is gone for good.`);
        s.logbook.push(`Year ${s.years}: ${U.NAME[b]} went out.`);
      }
      if (cause) end(s, cause);
      return !!cause;
    }

    const route = (s) => (s.roster ? ix.routes[s.roster.route] : null);
    // A scaled cooldown never drops below 2 (or the authored one, if lower), so a card does not come back on the very next trip.
    const cooldownOf = (s, c) => { const cd = c.cooldown === undefined ? T.defaultCooldown : c.cooldown; return Math.max(Math.min(cd, 2), Math.round(cd * T.modes[s.mode].cooldownScale)); };
    const cooldownOk = (s, c) => s.seen[c.id] === undefined || s.trip - s.seen[c.id] >= cooldownOf(s, c);
    const absWeight = (s, c) => T.absurdity.levels.find((x) => x.id === s.absurdity).weight[c.abs || 2];
    // `createEngine(content, { favour: false })` ignores `favour`, for the sim's recovery gate.
    const favourMult = (s, c) => {
      const f = Object.entries(c.favour || {});
      return opts.favour !== false && f.length && f.every(([m, [lo, hi]]) => !s.out[m] && s.meters[m] >= lo && s.meters[m] <= hi) ? T.favour.mult[f.length - 1] : 1;
    };
    const drawable = (s, c, taken, strict) =>
      !taken.includes(c.id) && U.holds(s, c.when) && !(c.burner && s.out[c.burner]) && !(c.cast && !s.cast[c.cast]) && (!strict || cooldownOk(s, c));
    // The strict pass honours cooldown. The fallback pass takes only the longest-unseen drawable cards, so a card never repeats while another is older.
    const seenAt = (s, c) => s.seen[c.id] ?? -1;
    function draw(s, beat, taken) {
      for (const strict of [true, false]) {
        let pool = content.decks[beat].filter((c) => drawable(s, c, taken, strict));
        if (!strict) { const oldest = Math.min(...pool.map((c) => seenAt(s, c))); pool = pool.filter((c) => seenAt(s, c) === oldest); }
        const r = route(s);
        const c = R.weighted(s, pool, (x) => (x.weight === undefined ? T.defaultWeight : x.weight) * absWeight(s, x) * favourMult(s, x) * (r && x.routes && x.routes.includes(r.id) ? T.bid.routeBias : 1));
        if (c) return c;
      }
      return null;
    }
    function fresh(s, key, pool) {
      if (!pool.length) return "";
      const used = (s.used[key] = s.used[key] || []);
      let open = pool.filter((t) => !used.includes(t));
      if (!open.length) { used.length = 0; open = pool; }
      const t = R.pick(s, open);
      used.push(t);
      return t;
    }
    function lineFor(s, beat) {
      const pool = content.lines.beats[beat].map((l) => (typeof l === "string" ? { text: l } : l)).filter((l) => U.holds(s, l.when)).map((l) => l.text);
      return fill(s, fresh(s, "beat:" + beat, pool));
    }

    const pruneDead = (s) => { s.planted = s.planted.filter((p) => { const c = ix.cards[p.card]; return !(c && c.beat !== "out" && c.burner && s.out[c.burner]); }); };

    // A plan entry for a card drawn now. It keeps the card's earlier seen trip (null when it had none) so an endTrip cut or a displacing callback can put it back.
    function take(s, beat, id, extra) {
      const entry = { beat, card: id, prevSeen: s.seen[id] ?? null, ...extra };
      s.seen[id] = s.trip;
      return entry;
    }

    function planTrip(s) {
      pruneDead(s);
      const due = s.planted.filter((p) => p.dueTrip <= s.trip && ix.cards[p.card]).sort((a, b) => a.dueTrip - b.dueTrip).slice(0, BEATS.length);
      s.planted = s.planted.filter((p) => !due.includes(p));
      const [lo, hi] = T.modes[s.mode].cardsPerTrip, n = Math.min(BEATS.length, Math.max(R.int(s, lo, hi), due.length));
      const r = route(s), pool = BEATS.slice(), chosen = [];
      while (chosen.length < n) {
        const b = R.weighted(s, pool, (x) => (r && r.weight && r.weight[x]) || 1);
        chosen.push(b);
        pool.splice(pool.indexOf(b), 1);
      }
      const cardBeats = BEATS.filter((b) => chosen.includes(b));
      const taken = [], plan = [];
      for (const beat of BEATS) {
        const k = cardBeats.indexOf(beat);
        if (k < 0) { plan.push({ beat, line: lineFor(s, beat) }); continue; }
        if (k < due.length) { plan.push(take(s, beat, due[k].card, { special: true })); taken.push(due[k].card); continue; }
        const c = draw(s, beat, taken);
        if (!c) { plan.push({ beat, line: lineFor(s, beat) }); continue; }
        taken.push(c.id);
        plan.push(take(s, beat, c.id));
      }
      // The chosen beats had nothing drawable: take the first card any other beat can give, so a trip keeps a decision.
      for (let k = 0; k < plan.length && !plan.some((x) => x.card); k++) {
        const c = draw(s, plan[k].beat, taken);
        if (c) plan[k] = take(s, plan[k].beat, c.id);
      }
      return plan;
    }

    function bidLine(s) {
      const b = content.lines.bid, list = s.roster.granted ? b.granted[s.roster.route] : b.refused;
      return fill(s, Array.isArray(list) ? fresh(s, "bid:" + (s.roster.granted ? s.roster.route : "refused"), list) : list);
    }
    function startTrip(s, tr) {
      s.phase = { kind: "trip", plan: planTrip(s), at: 0 };
      advance(s, tr);
    }
    // Gives a drawn plan card back the seen trip it had before it was drawn.
    function unsee(s, x) {
      if (x.prevSeen === null) delete s.seen[x.card]; else s.seen[x.card] = x.prevSeen;
    }
    function injectDue(s) {
      const ph = s.phase;
      pruneDead(s);
      for (const p of s.planted.filter((x) => x.dueTrip <= s.trip && ix.cards[x.card])) {
        const j = ph.plan.findIndex((x, k) => k >= ph.at && x.card && !x.special);
        if (j < 0) return;
        unsee(s, ph.plan[j]);
        ph.plan[j] = take(s, ph.plan[j].beat, p.card, { special: true });
        s.planted.splice(s.planted.indexOf(p), 1);
      }
    }
    // An `endTrip` option cuts the flying beats still to come; the home beat (DAYS OFF) stays. A cut planted callback is planted again for next trip, and a cut drawn card gets its earlier seen trip back.
    function cutFlying(s) {
      const ph = s.phase;
      ph.plan.forEach((x, k) => {
        if (k < ph.at || x.beat === "home") return;
        if (x.special) U.plantOnce(s, x.card, s.trip + 1);
        else if (x.card) unsee(s, x);
        ph.plan[k] = { beat: x.beat, skipped: true };
      });
    }
    function advance(s, tr) {
      const ph = s.phase;
      injectDue(s);
      while (ph.at < ph.plan.length && !ph.plan[ph.at].card) {
        const x = ph.plan[ph.at++];
        if (x.skipped) continue;
        s.beats.push(x.line); s.beatOf.push(x.beat);
      }
      if (ph.at >= ph.plan.length) endTrip(s, tr);
    }

    function endTrip(s, tr) {
      s.years += T.yearsPerTrip;
      s.trip++;
      s.logbook.push(`Year ${s.years}: ${fill(s, ix.levels[s.level].name)}.`);
      const refill = U.perksActive(s).includes("home") ? { morale: s.perks.home.moraleRefill } : {};
      const drain = {};
      for (const b of U.BALANCE) if (!s.out[b] && s.drain[b]) drain[b] = -s.drain[b] * (s.roster && s.roster.priority === b ? s.drain.priorityMult : 1);
      const before = { ...s.meters, seniority: s.seniority };
      s.tripBefore = { meters: { ...s.meters }, seniority: s.seniority, moraleCap: s.moraleCap, out: { ...s.out }, years: s.years - T.yearsPerTrip, trip: s.trip - 1 };
      fx(s, tr, refill);
      fx(s, tr, drain);
      fx(s, tr, { seniority: T.seniorityPerTrip });
      fx(s, tr, { career: U.careerGain(s.seniority, T) });
      const ended = settleOrEnd(s, tr);
      s.tripEnd = Object.fromEntries([...U.METERS, "seniority"].map((m) => [m, (m === "seniority" ? s.seniority : s.meters[m]) - before[m]]).filter(([, d]) => d));
      if (ended) return;
      if (U.atRetireAge(s, T)) return end(s, "retired");
      if (s.meters.career >= 100 && s.trip > s.noCrossroadsThrough && content.ladder.moves.some((m) => m.from === s.level)) {
        s.phase = { kind: "crossroads", options: content.ladder.moves.filter((m) => (m.from === s.level || m.from === "*") && !m.failOnly).map((m) => m.id) };
        return;
      }
      nextTrip(s, tr);
    }
    const nextTrip = (s, tr) => (s.trip - s.lastBid >= T.bidEvery ? (s.phase = { kind: "bid" }) : startTrip(s, tr));

    function chooseOption(s, tr, action) {
      const cur = V.current(content, s), it = V.visible(content, s, cur.list)[action.i];
      const applied = V.optionFx(content, s, it.o);
      fx(s, tr, applied);
      const line = fill(s, it.o.out);
      s.outcome.push(line);
      // A risk rolls the run's own rng after the option's effect, so a replay rolls the same dice.
      if (it.o.risk) {
        const hit = R.next(s) < it.o.risk.p;
        s.risk = { hit, ...(it.o.risk.good ? { good: true } : {}) };
        if (hit) { fx(s, tr, V.riskFx(content, s, it.o)); s.risk.at = s.outcome.length; s.outcome.push(fill(s, it.o.risk.out)); }
      }
      // A move (it has an id) logs once a run, so a repeated "Stayed put" does not fill the personal-log cap.
      if (it.o.log && s.personalLogs < T.log.cap && !(it.o.id && s.logged[it.o.id])) { s.personalLogs++; if (it.o.id) s.logged[it.o.id] = true; s.logbook.push(`Year ${s.years}: ${fill(s, it.o.log)}`); }
      if (applied.skill > 0) s.outcome.push(fill(s, fresh(s, "skillGain", content.lines.skillGain)));
      if (cur.card && cur.card.cast && s.cast[cur.card.cast]) fx(s, tr, { flag: ["met_" + s.cast[cur.card.cast]] });
      return { it, line };
    }

    function act(state, action) {
      const key = M.formatMove(action), legal = V.legalActions(content, state).map(M.formatMove);
      if (!legal.includes(key)) throw new Error(`illegal: "${key}" is not available. Legal: ${legal.join(" | ")}`);
      if (action.t === "next") return { state: newGame(state.seed + "+", { absurdity: state.absurdity, mode: state.mode, base: state.base }), trace: [] };
      const s = clone(state), tr = [], ph = s.phase;
      s.outcome = []; s.careerReset = false; s.risk = null; s.beats = []; s.beatOf = []; s.tripEnd = null; s.tripBefore = null;
      switch (ph.kind) {
        case "setup":
          if (action.t === "background") { s.background = action.id; applySetup(s, tr, content.setup.backgrounds.find((b) => b.id === action.id)); s.phase = { kind: "setup", step: "home" }; }
          else { s.homeSetup = action.id; applySetup(s, tr, content.setup.homeSetups.find((h) => h.id === action.id)); s.phase = { kind: "bid" }; }
          break;
        case "bid": {
          const r = ix.routes[action.route], granted = R.next(s) < U.bidOdds(s, T, r);
          s.roster = { route: granted ? r.id : "reserve", priority: action.priority, granted };
          s.lastBid = s.trip;
          s.stats.bids++;
          if (action.route === "reserve") s.stats.standbyBids++;
          s.beats.push(bidLine(s)); s.beatOf.push(null);
          startTrip(s, tr);
          break;
        }
        case "trip": {
          const { it, line } = chooseOption(s, tr, action);
          s.phase.plan[s.phase.at].out = line;
          s.phase.at++;
          if (it.o.fx.endTrip) cutFlying(s);
          if (settleOrEnd(s, tr)) break;
          if (it.o.fx.retire) end(s, "retired"); else advance(s, tr);
          break;
        }
        case "check": {
          const { it } = chooseOption(s, tr, action);
          ph.score += it.o.fx.check || 0;
          if (settleOrEnd(s, tr)) break;
          if (ph.step < 3) { ph.step++; break; }
          const L = content.lines.check;
          // Counted after the last card's changes, since a pilot who passes in the red passes with the meters as they stand.
          const red = U.BALANCE.filter((m) => s.out[m] || s.meters[m] <= T.lowAt).length;
          if (R.next(s) < U.passOdds(s, T, ph.score + V.recordPoints(content, s))) {
            if (ph.to === "captain" && red >= 2) s.stats.redCommand = true;
            setLevel(s, ph.to);
            fx(s, tr, { morale: T.check.moraleOnPass, rest: T.check.restOnPass, career: T.career.afterMove - s.meters.career });
            s.careerReset = true;
            s.outcome.push(fill(s, L.pass));
            s.logbook.push(`Year ${s.years}: ${fill(s, L.logPass)}`);
          } else {
            s.checkFails++;
            fx(s, tr, { career: T.check.careerAfterFail - s.meters.career, morale: T.check.moraleOnFail });
            s.careerReset = true;
            s.outcome.push(fill(s, L.fail));
            s.logbook.push(`Year ${s.years}: ${fill(s, L.logFail)}`);
            if (settleOrEnd(s, tr)) break;
            s.phase = { kind: "crossroads", failed: true, options: content.ladder.moves.filter((m) => (m.from === s.level || m.from === "*") && !m.check && !m.stay).map((m) => m.id) };
            break;
          }
          endTrip(s, tr);
          break;
        }
        case "crossroads": {
          const { it } = chooseOption(s, tr, action);
          const move = it.o;
          s.careerReset = !move.check && !move.failOnly;
          if (move.stay) { s.noCrossroadsThrough = s.trip + 1; s.stats.stays++; }
          if (settleOrEnd(s, tr)) break;
          if (move.check) {
            const pick = (step) => R.pick(s, special.check.filter((c) => c.step === step)).id;
            s.phase = { kind: "check", to: move.to, step: 1, score: 0, cards: [pick(1), pick(2), pick(3)] };
            break;
          }
          if (move.to) { setLevel(s, move.to); s.logbook.push(`Year ${s.years}: ${fill(s, ix.levels[move.to].name)}.`); }
          if (ph.failed) endTrip(s, tr); else nextTrip(s, tr);
          break;
        }
        default: throw new Error("illegal: no action in phase " + ph.kind);
      }
      return { state: s, trace: tr };
    }

    function replay(seed, opts, moves) {
      return moves.reduce((s, m) => act(s, typeof m === "string" ? M.parseMove(m) : m).state, newGame(seed, opts));
    }

    return {
      newGame, act, replay,
      legalActions: (s) => V.legalActions(content, s),
      getView: (s) => V.getView(content, s),
      parseMove: M.parseMove, formatMove: M.formatMove,
    };
  }

  const api = { createEngine, jsonClone: clone };
  if (node) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).engine = api;
})();
