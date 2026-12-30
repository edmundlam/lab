/* Pilot Life v2 view: pure reads of (content, state): the current options, legal actions and the View a frontend renders. */
(function () {
  "use strict";
  const node = typeof module === "object" && module.exports;
  const U = node ? require("./rules.js") : globalThis.PL2.rules;
  const R = node ? require("./rng.js") : globalThis.PL2.rng;

  const BEATS = ["assignment", "air", "ground", "return", "home"];
  /** Where a cast member's portrait and a card's prop live, relative to pilot-life-v2/. */
  const art = { face: (id) => `art/cast/${id}.png`, prop: (name) => `art/cast/props/${name}.png` };
  const special = (content) => Object.fromEntries(["check", "out", "skeleton"].map((k) => [k, content.decks.special.filter((c) => c.beat === k)]));
  const byId = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  const cache = new WeakMap();
  function index(content) {
    if (!cache.has(content)) {
      const cards = [...BEATS.flatMap((b) => content.decks[b]), ...content.decks.special];
      cache.set(content, { cards: byId(cards), moves: byId(content.ladder.moves), levels: byId(content.ladder.levels), routes: byId(content.ladder.routes), endings: byId(content.endings) });
    }
    return cache.get(content);
  }

  function current(content, s) {
    const ix = index(content), ph = s.phase;
    if (ph.kind === "trip") { const card = ix.cards[ph.plan[ph.at].card]; return { card, beat: ph.plan[ph.at].beat, list: card.options }; }
    if (ph.kind === "check") { const card = ix.cards[ph.cards[ph.step - 1]]; return { card, list: card.options }; }
    if (ph.kind === "crossroads") return { list: ph.options.map((id) => ix.moves[id]) };
    return null;
  }

  /** The effect choosing option `o` applies now. A trip card's meter deltas scale by the run's mode, planted callbacks included,
   *  since more cards a trip also plant more. Out cards (one per burner going out, in any mode) and check options keep theirs.
   *  A crossroads move also resets CAREER: a stay to career.afterStay, a move to career.afterMove; the check and the fail card's way back leave it. */
  function optionFx(content, s, o) {
    const T = content.tuning;
    if (s.phase.kind === "crossroads") return { ...o.fx, career: (o.stay ? T.career.afterStay : o.check || o.failOnly ? s.meters.career : T.career.afterMove) - s.meters.career };
    return scaledFx(content, s, o.fx);
  }
  /** `fx` scaled by the run's mode when the current screen is a trip card other than an out card. */
  function scaledFx(content, s, fx) {
    const ph = s.phase, c = ph.kind === "trip" && index(content).cards[ph.plan[ph.at].card], m = content.tuning.modes[s.mode];
    return c && c.beat !== "out" ? U.scaleFx(fx, m.fxScale, m.careerScale) : fx;
  }
  /** The effect an option's `risk` applies when its roll hits, scaled like the option's own. */
  const riskFx = (content, s, o) => scaledFx(content, s, o.risk.fx);

  /** Options the player sees. Hidden ones (reading an out burner or failing a setup choice) are dropped before indexing; locked ones keep their place. */
  function visible(content, s, list) {
    return list.filter((o) => !U.neverHolds(s, o.when)).map((o, i) => ({ i, o, locked: U.holds(s, o.when) ? null : o.why || U.lockedText(o.when, content.tuning) }));
  }

  const skeletonsPending = (content, s) => s.planted.filter((p) => (index(content).cards[p.card] || {}).beat === "skeleton").length;
  /** Points the pilot's record adds to the check score before any check card: FILE, examiner and chief regard, skeletons still waiting. */
  function recordPoints(content, s, fileDelta = 0) {
    const c = content.tuning.check, regard = ["examiner", "chief"].reduce((n, role) => n + (s.regard[s.cast[role]] || 0), 0);
    return (s.meters.file + fileDelta - c.fileMid) * c.filePerPoint + U.clamp(regard * c.regardPerPoint, -c.regardCap, c.regardCap) - skeletonsPending(content, s) * c.skeletonCost;
  }
  function stepAverage(content, s, step) {
    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0), ph = s.phase;
    // On a check card the current step is the card on screen, not the mean of every card of that step.
    const cards = ph.kind === "check" && step === ph.step ? [index(content).cards[ph.cards[step - 1]]] : special(content).check.filter((c) => c.step === step);
    return mean(cards.map((c) => mean(visible(content, s, c.options).filter((v) => !v.locked).map((v) => v.o.fx.check || 0))));
  }
  /** Pass odds with the points banked so far and the average of the check cards from `fromStep` on. */
  function checkOdds(content, s, fromStep = 1, fileDelta = 0) {
    const T = content.tuning, ph = s.phase, banked = ph.kind === "check" ? ph.score : 0;
    let ahead = 0;
    for (let k = fromStep; k <= 3; k++) ahead += stepAverage(content, s, k);
    return U.passOdds(s, T, banked + recordPoints(content, s, fileDelta) + ahead);
  }

  function endsRun(s, fxs, T) {
    const t = { ...s, meters: { ...s.meters }, flags: { ...s.flags }, regard: { ...s.regard }, planted: s.planted.slice() };
    for (const fx of fxs) U.applyFx(t, fx);
    return !!U.settle(t, T).cause;
  }

  function hashedCrossroadsText(content, s) {
    const texts = index(content).levels[s.level].crossroads;
    return texts[R.cyrb53(`${s.seed}:${s.level}:${s.trip}`) % texts.length];
  }

  /** The level's `autoMove` ({ careerAt, byTrip }), if any: its crossroads opens at CAREER careerAt or trip byTrip and offers only the move, never a stay. */
  const autoMoveOf = (content, s) => index(content).levels[s.level].autoMove;
  /** True when the trip end just reached on `s` opens a crossroads: the level has a move, the stay clock has run out, and CAREER is full (100, or the level's `autoMove` thresholds). */
  function crossroadsDue(content, s) {
    if (s.trip <= s.noCrossroadsThrough || !content.ladder.moves.some((m) => m.from === s.level)) return false;
    const auto = autoMoveOf(content, s);
    return auto ? s.meters.career >= auto.careerAt || s.trip >= auto.byTrip : s.meters.career >= 100;
  }
  /** The moves that crossroads offers: the level's own, plus the "stay" moves (`from: '*'`) unless the level moves automatically. */
  const crossroadsOptions = (content, s) => content.ladder.moves.filter((m) => (m.from === s.level || (m.from === "*" && !autoMoveOf(content, s))) && !m.failOnly);

  /** For `?debug=1`: each level move a crossroads can offer, with whether the trip end now ahead would offer it and, when not, the first reason (`why`).
   *  It projects what engine.js endTrip checks (CAREER after the trip-end gain, and the trip number after it advances), assuming the last card changes nothing. */
  function crossroadsStatus(content, s) {
    const T = content.tuning, career = Math.min(100, Math.round(s.meters.career + U.careerGain(U.seniorityAfterTrip(s, T), T)));
    const ahead = { ...s, trip: s.trip + 1, meters: { ...s.meters, career } }, auto = autoMoveOf(content, s);
    return content.ladder.moves.filter((m) => !m.failOnly && !m.stay).map((m) => {
      const why = U.atRetireAge({ ...s, years: s.years + T.yearsPerTrip }, T) ? "retires at trip end" : m.from !== s.level ? `you are at level ${s.level}, it needs ${m.from}`
        : crossroadsDue(content, ahead) ? ""
        : s.trip + 1 <= s.noCrossroadsThrough ? `skipped until trip ${s.noCrossroadsThrough + 1}`
        : auto ? `CAREER ${career} of ${auto.careerAt} and trip ${s.trip + 1} of ${auto.byTrip} at trip end` : `CAREER ${career} of 100 at trip end`;
      return { id: m.id, from: m.from, to: m.to, met: !why, why };
    });
  }

  const visibleRoutes = (content, s) => content.ladder.routes.filter((r) => U.holds(s, r.when));
  const openPriorities = (content, s) => content.ladder.priorities.filter((p) => !s.out[p.id]);

  function legalActions(content, s) {
    const ph = s.phase;
    switch (ph.kind) {
      case "setup": return ph.step === "background" ? content.setup.backgrounds.map((b) => ({ t: "background", id: b.id })) : content.setup.homeSetups.map((h) => ({ t: "home", id: h.id }));
      case "bid": return visibleRoutes(content, s).flatMap((r) => openPriorities(content, s).map((p) => ({ t: "bid", route: r.id, priority: p.id })));
      case "trip": case "check": case "crossroads": return visible(content, s, current(content, s).list).filter((v) => !v.locked).map((v) => ({ t: "choose", i: v.i }));
      default: return [{ t: "next" }];
    }
  }

  const signed = U.signed;
  const seniorityNo = (T, sen) => T.seniorityListSize - Math.round((sen / T.seniorityMax) * (T.seniorityListSize - 1));
  /** What each burner's perk does, in a few words for the setup screen. */
  const PERK_EFFECT = { rest: "CAREER gains x1.5", file: "better bid odds", friends: "unlocks favours", home: "MORALE refill" };
  /** What picking setup entry `e` changes, as player-facing lines: meters, seniority, age, drain and perk differences against the state now. */
  function setupChanges(content, s, e) {
    const T = content.tuning, N = U.NAME, out = [];
    for (const m of U.METERS) if (e.start && e.start[m]) out.push({ text: `${N[m]} ${signed(e.start[m])}`, meter: m, delta: e.start[m] });
    if (e.seniority !== undefined) out.push({ text: `SENIORITY No. ${seniorityNo(T, e.seniority)} of ${T.seniorityListSize}` });
    if (e.age !== undefined) out.push({ text: `AGE starts at ${e.age}, so ${Math.round((T.retireAge - e.age) / T.yearsPerTrip)} trips to retirement` });
    for (const [b, n] of Object.entries(e.drain || {})) if (n !== s.drain[b]) out.push({ text: `${N[b]} drains ${n} a trip (was ${s.drain[b]})` });
    for (const [b, p] of Object.entries(e.perks || {})) for (const [k, n] of Object.entries(p)) {
      if (n === s.perks[b][k]) continue;
      out.push({ text: k === "threshold" ? `${N[b]} perk (${PERK_EFFECT[b]}) turns on at ${n} (was ${s.perks[b][k]})` : k === "moraleRefill" ? `${N[b]} perk refills MORALE +${n} (was +${s.perks[b][k]})` : `${N[b]} perk ${k} ${n} (was ${s.perks[b][k]})` });
    }
    return out;
  }

  function getView(content, s) {
    const T = content.tuning, ix = index(content), ph = s.phase;
    const fill = (t) => U.fillText(s, t, content);
    const riskView = (risk, rfx) => {
      const dots = U.previewOf(rfx, T);
      return { odds: U.oddsLabel(risk.p, T), ...(risk.good ? { good: true } : {}), dots: Object.fromEntries(Object.entries(dots).filter(([m]) => !s.out[m])), signs: Object.fromEntries(Object.keys(dots).map((m) => [m, Math.sign(rfx[m])])) };
    };
    const optView = (v) => {
      const fx = optionFx(content, s, v.o), dots = U.previewOf(fx, T), rfx = v.o.risk && riskFx(content, s, v.o);
      for (const b of U.LIFE) if (s.out[b]) delete dots[b];
      if (ph.kind === "check" && fx.check) dots.check = U.dotsFor(fx.check, T.check.pointDots);
      const careerDefining = ph.kind === "crossroads" || fx.retire;
      const signs = Object.fromEntries(Object.keys(dots).filter((m) => m !== "check" && (careerDefining || lowMeters.has(m))).map((m) => [m, Math.sign(fx[m])]));
      return { i: v.i, label: fill(v.o.label), dots, ...(Object.keys(signs).length ? { signs } : {}), ...(v.locked ? { locked: fill(v.locked) } : {}), ...(rfx ? { risk: riskView(v.o.risk, rfx) } : {}), ...(endsRun(s, rfx && !v.o.risk.good ? [fx, rfx] : [fx], T) ? { danger: true } : {}), ...(fx.retire ? { ends: "retire" } : {}) };
    };
    const headerOf = (s) => ({
      meters: U.METERS.map((id) => {
        const m = { id, name: U.NAME[id], value: s.meters[id], max: id === "morale" ? s.moraleCap : U.METER_MAX, low: id !== "career" && s.meters[id] <= T.lowAt, perk: U.perksActive(s).includes(id) };
        if (s.out[id]) m.out = true;
        return m;
      }),
      seniority: { n: seniorityNo(T, s.seniority), of: T.seniorityListSize, mostSenior: 1 },
      roster: s.roster ? { route: U.nameOf(content.ladder.routes, s.roster.route), priority: U.nameOf(content.ladder.priorities, s.roster.priority) } : null,
      years: s.years, age: s.startAge + s.years, level: fill(ix.levels[s.level].name), trip: s.trip,
    });
    const header = headerOf(s);
    /** Balance meters the header flags low and not out: their dots show direction on every option. */
    const lowMeters = new Set(header.meters.filter((m) => m.low && !m.out).map((m) => m.id));
    let screen;
    if (ph.kind === "setup") {
      const list = ph.step === "background" ? content.setup.backgrounds : content.setup.homeSetups;
      const prompt = content.setup.prompts[ph.step];
      const offered = U.offeredBases(content);
      screen = { kind: "setup", step: ph.step, title: prompt.title, text: (ph.step === "background" ? `You are ${T.startAge}. ` : "") + fill(prompt.text),
        options: list.map((e) => ({ id: e.id, name: fill(e.name), blurb: fill(e.blurb), dots: U.previewOf(e.start || {}, T), changes: setupChanges(content, s, e) })), absurdity: { levels: T.absurdity.levels.map(({ id, name }) => ({ id, name })), current: s.absurdity },
        mode: { modes: Object.entries(T.modes).map(([id, { name }]) => ({ id, name })), current: s.mode },
        ...(offered.length > 1 ? { base: { bases: offered.map(({ id, name }) => ({ id, name })), current: s.base } } : {}) };
    } else if (ph.kind === "bid") {
      screen = {
        kind: "bid",
        routes: visibleRoutes(content, s).map((r) => ({ id: r.id, name: fill(r.name), blurb: fill(r.blurb), odds: U.oddsLabel(U.bidOdds(s, T, r), T) })),
        priorities: openPriorities(content, s).map(({ id, name, blurb }) => ({ id, name: fill(name), blurb: fill(blurb) })),
      };
    } else if (ph.kind === "trip") {
      const cur = current(content, s), role = cur.card.cast;
      const castEntry = role && U.castOf(s, content, role);
      screen = {
        kind: "card", beat: cur.beat,
        beatsDone: ph.plan.slice(0, ph.at).map((x) => ({ beat: x.beat, line: x.line || x.out })),
        title: fill(cur.card.title), text: fill(cur.card.text),
        ...(castEntry ? { cast: { name: fill(castEntry.name), role, blurb: fill(castEntry.blurb), face: art.face(castEntry.id), ...(cur.card.prop ? { prop: art.prop(cur.card.prop) } : {}) } } : {}),
        options: visible(content, s, cur.list).map(optView),
      };
    } else if (ph.kind === "check") {
      const cur = current(content, s);
      screen = { kind: "check", step: ph.step, odds: U.oddsLabel(checkOdds(content, s, ph.step), T), title: fill(cur.card.title), text: fill(cur.card.text), options: visible(content, s, cur.list).map(optView) };
    } else if (ph.kind === "crossroads") {
      const cur = current(content, s);
      const failCard = ph.failed && content.lines.failCard[s.level];
      screen = { kind: "crossroads", ...(failCard ? { failed: true, title: fill(failCard.title) } : {}), text: fill(failCard ? failCard.text : hashedCrossroadsText(content, s)), options: visible(content, s, cur.list).map((x) => ({ ...optView(x), ...(x.o.check ? { check: true, odds: U.oddsLabel(checkOdds(content, s, 1, x.o.fx.file || 0), T) } : {}) })) };
    } else {
      const e = ix.endings[s.ending];
      screen = { kind: "end", ending: { id: e.id, name: fill(e.name), verdict: fill(e.verdict) }, years: s.years, cause: ph.cause, logbook: s.logbook.slice(), seed: s.seed };
    }
    const tb = s.tripBefore, headerBefore = tb && headerOf({ ...s, meters: tb.meters, seniority: tb.seniority, moraleCap: tb.moraleCap, out: tb.out, years: tb.years, trip: tb.trip });
    // A burner that went out loses its perk too, but OUT on the bar already says so.
    const perkFlips = headerBefore ? header.meters.filter((m, i) => !m.out && m.perk !== headerBefore.meters[i].perk).map((m) => ({ id: m.id, name: m.name, on: m.perk, text: `${m.name} perk ${m.perk ? "on" : "lost"}` })) : [];
    // Labels for the five beats on the route flown this trip; null before the first bid.
    const beatLabels = s.roster ? { ...content.lines.beatLabels[s.roster.route] } : null;
    return { header, outcome: s.outcome.slice(), ...(s.risk ? { risk: s.risk } : {}), ...(s.careerReset ? { careerReset: true } : {}), beats: s.beats.slice(), beatOf: s.beatOf.slice(), tripEnd: s.tripEnd, ...(headerBefore ? { headerBefore } : {}), ...(perkFlips.length ? { perkFlips } : {}), beatLabels, screen, actions: legalActions(content, s) };
  }

  const api = { BEATS, art, special, index, current, optionFx, riskFx, recordPoints, checkOdds, crossroadsStatus, visible, visibleRoutes, openPriorities, crossroadsDue, crossroadsOptions, legalActions, getView };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).view = api;
})();
