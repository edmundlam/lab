/* Pilot Life v2 ladder: levels, crossroads moves, bid routes and priorities. Data only.
   Every move is an Option (label, fx, out) plus from/to. `stay` keeps the level; `check` sends the pilot to the
   upgrade check (the move's fx applies first). A move without `check` takes effect at once; a pass or a move
   gives REST and MORALE (the `out` text says why), a failed check does not. The engine sets CAREER to
   tuning.career.afterMove after a move (and after a passed check), and to tuning.career.afterStay after the stay, so a pilot who waits gets another chance soon. The one `from:'*'` stay
   move is offered at every crossroads. `crossroads` on a level with moves lists the card texts; the view picks one
   per run and crossroads. A level's `autoMove: { careerAt, byTrip }` opens its crossroads at CAREER careerAt or at trip byTrip,
   whichever comes first, and offers only that level's own moves (no stay), so the move is a story beat. */
(function () {
  const LADDER = {
    levels: [
      { id: "sister", name: "FO, {sister}",
        autoMove: { careerAt: 65, byTrip: 2 },
        crossroads: [
          "{airline} is hiring from its sister airline again. The letter says \"exciting\" twice and \"seniority\" once, in small print.",
          "A first officer two years junior to you has just joined {airline}. They send a photo of the better hat.",
          "The {airline} recruitment day is in a hotel by the airport. The coffee is free; the seniority list is not."
        ] },
      { id: "short", name: "FO, {airline} short haul",
        crossroads: [
          "Your CAREER is full and the fleet office has two doors: the A350 course and Cape Town, or the command course and Düsseldorf.",
          "The fleet office posts two notices on the same day: A350 conversions, and command upgrades. The crew room picks sides by lunch.",
          "The Chief Pilot, {chief.name}, stops you in the corridor: \"Long haul or left seat? Don't answer now. Answer by Friday.\""
        ] },
      { id: "long", name: "FO, {airline} long haul",
        crossroads: [
          "Long haul has been kind to your tan and cruel to your calendar. Command means going back to short haul. Everyone knows someone who did.",
          "A command slot has opened on short haul. Taking it means {drabNightstop} instead of Cape Town, and a check ride first.",
          "Your long-haul captain retires this year and says, over the Sahara, \"If you want the fourth stripe, go back now.\""
        ] },
      { id: "captain", name: "Captain, {airline} short haul",
        crossroads: [
          "The fleet office has a long-haul command course starting in March. It is a conversion course with no upgrade board, and a roster with nights away in it.",
          "A long-haul command slot has opened on the A350. The Chief Pilot, {chief.name}, says the word \"natural\" twice and does not say what happens to your weekends.",
          "The Chief Pilot, {chief.name}, slides a bid sheet across the table: left seat, A350, twelve nights away a month. \"Sign by Friday, or I ask the next name on the list.\""
        ] },
      { id: "lhcaptain", name: "Captain, {airline} long haul" }
    ],

    moves: [
      { id: "sister_short", from: "sister", to: "short", label: "Join {airline} short haul",
        fx: { seniority: -30, rest: 3, home: -10, file: -1, morale: 6 },
        out: "Two weeks of classroom induction mean no early reports. Then the roster arrives, built for the bottom of a longer list." },
      { id: "short_long", from: "short", to: "long", label: "Take the A350 course",
        fx: { seniority: -20, rest: 3, home: -12, file: -1, morale: 8 },
        out: "Four weeks of ground school and simulator mean no early reports. Then line training starts, and so do the nights in Cape Town. The biggest change is where the cupholders are." },
      { id: "short_captain", from: "short", to: "captain", check: true, label: "Apply for command",
        fx: { rest: -6, home: -4, file: 4 }, log: "Applied for command.",
        out: "The application is in. Training sends a date, a reading list and a sense of doom in a PDF." },

      { id: "long_captain", from: "long", to: "captain", check: true, label: "Go back to short haul for command",
        fx: { seniority: -10, morale: -8, rest: -4, home: 6 }, log: "Gave up Cape Town for a shot at command.",
        out: "You trade Cape Town for {drabNightstop} and a shot at the fourth stripe. Your tan files a complaint." },

      { id: "captain_lhcaptain", from: "captain", to: "lhcaptain", label: "Take the long-haul conversion",
        fx: { seniority: -15, home: -14, file: -1, rest: 3, morale: 6 },
        out: "Four weeks of ground school and simulator mean no early reports. Then line training starts, and the roster arrives with the nights away in it." },

      // Only on the fail card, in place of "stay": the board refused you, so there is no MORALE cost and no log line.
      { id: "after_fail", from: "*", failOnly: true, label: "Back to the roster",
        fx: { rest: 6, home: 2, file: -2 },
        out: "The board's letter goes in the drawer. The roster has you flying again on Monday, and nobody mentions it." },

      { id: "stay", from: "*", stay: true, label: "Stay put for now",
        fx: { rest: 8, home: 8, friends: 4, morale: -10 }, log: "Stayed put when a move was on offer.",
        out: "Somebody junior to you takes the move. You are home for dinner, rested, and the offer will come round again soon." }
    ],

    // Routes for bid season. `when` limits who may bid it; Reserve has none, so the bid screen always has a pick.
    // `oddsAdj` adds to the grant odds (tuning.bid); Reserve is always granted. A refused bid becomes Reserve.
    // `weight` multiplies the chance that a beat becomes a card on this route.
    routes: [
      { id: "short", name: "Short haul", when: { level: ["sister", "short", "captain"] }, oddsAdj: 0,
        blurb: "Four sectors a day, home most nights, and the same Bilbao every Tuesday.", weight: { home: 1.3, ground: 0.7 } },
      { id: "long", name: "Long haul", when: { level: ["long", "lhcaptain"] }, oddsAdj: -0.15,
        blurb: "Three days in Cape Town, then three days working out what day it is.", weight: { ground: 1.5, home: 0.8 } },
      { id: "overtime", name: "Overtime", oddsAdj: 0.25,
        blurb: "Every trip nobody wanted, stapled together. The pay is real, and so is the tired.", weight: { air: 1.3, return: 1.3, home: 0.6 } },
      { id: "reserve", name: "Standby", oddsAdj: 1,
        blurb: "A month of standby days. Crewing may ring for anything or nothing, usually at 04:00.", weight: { assignment: 1.5 } }
    ],

    priorities: [
      { id: "rest", name: "REST", blurb: "Ask for days off in a row." },
      { id: "home", name: "HOME", blurb: "Ask for the birthdays and weekends." },
      { id: "friends", name: "FRIENDS", blurb: "Ask to fly with people you like." },
      { id: "file", name: "FILE", blurb: "Ask for the trips the fleet office notices." }
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = LADDER;
  else (globalThis.PL2 = globalThis.PL2 || {}).ladder = LADDER;
})();
