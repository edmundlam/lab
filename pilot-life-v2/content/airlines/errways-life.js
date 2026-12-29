/* Pilot Life v2, British Errways life cards. DRAFT copy for the author.
   Export { home, special }. Every card is gated to errways. */
(function () {
  const LIFE = {
    home: [
      { id: "home_uk_flatrate", beat: "home", title: "FORM P87, AGAIN", cast: "partner", burner: "home", when: { base: ["errways"] }, abs: 1, cooldown: 99,
        text: "{partner.name} has the tax paperwork out on the table in the one week you are home. There is a flat-rate allowance for the upkeep of your uniform, and you have never claimed it. The form asks for the year. You have a rough idea of the year.",
        options: [
          { label: "Fill in the form together", fx: { home: 5, rest: -3, morale: 2, plant: { card: "cb_uk_flatrate_audit", in: [2, 4] } },
            out: "It takes two evenings and one disagreement about what counts as a year. The cheque is small and is spent, with ceremony, on the boiler." },
          { label: "Leave it for the next trip", fx: { rest: 2, home: -3, file: -1 },
            out: "The form goes under the fruit bowl. It will be found in the spring, by someone else, in a different mood." },
          { label: "Claim for the shirts you ironed yourself", fx: { home: -2, morale: 2, file: -2 },
            out: "{partner.name} points out that ironing is not on the form. You say it should be, and file it under a campaign." }
        ] },

      { id: "home_uk_lasttrain", beat: "home", title: "THE LAST TRAIN NORTH", cast: "partner", burner: "home", when: { base: ["errways"], flags: ["commuter"] }, abs: 1, cooldown: 14,
        text: "You live a long way from base, which is called commuting, and the commute is your own time. Block-in is 23:10. The last train home leaves at 23:41, and the station is forty minutes from the gate. {partner.name} texts \"Are you on it?\" and the answer depends on the lifts.",
        options: [
          { label: "Run for the last train", fx: { home: 5, rest: -4, morale: 1 },
            out: "You make it with the doors closing and a bag of crew-room sandwiches. You are home at 02:15 and awake until five." },
          { label: "Take a night in the crash pad", fx: { rest: 4, home: -4, friends: 1 },
            out: "The crash pad has a bunk, a kettle and a note about the kettle. {partner.name} sends a photograph of the empty side of the bed." },
          { label: "Pay for the taxi", fx: { home: 4, rest: -1, morale: -2 },
            out: "The taxi is cheaper than the hotel and dearer than the train. You do not look at the meter, which looks at you." }
        ] },

      { id: "home_uk_crashpad", beat: "home", title: "THE BUNK BY THE BIN", cast: "friend", burner: "friends", when: { base: ["errways"], flags: ["commuter"] }, abs: 1, cooldown: 14,
        text: "{friend.name} shares your crash pad near the airport, along with five others on a roster nobody has written down. There is a houseplant that has outlived two tenants and a whiteboard with the word RULES at the top and nothing else.",
        options: [
          { label: "Write the first rule", fx: { friends: 4, morale: 2, rest: -1 },
            out: "You write \"Quiet after 22:00\". By morning someone has added \"for whom\"." },
          { label: "Sleep in the car", fx: { rest: 2, friends: -3, home: -1 },
            out: "The car is cold but it is yours. {friend.name} knocks on the window at 05:30 to say the bunk is free now." },
          { label: "Water the plant", fx: { friends: 3, morale: 3, home: -1, rest: -1 },
            out: "The plant has been dying for a year and has never done it. {friend.name} says you have taken on a responsibility." }
        ] },

      { id: "home_uk_jumpseat", beat: "home", title: "THE JUMPSEAT FAVOUR", cast: "friend", burner: "friends", when: { base: ["errways"], level: ["short", "long", "captain", "lhcaptain"] }, abs: 1, cooldown: 14,
        text: "{friend.name} is commuting in on tomorrow's first flight and wants the jumpseat on yours. The captain has to say yes, and the paperwork has to say the same. It is a small favour with two signatures.",
        options: [
          { label: "Ask the captain for her", fx: { friends: 5, file: -2, rest: -1 },
            out: "The captain says yes, then asks her to sit quietly. She sits so quietly that you check on her twice." },
          { label: "Tell her to buy a ticket", fx: { friends: -3, file: 2, morale: -1 },
            out: "She buys a ticket. She also tells the story in the crew room, but you are in it." },
          { label: "Give her your sandwich instead", fx: { friends: 2, morale: 2, rest: -1 },
            out: "It does not get her to work. She says it is the thought, and then she eats it." }
        ] },

      { id: "home_uk_union_pint", beat: "home", title: "THE REP BUYS THE ROUND", cast: "friend", burner: "friends", when: { base: ["errways"] }, abs: 2, cooldown: 14,
        text: "{friend.name} has brought along the representative for your section of the union, who has a pint and a sheet of questions. The company wants to change the roster rules again, and the branch wants \"a feel for the mood\". The mood is in the pint.",
        options: [
          { label: "Give the rep your honest view", fx: { friends: 4, morale: 2, file: -2, flag: ["union"] },
            out: "The rep writes it down. Then the rep writes down the next fourteen people's views and the paper says: \"mixed\"." },
          { label: "Say you are not political", fx: { rest: 2, friends: -3, file: 1 },
            out: "The rep says nobody is not political, only unrepresented, and hands you a form." },
          { label: "Buy the next round and say nothing", fx: { friends: 3, morale: 3, home: -2, rest: -1 },
            out: "It is the best-attended meeting in months, and no one can recall what was decided." }
        ] },

      { id: "home_uk_sunday", beat: "home", title: "THE SUNDAY ROAST, IN ABSENTIA", cast: "parent", burner: "home", when: { base: ["errways"] }, abs: 1, cooldown: 14,
        text: "{parent.name} has booked the family roast for the first Sunday you have had free since March. It is the only Sunday they have had in March. Your roster has just published, and Sunday has an early report on it.",
        options: [
          { label: "Swap with a colleague", fx: { home: 6, friends: -3, rest: -2, flag: ["uk_owes_saturday"] },
            out: "You swap, and owe a Saturday. The roast is excellent, and you spend it working out which Saturday." },
          { label: "Fly it and ring at the gravy", fx: { home: -4, career: 2, morale: -2 },
            out: "You ring from the crew room. {parent.name} puts you on speaker and passes the phone round the table like a plate." },
          { label: "Ask for the day off", fx: { home: 2, file: -2, rest: 2 },
            out: "The answer comes back by email on Monday: \"Noted.\" You have been noted before." }
        ] },

      { id: "home_uk_bankholiday", beat: "home", title: "THE BANK HOLIDAY MONDAY", cast: "partner", burner: "home", when: { base: ["errways"], route: ["overtime", "reserve"] }, abs: 1, cooldown: 14,
        text: "It is a bank holiday weekend, and the roster has you flying out on the Sunday and back on the Tuesday. {partner.name} has bought a pack of barbecue charcoal and a folding chair. The sun, according to the forecast, is also on a trip.",
        options: [
          { label: "Barbecue on Saturday instead", fx: { home: 5, rest: -2, morale: 2 },
            out: "It rains on Saturday as a matter of principle. You cook under an umbrella with a pilot's calm." },
          { label: "Leave the chair for the neighbours", fx: { home: -3, friends: 2, morale: 1 },
            out: "The chair is in use by Monday. You get a text of it, with a sausage." },
          { label: "Swap onto a Tuesday-only turn", fx: { home: 4, rest: -3, file: -1 },
            out: "You swap, and spend the long weekend working out which of the two you will regret." }
        ] }
    ],

    special: [
      { id: "cb_uk_kss", beat: "callback", title: "THE FATIGUE REVIEW", cast: "chief", when: { base: ["errways"] },
        text: "{chief.name} rings, in the careful voice of someone who has been told to. A fatigue report with your number on it has gone to the safety team, and they would like a conversation. It is not a disciplinary. They say so twice.",
        options: [
          { label: "Go in and explain", fx: { file: 3, morale: -2, friends: 2, rest: -2, flag: ["reports_filed"] },
            out: "The safety team thank you for your honesty and promise to look at the pattern. You see the pattern, and so do they." },
          { label: "Take a union rep with you", fx: { file: 1, friends: 3, morale: 1, rest: -1, flag: ["union"] },
            out: "The rep sits at the end of the table and writes nothing, which is how reps work." },
          { label: "Let it lie", fx: { rest: 2, file: -3, morale: -2 },
            out: "It lies. By the next roster the same number is on it, in your name." }
        ] },

      { id: "cb_uk_flatrate_audit", beat: "callback", title: "THE TAX LETTER", cast: "partner", when: { base: ["errways"] },
        text: "A brown envelope arrives for you, and {partner.name} puts it on the table without a word. The tax office would like to know about the uniform allowance. They have no problem with it. They would just like to be told how you laundered it.",
        options: [
          { label: "Reply with the receipts", fx: { file: -3, home: 2, rest: -2 },
            out: "You have no receipts. You have a drawer of shirts, which you photograph. They accept it, which surprises you both." },
          { label: "Reply, and enclose a shirt", fx: { home: 3, morale: 2, file: -2 },
            out: "The shirt is returned with a note: \"Not necessary.\" It has been pressed." },
          { label: "Forward it to {partner.name}", fx: { home: -4, morale: -1, rest: 1 },
            out: "{partner.name} says the form has your name on it and the sentence is already composed." }
        ] }
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = LIFE;
  else (globalThis.PL2 = globalThis.PL2 || {}).errwaysLife = LIFE;
})();
