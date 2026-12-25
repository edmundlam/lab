/* Pilot Life line printer: every result slip feeds out of it top line first, and a bid's slip checks each pick as it prints.
   `describe`, `rows`, `paceFor` and `plan` are pure and run under node. The page builds the DOM and plays the plan. */
(function () {
  "use strict";
  // ms per line: `feed` advances the paper, then the line waits `line`, `nar` or `check` (a CHECKING... row), and a stamp holds `hold`.
  // `cap` and `floor` bound the whole slip, so no amount of text can push it past the cap.
  const INTRO = 150;
  const SUSPENSE = { feed: 90, line: 90, nar: 300, check: 900, hold: 260, cap: 5500, floor: 3500 };
  const STEADY = { feed: 90, line: 110, nar: 110, check: 450, hold: 260, cap: 2800, floor: 0 };
  const FAST = { feed: 50, line: 50, nar: 50, check: 250, hold: 150, floor: 0 };
  const pad4 = (n) => String(n).padStart(4, "0");

  // What the bid's rows show, from the finished bid. `names` maps a line id to its display name. Cosmetic numbers come from cyrb53, never the game RNG.
  // `sure` marks a bid with Reserve ranked first, which the engine always awards, so its slip has nothing to be in suspense about.
  function describe({ prefs, awardId, awardName, names, n, of, turn, seed, fair }, cyrb53) {
    const won = prefs.indexOf(awardId), lostIds = won < 0 ? prefs : prefs.slice(0, won);
    const short = (id) => String(names(id)).split(" (")[0].toUpperCase();
    return {
      n, of, fair, reserve: won < 0, sure: prefs[0] === "reserve", award: awardName.toUpperCase(),
      lost: lostIds.map((id) => ({ name: short(id), no: n > 1 ? 1 + (cyrb53(`${seed}:rev:${turn}:${id}`) % (n - 1)) : 0 })),
      unpicked: prefs.slice(lostIds.length + (won < 0 ? 0 : 1)).map(short),
    };
  }

  // The bid's rows in print order: each taken pick, the award, then the picks it never needed. A row with `stamp` shows CHECKING... until it lands.
  function rows(r) {
    const taken = (l) => (r.n > 1 ? `TAKEN by No. ${pad4(l.no)}` : "CANCELLED BY THE OPERATOR");
    return [
      ...r.lost.map((l) => ({ label: l.name, stamp: taken(l), ok: false })),
      { label: r.reserve ? "RESERVE" : r.award, stamp: r.reserve && r.fair ? "AWARDED +1 FAIRNESS" : "AWARDED", ok: true },
      ...(r.unpicked.length ? [{ label: r.unpicked.join(", "), status: "NOT NEEDED" }] : []),
    ];
  }

  // The PRINTING setting's pacing for a slip, or null when printing is off. `run` is the bid's described run, or anything falsy for other slips.
  function paceFor(setting, run) {
    const bid = !!run && !run.sure;
    if (setting === "off") return null;
    if (setting === "fast") return { ...FAST, cap: bid ? 2500 : 1400 };
    return bid ? SUSPENSE : STEADY;
  }

  // Lines are { wait: "line" | "nar" | "check", stamp }. Returns a step per line, { at, feed, stampAt }, and the total in ms.
  // Too much text squeezes every line to fit the cap; too little stretches the CHECKING pauses up to the floor.
  function plan(lines, p) {
    if (!p) return { steps: lines.map((l) => ({ at: 0, feed: 0, ...(l.stamp && { stampAt: 0 }) })), total: 0 };
    const raw = lines.reduce((a, l) => a + p.feed + p[l.wait] + (l.stamp ? p.hold : 0), 0);
    const k = Math.min(1, (p.cap - INTRO) / raw), checks = lines.filter((l) => l.stamp).length;
    const extra = checks ? Math.max(0, p.floor - INTRO - raw * k) / checks : 0;
    let t = INTRO;
    const steps = lines.map((l) => {
      const s = { at: Math.round(t), feed: Math.round(p.feed * k) };
      t += (p.feed + p[l.wait]) * k;
      if (l.stamp) { t += extra; s.stampAt = Math.round(t); t += p.hold * k; }
      return s;
    });
    return { steps, total: Math.round(t) };
  }

  const PilotPrinter = { describe, rows, paceFor, plan };
  typeof module === "object" ? (module.exports = PilotPrinter) : (globalThis.PilotPrinter = PilotPrinter);
})();
