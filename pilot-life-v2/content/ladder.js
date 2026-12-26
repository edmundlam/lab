/* Pilot Life v2 ladder: levels, crossroads moves, bid routes and priorities. Data only.
   Every move is an Option (label, fx, out) plus from/to. `stay` keeps the level; `check` sends the pilot to the
   upgrade check (the move's fx applies first). The engine resets CAREER after a move, and sets it to
   tuning.career.afterStay after the stay, so a pilot who waits gets another chance soon. The one `from:'*'` stay
   move is offered at every crossroads. `crossroads` on a level is the card text; `crossroadsVariants` are
   alternatives for the engine to pick from (first is the same as `crossroads`). */
(function () {
  const LADDER = {
    levels: [
      { id: "sister", name: "FO, Transavachi", short: "FO TVX",
        crossroads: "Air Frousse is hiring from its sister airline again. The letter says \"exciting\" twice and \"seniority\" once, in small print.",
        crossroadsVariants: [
          "Air Frousse is hiring from its sister airline again. The letter says \"exciting\" twice and \"seniority\" once, in small print.",
          "A first officer two years junior to you has just joined Air Frousse. They send a photo of the better hat.",
          "The Air Frousse recruitment day is in a hotel by the airport. The coffee is free; the seniority list is not."
        ] },
      { id: "short", name: "FO, Air Frousse short haul", short: "FO SH",
        crossroads: "Your CAREER is full and the fleet office has two doors: the A350 course and Cape Town, or the command course and Düsseldorf.",
        crossroadsVariants: [
          "Your CAREER is full and the fleet office has two doors: the A350 course and Cape Town, or the command course and Düsseldorf.",
          "The fleet office posts two notices on the same day: A350 conversions, and command upgrades. The crew room picks sides by lunch.",
          "{chief.name} stops you in the corridor: \"Long haul or left seat? Don't answer now. Answer by Friday.\""
        ] },
      { id: "long", name: "FO, Air Frousse long haul", short: "FO LH",
        crossroads: "Long haul has been kind to your tan and cruel to your calendar. Command means going back to short haul. Everyone knows someone who did.",
        crossroadsVariants: [
          "Long haul has been kind to your tan and cruel to your calendar. Command means going back to short haul. Everyone knows someone who did.",
          "A command slot has opened on short haul. Taking it means Clermont-Ferrand instead of Cape Town, and a check ride first.",
          "Your long-haul captain retires this year and says, over the Sahara, \"If you want the fourth stripe, go back now.\""
        ] },
      { id: "captain", name: "Captain, Air Frousse short haul", short: "CPT SH" }
    ],

    moves: [
      { id: "sister_short", from: "sister", to: "short", label: "Join Air Frousse short haul",
        fx: { seniority: -30, rest: -4, home: -5, morale: 8 },
        out: "You start at the bottom of a longer list. The uniform is the same blue with a better hat." },
      { id: "short_long", from: "short", to: "long", label: "Take the A350 course",
        fx: { seniority: -20, rest: -4, home: -8, morale: 10 },
        out: "Eight weeks of differences training. The main difference is where the cupholders are." },
      { id: "short_captain", from: "short", to: "captain", check: true, label: "Apply for command",
        fx: { rest: -6, home: -4, file: 4 },
        out: "The application is in. Training sends a date, a reading list and a sense of doom in a PDF." },

      { id: "long_captain", from: "long", to: "captain", check: true, label: "Go back to short haul for command",
        fx: { seniority: -10, morale: -8, rest: -4, home: 6 },
        out: "You trade Cape Town for Clermont-Ferrand and a shot at the fourth stripe. Your tan files a complaint." },

      { id: "stay", from: "*", stay: true, label: "Stay put for now",
        fx: { rest: 8, home: 8, friends: 4, morale: -6 },
        out: "Somebody junior to you takes the move. You are home for dinner, rested, and the fleet office will ask again soon." }
    ],

    // Routes for bid season. `when` limits who may bid it; Reserve has none, so the bid screen always has a pick.
    // `oddsAdj` adds to the grant odds (tuning.bid); Reserve is always granted. A refused bid becomes Reserve.
    // `weight` multiplies the chance that a beat becomes a card on this route.
    routes: [
      { id: "short", name: "Short haul", when: { level: ["sister", "short", "captain"] }, oddsAdj: 0,
        blurb: "Four sectors a day, home most nights, and the same Bilbao every Tuesday.", weight: { home: 1.3, ground: 0.7 } },
      { id: "long", name: "Long haul", when: { level: ["long"] }, oddsAdj: -0.15,
        blurb: "Three days in Cape Town, then three days working out what day it is.", weight: { ground: 1.5, home: 0.8 } },
      { id: "overtime", name: "Overtime", oddsAdj: 0.25,
        blurb: "Every trip nobody wanted, stapled together. The pay is real, and so is the tired.", weight: { air: 1.3, return: 1.3, home: 0.6 } },
      { id: "reserve", name: "Reserve", oddsAdj: 1,
        blurb: "A month on call. Crewing may ring for anything or nothing, usually at 04:00.", weight: { assignment: 1.5 } }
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
