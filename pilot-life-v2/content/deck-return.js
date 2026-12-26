/* Pilot Life v2 return deck: the tired flight home, and the reports it leaves behind. Data only.
   A report option either files it (costs REST, protects FILE) or lets it go (saves REST, plants a skeleton). */
(function () {
  const FO_LEVELS = ["sister", "short", "long"];
  const SHORT_LEVELS = ["sister", "short", "captain"];
  const DECK = [
    { id: "ret_long_landing", beat: "return", title: "A LONG LANDING",
      text: "Tired, late, wet runway. You touch down past the markers. Nobody in the back noticed.",
      options: [
        { label: "File it", fx: { file: 2, rest: -5, morale: -2, skill: 1 },
          out: "Twenty minutes of forms at 01:00. Safety thanks you in a template, and the report sits on your file as a good mark." },
        { label: "Let it go", fx: { rest: 6, morale: -1, plant: { card: "skel_long_landing", in: [2, 5] } },
          out: "You are home by 00:40. The data recorder is not." }
      ] },

    { id: "ret_microsleep", beat: "return", title: "YOU JOLT AWAKE", when: { rest: [0, 45] },
      text: "You jolt awake, and the other pilot is reading the paper. Neither of you mentions the last four minutes.",
      options: [
        { label: "Tell them, and file a fatigue report", fx: { file: 2, rest: -3, morale: -3 },
          out: "The other pilot admits to two minutes of their own. The report has two authors and takes an hour." },
        { label: "Coffee, say nothing", fx: { rest: 4, morale: -1, plant: { card: "skel_microsleep", in: [2, 5] } },
          out: "The coffee lasts twenty minutes. The four minutes last longer." },
        { label: "Brief controlled rest, by the book", when: { skill: [55, 999] }, why: "Needs the training to know the procedure cold.",
          fx: { rest: 8, morale: -2 },
          out: "You take forty minutes, briefed and timed, and wake at the agreed minute to a coffee." }
      ] },

    { id: "ret_two_more_hours", beat: "return", title: "TWO MORE HOURS", cast: "captain", when: { level: FO_LEVELS },
      text: "Heraklion, 34 degrees, 180 boarded, and the delay will take you into commander's discretion. {captain.name} asks how you feel about two more hours.",
      options: [
        { label: "\"Fine\"", fx: { rest: -10, file: 2, career: 8, regard: { captain: 1 } },
          out: "It is not fine by hour twelve. It is in writing by hour fourteen, with both your names on it." },
        { label: "\"I'm fatigued\"", fx: { rest: 5, file: -3, regard: { captain: 1 } },
          out: "{captain.name} refuses for you both, with visible relief. They were waiting for someone to say it." }
      ] },

    { id: "ret_discretion", beat: "return", title: "COMMANDER'S DISCRETION", cast: "crewing", when: { level: ["captain"] },
      text: "{crewing.name} asks for commander's discretion: two more hours, \"if you're comfortable\". Crewing is comfortable. Crewing is at home.",
      options: [
        { label: "Extend, after asking the crew", fx: { rest: -10, file: 2, career: 6, regard: { crewing: 1 } },
          out: "The crew agree, some of them out loud. You file the discretion report from the crew room at 02:40." },
        { label: "Refuse", fx: { rest: 5, file: -3, regard: { crewing: -1 } },
          out: "{crewing.name} finds a standby crew, and a tone of voice." }
      ] },

    { id: "ret_holding", beat: "return", title: "HOLDING AT THE HUB", cooldown: 8,
      text: "Thunderstorms at the hub. You are holding with fuel at the planned minimum, and the approach is not getting any shorter.",
      options: [
        { label: "Declare minimum fuel and divert", fx: { rest: -6, home: -5, file: 4 },
          out: "You land in Bremen with your reserve intact and 180 people who wanted Paris." },
        { label: "One more lap", fx: { career: 8, rest: -4, morale: -4 },
          out: "The approach comes on the last lap. FDM counts the fuel for you, in minutes, in an email." }
      ] },

    { id: "ret_laser", beat: "return", title: "GREEN LASER", abs: 1, cooldown: 99,
      text: "A green laser hits the flight deck on short final.",
      options: [
        { label: "Full report and police statement", fx: { rest: -6, file: 3 },
          out: "The police find him from your timestamp. He says he was looking for his cat." },
        { label: "Shrug it off", fx: { rest: 4, morale: -1, plant: { card: "skel_laser", in: [2, 5] } },
          out: "Your eyes stop watering by the gate. The next crew get the same laser and no warning." }
      ] },

    { id: "ret_mel", beat: "return", title: "MEL CHRISTMAS TREE", abs: 1,
      text: "The aircraft home has eleven deferred defects, all legal. The twelfth is the APU, at an outstation that is 36 degrees.",
      options: [
        { label: "Accept it", fx: { morale: -6, career: 12 },
          out: "180 passengers board a cabin at 38 degrees, and you hear from every one of them." },
        { label: "Refuse the twelfth", fx: { rest: -6, file: 4 },
          out: "Engineering fixes the APU in four hours with a part from another aircraft. That aircraft now has twelve defects." }
      ] },

    { id: "ret_what_day", beat: "return", title: "IT IS TUESDAY. IT IS SATURDAY.", when: { rest: [0, 50] }, burner: "home",
      text: "You tell the cabin it is Tuesday. It is Saturday, and you have missed something at home.",
      options: [
        { label: "Apologise with airport flowers", fx: { home: -4, morale: -3 },
          out: "The flowers still have the price on. Whoever receives them reads it aloud." },
        { label: "Pretend you knew", fx: { home: -8, rest: 3, morale: -2 },
          out: "Everyone pretends to believe you, which is worse." },
        { label: "Buy a weekday pill organiser", fx: { morale: 5, home: -4, rest: -2, flag: ["organiser"] },
          out: "It holds no pills. It is the only thing in your house that knows it is Thursday." }
      ] },

    { id: "ret_rest_seat", beat: "return", title: "7K HAS A PHONE", when: { level: ["long"] }, abs: 3, cooldown: 99,
      text: "Your crew rest seat is a curtained business-class seat, and 7K is photographing you asleep.",
      options: [
        { label: "Wave", fx: { morale: 5, file: -5, flag: ["famous"] },
          out: "The caption reads WHO IS FLYING THE PLANE. Two other pilots are, but that does not trend." },
        { label: "Pretend to be a passenger", fx: { rest: 5, morale: -3 },
          out: "You ask 7K for a blanket. 7K gives you one." },
        { label: "Move to the galley", fx: { rest: -5, friends: 5, morale: 2 },
          out: "You sit on a jump seat by the ovens. The crew feed you the first-class cheese." }
      ] },

    { id: "ret_snore", beat: "return", title: "ABOVE ROW 2", cast: "captain", when: { level: ["long"] }, routes: ["long"],
      text: "{captain.name} has the other bunk and snores at a frequency first class can hear through the ceiling.",
      options: [
        { label: "Wake them", fx: { rest: 5, morale: -2, regard: { captain: -1 } },
          out: "{captain.name} denies everything and is asleep again in four minutes. You use the four minutes." },
        { label: "Move somewhere else", fx: { rest: -6, file: 2, regard: { captain: 1 } },
          out: "The only free seat goes back as far as upright, but sad. You land having slept in the shape of a Z." },
        { label: "Blame the pressurisation", fx: { morale: 6, file: -4 },
          out: "The purser tells first class it is the pressurisation. One of them, an engineer, writes this down." }
      ] },

    { id: "ret_no_handling", beat: "return", title: "NO HANDLING AGENT", cast: "purser", when: { level: ["captain"] },
      text: "You have diverted to a field where Air Frousse has no handling agent, and 180 people need hotels.",
      options: [
        { label: "Put the hotel deposit on your own card", fx: { file: 5, morale: -5, flag: ["money_trouble"] },
          out: "Yours is the only card at the desk. Ops repays it over three months, without interest or apology." },
        { label: "Let {purser.name} sort it out", fx: { rest: -6, friends: 4, regard: { purser: 1 } },
          out: "By 01:00 {purser.name} has found 180 beds, two coaches and a vegetarian option. You carry bags." }
      ] },

    { id: "ret_deadhead", beat: "return", title: "POSITIONING IN 2A", abs: 1,
      text: "You are positioning home as a passenger, in uniform, bag on your knees. 2B asks if you are the pilot.",
      options: [
        { label: "Answer every question", fx: { rest: -5, morale: 3, file: 2 },
          out: "2B learns about crosswinds, crew meals and your pension. They give the flight five stars and name you." },
        { label: "Say you are an accountant", fx: { rest: 5, morale: -3 },
          out: "2B wants your view on their tax return. You give it, badly, for an hour." }
      ] },

    { id: "ret_bird_strike", beat: "return", title: "PIGEON, SMUG", when: { level: ["sister", "short", "captain"] },
      text: "On the last sector home, a pigeon, looking smug, meets the radome. The bird strike form is four pages.",
      options: [
        { label: "Fill in all four pages", fx: { file: 2, rest: -4, morale: -2 },
          out: "Engineering finds a dent, a feather and no pigeon. Safety files your form under COMPLETE." },
        { label: "Write NIL FURTHER", fx: { rest: 4, morale: -1, plant: { card: "skel_nil_further", in: [1, 4] } },
          out: "One line, signed, in the tray by 23:10. Safety will want a second line." },
        { label: "Enter the species as SMUG", when: { absurdity: 3 }, fx: { morale: 6, file: -4 },
          out: "Safety circulates it as an example of what not to write. It is the most-read form of the year." }
      ] },

    { id: "ret_stand_up", beat: "return", title: "ROW 3 STANDS UP",
      text: "Taxiing in at 21:50, forty seconds from the stand, row 3 stands up and opens a locker. Rows 4 to 31 follow, in a wave.",
      options: [
        { label: "Stop, and make the PA", fx: { file: 2, morale: -3 },
          out: "You stop on the taxiway and say you will continue when everyone is seated. They sit, slowly, like a jury. The purser logs it as handled." },
        { label: "Let it go", fx: { morale: 2, file: -3 },
          out: "A wheelie case from 3C meets 4C at four knots. The purser's report asks where the seatbelt sign was. It was on." }
      ] },

    { id: "ret_chorus", beat: "return", title: "WELCOME TO", cast: "purser", abs: 2, when: { level: SHORT_LEVELS },
      text: "Fourth sector of six, the same there-and-back all day. On the arrival PA you say \"Welcome to\" and the city is not there. Ninety passengers say it for you.",
      options: [
        { label: "Laugh, and thank them", fx: { morale: 6, file: -3 },
          out: "You thank them as the best crew you have flown with today. Someone films it, and the fleet office gets the link with the subject line \"Is this ours?\"" },
        { label: "Hand the PAs to {purser.name}", fx: { friends: 3, morale: -3, regard: { purser: 1 } },
          out: "{purser.name} does the last two arrivals herself, naming each city slowly and twice, looking at the flight deck door." }
      ] },

    { id: "ret_stand_occupied", beat: "return", title: "EARLY, AND PARKED NOWHERE", burner: "home",
      text: "You land eleven minutes early. Your stand still has the outbound on it, pushing late, and the time that counts is when you park.",
      options: [
        { label: "Tell the cabin it will be twenty minutes", fx: { morale: 2, home: -3 },
          out: "The cabin groans once and gets out its phones. Nobody rings a call bell. You are on blocks at 23:31, and the early landing is gone." },
        { label: "Ask for a remote stand and buses", fx: { rest: 3, morale: -4 },
          out: "You are released fifteen minutes sooner. 180 passengers wait for two buses in the rain, and twelve of them tell you about it at the door." }
      ] },

    { id: "ret_crew_split", beat: "return", title: "THE CREW SPLITS", cast: "purser", burner: "home",
      when: { level: SHORT_LEVELS, route: ["overtime", "reserve"] },
      text: "Day three of a nightstop tour. {purser.name}'s cabin crew picked up a late sector last night and are short of legal rest for the 06:40 home. A fresh cabin crew positioned in overnight to fly it with you. {purser.name}'s crew have the 14:55.",
      options: [
        { label: "Fly the 06:40 with strangers", fx: { rest: -3, home: 4 },
          out: "Pickup at 05:15. The new purser is excellent, and you will never see her again. You are home before lunch." },
        { label: "Ask crewing to move you to the 14:55", fx: { friends: 5, home: -4, regard: { purser: 1 } },
          out: "Crewing agrees, because another pilot wanted the 06:40. You finish the trip with the crew you started it with, and are home for a late dinner." }
      ] },

    { id: "ret_planned_discretion", beat: "return", title: "DISCRETION, ROSTERED", burner: "home", when: { level: SHORT_LEVELS },
      text: "The Thursday four-sector day has needed commander's discretion three weeks running, always on the sector home. Discretion is for the unforeseen. This one is on the roster.",
      options: [
        { label: "Report the pattern", fx: { file: 3, rest: -3 },
          out: "You write it up at 00:10 with the times for all three Thursdays. Rostering takes a sector off the day and moves the report to 05:20." },
        { label: "Extend again, and sleep at home", fx: { home: 4, rest: -6 },
          out: "The crew agree, again. You are home at 01:40, and the fourth discretion report reads like the third." },
        { label: "Say no to discretion, and nightstop", fx: { rest: 5, home: -5 },
          out: "Crewing finds a hotel downroute and does not sound surprised. You are home on the first sector back, at 10:00." }
      ] },

    { id: "ret_unfit", beat: "return", title: "THE SAME LINE THREE TIMES", abs: 1, when: { rest: [0, 50] },
      text: "At the outstation, before the sector home, you read the same line of the flight plan three times. You have been awake since 03:40. The last pilot who called fatigue here, the crew room says, had a meeting about it.",
      options: [
        { label: "Declare yourself unfit to fly", fx: { rest: 8, home: -6, career: -2 },
          out: "Crewing finds you a hotel and positions a standby pilot in for the sector. The meeting turns out to be a form and a coffee. It is still a meeting." },
        { label: "Fly it, and file a fatigue report", fx: { rest: -8, file: 3, home: 2 },
          out: "You fly it and write the report at the crew room table at 20:15. It takes an hour. The form asks how tired you were, on a scale." },
        { label: "Fly it, and say nothing", fx: { rest: -6, home: 4, morale: -2 },
          out: "You fly it on coffee and checklists. You are home at 19:30 and asleep at 19:40, in uniform." }
      ] },

    { id: "ret_paperwork", beat: "return", title: "AFTER THE CHOCKS", abs: 1, burner: "home",
      text: "On blocks at 23:05. The flight duty period stops here, and the duty does not. There is the tech log, a cabin defect, the voyage report and a handover to the night engineer.",
      options: [
        { label: "Write it all properly", fx: { file: 3, home: -4 },
          out: "It takes forty minutes. The night engineer reads your defect entry once and fixes the reading light before you reach the staff bus." },
        { label: "Three lines, and go home", fx: { home: 4, file: -3 },
          out: "You write READING LIGHT U/S and leave. Engineering rings you at 07:10 to ask which of the 180." }
      ] },

    { id: "ret_firm_arrival", beat: "return", title: "ARRIVED", abs: 3,
      text: "You land firmly enough that three overhead lockers open in sympathy. Everyone is fine. Everyone is also looking at the flight deck door.",
      options: [
        { label: "PA: \"Ladies and gentlemen, we have arrived. Twice.\"", fx: { morale: 6, file: -3 },
          out: "The cabin laughs. One passenger writes to customer relations, quoting you word for word, and the letter reaches the fleet office." },
        { label: "Say nothing, and write up the hard landing", fx: { file: 2, rest: -3, morale: -2 },
          out: "The tech log entry means an inspection before the aircraft flies again. Engineering finds nothing at 01:10. The next crew's delay has your name on it." }
      ] },

    { id: "ret_twelve_hours", beat: "return", title: "TWELVE HOURS, TO THE MINUTE", burner: "home",
      text: "Released at 23:20. Tomorrow's report is 11:20, which is the minimum rest, for the third time this week.",
      options: [
        { label: "Straight to bed", fx: { rest: 6, home: -4 },
          out: "Everyone at home was asleep when you got in and gone when you woke. There is a note on the fridge, and a plate." },
        { label: "Stay up with whoever is still awake", fx: { home: 5, rest: -5 },
          out: "Cheese on toast at 00:40 and the whole day's news. You get seven hours before the 08:30 alarm." }
      ] }
  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckReturn = DECK;
})();
