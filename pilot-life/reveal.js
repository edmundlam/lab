/* Pilot Life bid reveal: the AWARD RUN slip shown between SUBMIT BID and the result page.
   `describe` and `timeline` are pure and run under node. `render` turns a timeline into DOM, using the `h` the page passes in. */
(function () {
  "use strict";
  // Everything below is derived from BUDGET, so no number or count of picks can push the total past it.
  const BUDGET = 4500, INTRO = 400, HOLD = 500, STEP = 700, CHECK_MIN = 2500, AWARD = 500, COUNT_MIN = 1000, COUNT_MAX = 2000, COUNT_SOLO = 300;
  const pad4 = (n) => String(n).padStart(4, "0");
  const taken = (r, l) => (r.n > 1 ? `TAKEN by No. ${l.no}` : "CANCELLED BY THE OPERATOR");

  // What the reveal shows, from the finished bid. `names` maps a line id to its display name. Cosmetic numbers come from cyrb53, never the game RNG.
  function describe({ prefs, awardId, awardName, names, n, of, turn, seed, mode, fair }, cyrb53) {
    const won = prefs.indexOf(awardId), lostIds = won < 0 ? prefs : prefs.slice(0, won);
    const short = (id) => String(names(id)).split(" (")[0].toUpperCase();
    return {
      mode, n, of, turn, seed, fair, reserve: won < 0, award: awardName.toUpperCase(),
      lost: lostIds.map((id) => ({ name: short(id), no: n > 1 ? 1 + (cyrb53(`${seed}:rev:${turn}:${id}`) % (n - 1)) : 0 })),
      unpicked: prefs.slice(lostIds.length + (won < 0 ? 0 : 1)).map(short),
    };
  }

  // Ordered steps { at, op: "row" | "stamp" | "count", ... } and the total length in ms.
  function timeline(r) {
    const steps = [], awardLabel = r.reserve ? "RESERVE" : r.award, awardText = r.reserve && r.fair ? "AWARDED +1 FAIRNESS" : "AWARDED";
    if (r.mode === "ticker") {
      const solo = r.n <= 1, countMs = Math.min(solo ? COUNT_SOLO : COUNT_MIN + (COUNT_MAX - COUNT_MIN) * Math.min(1, r.n / r.of), BUDGET - AWARD - HOLD);
      const lost = r.lost.map((l, i) => ({ ...l, i, at: solo ? 100 : Math.round(countMs * (1 - Math.pow(1 - l.no / r.n, 1 / 3))) })).sort((a, b) => a.at - b.at);
      for (const l of lost) steps.push({ at: l.at, op: "row", row: l.i, label: solo ? l.name : `No. ${pad4(l.no)}  ${l.name}`, stamp: taken(r, l) });
      steps.push({ at: countMs, op: "count", text: "No. " + pad4(r.n) + "  YOU" });
      steps.push({ at: countMs + AWARD, op: "row", row: r.lost.length, label: awardLabel, stamp: awardText, ok: true });
      const counterAt = (ms) => (solo || ms >= countMs ? r.n : Math.max(1, Math.round(r.n * (1 - Math.pow(1 - ms / countMs, 3)))));
      return { steps, total: countMs + AWARD + HOLD, countMs, counterAt, counterLabel: (ms) => "No. " + pad4(counterAt(ms)) };
    }
    const seq = r.lost.length + 1, step = Math.min(Math.max(STEP, (CHECK_MIN - INTRO - HOLD) / seq), (BUDGET - INTRO - HOLD) / seq);
    for (let i = 0; i < seq; i++) {
      const at = INTRO + i * step, lost = i < r.lost.length;
      steps.push({ at, op: "row", row: i, label: lost ? r.lost[i].name : awardLabel, status: "CHECKING..." });
      steps.push({ at: at + step * 0.8, op: "stamp", row: i, stamp: lost ? taken(r, r.lost[i]) : awardText, ok: !lost });
    }
    return { steps, total: INTRO + seq * step + HOLD };
  }

  // Builds the slip. `apply(step)` plays one step, `tick(ms)` moves the ticker counter, `finish()` adds the unpicked note.
  function render(r, tl, h, flavour) {
    const rows = h("div", { class: "rrows" }), els = new Map();
    const counter = tl.counterLabel ? h("div", { class: "rcount", text: tl.counterLabel(0) }) : null;
    const slip = h("div", { class: "paper receipt rev", "aria-hidden": "true" }, h("p", { class: "dim kick", text: "CREWING SYSTEM 87.4 / AWARD RUN" }), h("p", { class: "nar", text: flavour }), counter, rows);
    const stamp = (st, s) => st.replaceChildren(h("span", { class: "stamp sm stampin" + (s.ok ? " ok" : ""), text: s.stamp }));
    return {
      slip,
      apply(s) {
        if (s.op === "count") { counter.textContent = s.text; return; }
        if (s.op === "row") { const st = h("span", { class: "rst", text: s.status || "" }); rows.append(h("div", { class: "rrow" }, h("span", { text: s.label }), st)); els.set(s.row, st); }
        if (s.stamp) stamp(els.get(s.row), s);
      },
      tick(ms) { if (counter && ms < tl.countMs) counter.textContent = tl.counterLabel(ms); },
      finish() { if (r.unpicked.length) rows.append(h("div", { class: "rrow dim" }, h("span", { text: r.unpicked.join(", ") }), h("span", { text: "NOT NEEDED" }))); },
    };
  }

  const PilotReveal = { BUDGET, describe, timeline, render };
  typeof module === "object" ? (module.exports = PilotReveal) : (globalThis.PilotReveal = PilotReveal);
})();
