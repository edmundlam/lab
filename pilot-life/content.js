/* Pilot Life content: data only. Format is spec section 7 (see content-notes.md for the ambiguities). */
const PILOT_CONTENT = {
  version: 1,

  // Airline families, flavour only: {main} is the main airline (positions M-*), {low} the one you start at (X-*), {MAIN} and {LOW}
  // uppercase, {lang} its language and {bye} its sign-off. The first family is the default, and the one a run has without a "fam" move.
  families: [
    { id: "frousse", main: "Air Frousse", low: "Transavachi", lang: "French", bye: "Bon courage.", blurb: "French flag carrier. The name means fright, and the staff handbook does not argue." },
    { id: "lufthastig", main: "Lufthastig", low: "Euroflings", lang: "German", bye: "Viel Erfolg.", blurb: "German flag carrier. Hasty by name, punctual by law, and every delay comes with a form." },
    { id: "errways", main: "British Errways", low: "BE Eurotryer", lang: "English", bye: "Chin up.", blurb: "British flag carrier. It errs on the side of caution, and of biscuits." }
  ],

  positions: [
    { id: "X-SH-FO", name: "{low} FO", airline: "X", fleet: "SH", seat: "FO", type: "A320", base: 3300, floor: 0, size: 420, career: 0 },
    { id: "X-SH-CPT", name: "{low} Captain", airline: "X", fleet: "SH", seat: "CPT", type: "A320", base: 6000, floor: 40, size: 210, career: 150 },
    { id: "M-SH-FO", name: "{main} FO, short haul", airline: "M", fleet: "SH", seat: "FO", type: "A320", base: 4800, floor: 0, size: 900, career: 100 },
    { id: "M-LH-FO", name: "{main} FO, long haul", airline: "M", fleet: "LH", seat: "FO", type: "A350", base: 5600, floor: 25, size: 600, career: 200 },
    { id: "M-SH-CPT", name: "{main} Captain, short haul", airline: "M", fleet: "SH", seat: "CPT", type: "A320", base: 8500, floor: 50, size: 450, career: 300 },
    { id: "M-LH-CPT", name: "{main} Captain, long haul", airline: "M", fleet: "LH", seat: "CPT", type: "A350", base: 10000, floor: 70, size: 300, career: 400 }
  ],

  lines: [
    { id: "earlies", fleet: "SH", name: "Earlies Block (05:10 report)", payMult: 1.00, fat: 24, slots: 3, morale: -2, pop: 30, hrs: 70, tags: ["sh", "early"] },
    { id: "lates", fleet: "SH", name: "Lates (home by 01:30)", payMult: 1.00, fat: 18, slots: 2, morale: 0, pop: 35, hrs: 70, tags: ["sh", "late"] },
    { id: "biz", fleet: "SH", name: "Business Shuttle BRU/ZRH/LIN", payMult: 1.05, fat: 16, slots: 3, morale: -5, pop: 55, hrs: 65, tags: ["sh", "biz"] },
    { id: "islands", fleet: "SH", name: "Island Shuttle IBZ/PMI/HER", payMult: 1.10, fat: 20, slots: 2, morale: 4, pop: 20, hrs: 75, tags: ["sh", "party"], season: { months: [5, 6, 7], fat: 4 } },
    { id: "ski", fleet: "SH", name: "Ski Run INN/SZG/GVA", payMult: 1.00, fat: 22, slots: 2, morale: 9, pop: 75, hrs: 65, tags: ["sh", "winter"], months: [11, 0, 1, 2] },
    { id: "nightstop", fleet: "SH", name: "Nightstop Tour, 4-day W", payMult: 1.15, fat: 14, slots: 1, morale: 5, pop: 45, hrs: 75, tags: ["sh", "layover"] },
    { id: "ferry", fleet: "SH", name: "Positioning Trip (deadhead out in 2A, bag on your knees)", payMult: 0.75, fat: 18, slots: 2, morale: 0, pop: 10, hrs: 40, tags: ["sh", "position", "layover"] },
    { id: "hoover", fleet: "SH", name: "Overtime Hoover", payMult: 1.35, fat: 32, slots: 1, morale: -3, pop: 15, hrs: 95, tags: ["sh", "ot"] },
    { id: "parttime", fleet: "SH", name: "Part-time Line 50%", payMult: 0.55, fat: 8, slots: 4, morale: 3, pop: 85, hrs: 35, tags: ["sh", "pt"] },

    { id: "carib", fleet: "LH", name: "Caribbean BGI/ANU", payMult: 1.00, fat: 18, slots: 2, morale: 10, pop: 80, hrs: 70, tags: ["lh", "beach", "layover"] },
    { id: "useast", fleet: "LH", name: "JFK/BOS 24 h layovers", payMult: 1.05, fat: 22, slots: 3, morale: 2, pop: 50, hrs: 75, tags: ["lh", "us", "layover"] },
    { id: "tokyo", fleet: "LH", name: "Tokyo HND (8 h jet lag)", payMult: 1.10, fat: 28, slots: 2, morale: 12, pop: 65, hrs: 80, tags: ["lh", "asia", "berth", "layover"] },
    { id: "capetown", fleet: "LH", name: "Cape Town (no jet lag, overnight both ways)", payMult: 1.05, fat: 16, slots: 2, morale: 10, pop: 95, hrs: 75, tags: ["lh", "beach", "layover"] },
    { id: "westafrica", fleet: "LH", name: "West Africa (hotel lockdown)", payMult: 1.15, fat: 20, slots: 2, morale: -5, pop: 20, hrs: 75, tags: ["lh", "lockdown"] },
    { id: "santiago", fleet: "LH", name: "Santiago nonstop (16 h, 4 pilots)", payMult: 1.25, fat: 32, slots: 1, morale: 6, pop: 30, hrs: 90, tags: ["lh", "ulr", "berth"] },
    { id: "indianights", fleet: "LH", name: "Delhi/Mumbai red-eyes", payMult: 1.10, fat: 26, slots: 2, morale: 0, pop: 25, hrs: 80, tags: ["lh", "night", "berth"] }
  ],

  reserve: {
    id: "reserve", fleet: "both", name: "Reserve", payMult: 0.95, morale: -4, pop: 0, tags: ["sh", "lh", "reserve"],
    outcomes: [
      { id: "quiet", p: 0.2, fat: 5, slots: 3, hrs: 20, text: ["The phone never rang.", "The phone stays silent all month. You check it anyway.", "A month on call and one wrong number."] },
      { id: "mixed", p: 0.5, fat: 18, slots: 2, hrs: 60, text: ["Two call-outs and a great deal of looking at the phone.", "Two call-outs, one cancelled on the way to the airport.", "Crewing rings twice, once by mistake.", "Two call-outs and a sandwich eaten standing up."] },
      { id: "busy", p: 0.3, fat: 30, slots: 1, hrs: 85, text: ["Called at 02:00 for a city you cannot pronounce.", "Crewing rings at 02:00, 04:00 and 05:30, each time with a worse offer.", "Three call-outs, each to a city further from your bed."] }
    ]
  },

  cast: {
    perSeed: { captain: 3, fo: 2, purser: 1, crewing: 1, examiner: 1 },
    pool: {
      captain: [
        { name: "Brandt", type: "checker", bio: [
          "SERVICE: 22 years and one minor incident, which Brandt reported, then re-reported with corrections.",
          "KNOWN FOR: Correcting read-backs, including read-backs of read-backs.",
          "ON FILE: Submitted 14 amendments to the ops manual. Eleven were commas. All 14 were accepted.",
          "QUOTE: \"Say again the part you got right.\""
        ] },
        { name: "Okafor", type: "legend", bio: [
          "SERVICE: 31 years. Once landed so gently in a gale that row 20 asked when they would be taking off.",
          "KNOWN FOR: One piece of advice per trip, given once and usually right.",
          "ON FILE: Coffee preference not recorded. No purser has needed it.",
          "QUOTE: \"Fly the aircraft first. Everything else can wait, and if it can't, it will call.\""
        ] },
        { name: "Lindqvist", type: "silent", bio: [
          "SERVICE: 19 years. The cockpit voice recorder has twice been sent for repair and found serviceable.",
          "KNOWN FOR: Four words between Frankfurt and anywhere. Two of them are usually \"gear up\".",
          "ON FILE: Annual leave request reads, in full, \"August.\" Granted.",
          "QUOTE: \"Page four.\""
        ] },
        { name: "Moreau", type: "monologuer", bio: [
          "SERVICE: 24 years, mostly long-haul, which leaves time for the boat to be explained properly.",
          "KNOWN FOR: The boat. Its name, its engine and its insurance history, in that order.",
          "ON FILE: Three first officers have asked crewing what the boat is called. None of them meant to.",
          "QUOTE: \"She's not a big boat. That's rather the point of her.\""
        ] },
        { name: "Vasquez", type: "legend", bio: [
          "SERVICE: 28 years, 12 as a training captain. Signed off half the captains in the crew room.",
          "KNOWN FOR: Drawing approaches on napkins. Several are framed in the training department.",
          "ON FILE: Has declined a management post three times. The third refusal was a shrug.",
          "QUOTE: \"You'll be fine. I've seen worse, and I trained them.\""
        ] },
        { name: "Hughes", type: "monologuer", bio: [
          "SERVICE: 26 years, most of them spent deciding which boat to buy on retirement.",
          "KNOWN FOR: Comparing hull shapes aloud from top of climb to top of descent.",
          "ON FILE: Flight bag 4 kg over the limit. The excess is boat brochures.",
          "QUOTE: \"The question isn't which boat. The question is which boat, and why.\""
        ] },
        { name: "Kowalczyk", type: "checker", bio: [
          "SERVICE: 17 years and two fleet conversions. Kept the laminated checklist cards from both.",
          "KNOWN FOR: Checking the loadsheet, the fuel docket, and then whoever checked them.",
          "ON FILE: Returned own roster to crewing with two errors circled. Both were real.",
          "QUOTE: \"I'm not doubting you. I'm doubting everyone, and you happen to be here.\""
        ] },
        { name: "Abernathy", type: "legend", note: "Over 60 and multi-pilot only.", bio: [
          "SERVICE: 38 years. Over 60, so must fly with a younger pilot by regulation and with you by luck.",
          "KNOWN FOR: Describing every airport as it was in 1989, including the ones that have since moved.",
          "ON FILE: Retirement date set three times. Withdrawn three times, by the captain.",
          "QUOTE: \"The rules say I need someone under 60 up here. Don't let it go to your head.\""
        ] }
      ],
      fo: [
        { name: "Sanne", type: "cool", bio: [
          "SERVICE: 3 years. Converted to the A320 in record time and has never mentioned it.",
          "KNOWN FOR: Knowing a karaoke bar in every layover city, including two that do not have one.",
          "ON FILE: Sings 'Africa' word-perfect. Clerk requests this not be encouraged.",
          "QUOTE: \"One song. Then bed. I am serious about the bed.\""
        ] },
        { name: "Tobias", type: "nervous", bio: [
          "SERVICE: 18 months. Still carries their type-rating certificate in a plastic sleeve.",
          "KNOWN FOR: Asking whether the checklist is complete after the checklist says COMPLETE.",
          "ON FILE: Has requested a quieter seat on the crew bus. There is no quieter seat.",
          "QUOTE: \"Sorry. Was that 'set' or 'check'? Sorry.\""
        ] },
        { name: "Priya", type: "cool", bio: [
          "SERVICE: 4 years. Holds the base record for the shortest turnaround that nobody noticed.",
          "KNOWN FOR: Never raising their voice, because they have never needed to.",
          "ON FILE: Three captains asked to fly with them again. One asked to swap seats.",
          "QUOTE: \"Fine. We'll do it properly, then.\""
        ] },
        { name: "Dimitri", type: "nervous", bio: [
          "SERVICE: 2 years. Passed every sim check, then asked the examiner to check the result.",
          "KNOWN FOR: Writing the brief out longhand, in two colours, the night before.",
          "ON FILE: Reports for duty 75 minutes early. Has been asked to wait outside.",
          "QUOTE: \"I've read the notice for this airport four times. Should I read it again?\""
        ] },
        { name: "Kev", type: "cool", bio: [
          "SERVICE: 5 years. Nobody has seen their full name. The lanyard says KEV.",
          "KNOWN FOR: Sunglasses at 07:00 report, every report, in any weather.",
          "ON FILE: Unbothered by delays, diversions and crewing. Clerk finds this unsettling.",
          "QUOTE: \"Mate. It's a holding pattern. Enjoy the view.\""
        ] }
      ],
      purser: [
        { name: "Bernadette", type: "chicken keeper", bio: [
          "SERVICE: 22 years, all of them in the forward galley, which they consider theirs.",
          "KNOWN FOR: The rubber chicken. Its custody history is disputed and they will not comment.",
          "ON FILE: Engineering has three NO FAULT FOUND reports concerning poultry. All laminated.",
          "QUOTE: \"I have no idea how that got in your bag. Wear it with pride.\""
        ] },
        { name: "Luca", type: "unflappable", bio: [
          "SERVICE: 15 years. Has worked four diversions and a proposal in row 12.",
          "KNOWN FOR: Finding 180 hotel beds before the captain has found the phone number.",
          "ON FILE: Heart rate during the 03:10 fire alarm logged as resting. Was wearing a dressing gown.",
          "QUOTE: \"Leave it with me. Have a coffee. I've ordered you a coffee.\""
        ] }
      ],
      crewing: [
        { name: "Gerald", type: "biscuits", bio: [
          "SERVICE: 31 years in crewing. Remembers when the roster was a whiteboard and preferred it.",
          "KNOWN FOR: Guarding the good biscuits. Pilots get the plain ones, and only after a sigh.",
          "ON FILE: Accepts cake. Cake has not been shown to change the roster.",
          "QUOTE: \"I'm not saying no. I'm saying it'll be a Sunday.\""
        ] },
        { name: "Mireille", type: "spreadsheets", bio: [
          "SERVICE: 9 years. Rebuilt the leave system in a spreadsheet that only they can open.",
          "KNOWN FOR: Colour-coding every pilot. Nobody has been told what their colour means.",
          "ON FILE: Dislikes pilots who calculate their own bid odds. Has a tab for them.",
          "QUOTE: \"You're in cell F114. F114 is not having a good month.\""
        ] }
      ],
      examiner: [
        { name: "Dr Hollis", type: "interesting", bio: [
          "SERVICE: 12 years as an examiner. The doctorate is in human factors. You are a human factor.",
          "KNOWN FOR: The word \"interesting\", in at least five tones. One of them means you passed.",
          "ON FILE: Accepts biscuits during checks. Records them under 'malfunctions handled'.",
          "QUOTE: \"Interesting. Let's see that again, with the other engine.\""
        ] },
        { name: "Captain Ng", type: "silent", bio: [
          "SERVICE: 26 years, 14 of them in the jump seat with a clipboard and a sandwich.",
          "KNOWN FOR: Saying almost nothing in the sim and writing for a very long time afterwards.",
          "ON FILE: Has read every training file in full. Has declined every coffee.",
          "QUOTE: \"Again.\""
        ] }
      ]
    }
  },

  jokes: [
    { text: "TECH LOG: Coffee maker U/S. Smells of fish.", abs: 1 },
    { text: "CABIN DEFECT: Seat 31F reclines with intent.", abs: 1 },
    { text: "ASR: Hairspray sets off the lavatory smoke detector.", abs: 1 },
    { text: "GROUND HANDLING: Tug driver waved with the wrong hand.", abs: 1 },
    { text: "TECH LOG: Flight-deck door squeaks in B-flat.", abs: 2 },
    { text: "CABIN REPORT: Sick bag returned 'unused, for a refund'.", abs: 1 },
    { text: "CABIN DEFECT: Tray table 14C has a smiling face.", abs: 2 },
    { text: "CABIN REPORT: Lavatory 3L reported haunted by two cabin crew independently.", abs: 3 },
    { text: "CABIN DEFECT: Galley trolley brake sticks, then does not.", abs: 1 },
    { text: "CABIN REPORT: Passenger in 9A asks if the wing is meant to move. It is.", abs: 1 },
    { text: "VOYAGE REPORT: Crew bus arrived at the wrong hotel, with confidence.", abs: 1 },
    { text: "TECH LOG: Ground power unit hums the theme from a soap opera.", abs: 2 },
    { text: "CATERING: 40 vegetarian meals and one lobster.", abs: 2 },
    { text: "CABIN REPORT: Overhead locker 18C contains a cello and a quarrel.", abs: 2 },
    { text: "CABIN REPORT: Ice in the galley spells a name, thought to be Kevin.", abs: 3 },
    { text: "GROUND HANDLING: Hold supervisor reports one (1) unclaimed accordion.", abs: 2 },
    { text: "CABIN REPORT: Child in 6D has read the exit-row card and appointed themselves.", abs: 3 },
    { text: "CABIN REPORT: 24A requests the captain's autograph for a nephew who is 'basically a pilot'.", abs: 1 },
    { text: "TECH LOG: Captain's seat creeps forward during taxi. Engineering: COULD NOT REPRODUCE.", abs: 1 },
    { text: "TECH LOG: Left wiper parks at a jaunty angle. Deferred.", abs: 1 },
    { text: "TECH LOG: Flight-deck clock 4 minutes fast. Captain prefers it.", abs: 1 },
    { text: "TECH LOG: Right cupholder U/S. FO reports a significant workload increase.", abs: 1 },
    { text: "TECH LOG: Flight deck smells of someone else's lunch. No fault found.", abs: 1 },
    { text: "TECH LOG: Fuel gauge agrees with the fuel docket. Recorded for posterity.", abs: 1 },
    { text: "CABIN DEFECT: Reading light 22B stuck on. Passenger 22B stuck awake.", abs: 1 },
    { text: "CABIN DEFECT: Seat 12A has no window. 12A has a complaint and a ruler.", abs: 1 },
    { text: "CABIN DEFECT: Lavatory 2R flushes with the force of a decision.", abs: 2 },
    { text: "CABIN DEFECT: Seatback screen 33C plays only the safety video, forever.", abs: 2 },
    { text: "CABIN DEFECT: Galley oven 3 has two settings, warm and volcano.", abs: 2 },
    { text: "BIRD STRIKE: Species entered as 'large'.", abs: 1 },
    { text: "ASR: Wake turbulence behind an A380. Coffees airborne: 3. Recovered: 0.", abs: 2 },
    { text: "ASR: Go-around. The runway was occupied by a man with a clipboard.", abs: 2 },
    { text: "ASR: Deer on the runway. The deer did not call clear.", abs: 2 },
    { text: "ASR: Hot-air balloon sighted on the approach and reported to ATC. ATC asked which one.", abs: 3 },
    { text: "VOYAGE REPORT: Departure 4 minutes late. A passenger finished a phone call on the airstairs.", abs: 1 },
    { text: "VOYAGE REPORT: Delay code 93. The inbound aircraft was also late, in solidarity.", abs: 1 },
    { text: "VOYAGE REPORT: Boarding paused while a stag party located the groom.", abs: 1 },
    { text: "VOYAGE REPORT: Hotel fire alarm at 03:10, the second this month. Same toaster.", abs: 2 },
    { text: "VOYAGE REPORT: Captain's hat left in Bergen. Bergen confirms.", abs: 2 },
    { text: "VOYAGE REPORT: The captain's PA described the weather in Malaga as 'Malaga'.", abs: 1 },
    { text: "CABIN REPORT: 3C asked to see the pilot's licence, was shown it, and remained unconvinced.", abs: 1 },
    { text: "CABIN REPORT: 41 passengers stood up for the seatbelt sign. It was a reading light.", abs: 1 },
    { text: "CABIN REPORT: Duty-free trolley sold one (1) perfume, to the purser.", abs: 1 },
    { text: "CABIN REPORT: 17D applauded the safety demo and asked for an encore.", abs: 3 },
    { text: "CABIN REPORT: 30B asked if the window could be opened, just a crack.", abs: 1 },
    { text: "CABIN REPORT: Lavatory occupied 49 minutes by a man rehearsing a wedding speech.", abs: 2 },
    { text: "CATERING: Crew meals labelled PILOT A and PILOT B. Both were chicken.", abs: 1 },
    { text: "GROUND HANDLING: Steps positioned at the overwing exit. Passengers keen.", abs: 2 },
    { text: "GROUND HANDLING: Bags loaded in the right aircraft, in alphabetical order.", abs: 3 },
    { text: "FDM: Landing flagged as firm. Captain describes it as 'deliberately positive'.", abs: 1 }
  ],

  reports: {
    autoFileFormat: "#{n} {joke} FILED.",
    styles: [
      { id: "t", label: "File it thoroughly", risk: "none", prompt: "Three paragraphs, a timeline and an appendix nobody asked for." },
      { id: "b", label: "NIL FURTHER.", risk: "low", prompt: "One line. Safety will want a second one." },
      { id: "c", label: "File it creatively", risk: "high", prompt: "Witty and accurate, never invented. Safety reads it aloud." },
      { id: "s", label: "Skip the paperwork", risk: "high", prompt: "The form sits in a drawer, quietly aging." }
    ],
    fx: {
      t: { fatigue: 6, filePerRk: 3, ownFile: 2 },
      b: { elaborateP: 0.35 },
      c: { morale: 6, rollStat: "prof", okFx: { published: 1, file: 2 }, okLog: "REPORT PUBLISHED.", failFx: { file: -8 }, failLog: "A chat with the Chief Pilot." },
      s: { fatigue: -3, skelM: 3, skelE: 1 }
    }
  },

  absurdity: {
    levels: [
      { id: 1, name: "By the Book", tier: { 1: 1.5, 2: 1.0, 3: 0.1 } },
      { id: 2, name: "Line Ops", tier: { 1: 1.0, 2: 1.0, 3: 0.6 } },
      { id: 3, name: "Unhinged Ops", tier: { 1: 0.6, 2: 1.0, 3: 2.0 } }
    ],
    default: 2
  },

  pacing: { fairnessMax: 3, goodMonth: 0, badMonth: -16, crashAt: 60, crashDouble: 25, easeRosters: 6, easeHomeDecay: 0.85, stageEntryRosters: 2, stageEntryHomeDecay: 1, reserveFreeSlots: 1, crashHomeShare: 0.5, shopStock: 5, lastChanceHome: 10, prepCap: 4, prepCheck: 6, offers: 3, offerBoost: 4, oldAge: 45, longHaulNightHealth: 2, healthFatigueFrom: 45, idleCash: 40000, sinkBoost: 3 },

  picks: [
    { id: "sleep", label: "Sleep it off", perSlotText: "Fatigue -10, Health +1", perSlot: { fatigue: -10, health: 1 }, need: { fatigue: [55, 100] }, must: { fatigue: [66, 100] } },
    { id: "home", label: "Be at home", perSlotText: "Home +6, Morale +1", perSlot: { home: 6, morale: 1 }, singleLabel: "See your friends", need: { home: [0, 49] }, must: { home: [0, 29] } },
    { id: "study", label: "Open the manuals", perSlotText: "Skill +3 (hidden: it helps sim checks, boards and tricky calls), Prep +1", perSlot: { prof: 3, prep: 1 }, need: { checkIn: [0, 2], prep: [0, 1] } },
    { id: "hustle", label: "Teach ground school", perSlotText: "Cash +350, Fatigue +5, Home -2", perSlot: { cash: 350, fatigue: 5, home: -2 } },
    { id: "gym", label: "Gym, briefly", perSlotText: "Health +3, Morale +2, Fatigue +2", perSlot: { health: 3, morale: 2, fatigue: 2 }, need: { health: [0, 55] } },
    { id: "family_holiday", label: "Holiday, no uniform", perSlotText: "Home +12, Morale +3, Cash -1,200", perSlot: { home: 12, morale: 3, cash: -1200 }, when: { cash: [4000, 1e9] }, need: { cash: [40000, 1e9] } },
    { id: "hobby", label: "Your neglected hobby", perSlotText: "Morale +5, Fatigue -3, Cash -60", perSlot: { morale: 5, fatigue: -3, cash: -60 }, need: { morale: [0, 45] } },
    { id: "visit_parents", label: "Visit your parents", perSlotText: "Home +3, Morale +3, Health +1, Cash -100", perSlot: { home: 3, morale: 3, health: 1, cash: -100 } },
    { id: "crash_pad", label: "Crash pad lottery", perSlotText: "Fatigue -14, Home -3, Cash -80", perSlot: { fatigue: -14, home: -3, cash: -80 } }
  ],

  skipSettings: [
    { id: "grind", label: "Grind", desc: "Every overtime trip and every Christmas. You see the money mainly on payslips.", perYearText: "+30k cash, +800 h, fatigue to 50, health -4, home -8, morale -3", cash: 30000, hours: 800, fatigueTo: 50, health: -4, home: -8, morale: -3,
      flash: { home: -5, health: -2, perYearText: "+30k cash, +800 h, fatigue to 50, health -2, home -5, morale -3" } },
    { id: "bal", label: "Balanced", desc: "Some good trips, some bad, and most of the birthdays.", perYearText: "+21k cash, +650 h, fatigue to 35, health -1, home -2", cash: 21000, hours: 650, fatigueTo: 35, health: -1, home: -2, morale: 0 },
    { id: "home", label: "Home", desc: "Fewer hours, more dinners. The payslip is thinner, and so is the logbook.", perYearText: "+12k cash, +350 h, fatigue to 20, health +2, home +6, morale +2", cash: 12000, hours: 350, fatigueTo: 20, health: 2, home: 6, morale: 2 }
  ],

  score: {
    formula: "career + floor(hours/50) + clamp(floor(netWorth/1000), -100, 450) + home + health + morale + 25*published - 10*skel + (ambitionMet ? 500 : 0) - (fail ? 150 : 0)",
    ambitionBonus: 500, failPenalty: 150, quitPenalty: 300, publishedEach: 25, skelEach: -10, hoursPerPoint: 50, netWorthClamp: [-100, 450],
    ranks: [
      { below: 300, name: "Cadet", line: "The system still has you down as a trainee. It has not checked." },
      { below: 600, name: "Line Pilot", line: "Punctual, safe, and forgotten by every passenger before baggage reclaim. That is the job." },
      { below: 900, name: "Senior First Officer", line: "Everyone asks your advice. The left seat stays someone else's problem." },
      { below: 1200, name: "Base Captain", line: "You have a parking space with your name on it. It is next to the bins." },
      { below: null, name: "Absolute Unit of the Skies", line: "The junior FOs fight to fly with you. Crewing no longer rings after 23:00." }
    ],
    stamps: [
      { flag: "gull", text: "GULL WHISPERER" },
      { flag: "ash", text: "STRANDED IN LISBON" },
      { flag: "philosopher", text: "FIRST AID, 2004" },
      { flag: "chicken", text: "CHICKEN CUSTODIAN" },
      { flag: "famous", text: "TRENDED, BRIEFLY" }
    ],
    logbookMax: 5
  },

  events: [
    { id: "platinum_elsewhere", title: "PLATINUM ELSEWHERE", tier: 1, tags: ["any"], cast: { slot: "purser" },
      text: "14C is 'Platinum with a different airline' and wants 1A. {purser} looks at you.",
      choices: [
        { label: "Back {purser}", fx: { att: 1 }, roll: { p: 0.75 }, fail: { fx: { file: -10 } }, outOk: "14C returns to 14C. {purser} remembers this at Christmas.", outFail: "14C writes to head office from 14C. Head office writes to you." },
        { label: "Send back the flight-deck chocolates", fx: { goodwill: -2, morale: 5 }, out: "14C eats the chocolates in 14C. The cabin crew have noted who rewards what." },
        { label: "Explain in person", fx: { fatigue: 5 }, roll: { p: 0.7 }, ok: { fx: { morale: 10 } }, fail: { fx: { follow: { id: "viral", in: 0 } } }, outOk: "You explain that this is a different airline. 14C, astonished, sits down.", outFail: "14C films your explanation in portrait. It has been edited for time." }
      ] },
    { id: "do_you_know_who", title: "DO YOU KNOW WHO I AM", tier: 1, tags: ["biz"],
      text: "A man holding the door asks if you know who he is. You do not, and the door is still open.",
      choices: [
        { label: "Wait for him", fx: { file: -5 }, roll: { p: 0.4 }, ok: { fx: { file: 15 }, log: "The CEO's brother-in-law." }, outOk: "He shakes your hand on the way past.", outFail: "He is a man who holds doors. The departure is now four minutes late." },
        { label: "Close the door", fx: { file: 3, follow: { id: "vip_letter", in: 2 } }, out: "The door closes on time. Through the window, he writes down the registration." }
      ] },
    { id: "vip_letter", title: "FOUR PAGES, BOLD", tier: 2, tags: ["follow"],
      text: "His four-page letter names you twice in bold.",
      choices: [
        { label: "Rebut in writing", fx: { fatigue: 10 }, roll: { stat: "file" }, ok: { fx: { file: 5 } }, fail: { fx: { file: -10 } }, outOk: "Your reply is one page. The fleet manager pins it up in the crew room.", outFail: "Your reply is five pages. It is now about you." },
        { label: "Apologise", fx: { morale: -10 }, out: "You apologise for an on-time departure. Customer relations files it behind his letter, which is longer." },
        { label: "Frame it", fx: { morale: 10, file: -5 }, out: "It hangs in the crew room above the kettle. Management would prefer it didn't." }
      ] },
    { id: "unruly_divert", title: "STAG PARTY OVER LYON", tier: 2, tags: ["party"], when: { seat: "CPT" },
      text: "A stag party ignores crew instructions over Lyon. Mostly it is the groom's fault.",
      choices: [
        { label: "Divert", fx: { fatigue: 15, home: -5, file: 5 }, rk: 2, kind: "m", out: "The police meet you in Lyon. The groom leaves with them, still in the veil." },
        { label: "Continue, restraint kit ready", roll: { stat: "prof" }, ok: { fx: { morale: 10 }, rk: 2, kind: "m" }, fail: { fx: { file: -10 }, rk: 3, kind: "m" }, outOk: "The best man sits on the groom. You land on time with eleven witness statements.", outFail: "The kit comes out over Dijon. Safety asks why Lyon was not an option, which it was." }
      ] },
    { id: "unruly_fo", title: "STAG PARTY, CAPTAIN'S CALL", tier: 2, tags: ["party"], when: { seat: "FO" }, cast: { slot: "captain" },
      text: "The same stag party. {captain} ({type}) asks what you think.",
      choices: [
        { label: "Recommend diverting", fx: { fatigue: 15, att: 1 }, rk: 2, kind: "m", out: "{captain} agrees and diverts. The groom shakes your hand on the way to the police car." },
        { label: "\"Your call\"", fx: { morale: -10, att: -1 }, rk: 2, kind: "m", out: "{captain} diverts anyway. In the debrief they say, \"Next time, have a view.\"" }
      ] },
    { id: "doctor_onboard", title: "IS THERE A DOCTOR", tier: 1, tags: ["any"],
      text: "\"Is there a doctor on board?\" Three answer: a vet, a dentist, and 23C, who did first aid in 2004 and has brought the certificate.",
      choices: [
        { label: "Divert", fx: { fatigue: 12, home: -5, file: 5 }, rk: 1, kind: "m", out: "Paramedics board in Nantes and thank the vet, who was right." },
        { label: "Ground medical on the phone, the vet assisting", roll: { p: 0.85 }, ok: { fx: { morale: 10 } }, fail: { fx: { fatigue: 20 }, rk: 1, kind: "m" }, outOk: "Ground medical agrees with the vet. The vet asks for that in writing.", outFail: "Over Biscay the patient gets worse. You divert after all, an hour further from anywhere." },
        { label: "Let 23C take charge", req: { absMin: 3 }, fx: { morale: 10, flag: ["philosopher"] }, rk: 1, kind: "e", out: "23C reads the certificate aloud. The patient recovers, mainly to make it stop." }
      ] },
    { id: "influencer", title: "A DAY IN THE LIFE", tier: 2, tags: ["biz", "layover"],
      text: "An influencer with 2M followers wants 'a day in the life'. The life is mostly a hotel corridor.",
      choices: [
        { label: "Allow after landing", fx: { morale: 5 }, roll: { stat: "file" }, ok: { fx: { file: 10 } }, fail: { fx: { file: -10, follow: { id: "viral", in: 0 } } }, outOk: "The video is eleven minutes of you ironing a shirt. Comms calls it authentic.", outFail: "The video shows the crew-room door code. Security has watched it several times." },
        { label: "Decline", fx: { morale: -3, follow: { id: "influencer_review", in: 1 } }, out: "They thank you and film your PA instead." }
      ] },
    { id: "influencer_review", title: "GIVING MORGUE", tier: 2, tags: ["follow"],
      text: "A 40-second video says your PA was 'giving morgue'.",
      choices: [
        { label: "Post a reply", fx: { morale: 10, file: -5, follow: { id: "viral", in: 0 } }, out: "You reply with a PA recorded in your car. It gets more views than the original." },
        { label: "Ignore it", fx: { morale: -10 }, out: "You do not watch it. You watch it eleven times." },
        { label: "Ask comms", fx: { goodwill: -2, file: 5 }, out: "Comms issues a statement in support of your PA. It reads exactly like your PA." }
      ] },
    { id: "viral", title: "TRENDING", tier: 2, tags: ["follow"],
      text: "You are trending. The thumbnail decides whether you are a hero or a villain.",
      choices: [
        { label: "Lean in", fx: { morale: 15, file: -10, flag: ["famous"] }, out: "You gain 40,000 followers and a meeting with the Chief Pilot, who is not one of them." },
        { label: "Let comms handle it", fx: { file: 10, morale: -5 }, out: "Comms replaces your face with the logo. The logo is a hero." },
        { label: "Delete your apps", fx: { morale: -10, home: 10 }, out: "You hear about it from your mother. She has printed it." }
      ] },
    { id: "clap_landing", title: "APPLAUSE, REGRETTABLE", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain" },
      text: "Passengers clap your landing. The FDM team will email you about it, and {captain} is not clapping.",
      choices: [
        { label: "PA: \"That was the captain\"", fx: { morale: 10, att: -1 }, out: "The passengers thank {captain} at the door, one by one. {captain} smiles at every one of them and none at you." },
        { label: "Bow at the door", fx: { morale: 10, fatigue: 3 }, out: "Row 12 asks for a selfie. Row 13 asks if the bump was normal." },
        { label: "Debrief it honestly", fx: { prof: 10 }, out: "You both agree it was firm. The FDM email agrees more firmly." }
      ] },
    { id: "peacock", title: "EMOTIONAL SUPPORT PEACOCK", tier: 3, tags: ["any"],
      text: "A passenger insists his peacock is an emotional support animal. The peacock has a boarding pass and Gold status. You do not.",
      choices: [
        { label: "Accept with paperwork", fx: { morale: 10 }, rk: 1, kind: "e", out: "The form has no box for peacock, so you tick OTHER. It boards first, as Gold." },
        { label: "Refuse", fx: { file: 3, morale: -10 }, out: "The peacock is rebooked on a partner airline. It is upgraded." },
        { label: "Let the purser decide", fx: { goodwill: -2, flag: ["peacock"] }, out: "The peacock watches the whole safety demo, which is more than row 9 does." }
      ] },
    { id: "pet_in_hold", title: "DOG IN THE HOLD", tier: 2, tags: ["sh"], when: { months: [5, 6, 7] },
      text: "There is a dog in the hold, it is 31 degrees, and the ATC slot is in 40 minutes.",
      choices: [
        { label: "Ground air, lose the slot", fx: { file: -5, morale: 10 }, out: "The dog arrives cool and an hour late. Ops sends you the cost of the slot, itemised." },
        { label: "Ask Ops for a new slot", roll: { stat: "goodwill" }, ok: { fx: { morale: 10 } }, fail: { fx: { goodwill: -2 } }, outOk: "Ops finds a slot. The owner sends the crew a card, signed with a paw.", outFail: "Ops has no slot and asks you to stop calling. You are now on first-name terms with the dog." },
        { label: "Depart now", fx: { morale: -15 }, out: "The dog is fine. You check the hold temperature eleven times anyway." }
      ] },
    { id: "captain_monologuer", title: "TEN HOURS OF ONE BOAT", tier: 1, tags: ["lh"], when: { seat: "FO" }, cast: { slot: "captain", type: "monologuer" },
      text: "Ten hours with {captain}, a monologuer. The captain's tone sets the flight, and the tone is the tale of a boat.",
      choices: [
        { label: "Become the audience", fx: { fatigue: 10, att: 2 }, out: "You learn the boat's name, its engine and its insurance history. {captain} buys dinner, in gratitude." },
        { label: "Set polite boundaries", fx: { prof: 10, att: -1 }, out: "You suggest a quiet hour for the ocean crossing. {captain} spends it humming." },
        { label: "Put your headset on", fx: { fatigue: -10, att: -2 }, out: "{captain} carries on to the side window. The window now knows about the boat." }
      ] },
    { id: "captain_silent", title: "FOUR WORDS SINCE FRANKFURT", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain", type: "silent" },
      text: "{captain} has said four words since Frankfurt, and two of them were \"gear up\".",
      choices: [
        { label: "Enjoy the silence", fx: { fatigue: -10, att: 1 }, out: "At the gate {captain} says \"good flight\". It is the warmest thing you hear all month." },
        { label: "Make conversation", fx: { morale: -10, att: -1 }, out: "You ask about their weekend. {captain} answers it fully, in one word." },
        { label: "Study the QRH", fx: { prof: 10, morale: 3 }, out: "{captain} watches you read it, and at last speaks: \"Page four.\"" }
      ] },
    { id: "captain_legend", title: "A LEGEND IN THE LEFT SEAT", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain", type: "legend" },
      text: "{captain} is a legend. The purser brings their coffee without asking how they take it.",
      choices: [
        { label: "Ask for advice", fx: { prof: 10, att: 1, morale: 5 }, out: "\"Fly the aircraft, then the passengers, then the company.\" You write it on the back of the loadsheet." },
        { label: "Ask about the command course", fx: { prep: 1, att: 1, morale: 3 }, out: "{captain} draws the sim profile on a napkin. It is the most useful napkin of your career." },
        { label: "Talk about yourself", fx: { morale: 5, att: -2 }, out: "{captain} listens politely for forty minutes. You learn nothing about them at all." }
      ] },
    { id: "captain_checker", title: "READ-BACK OF A READ-BACK", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain", type: "checker" },
      text: "{captain} corrects your read-back of a read-back.",
      choices: [
        { label: "SOP by the book", fx: { fatigue: 10, file: 5, att: 1 }, out: "Six sectors of perfect read-backs. At the hotel {captain} says \"better\", unprompted." },
        { label: "Push back on the nitpick", roll: { stat: "prof" }, ok: { fx: { morale: 10, att: 1 } }, fail: { fx: { file: -5, att: -2 } }, outOk: "{captain} looks it up and finds you right. They thank you, formally.", outFail: "You cite the manual and get the paragraph wrong. {captain} reads you the right one, aloud." },
        { label: "Grey-rock them", fx: { morale: -10 }, out: "You say \"checks\" for four days. At dinner, someone asks why you keep saying it." }
      ] },
    { id: "you_set_tone", title: "YOU SET THE TONE", tier: 1, tags: ["any"], when: { seat: "CPT" }, cast: { slot: "fo" },
      text: "{fo} ({type}) is fresh from {low} and terrified of you. You are now the captain whose tone sets the flight.",
      choices: [
        { label: "Relaxed", fx: { morale: 10, att: 1 }, out: "{fo} relaxes by the second sector. By the fourth they are telling you which captains to avoid." },
        { label: "Strict SOP", fx: { file: 5, att: -1 }, out: "Everything is flawless and nobody speaks. You have become a captain FOs tell stories about." },
        { label: "Walk them through the Innsbruck brief", fx: { prof: 5, att: 2, morale: 5 }, out: "{fo} takes notes in two colours. You remember someone doing this for you." }
      ] },
    { id: "cool_fo_karaoke", title: "SUSPICIOUSLY COOL FO", tier: 2, tags: ["layover"], cast: { slot: "fo", type: "cool" },
      text: "{fo} is cool. Suspiciously cool. They know a karaoke bar.",
      choices: [
        { label: "Go", fx: { morale: 12, fatigue: 10 }, roll: { p: 0.8 }, fail: { fx: { follow: { id: "viral", in: 0 } } }, outOk: "{fo} sings 'Africa' perfectly and you sing it badly. Nobody films it.", outFail: "Somebody films your 'Africa', and you are still wearing the lanyard." },
        { label: "Sleep", fx: { fatigue: -10, att: -1 }, out: "You sleep nine hours. The crew group chat has 140 messages and a video you are not in." },
        { label: "Go \"for one\"", fx: { fatigue: 15, morale: 8, att: 1 }, out: "One song becomes nine. You are back by midnight with no voice and a duet partner." }
      ] },
    { id: "checklist_skip", title: "SKIP A CHECKLIST ITEM", tier: 2, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain" },
      text: "{captain} wants to skip a checklist item \"to save the slot\".",
      choices: [
        { label: "Challenge them", fx: { file: 5, att: -2 }, out: "You read the item anyway. {captain} answers through their teeth, and you still make the slot." },
        { label: "Drop a hint", roll: { stat: "prof" }, ok: { fx: { att: 1 } }, fail: { fx: { morale: -10 } }, outOk: "\"Shall I just read it?\" {captain} says yes, as if it were their idea.", outFail: "The hint is too subtle. The item stays skipped, and you think about it all night." },
        { label: "Comply", fx: { skel: 3 }, out: "Nothing happens. That is the trouble with nothing happening." }
      ] },
    { id: "microsleep", title: "YOU JOLT AWAKE", tier: 1, tags: ["any"], when: { fatigue: [65, 100] },
      text: "You jolt awake, and the other pilot is reading the paper. Neither of you mentions the last four minutes.",
      choices: [
        { label: "Tell them, file fatigue report", fx: { fatigue: -10 }, rk: 2, kind: "m", own: true, out: "The other pilot admits to two minutes of their own. The report has two authors." },
        { label: "Brief controlled rest next time", fx: { fatigue: -10, flag: ["controlled_rest"] }, out: "Next sector you take forty minutes, briefed and timed. You wake at the agreed minute to a coffee." },
        { label: "Coffee, say nothing", fx: { fatigue: 5, skel: 3 }, out: "The coffee lasts twenty minutes. The four minutes last longer." }
      ] },
    { id: "swap_xmas", title: "COVER MY CHRISTMAS", tier: 1, tags: ["any"], when: { months: [10, 11] }, cast: { slot: "captain" },
      text: "{captain} begs you to take their Christmas trip.",
      choices: [
        { label: "Take it", fx: { goodwill: 2, att: 2, home: -12 }, out: "Christmas dinner comes in a foil tray. {captain} sends a photo of theirs." },
        { label: "Refuse", fx: { goodwill: -1, att: -1 }, out: "{captain} asks four other people, loudly, in the crew room." },
        { label: "Ask them to cover yours", req: { att: [2, 2] }, fx: { flag: ["xmas_swap"], att: -1 }, out: "{captain} covers your Boxing Day. You both think you won." }
      ] },
    { id: "strike_ballot", title: "STRIKE BALLOT", tier: 2, tags: ["any"], when: { airline: "M" },
      text: "The union ballots for strike action over pensions.",
      choices: [
        { label: "Vote yes", fx: { goodwill: 2, follow: { id: "strike_day", in: 1 } }, out: "The vote is 94% yes. The company finds the result disappointing, in a memo that opens \"Chers collègues\"." },
        { label: "Vote no", fx: { goodwill: -2 }, out: "The ballot is secret. Your face is not." },
        { label: "Abstain", fx: { morale: -10 }, out: "Both sides take it personally." }
      ] },
    { id: "strike_day", title: "STRIKE DAY", tier: 2, tags: ["follow"],
      text: "Strike day. The strike fund covers part of the lost pay.",
      choices: [
        { label: "Picket, with a flask", fx: { cash: -800, goodwill: 2 }, roll: { p: 0.5 }, ok: { fx: { mod: { key: "payMult", v: 0.05, turns: 99 } } }, fail: { fx: { morale: -10 } }, outOk: "The company settles on day two. The union newsletter mentions your flask.", outFail: "It rains on the picket. Management watches from the dry side of the glass." },
        { label: "Stay home", fx: { cash: -800, home: 10 }, out: "You spend the strike at home. Your family asks whether you could strike more often." }
      ] },
    { id: "crew_meals", title: "BOTH HAVE THE FISH", tier: 2, tags: ["any"], cast: { slot: "captain" },
      text: "You must eat different meals. There is one fish. {captain} is senior and is already reaching.",
      choices: [
        { label: "Take the pasta", fx: { morale: -5, att: 1 }, out: "The pasta is a beige rectangle. It is the safer rectangle." },
        { label: "You both have the fish", roll: { p: 0.85 }, ok: { fx: { morale: 10 } }, fail: { fx: { fatigue: 15, file: -10 }, rk: 2, kind: "m", own: true }, outOk: "The fish is fine. You both agree never to mention it.", outFail: "The fish is not fine. The report is titled 'Fish' and has an appendix." }
      ] },
    { id: "galley_prank", title: "RUBBER CHICKEN", tier: 2, tags: ["any"], once: true, cast: { slot: "purser" },
      text: "There is a rubber chicken in your flight bag. {purser} is looking elsewhere, loudly.",
      choices: [
        { label: "Retaliate", fx: { morale: 10, att: 1 }, out: "The chicken turns up in {purser}'s crew bag, wearing a hi-vis vest." },
        { label: "Report it", fx: { file: 3, att: -2 }, out: "Engineering replies: NO FAULT FOUND. {purser} has the reply laminated." },
        { label: "Adopt it", fx: { morale: 5, flag: ["chicken"] }, out: "It flies every sector now, in the side pocket. The cabin crew include it in the brief." }
      ] },
    { id: "jumpseat_request", title: "JUMP SEAT REQUEST", tier: 1, tags: ["any"], weight: 1.5, cooldown: 14, when: { seat: "CPT" },
      text: "A commuter from another airline asks for your jump seat.",
      variants: [{ text: "A pilot from a rival airline asks for your jump seat. Her uniform is nicer than yours." },
{ text: "An off-duty FO from {low} asks for your jump seat. They call you \"Captain\" four times before the door closes." }],
      choices: [
        { label: "Accept", fx: { goodwill: 2, flag: ["jumpseat_friend"] }, out: "She sleeps the whole way and leaves a thank-you note on a sick bag, unused." },
        { label: "Decline", fx: { goodwill: -2 }, out: "She takes the bus. Her whole airline will know by Thursday." }
      ] },
    { id: "roster_change_2300", title: "YOUR ROSTER HAS CHANGED", tier: 1, tags: ["any"],
      text: "\"YOUR ROSTER HAS CHANGED\" arrives at 23:04 on a day off.",
      choices: [
        { label: "Read it", fx: { fatigue: 3, goodwill: 2 }, out: "Your Thursday off is now a Zurich. Crewing logs your acknowledgement at 23:05, with thanks." },
        { label: "Leave it until 09:00", fx: { morale: 10 }, roll: { p: 0.7 }, fail: { fx: { fatigue: 12 } }, outOk: "By 09:00 it has changed back. You have saved yourself an evening of feelings.", outFail: "At 09:00 you learn you report at 10:10. You make it, unshaved." }
      ] },
    { id: "annual_leave_bid", title: "SUMMER LEAVE BID", tier: 1, tags: ["any"], when: { months: [0] },
      text: "The summer leave bid goes by seniority. You got two weeks in November.",
      choices: [
        { label: "Swap with a parent", fx: { goodwill: 2, home: -10 }, out: "A colleague's kids get their half-term. Home gets an explanation of seniority." },
        { label: "Take November", fx: { morale: 10, home: -5 }, out: "Lanzarote is lovely in November. Nobody you know can come." }
      ] },
    { id: "bird_strike", title: "PIGEON, SMUG", tier: 1, tags: ["sh"], once: true,
      text: "A pigeon, looking smug, meets the radome.",
      choices: [
        { label: "Return to stand", fx: { fatigue: 10 }, rk: 1, kind: "m", out: "Engineering finds a dent, a feather and no pigeon. On the bird strike form you enter the species as SMUG." },
        { label: "Continue after checks", req: { seat: "CPT" }, rk: 1, kind: "m", roll: { stat: "prof" }, ok: { fx: { morale: 10 } }, fail: { fx: { file: -10, fatigue: 10 } }, outOk: "Everything checks normal. You arrive on time with a feather in the wiper.", outFail: "At destination engineering finds the dent you missed. They photograph it beside your name." }
      ] },
    { id: "eng_fire_warning", title: "ENG 2 FIRE", tier: 2, tags: ["any"],
      text: "ENG 2 FIRE on climb-out. It is probably a sensor, and you do not find out by guessing.",
      choices: [
        { label: "Full drill and return", fx: { fatigue: 15, prof: 5, file: 5 }, rk: 2, kind: "m", out: "It was a sensor. You found out properly, and the fire service enjoyed the outing." },
        { label: "Nearest suitable: Bordeaux", fx: { fatigue: 12 }, rk: 2, kind: "m", roll: { p: 0.5 }, ok: { fx: { morale: 10 } }, fail: { fx: { fatigue: 5 } }, outOk: "It was a sensor. The crew hotel in Bordeaux has a wine list and a river.", outFail: "It was a sensor. The crew hotel in Bordeaux overlooks the ring road." }
      ] },
    { id: "min_fuel", title: "THE FUEL LEAGUE TABLE", tier: 1, tags: ["any"],
      text: "The fuel office emails your extra-fuel league table. You are an outlier.",
      choices: [
        { label: "Keep carrying extra", fx: { file: -5, flag: ["fuel_outlier"] }, out: "The fuel office adds you to a newsletter. You are the newsletter." },
        { label: "Take the minimum", fx: { file: 5 }, roll: { p: 0.6 }, fail: { fx: { follow: { id: "holding_pattern", in: 0 } } }, outOk: "You land with exactly the planned fuel. The fuel office sends a smiley, inside a spreadsheet.", outFail: "The hub has a thunderstorm. The thunderstorm has not read the league table." }
      ] },
    { id: "holding_pattern", title: "HOLDING AT THE HUB", tier: 2, tags: ["follow"],
      text: "You are holding at the hub with fuel at the planned minimum.",
      choices: [
        { label: "Declare MINIMUM FUEL, divert", fx: { fatigue: 12, home: -5 }, rk: 1, kind: "m", out: "You land in Bremen with your reserve intact and 180 people who wanted Frankfurt." },
        { label: "One more lap", roll: { p: 0.6 }, ok: { fx: { fatigue: 10, home: -5 }, rk: 1, kind: "m", log: "Minimum fuel call logged." }, fail: { fx: { file: -15, morale: -10 }, rk: 3, kind: "m", own: true, log: "MAYDAY FUEL." }, outOk: "The approach comes on the last lap. Nobody on the flight deck speaks until the gate.", outFail: "One lap becomes two. You declare an emergency with fuel you can count in minutes." }
      ] },
    { id: "discretion", title: "COMMANDER'S DISCRETION", tier: 1, tags: ["any"], when: { seat: "CPT" }, cast: { slot: "crewing" },
      text: "{crewing} asks for commander's discretion: two more hours.",
      choices: [
        { label: "Extend after consulting crew", fx: { fatigue: 15, att: 1 }, rk: 1, kind: "m", out: "The crew agree, some of them out loud. You file the discretion report from a hotel bed at 02:40." },
        { label: "Refuse", fx: { fatigue: -10, att: -1 }, out: "{crewing} finds a standby crew, and a tone of voice." }
      ] },
    { id: "discretion_fo", title: "TWO MORE HOURS", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain" },
      text: "{captain} asks how you feel about two more hours.",
      choices: [
        { label: "\"Fine\"", fx: { fatigue: 15 }, rk: 1, kind: "m", out: "It is not fine by hour twelve. It is in writing by hour fourteen." },
        { label: "\"I'm fatigued\"", fx: { fatigue: -10, att: 1 }, out: "{captain} refuses for you both, with visible relief. They were waiting for someone to say it." }
      ] },
    { id: "atc_strike", title: "FRENCH ATC STRIKE", tier: 1, tags: ["sh"], when: { months: [2, 3, 4, 5, 6] },
      text: "French ATC is on strike. You are overflying France, or rather you are not.",
      choices: [
        { label: "Comedy PA", fx: { morale: 10, fatigue: 5 }, out: "Row 3 laughs. Row 30 claims compensation and quotes the PA." },
        { label: "Reroute via the Alps", fx: { fatigue: 12 }, out: "The Alps are beautiful and an hour out of the way. Everyone else in Europe has had the same idea." },
        { label: "Cancel", fx: { home: 10, file: -3 }, out: "You are home by lunch. The passengers are rebooked for Thursday, via Madrid." }
      ] },
    { id: "deicing_queue", title: "14TH IN THE DE-ICE QUEUE", tier: 1, tags: ["winter"],
      text: "You are 14th in the de-icing queue with 1 h 50 of duty left.",
      choices: [
        { label: "Wait", roll: { p: 0.5 }, ok: { fx: { morale: 5 } }, fail: { fx: { fatigue: 12 }, rk: 1, kind: "m" }, outOk: "You are de-iced with eight minutes of duty to spare. The cabin applauds the fluid.", outFail: "You time out at number three. The passengers watch a crew bus arrive for you, and not for them." },
        { label: "Cancel and nightstop", fx: { home: -10, morale: 5 }, out: "The airport hotel has one room left, next to the snowplough depot." }
      ] },
    { id: "crosswind", title: "GUSTING 33", tier: 2, tags: ["any"],
      text: "The wind gusts to 33 kt against a company limit of 35, and planespotters are streaming.",
      choices: [
        { label: "Go around and divert", fx: { fatigue: 10, prof: 5, file: 10 }, rk: 1, kind: "m", out: "The stream's chat calls you a coward. Training sends a two-word email: \"Nice decision.\"" },
        { label: "Land it", roll: { stat: "prof" }, ok: { fx: { morale: 10 } }, fail: { fx: { file: -10, fatigue: 10 }, rk: 2, kind: "m" }, outOk: "It is the smoothest landing of your week. The stream gives it a seven.", outFail: "The landing is firm and on YouTube before you reach the gate. The FDM team watches it with the sound on." }
      ] },
    { id: "laser", title: "GREEN LASER", tier: 1, tags: ["sh"], once: true,
      text: "A green laser hits the cockpit on short final.",
      choices: [
        { label: "Full report and police statement", fx: { fatigue: 12, file: 5 }, rk: 1, kind: "m", out: "The police find him from your timestamp. He says he was looking for his cat." },
        { label: "Shrug it off", fx: { skel: 3, morale: 3 }, out: "Your eyes stop watering by the gate. The next crew get the same laser and no warning." }
      ] },
    { id: "mel_christmas_tree", title: "MEL CHRISTMAS TREE", tier: 1, tags: ["any"],
      text: "The aircraft arrives with 11 deferred defects, and the MEL says it can go. The 12th is the APU, at a hot outstation.",
      variants: [{ text: "The tech log is thicker than the menu. Eleven items are deferred, all legal, and the twelfth is the APU at 36 degrees." },
        { text: "Eleven deferred defects, all legal. The twelfth is the APU, at an outstation whose ground power unit is also deferred." }],
      choices: [
        { label: "Accept it", fx: { morale: -10 }, out: "You take it. 180 passengers board a cabin at 38 degrees, and you hear from every one of them." },
        { label: "Refuse the 12th defect", fx: { file: 5, fatigue: 10 }, rk: 1, kind: "m", out: "Engineering fixes the APU in four hours with a part from another aircraft. That aircraft now has twelve defects." }
      ] },
    { id: "diversion_no_handling", title: "NO HANDLING AGENT", tier: 2, tags: ["any"], when: { seat: "CPT" }, cast: { slot: "purser" },
      text: "You have diverted to a field where the airline has no handling, and 180 people need hotels.",
      choices: [
        { label: "Cover the hotel deposit yourself", fx: { cash: -9000, mod: { key: "cashPerRoster", v: 3000, turns: 3 } }, out: "The hotel wants a deposit tonight for 180 rooms, and yours is the only card at the desk. Ops repays it over three months, without interest." },
        { label: "{purser} sorts it out", fx: { att: 1, goodwill: 2, fatigue: 10 }, out: "By 01:00 {purser} has found 180 beds, two coaches and a vegetarian option. You carry bags." }
      ] },
    { id: "airac_midnight", title: "AIRAC AT MIDNIGHT", tier: 2, tags: ["lh"],
      text: "The navigation database expires at 00:00 UTC, mid-flight.",
      choices: [
        { label: "Cross-check with the other pilot", fx: { prof: 10, fatigue: 3 }, out: "You find a holding fix that moved overnight. Nobody else will ever know you were right." },
        { label: "Trust the engineer", roll: { p: 0.8 }, fail: { fx: { file: -5, morale: -10 }, rk: 1, kind: "m", log: "A navaid moved 400 m." }, outOk: "The changeover is seamless. Nobody notices, which is the point of an engineer.", outFail: "On the approach the new database disagrees with the chart." }
      ] },
    { id: "left_licence_home", title: "LICENCE IN YESTERDAY'S SHIRT", tier: 1, tags: ["any"], once: true, cast: { slot: "crewing" },
      text: "Your licence is in yesterday's shirt.",
      choices: [
        { label: "Taxi home", fx: { cash: -90, fatigue: 10 }, out: "The shirt is in the wash. Fortunately the licence is laminated." },
        { label: "Ask {crewing} for Reserve", fx: { goodwill: -2, att: -1 }, out: "{crewing} swaps you out, sighing audibly. Your licence spends the day at home, rested." },
        { label: "Fly without it", req: { never: true }, fx: { flag: ["no_such_option"] }, out: "This was never an option." }
      ] },
    { id: "ash_cloud", title: "ASH CLOUD", tier: 2, tags: ["any"], once: true, weight: 0.3,
      text: "An Icelandic volcano closes European airspace for six days. You are in Lisbon with one shirt.",
      choices: [
        { label: "Enjoy it", fx: { morale: 12, home: -8 }, out: "Six days of custard tarts on the company. Home gets a postcard, then you." },
        { label: "Take the heroic train home", fx: { cash: -600, home: 10 }, out: "Lisbon, Madrid, Paris, home: 41 hours. Half of Europe is on the same train." },
        { label: "Volunteer for repositioning", fx: { cash: 900, file: 5, fatigue: 10 }, out: "On day six you fly the first empty aircraft out. It is the quietest flight of your career." }
      ] },
    { id: "seagull_flightdeck", title: "SEAGULL ON THE FLIGHT DECK", tier: 3, tags: ["sh"], weight: 0.3,
      text: "A seagull has entered the flight deck in Palma and is standing on the FMS. It has selected a different departure.",
      choices: [
        { label: "Shoo it", fx: { fatigue: 10 }, rk: 1, kind: "e", out: "It leaves through the cabin with a sandwich from 4C. You reload the departure twice." },
        { label: "Name it", fx: { morale: 10, flag: ["gull"] }, out: "You name it Dennis. Dennis meets every Palma turnaround from then on, on the same lamp post." },
        { label: "Hand it the QRH", roll: { p: 0.3 }, ok: { fx: { published: 1 } }, fail: { fx: { morale: -5 }, rk: 1, kind: "e" }, outOk: "It leaves the moment you open the QRH, as everyone does. The safety magazine prints your write-up.", outFail: "It eats page 12. Engineering asks which page 12." }
      ] },
    { id: "gulf_offer", title: "TAX-FREE, WITH VILLA", tier: 2, tags: ["any"], when: { hours: [5000, 999999] }, once: true, weight: 25,
      text: "A Gulf carrier offers tax-free pay and a villa.",
      choices: [
        { label: "Take it seriously", fx: { flag: ["gulf_offer"] }, out: "You download the contract. Page nine is mostly about the pool." },
        { label: "Use it as leverage", roll: { stat: "file" }, ok: { fx: { file: 10, goodwill: 2 } }, fail: { fx: { file: -10 } }, outOk: "Your fleet manager finds a training slot that was not there yesterday.", outFail: "Your fleet manager wishes you luck in the desert. He has already bought the card." },
        { label: "Delete it", fx: { morale: 10 }, out: "You delete it and feel principled. You check the deleted folder twice." }
      ] },
    { id: "ccq_offer", title: "VOLUNTEERS FOR CCQ", tier: 2, tags: ["any"], when: { airline: "M" }, once: true, weight: 1,
      text: "Training wants volunteers for cross-crew qualification. A320 to A350 in about eight days.",
      choices: [
        { label: "Volunteer", fx: { fatigue: 10, flag: ["ccq"] }, out: "Eight days of differences training. The main difference is where the cupholders are." },
        { label: "Not now", fx: { goodwill: 2 }, out: "Training finds a keener volunteer and thanks you for not wasting the slot." }
      ] },
    { id: "fatigue_call", title: "UNFIT, 80% SURE", tier: 1, tags: ["any"], when: { fatigue: [80, 100] },
      text: "You are not fit to fly. You are 80% sure.",
      choices: [
        { label: "Call fatigued", fx: { fatigue: -30 }, rk: 1, kind: "m", roll: { p: 0.5 }, fail: { fx: { cash: -700 } }, outOk: "Crewing accepts it without a sigh. You sleep eleven hours and feel like a person again.", outFail: "Crewing accepts it, and payroll docks it. The union would very much like a copy." },
        { label: "Fly", fx: { fatigue: 10 }, roll: { p: 0.75 }, fail: { fx: { skel: 3 }, rk: 2, kind: "m", own: true }, outOk: "Nothing happens. You land 90% sure that nothing happened.", outFail: "You miss a level-off by 300 feet. ATC notices before you do." },
        { label: "Call in sick", fx: { fatigue: -25, skel: 1 }, out: "You are not sick, you are tired, and the form knows the difference." }
      ] },
    { id: "sim_check", title: "OPC: ENGINE FIRE AT V1", tier: 1, tags: ["any"], scheduled: true, verdict: { ok: "SIM CHECK: PASSED. Your record is clear, and so is your evening.", fail: "SIM CHECK: FAILED. FILE -10. Retest next roster, and a second failure ends your employment." }, cast: { slot: "examiner" },
      text: "OPC with {examiner}: an engine fire at V1, at 03:00 on your body clock.",
      choices: [
        { label: "Study the night before", fx: { fatigue: 10, home: -5 }, roll: { stat: "check", mod: 10 },
          ok: { fx: { set: { simFails: 0 }, file: 5 } }, fail: { fx: { simFails: 1, file: -10, follow: { id: "sim_retest", in: 1 } } }, outOk: "You fly the fire by the book. {examiner} writes STANDARD, which is the top mark.", outFail: "You studied the fire. {examiner} gives you the fire, then a hydraulic failure, which you did not study." },
        { label: "Wing it", roll: { stat: "check" },
          ok: { fx: { set: { simFails: 0 }, file: 5 } }, fail: { fx: { simFails: 1, file: -10, follow: { id: "sim_retest", in: 1 } } }, outOk: "You wing it and it works. In the debrief {examiner} asks why it worked, and you cannot say.", outFail: "You wing it. {examiner} writes for a long time." },
        { label: "Biscuits for the examiner", req: { absMin: 2 }, fx: { goodwill: -1, att: 1 }, roll: { stat: "check" },
          ok: { fx: { set: { simFails: 0 }, file: 5 } }, fail: { fx: { simFails: 1, file: -10, follow: { id: "sim_retest", in: 1 } } }, outOk: "{examiner} eats one per malfunction. You pass, and the packet is empty.", outFail: "{examiner} eats them and fails your go-around anyway." }
      ] },
    { id: "sim_retest", title: "THE RETEST", tier: 1, tags: ["follow"], verdict: { ok: "RETEST: PASSED. Your record is clear. Nobody mentions the first attempt again, except you.", fail: "RETEST: FAILED. Two failures on record, so your employment ends at payday. Your badge works until then." }, cast: { slot: "examiner" },
      text: "The retest. {examiner} says \"interesting\".",
      choices: [
        { label: "Study", fx: { fatigue: 10 }, roll: { stat: "check", mod: 15 }, ok: { fx: { set: { simFails: 0 }, file: 5 } }, fail: { fx: { simFails: 1 } }, outOk: "You pass. {examiner} says \"interesting\" again, in a different tone.", outFail: "{examiner} says \"interesting\" a third time. Your training file now has a second chapter." },
        { label: "Ask {examiner} for advice first", fx: { att: 1, morale: 3 }, roll: { stat: "check", mod: 5 }, ok: { fx: { set: { simFails: 0 } } }, fail: { fx: { simFails: 1 } }, outOk: "{examiner} says, \"Slow down.\" You do, and pass.", outFail: "{examiner} gives you excellent advice. You follow most of it." }
      ] },
    { id: "medical", title: "CLASS 1 RENEWAL", tier: 1, tags: ["any"], scheduled: true, verdict: { ok: "MEDICAL: PASSED. You are fit to fly. The doctor would still like you to drink less coffee.", fail: "MEDICAL: TEMPORARILY UNFIT. Pay is cut 40% for two rosters, and you discover daytime television." },
      text: "Class 1 renewal. The doctor asks about your back, your sleep and how things are.",
      variants: [{ text: "Class 1 renewal. The waiting room has the same magazine as last year, open at the same page." },
{ text: "Class 1 renewal. The doctor takes your blood pressure twice and writes the second reading down slowly." }],
      choices: [
        { label: "Disclose everything", fx: { health: 15, unflag: ["med_concealed"] }, roll: { stat: "health" }, fail: { fx: { mod: { key: "payMult", v: -0.4, turns: 2 } }, log: "Temporarily unfit. Sick pay." }, outOk: "The doctor writes FIT and suggests less coffee. You both know how that goes.", outFail: "The doctor finds your blood pressure before you do." },
        { label: "Talk to peer support, then disclose", fx: { health: 10, morale: 10, home: 5, unflag: ["med_concealed"] }, out: "The peer supporter flies your fleet and has had your year. The medical goes better than you feared." },
        { label: "Leave things out", fx: { flag: ["med_concealed"] }, out: "The doctor writes FIT. Your signature is now under a sentence that is not true." }
      ] },
    { id: "line_check", title: "JUMP SEAT, JUST OBSERVING", tier: 1, tags: ["any"], cooldown: 14, weight: 1, cast: { slot: "examiner" },
      text: "{examiner} sits in the jump seat, \"just observing\".",
      variants: [{ text: "{examiner} joins at the crew room with a clipboard and says to carry on as normal. Nobody has ever been normal near a clipboard." },
{ text: "Line check today. {examiner} declines a coffee, which tells you nothing, and you think about it all the way to the runway." }],
      choices: [
        { label: "Fly naturally", roll: { stat: "prof" }, ok: { fx: { file: 10 } }, fail: { fx: { file: -5, prof: 5 } }, outOk: "{examiner} writes one line and goes back to their sandwich.", outFail: "Your natural flying includes a habit. {examiner} names it, and you will never stop noticing it." },
        { label: "SOP theatre", fx: { fatigue: 10, file: 5 }, out: "Every callout is word-perfect and loud. The cabin crew assume you are in trouble." },
        { label: "Small talk", roll: { stat: "att" }, ok: { fx: { att: 1, file: 5 } }, fail: { fx: { att: -1 } }, outOk: "You and {examiner} share a hatred of one particular airport. The debrief is short and warm.", outFail: "You ask about their weekend during the descent briefing. {examiner} notes when you asked." }
      ] },
    { id: "crew_dinner", title: "ANOTHER ROUND AT 01:30", tier: 1, tags: ["layover"], cast: { slot: "purser" },
      text: "Crew dinner, with report at 07:00. {purser} orders another round at 01:30.",
      choices: [
        { label: "Juice and bed", fx: { fatigue: -10, att: -1 }, out: "You are in bed by 01:40. At 03:00 the group chat reports a story about a pelican that you missed." },
        { label: "Stay, call in unfit at 06:00", fx: { cash: -1000, morale: -5 }, out: "You call in unfit at 06:00, honestly. The standby who covers it sends one emoji." },
        { label: "Stay and fly anyway", req: { never: true }, fx: { flag: ["no_such_option"] }, out: "This was never an option." }
      ] },
    // The crew hotel bar: with or without a partner, and with a flight attendant or the other pilot on the trip. Same title and labels in all six.
    // The roll only varies the outcome line, except in the partnered night, where it decides whether it comes out later.
    { id: "hotel_bar_purser_single", title: "THE CREW HOTEL BAR, 23:40", tier: 2, weight: 1, tags: ["layover"], cooldown: 12, cast: { slot: "purser" },
      when: { partner: ["single", "divorced"] },
      text: "The crew hotel bar, 23:40. {purser}, from the cabin crew, is buying and has been looking your way since the starters. Report is at 07:00.",
      choices: [
        { label: "Go up to bed", fx: { fatigue: -10, morale: -2, home: 0 }, roll: { p: 0.5 }, outOk: "You are asleep by 00:10. The group chat reports a karaoke version of the safety briefing, and you miss it.", outFail: "You are in bed by midnight, which is when the story you missed starts." },
        { label: "One drink, then bed", fx: { fatigue: 2, morale: 10 }, roll: { p: 0.5 }, outOk: "One drink, one good story, bed by 00:30. Nobody can fault the plan.", outFail: "The one drink becomes a tour of every crew room's worst moments. You are in bed by 00:40 and almost human." },
        { label: "See where the night goes", fx: { fatigue: 15, morale: 15 }, roll: { p: 0.5 }, outOk: "The night goes somewhere pleasant and files no report. You arrive at 07:00 in sunglasses and a good mood.", outFail: "The night goes to a second bar, a taxi and a kebab. The rest arrives in pieces over breakfast, and you are pleased with most of it." }
      ] },
    { id: "hotel_bar_purser_partnered", title: "THE CREW HOTEL BAR, 23:40", tier: 2, weight: 1, tags: ["layover"], cooldown: 12, cast: { slot: "purser" },
      when: { partner: ["partnered"] },
      text: "The crew hotel bar, 23:40. {purser}, from the cabin crew, is buying and has been looking your way since the starters. Report is at 07:00, and your phone is face up on the bar with a photo of home on it.",
      choices: [
        { label: "Go up to bed", fx: { fatigue: -10, morale: -2, home: 2 }, roll: { p: 0.5 }, outOk: "You send a goodnight message and are asleep by 00:10. The group chat reports a karaoke version of the safety briefing, and you miss it.", outFail: "You are in bed by midnight, with a call home on the way. Nobody at the bar remembers you left." },
        { label: "One drink, then bed", fx: { fatigue: 2, morale: 10 }, roll: { p: 0.5 }, outOk: "One drink, one good story, bed by 00:30. The photo on your phone is still smiling.", outFail: "The one drink becomes a tour of every crew room's worst moments. You are in bed by 00:40, having mentioned your partner four times." },
        { label: "See where the night goes", fx: { fatigue: 15, morale: 12, home: -10 }, roll: { p: 0.6 }, fail: { fx: { flag: ["bar_secret"], follow: { id: "bar_secret", in: 2 } } }, outOk: "The night is a lot of laughing and a little more. Nobody mentions it at breakfast, least of all you.", outFail: "The night stays in the hotel until someone posts a photo from it." }
      ] },
    { id: "hotel_bar_captain_single", title: "THE CREW HOTEL BAR, 23:40", tier: 2, weight: 1, tags: ["layover"], cooldown: 12, cast: { slot: "captain" },
      when: { partner: ["single", "divorced"], seat: "FO" },
      text: "The crew hotel bar, 23:40. Captain {captain} has bought a round and keeps finding reasons to sit next to you. Report is at 07:00.",
      choices: [
        { label: "Go up to bed", fx: { fatigue: -10, morale: -2, home: 0 }, roll: { p: 0.5 }, outOk: "You are asleep by 00:10. The group chat reports a karaoke version of the safety briefing, and you miss it.", outFail: "You are in bed by midnight, which is when the story you missed starts." },
        { label: "One drink, then bed", fx: { fatigue: 2, morale: 10 }, roll: { p: 0.5 }, outOk: "One drink, one good story, bed by 00:30. Nobody can fault the plan.", outFail: "The one drink becomes a tour of every crew room's worst moments. You are in bed by 00:40 and almost human." },
        { label: "See where the night goes", fx: { fatigue: 15, morale: 15 }, roll: { p: 0.5 }, outOk: "The night goes somewhere pleasant and files no report. You arrive at 07:00 in sunglasses and a good mood. You share a flight deck in eight hours, and both of you are very professional about the checklist.", outFail: "The night goes to a second bar, a taxi and a kebab. The rest arrives in pieces over breakfast, and you are pleased with most of it. You share a flight deck in eight hours, and both of you are very professional about the checklist." }
      ] },
    { id: "hotel_bar_captain_partnered", title: "THE CREW HOTEL BAR, 23:40", tier: 2, weight: 1, tags: ["layover"], cooldown: 12, cast: { slot: "captain" },
      when: { partner: ["partnered"], seat: "FO" },
      text: "The crew hotel bar, 23:40. Captain {captain} has bought a round and keeps finding reasons to sit next to you. Report is at 07:00, and your phone is face up on the bar with a photo of home on it.",
      choices: [
        { label: "Go up to bed", fx: { fatigue: -10, morale: -2, home: 2 }, roll: { p: 0.5 }, outOk: "You send a goodnight message and are asleep by 00:10. The group chat reports a karaoke version of the safety briefing, and you miss it.", outFail: "You are in bed by midnight, with a call home on the way. Nobody at the bar remembers you left." },
        { label: "One drink, then bed", fx: { fatigue: 2, morale: 10 }, roll: { p: 0.5 }, outOk: "One drink, one good story, bed by 00:30. The photo on your phone is still smiling.", outFail: "The one drink becomes a tour of every crew room's worst moments. You are in bed by 00:40, having mentioned your partner four times." },
        { label: "See where the night goes", fx: { fatigue: 15, morale: 12, home: -10 }, roll: { p: 0.6 }, fail: { fx: { flag: ["bar_secret"], follow: { id: "bar_secret", in: 2 } } }, outOk: "The night is a lot of laughing and a little more. Nobody mentions it at breakfast, least of all you. You share a flight deck in eight hours, and both of you are very professional about the checklist.", outFail: "The night stays in the hotel until someone posts a photo from it. You share a flight deck in eight hours, and both of you are very professional about the checklist." }
      ] },
    { id: "hotel_bar_fo_single", title: "THE CREW HOTEL BAR, 23:40", tier: 2, weight: 1, tags: ["layover"], cooldown: 12, cast: { slot: "fo" },
      when: { partner: ["single", "divorced"], seat: "CPT" },
      text: "The crew hotel bar, 23:40. {fo} has stayed on after everyone else and keeps refilling your glass. Report is at 07:00.",
      choices: [
        { label: "Go up to bed", fx: { fatigue: -10, morale: -2, home: 0 }, roll: { p: 0.5 }, outOk: "You are asleep by 00:10. The group chat reports a karaoke version of the safety briefing, and you miss it.", outFail: "You are in bed by midnight, which is when the story you missed starts." },
        { label: "One drink, then bed", fx: { fatigue: 2, morale: 10 }, roll: { p: 0.5 }, outOk: "One drink, one good story, bed by 00:30. Nobody can fault the plan.", outFail: "The one drink becomes a tour of every crew room's worst moments. You are in bed by 00:40 and almost human." },
        { label: "See where the night goes", fx: { fatigue: 15, morale: 15 }, roll: { p: 0.5 }, outOk: "The night goes somewhere pleasant and files no report. You arrive at 07:00 in sunglasses and a good mood. You share a flight deck in eight hours, and both of you are very professional about the checklist.", outFail: "The night goes to a second bar, a taxi and a kebab. The rest arrives in pieces over breakfast, and you are pleased with most of it. You share a flight deck in eight hours, and both of you are very professional about the checklist." }
      ] },
    { id: "hotel_bar_fo_partnered", title: "THE CREW HOTEL BAR, 23:40", tier: 2, weight: 1, tags: ["layover"], cooldown: 12, cast: { slot: "fo" },
      when: { partner: ["partnered"], seat: "CPT" },
      text: "The crew hotel bar, 23:40. {fo} has stayed on after everyone else and keeps refilling your glass. Report is at 07:00, and your phone is face up on the bar with a photo of home on it.",
      choices: [
        { label: "Go up to bed", fx: { fatigue: -10, morale: -2, home: 2 }, roll: { p: 0.5 }, outOk: "You send a goodnight message and are asleep by 00:10. The group chat reports a karaoke version of the safety briefing, and you miss it.", outFail: "You are in bed by midnight, with a call home on the way. Nobody at the bar remembers you left." },
        { label: "One drink, then bed", fx: { fatigue: 2, morale: 10 }, roll: { p: 0.5 }, outOk: "One drink, one good story, bed by 00:30. The photo on your phone is still smiling.", outFail: "The one drink becomes a tour of every crew room's worst moments. You are in bed by 00:40, having mentioned your partner four times." },
        { label: "See where the night goes", fx: { fatigue: 15, morale: 12, home: -10 }, roll: { p: 0.6 }, fail: { fx: { flag: ["bar_secret"], follow: { id: "bar_secret", in: 2 } } }, outOk: "The night is a lot of laughing and a little more. Nobody mentions it at breakfast, least of all you. You share a flight deck in eight hours, and both of you are very professional about the checklist.", outFail: "The night stays in the hotel until someone posts a photo from it. You share a flight deck in eight hours, and both of you are very professional about the checklist." }
      ] },
    { id: "bar_secret", title: "A PHOTO FROM THE HOTEL BAR", tier: 2, tags: ["follow"], when: { partner: ["partnered"] },
      text: "Your phone buzzes at breakfast. Someone from the other crew has sent your partner a photo of the hotel bar, in good faith.",
      choices: [
        { label: "Tell the whole truth", fx: { home: -12, morale: -5 }, out: "You tell it plainly. The silence afterwards is longer than the flight, and you are offered the spare room." },
        { label: "Deny everything", fx: { morale: -3 }, roll: { p: 0.3 }, ok: { fx: { home: -4 } }, fail: { fx: { home: -22, morale: -8 } }, outOk: "It is a bad angle and you have a calm face. They want to believe you, and for now they do.", outFail: "They have the original. The original has a timestamp." },
        { label: "Fly home early and talk", fx: { cash: -200, home: -10, goodwill: -1 }, out: "You swap a trip and arrive unannounced. It is the first honest conversation in a while, and the longest." }
      ] },
    { id: "boss", title: "THE STAGE-END BOARD", tier: 1, tags: ["any"], scheduled: true, cast: { slot: "examiner" },
      text: "The stage-end board. Pick the application this stage was for.",
      variants: [{ text: "Applications for the next step close Friday. The form asks for your seniority number twice, in case you forgot it." },
{ text: "Training has opened the next board. The email says \"no preparation required\" and attaches 140 pages." }],
      choices: [
        { label: "Apply: {toName} ({to})", fx: { home: -8, flag: ["track:{to}"], follow: { id: "boss_test", in: 0 } }, out: "The application is in. Training sends a date and a reading list." },
        { label: "Don't apply this time", fx: { morale: 10, fatigue: -10 }, out: "You let this one go. Someone two numbers below you does not." }
      ] },
    { id: "boss_test", title: "SIM, QUIZ, INTERVIEW", tier: 1, tags: ["follow"], verdict: { ok: "BOARD: PASSED. The next career step is open at the crossroads. Training sends a uniform order form.", fail: "BOARD: FAILED. The step stays locked. MORALE -10, and your next board gets +10 for the practice." }, cast: { slot: "examiner" },
      text: "The board: a sim, a technical quiz, and {examiner} asking, \"Tell us about a time you disagreed with a captain.\"",
      variants: [{ text: "Board day. The quiz asks for the hydraulic system's pressures, and {examiner} asks what you would change about the airline." },
{ text: "The board: a sim with a surprise, a quiz with no surprises, and {examiner}, who has read your training file in full." }],
      choices: [
        { label: "Give it everything", fx: { fatigue: 15 }, roll: { stat: "boss" }, ok: { fx: { flag: ["boss_ok:{track}"] } }, fail: { fx: { flag: ["boss_retry"], morale: -10 } }, outOk: "Your disagreement story ends with the captain thanking you. The board likes that ending.", outFail: "Your disagreement story ends with you being right. The board does not like that ending." },
        { label: "Sleep first, then go", fx: { fatigue: -10 }, roll: { stat: "boss", mod: -10 }, ok: { fx: { flag: ["boss_ok:{track}"] } }, fail: { fx: { flag: ["boss_retry"], morale: -10 } }, outOk: "You arrive rested and blank on the hydraulics quiz. The interview carries you.", outFail: "You are well rested and underprepared. {examiner} can tell which.", outFailStudied: "You are well rested and you did read the manuals. The quiz asks about the one page you skipped. {examiner} notes it." }
      ] },
    { id: "hotel_fire_alarm", title: "FIRE ALARM, 03:10", tier: 1, tags: ["layover"], cast: { slot: "purser" },
      text: "A fire alarm at 03:10. Forty crew stand in pyjamas in a car park with {purser}.",
      choices: [
        { label: "Help the hotel staff", fx: { fatigue: 10, goodwill: 2 }, out: "You count heads for the night manager. Everyone is accounted for, including a man who is not staying here." },
        { label: "Call home from the car park", fx: { home: 10, fatigue: 6 }, out: "It is dinner time at home. The kids want to see the pyjamas." },
        { label: "Sleep in the crew bus", fx: { fatigue: -10, att: -1 }, out: "The bus is warm and the driver is asleep too. {purser} knocks on the window at 04:20." }
      ] },
    { id: "jetlag_ramen", title: "WIDE AWAKE AT 03:00", tier: 1, tags: ["asia", "us"],
      text: "You are wide awake at 03:00 local time. The ramen shop is open.",
      choices: [
        { label: "24-hour ramen", fx: { morale: 10, health: -3 }, out: "The chef nods at your lanyard. Three other pilots are already at the counter, not speaking." },
        { label: "Melatonin and blackout blinds", fx: { fatigue: -10 }, out: "You sleep from 04:00 to 06:00, then from 06:10 to 11:00. That counts." },
        { label: "Call home (dinner time)", fx: { home: 10, fatigue: 5 }, out: "You watch your family eat dinner through a phone propped against the ketchup." }
      ] },
    { id: "hotel_lockdown", title: "THE SECURITY BRIEF", tier: 2, tags: ["lockdown"],
      text: "The security brief: the hotel, the gym, and the hotel.",
      choices: [
        { label: "Gym every day", fx: { health: 10, morale: -3 }, out: "You run 40 km on a treadmill facing a beige wall. You know the wall well now." },
        { label: "Crew-room cinema", fx: { goodwill: 2, morale: 5 }, out: "Twelve crew watch the same film as last trip. Nobody admits it." },
        { label: "Audiobook", fx: { prof: 10, morale: 3 }, out: "You finish a book on human factors in aviation. You recognise every captain in it." }
      ] },
    { id: "local_guide", title: "HE NEARLY FLEW", tier: 3, tags: ["lh", "layover"],
      text: "A man at the hotel bar sees your lanyard. He nearly became a pilot, and he would like to show you the real city.",
      choices: [
        { label: "Go", roll: { p: 0.5 }, ok: { fx: { morale: 15 } }, fail: { fx: { cash: -300, fatigue: 10 } }, outOk: "The real city is excellent. He mentions his near-career only twice.", outFail: "The real city is his cousin's restaurant. The story takes three hours, and you pay for both of you." },
        { label: "Decline", fx: { fatigue: -10 }, out: "You go up to bed. From the lift you hear him start again on the next crew." }
      ] },
    { id: "berth_fart", title: "ABOVE 2A", tier: 3, tags: ["berth"], weight: 12, once: true, when: { fatigue: [40, 100] },
      text: "Above 2A, in the crew bunk, your digestion files its own report. The first-class cabin is directly below.",
      choices: [
        { label: "Hold it until landfall", fx: { fatigue: 12 }, out: "You lie rigid for three hours. You arrive more tired than you lay down, but dignified." },
        { label: "Release, trust the insulation", fx: { fatigue: -15 }, roll: { p: 0.5 }, fail: { fx: { morale: -5, flag: ["berth"], follow: { id: "berth_letter", in: 2 } }, rk: 1, kind: "e", own: true }, outOk: "The insulation holds. You sleep like a professional.", outFail: "The insulation is mostly a curtain. Below, the purser apologises to 2A for some unexpected turbulence in the crew rest." },
        { label: "Earplugs, sleep through it", req: { items: ["earplugs"] }, fx: { fatigue: -15 }, out: "You hear nothing. That is not the same as nobody hearing anything." }
      ] },
    { id: "berth_letter", title: "A LOW RUMBLE, RECURRING", tier: 3, tags: ["follow"],
      text: "2A writes about \"a low rumble from the ceiling, recurring\".",
      choices: [
        { label: "Report it honestly", fx: { file: 5, morale: -10 }, roll: { p: 0.5 }, ok: { fx: { published: 1 } }, outOk: "You file it as CREW REST: ACOUSTIC. Safety reprints it under Human Factors.", outFail: "Your report is accurate and brief. The safety office reads it aloud anyway." },
        { label: "Blame turbulence", fx: { skel: 1 }, out: "Customer relations sends 2A a voucher for the turbulence. The turbulence was you." },
        { label: "Send 2A some fruit", fx: { cash: -80, morale: 10 }, out: "2A writes back to thank you for the fruit. They do not ask why." }
      ] },
    { id: "rest_seat", title: "7K HAS A PHONE", tier: 3, tags: ["berth"], once: true,
      text: "Your rest seat is a curtained business-class seat, and 7K is photographing you asleep.",
      choices: [
        { label: "Wave", fx: { morale: 10, follow: { id: "viral", in: 0 } }, out: "The caption reads WHO IS FLYING THE PLANE. Two other pilots are, but that does not trend." },
        { label: "Pretend to be a passenger", fx: { fatigue: -10 }, out: "You ask 7K for a blanket. 7K gives you one." },
        { label: "Move to the galley", fx: { fatigue: 10, goodwill: 2 }, out: "You sit on a jump seat by the ovens. The crew feed you the first-class cheese." }
      ] },
    { id: "what_day_is_it", title: "IT IS TUESDAY. IT IS SATURDAY.", tier: 1, tags: ["any"], when: { fatigue: [70, 100] },
      text: "You tell the cabin it is Tuesday. It is Saturday, and you have missed something at home.",
      choices: [
        { label: "Apologise with flowers", fx: { cash: -60, home: -10 }, out: "The flowers come from the airport and still have the price on. Whoever receives them reads it aloud." },
        { label: "Pretend you knew", fx: { home: -15 }, out: "Everyone pretends to believe you, which is worse." },
        { label: "Buy a weekday pill organiser", fx: { morale: 10, flag: ["organiser"] }, out: "It holds no pills. It is the only thing in your house that knows it is Thursday." }
      ] },
    { id: "missed_birthday", title: "DAY 3 IS A BIRTHDAY", tier: 1, tags: ["any"], when: { slots: [0, 2], partner: ["partnered"] },
      text: "Your partner's birthday is on day 3 of the trip.",
      choices: [
        { label: "Swap the trip", fx: { goodwill: -2, home: 5 }, out: "You make the birthday. You now owe someone a Christmas." },
        { label: "Video call from the hotel", fx: { home: -10 }, out: "They blow out the candles at a phone leaning on a jar. The hotel Wi-Fi freezes during the wish." },
        { label: "Courier the big gift", fx: { cash: -500, home: -3 }, out: "The gift arrives on time, which you do not." }
      ] },
    { id: "boiler", title: "THE BOILER DIES", tier: 1, tags: ["any"], when: { months: [10, 11, 0, 1] },
      text: "The boiler dies. It is January in spirit.",
      choices: [
        { label: "Pay now", fx: { cash: -2200 }, out: "The engineer replaces it in a day, while you sit in a warm hotel in Faro." },
        { label: "Cold showers", fx: { health: -5, morale: -10 }, out: "You last eleven days. Hotel showers become the highlight of every trip." },
        { label: "Ask your parents", fx: { morale: -10, home: 5 }, out: "Your father fixes it and explains how, for an hour. Your mother asks when you will be a captain." }
      ] },
    { id: "partner_job", title: "A JOB IN LISBON", tier: 2, tags: ["any"], when: { stageMin: 2, partner: ["partnered"] },
      text: "Your partner is offered a job in Lisbon.",
      choices: [
        { label: "Move and commute", fx: { flag: ["commuter"], home: 12 }, out: "You move to Lisbon. Your commute to work is now a flight someone else flies." },
        { label: "Ask them to decline", fx: { home: -15 }, out: "They decline. Lisbon comes up from time to time, in arguments about the bins." },
        { label: "Go long-distance", fx: { mod: { key: "homePerRoster", v: -6, turns: 5 }, morale: 5 }, out: "You now say goodbye at airports from both sides of the glass." }
      ] },
    { id: "low_month", title: "A LOW MONTH", tier: 1, tags: ["follow"],
      text: "It has been a low month. The peer support line is staffed by pilots.",
      choices: [
        { label: "Talk to peer support", fx: { morale: 15, home: 5 }, out: "A captain you have never met listens for an hour. By the end of the week you feel more like yourself." },
        { label: "Take a month of leave", fx: { mod: { key: "payMult", v: -0.5, turns: 1 }, morale: 20, home: 10 }, out: "You take the month. The roster copes without you, which turns out to be good news." },
        { label: "Push through", fx: { morale: -5, fatigue: 10 }, out: "You push through. The fridge contains a lime and a hotel mini-jam." }
      ] },
    { id: "last_chance", title: "AN INTERVENTION", tier: 1, tags: ["follow"], textWhen: { partner: ["single", "divorced"] },
      text: "Your sister arrives with a casserole and a whiteboard. The whiteboard says HOME, underlined twice. Your friends have stopped inviting you to things you would miss anyway.",
      variants: [{ when: { partner: ["partnered"] }, text: "Your partner has booked a table for two and a meeting for three. The third chair is for a solicitor, \"just to chat\"." }],
      choices: [
        { label: "Take a month off at half pay", fx: { mod: { key: "payMult", v: -0.5, turns: 1 }, home: 25, morale: 5 }, out: "You take the month. Nobody at the airline notices, which is the point and also slightly hurtful." },
        { label: "Ask crewing for lighter lines", fx: { mod: { key: "homeDecay", v: -0.5, turns: 6 }, home: 12, file: -4 }, out: "Crewing puts you on the quiet list and HR writes \"change in commitment\" on your folder. You are home for tea twice a week." },
        { label: "Promise it will be better next month", fx: { home: 10, mod: { key: "homeDecay", v: 0.5, turns: 4 } }, out: "You promise. Everybody has heard it before, including you. From now on they are counting." }
      ] },
    { id: "please_elaborate", title: "PLEASE ELABORATE", tier: 1, tags: ["follow"],
      text: "Safety would like you to elaborate on \"NIL FURTHER.\"",
      choices: [
        { label: "Elaborate", fx: { fatigue: 10, file: 3 }, out: "You elaborate over four paragraphs. Safety replies: \"Thank you. NIL FURTHER.\"" },
        { label: "Reply \"See above\"", fx: { file: -10 }, out: "Safety sees above. Safety would now like to see you." }
      ] },
    { id: "skeleton_surfaces", title: "AN EVENT FROM 14 MONTHS AGO", tier: 1, tags: ["follow"],
      text: "Safety would like to discuss an event from 14 months ago.",
      choices: [
        { label: "Confess", fx: { morale: -10, fileFromSkel: 1.5, set: { skel: 0 } }, out: "You tell them everything. It takes an hour, and you are lighter at the end of it." },
        { label: "Stonewall", roll: { stat: "file" }, ok: { fx: { morale: -10 } }, fail: { fx: { file: -15 } }, outOk: "They let it drop. They do not let it go.", outFail: "They have the FDM data. They have had it all along." }
      ] },
    { id: "retirement_plan", title: "THE BROCHURE HAS A SAILBOAT", tier: 1, tags: ["any"], when: { stageMin: 5 }, once: true, weight: 20,
      text: "The pension office brochure has a sailboat on it.",
      choices: [
        { label: "Top up your pension", fx: { cash: -5000, flag: ["pension"] }, out: "The pension forecast now shows a smaller sailboat." },
        { label: "Buy the actual boat", fx: { cash: -15000, morale: 15, flag: ["boat"] }, out: "The boat is thirty years old and so is the engine. You name it NIL FURTHER." },
        { label: "Plan to retire at 60", fx: { flag: ["early"] }, out: "You circle the date. Crewing will roster something on it." }
      ] },
    { id: "last_line_check", title: "YOUR LAST LINE CHECK", tier: 1, tags: ["any"], scheduled: true, cast: { slot: "examiner" },
      text: "Your last line check, with {examiner} in the jump seat. Afterwards you read the names of everyone you flew with.",
      choices: [
        { label: "Fly it by the book", fx: { file: 10, flag: ["clean_finish"] }, out: "Every callout, every flow, nothing left out. {examiner} signs it and shakes your hand for slightly too long." },
        { label: "Make one last PA", fx: { morale: 15, flag: ["last_pa"] }, out: "You thank everyone who ever flew with you. Row 7 thinks you mean them, and cries a little." },
        { label: "Let the FO land it", fx: { goodwill: 2, morale: 10, flag: ["handed_over"] }, out: "They land it better than you did your first. You don't tell them." }
      ] },
    { id: "downturn", title: "DOWNTURN, FURLOUGH", tier: 2, tags: ["skip"], weight: 1, once: true,
      text: "A downturn, and junior pilots are furloughed.",
      choices: [
        { label: "Take unpaid leave", fx: { cash: -8000, home: 15 }, out: "You spend the downturn at home. You learn your neighbours' names and the bus timetable." },
        { label: "Go part-time", fx: { cash: -4000, fatigue: -10 }, out: "Half the flying, half the pay. The rent did not go part-time." },
        { label: "Hang on", roll: { stat: "coSen", mod: 30 }, fail: { fx: { cash: -6000, morale: -15 } }, outOk: "You keep your job by eleven seniority numbers. You know all eleven by name.", outFail: "You are furloughed by a letter that says TEMPORARY in bold." }
      ] },
    { id: "kid_news", title: "TWO LINES ON A TEST", tier: 1, tags: ["skip"], once: true, when: { partner: ["partnered"] },
      text: "Two lines on a test.",
      choices: [
        { label: "Celebrate", fx: { kids: 1, home: 15 }, out: "The baby arrives during a nightstop. You meet them on FaceTime at 04:00, from an airport hotel." },
        { label: "Celebrate, bid part-time later", fx: { kids: 1, home: 20, mod: { key: "popAdj", v: -20, turns: 5 } }, out: "You bid part-time before the first scan. The baby arrives on a day off, out of respect." }
      ] },
    { id: "wedding", title: "ARE WE DOING THIS", tier: 1, tags: ["skip"], when: { partner: ["partnered"] }, once: true,
      text: "Your partner says, \"So, are we doing this?\"",
      choices: [
        { label: "A big wedding", fx: { cash: -25000, home: 20 }, out: "The cake is shaped like an A320. Half the pilots in the room critique the flap setting." },
        { label: "Registry office and a pub", fx: { cash: -2000, home: 10 }, out: "Twelve guests, and you win the pub quiz. It is the best day of the year." },
        { label: "\"After the next upgrade\"", fx: { home: -15 }, out: "Your partner nods and starts reading about upgrade timelines. They are long." }
      ] },
    { id: "flat_or_rent", title: "PILOTS ARE LOW RISK", tier: 1, tags: ["skip"], once: true,
      text: "The bank says pilots are \"low risk\".",
      choices: [
        { label: "Buy a flat. EUR 20,000 down, it counts in net worth, and the mortgage costs what the rent did", req: { cash: [20000, 999999] }, fx: { cash: -20000, assets: 20000, home: 10, flag: ["owner"] }, out: "The flat has a view of the approach. Every landing rattles the cups." },
        { label: "Keep renting", fx: { cash: 5000, morale: -5 }, out: "You keep the deposit and the landlord. The landlord keeps the damp." }
      ] },
    { id: "standby_own_flight", title: "NO. 14 ON THE LIST", tier: 1, tags: ["any"], cast: { slot: "crewing" },
      text: "You are commuting in on staff travel. You are No. 14 on the standby list for the only flight that gets you to your 06:00 report.",
      variants: [{ text: "You are No. 11 on the standby list for the flight to your report. Numbers 1 to 10 are a school trip." },
        { text: "Commuting in on staff travel, No. 14 on the list again. The gate agent recognises you and looks sorry in advance." }],
      choices: [
        { label: "Buy a full-fare ticket", fx: { cash: -600 }, out: "The ticket costs more than the trip pays. The seat is beside the lavatory." },
        { label: "Call {crewing} now", fx: { goodwill: -2 }, out: "{crewing} finds a standby pilot and makes a note. The note mentions where you live." },
        { label: "Charm the gate agent", roll: { stat: "goodwill" }, ok: { fx: { morale: 10 } }, fail: { fx: { fatigue: 15, goodwill: -2 } },
          outOk: "You get the jump seat with a minute to spare. The gate agent refuses your chocolates.", outFail: "Numbers 1 to 13 all make it. You sleep in the crew room and report from the sofa." }
      ] },
    { id: "discretion_heraklion", title: "40 MINUTES OVER", tier: 1, tags: ["sh"], once: true, when: { seat: "FO" }, cast: { slot: "captain" },
      text: "Heraklion, 34 degrees, 180 boarded, and the delay will take you 40 minutes into commander's discretion. {captain} looks at you.",
      choices: [
        { label: "Extend, both agreeing out loud", fx: { fatigue: 15, att: 1 }, rk: 1, kind: "m", out: "You land at 02:10 and read every checklist slowly. The discretion report has both your names on it." },
        { label: "Say you're not comfortable extending", fx: { fatigue: -10, goodwill: -2 }, out: "{captain} agrees, with relief. 180 passengers spend a night in Heraklion, and two of them write." },
        { label: "Ask {crewing}", fx: { morale: -10, fatigue: 5 }, out: "{crewing} says it is the commander's decision and hangs up. It is still the commander's decision." }
      ] },
    { id: "sponsor_cadet", sink: true, title: "A CADET WITH YOUR OLD LOAN", tier: 1, tags: ["skip"], when: { stageMin: 3, cash: [30000, 1e9] }, once: true, weight: 6,
      text: "A cadet asks you to sponsor their type rating. Their loan statement looks like yours did, down to the font.",
      choices: [
        { label: "Sponsor the cadet (EUR 30,000)", req: { cash: [30000, 1e9] }, fx: { cash: -30000, goodwill: 2, morale: 15, flag: ["sponsor"] }, out: "A year later the cadet sends a video of their first landing. It is firmer than yours were, and you watch it eleven times." },
        { label: "Wish them luck", fx: { morale: -10 }, out: "You wish them luck. They thank you, and ask whether luck can be paid in instalments." }
      ] },
    { id: "school_fees", sink: true, title: "SCHOOL FEES", tier: 1, tags: ["skip"], when: { kids: [1, 3], stageMin: 3 }, once: true, weight: 6,
      text: "The school year starts. The private school's brochure has a rowing boat on it, like the pension brochure.",
      choices: [
        { label: "Private school (EUR 15,000)", req: { cash: [15000, 1e9] }, fx: { cash: -15000, home: 10 }, out: "The uniform has a crest, and the crest has a motto in Latin. Nobody in the family can read it." },
        { label: "State school", fx: { home: -10, morale: -5 }, out: "The state school is fine, and the kids like it. You feel guilty anyway, at 37,000 feet." }
      ] },
    { id: "roster_swap", sink: true, title: "A SWAP, FOR A PRICE", tier: 1, tags: ["any"], when: { stageMin: 2, cash: [3000, 1e9] }, cooldown: 12, weight: 4,
      text: "A colleague offers to take your worst trip of the month, a four-sector early via Bilbao, for a price.",
      variants: [{ text: "The crew-room noticeboard says \"Will fly your earlies. Rates on request.\" It is your colleague's handwriting." },
        { text: "A colleague offers to take your Sunday Bilbao for cash. They have done this before, and they have a price list." }],
      choices: [
        { label: "Pay for the swap (EUR 1,500)", req: { cash: [1500, 1e9] }, fx: { cash: -1500, fatigue: -15, home: 8 }, out: "The early is someone else's now. Your phone gets a thumbs-up and a payment request." },
        { label: "Fly it", fx: { fatigue: 12, morale: 5 }, out: "You fly it. It is exactly as bad as the roster promised, and the roster is never wrong about that." }
      ] },
    { id: "sh_reserve", title: "RESERVE FROM 04:00", tier: 1, tags: ["reserve"], when: { fleet: "SH" },
      text: "Short-haul reserve from 04:00. You are dressed, shaved and two minutes from the car, in case the phone rings.",
      variants: [{ text: "Short-haul reserve again. Your flight bag has stood by the door so long that the cat sleeps on it." },
        { text: "Reserve from 04:00. Crewing has your number, your address and, since last month, your dentist's." }],
      choices: [
        { label: "Sit by the phone in uniform", fx: { fatigue: 10, home: -10 }, out: "The phone rings once. It is a survey about your last flight." },
        { label: "Breakfast out, phone face up", roll: { p: 0.6 }, ok: { fx: { home: 10 } }, fail: { fx: { fatigue: 15, home: -5 } }, outOk: "You finish breakfast. The phone stays face up and silent through two coffees.", outFail: "The call comes as the toast arrives. You eat it in the car, on the way to a Billund." },
        { label: "Change into jeans and hope", fx: { morale: 10 }, roll: { p: 0.5 }, fail: { fx: { fatigue: 12 } }, outOk: "You change into jeans. The phone, sensing defeat, stays quiet.", outFail: "Ten minutes later Crewing calls for a Bilbao. You put the uniform back on, buttons wrong." }
      ] },
    { id: "lh_reserve", title: "DRESSED FOR THREE CONTINENTS", tier: 1, tags: ["reserve"], when: { fleet: "LH" },
      text: "Long-haul reserve. Your bag is packed for Lagos, Tokyo and Boston, and you are dressed for all three.",
      choices: [
        { label: "Sit by the phone in uniform", fx: { fatigue: 10, home: -10 }, out: "The phone rings once. It is your mother, asking if you are busy." },
        { label: "Lunch out, phone face up", roll: { p: 0.6 }, ok: { fx: { home: 10 } }, fail: { fx: { fatigue: 15, home: -5 } },
          outOk: "You get through a whole lunch. The phone sits face up and silent, like a third guest.", outFail: "The call comes with the starters. You eat the main in a taxi, in a coat for Boston." },
        { label: "Unpack and hope", fx: { morale: 10 }, roll: { p: 0.5 }, fail: { fx: { fatigue: 12 } },
          outOk: "You unpack. Nobody calls, out of spite.", outFail: "Ten minutes later the phone rings for Tokyo. You pack again, faster." }
      ] },
    { id: "trip_trade", title: "THE TRADE BOARD", tier: 1, tags: ["lh"],
      text: "On the trip trade board, someone offers your dream trip, Cape Town in February, for your Christmas off.",
      choices: [
        { label: "Accept", fx: { morale: 12, home: -12 }, out: "February in Cape Town is everything you hoped. Christmas is a crew-meal turkey over the Sahara." },
        { label: "Refuse", fx: { home: 10 }, out: "You keep Christmas. Cape Town goes to someone who doesn't even like wine." },
        { label: "Counter with a Delhi red-eye", roll: { p: 0.25 }, ok: { fx: { morale: 15, home: 10, goodwill: 2 } }, fail: { fx: { goodwill: -2 } },
          outOk: "They take the Delhi red-eye, for reasons of their own. You do not ask.", outFail: "They reply with a single full stop. The trade board remembers." }
      ] },
    { id: "berth_snore", title: "ABOVE ROW 2", tier: 2, tags: ["berth", "position"], weight: 24, cast: { slot: "captain" }, textWhen: { fleet: "LH" },
      text: "{captain} is in the crew rest above row 2 and has had the bean casserole. First class can hear the results, and so can you.",
      variants: [{ when: { award: ["ferry"] }, text: "You are deadheading in 2A. Two rows behind you, {captain} has had the bean casserole." },
        { when: { fleet: "LH" }, text: "{captain} has the other bunk and snores at a frequency first class can hear through the ceiling." }],
      choices: [
        { label: "Wake them", fx: { fatigue: -10, att: -1 }, out: "{captain} denies everything and is asleep again in four minutes. You use the four minutes." },
        { label: "Move somewhere else", fx: { fatigue: 10 }, out: "The only free seat goes back as far as upright, but sad. You land having slept in the shape of a Z." },
        { label: "Blame the pressurisation", fx: { morale: 10, att: 1 }, rk: 1, kind: "e", out: "The purser tells first class it is the pressurisation. One of them, an engineer, writes this down." }
      ] }
  ],

  // Array order is priority: the first fail ending whose `when` holds ends the run at payday, and the first end ending whose `when` holds is the retirement ending.
  // `when` is a condition (all keys hold) or a list of conditions (any holds). Gulf is set by the crossroads, and still_flying is the fallback.
  endings: [
    { id: "grounded_insured", kind: "fail", name: "Grounded, Insured",
      when: [{ health: [0, 0], items: ["insurance"] }, { flagsAll: ["nondisclosure"], items: ["insurance"] }],
      verdict: "Unfit to fly, fit to invoice. 80,000 euros and a fruit basket.",
      verdictConcealed: "Non-disclosure is a licence offence. The insurer sends a fruit basket anyway." },
    { id: "grounded", kind: "fail", name: "Grounded",
      when: [{ health: [0, 0] }, { flagsAll: ["nondisclosure"] }],
      verdict: "Your medical is suspended. Your houseplants report record attention.",
      verdictConcealed: "Non-disclosure is a licence offence." },
    { id: "burnout", kind: "fail", name: "Burnout", when: { morale: [0, 0] },
      verdict: "You resigned by PA. The passengers clapped. You run a crêperie now, and you still brief the barista on the threat of the lunch rush." },
    { id: "bankrupt", kind: "fail", name: "Bankrupt", when: { cash: [-1e9, -15001] },
      verdict: "The bank repossessed your flight bag. The wheels still don't work." },
    { id: "fired", kind: "fail", name: "Fired", when: [{ file: [0, 0] }, { simFails: [2, 2] }],
      verdict: "Your badge no longer opens the crew room. It never opened the good biscuits." },
    { id: "ghost", kind: "fail", name: "Ghost", when: { home: [0, 0], partner: ["single", "divorced"] },
      verdict: "Reception knows your name. Nobody else does." },

    { id: "gulf", kind: "end", name: "Tax-Free Villa",
      verdict: "Tax-free, a villa, sand in the FMS. You send Crewing a postcard, and they roster it for Christmas." },
    { id: "legend", kind: "end", name: "Four Stripes Legend", when: { position: ["M-LH-CPT"], home: [60, 100], health: [50, 100], flagsNone: ["quit"] },
      verdict: "Four stripes, one marriage, both knees. The junior FOs fight to fly with you." },
    { id: "required_reading", kind: "end", name: "Required Reading", when: { published: [4, 1e9], file: [70, 100] },
      verdict: "Your report on the haunted lavatory is now taught at three airlines." },
    { id: "lh_marriage", kind: "end", name: "The Long-Haul Marriage",
      when: [{ position: ["M-LH-CPT"], home: [0, 39], flagsNone: ["quit"] }, { position: ["M-LH-CPT"], partner: ["divorced"], flagsNone: ["quit"] }],
      verdict: "61 sunrises over the Atlantic this year, and none over breakfast." },
    { id: "senior_fo", kind: "end", name: "Senior FO, Every Cape Town", when: { position: ["M-LH-FO"], catSen: [70, 100], morale: [60, 100], flagsNone: ["quit"] },
      verdict: "You never got the fourth stripe. You did get every Cape Town in February for nineteen years." },
    { id: "dusseldorf", kind: "end", name: "Command, Dusseldorf", when: { seat: "CPT", fleet: "SH", flagsNone: ["quit"] },
      verdict: "Command at last. Your kingdom is 180 seats and a 25-minute turnaround." },
    { id: "lifer", kind: "end", name: "{low} Lifer", when: { airline: "X", flagsNone: ["quit"] },
      verdict: "Loyal to {low}. They named a crew-room mug after you. It's chipped." },
    { id: "dead_inside", kind: "end", name: "Solvent, Dead Inside", when: { netWorth: [400000, 1e12], morale: [0, 34] },
      verdict: "Mortgage paid. Pension maxed. You check the roster on holiday." },
    { id: "happily_grounded", kind: "end", name: "Happily Grounded", when: { flagsAll: ["quit"], home: [60, 100] },
      verdict: "You learned what day it is. It's Sunday. It has always been Sunday." },
    { id: "still_flying", kind: "end", name: "Still Flying",
      verdict: "The mainframe has filed you under 'Pilot'.",
      verdictQuit: "You left. The mainframe kept your seat warm." }
  ],

  verdictSuffixes: [
    { flag: "chicken", text: "...and the rubber chicken retired with you." },
    { flag: "gull", text: "Gull Whisperer." },
    { flag: "handed_over", text: "You flew your last with {best}." }
  ],

  ambitions: [
    { id: "four_stripes", name: "Four Stripes, Long Haul", blurb: "End as a long-haul captain at {main}. The fourth stripe is, apparently, a lifestyle.", goal: { position: "M-LH-CPT" } },
    { id: "left_seat", name: "Any Left Seat", blurb: "Command of anything with a left seat. The aircraft may be small and the coffee may be bad.", goal: { seat: "CPT" } },
    { id: "cape_town", name: "Every Cape Town in February", blurb: "Fly long haul as a senior first officer. Never upgrade. Nobody will understand.", goal: { ending: "senior_fo" } },
    { id: "home_dinner", name: "Home for Dinner", blurb: "End with home at 70 or more and never divorced. Dinner will be reheated.", goal: { homeMin: 70, neverDivorced: true } },
    { id: "debt_zero", name: "Debt Zero", blurb: "End with no debt and 250,000 euros of net worth. The type-rating loan dies, and you frame the final statement for the loo.", goal: { debt: 0, netWorthMin: 250000 } },
    { id: "required", name: "Required Reading", blurb: "Publish four reports worth reading. The mainframe will want footnotes.", goal: { publishedMin: 4 } },
    { id: "tax_free", name: "Tax-Free", blurb: "Accept the Gulf offer and leave. The villa has a pool and no unions.", goal: { ending: "gulf" } }
  ],

  backgrounds: [
    { id: "selfsponsored", name: "Self-Sponsored", blurb: "You paid for all of it. The loan has your name, and a very long tail.", perk: "Morale floor 10.", flaw: "The debt.",
      start: { age: 24, debt: 110000, cash: 2000, prof: 55, hours: 250 }, rules: { moraleFloor: 10 } },
    { id: "bonded", name: "Bonded", blurb: "Your airline paid, and your airline remembers.", perk: "File +10.", flaw: "A 20,000 euro buyout to leave {low} before stage 3.",
      start: { age: 23, debt: 35000, cash: 1000, prof: 55, file: 60 }, rules: { buyout: 20000 } },
    { id: "military", name: "Military", blurb: "You flew fast jets. You now fly 180 passengers who ask about the snacks.", perk: "Morale losses x0.75.", flaw: "Fewer years left.",
      start: { age: 33, debt: 0, cash: 8000, prof: 70, home: 45 }, rules: { moraleLossMult: 0.75 } },
    { id: "instructor", name: "Flight Instructor", blurb: "Fifteen hundred hours of other people's landings.", perk: "Licence already thawed.", flaw: "Fewer lucky Reserve rolls.",
      start: { age: 28, debt: 60000, cash: 500, prof: 65, hours: 1500, flags: { atpl: 1 } }, rules: { reserveP: [0.1, 0.5, 0.4] } },
    { id: "secondcareer", name: "Second Career", blurb: "Eleven years of other work, and a loan to match.", perk: "Debt interest 0.25%.", flaw: "Shorter skips.",
      start: { age: 38, debt: 90000, cash: 40000, prof: 50 }, rules: { interest: 0.0025 } },
    { id: "dynasty", name: "Pilot Family", blurb: "Three generations of captains. The pressure is also hereditary.", perk: "Bid odds +0.10.", flaw: "Boss rolls -10.",
      locked: true, unlockHint: "Finish a run as any captain.", unlockedBy: ["legend", "lh_marriage", "dusseldorf"],
      start: { age: 25, debt: 80000, goodwill: 4, file: 60 }, rules: { bidP: 0.1, bossP: -10 } },
    { id: "returner", name: "Returner", blurb: "You were fired once. Aviation is a small village with a long memory.", perk: "Extra hours.", flaw: "A line check each stage.",
      locked: true, unlockHint: "Get fired.", unlockedBy: ["fired"],
      start: { age: 35, file: 30, hours: 3000, coSen: 30 }, rules: { stageLineCheck: true } },
    { id: "gulfreturnee", name: "Gulf Returnee", blurb: "You came back from the sand with savings and some opinions.", perk: "Cash.", flaw: "Home 30.",
      locked: true, unlockHint: "Take the Gulf offer.", unlockedBy: ["gulf"],
      start: { age: 45, cash: 200000, hours: 9000, home: 30, position: "M-SH-FO", stage: 2 }, rules: {} }
  ],

  traits: [
    { id: "sleeper", kind: "perk", name: "Sleeps Anywhere", mods: { crashAdj: 10 }, blurb: "Crash threshold +10. You can sleep on a luggage trolley." },
    { id: "iron", kind: "perk", name: "Iron Constitution", mods: { healthLoss: -0.3 }, blurb: "Health loss x0.7. The doctor is jealous." },
    { id: "unionrep", kind: "perk", name: "Union Rep", mods: { goodwillPerStage: 1 }, blurb: "Goodwill +1 per stage. You know where the bodies are buried, and which hotel they stayed in." },
    { id: "spreadsheet", kind: "perk", name: "Spreadsheet Brain", blurb: "See exact bid odds. Crewing hates you for it." },
    { id: "silver", kind: "perk", name: "Silver Tongue", mods: { creativeProf: 20 }, blurb: "Creative reports +20. The Chief Pilot is mildly charmed." },
    { id: "airbuslifer", kind: "perk", name: "Airbus Lifer", start: { flags: { ccq: 1 } }, blurb: "Starts with CCQ. Type changes now take eight days." },
    { id: "lightsleeper", kind: "quirk", name: "Light Sleeper", mods: { crashAdj: -10 }, blurb: "Crash threshold -10. The hotel corridor is a concert hall." },
    { id: "gourmand", kind: "quirk", name: "Gourmand", blurb: "Layover awards cost 200 and give MOR +3. Worth it." },
    { id: "dog", kind: "quirk", name: "Has a Dog", mods: { homePerRoster: -1, moralePerRoster: 1 }, blurb: "HOME -1, MOR +1 per roster. The dog loves you either way." },
    { id: "commuter", kind: "quirk", name: "Commuter", start: { flags: { commuter: 1 } }, blurb: "Bills +300, FAT +6 per roster. You live three countries away." },
    { id: "overexplainer", kind: "quirk", name: "Over-Explainer", mods: { thoroughFat: 3, thoroughFile: 1 }, blurb: "Thorough reports cost FAT +3 and give FILE +1 more. Footnotes included." }
  ],

  items: [
    { id: "headset", name: "Noise-Cancelling Headset", price: 900, mods: { lhFatPerRoster: -5 }, blurb: "Long-haul fleet only: FAT -5 per roster. On short haul it does nothing but look expensive." },
    { id: "curtains", name: "Blackout Curtains", price: 150, mods: { crashAdj: 10 }, blurb: "Crash threshold +10. Night is whatever you say." },
    { id: "insurance", name: "Loss-of-Licence Insurance", price: 0, monthly: 120, payout: 80000, mods: { healthLoss: -0.25 }, blurb: "HP lost to heavy fatigue x0.75, because the insurer's annual medical makes you see a doctor. If you are grounded anyway, it pays EUR 80,000 and the run ends as Grounded, Insured." },
    { id: "espresso", name: "Espresso Machine", price: 600, mods: { fatPerRoster: -2 }, blurb: "FAT -2 per roster; HP -1 every third roster. A fair trade." },
    { id: "counselling", name: "Couples Counselling", price: 0, monthly: 200, mods: { homeDecay: -0.2 }, blurb: "HOME decay x0.8. Includes a plant." },
    { id: "earplugs", name: "Earplugs and Eye Mask", price: 12, blurb: "Unlocks berth choices." },
    { id: "porsche", name: "Second-Hand Porsche", price: 12000, mods: { moralePerRoster: 1 }, onBuy: { morale: 15, home: -3 }, blurb: "MOR +15 once, then +1 per roster; HOME -3 once. EUR 12,000 is several months of net pay early on. It is also very low." },
    { id: "wheelie", name: "Wheelie Flight Bag", price: 300, mods: { moralePerRoster: 1, fatPerRoster: -1 }, blurb: "MOR +1 and FAT -1 per roster. The wheels work, and so does your back." },
    { id: "pillow", name: "Travel Pillow", price: 40, mods: { crashAdj: 5 }, blurb: "Crash threshold +5. Half as good as curtains, and it fits on the crew bus." },
    { id: "cake", name: "Cake for the Crewing Office", price: 150, perStage: true, onBuy: { goodwill: 2 }, blurb: "GW +2. You can buy one each stage, because Crewing forgets by then." },
    { id: "flashcards", name: "Laminated Flashcards", price: 80, onBuy: { prep: 1 }, blurb: "PREP +1, once. The laminator was the expensive part." },
    { id: "pen", name: "Fountain Pen", price: 250, mods: { creativeProf: 20 }, blurb: "Creative reports +20. It leaks in the cruise, which adds character." },
    { id: "flowers", name: "Flowers, Standing Order", price: 0, monthly: 150, mods: { homePerRoster: 1 }, blurb: "HOME +1 per roster. The florist knows your roster better than you do." },
    { id: "union", name: "Union Membership", price: 0, monthly: 45, mods: { popAdj: -4 }, blurb: "Bids get a little easier to win, because the union makes Crewing follow the seniority rules. Comes with a diary and a list of things not to sign." },
    { id: "meal_prep", name: "Meal-Prep Subscription", price: 0, monthly: 160, mods: { healthLoss: -0.5, fatPerRoster: -1 }, blurb: "FAT -1 per roster, and HP lost to heavy fatigue x0.5. Seven identical lunches, labelled by day, which also helps." },
    { id: "coach", name: "Life Coach", price: 0, monthly: 350, mods: { moralePerRoster: 2, homePerRoster: 1 }, blurb: "MOR +2 and HOME +1 per roster. She will ask how that makes you feel, at 350 euros a month, for good." },
    { id: "ebike", name: "Second-Hand E-Bike", price: 1500, mods: { fatPerRoster: -1 }, onBuy: { health: 5 }, blurb: "FAT -1 per roster, HP +5 once. The battery lasts exactly one commute." },
    { id: "metal_card", name: "Metal Credit Card", price: 0, onBuy: { cash: 5000, debt: 6500 }, blurb: "Cash +5,000 now, debt +6,500. A lifeline near the bank's limit. The card is heavy, and so is the interest." }
  ],

  flagMods: {
    commuter: { bills: 300, fatPerRoster: 6 }
  },

  strings: {
    seniorityLine: "SENIORITY: your number on the pilot list, where No. 1 is the top. Only time moves it, and it decides your bids and promotions.",
    coastDesc: "A desk job until retirement. You still wake at 04:30, for nobody.",
    homeFix: "To save it, spend days off at home and bid lines with low FAT, so the days off are not slept through.",
    fatigueFix: "To stop it, bid a line with lower FAT or spend a day off asleep.",
    awardReserve: "AWARDED: RESERVE. CONGRATULATIONS ON YOUR FLEXIBILITY. FAIRNESS POINTS +1.",
    awardReserveFull: "AWARDED: RESERVE. CONGRATULATIONS ON YOUR FLEXIBILITY. FAIRNESS POINTS ARE FULL, SO YOU GET THE FLEXIBILITY ONLY.",
    atplThaw: "YOUR LICENCE HAS THAWED. NO CAPTAIN VACANCIES DETECTED.",
    crashLines: [
      "SLEPT 19 H. DAY OF WEEK: UNKNOWN.",
      "SLEPT 14 H. WOKE FOR A PARCEL. IT WAS FOR NEXT DOOR.",
      "SLEPT 16 H. DAY OF WEEK: BIN DAY? IT WAS NOT.",
      "SLEPT 12 H, THEN 6 ON THE SOFA. DINNER WAS BREAKFAST.",
      "SLEPT 18 H. WOKE UP SAYING \"CHECKED\".",
      "SLEPT 21 H. THE PHONE HAS 3 MISSED CALLS FROM CREWING AND 1 FROM YOUR MOTHER, ABOUT CREWING.",
      "SLEPT 17 H. THE ALARM WENT OFF 4 TIMES AND WAS BLAMED EACH TIME.",
      "SLEPT 13 H. WOKE IN THE WRONG ROOM. IT WAS YOUR ROOM.",
      "SLEPT 20 H. YOUR NEIGHBOUR LEFT A NOTE ASKING IF YOU WERE ALIVE."
    ],
    settlementLog: "The Settlement: half the cash went with them.",
    divorce: "The Settlement. Your ex gets the house. You keep the roster.",
    mainframe: "THE MAINFRAME IS NOT THAT KIND OF GAME.",
    revealFlavour: [
      "PROCESSING {of} BIDS IN SENIORITY ORDER. GERALD HAS GONE FOR BISCUITS.",
      "PROCESSING {of} BIDS. THE PRINTER IS THINKING ABOUT IT.",
      "AWARD RUN FOR {of} PILOTS. NO APPEALS BEFORE LUNCH.",
      "SORTING {of} BIDS BY SENIORITY. FAIRNESS IS A SECOND PASS.",
      "{of} PILOTS, ONE SPREADSHEET. CREWING HAS CROSSED ITS FINGERS.",
      "CHECKING {of} WISHES AGAINST WHAT IS ACTUALLY AVAILABLE."
    ],
    flashOnCourse: "Y+10: upgraded."
  },

  // Flavour after a choice resolves. Key = situation; value = lines, each a string or { text, when }. `when` uses the
  // condition shapes of format.js (holds) against the state AFTER the action resolves; prefer lines whose `when` holds,
  // fall back to plain strings. Run each line through fillTpl ({crewing}, {captain}...). Keys and hooks:
  // off.<pickId> (closeRoster), bid.won / bid.fallback / bid.reserve / bid.reserveChosen (doBid: 1st choice, 2nd-3rd,
  // lost all, Reserve bid as 1st and won), roster.end (payday), shop.<itemId> (buyItem), pay.debt (pay action),
  // report.<t|b|c|s> (fileReport), skip.<grind|bal|home> (doSkip, SKIP), flash.<grind|home|coast> (doSkip, FLASH;
  // coast = quit), cross.<stay|move|quit> (doCross). Avoiding repeats is the engine's job.
  commentary: {
    "off.sleep": [
      "You wake at 04:30 out of habit, check that nothing is rostered, and sleep until noon out of spite.",
      "Fourteen hours, a bath, then four more. Your body withdraws its complaint.",
      "You dream about a checklist. In the dream, it is complete.",
      "You nap on the sofa with the television on. The television watches you.",
      "The blinds stay shut for two days. By the end you know your own name again.",
      { text: "Your partner leaves a note on the pillow: 'Gone out. Back before you wake.' They are right.", when: { partner: ["partnered"] } }
    ],
    "off.home": [
      "Dinner at a normal hour, at a table, with plates. It feels like a holiday.",
      "You fix the shelf that has been on the list since {low}. It is level, more or less.",
      "Somebody asks what day it is, and for once you know.",
      "You learn the bins go out on Tuesday. You will have forgotten by the next trip.",
      { text: "You watch a whole film with your partner without opening the roster app. Nearly.", when: { partner: ["partnered"] } },
      { text: "The kids show you everything that happened while you were away. It takes both days.", when: { kids: [1, 3] } },
      { text: "The dog follows you from room to room, in case you leave again.", when: { trait: "dog" } },
      { text: "Your friends' group chat has a pinned message: your next days off.", when: { partner: ["single", "divorced"] } },
      { text: "A friend's birthday, attended in person. They poke your arm to check you are not a hologram.", when: { partner: ["single", "divorced"] } }
    ],
    "off.study": [
      "You read the hydraulics chapter twice. The third time, it reads you.",
      "You fly the departure in your head from the sofa, hands on the armrests. Nobody sees, which is lucky.",
      "The manual has been revised since you last read it. The revision moves one comma.",
      "You recite the memory items in the shower until they are memory items.",
      "You study in the airport cafe. Three passengers ask if you work here.",
      { text: "The sim check is close enough that the manual sleeps on the bedside table.", when: { checkIn: [0, 1] } },
      { text: "Your partner tests you with the flashcards and gets more right than you do.", when: { partner: ["partnered"] } }
    ],
    "off.hustle": [
      "You teach meteorology to twelve cadets. One asks if clouds are on the exam. They are.",
      "The cadets want war stories. You give them a de-icing queue, in detail.",
      "A cadet asks how much you earn. You tell them about the loan instead, and the room goes quiet.",
      "You mark forty air-law papers. Half of them think the captain can marry people.",
      "The training school's coffee is worse than the crew room's, and you are paid to drink it."
    ],
    "off.gym": [
      "You run five kilometres and feel thirty seconds younger.",
      "The gym is full of people who are not tired. You resent them in a healthy way.",
      "You jog along the airport fence and race an A320 on the approach. It wins.",
      "Twenty minutes on the rowing machine. You row nowhere, much like a holding pattern.",
      { text: "The personal trainer asks about your sleep, then your diet, then stops asking.", when: { health: [0, 40] } }
    ],
    "off.family_holiday": [
      "A week with no uniform. At the airport you queue at security like everyone else, and it is awful.",
      "You fly to Crete on another airline and grade every PA, silently, out of ten.",
      "The cottage has no Wi-Fi. Crewing finds you anyway, by text, with a question about March.",
      { text: "On the way home the landing is firm. Your family make you promise not to say anything, and you nearly manage.", when: { partner: ["partnered"] } },
      "On the way home the landing is firm. You say nothing, and award it a six in your head.",
      { text: "A week of breakfasts together. By day five the kids stop asking when you leave.", when: { kids: [1, 3] } }
    ],
    "off.hobby": [
      "You pick up the guitar. Your fingers remember two chords and an apology.",
      "You finish a jigsaw of an aircraft. Two pieces are missing, both from the tail.",
      "You bake bread. It takes eleven hours, and Crewing calls during none of them.",
      "The allotment has gone wild while you were away. The courgettes are in charge now.",
      "The model railway runs exactly to time. For one afternoon, you are Crewing."
    ],
    "off.visit_parents": [
      "Your mother asks when you will be a captain. Your father asks about the new runway at the local airport, where you have never been.",
      "They have the television on very loud and a cake you liked when you were nine. It is still good.",
      "Your father explains how the autopilot works. You let him.",
      "Your graduation photo is framed next to your cousin's, who is a dentist.",
      "Sunday lunch, a walk, and a nap in your old room under a poster of Concorde."
    ],
    "off.crash_pad": [
      "The crash pad has four beds and seven pilots. You get the one by the fridge.",
      "Your roommate is on earlies and sets three alarms. You learn all three tunes.",
      "A note on the bathroom door says DO NOT FLUSH AFTER 22:00. You do not ask.",
      "The lottery comes up quiet. Nobody snores, and you sleep like it is a day off. It is.",
      "Every item in the crash pad fridge is labelled. Your yoghurt now belongs to K. (LH)."
    ],
    "off.none": [
      "No days off this month. You spend them flying, as Crewing intended.",
      "The roster had no gaps. Your plans wait patiently for next month, again.",
      "Zero free days. You do the laundry at 23:00 between trips, which is a kind of hobby.",
      "No time off. The houseplants file a report of their own.",
      "Every day this month was a working day. You find out what the weekend was from the news."
    ],
    "off.crashed": [
      "You meant to do something with the days off. You slept through them instead.",
      "Your body cancels your plans without asking and books you a sofa.",
      "The days off go on sleep, whatever you had in mind. You wake up in a different week.",
      "You lie down for an hour after the last trip. The hour is most of your days off.",
      "Plans for the days off: many. Days spent asleep: most of them.",
      { text: "Your partner covers you with a blanket and makes your plans without you.", when: { partner: ["partnered"] } }
    ],
    "bid.won": [
      "Crewing gives you the line you wanted. You read the email twice to check it is yours.",
      "First choice. You take a screenshot in case the system changes its mind.",
      "The award matches the bid. You were fairly sure it would, and you are still pleased.",
      "Your first choice, as expected. Seniority is boring when it works.",
      { text: "Beach layovers. You pack the factor 50 and the good shirt.", when: { award: ["carib", "capetown"] } },
      { text: "Tokyo. You set an alarm for 03:00 local, the ramen hour.", when: { award: ["tokyo"] } },
      { text: "Innsbruck in winter. It is the best view you get at work all year.", when: { award: ["ski"] } },
      { text: "Every overtime trip in the building. The bank is delighted and the sofa is concerned.", when: { award: ["hoover"] } },
      { text: "You bid for the earlies on purpose. Your alarm clock takes it personally.", when: { award: ["earlies"] } },
      { text: "Half the flying. You plan to do something with the other half, and you will, mainly sleep.", when: { award: ["parttime"] } }
    ],
    "bid.longshot": [
      "You got it. Somebody more senior must have been looking the other way.",
      "A long shot, and it came in. In the crew room this counts as a miracle, and is treated with suspicion.",
      "You won a line you had no business winning. You do not ask Crewing how, in case they check.",
      "Against the odds, it is yours. Three people more senior than you are now writing emails.",
      "The long shot lands. You tell nobody, which is hard."
    ],
    "bid.fallback": [
      "Not your first choice, but it was on your list, so you have only yourself to blame.",
      "Second best. You tell yourself it was always second best, and nearly believe it.",
      "Your first choice went to someone more senior. You know who. They know you know.",
      "Crewing awards your backup. The email says CONGRATULATIONS, which feels strong.",
      "A fallback line. Same aircraft, same coffee, different disappointment."
    ],
    "bid.reserve": [
      "Every line went to someone with a smaller number. One day you will have one too.",
      "Reserve. You hang the uniform on the door handle, where it can keep an eye on you.",
      "Nothing you bid for came your way. The fairness points arrive like a consolation biscuit.",
      "No lines left for you. A month of being available, which is a job of its own.",
      { text: "At this end of the list, Reserve is not a result. It is a lifestyle.", when: { catSen: [0, 20] } }
    ],
    "bid.reserveChosen": [
      "You bid for Reserve on purpose. Crewing checks the form for a mistake.",
      "Reserve by choice. The phone is now a member of the household.",
      "You chose Reserve. Colleagues assume you know something about this month.",
      "Reserve, first choice. Nobody bid against you."
    ],
    "roster.good": [
      "A good month, all told. You hum on the crew bus, and the driver joins in.",
      "The month went well. Even the crew car park had spaces.",
      "On balance, a good month. You nearly say so to a colleague, then stop in case it jinxes something.",
      "This month things went your way more often than not. You buy the good coffee to mark it.",
      "Payday after a decent month. You open the payslip without bracing.",
      "A month you would happily fly again, hotel breakfasts included.",
      { text: "A good month. Your partner notices before you do.", when: { partner: ["partnered"] } },
      { text: "A good month. The kids say you seem different, and mean it kindly.", when: { kids: [1, 3] } }
    ],
    "roster.end": [
      "Another month in the logbook. From a distance, the pages all look the same.",
      "Month end. You collect your post from the crew room: a pension statement, in {lang}, and a pizza menu.",
      "The month ends on a Tuesday, or possibly a Saturday.",
      "That was the month: unpack, one wash, pack again. The suitcase no longer closes all the way.",
      "A month like most months: some early starts, some hotel breakfasts, one good sunset.",
      "The month, in short: four cities, three hotels and one lost charger.",
      "Payday. The month blurs into the others, which at this airline counts as smooth.",
      "An ordinary month. Nothing went wrong that a form could not hold.",
      "That was the month. You remember the weather in three countries and none of the dates.",
      "A month of the usual. Crewing rang twice, which is below average.",
      "The month ends with the washing machine on and the roster app open.",
      "Month end. You have flown somewhere every few days and can name most of them.",
      { text: "By payday you are falling asleep in your coat. The payslip waits on the mat.", when: { fatigue: [75, 100] } },
      { text: "You drive home from the last trip of the month with the radio off and the window down, to stay awake.", when: { fatigue: [75, 100] } },
      { text: "By the end of the month the stairs at home are steeper. They are the same stairs.", when: { health: [0, 35] } }
    ],
    "roster.bad": [
      "A rough month. You get home and sit in the car for ten minutes before going in.",
      "The month took more than it gave. The payslip does not mention this.",
      "Not a good month. You eat cereal for dinner, standing up.",
      "By payday the month has worn a groove in you. You will need the days off.",
      "A month best left in the logbook. You close it firmly.",
      "This month went wrong in several small ways and one large one. You are not sure which was which.",
      { text: "A bad month. Your partner makes tea without asking, which is how you know it showed.", when: { partner: ["partnered"] } },
      { text: "The house is quiet when you get in. There is a plate in the oven and no note.", when: { home: [0, 30], partner: ["partnered"] } },
      { text: "Your post is mostly takeaway menus for the previous tenant.", when: { home: [0, 30], partner: ["single", "divorced"] } },
      { text: "The payslip arrives at the end of a bad month. You read the bottom line first, then sit down.", when: { cash: [-1e9, -1] } }
    ],
    "shop.headset": [
      "The world goes quiet. You can hear your own thoughts, which is a mixed blessing.",
      "It cancels the engines, the galley and most of the captain.",
      "You wear it on the train home. The train is still there, but quieter.",
      "The box says studio quality. The studio is a flight deck at 39,000 feet."
    ],
    "shop.curtains": [
      "Your bedroom is now darker than Helsinki in December.",
      "Noon looks like midnight. Your body clock stops arguing.",
      "Fitting them takes an afternoon and a drill borrowed from the neighbour.",
      { text: "According to your partner, they block light, sound and the concept of morning.", when: { partner: ["partnered"] } },
      "They block light, sound and, as far as you can tell, the concept of morning."
    ],
    "shop.insurance": [
      "You sign the policy. The small print is long, and the fruit basket is not mentioned.",
      "The broker asks about your hobbies, slowly, writing each one down.",
      "You are insured against the one thing you try never to think about. Now you think about it.",
      "The first premium leaves your account with the sound of a door closing gently."
    ],
    "shop.espresso": [
      "It makes a noise like a small jet starting up. You love it.",
      "The first shot is perfect. So is the fourth, and it is still before nine.",
      "The kitchen smells like a cafe, and your hands vibrate faintly.",
      "You descale it before you descale yourself."
    ],
    "shop.counselling": [
      "The counsellor has a plant, a box of tissues and a copy of your roster.",
      "You learn the phrase 'I hear you'. You try it at home, and it works once.",
      "First session: forty minutes about the bins. It turns out not to be about the bins.",
      "The counsellor asks what you need. You say 'a weekend'. They write that down."
    ],
    "shop.earplugs": [
      "Twelve euros. The cheapest peace you will ever buy.",
      "The eye mask says DO NOT DISTURB, in a font nobody can read in the dark.",
      "You test them in the shop. The cashier says something you will never know.",
      "They are high-visibility orange, so you can find them in a bunk at 3 a.m."
    ],
    "shop.porsche": [
      "It is red, low and fifteen years old. The insurance quote comes as a phone number.",
      "In the crew car park it sits between two estate cars and a bicycle.",
      { text: "Your partner asks where the shopping goes. Under the bonnet, it turns out.", when: { partner: ["partnered"] } },
      "You try to fit a week of shopping in it. Under the bonnet, it turns out, and not much.",
      "The neighbours have opinions about it. The exhaust has louder ones."
    ],
    "shop.wheelie": [
      "It has a laptop sleeve, a pen loop and a compartment that holds exactly one sandwich.",
      "The old bag goes in the loft. It still smells of a Frankfurt hotel.",
      "It rolls quietly across the apron. A ground handler nods at it, with respect."
    ],
    "shop.pillow": [
      "It is shaped like a horseshoe and works like one, on alternate days.",
      "You fall asleep on the crew bus before the doors close.",
      "It came in a carry bag larger than the pillow.",
      "You inflate it on the jump seat. The captain looks away, politely."
    ],
    "shop.cake": [
      "{crewing} accepts the cake and says this changes nothing. It is gone by Friday.",
      "You leave it on the rostering desk with a note. The note is ignored and the cake is not.",
      "Crewing thanks you and offers you a Sunday early, as a joke. You think it was a joke.",
      "The cake says THANK YOU in icing. Crewing reads it as THANK YOU, AND?"
    ],
    "shop.flashcards": [
      "Memory items, laminated. You read them in the supermarket queue.",
      "The flashcards are colour-coded. The red ones are about fire.",
      "At the lights, the driver beside you watches you recite a memory item to the windscreen.",
      "You laminate the shopping list too. The machine was not cheap."
    ],
    "shop.pen": [
      "Your reports now arrive with a flourish. Safety can tell, somehow, even through the online form.",
      "You sign the tech log with it. Engineering asks if you are getting married.",
      "The nib is gold. The reports are still about birds."
    ],
    "shop.flowers": [
      "The card says 'Thinking of you, from 39,000 feet'. The florist added the altitude.",
      "Fresh flowers in the hall every month. The house looks lived in, even when it is not.",
      "The first bunch arrives while you are away. A photo of it arrives an hour later."
    ],
    "shop.union": [
      "The welcome pack has a diary, a pen and a strongly worded calendar.",
      "Your first branch meeting is two hours about car parking.",
      "The newsletter arrives. Page three is about pensions, and so is page four."
    ],
    "shop.meal_prep": [
      "The crew-room fridge now has a shelf with your name on it.",
      "Quinoa again. Your body is grateful in a way you cannot taste.",
      "A captain asks what you are eating. You say 'Wednesday'."
    ],
    "shop.coach": [
      "Week one is gratitude. You are grateful the session ends at six.",
      "Your vision board has a beach, a dog and a roster with weekends.",
      "You learn to say no. You practise on Crewing, in your head."
    ],
    "shop.ebike": [
      "You ride it to the crew car park and arrive less tired than if you had driven. Nobody believes you.",
      "It used to belong to a dentist. It is very clean.",
      "You overtake the crew bus on the perimeter road. The driver files a complaint with nobody."
    ],
    "shop.metal_card": [
      "It lands on the counter with a satisfying clunk. The clunk is extra.",
      "The bank calls it premium. You find out why on page six.",
      "Five thousand euros arrive at once. Six and a half thousand will leave slowly.",
      "It is heavier than your licence and opens more doors, briefly."
    ],
    "pay.debt": [
      "The loan shrinks a little. Somewhere, a bank manager feels a small, cold pang.",
      "Debt paid down. The type rating is now slightly more yours.",
      "You make an extra payment. The interest notices, and sulks.",
      "The statement thanks you in the font size it saves for good news."
    ],
    "report.t": [
      "Three pages, a timeline and a diagram with arrows. Safety files it in the good drawer.",
      "Someone in Safety reads it all the way to the end, which is rare.",
      "The report has an appendix, and the appendix has a footnote.",
      "You attach the weather, the NOTAMs and a sketch. Safety thanks you, slightly alarmed."
    ],
    "report.b": [
      "NIL FURTHER. Concise, accurate, and likely to come back.",
      "One line. It is a very good line.",
      "You file the minimum. The form looks under-dressed.",
      "Brief, and done before the crew bus leaves."
    ],
    "report.c": [
      "You file it with a turn of phrase. Safety will either print it or call you in.",
      "Accurate, witty and slightly too long. The last sentence lands well.",
      "You find the perfect word for the captain's landing. The word is 'decisive'.",
      "You write it as a short story with a moral. The moral is the SOPs."
    ],
    "report.s": [
      "The form goes in the drawer with the others. The drawer closes, just.",
      "You will do it later. Later is a big place.",
      "Skipped. You feel lighter now, and will feel heavier later.",
      "No report. The event remembers anyway."
    ],
    "skip.grind": [
      "The years go by in early starts. You remember them as one long Tuesday.",
      "Christmas in Malaga, Easter in Oslo, birthdays by video call. The logbook is very full.",
      "You become the name Crewing calls first. You are not sure it is a compliment.",
      "You fly every overtime trip going. The house is paid for by people you rarely see."
    ],
    "skip.bal": [
      "You keep a careful balance. Nobody notices, which means it works.",
      "You swap a Christmas, keep a summer, and lose track of which year was which.",
      "The years pass on an even keel, with a few layovers worth telling."
    ],
    "skip.home": [
      "You bid the quiet lines and go to every parents' evening. The logbook gets thinner and the photo albums thicker.",
      "You learn the names of the neighbours' children, and their dogs.",
      "The payslips are lighter. So are you."
    ],
    "flash.grind": [
      "You fly until the rules say stop. On your last day the crew bus waits an extra minute.",
      "The last years go by in sunrises over somewhere. You stop counting them.",
      "You grind to the end. The pension is large and your knees are not.",
      "Every trip to the last. Crewing sends a card and asks if you would do one more."
    ],
    "flash.home": [
      "You wind down: fewer trips, longer lunches, the occasional Cape Town.",
      "You fly the lines you want, because at last you can.",
      "You start ending trips with 'see you next month', and meaning it.",
      "Your last landings are your best. Nobody is filming, which is how you like it."
    ],
    "flash.coast": [
      "You take a desk job. The desk does not move, which takes some getting used to.",
      "You still look up at every contrail and guess the type.",
      "The uniform stays in the wardrobe, just in case.",
      "The new job has weekends. At first you do not know what to do with them."
    ],
    "cross.stay": [
      "You stay put. Your number keeps creeping towards the front of the list.",
      "No move this time. The crew room keeps your mug where it was.",
      "You stay. You know this seat, this roster and this coffee.",
      "Staying. The devil you know has a roster you understand."
    ],
    "cross.move": [
      "New job, new uniform, new number on the list.",
      { text: "You join {main}. New uniform, new list, and you start at the bottom of it.", when: { position: ["M-SH-FO"] } },
      { text: "Command at {low}. The fourth stripe is sewn on slightly crooked, and you will not fix it.", when: { position: ["X-SH-CPT"] } },
      { text: "Widebody conversion. You learn where the bunks are, and how to sleep in a cupboard over the Atlantic.", when: { position: ["M-LH-FO"] } },
      { text: "Command, back on short haul. Four sectors a day, and every decision on them is yours.", when: { position: ["M-SH-CPT"] } },
      { text: "Long-haul command. The A350 is yours, and so is every 03:00 decision over the ocean.", when: { position: ["M-LH-CPT"] } }
    ],
    "cross.quit": [
      "You hand in your ID. The crew car park barrier lifts for the last time.",
      "Your logbook goes in a drawer, then out again, then back in.",
      "Your last day is a Tuesday. You know it is a Tuesday.",
      "Crewing sends an automated email asking you to confirm your availability for March."
    ]
  },

  // Tap-to-explain text, keyed by term. `title` is the label as shown; text gives the gist, never the formula.
  // `match` lists exact surface forms (case-sensitive) that become tappable in game text. Entries without it are reachable only from the menu glossary or an explicit link.
  glossary: {
    notam: { title: "NOTAM", match: ["NOTAM", "NOTAMs"], text: "Notice to air missions: a bulletin of things that are closed, broken or on fire at an airport. Pilots read all of them and remember the last." },
    v1: { title: "V1", match: ["V1"], text: "The speed on take-off past which you are going flying whatever happens. An engine fire here is a sim examiner's favourite." },
    opc: { title: "OPC", match: ["OPC"], text: "Operator proficiency check: the six-monthly sim session. Another word for the sim check." },
    radome: { title: "Radome", match: ["radome", "Radome"], text: "The aircraft's nose cone, which hides the weather radar. Birds regard it as a target." },
    deferred: { title: "Deferred defect", match: ["deferred", "Deferred", "DEFERRED"], text: "A fault that is logged, judged safe to fly with and fixed later. Legal, and cumulative." },
    roster: { title: "Roster", text: "One month of flying. You bid for it, fly it, get paid and spend the days off. A career is 23 of them." },
    stage: { title: "Stage", text: "A chapter of your career, a few rosters long. Each ends with a stage-end board, then years pass and you reach a crossroads." },
    board: { title: "Stage-end board", match: ["BOARD"], text: "The exam for your next career step: a sim, a quiz and an interview. Pass it and that move opens at the crossroads. Study days help." },
    crossroads: { title: "Crossroads", text: "Between stages you decide where the career goes: move up, move across, stay put or leave. Each move has requirements." },
    fat: { title: "FAT", match: ["FAT", "FATIGUE", "Fatigue"], text: "Fatigue: how tired you are. Lower is better. Flying adds it and rest takes it off. Let it run high and you crash through your days off, your health suffers, and colleagues start to worry." },
    hp: { title: "HP", match: ["HP", "HEALTH"], text: "Health. Heavy fatigue, long-haul nights and age wear it down; sleep and the gym help. At zero your medical is suspended and the career ends." },
    home: { title: "HOME", match: ["HOME"], text: "How things are with your partner, family and friends. Time away wears it down and days at home rebuild it. At zero you lose the people you came home to." },
    mor: { title: "MOR", match: ["MOR", "MORALE"], text: "Morale: how much you still like the job. Good trips, hobbies and small wins raise it; bad lines and Reserve lower it. At zero you resign, by PA." },
    file: { title: "FILE", match: ["PERSONNEL FILE", "FILE"], text: "Your personnel file: management's view of you. Higher is better. Good reports, passed checks and sound calls raise it; skipped paperwork and incidents lower it. Moving to the main airline needs a decent one. At zero you are fired." },
    cash: { title: "Cash", match: ["CASH"], text: "Money in the bank. Payday adds pay and takes bills and loan repayments. You can go overdrawn for a while, but far enough below zero and the bank ends the career." },
    debt: { title: "Debt", match: ["DEBT"], text: "Your training loan. It grows with interest every month, and each payslip takes a repayment. Paying extra from cash means less interest overall." },
    gw: { title: "GW", match: ["GW", "GOODWILL", "Goodwill"], text: "Goodwill: favours owed to you by crew and Crewing. Earned by helping out, spent to push a first-choice bid or get out of an awkward moment. You can only hold so much." },
    fairness: { title: "Fairness points", match: ["FAIRNESS", "Fairness"], text: "When none of your bid choices comes up, you land on Reserve and earn a fairness point. They improve your odds on later bids, up to three, and winning your first choice uses them up." },
    seniority: { title: "Seniority", match: ["SENIORITY", "Seniority"], text: "Your number on the pilot list. No. 1 is the most senior, so a smaller number is better: No. 300 to No. 290 is good news. Only time in the job moves you up, and a Reserve month counts for a little less. Joining a new airline or fleet puts you on a different list, often near the bottom." },
    senscore: { title: "Seniority score", match: ["FLEET SENIORITY SCORE", "SENIORITY SCORE"], text: "The same seniority as a score out of 100, used in requirements. Higher is better. It is your company seniority, which only time builds, measured against your current fleet." },
    scale: { title: "Pay scale", match: ["SCALE"], text: "Your step on the pay scale: years in the job add to your basic pay. Moving to a new airline starts you on its scale from the bottom." },
    buyout: { title: "Buyout", match: ["BUYOUT"], text: "{low} paid for your training. Leave it early for {main} and it wants some of that money back, in cash." },
    prep: { title: "PREP", match: ["PREP"], text: "Study points for your next sim check and stage-end board. Earn them by opening the manuals on days off. They help, up to a point, and reset each stage." },
    checkin: { title: "CHECK IN", match: ["CHECK IN"], text: "Rosters left until your next sim check." },
    ambition: { title: "AMB", match: ["AMB"], text: "The career you said you wanted. Meet it at retirement for a large score bonus. You may change it once, at a price. Quitting forfeits it." },
    prof: { title: "Proficiency", text: "How good you are at the flying and the checks. It grows slowly with experience and study, and many rolls depend on it." },
    skeletons: { title: "Filing cabinet", text: "Reports you skipped and things you kept quiet. They rattle louder as they pile up, Safety may come asking, and each costs score at the end." },
    crash: { title: "Crash", text: "When fatigue is very high at payday, you sleep through some of your days off. You lose the day, but wake a little less tired." },
    alert: { title: "Alert", text: "A stat is close to a level that ends the run. A final warning means one bad roster could do it." },
    reserve: { title: "Reserve", match: ["RESERVE", "Reserve"], text: "A month on call instead of a fixed line. Crewing may ring for anything or nothing. It pays a little less and builds seniority a little slower. You get it by losing every bid, or by bidding for it." },
    line: { title: "Line", text: "A month's pattern of flying you can bid for, such as earlies or a Caribbean rotation. Each shows its pay, tiredness and days off." },
    odds: { title: "Odds", text: "How likely you are to win a line. Seniority, fairness points and goodwill help; popular lines are harder. Fallback choices are a bit less likely than your first." },
    payx: { title: "Pay x", text: "Pay compared with a standard line. x1.10 is ten per cent more, x0.75 a quarter less." },
    daysoff: { title: "Days off", text: "Free days this month. Busy lines leave fewer. You spend them all on one thing at payday." },
    xmas: { title: "Christmas", text: "In December the unpopular lines fly over Christmas, which hurts at home. Popular ones are harder to win." },
    ftl: { title: "FTL", match: ["FTL"], text: "Flight time limitations: the legal caps on how much a pilot may fly in a month and a year. A line marked FTL would take you over them, so you cannot bid for it." },
    haul: { title: "SH / LH", match: ["SHORT HAUL", "LONG HAUL", "short haul", "long haul"], text: "Short haul: several short flights a day around Europe, home most nights. Long haul: long intercontinental flights, with nights abroad and jet lag." },
    poscode: { title: "Position code", text: "Pilot shorthand for a job: airline, fleet, seat. X is {low} and M is {main}, the main airline. SH is short haul and LH long haul. FO is first officer and CPT captain. M-SH-FO is a short-haul first officer at {main}." },
    fo: { title: "FO", match: ["FO"], text: "First officer: the pilot in the right seat. They are fully qualified and share the flying, but the captain has the final say." },
    cpt: { title: "CPT", match: ["CPT"], text: "Captain: the commander, in the left seat, with four stripes. Final authority on board, and the paperwork that comes with it." },
    command: { title: "Command", text: "Promotion to captain. Airlines usually make new captains on short haul, so long-haul first officers often go back to short haul to get it." },
    typerating: { title: "Type rating", text: "The qualification to fly one aircraft type. Changing type means a course and a check." },
    ccq: { title: "CCQ", match: ["CCQ"], text: "Cross-crew qualification: a short course that lets an Airbus pilot move between types in days instead of weeks." },
    atpl: { title: "ATPL", match: ["ATPL"], text: "Airline transport pilot licence, the full licence. A new first officer's is 'frozen' until they log enough hours, then it thaws. Some moves need it." },
    hours: { title: "Hours", text: "Total flying hours in your logbook. Some promotions need a minimum, and the final score counts them." },
    sectors: { title: "Sector", text: "One flight, from take-off to landing. A four-sector day is four flights." },
    base: { title: "Base", text: "The airport where your duties start and end. Commuters live somewhere else and travel in for each trip." },
    standby: { title: "Standby", text: "Waiting to be called out, at home near the phone or in uniform at the airport. Airport standby counts as duty." },
    nightstop: { title: "Nightstop", text: "A short-haul trip that ends away from base, with a night in a hotel." },
    layover: { title: "Layover", text: "Rest time away from home between flights. Sometimes a beach, sometimes a ring road." },
    positioning: { title: "Positioning", match: ["deadhead", "deadheading", "Deadhead", "Deadheading"], text: "Travelling as a passenger, in or out of uniform, to start or finish duty somewhere else. Also called deadheading. It counts as work but pays less here." },
    crewrest: { title: "Crew rest", text: "On long flights an extra pilot lets the crew take turns in bunks, usually tucked above the cabin. The bunks are close to the passengers." },
    crashpad: { title: "Crash pad", text: "A shared cheap flat near the airport where commuting crew sleep between duties." },
    discretion: { title: "Commander's discretion", match: ["commander's discretion", "Commander's discretion"], text: "The captain's power to extend a duty beyond its normal limit, by a little, when it is safe. It comes with a report." },
    jumpseat: { title: "Jump seat", text: "The fold-down extra seat on the flight deck, used by examiners, trainees and pilots travelling to work." },
    purser: { title: "Purser", text: "The senior cabin crew member, in charge of the cabin." },
    crewing: { title: "Crewing", match: ["Crewing"], text: "The department that builds and changes rosters, and rings you on your day off." },
    simcheck: { title: "Sim check (OPC)", match: ["SIM CHECK"], text: "Operator proficiency check: a regular simulator session where an examiner hands you failures. Fail once and you retake it; fail twice and you lose your job." },
    linecheck: { title: "Line check", text: "A check flown on a normal flight, with an examiner watching from the jump seat." },
    medical: { title: "Class 1 medical", match: ["MEDICAL"], text: "The health certificate every airline pilot needs, renewed every year, and more often as you get older. Fail it and you are off the roster on reduced pay." },
    report: { title: "Report", text: "Paperwork after an event. Thorough is safe and tiring, brief is a gamble, creative can be published or backfire, and skipping it piles up trouble for later." },
    published: { title: "Published", text: "A report so good the airline circulates it as a lesson. Each adds to your final score." },
    techlog: { title: "Tech log", match: ["tech log", "Tech log"], text: "The aircraft's defect book. Pilots write faults in it and engineers sign them off." },
    asr: { title: "ASR", match: ["ASR"], text: "Air safety report: the form for anything that affected, or could have affected, safety." },
    mel: { title: "MEL", match: ["MEL"], text: "Minimum equipment list: what may legally be broken on departure, and for how long." },
    fdm: { title: "FDM", match: ["FDM"], text: "Flight data monitoring: the airline's routine review of recorded flight data, looking for trends such as firm landings." },
    qrh: { title: "QRH", match: ["QRH"], text: "Quick reference handbook: the checklists for when things go wrong." },
    sop: { title: "SOP", match: ["SOP"], text: "Standard operating procedures: the airline's agreed way of doing everything." },
    fms: { title: "FMS", match: ["FMS"], text: "Flight management system: the computer that holds the route and the performance figures." },
    apu: { title: "APU", match: ["APU"], text: "Auxiliary power unit: a small engine in the tail that runs the electrics and air conditioning on the ground." },
    airac: { title: "AIRAC", match: ["AIRAC"], text: "The fixed 28-day cycle on which aviation navigation data is updated worldwide." },
    atc: { title: "ATC", match: ["ATC"], text: "Air traffic control." },
    slot: { title: "Slot", text: "A take-off time allocated to manage busy airspace. Miss it and you may wait a long time for another." },
    pa: { title: "PA", match: ["PA"], text: "An announcement to the passengers over the speakers." },
    tier: { title: "Tier", text: "How strange an event is. T3 is the strangest and rarest." },
    regard: { title: "Regard", text: "How a crew member feels about you. It helps in some rolls, especially with examiners." },
    casttype: { title: "Crew type", text: "A crew member's personality. Checkers are picky about procedure, legends are worth learning from, monologuers talk all flight, and the silent ones do not." },
    skipyears: { title: "Years pass", text: "Between stages the game fast-forwards. Your setting picks the pace: earn more and wear out faster, or earn less and stay well." },
    score: { title: "Score", text: "Your career in one number at retirement: position, hours, money, home, health and morale, plus bonuses and penalties." }
  }
};


typeof module === "object" ? (module.exports = PILOT_CONTENT) : (globalThis.PILOT_CONTENT = PILOT_CONTENT);
