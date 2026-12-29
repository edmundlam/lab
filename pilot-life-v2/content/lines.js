/* Pilot Life v2 lines: one-line texts for beats that do not become cards, and bid results. Data only.
   A line is a string, or { text, when } when it only fits some runs. Lines may use {route} and {priority}.
   Home lines never name a person, so they still read true when HOME or FRIENDS is out. The player is a first
   officer until the upgrade, so no line has "the FO" doing anything to the player. */
(function () {
  // Hotel and night-away lines only fit trips that stay away; a short-haul day comes home.
  const AWAY = { route: ["long", "overtime", "reserve"] }, SHORT = { route: ["short"] };
  const LINES = {
    // Upgrade check results: the outcome line, and the logbook entry after "Year N:".
    check: {
      pass: "You pass the check ride. The fleet office gives you a week of leave, then line training, then the fourth stripe.",
      fail: "The board asks you to try again later.",
      logPass: "passed the upgrade check.",
      logFail: "failed the upgrade check."
    },
    // The fail card the pilot sees at once after a failed check, by the level the check left from.
    failCard: {
      short: { title: "THE BOARD'S LETTER",
        text: "The letter from the board is polite and two paragraphs long. \"Not yet\" is in the second. The Chief Pilot, {chief.name}, says the command list reopens at the next fleet notice, and that the A350 course is still open until then." },
      long: { title: "THE BOARD'S LETTER",
        text: "The letter from the board is polite and two paragraphs long. \"Not yet\" is in the second. The Chief Pilot, {chief.name}, says the command list reopens at the next fleet notice. Until then you have a long-haul roster, and the roster has not noticed anything." }
    },
    // Printed after a choice that raised the hidden skill; the check odds are the only thing that shows it.
    skillGain: ["You feel sharper.", "That one will stay with you.", "You know a little more than you did this morning."],
    // Trip-strip labels for the five beats, by the route flown this trip (a refused bid flies reserve). European crew usage:
    // a short-haul day goes out and back, so its middle beat is the turnaround, not a night away.
    beatLabels: {
      short: { assignment: "REPORT", air: "OUTBOUND", ground: "TURNAROUND", return: "INBOUND", home: "DAYS OFF" },
      long: { assignment: "REPORT", air: "OUTBOUND", ground: "LAYOVER", return: "INBOUND", home: "DAYS OFF" },
      overtime: { assignment: "REPORT", air: "OUTBOUND", ground: "NIGHTSTOP", return: "INBOUND", home: "DAYS OFF" },
      reserve: { assignment: "STANDBY", air: "OUTBOUND", ground: "DOWNROUTE", return: "INBOUND", home: "DAYS OFF" }
    },
    beats: {
      assignment: [
        "Crewing confirms the trip at 23:04. The confirmation has changed by 23:20.",
        "The crew room kettle is on. It is always on. Nobody has ever seen it switched off.",
        "Your pigeonhole contains a fuel memo, a pension leaflet and someone else's sandwich.",
        "The roster app logs you out to thank you for using the roster app.",
        "The crew room noticeboard advertises a choir, a lost hat and a strike, in that order.",
        "Briefing room 3 has the good chairs. Briefing room 3 is booked by the fleet office until 2031.",
        "The weather pack is forty pages. Page one says CAVOK. Pages two to forty disagree.",
        "Crewing has moved your report time five minutes earlier, for reasons of efficiency.",
        "The new uniform hat is in stock in every size except yours.",
        "The safety bulletin of the month is about stairs."
      ],
      air: [
        "TECH LOG: Coffee maker U/S. Smells of fish.",
        "CABIN DEFECT: Seat 31F reclines with intent.",
        "CABIN REPORT: Passenger in 9A asks if the wing is meant to move. It is.",
        "TECH LOG: Flight-deck clock 4 minutes fast. Captain prefers it.",
        "TECH LOG: Right cupholder U/S. Crew report a significant workload increase.",
        "BIRD STRIKE: Species entered as \"large\".",
        "CATERING: Crew meals labelled PILOT A and PILOT B. Both were chicken.",
        "VOYAGE REPORT: Boarding paused while a stag party located the groom.",
        "CABIN REPORT: 3C asked to see the pilot's licence, was shown it, and remained unconvinced.",
        "VOYAGE REPORT: The captain's PA described the weather in Malaga as \"Malaga\".",
        "VOYAGE REPORT: Departure 4 minutes late. A passenger finished a phone call on the airstairs.",
        "CABIN REPORT: 41 passengers stood up for the seatbelt sign. It was a reading light.",
        "CABIN REPORT: Duty-free trolley sold one (1) perfume, to the purser.",
        "TECH LOG: Captain's seat creeps forward during taxi. Engineering: COULD NOT REPRODUCE.",
        "CABIN DEFECT: Reading light 22B stuck on. Passenger 22B stuck awake.",
        "TECH LOG: Fuel gauge agrees with the fuel docket. Recorded for posterity.",
        { text: "TECH LOG: Flight-deck door squeaks in B-flat.", when: { absurdity: 2 } },
        { text: "CABIN REPORT: Overhead locker 18C contains a cello and a quarrel.", when: { absurdity: 2 } },
        { text: "CABIN REPORT: Lavatory 3L reported haunted by two cabin crew independently.", when: { absurdity: 3 } },
        { text: "CABIN REPORT: 17D applauded the safety demonstration and asked for an encore.", when: { absurdity: 3 } }
      ],
      ground: [
        { text: "The crew bus arrives at the wrong hotel, with confidence.", when: AWAY },
        { text: "The hotel room faces the car park. The car park faces the ring road.", when: AWAY },
        { text: "You sleep four hours, eat a club sandwich and sleep four more.", when: AWAY },
        { text: "The crew dinner is at 19:00 and over by 19:40. Everyone is asleep by 20:15.", when: AWAY },
        { text: "The hotel gym is one treadmill and a framed photo of a treadmill.", when: AWAY },
        { text: "The minibar has been emptied by the previous crew, and restocked with an invoice.", when: AWAY },
        { text: "You walk to the old town, look at a church and walk back. That is the layover.", when: AWAY },
        { text: "Breakfast closes at 10:00. Your body clock says it is 03:00. You eat a croissant at both.", when: AWAY },
        { text: "VOYAGE REPORT: Hotel fire alarm at 03:10, the second this month. Same toaster.", when: { ...AWAY, absurdity: 2 } },
        { text: "Forty-five minutes on stand. Thirty of them are spent waiting for the cleaners' van.", when: SHORT },
        { text: "The outstation crew room has a sofa, a kettle and a sign asking you not to sleep on the sofa.", when: SHORT },
        { text: "The turnaround is twenty-five minutes. The fuel bowser arrives at minute twenty-two.", when: SHORT },
        { text: "You walk round the aircraft in the rain. The tyres are fine. The rain is very thorough.", when: SHORT },
        { text: "Catering swaps the trolleys and forgets the coffee. The cabin crew do not forget.", when: SHORT },
        { text: "The cleaners finish in eight minutes and cross the seatbelts on every seat.", when: SHORT },
        { text: "The loadsheet comes up the airstairs on paper, damp, and correct.", when: SHORT }
      ],
      return: [
        "The flight home is quiet. The other pilot tells you about their kitchen extension, twice.",
        "VOYAGE REPORT: Delay code 93. The inbound aircraft was also late, in solidarity.",
        "FDM: Landing flagged as firm. You describe it as \"deliberately positive\".",
        { text: "You land at 23:50 and are in the car park at 00:20, looking for a car you parked on Tuesday.", when: AWAY },
        "The last sector is on time to the minute. Nobody notices, which is the point.",
        "The crew bus to the car park leaves as you reach it. The next one is in forty minutes.",
        "You hand-fly the approach because the weather is perfect and the autopilot deserves a rest.",
        "The tug driver waves with the wrong hand. You wave back with both.",
        { text: "The cabin crew share the leftover business-class cheese on the way home. It is the best meal of the trip.", when: { level: ["long", "lhcaptain"] } }
      ],
      home: [
        "You crash for fourteen hours. When you wake you cannot say which day it is.",
        "You do the laundry. Every shirt in it is white and has epaulettes.",
        "You spend a day off checking the roster for the next day off.",
        { text: "The fridge contains a lime and a hotel mini-jam.", when: { ...AWAY, homeSetup: ["single"] } },
        "You buy groceries for a week and leave again in two days.",
        "You say \"cabin crew, seats for landing\" to a lift. Nobody else in the lift laughs.",
        "The post is mostly from the pension fund. It is very optimistic about 2061.",
        "You water the plants. They look at you like a stranger.",
        { text: "You sleep in the afternoon and lie awake at 02:00, on Tokyo time, in your own bed.", when: { route: ["long"] } }
      ]
    },

    // The assignment beat opens with one of these. Granted lines are per route; refused lines mean Reserve.
    bid: {
      granted: {
        short: [
          "Request granted: short haul with a {priority} priority. Four sectors a day, home most nights.",
          "Request granted: short haul. Rostering has honoured your {priority} priority, in pencil.",
          "Short haul, as requested. The Tuesday Bilbao is on it, as it is on everything.",
          "Request granted: short haul. Your {priority} priority is noted on line 14 of a form nobody reads.",
          "Short haul, granted. Rostering adds a note: \"Mostly earlies. Sorry. Not very sorry.\"",
          "Request granted: short haul, {priority} first. Three {sunnyTurn} turns and a {drabNightstop} to keep you humble.",
          "Short haul, as requested. The roster has the shape of a good month, from a distance.",
          "Request granted: short haul. Your {priority} priority survived, mostly by being in the right colour."
        ],
        long: [
          "Request granted: long haul with a {priority} priority. Cape Town, twice, and a Delhi to keep you humble.",
          "Request granted: long haul. Your {priority} priority survived the seniority list, narrowly.",
          "Long haul, as requested. Three continents, one suitcase, no idea what day it is.",
          "Request granted: long haul, {priority} first. The Boston layover is 24 hours and the jet lag is 36.",
          "Long haul, granted. Rostering has given you Tokyo in cherry blossom season, by accident.",
          "Request granted: long haul. Your {priority} priority is honoured on the outbound sectors.",
          "Long haul, as requested. Two Cape Towns and a Lagos, with a hotel lockdown included.",
          "Request granted: long haul. You will see four sunrises this month, none of them at home."
        ],
        overtime: [
          "Request granted: overtime. Nobody else wanted it, which is how you got it.",
          "Request granted: overtime. Crewing thanks you for your flexibility, in advance and in capitals.",
          "Overtime, granted instantly. The speed of the reply is itself a warning.",
          "Request granted: overtime. Your {priority} priority has been filed under \"aspirational\".",
          "Overtime, as requested. The trips are stapled together and so, by Thursday, are you.",
          "Request granted: overtime. The pay will be lovely, and you will be asleep when it arrives.",
          "Overtime, granted. Crewing sends a thumbs-up emoji, which it has never done before.",
          "Request granted: overtime. The roster has no gaps, only shorter trips between longer ones."
        ],
        reserve: [
          "You asked for standby and got it. Nobody has ever been refused standby.",
          "Standby, as requested. Crewing has your number and is already looking at it.",
          "Standby, as requested. Your flight bag stands by the door like a dog that wants a walk.",
          "Standby, granted. Your {priority} priority will be honoured whenever the phone allows.",
          "Standby, as requested. Crewing notes that you volunteered, and underlines it.",
          "Standby, granted. You may be called for anything, which is what standby means.",
          "Standby, as requested. The month is a blank page, and crewing has the pen.",
          "Standby, as requested. Your uniform is ironed and your plans are in pencil."
        ]
      },
      refused: [
        "Request refused. You are on standby, and Crewing has your number.",
        "Seniority says no. You are on standby, and your flight bag stands by the door.",
        "Your request went to someone further up the list. Standby from 04:00.",
        "Request refused, with regret, in a template. Standby it is.",
        "Seniority wins again. You are on standby, and the phone is on charge.",
        "Request refused. Rostering says you were very close, which is what rostering always says.",
        "Your request lost to someone who joined in 1998. Standby, with a {priority} priority nobody can promise.",
        "Request refused. You are on standby, which is a roster in the way that weather is a forecast."
      ]
    }
  };

  if (typeof module === "object" && module.exports) module.exports = LINES;
  else (globalThis.PL2 = globalThis.PL2 || {}).lines = LINES;
})();
