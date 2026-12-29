/* Pilot Life v2 test fixture: a tiny content set that exercises every mechanic, with its own tuning.
   `makeFixture({ tuning, <key>: replacement })` returns a copy with the tuning deep-merged one level and other top-level keys replaced. */
(function () {
  "use strict";
  const o = (label, fx, out, extra) => ({ label, fx, out, ...extra });
  const card = (id, beat, extra) => ({
    id, beat, title: id.toUpperCase(), text: `Card ${id}.`,
    options: [o("Steady", { rest: -2, morale: +1 }, `${id}: steady.`), o("Rush", { rest: +2, morale: -2 }, `${id}: rush.`)],
    ...extra,
  });
  const homeCard = (id, burner) => card(id, "home", {
    burner,
    options: [o("Be there", { [burner]: +4, rest: -3 }, `${id}: there.`), o("Skip it", { [burner]: -4, rest: +3 }, `${id}: skipped.`)],
  });

  const PLACES = Object.fromEntries(["dom1", "dom2", "dom3", "dom4", "dom5", "dom6", "dom7", "dom8", "capital", "demonym", "memoGreeting", "boatCaptain", "boatCaptainShort"].map((k) => [k, k.toUpperCase()]));
  const BASE = {
    tuning: {
      startAge: 25, retireAge: 31, yearsPerTrip: 1, bidEvery: 3, defaultCooldown: 2, defaultWeight: 1,
      defaultMode: "highlights",
      modes: { highlights: { name: "HIGHLIGHTS", cardsPerTrip: [2, 3], fxScale: 1, careerScale: 1, cooldownScale: 1 }, full: { name: "FULL TRIP", cardsPerTrip: [5, 5], fxScale: 0.5, careerScale: 0.5, cooldownScale: 0.5 } },
      seniorityMax: 100, seniorityPerTrip: 2, careerPerTrip: 30, careerFromSeniority: 0.2, lintMinDrawable: 2,
      start: { rest: 70, home: 60, friends: 60, file: 60, morale: 70, career: 0 },
      drain: { rest: 2, home: 2, friends: 2, file: 1, morale: 1, priorityMult: 0.5 },
      perks: { rest: { threshold: 70, skillMult: 2 }, home: { threshold: 70, moraleRefill: 5 }, friends: { threshold: 50 }, file: { threshold: 70, bidBonus: 0.1 } },
      bid: { base: 0.5, perSeniority: 0.005, perFile: 0.003, min: 0.05, max: 0.95, routeBias: 3 },
      check: { base: 0.2, pivot: 0, perPoint: 0.05, min: 0, max: 1, careerAfterFail: 50, moraleOnPass: 0, restOnPass: 0, moraleOnFail: 0, fileMid: 50, filePerPoint: 0, regardPerPoint: 0, regardCap: 0, skeletonCost: 0, pointDots: [1, 2] },
      out: { moraleHit: 10, capDrop: 10 }, favour: { mult: [3, 4.5, 6], minSpan: 35, lowMax: 40 }, log: { cap: 5 },
      seniorityListSize: 900, career: { afterStay: 50, afterMove: 0 },
      absurdity: { default: 2, levels: [{ id: 1, name: "Tame", weight: { 1: 1, 2: 1, 3: 0 } }, { id: 2, name: "Normal", weight: { 1: 1, 2: 1, 3: 0 } }, { id: 3, name: "Wild", weight: { 1: 1, 2: 1, 3: 1 } }] },
      dots: [3, 7], lowAt: 25, oddsLabels: [{ id: "likely", min: 0.66, label: "LIKELY" }, { id: "even", min: 0.34, label: "EVEN" }, { id: "long_shot", min: 0, label: "LONG SHOT" }], secondsPerCard: 12,
    },
    setup: {
      prompts: { background: { title: "WHO ARE YOU?", text: "How did you get to the right seat?" }, home: { title: "AT HOME", text: "Who do you go home to?" } },
      base: "frousse",
      bases: [{ id: "frousse", name: "Air Frousse", sister: "Transavachi", region: "EU", blurb: "The French flag carrier.", ...PLACES }],
      backgrounds: [
        { id: "pilot_kid", name: "Pilot's kid", blurb: "Grew up on airfields.", start: { friends: 10 }, seniority: 10, skill: 5, flags: ["airfield_kid"] },
        { id: "plain", name: "Plain", blurb: "No edge.", seniority: 10, skill: 0 },
        { id: "cadet", name: "Cadet", blurb: "Straight from school.", start: { rest: 10 }, seniority: 4, skill: 2, perks: { friends: { threshold: 40 } } },
      ],
      homeSetups: [
        { id: "single", name: "Single", blurb: "Parents, siblings, dating.", flags: [] },
        { id: "kids", name: "Kids", blurb: "Two small ones.", start: { home: 10 }, flags: ["kids"], drain: { home: 3 } },
      ],
    },
    ladder: {
      levels: [{ id: "sister", name: "Sister airline FO", crossroads: ["The main airline is hiring from the sister airline."] }, { id: "short", name: "Short-haul FO", crossroads: ["The company offers a move."] }, { id: "long", name: "Long-haul FO" }, { id: "captain", name: "Captain" }],
      routes: [
        { id: "short", name: "Short haul", blurb: "Many sectors.", weight: { air: 1.5 } },
        { id: "long", name: "Long haul", blurb: "Few, far.", when: { level: ["short", "long", "captain"] }, weight: { ground: 1.5 }, oddsAdj: -0.2 },
        { id: "reserve", name: "Reserve", blurb: "On call." },
      ],
      priorities: [{ id: "rest", name: "REST" }, { id: "home", name: "HOME" }, { id: "friends", name: "FRIENDS" }, { id: "file", name: "FILE" }],
      moves: [
        { id: "to_short", from: "sister", to: "short", label: "Move to the main airline", fx: { seniority: -4, home: -5, morale: +8, rest: -3 }, out: "New uniform, same coffee." },
        { id: "to_long", from: "short", to: "long", label: "Go long haul", fx: { rest: -6, morale: +6 }, out: "Fewer sunsets, more of them." },
        { id: "to_captain", from: "short", to: "captain", check: true, label: "Take the upgrade check", fx: { file: -3, morale: +2 }, out: "The examiner smiles. Briefly." },
        { id: "after_fail", from: "*", failOnly: true, label: "Back to the roster", fx: { rest: +2, file: -1 }, out: "You carry on." },
        { id: "stay", from: "*", stay: true, label: "Stay put", fx: { morale: -2, rest: +2 }, log: "Stayed put.", out: "You let it pass." },
      ],
    },
    cast: [
      { id: "cpt_moreau", role: "captain", name: "Capt. Moreau", blurb: "Loud.", regard: 0, levels: ["sister", "short", "long"] },
      { id: "cpt_vidal", role: "captain", name: "Capt. Vidal", blurb: "Silent.", regard: 0, levels: ["captain"] },
      { id: "chief_roux", role: "chief", name: "Chief Roux", blurb: "Sceptical.", regard: 0 },
    ],
    decks: {
      assignment: [
        card("as_swap", "assignment", { options: [o("Swap", { rest: -2, file: +2 }, "Swapped."), o("Refuse", { file: -2, rest: +2 }, "Refused."), o("Offer a favour", { friends: -3, file: +4 }, "Owed.", { when: { perk: ["friends"] } })] }),
        card("as_locked", "assignment", { options: [
          o("Plain", { rest: -1, morale: +1 }, "Plain."),
          o("Fresh only", { career: +10, rest: -4 }, "Sharp.", { when: { rest: [60, 100] }, why: "Too tired for this." }),
          o("Call a friend", { friends: -3, morale: +4 }, "Called.", { when: { friends: [40, 100] } })] }),
        card("as_c", "assignment", { cast: "chief", options: [o("Comply", { file: +2, morale: -2 }, "{chief.name} is satisfied."), o("Argue", { file: -3, regard: { chief: -1 }, morale: +2 }, "{chief.name} is not.")] }),
        card("as_d", "assignment", { abs: 3, options: [o("Salute", { morale: +2, file: -2 }, "Salute."), o("Ignore", { morale: -2, file: +2 }, "Ignore.")] }),
      ],
      air: [
        card("air_jumpseat", "air", { cast: "captain", text: "{captain.name} has a friend on the jumpseat.", options: [
          o("Be civil", { morale: -6, file: +3 }, "Civil."),
          o("Swap legs", { rest: -8, regard: { captain: -1 }, morale: +3 }, "Hand-flown."),
          o("Ask a friend to cover", { friends: -6, morale: +6 }, "Covered.", { when: { perk: ["friends"] } })] }),
        card("air_b", "air", {}), card("air_c", "air", {}),
      ],
      ground: [card("gr_a", "ground", {}), card("gr_b", "ground", {}), card("gr_c", "ground", {})],
      return: [
        card("ret_long_landing", "return", { options: [
          o("File it", { file: -4, rest: -4, skill: +1 }, "Filed."),
          o("Let it go", { rest: +4, file: -2, plant: { card: "skel_long_landing", in: [1, 2] } }, "Home by 00:40.")] }),
        card("ret_b", "return", {}), card("ret_c", "return", {}),
      ],
      home: [homeCard("home_a", "home"), homeCard("home_b", "friends"), homeCard("home_c", "home"), homeCard("home_d", "friends")],
      special: [
      ...[1, 2, 3].map((step) => ({
        id: `check_${step}`, beat: "check", step, title: `CHECK ${step}`, text: `Step ${step} of the upgrade check.`,
        options: [o("By the book", { rest: -3, morale: +1, check: +1 }, "Textbook."), o("Improvise", { rest: -1, morale: -2, check: -1 }, "Creative.")],
      })),
        card("out_home", "out", { burner: "home", title: "THE QUIET FLAT", text: "Nobody waits up.", options: [o("Accept it", { morale: -5, rest: +2 }, "Accepted."), o("Throw yourself into work", { file: +4, morale: -3 }, "Busy.")] }),
        card("out_friends", "out", { burner: "friends", title: "THE PHONE STOPS", text: "No one calls.", options: [o("Accept it", { morale: -5, rest: +2 }, "Accepted."), o("Fill the time", { file: +3, rest: -3 }, "Filled.")] }),
        card("skel_long_landing", "skeleton", { title: "FLIGHT DATA MONITORING", text: "Safety would like a word.", options: [o("Own it", { file: -10, morale: -4 }, "A retraining day."), o("Blame the lights", { file: -18, regard: { chief: -2 }, morale: +2 }, "The lights are fine.")] }),
      ],
    },
    lines: {
      failCard: { short: { title: "NOT YET", text: "The board says try again later." }, long: { title: "NOT YET", text: "The board says try again later." } },
      skillGain: ["You feel sharper."],
      beatLabels: Object.fromEntries(["short", "long", "reserve"].map((r) => [r, { assignment: "REPORT", air: "OUTBOUND", ground: r === "short" ? "TURNAROUND" : "LAYOVER", return: "INBOUND", home: "DAYS OFF" }])),
      check: { pass: "Cleared for command.", fail: "Try again later.", logPass: "passed the check.", logFail: "failed the check." },
      beats: {
        assignment: ["The roster loads."], air: ["Cruise is quiet."], ground: ["The hotel has a lobby."], return: ["The tug is late."], home: ["The key still fits."],
      },
      bid: {
        granted: { short: ["Awarded: {route}, feeding {priority}."], long: ["Awarded: {route}, feeding {priority}."], reserve: ["Reserve, feeding {priority}."] },
        refused: ["Bid refused. You are on {route}, feeding {priority}."],
      },
    },
    endings: [
      { id: "grounded_wrong_thursday", name: "Wrong Thursday", verdict: "You missed the alarm.", cause: "grounded", priority: 0 },
      { id: "released", name: "Released", verdict: "HR sends a calendar invite.", cause: "released", priority: 0 },
      { id: "burnout", name: "Resigned by PA", verdict: "You read out your own resignation.", cause: "burnout", priority: 0 },
      { id: "tycoon", name: "Seniority Pays", verdict: "A corner office with a runway view.", cause: "retired", priority: 5, when: { seniority: [90, 100] } },
      { id: "homebody", name: "Home Again", verdict: "You finally unpack.", cause: "retired", priority: 3, when: { strongest: "home" } },
      { id: "plain", name: "A Quiet Retirement", verdict: "A cake in the crew room.", cause: "retired", priority: 0 },
    ],
  };

  function makeFixture(over = {}) {
    const c = JSON.parse(JSON.stringify(BASE));
    for (const [k, v] of Object.entries(over)) {
      if (k === "tuning") for (const [tk, tv] of Object.entries(v)) c.tuning[tk] = tv && typeof tv === "object" && !Array.isArray(tv) ? { ...c.tuning[tk], ...tv } : tv;
      else c[k] = v;
    }
    return c;
  }
  const noDrain = { rest: 0, home: 0, friends: 0, file: 0, morale: 0, priorityMult: 1 };
  const api = { makeFixture, FIXTURE: makeFixture(), card, o, noDrain };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).fixture = api;
})();
