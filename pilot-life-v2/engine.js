/* Pilot Life v2 engine: one reducer over a phase union. `createEngine(content)` never imports content. */
(function () {
  "use strict";
  const node = typeof module === "object" && module.exports;
  const R = node ? require("./rng.js") : globalThis.PL2.rng;
  const U = node ? require("./rules.js") : globalThis.PL2.rules;
  const M = node ? require("./moves.js") : globalThis.PL2.moves;
  const V = node ? require("./view.js") : globalThis.PL2.view;
  const { BEATS } = V;
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const CAUSES = [["rest", "grounded"], ["file", "released"], ["morale", "burnout"]];

  function createEngine(content) {
    const T = content.tuning, ix = V.index(content), special = V.special(content);

    const ctxOf = (s) => ({ skillMult: U.perksActive(s).includes("rest") ? s.perks.rest.skillMult || 1 : 1, seniorityMax: T.seniorityMax });
    const fx = (s, tr, effect) => tr.push(...U.applyFx(s, effect, ctxOf(s)));
    const fill = (s, t) => U.fillText(s, t, content);

    function bindCast(s) {
      for (const role of [...new Set(content.cast.map((c) => c.role))]) {
        const fits = content.cast.filter((c) => c.role === role && (!c.levels || c.levels.includes(s.level)));
        if (!fits.some((c) => c.id === s.cast[role])) {
          if (fits.length) s.cast[role] = R.pick(s, fits).id; else delete s.cast[role];
        }
      }
    }

    function newGame(seed, opts = {}) {
      const absurdity = opts.absurdity || 2;
      const s = {
        v: 2, seed: String(seed), rng: R.seedOf(String(seed), absurdity), absurdity,
        phase: { kind: "setup", step: "background" }, background: null, homeSetup: null, base: content.setup.base,
        meters: { rest: 0, home: 0, friends: 0, file: 0, morale: 0, career: 0, ...T.start }, moraleCap: 100, out: { home: false, friends: false },
        startAge: T.startAge, seniority: T.startSeniority || 0, skill: 0, years: 0, trip: 0, level: content.ladder.levels[0].id, checkFails: 0, roster: null, noCrossroadsThrough: 0,
        cast: {}, regard: Object.fromEntries(content.cast.map((c) => [c.id, c.regard || 0])), flags: {}, planted: [], seen: {}, used: {},
        outcome: [], beats: [], logbook: [], ending: null, drain: clone(T.drain), perks: clone(T.perks),
      };
      bindCast(s);
      return s;
    }

    function applySetup(s, e) {
      for (const [m, d] of Object.entries(e.start || {})) s.meters[m] = U.clamp(s.meters[m] + d, 0, 100);
      if (e.age !== undefined) s.startAge = e.age;
      if (e.seniority !== undefined) s.seniority = e.seniority;
      if (e.skill !== undefined) s.skill = e.skill;
      for (const f of e.flags || []) s.flags[f] = true;
      Object.assign(s.drain, e.drain);
      for (const [b, p] of Object.entries(e.perks || {})) s.perks[b] = { ...s.perks[b], ...p };
    }

    // ------------------------------------------------------------ ending and outs
    function end(s, cause) {
      const fits = content.endings.filter((e) => e.cause === cause && U.holds(s, e.when));
      const e = fits.reduce((a, b) => (b.priority > a.priority ? b : a));
      s.ending = e.id;
      s.phase = { kind: "end", cause };
      s.logbook.push(`${e.name}: ${s.years} years flown.`);
    }

    /** The only place a run ends or a burner goes out. Returns true when the run ended. */
    function settle(s, tr) {
      for (const b of ["home", "friends"]) {
        if (s.out[b] || s.meters[b] > 0) continue;
        s.out[b] = true;
        s.moraleCap = Math.max(0, s.moraleCap - T.out.capDrop);
        fx(s, tr, { morale: -T.out.moraleHit });
        s.planted.push({ card: R.pick(s, special.out.filter((c) => c.burner === b)).id, dueTrip: s.trip });
        s.outcome.push(`${U.NAME[b]} is gone for good.`);
        s.logbook.push(`Year ${s.years}: ${U.NAME[b]} went out.`);
      }
      const hit = CAUSES.find(([m]) => s.meters[m] <= 0);
      if (hit) end(s, hit[1]);
      return !!hit;
    }

    // ------------------------------------------------------------ planning
    const route = (s) => (s.roster ? ix.routes[s.roster.route] : null);
    const cooldownOk = (s, c) => s.seen[c.id] === undefined || s.trip - s.seen[c.id] >= (c.cooldown === undefined ? T.defaultCooldown : c.cooldown);
    // With tuning.absurdity the setting re-weights cards by their `abs` (default 2); without it, cards above the setting are cut.
    const absWeight = (s, c) => { if (!T.absurdity) return 1; const l = T.absurdity.levels.find((x) => x.id === s.absurdity); const w = l && l.weight[c.abs || 2]; return w === undefined ? 1 : w; };
    const absOk = (s, c) => T.absurdity || (c.abs || 1) <= s.absurdity;
    const drawable = (s, c, taken, strict) =>
      !taken.includes(c.id) && absOk(s, c) && U.holds(s, c.when) && !(c.burner && s.out[c.burner]) && !(c.cast && !s.cast[c.cast]) && (!strict || cooldownOk(s, c));
    function draw(s, beat, taken) {
      for (const strict of [true, false]) {
        const pool = content.decks[beat].filter((c) => drawable(s, c, taken, strict));
        const r = route(s);
        const c = R.weighted(s, pool, (x) => (x.weight === undefined ? T.defaultWeight : x.weight) * absWeight(s, x) * (r && x.routes && x.routes.includes(r.id) ? T.bid.routeBias : 1));
        if (c) return c;
      }
      return null;
    }
    /** Picks a text from `pool` that this run has not shown under `key`; once all are shown, the memory for `key` starts over. */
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

    /** Drops planted cards whose burner is out (out cards excepted: they exist because it is). */
    const pruneDead = (s) => { s.planted = s.planted.filter((p) => { const c = ix.cards[p.card]; return !(c && c.beat !== "out" && c.burner && s.out[c.burner]); }); };

    function planTrip(s) {
      pruneDead(s);
      const due = s.planted.filter((p) => p.dueTrip <= s.trip && ix.cards[p.card]).sort((a, b) => a.dueTrip - b.dueTrip).slice(0, BEATS.length);
      s.planted = s.planted.filter((p) => !due.includes(p));
      const n = Math.min(BEATS.length, Math.max(R.int(s, T.cardsPerTrip[0], T.cardsPerTrip[1]), due.length));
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
        if (k < due.length) { plan.push({ beat, card: due[k].card, special: true }); taken.push(due[k].card); s.seen[due[k].card] = s.trip; continue; }
        const c = draw(s, beat, taken);
        if (!c) { plan.push({ beat, line: lineFor(s, beat) }); continue; }
        taken.push(c.id); s.seen[c.id] = s.trip;
        plan.push({ beat, card: c.id });
      }
      return plan;
    }

    function bidLine(s) {
      const b = content.lines.bid, list = s.roster.granted ? b.granted[s.roster.route] : b.refused;
      return fill(s, Array.isArray(list) ? fresh(s, "bid:" + (s.roster.granted ? s.roster.route : "refused"), list) : list);
    }
    /** The bid result prints only on the first trip after a bid. */
    function startTrip(s, tr, afterBid) {
      if (afterBid) s.beats.push(bidLine(s));
      s.phase = { kind: "trip", plan: planTrip(s), at: 0 };
      advance(s, tr);
    }
    /** A burner that went out mid-trip puts its card into the next card slot of this trip, if any remain. */
    function injectDue(s) {
      const ph = s.phase;
      pruneDead(s);
      for (const p of s.planted.filter((x) => x.dueTrip <= s.trip && ix.cards[x.card])) {
        const j = ph.plan.findIndex((x, k) => k >= ph.at && x.card && !x.special);
        if (j < 0) return;
        ph.plan[j] = { beat: ph.plan[j].beat, card: p.card, special: true };
        s.planted.splice(s.planted.indexOf(p), 1);
      }
    }
    /** Skips line slots into the log; runs out the trip when no card slot is left. */
    function advance(s, tr) {
      const ph = s.phase;
      injectDue(s);
      while (ph.at < ph.plan.length && !ph.plan[ph.at].card) { s.beats.push(ph.plan[ph.at].line); ph.at++; }
      if (ph.at >= ph.plan.length) endTrip(s, tr);
    }

    function endTrip(s, tr) {
      s.years += T.yearsPerTrip;
      s.trip++;
      s.logbook.push(`Year ${s.years}: ${ix.levels[s.level].name}.`);
      const refill = U.perksActive(s).includes("home") ? { morale: s.perks.home.moraleRefill } : {};
      const drain = {};
      for (const b of U.BALANCE) if (!s.out[b] && s.drain[b]) drain[b] = -s.drain[b] * (s.roster && s.roster.priority === b ? s.drain.priorityMult : 1);
      fx(s, tr, refill);
      fx(s, tr, drain);
      fx(s, tr, { seniority: T.seniorityPerTrip });
      fx(s, tr, { career: T.careerPerTrip + s.seniority * T.careerFromSeniority });
      if (settle(s, tr)) return;
      if (s.startAge + s.years >= T.retireAge) return end(s, "retired");
      if (s.meters.career >= 100 && s.trip > s.noCrossroadsThrough && content.ladder.moves.some((m) => m.from === s.level)) {
        s.phase = { kind: "crossroads", options: content.ladder.moves.filter((m) => m.from === s.level || m.from === "*").map((m) => m.id) };
        return;
      }
      nextTrip(s, tr);
    }
    const nextTrip = (s, tr) => (s.trip % T.bidEvery === 0 ? (s.phase = { kind: "bid" }) : startTrip(s, tr));

    // ------------------------------------------------------------ actions
    function chooseOption(s, tr, action) {
      const cur = V.current(content, s), it = V.visible(s, cur.list)[action.i];
      fx(s, tr, it.o.fx);
      s.outcome.push(fill(s, it.o.out));
      if (cur.card && cur.card.cast && s.cast[cur.card.cast]) s.flags["met_" + s.cast[cur.card.cast]] = true;
      return { it };
    }

    function act(state, action) {
      const key = M.formatMove(action), legal = V.legalActions(content, state).map(M.formatMove);
      if (!legal.includes(key)) throw new Error(`illegal: "${key}" is not available. Legal: ${legal.join(" | ")}`);
      if (action.t === "next") return { state: newGame(state.seed + "+", { absurdity: state.absurdity }), trace: [] };
      const s = clone(state), tr = [], ph = s.phase;
      s.outcome = []; s.beats = [];
      switch (ph.kind) {
        case "setup":
          if (action.t === "background") { s.background = action.id; applySetup(s, content.setup.backgrounds.find((b) => b.id === action.id)); s.phase = { kind: "setup", step: "home" }; }
          else { s.homeSetup = action.id; applySetup(s, content.setup.homeSetups.find((h) => h.id === action.id)); s.phase = { kind: "bid" }; }
          break;
        case "bid": {
          const r = ix.routes[action.route], granted = R.next(s) < U.bidOdds(s, T, r);
          s.roster = { route: granted ? r.id : "reserve", priority: action.priority, granted };
          startTrip(s, tr, true);
          break;
        }
        case "trip": {
          chooseOption(s, tr, action);
          s.phase.plan[s.phase.at].out = s.outcome[s.outcome.length - 1];
          s.phase.at++;
          if (!settle(s, tr)) advance(s, tr);
          break;
        }
        case "check": {
          const { it } = chooseOption(s, tr, action);
          ph.score += it.o.fx.check || 0;
          if (settle(s, tr)) break;
          if (ph.step < 3) { ph.step++; break; }
          if (R.next(s) < U.passOdds(s, T, ph.score)) {
            s.level = "captain"; bindCast(s);
            s.outcome.push("You are cleared for command.");
            s.logbook.push(`Year ${s.years}: passed the upgrade check.`);
          } else {
            s.checkFails++;
            fx(s, tr, { career: T.check.careerAfterFail - s.meters.career });
            s.outcome.push("The board asks you to try again later.");
            s.logbook.push(`Year ${s.years}: failed the upgrade check.`);
          }
          endTrip(s, tr);
          break;
        }
        case "crossroads": {
          const { it } = chooseOption(s, tr, action);
          const move = it.o;
          // Staying keeps part of the bar and skips the next trip's crossroads; a move starts the new rung at 0.
          const afterStay = T.career && T.career.afterStay !== undefined ? T.career.afterStay : 50;
          fx(s, tr, { career: (move.stay ? afterStay : 0) - s.meters.career });
          if (move.stay) s.noCrossroadsThrough = s.trip + 1;
          if (settle(s, tr)) break;
          if (move.check) {
            const pick = (step) => R.pick(s, special.check.filter((c) => c.step === step)).id;
            s.phase = { kind: "check", step: 1, score: 0, cards: [pick(1), pick(2), pick(3)] };
            break;
          }
          if (move.to) { s.level = move.to; bindCast(s); s.logbook.push(`Year ${s.years}: ${ix.levels[move.to].name}.`); }
          nextTrip(s, tr);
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

  const api = { createEngine };
  if (node) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).engine = api;
})();
