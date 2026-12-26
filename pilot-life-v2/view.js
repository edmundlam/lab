/* Pilot Life v2 view: pure reads of (content, state): the current options, legal actions and the View a frontend renders. */
(function () {
  "use strict";
  const node = typeof module === "object" && module.exports;
  const U = node ? require("./rules.js") : globalThis.PL2.rules;
  const R = node ? require("./rng.js") : globalThis.PL2.rng;

  const BEATS = ["assignment", "air", "ground", "return", "home"];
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
   *  since more cards a trip also plant more. Out cards (one per burner going out, in any mode), check and crossroads options keep theirs. */
  function optionFx(content, s, o) {
    const ph = s.phase, c = ph.kind === "trip" && index(content).cards[ph.plan[ph.at].card];
    const m = content.tuning.modes[s.mode];
    return c && c.beat !== "out" ? U.scaleFx(o.fx, m.fxScale, m.careerScale) : o.fx;
  }

  /** Options the player sees. Hidden ones (reading an out burner) are dropped before indexing; locked ones keep their place. */
  function visible(content, s, list) {
    return list.filter((o) => !U.readsOut(s, o.when)).map((o, i) => ({ i, o, locked: U.holds(s, o.when) ? null : o.why || U.lockedText(o.when, content.tuning) }));
  }

  function endsRun(s, fx, T) {
    const t = { ...s, meters: { ...s.meters }, flags: { ...s.flags }, regard: { ...s.regard }, planted: s.planted.slice() };
    U.applyFx(t, fx);
    return !!U.settle(t, T).cause;
  }

  function hashedCrossroadsText(content, s) {
    const texts = index(content).levels[s.level].crossroads;
    return texts[R.cyrb53(`${s.seed}:${s.level}:${s.trip}`) % texts.length];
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

  function getView(content, s) {
    const T = content.tuning, ix = index(content), ph = s.phase;
    const fill = (t) => U.fillText(s, t, content);
    const optView = (v) => {
      const fx = optionFx(content, s, v.o), dots = U.previewOf(fx, T);
      for (const b of U.LIFE) if (s.out[b]) delete dots[b];
      return { i: v.i, label: fill(v.o.label), dots, ...(v.locked ? { locked: fill(v.locked) } : {}), ...(endsRun(s, fx, T) ? { danger: true } : {}) };
    };
    const header = {
      meters: U.METERS.map((id) => {
        const m = { id, name: U.NAME[id], value: s.meters[id], max: id === "morale" ? s.moraleCap : U.METER_MAX, low: id !== "career" && s.meters[id] <= T.lowAt, perk: U.perksActive(s).includes(id) };
        if (s.out[id]) m.out = true;
        return m;
      }),
      seniority: { n: T.seniorityListSize - Math.round((s.seniority / T.seniorityMax) * (T.seniorityListSize - 1)), of: T.seniorityListSize, mostSenior: 1 },
      roster: s.roster ? { route: U.nameOf(content.ladder.routes, s.roster.route), priority: U.nameOf(content.ladder.priorities, s.roster.priority) } : null,
      years: s.years, age: s.startAge + s.years, level: fill(ix.levels[s.level].name), trip: s.trip,
    };
    let screen;
    if (ph.kind === "setup") {
      const list = ph.step === "background" ? content.setup.backgrounds : content.setup.homeSetups;
      screen = { kind: "setup", step: ph.step, options: list.map(({ id, name, blurb }) => ({ id, name: fill(name), blurb: fill(blurb) })), absurdity: { levels: T.absurdity.levels.map(({ id, name }) => ({ id, name })), current: s.absurdity },
        mode: { modes: Object.entries(T.modes).map(([id, { name }]) => ({ id, name })), current: s.mode } };
    } else if (ph.kind === "bid") {
      screen = {
        kind: "bid",
        routes: visibleRoutes(content, s).map((r) => ({ id: r.id, name: fill(r.name), blurb: fill(r.blurb), odds: U.oddsLabel(U.bidOdds(s, T, r), T) })),
        priorities: openPriorities(content, s).map(({ id, name, blurb }) => ({ id, name: fill(name), blurb: fill(blurb) })),
      };
    } else if (ph.kind === "trip") {
      const cur = current(content, s), role = cur.card.cast;
      const castEntry = role && s.cast[role] && content.cast.find((c) => c.id === s.cast[role]);
      screen = {
        kind: "card", beat: cur.beat,
        beatsDone: ph.plan.slice(0, ph.at).map((x) => ({ beat: x.beat, line: x.line || x.out })),
        title: fill(cur.card.title), text: fill(cur.card.text),
        ...(castEntry ? { cast: { name: fill(castEntry.name), role, blurb: fill(castEntry.blurb) } } : {}),
        options: visible(content, s, cur.list).map(optView),
      };
    } else if (ph.kind === "check") {
      const cur = current(content, s);
      screen = { kind: "check", step: ph.step, title: fill(cur.card.title), text: fill(cur.card.text), options: visible(content, s, cur.list).map(optView) };
    } else if (ph.kind === "crossroads") {
      const cur = current(content, s);
      const text = hashedCrossroadsText(content, s);
      const odds = U.oddsLabel(U.passOdds(s, T, 0), T);
      screen = { kind: "crossroads", text: fill(text), options: visible(content, s, cur.list).map((x) => ({ ...optView(x), ...(x.o.check ? { check: true, odds } : {}) })) };
    } else {
      const e = ix.endings[s.ending];
      screen = { kind: "end", ending: { id: e.id, name: fill(e.name), verdict: fill(e.verdict) }, years: s.years, cause: ph.cause, logbook: s.logbook.slice(), seed: s.seed };
    }
    // Labels for the five beats on the route flown this trip; null before the first bid.
    const beatLabels = s.roster ? { ...content.lines.beatLabels[s.roster.route] } : null;
    return { header, outcome: s.outcome.slice(), beats: s.beats.slice(), beatOf: s.beatOf.slice(), tripEnd: s.tripEnd, beatLabels, screen, actions: legalActions(content, s) };
  }

  const api = { BEATS, special, index, current, optionFx, visible, visibleRoutes, openPriorities, legalActions, getView };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).view = api;
})();
