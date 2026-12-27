/* Pilot Life v2 tuning: every number the engine reads. Data only; starting values for the sim to correct. */
(function () {
  const TUNING = {
    // Clock. Run length is (retireAge - startAge) / yearsPerTrip trips: (60 - 30) / 2 = 15 trips.
    // A background may set its own `age` in setup.js (ex-military starts later and gets fewer trips).
    startAge: 30,
    retireAge: 60,
    yearsPerTrip: 2,

    // Header meters at the start, before the background and home setup add their `start` deltas.
    start: { rest: 60, home: 60, friends: 60, file: 60, morale: 60, career: 45 },

    // Drain per trip on each balance meter, in endTrip. Small on purpose: cards decide the run, the drain only
    // stops a pilot from parking. REST is low because cards already cost REST on average (about -1.2 a card). The bid-priority burner drains at priorityMult. Home setups override per key.
    drain: { rest: 1, home: 3, friends: 6, file: 1, morale: 3, priorityMult: 0.5 },

    // Game modes, picked per run like absurdity. Trip shape: of the five beats, cardsPerTrip [min, max] become cards;
    // the rest are one-liners from lines.js. On trip cards (out cards excepted) fxScale multiplies balance-meter
    // effects and careerScale CAREER effects, so a 5-card trip moves the meters about as much as a 2-3 card one.
    // Skill, seniority and regard stay unscaled, so they build about twice as fast in FULL TRIP.
    // cooldownScale multiplies card cooldowns, counted in trips (rounded, never below 2). FULL TRIP draws five cards a trip from the same decks, so it scales up: below 1 a run replayed whole trips. A scaled cooldown can exceed a small deck, then the engine falls back to any drawable card.
    // careerScale also keeps the crossroads clock when the decks' cards carry less CAREER than they did. Raising
    // careerPerTrip instead would turn the crossroads into a timer; retune the scales after a content round.
    defaultMode: "highlights",
    modes: {
      highlights: { name: "HIGHLIGHTS", cardsPerTrip: [2, 3], fxScale: 1, careerScale: 1.9, cooldownScale: 1 },
      full: { name: "FULL TRIP", cardsPerTrip: [5, 5], fxScale: 0.55, careerScale: 0.85, cooldownScale: 2 }
    },
    // Cooldown in trips for a card that names none, and draw weight for a card that names none.
    // 6 trips is 12 years: a card seen in a run does not come back within about five trips.
    defaultCooldown: 6,
    defaultWeight: 1,

    // Bid season every bidEvery trips (and before the first trip).
    // Grant odds = base + seniority*perSeniority + file*perFile + route.oddsAdj (ladder.js) + FILE perk bonus,
    // clamped to [min, max]. At seniority 10 and FILE 60: 0.35 + 0.04 + 0.18 = 0.57, an EVEN bid for short haul.
    bidEvery: 4,
    // routeBias multiplies the draw weight of cards whose `routes` include the granted route.
    bid: { base: 0.35, perSeniority: 0.004, perFile: 0.003, min: 0.05, max: 0.95, routeBias: 3 },

    // One perk per burner, on while the burner is in play and at or above its threshold.
    perks: {
      rest: { threshold: 70, skillMult: 1.5 },     // rested pilots learn faster: positive skill gains x1.5
      home: { threshold: 70, moraleRefill: 5 },    // MORALE +5 on the home beat
      friends: { threshold: 70 },                  // unlocks options gated by perk:['friends']
      file: { threshold: 70, bidBonus: 0.1 }       // +0.10 on bid grant odds
    },

    // A life burner going out: an immediate MORALE hit and a lasting cut to the MORALE ceiling.
    // Both out leaves a MORALE cap of 40 (100 - 2 x capDrop), which is the ADR's "burning both is a real risk".
    out: { moraleHit: 25, capDrop: 30 },

    // A card's optional `favour: { meter: [lo, hi] }` multiplies its draw weight while every named range holds (balance meters only):
    // mult[n - 1] for n meters, so 3 for one, 4.5 for two, 6 for three. The lint warns when a range in a multi-meter favour is narrower than
    // minSpan points (two narrow ranges together rarely hold), and requires a card favoured by a range topping out at lowMax or less to
    // offer an option that raises that meter at a cost elsewhere, so a low meter is not a death spiral. sim --check gates that on the run.
    favour: { mult: [3, 4.5, 6], minSpan: 35, lowMax: 40 },

    // An option's optional `log` line goes to the end-screen logbook as "Year N: <line>"; at most cap such lines a run.
    log: { cap: 5 },

    // Seniority is a 0-100 score (higher is more senior). The view shows it as a list number out of listSize.
    // Crossroads moves to a new list knock it down (ladder.js).
    seniorityPerTrip: 3,
    seniorityMax: 100,
    seniorityListSize: 900,

    // CAREER fills by careerPerTrip + seniority*careerFromSeniority each trip, plus card effects; 100 opens a crossroads.
    // The automatic fill is about 14 a trip; cards add up to 14 more (corner cuts, overtime, ambition) or take some
    // away (time for life), and after a move CAREER restarts at career.afterMove, so a careerist moves about every 3 trips (captain near trip 8, long-haul captain near trip 11).
    careerPerTrip: 13,
    careerFromSeniority: 0.05,
    // After "Stay put" CAREER is set to afterStay, so the fleet office asks again a few trips later.
    career: { afterStay: 50, afterMove: 30 },

    // Upgrade check. score = skill + the sum of the `check` values picked on the three check cards + the pilot's record:
    //   FILE: (FILE - fileMid) * filePerPoint, so FILE 80 is +6 and FILE 20 is -6;
    //   regard: regardPerPoint for each point of examiner and chief regard together, kept within +-regardCap (about +3 to +5 for a pilot both like);
    //   skeletons: skeletonCost off for each skeleton card still waiting to come back.
    // Pass odds = clamp(base + (score - pivot) * perPoint, min, max). Skill 45 plus a decent 15 from the cards: 0.65.
    // The view shows the same odds as a label, with the three check cards still to come at their average (the pass roll itself is hidden).
    // pointDots: preview dots on a check option, [smallMax, mediumMax] in check points.
    // A fail takes moraleOnFail MORALE (a negative number) and opens a fail card at once with the level's no-check moves, so
    // command stays on offer at every later crossroads. CAREER is set to careerAfterFail first so the move that follows (stay, or the A350 course) can reset it.
    // A pass adds moraleOnPass MORALE: the upgrade is the run's big win.
    check: {
      base: 0.46, pivot: 50, perPoint: 0.015, min: 0.1, max: 0.95, careerAfterFail: 50, moraleOnPass: 15, restOnPass: 2, moraleOnFail: -15,
      fileMid: 50, filePerPoint: 0.2, regardPerPoint: 1.5, regardCap: 5, skeletonCost: 4, pointDots: [3, 5]
    },

    // Odds badges for bids and the check, highest `min` first.
    oddsLabels: [{ id: "likely", min: 0.65, label: "LIKELY" }, { id: "even", min: 0.35, label: "EVEN" }, { id: "long_shot", min: 0, label: "LONG SHOT" }],

    // A header meter at or below lowAt shows as low (the warning state).
    lowAt: 25,
    // lint: each beat deck must offer at least this many drawable cards at every level, setup and out state.
    lintMinDrawable: 3,

    // Preview dots by delta magnitude: up to 5 is one dot, up to 12 is two, more is three.
    dots: [5, 12],

    // Absurdity: a card's `abs` (1 mundane, 2 default, 3 absurd; omitted means 2) is weighted per setting.
    absurdity: {
      default: 2,
      levels: [
        { id: 1, name: "By the Book", weight: { 1: 1.5, 2: 1.0, 3: 0.1 } },
        { id: 2, name: "Line Ops", weight: { 1: 1.0, 2: 1.0, 3: 0.6 } },
        { id: 3, name: "Unhinged Ops", weight: { 1: 0.6, 2: 1.0, 3: 2.0 } }
      ]
    },

    // Sim estimate of real time per card, setup and bid screens included in the average.
    secondsPerCard: 18,

    // sim.js --check bands.
    balance: {
      medianMinutes: [5, 15],            // estimated median run for every player policy, from cards x secondsPerCard
      earlyEnd: { random: [0.4, 0.85], balanced: [0, 0.3] }, // share of runs ending grounded, released or burnout
      balancedCheckReach: [0.25, 1],     // balanced ignores CAREER by design; since CAREER comes from choices it reaches the check less (fix round)
      balancedRetired: [0.5, 1]  ,      // and often retires
      checkPassRate: [0.35, 0.85],       // balanced player, runs that reached the check
      burnoutGivenOut: 0.2,              // random play: share of runs with a burner out that end in burnout (at least)
      outRate: [0.07, 0.6],              // random play: share of runs where each of HOME and FRIENDS goes out
      lifeFirstEarly: [0.15, 0.75],      // protecting life and ignoring FILE should hurt, not be a death sentence. Floor 0.3 -> 0.15 in the content round: lifeFirst now reaches HOME 88 and takes the ground job (a soft ending, counted as retired), which turned about a quarter of its early ends into retirements (30% -> 20-23%)
      lifeFirstReleasedMax: 0.65,
      setupSpread: 0.3,                  // worst background/home combination vs the average early-end rate (balanced)
      kidsEarlyMax: 0.6,                 // kids setup is harder but not hopeless (balanced early-end rate below this)
      // First crossroads trip over the player policies: pooled sd at least minSd, policy means at least minPolicyRange apart,
      // so the crossroads comes from play, not a timer. Fix round, n=300: pooled sd 1.04, policy means 5.0 to 7.0.
      crossroadsSpread: { minSd: 0.7, minPolicyRange: 1.0 },
      // Favour gate: a balance meter at or below lowAt (25, the header's warning line) is a low episode; it recovers when it reaches `to`
      // within `within` trips. 35 is 10 above the line, about one card's swing, so a bounce of one good option counts and a meter that
      // only drifts does not; 4 trips is one bid cycle (bidEvery 4). Measured at n=400: random recovers 8% of episodes, balanced 43%;
      // 45 in 3 trips gave 1% and 2.5%, too rare to see a change. sim --check fails when random plus balanced runs recover less often
      // with favour on than off, beyond two standard errors of the difference.
      recovery: { to: 35, within: 4 },
      minDrawsPerCard: 1,                // every card drawn at least once across the sim runs
      simRuns: 1000,                     // random runs used for card coverage
      // Per-mode overrides of the bands above. FULL TRIP keeps the 15 trips and plays five cards in each, so a run is
      // about twice as long (at most about 80 cards, 24 minutes). Five smaller cards a trip swing HOME less, so random
      // play burns it out in a few percent of runs; the floor is low so n=300 sampling noise does not fail it.
      byMode: { full: { medianMinutes: [10, 25], outRate: [0.03, 0.6] } }
    }
  };

  if (typeof module === "object" && module.exports) module.exports = TUNING;
  else (globalThis.PL2 = globalThis.PL2 || {}).tuning = TUNING;
})();
