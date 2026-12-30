/* Pilot Life v2 return deck: the tired flight home, and the reports it leaves behind. Data only.
   A report option either files it (costs REST, protects FILE) or lets it go (saves REST, plants a skeleton). */
(function () {
  const FO_LEVELS = ["sister", "short", "long"];
  const SHORT_LEVELS = ["sister", "short", "captain"];
  const DECK = [
    { id: "ret_long_landing", beat: "return", title: "A LONG LANDING", when: { noFlags: ["hid_long_landing"] },
      text: "Tired, late, wet runway. You touch down past the markers. Nobody in the back noticed.",
      options: [
        { label: "File it", fx: { file: 2, rest: -3, morale: -2, career: 1, regard: { chief: 1 }, flag: ["reports_filed"] }, log: "Filed a long landing nobody had noticed.",
          out: "Twenty minutes of forms at 01:00. Safety thanks you in a template, and the report sits on your file as a good mark." },
        { label: "Let it go", fx: { rest: 4, file: -3, morale: -1, flag: ["hid_long_landing"], plant: { card: "skel_long_landing", in: [2, 5] } },
          out: "You are home by 00:40. The data recorder is not." }
      ] },

    { id: "ret_microsleep", beat: "return", favour: { rest: [0, 40] }, title: "YOU JOLT AWAKE", when: { rest: [0, 45], noFlags: ["hid_microsleep"] },
      text: "You jolt awake, and the other pilot is reading the paper. Neither of you mentions the last four minutes.",
      options: [
        { label: "Tell them, and file a fatigue report", fx: { file: 2, rest: -3, morale: -3, regard: { chief: 1 }, flag: ["reports_filed"] },
          out: "The other pilot admits to two minutes of their own. The report has two authors and takes an hour." },
        { label: "Coffee, say nothing", fx: { rest: 4, morale: -1, flag: ["hid_microsleep"], plant: { card: "skel_microsleep", in: [2, 5] } },
          out: "The coffee lasts twenty minutes. The four minutes last longer." },
        { label: "Brief controlled rest, by the book", when: { years: [10, 99] }, why: "Needs ten years on the line to know the procedure cold.",
          fx: { rest: 8, morale: -2 },
          out: "You take forty minutes, briefed and timed, and wake at the agreed minute to a coffee." }
      ] },

    { id: "ret_two_more_hours", beat: "return", title: "TWO MORE HOURS", cast: "captain", when: { level: FO_LEVELS },
      text: "Heraklion, 34 degrees, 180 boarded, and the delay will take you into commander's discretion. {captain.name} asks how you feel about two more hours.",
      options: [
        { label: "\"Fine\"", fx: { rest: -7, file: -3, career: 8, regard: { captain: 1 } },
          risk: { p: 0.35, fx: { rest: -8, morale: -4 },
            out: "Hour thirteen is a go-around, flown on habit. The captain does not mention it, which is how you know." },
          out: "It is not fine by hour twelve. The discretion report goes in at hour fourteen with both your names on it. Yours is next to the word \"fine\"." },
        { label: "\"I'm fatigued\"", fx: { rest: 5, file: 2, home: -4, career: -2, regard: { captain: 1 } },
          out: "{captain.name} refuses for you both, with visible relief. They were waiting for someone to say it. You nightstop in Heraklion, get home a day late, and ops counts the cancelled rotation." }
      ] },

    { id: "ret_discretion", beat: "return", title: "COMMANDER'S DISCRETION", cast: "crewing", when: { level: ["captain"] },
      text: "Your inbound reached Bari ninety minutes late, and the sector home now ends past your maximum FDP. {crewing.name} asks for commander's discretion: two more hours, \"if you're comfortable\". Crewing is comfortable. Crewing is at home.",
      options: [
        { label: "Extend, after asking the crew", fx: { rest: -7, file: 3, career: 6, regard: { crewing: 1 } },
          risk: { p: 0.35, fx: { rest: -8, file: -4 },
            out: "The discretion report says \"crew consulted\". Two crew fatigue reports say otherwise." },
          out: "The crew agree, some of them out loud. You file the discretion report from the crew room at 02:40." },
        { label: "Refuse", fx: { rest: 5, file: -3, regard: { crewing: -1 } },
          out: "{crewing.name} finds a standby crew, and a tone of voice." }
      ] },

    { id: "ret_holding", beat: "return", title: "HOLDING AT THE HUB", cooldown: 8,
      text: "Thunderstorms at the hub. You are holding with fuel at the planned minimum, and the approach is not getting any shorter.",
      options: [
        { label: "Declare minimum fuel and divert", fx: { rest: -6, home: -5, career: 2, file: 4 },
          out: "You land in Brussels with your reserve intact and 180 people who wanted {capital}." },
        { label: "One more lap", fx: { career: 8, rest: -4, morale: -4 },
          risk: { p: 0.3, fx: { file: -6, rest: -3 },
            out: "The landing fuel is read aloud at the debrief. It is a small number." },
          out: "The approach comes on the last lap. FDM flags the fuel, and the gatekeeper rings to ask about it, in minutes." }
      ] },

    { id: "ret_laser", beat: "return", title: "GREEN LASER", abs: 1, cooldown: 99,
      text: "A green laser hits the flight deck on short final.",
      options: [
        { label: "Full report and police statement", fx: { rest: -4, file: 3, regard: { chief: 1 }, flag: ["reports_filed"] },
          out: "The police find him from your timestamp. He says he was looking for his cat." },
        { label: "Shrug it off", fx: { rest: 4, file: -3, morale: -1, plant: { card: "skel_laser", in: [2, 5] } },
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

    { id: "ret_what_day", beat: "return", favour: { rest: [0, 50], home: [0, 50] }, title: "IT IS TUESDAY. IT IS SATURDAY.", when: { rest: [0, 50] }, burner: "home",
      text: "You tell the cabin it is Tuesday. It is Saturday, and you have missed something at home.",
      options: [
        { label: "Apologise with airport flowers", fx: { home: -4, morale: -3 },
          out: "The flowers still have the price on. Whoever receives them reads it aloud." },
        { label: "Pretend you knew", fx: { home: -4, rest: 3, morale: -2 },
          risk: { p: 0.4, fx: { home: -8 },
            out: "They knew. They have known since the airport. There is a list." },
          out: "Everyone pretends to believe you, which is worse." },
        { label: "Buy a weekday pill organiser", fx: { morale: 5, home: -4, rest: -2, flag: ["organiser"] },
          out: "It holds no pills. It is the only thing in your house that knows it is Thursday." }
      ] },

    { id: "ret_rest_seat", beat: "return", title: "7K HAS A PHONE", when: { level: ["long", "lhcaptain"] }, abs: 3, cooldown: 99,
      text: "The bunk is unserviceable today, so your crew rest is a curtained business-class seat, and 7K is photographing you asleep.",
      options: [
        { label: "Wave", fx: { morale: 5, file: -5, flag: ["famous"] },
          out: "The caption reads WHO IS FLYING THE PLANE. Two other pilots are, but that does not trend." },
        { label: "Pretend to be a passenger", fx: { rest: 5, morale: -3 },
          out: "You ask 7K for a blanket. 7K gives you one." },
        { label: "Move to the galley", fx: { rest: -5, friends: 5, morale: 2 },
          out: "You sit on a jump seat by the ovens. The crew feed you the business-class cheese." }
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

    { id: "ret_no_handling", beat: "return", title: "NO HANDLING AGENT", cast: "purser", when: { level: ["captain", "lhcaptain"] },
      text: "You have diverted to a field where {airline} has no handling agent, and every passenger needs a bed.",
      options: [
        { label: "Put the hotel deposit on your own card", fx: { file: 5, morale: -5, flag: ["money_trouble"] },
          out: "Yours is the only card at the desk. Ops repays it over three months, without interest or apology." },
        { label: "Let {purser.name} sort it out", fx: { rest: -6, friends: 4, regard: { purser: 1 } },
          out: "By 01:00 {purser.name} has found 180 beds, two coaches and a vegetarian option. You carry bags." }
      ] },

    { id: "ret_deadhead", beat: "return", title: "POSITIONING IN 2A", abs: 1,
      text: "You are positioning home as a passenger, in uniform, bag on your knees. 2B asks if you are the pilot.",
      options: [
        { label: "Answer every question", fx: { rest: -5, career: 2, morale: 3, file: 2 },
          out: "2B learns about crosswinds, crew meals and your pension. They give the flight five stars and name you." },
        { label: "Say you are an accountant", fx: { rest: 5, morale: -3 },
          out: "2B wants your view on their tax return. You give it, badly, for an hour." }
      ] },

    { id: "ret_bird_strike", beat: "return", title: "PIGEON, SMUG", when: { level: ["sister", "short", "captain"] }, cooldown: 99,
      text: "On the last sector home, a pigeon, looking smug, meets the radome. The bird strike form is four pages.",
      options: [
        { label: "Fill in all four pages", fx: { file: 2, rest: -4, career: 2, morale: -2, regard: { chief: 1 }, flag: ["reports_filed"] },
          out: "Engineering finds a dent, a feather and no pigeon. Safety files your form under COMPLETE." },
        { label: "Write NIL FURTHER", fx: { rest: 4, morale: -1, plant: { card: "skel_nil_further", in: [1, 4] } },
          out: "One line, signed, in the tray by 23:10. Safety will want a second line." },
        { label: "Enter the species as SMUG", when: { absurdity: 3 }, fx: { morale: 6, file: -4 },
          out: "Safety circulates it as an example of what not to write. It is the most-read form of the year." }
      ] },

    { id: "ret_stand_up", beat: "return", title: "ROW 3 STANDS UP",
      text: "Taxiing in at 16:50, forty seconds from the stand, row 3 stands up and opens a locker. Rows 4 to 30 follow, in a wave.",
      options: [
        { label: "Stop, and make the PA", fx: { file: 2, morale: -3 },
          out: "The aircraft stops on the taxiway, and you tell the cabin it will move when everyone is seated. They sit, slowly, like a jury. The purser logs it as handled." },
        { label: "Let it go", fx: { morale: 2, file: -3 },
          out: "A wheelie case from 3C meets 4C at four knots. The purser's report asks where the seatbelt sign was. It was on." }
      ] },

    { id: "ret_chorus", beat: "return", title: "WELCOME TO", cast: "purser", abs: 2, burner: "friends", when: { level: SHORT_LEVELS },
      text: "Fourth sector of six, the same there-and-back all day. On the arrival PA you say \"Welcome to\" and the city is not there. Ninety passengers say it for you.",
      options: [
        { label: "Laugh, and thank them", fx: { morale: 4, file: -3 },
          risk: { p: 0.3, good: true, fx: { morale: 5, file: 2 },
            out: "A passenger writes in to say the PA was lovely. It is the only letter this month." },
          out: "You thank them as the best crew you have flown with today. Someone films it, and the fleet office gets the link with the subject line \"Is this ours?\"" },
        { label: "Hand the PAs to {purser.name}", fx: { morale: 2, friends: -2, regard: { purser: -1 } },
          out: "{purser.name} does the last two arrivals, naming each city slowly and twice, and looks at the flight deck door each time." }
      ] },

    { id: "ret_stand_occupied", beat: "return", title: "EARLY, AND PARKED NOWHERE", burner: "home",
      text: "You land eleven minutes early. Your stand still has the outbound on it, pushing late, and the time that counts is when you park.",
      options: [
        { label: "Tell the cabin it will be twenty minutes", fx: { morale: 2, home: -3 },
          out: "The cabin groans once and gets out its phones. Nobody rings a call bell. You are on blocks at 19:31, and the early landing is gone." },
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
          out: "Crewing agrees and gives the 06:40 to a pilot from the other crew in the hotel, who has legal rest and wanted to get home early. You finish the trip with the crew you started it with, and are home for a late dinner." }
      ] },

    { id: "ret_planned_extension", beat: "return", title: "THE PLANNED HOUR", burner: "home", when: { level: SHORT_LEVELS },
      text: "Next week's roster plans the Thursday four-sector day with the one-hour extension. It is legal: at most two in seven days, with extra rest after it. Thursday is your second that week.",
      options: [
        { label: "Raise it with rostering", fx: { file: 2, rest: -3 },
          out: "You write to rostering at 21:30 tonight with both dates and the rule. The reply comes at 22:40: it is legal, which was your first line." },
        { label: "Fly the extended day", fx: { rest: -6, home: 3, file: -2 },
          out: "The thirteenth hour ends in a long landing, and flight data monitoring asks about it. The four hours of extra rest after it are spent at home." },
        { label: "Ask crewing to swap the Thursday", fx: { rest: 4, home: -4 },
          out: "Crewing swaps you onto Friday's 05:40 report. Friday was going to be a day at home." }
      ] },

    { id: "ret_unfit", beat: "return", title: "THE SAME LINE THREE TIMES", abs: 1, when: { rest: [0, 50] }, favour: { rest: [0, 35] },
      text: "At the outstation, before the sector home, you read the same line of the flight plan three times. You have been awake since 03:40. The last pilot who called fatigue here, the crew room says, had a meeting about it.",
      options: [
        { label: "Declare yourself unfit to fly", fx: { rest: 8, home: -6, career: -2 },
          out: "Crewing finds you a hotel and positions a standby pilot in for the sector. The meeting turns out to be a form and a coffee. It is still a meeting." },
        { label: "Fly it, and file a fatigue report", fx: { rest: -8, file: 3, home: 2 },
          out: "You fly it and write the report at the crew room table at 15:20. It takes an hour. The form asks how tired you were, on a scale." },
        { label: "Fly it, and say nothing", fx: { rest: -6, home: 4, morale: -2 },
          out: "You fly it on coffee and checklists. You are home at 16:10 and asleep at 16:20, in uniform." }
      ] },

    { id: "ret_paperwork", beat: "return", favour: { file: [0, 40] }, title: "AFTER THE CHOCKS", abs: 1, burner: "home",
      text: "On blocks at 23:05. The flight duty period stops here, and the duty does not. There is the tech log, a cabin defect, the voyage report and a handover to the night engineer.",
      options: [
        { label: "Write it all properly", fx: { file: 3, home: -4, career: 2 },
          out: "It takes forty minutes. The night engineer reads your defect entry once and fixes the reading light before you reach the staff bus." },
        { label: "Three lines, and go home", fx: { home: 4, file: -3 },
          out: "You write READING LIGHT U/S and leave. Engineering rings you at 07:10 to ask which of the 180." }
      ] },

    { id: "ret_firm_arrival", beat: "return", title: "ARRIVED", abs: 3,
      text: "You land firmly enough that three overhead lockers open in sympathy. Everyone is fine, and the hard landing goes in the tech log for an inspection. Everyone is also looking at the flight deck door.",
      options: [
        { label: "PA: \"Ladies and gentlemen, we have arrived. Twice.\"", fx: { morale: 6, file: -3 },
          out: "The cabin laughs. Customer relations receives two letters, one about the landing and one about the joke." },
        { label: "Apologise on the PA", fx: { morale: -4, file: 2 },
          out: "You apologise for the landing in two sentences. The cabin leaves quietly, and one passenger writes in to praise the honesty." }
      ] },

    { id: "ret_twelve_hours", beat: "return", favour: { rest: [0, 40] }, title: "BACK AT 11:20", burner: "home", when: { level: SHORT_LEVELS },
      text: "Released at 23:20. Tomorrow's report is 11:20, which is the minimum rest, for the third time this week.",
      options: [
        { label: "Straight to bed", fx: { rest: 6, home: -4 },
          out: "You say goodnight at the door and are asleep by 23:55. Everyone is gone when you wake. There is a note on the fridge, and a plate." },
        { label: "Stay up with whoever is still awake", fx: { home: 5, rest: -5 },
          out: "Cheese on toast at 00:40 and the whole day's news. You get seven hours before the 08:30 alarm." }
      ] },

    { id: "ret_rusty", beat: "return", title: "RUSTY", when: { rest: [88, 100] }, favour: { rest: [88, 100] }, cooldown: 8,
      text: "After eleven days off and ten hours of sleep a night, you float the landing 600 metres past the aiming point. The other pilot says \"rested\" the way other people say \"drunk\".",
      options: [
        { label: "Hand-fly the next sector", fx: { career: 3, rest: -6, home: -2 },
          out: "You fly the next sector by hand, in the rain. By the third approach you can feel your hands again." },
        { label: "Blame the autoland setting", fx: { morale: 3, file: -3 },
          out: "Engineering looks into the autoland logic and finds a pilot." },
        { label: "Book a simulator slot, unasked", fx: { career: 4, rest: -5, home: -3 },
          out: "The instructor asks what you want to practise. You say \"being tired\"." }
      ] },

    { id: "ret_captain_vouches", beat: "return", title: "DON'T READ IT", cast: "captain", when: { regard: { captain: [2, 99] }, level: ["sister", "short", "long"] }, weight: 4, cooldown: 12,
      text: "{captain.name} is writing the sector report and is on the same line twice. \"I'm putting something in your training file,\" says {captain.name}, without looking up. \"Don't read it.\"",
      options: [
        { label: "Do not read it", fx: { career: 8, morale: -3, flag: ["captain_letter"] },
          out: "You do not read it. It says \"ready\" in a captain's handwriting, and the fleet office reads it for you.",
          log: "{captain.name} put a line in your training file." },
        { label: "Read it anyway", fx: { career: 8, morale: -4, flag: ["captain_letter"] },
          out: "It says \"ready, and knows it\". You spend the taxi deciding which half to believe." }
      ] },

    // W2 chains: a card here plants a callback in deck-special.js.
    { id: "ret_complete", beat: "return", title: "IT SAID COMPLETE", cast: "fo", when: { level: ["captain", "lhcaptain"] }, cooldown: 99,
      text: "The checklist says COMPLETE, in a clear voice, twice. {fo.name} asks whether the checklist is complete.",
      options: [
        { label: "Confirm it is complete", fx: { rest: -2, morale: -2, file: 2, plant: { card: "cb_checklist_wording", in: [2, 5] } },
          out: "{fo.name} writes \"confirmed\" on a knee-board, and the time." },
        { label: "Say that is what COMPLETE means", fx: { morale: 3, friends: -3, file: -1, plant: { card: "cb_checklist_wording", in: [2, 5] } },
          out: "{fo.name} thinks about it for the length of a taxiway and says that is a fair reading." }
      ] },

    { id: "ret_hollis_study", beat: "return", title: "A REPRESENTATIVE LINE PILOT", cast: "examiner", cooldown: 99,
      text: "{examiner.name} is recruiting a \"representative line pilot\" for a study of decision-making. Nobody else has volunteered, which makes you representative.",
      options: [
        { label: "Volunteer", fx: { rest: -4, morale: -2, friends: 2, flag: ["study_subject"], plant: { card: "cb_hollis_paper", in: [3, 6] } },
          out: "You sit in a windowless room for two hours and are asked how you feel about a hypothetical. You say \"fine\", and it is written down." },
        { label: "Volunteer a colleague", fx: { friends: -4, file: 2, rest: -1, plant: { card: "cb_hollis_paper", in: [3, 6] } },
          out: "Your colleague is delighted, and so is {examiner.name}. The crew room finds out which of you suggested it." }
      ] },

  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckReturn = DECK;
})();
