/* Pilot Life v2 lines: one-line texts for beats that do not become cards, and bid results. Data only.
   Lines are plain strings with role slots ({captain.name}) and {route}/{priority}. Home lines never name a person,
   so they still read true when HOME or FRIENDS is out. */
(function () {
  const LINES = {
    beats: {
      assignment: [
        "Crewing confirms the trip at 23:04. The confirmation has changed by 23:20.",
        "The crew room kettle is on. It is always on. Nobody has ever seen it switched off.",
        "Your pigeonhole contains a fuel memo, a pension leaflet and someone else's sandwich.",
        "The roster app logs you out to thank you for using the roster app."
      ],
      air: [
        "TECH LOG: Coffee maker U/S. Smells of fish.",
        "CABIN DEFECT: Seat 31F reclines with intent.",
        "CABIN REPORT: Passenger in 9A asks if the wing is meant to move. It is.",
        "TECH LOG: Flight-deck clock 4 minutes fast. Captain prefers it.",
        "TECH LOG: Right cupholder U/S. FO reports a significant workload increase.",
        "BIRD STRIKE: Species entered as \"large\".",
        "CATERING: Crew meals labelled PILOT A and PILOT B. Both were chicken.",
        "VOYAGE REPORT: Boarding paused while a stag party located the groom.",
        "CABIN REPORT: 3C asked to see the pilot's licence, was shown it, and remained unconvinced.",
        "VOYAGE REPORT: The captain's PA described the weather in Malaga as \"Malaga\"."
      ],
      ground: [
        "The crew bus arrives at the wrong hotel, with confidence.",
        "The hotel room faces the car park. The car park faces the ring road.",
        "You sleep four hours, eat a club sandwich and sleep four more.",
        "The crew dinner is at 19:00 and over by 19:40. Everyone is asleep by 20:15."
      ],
      return: [
        "The flight home is quiet. The FO tells you about their kitchen extension, twice.",
        "VOYAGE REPORT: Delay code 93. The inbound aircraft was also late, in solidarity.",
        "FDM: Landing flagged as firm. You describe it as \"deliberately positive\".",
        "You land at 23:50 and are in the car park at 00:20, looking for a car you parked on Tuesday."
      ],
      home: [
        "You crash for fourteen hours. When you wake you cannot say which day it is.",
        "You do the laundry. Every shirt in it is white and has epaulettes.",
        "You spend a day off checking the roster for the next day off.",
        "The fridge contains a lime and a hotel mini-jam."
      ]
    },

    // The assignment beat opens with one of these. Granted lines are per route; refused lines mean Reserve.
    bid: {
      granted: {
        short: ["Bid granted: short haul with a {priority} priority. Four sectors a day, home most nights.",
          "Bid granted: short haul. Crewing has honoured your {priority} priority, in pencil."],
        long: ["Bid granted: long haul with a {priority} priority. Cape Town, twice, and a Delhi to keep you humble.",
          "Bid granted: long haul. Your {priority} priority survived the seniority list, narrowly."],
        overtime: ["Bid granted: overtime. Nobody else wanted it, which is how you got it.",
          "Bid granted: overtime. Crewing thanks you for your flexibility, in advance and in capitals."],
        reserve: ["You bid for Reserve and got it. Nobody has ever been refused Reserve.",
          "Reserve, as requested. Crewing has your number and is already looking at it."]
      },
      refused: ["Bid refused. You are on Reserve, and Crewing has your number.",
        "Seniority says no. You are on Reserve, and your flight bag stands by the door.",
        "Your bid went to someone two numbers above you. Reserve from 04:00."]
    }
  };

  if (typeof module === "object" && module.exports) module.exports = LINES;
  else (globalThis.PL2 = globalThis.PL2 || {}).lines = LINES;
})();
