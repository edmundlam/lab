/* Pilot Life v2 view: pure reads of (content, state): the current options, legal actions and the View a frontend renders. */
(function () {
  "use strict";
  const node = typeof module === "object" && module.exports;
  const U = node ? require("./rules.js") : globalThis.PL2.rules;
  const R = node ? require("./rng.js") : globalThis.PL2.rng;

  const BEATS = ["assignment", "air", "ground", "return", "home"];
  /** Check, out and skeleton cards, split out of the flat `decks.special` list by their `beat`. */
  const special = (content) => Object.fromEntries(["check", "out", "skeleton"].map((k) => [k, content.decks.special.filter((c) => c.beat === k)]));
  const byId = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  const cache = new WeakMap();
  /** Lookup tables for one content object, built once. */
  function index(content) {
    if (!cache.has(content)) {
      const cards = [...BEATS.flatMap((b) => content.decks[b]), ...content.decks.special];
      cache.set(content, { cards: byId(cards), moves: byId(content.ladder.moves), levels: byId(content.ladder.levels), routes: byId(content.ladder.routes), endings: byId(content.endings) });
    }
    return cache.get(content);
  }

  /** The card (or crossroads moves) the player is answering now, or null. */
  function current(content, s) {
    const ix = index(content), ph = s.phase;
    if (ph.kind === "trip") { const card = ix.cards[ph.plan[ph.at].card]; return { card, beat: ph.plan[ph.at].beat, list: card.options }; }
    if (ph.kind === "check") { const card = ix.cards[ph.cards[ph.step - 1]]; return { card, list: card.options }; }
    if (ph.kind === "crossroads") return { list: ph.options.map((id) => ix.moves[id]) };
    return null;
  }

  /** Options the player sees. Hidden ones (reading an out burner) are dropped before indexing; locked ones keep their place. */
  function visible(s, list) {
    return list.filter((o) => !U.readsOut(s, o.when)).map((o, i) => ({ i, o, locked: U.holds(s, o.when) ? null : o.why || U.lockedText(o.when) }));
  }

  /** True when `fx` alone, plus the MORALE hit of a life burner it puts out, would take REST, FILE or MORALE to 0. */
  function endsRun(s, fx, T) {
    const after = (m) => s.meters[m] + (fx[m] || 0);
    const outs = ["home", "friends"].filter((b) => !s.out[b] && after(b) <= 0).length;
    return after("rest") <= 0 || after("file") <= 0 || Math.min(after("morale"), s.moraleCap) - outs * T.out.moraleHit <= 0;
  }

  const visibleRoutes = (content, s) => content.ladder.routes.filter((r) => U.holds(s, r.when));
  const openPriorities = (content, s) => content.ladder.priorities.filter((p) => !s.out[p.id]);

  function legalActions(content, s) {
    const ph = s.phase;
    switch (ph.kind) {
      case "setup": return ph.step === "background" ? content.setup.backgrounds.map((b) => ({ t: "background", id: b.id })) : content.setup.homeSetups.map((h) => ({ t: "home", id: h.id }));
      case "bid": return visibleRoutes(content, s).flatMap((r) => openPriorities(content, s).map((p) => ({ t: "bid", route: r.id, priority: p.id })));
      case "trip": case "check": case "crossroads": return visible(s, current(content, s).list).filter((v) => !v.locked).map((v) => ({ t: "choose", i: v.i }));
      default: return [{ t: "next" }];
    }
  }

  function getView(content, s) {
    const T = content.tuning, ix = index(content), ph = s.phase;
    const fill = (t) => U.fillText(s, t, content);
    const optView = (v) => {
      const dots = U.previewOf(v.o.fx, T);
      for (const b of ["home", "friends"]) if (s.out[b]) delete dots[b];
      return { i: v.i, label: fill(v.o.label), dots, ...(v.locked ? { locked: v.locked } : {}), ...(endsRun(s, v.o.fx || {}, T) ? { danger: true } : {}) };
    };
    const header = {
      meters: U.METERS.map((id) => {
        const m = { id, value: s.meters[id], max: id === "morale" ? s.moraleCap : 100, low: id !== "career" && s.meters[id] <= T.lowAt, perk: U.perksActive(s).includes(id) };
        if (s.out[id]) m.out = true;
        return m;
      }),
      // `best` is the most senior value: No. 1 on a list, the top of a raw score.
      seniority: T.seniorityListSize ? { n: T.seniorityListSize - Math.round((s.seniority / T.seniorityMax) * (T.seniorityListSize - 1)), of: T.seniorityListSize, best: 1 } : { n: s.seniority, of: T.seniorityMax, best: T.seniorityMax },
      roster: s.roster ? { route: U.fillText(s, "{route}", content), priority: U.fillText(s, "{priority}", content) } : null,
      years: s.years, age: s.startAge + s.years, level: ix.levels[s.level].name, trip: s.trip,
    };
    let screen;
    if (ph.kind === "setup") {
      const list = ph.step === "background" ? content.setup.backgrounds : content.setup.homeSetups;
      screen = { kind: "setup", step: ph.step, options: list.map(({ id, name, blurb }) => ({ id, name, blurb })) };
    } else if (ph.kind === "bid") {
      screen = {
        kind: "bid",
        routes: visibleRoutes(content, s).map((r) => ({ id: r.id, name: r.name, blurb: r.blurb, odds: U.oddsLabel(U.bidOdds(s, T, r), T) })),
        priorities: openPriorities(content, s).map(({ id, name, blurb }) => ({ id, name, blurb })),
      };
    } else if (ph.kind === "trip") {
      const cur = current(content, s), role = cur.card.cast;
      const castEntry = role && s.cast[role] && content.cast.find((c) => c.id === s.cast[role]);
      screen = {
        kind: "card", beat: cur.beat,
        beatsDone: ph.plan.slice(0, ph.at).map((x) => ({ beat: x.beat, line: x.line || x.out })),
        title: fill(cur.card.title), text: fill(cur.card.text),
        ...(castEntry ? { cast: { name: castEntry.name, role } } : {}),
        options: visible(s, cur.list).map(optView),
      };
    } else if (ph.kind === "check") {
      const cur = current(content, s);
      screen = { kind: "check", step: ph.step, title: fill(cur.card.title), text: fill(cur.card.text), options: visible(s, cur.list).map(optView) };
    } else if (ph.kind === "crossroads") {
      const cur = current(content, s);
      // A variant hashed from seed, level and trip: fixed per run and crossroads, and it never draws from the game rng.
      const lv = ix.levels[s.level], vs = lv.crossroadsVariants;
      const text = (vs && vs.length ? vs[R.cyrb53(`${s.seed}:${s.level}:${s.trip}`) % vs.length] : lv.crossroads) || (content.ladder.crossroads && content.ladder.crossroads.text) || "A fork in the roster.";
      const odds = U.oddsLabel(U.passOdds(s, T, 0), T);
      screen = { kind: "crossroads", text: fill(text), options: visible(s, cur.list).map((x) => ({ ...optView(x), ...(x.o.check ? { check: true, odds } : {}) })) };
    } else {
      const e = ix.endings[s.ending];
      screen = { kind: "end", ending: { id: e.id, name: e.name, verdict: e.verdict }, years: s.years, cause: ph.cause, logbook: s.logbook.slice(), seed: s.seed };
    }
    return { header, outcome: s.outcome.slice(), beats: s.beats.slice(), screen, actions: legalActions(content, s) };
  }

  const api = { BEATS, special, index, current, visible, visibleRoutes, openPriorities, legalActions, getView };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).view = api;
})();
