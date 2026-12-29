/* Pilot Life v2, British Errways work file. DRAFT copy for the author to rewrite. Contract: content/index.js. */
// Region is EU, so the shared EU cards (positioning, lookalike hotel, de-icing) cover those topics here.
(function () {
  const WORK = {
    assignment: [
      { id: "asg_uk_bidline", beat: "assignment", title: "THE BIDLINE CLOSES AT NOON", when: { route: ["short", "overtime"] }, abs: 1, cooldown: 12,
        text: "Bids close at noon. Seniority decides who gets first pick of the lines, and the lines that are left are the ones nobody picked. Yours has a Saturday, a Sunday and a bank holiday on it, and the roster calls this \"balanced\".",
        options: [
          { label: "Bid for the weekends off, and lose the good flying", fx: { home: 4, friends: 3, career: -3, morale: -1 },
            out: "You get Saturday. The good flying goes to someone who has been here since the whiteboard." },
          { label: "Bid for the best flying, and take the bank holiday", fx: { career: 4, file: 2, home: -4, friends: -3, rest: -2 },
            out: "You fly the line everybody wanted. You eat the bank-holiday lunch at 38,000 feet, on a tray." },
          { label: "Take what is left, and ask for a swap later", fx: { rest: -2, morale: 2, home: -2, flag: ["uk_sunday_due"] },
            risk: { p: 0.35, fx: { home: -4, friends: -2, morale: -2 },
              out: "The swap is refused by a code you did not know existed. The code is not on the roster." },
            out: "A colleague swaps a bank holiday for a Tuesday. Everybody calls it a good deal, quietly." }
        ] },

      { id: "asg_uk_tradecode", beat: "assignment", title: "TRADE DECLINED: CODE 14", cast: "crewing", when: { level: ["sister", "short", "long", "captain"] }, abs: 1, cooldown: 12,
        text: "You and a colleague have agreed a trade of your Thursday duty for her Monday. The system has declined it with a code, and {crewing.name} says the code exists to protect \"the integrity of the line\". You and your colleague do not share an opinion on the line's integrity.",
        options: [
          { label: "Ask {crewing.name} to approve it by hand", fx: { home: 3, rest: 2, file: -2, regard: { crewing: -1 } },
            out: "{crewing.name} approves it, with a sigh that is not on the form but is on the recording." },
          { label: "Offer the Thursday as the Saturday you owe", when: { flags: ["uk_owes_saturday"] }, why: "You owe nobody a Saturday.", fx: { home: 2, friends: 2, rest: -2, unflag: ["uk_owes_saturday"] },
            out: "The code does not cover a debt paid in kind. The Saturday is struck off, and the Thursday is yours." },
          { label: "Trade informally, and tell no one", fx: { home: 3, friends: 2, file: -3, rest: -1 },
            risk: { p: 0.35, fx: { file: -6, career: -2 },
              out: "The roster notices that the wrong person has taken the wrong flight. The system flags it." },
            out: "You swap in the crew room, in the old way." }
        ] },

      { id: "asg_uk_recency", beat: "assignment", title: "THREE LANDINGS IN NINETY DAYS", cast: "fo", when: { level: ["long"] }, abs: 1, cooldown: 12,
        text: "Recency says three take-offs and landings in the last ninety days, and your count is two, because the third was {fo.name}'s sector, while you watched, with a coffee. {fo.name} would like it known that the sector was excellent.",
        options: [
          { label: "Ask for a sector this week", fx: { skill: 1, career: 2, rest: -4, home: -2 },
            out: "Crewing finds a sector. It is a 05:50 and it is the one with the cargo door." },
          { label: "Book a sim session", fx: { skill: 2, rest: -3, file: 1, morale: -2 },
            out: "The simulator session counts and restores the ninety days. You tick the box and are current." },
          { label: "Let it ride, you will be fine", fx: { rest: 2, morale: 1, file: -3 },
            risk: { p: 0.4, fx: { file: -6, career: -3, morale: -2 },
              out: "Day ninety-one arrives on the roster." },
            out: "You count again, hopefully. It is still two." }
        ] }
    ],

    air: [
      { id: "air_uk_steep", beat: "air", title: "FIVE POINT FIVE", cast: "fo", when: { level: ["captain"] }, abs: 1, cooldown: 10,
        text: "The city airport at the end of the day has a 5.5 degree approach, which is nearly twice the usual three. Only crew who have been qualified, and who are current, are rostered to it. {fo.name} has done the sim and has not done the airport, and is wearing a look.",
        options: [
          { label: "Brief it twice, fly it by the book", fx: { rest: -3, skill: 1, file: 2, morale: -1 },
            out: "The nose is lower than the nose is used to being. The runway grows from a dash into a runway in eleven seconds." },
          { label: "Let {fo.name} fly it, you monitor", fx: { friends: 2, rest: -2, file: -2, morale: 2 },
            out: "{fo.name} flies it well, and then says \"that was lovely\" about a landing, which is rare." },
          { label: "Go around, and try again", fx: { career: -2, morale: -2, file: -2, rest: -4 },
            out: "The go-around is textbook. The second approach is the same approach, only later, with a better view of everything." }
        ] },

      { id: "air_uk_alert", beat: "air", title: "MOSTLY ALERT", cast: "captain", when: { level: ["sister", "short", "long"] }, abs: 1, cooldown: 12, favour: { rest: [0, 45] },
        text: "At top of climb {captain.name} asks how you are, and you say \"fine\" a half second too late. A Karolinska score of seven means \"sleepy, but no effort to stay awake\", and you could do with a number that is less specific.",
        options: [
          { label: "Say that you are at seven", fx: { rest: 3, file: 2, morale: -1, regard: { captain: 1 }, flag: ["uk_seven"] },
            out: "{captain.name} takes the next stretch and asks about your day in the voice of someone doing sums. You are not at risk, you are at seven." },
          { label: "Say you are fine, and drink the coffee", fx: { rest: -4, career: 2, file: 1, morale: -1 },
            risk: { p: 0.3, fx: { rest: -4, file: -4 },
              out: "You re-read the same line of the checklist three times. {captain.name} reads it back to you, politely, the fourth time." },
            out: "You are fine. The coffee agrees." },
          { label: "Ask for controlled rest", fx: { rest: 6, morale: -1, file: -1, friends: -1 },
            out: "{captain.name} gives you twenty minutes by the clock and a stare for thirty seconds afterwards." }
        ] }
    ],

    ground: [
      { id: "gnd_uk_hosepipe", beat: "ground", title: "THE GARDEN, IN PERSON", when: { route: ["short", "long", "overtime", "reserve"], flags: ["met_cpt_hartley"] }, cooldown: 99,
        text: "Capt. Hartley has brought a folder of photographs of the garden to the crew room, and he would like the crew to see the hosepipe ban in context. The tomatoes are doing well. That is rather the point of them.",
        options: [
          { label: "Look at every photograph", fx: { friends: 5, morale: 3, rest: -3 },
            out: "There are forty-one photographs. Hartley explains the crosswind limit over the last of them, which is also, somehow, the greenhouse." },
          { label: "Plead a briefing", fx: { rest: 3, friends: -3, morale: -1 },
            out: "You escape with a tomato. It is a very good tomato, and it is not forgiven." }
        ] },
      // DRAFT copy for the author to rewrite: the payoff for Capt. Pemberton, as gnd_uk_hosepipe is for Hartley.
      { id: "gnd_uk_apology", beat: "ground", title: "SORRY ABOUT THE WEATHER", when: { level: ["sister", "short"], flags: ["met_cpt_pemberton"] }, cooldown: 99,
        text: "Capt. Pemberton has written the apology for the weather before the weather has arrived, and would like the crew to hear it before it goes on the PA. It is two minutes long. There is a paragraph for the tailwind.",
        options: [
          { label: "Offer a note on the wording", fx: { friends: 4, morale: 2, rest: -2 },
            out: "Pemberton thanks you and adds a sentence in which he is sorry for the note as well. It is, you agree, much improved." },
          { label: "Say the passengers will not mind", fx: { rest: 2, friends: -2, morale: -1 },
            out: "Pemberton is very sorry to hear that, and apologises for it on the PA, twice, to be on the safe side." }
        ] }
    ],

    return: [
      { id: "ret_uk_kss", beat: "return", title: "THE SCORE AFTER DUTY", when: { rest: [0, 55] }, favour: { rest: [0, 45] }, abs: 2, cooldown: 12,
        text: "After a long duty, the union's app asks you to log a sleepiness score, and a short sentence about the sector. The review of the flight time rules is open, and the more scores arrive, the more the review has on its desk.",
        options: [
          { label: "Log the score, honestly", fx: { file: 2, rest: -2, morale: -1, skill: 1 },
            out: "A seven goes in, with a sentence. Somewhere at the regulator a spreadsheet gains a row." },
          { label: "Log the seven you said aloud", when: { flags: ["uk_seven"] }, why: "You did not say a number.", fx: { file: 2, rest: -2, morale: -1, unflag: ["uk_seven"], plant: { card: "cb_uk_kss", in: [2, 4] } },
            out: "The seven goes in, with a sentence. The seven you said in the cockpit is now also the seven in the app." },
          { label: "Log it tomorrow", fx: { rest: 3, file: -2, morale: -1 },
            out: "Tomorrow you remember you did not do it. By then the number has become a different number." }
        ] },

      { id: "ret_uk_discretion", beat: "return", title: "THE TWENTY-EIGHT DAYS", when: { level: ["captain", "lhcaptain"] }, abs: 1, cooldown: 14, burner: "home",
        text: "You used commander's discretion to extend the duty by an hour and ten minutes, to land the aircraft where the passengers had a hotel. An extension over an hour goes to the operator, who must report it to the authority within twenty-eight days. The process is meant to be non-punitive, and the form has twenty-four boxes.",
        options: [
          { label: "File it today", fx: { file: 3, rest: -4, morale: -2, regard: { chief: 1 }, flag: ["reports_filed"] },
            out: "The form comes back with a polite acknowledgement and a question about box seventeen." },
          { label: "File it on day twenty-seven", fx: { rest: 1, file: -2, morale: -1, home: -1 },
            out: "You file it with a day to spare." },
          { label: "Ask a colleague whether it is worth the paperwork", fx: { friends: 2, file: -3, rest: -1 },
            out: "It is, says a colleague who has twelve of them in a drawer, each one in its own envelope." }
        ] }
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = WORK;
  else (globalThis.PL2 = globalThis.PL2 || {}).errwaysWork = WORK;
})();
