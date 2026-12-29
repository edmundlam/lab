/* Pilot Life v2 UI: the only DOM code. It renders getView, sends actions from view.actions, and saves {seed, absurdity, mode, moves}. */
(function () {
  "use strict";
  // The content version is the `?v=` on this script's own tag. Saves and replay links carry it, so a run made on other content is flagged instead of replaying into a different story.
  const VER = (document.currentScript && new URL(document.currentScript.src).searchParams.get("v")) || "";
  const P = globalThis.PL2, E = P.engine.createEngine(P.CONTENT), M = P.moves, V = P.view, EN = P.endorsements;
  const $ = (s) => document.querySelector(s);
  // This page without its query or hash: where replay links point and where the menu sends a replay.
  const BASE = location.href.split(/[?#]/)[0];
  const h = (t, a, ...k) => {
    const e = document.createElement(t);
    if (a) for (const [n, v] of Object.entries(a)) {
      if (v == null || v === false) continue;
      if (n === "class") e.className = v; else if (n === "text") e.textContent = v;
      else if (n.startsWith("on")) e.addEventListener(n.slice(2), v); else e.setAttribute(n, v === true ? "" : v);
    }
    for (const c of k.flat()) if (c != null && c !== false) e.append(c);
    return e;
  };
  // A note opened from the header hands focus to CONTINUE when it closes, so Enter goes on instead of reopening the note.
  const gloss = P.gloss.createGloss({ $, h, refocusTo: (from) => (from.closest("#hdr") && $("#cont")) || from });
  const rich = gloss.rich;

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("pilotlife2." + k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("pilotlife2." + k, JSON.stringify(v)); } catch (e) { } },
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sfx = P.sound.createSound(store, globalThis.AudioContext || globalThis.webkitAudioContext);
  const PRINTS = ["normal", "fast", "off"];
  const S = { print: "normal", ...(reduced ? { print: "off" } : {}), ...store.get("settings", {}) };
  if (!PRINTS.includes(S.print)) S.print = reduced ? "off" : "normal";

  function track(name, data) {
    if (G.sandbox) return;
    try { if (window.umami && typeof window.umami.track === "function") window.umami.track(name, data); } catch (e) { }
  }
  const yearsBucket = (n) => (n < 10 ? "<10" : n < 20 ? "10-19" : n < 30 ? "20-29" : "30+");

  const ABS = P.CONTENT.tuning.absurdity, MODES = P.CONTENT.tuning.modes, MODE0 = P.CONTENT.tuning.defaultMode;
  const BASE0 = P.CONTENT.setup.base;
  const G = { seed: "", abs: ABS.default, mode: MODE0, base: BASE0, moves: [], sandbox: false, title: false, state: null, view: null, prev: null, bid: {}, pick: null, result: null, tripEnd: null, newBest: false, bestBefore: 0, book: null, slip: null, lockedTaps: 0, watch: null, timers: [] };
  const randomSeed = () => String(Math.floor(Math.random() * 1e6));
  const parseAbs = (x) => (ABS.levels.some((l) => String(l.id) === String(x)) ? Number(x) : null);
  // An old save has no mode and plays as the default; an unknown one does too, like an unknown absurdity.
  const parseMode = (x) => (typeof x === "string" && Object.hasOwn(MODES, x) ? x : MODE0);
  // An old link or save has no base and plays at the default airline; an unknown or hidden one (content shipped, airline not yet offered) does too.
  const parseBase = (x) => (P.rules.offeredBases(P.CONTENT).some((b) => b.id === x) ? x : BASE0);
  /** The run options a link or save names, each defaulted when it is missing or unknown. */
  const parseOpts = ({ absurdity, mode, base }) => ({ absurdity: parseAbs(absurdity) || ABS.default, mode: parseMode(mode), base: parseBase(base) });
  const runOpts = () => ({ absurdity: G.abs, mode: G.mode, base: G.base });
  const save = () => { if (!G.sandbox) store.set("save", { v: VER, seed: G.seed, ...runOpts(), moves: G.moves }); };

  function load(seed, opts, moves, sandbox) {
    if (moves.some((m) => M.parseMove(m).t === "next")) throw new Error("illegal: a replay cannot contain next");
    let state = E.newGame(String(seed), opts);
    for (const m of moves) state = E.act(state, M.parseMove(m)).state;
    Object.assign(G, { seed: String(seed), abs: opts.absurdity, mode: opts.mode, base: opts.base, moves: moves.slice(), sandbox, state, view: E.getView(state), ...freshCareer() });
  }
  /** The per-career screen state both a load and NEW RUN start from. `book` is always the stored one, never a replay's. */
  const freshCareer = () => ({ prev: null, bid: {}, pick: null, result: null, tripEnd: null, newBest: false, bestBefore: store.get("best", 0), book: readBook(), slip: null, lockedTaps: 0 });
  const parseMoves = (s) => String(s || "").split(";").map((x) => x.trim()).filter(Boolean);
  function startFresh(seed, opts) { load(seed || randomSeed(), opts, [], false); save(); }

  function doAct(action) {
    // All or nothing: everything that can throw runs before G changes, so a failure leaves the screen bound to its state.
    const pv = G.view;
    let state, view, result;
    try {
      state = E.act(G.state, action).state; view = E.getView(state);
      result = action.t !== "next" ? resultOf(pv.screen, action, view) : null;
    } catch (e) { return flash(e.message); }
    if (action.t === "next") {
      Object.assign(G, { sandbox: false, seed: state.seed, moves: [], ...freshCareer() });
      history.replaceState(null, "", BASE);
    } else { G.moves.push(M.formatMove(action)); G.prev = pv.header; }
    // A trip that ended prints its changes on their own TRIP ENDS screen after the slip; the engine knows nothing of that step.
    Object.assign(G, { state, view, result, bid: {}, pick: null, tripEnd: view.tripEnd && Object.keys(view.tripEnd).length ? view.tripEnd : null });
    if (G.result) $("#live").textContent = "Result: " + [...G.result.outcome, ...G.result.beats.map((b) => b.text)].join(" ");
    save();
    if (action.t === "home") track("run_start", { background: G.state.background, home: G.state.homeSetup, absurdity: G.abs, mode: G.mode });
    if (G.view.screen.kind === "end" && pv.screen.kind !== "end") onEnd();
    render();
  }
  function onEnd() {
    const sc = G.view.screen, best = store.get("best", 0);
    G.bestBefore = best;
    if (!G.sandbox && sc.years > best) { store.set("best", sc.years); G.newBest = true; }
    track("run_end", { ending: sc.ending.id, cause: sc.cause, years: yearsBucket(sc.years), mode: G.mode });
    // A replay never writes the book or earns an endorsement, as it never writes BEST.
    if (G.sandbox) return;
    const goal = EN.goalOf(G.book);
    const { book, fresh } = EN.record(G.book, G.state, new Date().toLocaleDateString("en-CA"), { lockedTaps: G.lockedTaps });
    G.book = book;
    store.set("endorsements", book);
    G.slip = { endorsements: fresh, printed: false, goal, met: !!goal && fresh.some((d) => d.id === goal.id) };
    for (const d of fresh) track("endorsement", { id: d.id, careers: book.careers });
  }
  const readBook = () => EN.parseBook(store.get("endorsements", null));
  // What the result page prints for `action` taken on screen `sc`, or null when the action printed nothing (setup).
  // The kick line names the screen and the option picked. A bid's own line (granted or refused) is its outcome, not a beat.
  // Each beat line is { tag, text }: the trip beat that drew no card and printed it instead. Trip-end changes are not on the slip.
  function resultOf(sc, action, v) {
    if (!v.outcome.length && !v.beats.length) return null;
    let outcome = v.outcome, beats = v.beats.map((text, i) => ({ tag: v.beatOf[i] && v.beatLabels[v.beatOf[i]], text }));
    const name = (list, id) => list.find((x) => x.id === id).name;
    const picked = action.t === "choose" ? sc.options.find((o) => o.i === action.i).label
      : action.t === "bid" ? `${name(sc.routes, action.route)}, ${name(sc.priorities, action.priority)}` : null;
    if (sc.kind === "bid") [outcome, beats] = [[beats[0].text, ...outcome], beats.slice(1)];
    const title = { card: sc.title, check: `UPGRADE CHECK ${sc.step}/3`, crossroads: sc.title || "CROSSROADS", bid: "ROSTER REQUESTS" }[sc.kind];
    const rolled = v.risk && sc.options && sc.options.find((o) => o.i === action.i).risk;
    return { kick: picked ? `${title}: ${picked}` : title, outcome, beats, done: false, ...(rolled ? { risk: { ...v.risk, odds: rolled.odds.label } } : {}) };
  }
  const act = (pred) => G.view.actions.find(pred);
  const chooseAction = (i) => act((a) => a.t === "choose" && a.i === i);
  function flash(msg) { const e = $("#screen").appendChild(h("p", { class: "err", role: "alert", text: msg })); setTimeout(() => e.remove(), 4000); }

  // True once per game state, so a re-render (PRINT toggle, MENU and back) does not replay a screen's stamp sound.
  let shownFor = null;
  const firstShow = () => shownFor !== G.state && !!(shownFor = G.state);
  const HOLD_MS = 300, RISK_PAUSE_MS = 700;
  const dots = (n) => "●".repeat(n) + "○".repeat(3 - n);

  // Ten cells. The changed span is coloured, at least one cell so a 1-point change shows: green filled for a gain, red hollow for a loss, so the filled cells always match the value.
  function barCells(m, prev) {
    const cap = Math.round(m.max / 10), run = (from, to, ch, cls) => (to > from ? [h("span", { class: cls, text: ch.repeat(to - from) })] : []);
    if (prev == null || prev === m.value) { const filled = Math.round(m.value / 10); return [...run(0, filled, "█"), ...run(filled, cap, "░"), ...run(Math.max(cap, filled), 10, "·")]; }
    const lo = Math.min(m.value, prev), hi = Math.max(m.value, prev), a = Math.min(Math.round(lo / 10), 9), b = Math.max(Math.round(hi / 10), a + 1);
    return [...run(0, a, "█"), ...run(a, b, m.value > prev ? "█" : "░", m.value > prev ? "g" : "l"), ...run(b, cap, "░"), ...run(Math.max(b, cap), 10, "·")];
  }

  /** `reset`: the value was set to a fixed number (a move, a stay, a check), so it shows "reset" in plain ink, not a loss. */
  function bar(m, prev, flip, reset) {
    const d = prev == null ? 0 : m.value - prev;
    const label = h("span", { class: "n" }, gloss.term(m.id, m.name), m.perk ? h("span", { class: "perk", title: "Perk active", "aria-label": "perk active", text: "★" }) : null);
    return h("div", { class: "bar" + (m.low && !m.out ? " low" : "") + (m.out ? " out" : "") + (m.perk ? " perk" : "") + (flip ? " flip" : ""), "data-meter": m.id },
      label,
      m.out ? h("span", { class: "m", text: "OUT" })
        : [h("span", { class: "m", role: "meter", "aria-label": `${m.name}${m.perk ? ", perk active" : ""}${m.low ? ", low" : ""}`, "aria-valuemin": 0, "aria-valuemax": m.max, "aria-valuenow": m.value }, barCells(m, prev)),
          h("span", { class: "v", text: String(m.value) + (m.max < 100 ? "/" + m.max : "") }),
          reset ? h("span", { class: "d reset", text: "reset" }) : d ? h("span", { class: "d " + (d > 0 ? "up" : "down"), text: (d > 0 ? "+" : "") + d }) : null]);
  }

  // The slip shows the header before the trip ended, with the choice's own changes; TRIP ENDS shows the drain against that.
  function renderHeader() {
    const v = G.view, el = $("#hdr"), pm = {}, onTripEnds = screenKind() === "tripEnds", hd = G.result && v.headerBefore ? v.headerBefore : v.header;
    const was = onTripEnds ? v.headerBefore : G.prev, flipped = new Set(onTripEnds && v.perkFlips ? v.perkFlips.map((f) => f.id) : []);
    for (const m of was ? was.meters : []) pm[m.id] = m.value;
    const senD = was ? was.seniority.n - hd.seniority.n : 0;
    const [career] = hd.meters.filter((m) => m.id === "career"), resetCareer = !!(G.result && v.careerReset && was && pm.career !== career.value);
    // A large single loss (past the three-dot size) shakes the header once, on the slip that shows it.
    const big = !!(G.result && !onTripEnds && !G.result.shook && was && hd.meters.some((m) => m.id !== "career" && pm[m.id] != null && pm[m.id] - m.value > P.CONTENT.tuning.dots[1]));
    if (big) G.result.shook = true;
    el.classList.toggle("shake", big);
    el.replaceChildren(
      h("div", { class: "hl1" }, h("span", {}, gloss.term("years", "YEARS"), " ", h("b", { class: "hi", text: String(hd.years) })), h("span", { class: "pos", text: hd.level }), h("span", { class: "dim", text: `AGE ${hd.age} · TRIP ${hd.trip}` })),
      ...(hd.roster ? [h("div", { class: "roster", id: "roster", text: `${hd.roster.route.toUpperCase()} · PROTECTING ${hd.roster.priority.toUpperCase()}` })] : []),
      h("div", { class: "bars" }, hd.meters.filter((m) => m.id !== "career").map((m) => bar(m, pm[m.id], flipped.has(m.id)))),
      h("div", { class: "careerrow" }, bar(career, resetCareer ? null : pm.career, flipped.has("career"), resetCareer),
        h("label", { class: "sen" }, gloss.term("seniority", "SENIORITY"), " ", h("output", { id: "sen", "aria-label": `Seniority number ${hd.seniority.n} of ${hd.seniority.of}, ${hd.seniority.mostSenior} is most senior${senD ? `, ${senD > 0 ? "up" : "down"} ${Math.abs(senD)}` : ""}`, text: `No. ${hd.seniority.n} of ${hd.seniority.of}` }), senD ? h("span", { class: "d " + (senD > 0 ? "up" : "down"), "aria-hidden": "true", text: ` ${senD > 0 ? "▲" : "▼"}${Math.abs(senD)}` }) : null)),
      h("p", { class: "legend" }, h("span", { class: "perk", "aria-hidden": "true", text: "★" }), " bright bar: perk on · ", h("span", { class: "bad", text: "red bar" }), " low · changes: ", h("span", { class: "good", text: "green" }), " gain, ", h("span", { class: "bad", text: "red" }), " loss · ▲▼ direction shown on career choices and low meters · ", h("span", { class: "bad", text: "⚠" }), " can end the run · No. ", String(hd.seniority.mostSenior), " = most senior"));
    el.hidden = false;
  }

  /** The CREWTRAK line printer feeding `feed` (papers and tears), whose `lines` it reveals one at a time at the PRINT pace.
   *  `start()` prints; `finish(fromSkip)` shows every line at once and calls `onDone(fromSkip)`, once. A tap on the paper skips.
   *  Its timers sit in G.timers too, so a re-render cancels a printer it threw away. */
  function linePrinter(feed, lines, onDone) {
    const head = h("div", { class: "printer", "aria-hidden": "true" }, h("span", { class: "lbl", text: "CREWTRAK/87 LINE PRINTER" }), h("span", { class: "led" }), h("span", { class: "slot" }));
    const prt = h("div", { class: "prt" }, head, h("div", { class: "feed" }, feed)), own = [], pace = P.printer.paceFor(S.print);
    let done = false;
    const later = (fn, ms) => { const t = setTimeout(fn, ms); own.push(t); G.timers.push(t); };
    const finish = (fromSkip = true) => {
      if (done) return;
      done = true; own.forEach(clearTimeout); lines.forEach((p) => (p.hidden = false)); head.classList.remove("on"); prt.classList.remove("printing");
      onDone(fromSkip);
    };
    const start = () => {
      if (done) return;
      const { at, total } = P.printer.plan(lines.length, pace);
      head.classList.add("on");
      // A line marked data-pause holds the paper a beat before the next one prints: the suspense of a risk roll.
      let shift = 0;
      lines.forEach((p, i) => { later(() => { p.hidden = false; sfx.play(p.dataset.sfx || "tick"); }, at[i] + shift); if (p.dataset.pause) shift += RISK_PAUSE_MS; });
      later(() => finish(), total + shift);
    };
    if (pace) { lines.forEach((p) => (p.hidden = true)); prt.classList.add("printing"); prt.addEventListener("click", () => finish()); }
    return { prt, start, finish, printing: !!pace };
  }

  // The result page: the choice's slip feeds out of the line printer one line at a time, then CONTINUE goes on to the next screen.
  // SKIP (the button, Enter or a tap on the paper) prints the rest at once. A slip that finished once (`r.done`) re-renders finished.
  function result(r) {
    // A risk roll: the lines up to the roll print, a pause, then the verdict. Bad risk: the risk text in red, or a CLOSE CALL stamp. Luck: the text in green and a LUCKY stamp, or nothing at all.
    const rk = r.risk, hit = rk && rk.hit, plain = hit ? r.outcome.filter((_, i) => i !== rk.at) : r.outcome, tag = rk && (rk.good ? "LUCK" : "RISK");
    const stamp = (text) => h("p", { class: "stampline", "data-sfx": "thunk" }, h("span", { class: "stamp ok", text }));
    const roll = !rk || (rk.good && !hit) ? [] : [h("p", { class: "roll", "data-pause": "1", text: `${tag}: ${rk.odds}. ROLLING...` }),
      ...(hit ? [h("p", { class: "out " + (rk.good ? "luck-hit" : "risk-hit"), "data-sfx": rk.good ? "tick" : "low", text: r.outcome[rk.at] }), ...(rk.good ? [stamp("LUCKY")] : [])] : [stamp("CLOSE CALL")])];
    const lines = [h("p", { class: "kick", text: r.kick }), ...plain.map((l) => h("p", { class: "out", text: l })), ...roll, ...r.beats.flatMap((b) => [b.tag && h("p", { class: "src", text: b.tag }), h("p", { class: "dim", text: b.text })].filter(Boolean))];
    let done = false, held = () => false;
    const btn = h("button", { class: "go", id: "cont", type: "button", text: "SKIP [ENTER]", onclick: () => { if (!done) return printer.finish(); if (held()) return; G.result = null; G.prev = null; render(); } });
    const printer = linePrinter([h("div", { class: "paper receipt" }, lines), h("div", { class: "tear" })], lines, (fromSkip) => { btn.textContent = "CONTINUE [ENTER]"; done = r.done = true; if (fromSkip) held = holdClick(); });
    if (!printer.printing || r.done) printer.finish(false); else printer.start();
    return [h("h1", { class: "scr", id: "ttl", tabindex: "-1", text: "RESULT" }), printer.prt, h("div", { class: "row" }, btn)];
  }

  /** Starts a HOLD_MS window; the returned check is true inside it. CONTINUE sits where SKIP was (and where the last choice was), so a click or Enter aimed at that spot must not also activate it. */
  const holdClick = () => { const until = performance.now() + HOLD_MS; return () => performance.now() < until; };

  function tripEnds() {
    const text = `${P.CONTENT.tuning.yearsPerTrip} years go by.`, held = holdClick();
    const flips = G.view.perkFlips || [];
    if (flips.some((f) => f.on) && firstShow()) G.timers.push(setTimeout(() => sfx.play("thunk"), 250));
    $("#live").textContent = "Trip ends. " + [...G.view.header.meters.filter((m) => G.view.tripEnd[m.id]).map((m) => `${m.name} ${P.rules.signed(G.view.tripEnd[m.id])}`), ...flips.map((f) => f.text)].join(", ");
    return [h("h1", { class: "scr", id: "ttl", tabindex: "-1", text: "TRIP ENDS" }), h("p", { class: "ev", text }),
      ...flips.map((f) => h("p", { class: "flip-line " + (f.on ? "perk" : "bad"), text: (f.on ? "★ " : "") + f.text })),
      h("div", { class: "row" }, h("button", { class: "go", id: "cont", type: "button", text: "CONTINUE [ENTER]", onclick: () => { if (held()) return; G.tripEnd = null; G.prev = null; render(); } }))];
  }

  function beatsStrip(sc, labels) {
    const now = sc.beatsDone.length;
    return h("ol", { class: "beats", "aria-label": "Trip progress" }, V.BEATS.map((b, i) => {
      const state = i < now ? "done" : i === now ? "now" : "todo";
      return h("li", { class: "beat " + state, "aria-current": state === "now" ? "step" : null },
        h("span", { "aria-hidden": "true", text: state === "done" ? "✓ " : state === "now" ? "▶ " : "· " }), gloss.labelTerm(labels[b]), h("span", { class: "sr", text: ", " + state }));
    }));
  }

  const dotsRow = (d, signs = {}) => h("span", { class: "dots" }, Object.entries(d).map(([m, n]) => {
    const g = P.rules.dotGlyph(n, signs[m], dots(n));
    return h("span", { class: "dm" }, P.rules.NAME[m], " ", h("span", { class: g.tone, "aria-hidden": "true", text: g.text }), h("span", { class: "sr", text: ` ${g.word ? g.word + ", " : ""}${n} of 3` }));
  }));

  function optionButtons(options, onPick) {
    return h("div", { class: "opts" }, options.map((o) => {
      const ok = !o.locked;
      return h("button", { class: "opt" + (ok ? "" : " locked"), type: "button", "aria-disabled": ok ? null : "true", "data-i": o.i, onclick: () => (ok ? onPick(o) : o.label === "Stay and fly anyway" && G.lockedTaps++) },
        h("span", { class: "k", "aria-hidden": "true", text: String(o.i + 1) }), h("span", { class: "t", text: o.label }),
        dotsRow(o.dots, o.signs),
        o.risk ? h("span", { class: "x risk" + (o.risk.good ? " luck" : "") }, h("span", { class: "rl", text: (o.risk.good ? "LUCK: " : "RISK: ") + o.risk.odds.label }), " ", dotsRow(o.risk.dots, o.risk.signs)) : null,
        o.danger ? h("span", { class: "x danger", text: "⚠ This could end your career." }) : null,
        o.ends === "retire" ? h("span", { class: "x danger", "data-ends": "retire" }, h("span", { "aria-hidden": "true", text: "⚠ " }), "Ends your flying career", h("span", { class: "sr", text: ". Choosing this retires you from flying and ends the run." })) : null,
        o.locked ? h("span", { class: "x", text: "LOCKED: " + o.locked }) : null);
    }));
  }
  const pickChoice = (o) => doAct(chooseAction(o.i));

  // Picking a setup option only selects it (UI state, not a move): its exact changes show, and CONFIRM sends the move.
  function setup(sc) {
    const first = sc.step === "background" && !G.moves.length, sel = sc.options.find((o) => o.id === G.pick);
    const toggle = (o) => { G.pick = o.id; render(true); $("#live").textContent = `${o.name}. ` + o.changes.map((c) => c.text).join(". "); const b = document.querySelector(`#screen .opt[data-id="${o.id}"]`); if (b) b.focus(); };
    const change = (c) => h("li", {}, c.delta ? h("span", { class: "d " + (c.delta > 0 ? "up" : "down"), text: c.text }) : c.text);
    return [
      h("h1", { class: "scr", id: "ttl", tabindex: "-1", text: sc.title }),
      h("p", { class: "ev", text: sc.text }),
      first ? crewingNote() : null,
      first && sc.base ? basePicker(sc.base) : null,
      first ? absPicker(sc.absurdity) : null,
      ...(first ? modePicker(sc.mode) : []),
      first ? seedPicker() : null,
      h("div", { class: "opts", role: "group", "aria-labelledby": "ttl" }, sc.options.map((o, i) => h("button", { class: "opt" + (sel === o ? " sel" : ""), type: "button", "aria-pressed": String(sel === o), "data-i": i, "data-id": o.id, onclick: () => toggle(o) },
        h("span", { class: "k", "aria-hidden": "true", text: String(i + 1) }), h("span", { class: "t", text: o.name }), h("span", { class: "x", text: o.blurb }), dotsRow(o.dots)))),
      h("div", { class: "changes", id: "changes", "aria-live": "polite" }, sel ? [h("h2", { text: `${sel.name.toUpperCase()}: WHAT CHANGES` }), h("ul", {}, sel.changes.map(change))] : h("p", { class: "dim", text: "Pick one to see exactly what it changes." })),
      h("div", { class: "row" }, h("button", { class: "go", id: "confirm", type: "button", "aria-disabled": sel ? null : "true", text: "CONFIRM", onclick: () => sel && doAct(act((a) => a.id === sel.id)) })),
    ];
  }
  // Restarts the run on the setup screen and keeps focus on the picker button the player pressed.
  async function restart(opts, focusSel) {
    if (!(await okToReplaceSave())) return;
    load(G.seed, opts, [], false); save(); render(true);
    const b = document.querySelector(focusSel);
    if (b) b.focus();
  }
  /** A labelled row of toggle buttons; `group` adds attributes to the button group. */
  const segField = (id, label, buttons, group = {}) => h("div", { class: "field" }, h("span", { class: "dim", id, text: label }), h("div", { class: "seg", role: "group", "aria-labelledby": id, ...group }, buttons));
  const segButton = (attrs, text, on, onclick) => h("button", { type: "button", ...attrs, "aria-pressed": String(on), text, onclick });
  function basePicker(base) {
    return segField("basel", "AIRLINE", base.bases.map(({ id, name }) => segButton({ "data-base": id }, name, base.current === id, () => base.current !== id && restart({ ...runOpts(), base: id }, `[data-base="${id}"]`))));
  }
  function absPicker(abs) {
    return segField("absl", "ABSURDITY", abs.levels.map(({ id, name }) => segButton({ "data-abs": id }, `${id} ${name}`, abs.current === id, () => abs.current !== id && restart({ ...runOpts(), absurdity: id }, `[data-abs="${id}"]`))));
  }
  function modePicker(mode) {
    return [
      segField("tripl", "TRIP", mode.modes.map(({ id, name }) => segButton({ "data-mode": id }, name, mode.current === id, () => mode.current !== id && restart({ ...runOpts(), mode: id }, `[data-mode="${id}"]`))), { "aria-describedby": "triph" }),
      h("p", { class: "sub", id: "triph", text: "Highlights: 2-3 cards a trip. Full trip: a card for every part." }),
    ];
  }

  function seedPicker() {
    const input = h("input", { id: "seedin", value: G.seed, autocomplete: "off", spellcheck: "false" });
    const use = async (ev) => { ev.preventDefault(); const v = input.value.trim(); if (v && v !== G.seed && await okToReplaceSave()) { load(v, runOpts(), [], false); save(); render(); } };
    return h("form", { class: "field", onsubmit: use }, h("label", { class: "dim", for: "seedin", text: "SEED" }), input, h("button", { class: "go", type: "submit", text: "USE" }));
  }

  function card(sc) {
    return [
      beatsStrip(sc, G.view.beatLabels),
      h("h1", { class: "scr", id: "ttl", tabindex: "-1" }, h("span", { class: "dim", text: G.view.beatLabels[sc.beat] }), " ", sc.title),
      sc.cast ? castChip(sc.cast) : null,
      h("p", { class: "ev" }, rich(sc.text)),
      optionButtons(sc.options, pickChoice),
    ];
  }

  const face = (src, alt) => h("img", { class: "face", src, alt, width: 96, height: 96 });
  function castChip(c) {
    const role = P.gloss.GLOSSARY[c.role];
    const note = { title: c.name.toUpperCase(), img: face(c.face, c.name), text: [role && `${role.title}: ${role.text}`, c.blurb].filter(Boolean) };
    return h("div", { class: "who" },
      h("div", { class: "portrait" }, face(c.face, c.name), c.prop ? face(c.prop, "") : null),
      h("div", { class: "cast" }, gloss.noteTerm(`${c.name} (${c.role})`, note)));
  }

  function check(sc) {
    return [h("p", { class: "dim", text: `UPGRADE CHECK ${sc.step} OF 3` }), h("h1", { class: "scr", id: "ttl", tabindex: "-1", text: sc.title }), h("p", { class: "ev" }, rich(sc.text)),
      h("p", { class: "odds" }, "Odds so far: ", h("span", { class: "b " + sc.odds.id, text: sc.odds.label })), optionButtons(sc.options, pickChoice)];
  }

  function crossroads(sc) {
    return [
      h("h1", { class: "scr", id: "ttl", tabindex: "-1", text: sc.title || "CROSSROADS" }),
      h("p", { class: "ev" }, rich(sc.text)),
      (() => { const o = sc.options.find((x) => x.check); return o ? h("p", { class: "odds" }, "Option " + (o.i + 1) + " opens the ", gloss.term("upgrade", "upgrade"), " check. Odds: ", h("span", { class: "b " + o.odds.id, text: o.odds.label })) : null; })(),
      optionButtons(sc.options, pickChoice),
    ];
  }

  function bid(sc) {
    const sel = G.bid, a = sel.route && sel.priority ? act((x) => x.t === "bid" && x.route === sel.route && x.priority === sel.priority) : null;
    const toggle = (key, id) => { G.bid[key] = id; render(true); const b = document.querySelector(`[data-id="${id}"]`); if (b) b.focus(); };
    const group = (key, items, body) => h("div", { class: "opts", role: "group", "aria-labelledby": "g-" + key }, items.map((it) => body(it, sel[key] === it.id)));
    return [
      h("h1", { class: "scr", id: "ttl", tabindex: "-1", text: "ROSTER REQUESTS" }),
      h("p", { class: "sub" }, "Pick a route and one priority. The routes below show your odds of ", gloss.term("bid", "getting your request"), ". A refused request puts you on ", gloss.term("standby", "standby"), "."),
      h("h2", { id: "g-route", text: "ROUTE" }),
      group("route", sc.routes, (r, on) => h("button", { class: "opt" + (on ? " sel" : ""), type: "button", "aria-pressed": String(on), "data-id": r.id, onclick: () => toggle("route", r.id) },
        h("span", { class: "t", text: r.name }), h("span", { class: "b " + r.odds.id, text: r.odds.label }), h("span", { class: "x", text: r.blurb }))),
      h("h2", { id: "g-priority", text: "PRIORITY" }),
      h("p", { class: "sub", text: "Your priority meter drains slower until the next roster requests." }),
      group("priority", sc.priorities, (p, on) => h("button", { class: "opt" + (on ? " sel" : ""), type: "button", "aria-pressed": String(on), "data-id": p.id, onclick: () => toggle("priority", p.id) },
        h("span", { class: "t", text: p.name }), h("span", { class: "x", text: p.blurb || "" }))),
      h("div", { class: "row" }, h("button", { class: "go", id: "confirm", type: "button", "aria-disabled": a ? null : "true", text: "SUBMIT REQUEST", onclick: () => a && doAct(a) })),
    ];
  }

  function end(sc) {
    // A replay's ending counts on the stub, as its years count toward BEST there, without touching the book.
    const shown = G.sandbox ? EN.withCareer(G.book, G.state) : G.book;
    const best = Math.max(store.get("best", 0), sc.years), link = replayLink();
    if (firstShow()) G.timers.push(setTimeout(() => sfx.play("thunk"), 250));
    return [
      h("h1", { class: "scr", id: "ttl", tabindex: "-1", text: "END OF CAREER" }),
      h("div", { class: "pass" },
        h("div", { class: "main" },
          h("span", { class: "stamp" + (sc.cause === "retired" ? " ok" : ""), text: sc.cause.toUpperCase() }),
          h("h2", { text: sc.ending.name }), h("p", { class: "verdict" }, rich(sc.ending.verdict)),
          h("span", { class: "lab", text: "LOGBOOK" }), h("ul", {}, sc.logbook.map((l) => h("li", { text: l })))),
        h("div", { class: "stub" },
          h("div", {}, h("span", { class: "lab", text: "YEARS FLOWN" }), h("div", { class: "big", text: String(sc.years) }), h("div", { class: "rank", text: G.newBest ? "NEW BEST" : `BEST ${best}` }), h("div", { class: "rank", text: `ENDINGS ${EN.distinctEndings(shown)} OF ${P.CONTENT.endings.length}` })),
          h("div", {}, h("span", { class: "lab", text: "SEED" }), h("div", { class: "seed", text: sc.seed })),
          h("a", { class: "replay", href: link, text: "REPLAY LINK" }))),
      G.slip && G.slip.endorsements.length ? endorsementSlips(G.slip) : null,
      G.slip && G.slip.goal ? h("p", { class: "note" + (G.slip.met ? " met" : ""), text: `CREWING NOTE: ${G.slip.goal.name.toUpperCase()}. ${G.slip.goal.text} ${G.slip.met ? "MET." : "NOT MET."}` }) : null,
      h("div", { class: "row" }, h("button", { class: "go", type: "button", text: "NEW RUN", onclick: async () => (await okToReplaceSave()) && doAct(act((a) => a.t === "next")) }),
        h("button", { class: "ghost", type: "button", "aria-haspopup": "dialog", text: "ENDORSEMENTS", onclick: endorsementList }),
        h("button", { class: "ghost", type: "button", text: "MENU", onclick: toMenu })),
    ];
  }
  const MONTHS = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" ");
  const dateText = (on) => { const [y, m, d] = on.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
  /** Opens #dlg titled `title` over `body`, with `buttons` in a row; the last button takes focus. */
  function openDialog(title, body, buttons) {
    const d = $("#dlg");
    d.replaceChildren(h("h2", { id: "dlgT", text: title }), ...body, h("div", { class: "row" }, buttons));
    d.returnValue = "";
    d.showModal(); buttons[buttons.length - 1].focus();
    return d;
  }
  const showDialog = (title, ...body) => openDialog(title, body, [h("button", { class: "go", type: "button", text: "CLOSE", onclick: () => $("#dlg").close() })]);
  function endorsementList() {
    const list = EN.listOf(G.book);
    const fresh = new Set(G.slip ? G.slip.endorsements.map((d) => d.id) : []);
    const entry = (x) => h("li", { class: x.on ? "got" : "" }, x.classified
      ? [h("b", { text: "CLASSIFIED" }), h("span", { class: "x", text: "Safety is aware." })]
      : [h("b", { text: x.name.toUpperCase() }), h("span", { class: "x", text: x.text }), h("span", { class: "on" }, fresh.has(x.id) ? h("b", { class: "new", text: "NEW " }) : null, x.on ? "ENDORSED " + dateText(x.on) : x.progress ? `${x.progress[0]} OF ${x.progress[1]}` : "NOT YET")]);
    showDialog(`ENDORSEMENTS ${list.filter((x) => x.on).length} OF ${list.length}`, h("ul", { class: "endorsements" }, list.map(entry)));
  }
  // Under the boarding pass one printer feeds a slip for each endorsement this career earned, at the PRINT pace, once.
  // It starts when the printer scrolls into view, since on a phone it sits below the pass. A tap on the paper prints the rest at once; a re-render shows them printed.
  function endorsementSlips(slip) {
    if (!slip.announced) { slip.announced = true; $("#live").textContent = slip.endorsements.map((d) => `Endorsement earned: ${d.name}. ${d.text}`).join(" "); }
    const papers = slip.endorsements.map((d) => [h("p", { class: "kick", text: d.hidden ? "ENDORSEMENT · DECLASSIFIED" : "ENDORSEMENT" }), h("p", { class: "out", text: d.name.toUpperCase() }), h("p", { class: "dim", text: d.text })]);
    const watch = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { watch.disconnect(); printer.start(); } }, { threshold: 0.3 });
    const printer = linePrinter(papers.flatMap((ls) => [h("div", { class: "paper receipt" }, ls), h("div", { class: "tear" })]), papers.flat(), () => { slip.printed = true; watch.disconnect(); });
    if (!printer.printing || slip.printed) printer.finish(false); else { G.watch = watch; watch.observe(printer.prt); }
    return printer.prt;
  }
  // The title screen sits over the saved run: CONTINUE shows it, NEW GAME replaces it (asking first when it is in progress).
  // A finished run continues onto its end screen, so MENU never loses the boarding pass.
  const runInProgress = () => G.moves.length > 0 && G.view.screen.kind !== "end";
  const leaveTitle = () => { G.title = false; render(); };
  function toMenu() {
    // A replay is not the player's run, so the menu reloads the page onto their own save.
    if (G.sandbox) return location.assign(BASE);
    G.title = true; render();
  }
  // A finished career moves on as NEW RUN does on its end screen; an abandoned one starts over on a random seed.
  async function newGame() {
    if (runInProgress() && !(await ask("Abandon your run in progress and start a new one?", "ABANDON RUN"))) return;
    G.title = false;
    if (G.view.screen.kind === "end") return doAct(act((a) => a.t === "next"));
    if (G.moves.length) startFresh(randomSeed(), runOpts());
    render();
  }
  /** The CREWING NOTE: the one unearned endorsement the book suggests for the next career, or nothing once all are earned. */
  const crewingNote = () => { const g = EN.goalOf(G.book); return g ? h("p", { class: "note" }, h("b", { text: "CREWING NOTE: " }), `${g.name.toUpperCase()}: ${g.text}`) : null; };
  function title() {
    const best = store.get("best", 0), menu = [
      ...(G.moves.length ? [{ label: "CONTINUE", run: leaveTitle }] : []),
      { label: "NEW GAME", run: newGame },
      { label: "HOW TO PLAY", run: () => showDialog("HOW TO PLAY", ...P.gloss.HOW_TO_PLAY.map((t) => h("p", { text: t }))), dialog: true },
      { label: "ENDORSEMENTS", run: endorsementList, dialog: true },
      { label: "SETTINGS", run: settingsDialog, dialog: true },
      { label: "ABOUT", run: aboutDialog, dialog: true },
    ];
    return [
      h("picture", { class: "cover" }, h("source", { media: "(min-width:641px)", srcset: "art/pilot-life-og-1200x630.png", width: 1200, height: 630 }),
        h("img", { src: "art/pilot-life-square-1080.png", width: 1080, height: 1080, alt: "Pixel art: a small jet climbing away over a runway toward a setting sun, under the title PILOT LIFE" })),
      h("h1", { class: "scr", id: "ttl", tabindex: "-1" }, h("span", { class: "sr", text: "Pilot Life 2: " }), "FIFTEEN TRIPS"),
      G.book.careers ? h("p", { class: "stats", text: `BEST ${best} · ENDINGS ${EN.distinctEndings(G.book)} OF ${P.CONTENT.endings.length} · CAREERS ${G.book.careers}` }) : null,
      crewingNote(),
      h("div", { class: "opts menu" }, menu.map(({ label, run, dialog }, i) => h("button", { class: "opt", type: "button", "data-i": i, onclick: run, "aria-haspopup": dialog && "dialog" },
        h("span", { class: "k", "aria-hidden": "true", text: String(i + 1) }), h("span", { class: "t", text: label })))),
    ];
  }
  function settingsDialog() {
    const buttons = PRINTS.map((p) => segButton({ "data-print": p }, p.toUpperCase(), S.print === p, () => {
      setPrint(p);
      for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.print === p));
    }));
    showDialog("SETTINGS", segField("printl", "PRINT", buttons),
      h("p", { class: "sub", text: "PRINT sets how fast result slips print. OFF shows each slip at once. The PRINT button in the top bar changes it too." }));
  }
  function aboutDialog() {
    showDialog("ABOUT", h("p", { text: "Pilot Life 2: Fifteen Trips. A game by Edmund Lam." }),
      h("p", {}, h("a", { href: "https://edmundlam.github.io/", text: "edmundlam.github.io" }), " · ", h("a", { href: "https://edmundlam.github.io/lab/", text: "More from the lab" })),
      h("p", { class: "dim", text: `Version ${VER}` }));
  }
  const SCREENS = { setup, card, check, crossroads, bid, end, title, tripEnds, result: () => result(G.result) };
  /** The SCREENS key showing now: the title, a slip over the run (a result or TRIP ENDS), or the run's own screen. */
  const screenKind = () => (G.title ? "title" : G.result ? "result" : G.tripEnd ? "tripEnds" : G.view.screen.kind);

  function replayLink() {
    return `${BASE}?seed=${encodeURIComponent(G.seed)}&abs=${G.abs}&mode=${G.mode}&base=${G.base}&v=${encodeURIComponent(VER)}&moves=${encodeURIComponent(G.moves.join("; "))}`;
  }

  /** True while a result slip or TRIP ENDS is the screen, where Enter means CONTINUE. */
  const onSlip = () => ["result", "tripEnds"].includes(screenKind());
  // Only with ?debug=1: each ladder move and whether the run could be offered it now, so "did I miss long haul?" has an answer.
  const debugPanel = () => h("section", { id: "debug", class: "note", "aria-label": "Debug" }, h("b", { text: "DEBUG: crossroads" }),
    h("ul", null, V.crossroadsStatus(P.CONTENT, G.state).map((r) => h("li", { class: r.met ? "good" : "dim", text: `${r.met ? "MET" : "no"} ${r.id}: ${r.from} to ${r.to}${r.why ? ", " + r.why : ""}` }))));
  function render(keepFocus) {
    const kind = screenKind();
    G.timers.forEach(clearTimeout); G.timers = [];
    if (G.watch) { G.watch.disconnect(); G.watch = null; }
    if (kind === "title") $("#hdr").hidden = true; else renderHeader();
    $("#screen").replaceChildren(...SCREENS[kind](G.view.screen).filter(Boolean));
    if (G.debug && kind !== "title") $("#screen").append(debugPanel());
    $("#btnMenu").hidden = kind === "title";
    $("#seedline").textContent = `SEED ${G.seed} · ABS ${G.abs} · ${MODES[G.mode].name}`;
    printLabel();
    $("#banner").hidden = !G.sandbox;
    if (G.sandbox) $("#banner").replaceChildren("REPLAY of seed " + G.seed + ". Your saved run is untouched. ", h("a", { href: BASE, text: "PLAY YOUR OWN" }));
    if (!keepFocus) { const t = $(onSlip() ? "#cont" : "#ttl"); if (t) t.focus({ preventScroll: false }); }
  }

  $("#btnGloss").onclick = gloss.glossaryDialog;
  // A slip already printing finishes at once rather than restarting at the new pace.
  function setPrint(p) { if (G.result) G.result.done = true; if (G.slip) G.slip.printed = true; S.print = p; store.set("settings", S); printLabel(); }
  function printLabel() { $("#btnPrint").textContent = "PRINT: " + S.print.toUpperCase(); }
  $("#btnPrint").onclick = () => { setPrint(PRINTS[(PRINTS.indexOf(S.print) + 1) % PRINTS.length]); render(false); };
  // A small speaker toggle in the header, not in SETTINGS. The click that turns sound on also creates the AudioContext.
  function soundLabel() { const b = $("#btnSound"); b.textContent = sfx.on ? "♪ ON" : "♪ OFF"; b.setAttribute("aria-pressed", String(sfx.on)); b.setAttribute("aria-label", "Sound"); }
  $("#btnSound").onclick = () => { sfx.toggle(); soundLabel(); };
  soundLabel();
  // Touch browsers grant audio only on touchend or click, so keep trying on every gesture until the context runs.
  const unlockOn = ["click", "touchend", "keydown"], tryUnlock = () => { if (sfx.unlock()) unlockOn.forEach((ev) => document.removeEventListener(ev, tryUnlock, true)); };
  unlockOn.forEach((ev) => document.addEventListener(ev, tryUnlock, true));
  $("#btnMenu").onclick = toMenu;
  document.addEventListener("keydown", (ev) => {
    if (onSlip() && ev.key === "Enter" && ev.repeat) return ev.preventDefault();
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.defaultPrevented || ev.target.matches("input") || $("#dlg").open || !$("#gloss").hidden) return;
    if (onSlip() && ev.key === "Enter" && !ev.target.matches("button,a,[role=button]")) { ev.preventDefault(); $("#cont").click(); return; }
    if (!/^[1-9]$/.test(ev.key)) return;
    const b = document.querySelector(`#screen .opt[data-i="${Number(ev.key) - 1}"]`);
    if (b) b.click();
  });

  /** Resolves true only on the confirm button; CANCEL and Escape resolve false. Focus starts on CANCEL. */
  function ask(text, okLabel) {
    const d = openDialog(text, [], [h("button", { class: "go", type: "button", text: okLabel, onclick: () => d.close("ok") }), h("button", { class: "ghost", type: "button", text: "CANCEL", onclick: () => d.close() })]);
    return new Promise((res) => d.addEventListener("close", () => res(d.returnValue === "ok"), { once: true }));
  }

  /** A replay starting a run of its own would overwrite the saved run; ask first when that run is still in progress. */
  async function okToReplaceSave() {
    const saved = store.get("save", null);
    if (!G.sandbox || !saved || !(saved.moves || []).length) return true;
    let inProgress = true;
    try { inProgress = E.replay(saved.seed, parseOpts(saved), saved.moves).phase.kind !== "end"; } catch (e) { /* a save that no longer replays is still the player's */ }
    return !inProgress || ask("This replaces your saved run in progress. Start a new run?", "START NEW RUN");
  }

  // A replay or save that no longer matches the game never touches storage: a broken replay opens a blank sandbox,
  // and a broken save is kept under pilotlife2.save.broken before a fresh run replaces it.
  function boot() {
    const q = new URLSearchParams(location.search), opts = parseOpts({ absurdity: q.get("abs"), mode: q.get("mode"), base: q.get("base") }), saved = store.get("save", null);
    let notice = null;
    G.debug = q.get("debug") === "1";
    if (q.get("seed") && q.get("moves") != null) {
      try { if (q.get("v") !== VER) throw new Error("another content version"); load(q.get("seed"), opts, parseMoves(q.get("moves")), true); }
      catch (e) { load(q.get("seed"), opts, [], true); notice = "This replay link no longer matches the game, so it starts from the beginning."; }
    } else if (q.get("seed")) { startFresh(q.get("seed"), opts); history.replaceState(null, "", BASE); }
    else if (saved && saved.seed) {
      try { if (saved.v !== VER) throw new Error("another content version"); load(saved.seed, parseOpts(saved), saved.moves || [], false); }
      catch (e) { store.set("save.broken", saved); startFresh(randomSeed(), parseOpts({})); notice = "Your saved run no longer matches the game, so a new run has started."; }
    } else startFresh(randomSeed(), opts);
    // A link opens its run directly; every other visit starts on the title screen.
    G.title = !q.get("seed");
    render();
    if (notice) flash(notice);
  }
  boot();
})();
