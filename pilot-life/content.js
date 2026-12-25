/* Pilot Life content: data only. Format is spec section 7 (see content-notes.md for the ambiguities). */
const PILOT_CONTENT = {
  version: 1,

  positions: [
    { id: "X-SH-FO", name: "Ptarmigan Shuttle FO", airline: "X", fleet: "SH", seat: "FO", type: "A320", base: 3300, floor: 0, size: 420, career: 0 },
    { id: "X-SH-CPT", name: "Ptarmigan Shuttle Captain", airline: "X", fleet: "SH", seat: "CPT", type: "A320", base: 6000, floor: 40, size: 210, career: 150 },
    { id: "M-SH-FO", name: "Ptarmigan Airways FO, short haul", airline: "M", fleet: "SH", seat: "FO", type: "A320", base: 4800, floor: 0, size: 900, career: 100 },
    { id: "M-LH-FO", name: "Ptarmigan Airways FO, long haul", airline: "M", fleet: "LH", seat: "FO", type: "A350", base: 5600, floor: 25, size: 600, career: 200 },
    { id: "M-SH-CPT", name: "Ptarmigan Airways Captain, short haul", airline: "M", fleet: "SH", seat: "CPT", type: "A320", base: 8500, floor: 50, size: 450, career: 300 },
    { id: "M-LH-CPT", name: "Ptarmigan Airways Captain, long haul", airline: "M", fleet: "LH", seat: "CPT", type: "A350", base: 10000, floor: 70, size: 300, career: 400 }
  ],

  lines: [
    { id: "earlies", fleet: "SH", name: "Earlies Block (05:10 report)", payMult: 1.00, fat: 24, slots: 3, morale: -2, pop: 30, hrs: 70, tags: ["sh", "early"] },
    { id: "lates", fleet: "SH", name: "Lates (home by 01:30)", payMult: 1.00, fat: 18, slots: 2, morale: 0, pop: 35, hrs: 70, tags: ["sh", "late"] },
    { id: "biz", fleet: "SH", name: "Business Shuttle BRU/ZRH/LIN", payMult: 1.05, fat: 16, slots: 3, morale: -5, pop: 55, hrs: 65, tags: ["sh", "biz"] },
    { id: "islands", fleet: "SH", name: "Island Shuttle IBZ/PMI/HER", payMult: 1.10, fat: 20, slots: 2, morale: 4, pop: 20, hrs: 75, tags: ["sh", "party"], season: { months: [5, 6, 7], fat: 4 } },
    { id: "ski", fleet: "SH", name: "Ski Run INN/SZG/GVA", payMult: 1.00, fat: 22, slots: 2, morale: 9, pop: 75, hrs: 65, tags: ["sh", "winter"], months: [11, 0, 1, 2] },
    { id: "nightstop", fleet: "SH", name: "Nightstop Tour, 4-day W", payMult: 1.15, fat: 14, slots: 1, morale: 5, pop: 45, hrs: 75, tags: ["sh", "layover"] },
    { id: "ferry", fleet: "SH", name: "Positioning Trip (deadhead out in 2A on the A350, under the crew rest)", payMult: 0.75, fat: 18, slots: 2, morale: 0, pop: 10, hrs: 40, tags: ["sh", "position", "layover"] },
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
      { id: "quiet", p: 0.2, fat: 5, slots: 3, hrs: 20, text: "The phone never rang." },
      { id: "mixed", p: 0.5, fat: 18, slots: 2, hrs: 60, text: "Two call-outs and a great deal of looking at the phone." },
      { id: "busy", p: 0.3, fat: 30, slots: 1, hrs: 85, text: "Called at 02:00 for a city you cannot pronounce." }
    ]
  },

  cast: {
    perSeed: { captain: 3, fo: 2, purser: 1, crewing: 1, examiner: 1 },
    pool: {
      captain: [
        { name: "Brandt", type: "checker" },
        { name: "Okafor", type: "legend" },
        { name: "Lindqvist", type: "silent" },
        { name: "Moreau", type: "monologuer" },
        { name: "Vasquez", type: "legend" },
        { name: "Hughes", type: "monologuer" },
        { name: "Kowalczyk", type: "checker" },
        { name: "Abernathy", type: "legend", note: "Over 60 and multi-pilot only." }
      ],
      fo: [
        { name: "Sanne", type: "cool" },
        { name: "Tobias", type: "nervous" },
        { name: "Priya", type: "cool" },
        { name: "Dimitri", type: "nervous" },
        { name: "Kev", type: "cool" }
      ],
      purser: [
        { name: "Bernadette", type: "chicken keeper" },
        { name: "Luca", type: "unflappable" }
      ],
      crewing: [
        { name: "Gerald", type: "biscuits" },
        { name: "Mireille", type: "spreadsheets" }
      ],
      examiner: [
        { name: "Dr Hollis", type: "interesting" },
        { name: "Captain Ng", type: "silent" }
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

  pacing: { easeRosters: 6, easeHomeDecay: 0.85, stageEntryRosters: 2, stageEntryHomeDecay: 1, reserveFreeSlots: 1, prepCap: 4, prepCheck: 6, offers: 3, offerBoost: 4, oldAge: 45, longHaulNightHealth: 2, healthFatigueFrom: 45, idleCash: 40000, sinkBoost: 3 },

  picks: [
    { id: "sleep", label: "Sleep it off", perSlotText: "Fatigue -10, Health +1", perSlot: { fatigue: -10, health: 1 }, need: { fatigue: [55, 100] }, must: { fatigue: [66, 100] } },
    { id: "home", label: "Be at home", perSlotText: "Home +6, Morale +1", perSlot: { home: 6, morale: 1 }, singleLabel: "See your friends", need: { home: [0, 49] }, must: { home: [0, 29] } },
    { id: "study", label: "Open the manuals", perSlotText: "Prof +3, Prep +1", perSlot: { prof: 3, prep: 1 }, need: { checkIn: [0, 2], prep: [0, 1] } },
    { id: "hustle", label: "Teach ground school", perSlotText: "Cash +350, Fatigue +5, Home -2", perSlot: { cash: 350, fatigue: 5, home: -2 } },
    { id: "gym", label: "Gym, briefly", perSlotText: "Health +3, Morale +2, Fatigue +2", perSlot: { health: 3, morale: 2, fatigue: 2 }, need: { health: [0, 55] } },
    { id: "family_holiday", label: "Holiday, no uniform", perSlotText: "Home +12, Morale +3, Cash -1,200", perSlot: { home: 12, morale: 3, cash: -1200 }, when: { cash: [4000, 1e9] }, need: { cash: [40000, 1e9] } },
    { id: "hobby", label: "Your neglected hobby", perSlotText: "Morale +5, Fatigue -3, Cash -60", perSlot: { morale: 5, fatigue: -3, cash: -60 }, need: { morale: [0, 45] } },
    { id: "visit_parents", label: "Visit your parents", perSlotText: "Home +3, Morale +3, Health +1, Cash -100", perSlot: { home: 3, morale: 3, health: 1, cash: -100 } },
    { id: "crash_pad", label: "Crash pad lottery", perSlotText: "Fatigue -14, Home -3, Cash -80", perSlot: { fatigue: -14, home: -3, cash: -80 } }
  ],

  skipSettings: [
    { id: "grind", label: "Grind", desc: "Every overtime trip and every Christmas. You see the money mainly on payslips.", perYearText: "+30k cash, +800 h, fatigue to 50, health -4, home -8, morale -3", cash: 30000, hours: 800, fatigueTo: 50, health: -4, home: -8, morale: -3 },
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
        { label: "Study the QRH", fx: { prof: 10 }, out: "{captain} watches you read it, and at last speaks: \"Page four.\"" }
      ] },
    { id: "captain_legend", title: "A LEGEND IN THE LEFT SEAT", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain", type: "legend" },
      text: "{captain} is a legend. The purser brings their coffee without asking how they take it.",
      choices: [
        { label: "Ask for advice", fx: { prof: 10, att: 1 }, out: "\"Fly the aircraft, then the passengers, then the company.\" You write it on the back of the loadsheet." },
        { label: "Ask about the command course", fx: { prep: 1, att: 1 }, out: "{captain} draws the sim profile on a napkin. It is the most useful napkin of your career." },
        { label: "Talk about yourself", fx: { morale: 5, att: -2 }, out: "{captain} listens politely for forty minutes. You learn nothing about them at all." }
      ] },
    { id: "captain_checker", title: "READ-BACK OF A READ-BACK", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain", type: "checker" },
      text: "{captain} corrects your read-back of a read-back.",
      choices: [
        { label: "SOP by the book", fx: { fatigue: 10, file: 5, att: 1 }, out: "Six sectors of perfect read-backs. At the hotel {captain} says \"better\", unprompted." },
        { label: "Push back on the nitpick", roll: { stat: "prof" }, ok: { fx: { morale: 10, att: 1 } }, fail: { fx: { file: -5, att: -2 } }, outOk: "{captain} looks it up and finds you right. They thank you, formally.", outFail: "You cite the manual and get the paragraph wrong. {captain} reads you the right one, aloud." },
        { label: "Grey-rock them", fx: { morale: -10 }, out: "You say \"checks\" for four days. At dinner your partner asks why you keep saying it." }
      ] },
    { id: "you_set_tone", title: "YOU SET THE TONE", tier: 1, tags: ["any"], when: { seat: "CPT" }, cast: { slot: "fo" },
      text: "{fo} ({type}) is fresh from the Shuttle and terrified of you. You are now the captain whose tone sets the flight.",
      choices: [
        { label: "Relaxed", fx: { morale: 10, att: 1 }, out: "{fo} relaxes by the second sector. By the fourth they are telling you which captains to avoid." },
        { label: "Strict SOP", fx: { file: 5, att: -1 }, out: "Everything is flawless and nobody speaks. You have become a captain FOs tell stories about." },
        { label: "Walk them through the Innsbruck brief", fx: { prof: 5, att: 2 }, out: "{fo} takes notes in two colours. You remember someone doing this for you." }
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
        { label: "Vote yes", fx: { goodwill: 2, follow: { id: "strike_day", in: 1 } }, out: "The vote is 94% yes. The company finds the result disappointing, in a memo." },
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
{ text: "An off-duty FO from the Shuttle asks for your jump seat. They call you \"Captain\" four times before the door closes." }],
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
        { label: "Swap with a parent", fx: { goodwill: 2, home: -10 }, out: "A colleague's kids get their half-term. Your partner gets an explanation of seniority." },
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
    { id: "sim_retest", title: "THE RETEST", tier: 1, tags: ["follow"], verdict: { ok: "RETEST: PASSED. Your record is clear. Nobody mentions the first attempt again, except you.", fail: "RETEST: FAILED. Two failures on record: your employment ends at payday. Your badge works until then." }, cast: { slot: "examiner" },
      text: "The retest. {examiner} says \"interesting\".",
      choices: [
        { label: "Study", fx: { fatigue: 10 }, roll: { stat: "check", mod: 15 }, ok: { fx: { set: { simFails: 0 }, file: 5 } }, fail: { fx: { simFails: 1 } }, outOk: "You pass. {examiner} says \"interesting\" again, in a different tone.", outFail: "{examiner} says \"interesting\" a third time. Your training file now has a second chapter." },
        { label: "Ask {examiner} for advice first", fx: { att: 1 }, roll: { stat: "check", mod: 5 }, ok: { fx: { set: { simFails: 0 } } }, fail: { fx: { simFails: 1 } }, outOk: "{examiner} says, \"Slow down.\" You do, and pass.", outFail: "{examiner} gives you excellent advice. You follow most of it." }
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
    { id: "boss", title: "THE STAGE-END BOARD", tier: 1, tags: ["any"], scheduled: true, cast: { slot: "examiner" },
      text: "The stage-end board. Pick the application this stage was for.",
      variants: [{ text: "Applications for the next step close Friday. The form asks for your seniority number twice, in case you forgot it." },
{ text: "Training has opened the next board. The email says \"no preparation required\" and attaches 140 pages." }],
      choices: [
        { label: "Apply: {to}", fx: { home: -8, flag: ["track:{to}"], follow: { id: "boss_test", in: 0 } }, out: "The application is in. Training sends a date and a reading list." },
        { label: "Don't apply this time", fx: { morale: 10, fatigue: -10 }, out: "You let this one go. Someone two numbers below you does not." }
      ] },
    { id: "boss_test", title: "SIM, QUIZ, INTERVIEW", tier: 1, tags: ["follow"], verdict: { ok: "BOARD: PASSED. The next career step is open at the crossroads. Training sends a uniform order form.", fail: "BOARD: FAILED. The step stays locked. MORALE -10, and your next board gets +10 for the practice." }, cast: { slot: "examiner" },
      text: "The board: a sim, a technical quiz, and {examiner} asking, \"Tell us about a time you disagreed with a captain.\"",
      variants: [{ text: "Board day. The quiz asks for the hydraulic system's pressures, and {examiner} asks what you would change about the airline." },
{ text: "The board: a sim with a surprise, a quiz with no surprises, and {examiner}, who has read your training file in full." }],
      choices: [
        { label: "Give it everything", fx: { fatigue: 15 }, roll: { stat: "boss" }, ok: { fx: { flag: ["boss_ok:{track}"] } }, fail: { fx: { flag: ["boss_retry"], morale: -10 } }, outOk: "Your disagreement story ends with the captain thanking you. The board likes that ending.", outFail: "Your disagreement story ends with you being right. The board does not like that ending." },
        { label: "Sleep first, then go", fx: { fatigue: -10 }, roll: { stat: "boss", mod: -10 }, ok: { fx: { flag: ["boss_ok:{track}"] } }, fail: { fx: { flag: ["boss_retry"], morale: -10 } }, outOk: "You arrive rested and blank on the hydraulics quiz. The interview carries you.", outFail: "You are well rested and underprepared. {examiner} can tell which." }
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
        { label: "Audiobook", fx: { prof: 10 }, out: "You finish a book on human factors in aviation. You recognise every captain in it." }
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
        { label: "Apologise with flowers", fx: { cash: -60, home: -10 }, out: "The flowers come from the airport and still have the price on. Your partner reads it aloud." },
        { label: "Pretend you knew", fx: { home: -15 }, out: "Your partner pretends to believe you, which is worse." },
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
        { label: "Buy a flat: EUR 20,000 down, EUR 200,000 mortgage. Net worth -220,000 (the flat does not count), HOME +10", req: { cash: [20000, 999999] }, fx: { debt: 200000, cash: -20000, home: 10, flag: ["owner"] }, out: "The flat has a view of the approach. Every landing rattles the cups." },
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
        { label: "Breakfast out, phone face up", roll: { p: 0.6 }, ok: { fx: { home: 10 } }, fail: { fx: { fatigue: 15, home: -5 } }, outOk: "You finish breakfast with your partner. The phone stays face up and silent through two coffees.", outFail: "The call comes as the toast arrives. You eat it in the car, on the way to a Billund." },
        { label: "Change into jeans and hope", fx: { morale: 10 }, roll: { p: 0.5 }, fail: { fx: { fatigue: 12 } }, outOk: "You change into jeans. The phone, sensing defeat, stays quiet.", outFail: "Ten minutes later Crewing calls for a Bilbao. You put the uniform back on, buttons wrong." }
      ] },
    { id: "lh_reserve", title: "DRESSED FOR THREE CONTINENTS", tier: 1, tags: ["reserve"], when: { fleet: "LH" },
      text: "Long-haul reserve. Your bag is packed for Lagos, Tokyo and Boston, and you are dressed for all three.",
      choices: [
        { label: "Sit by the phone in uniform", fx: { fatigue: 10, home: -10 }, out: "The phone rings once. It is your mother, asking if you are busy." },
        { label: "Lunch out, phone face up", roll: { p: 0.6 }, ok: { fx: { home: 10 } }, fail: { fx: { fatigue: 15, home: -5 } },
          outOk: "You get through a whole lunch with your partner. The phone sits face up and silent, like a third guest.", outFail: "The call comes with the starters. You eat the main in a taxi, in a coat for Boston." },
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
      variants: [{ when: { award: ["ferry"] }, text: "You are deadheading in 2A, directly under the A350 crew rest. Above you, {captain} has had the bean casserole." },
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
      verdict: "You resigned by PA. The passengers clapped. You run a cafe now, and you still brief the barista on the threat of the lunch rush." },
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
    { id: "lifer", kind: "end", name: "Shuttle Lifer", when: { airline: "X", flagsNone: ["quit"] },
      verdict: "Loyal to the Shuttle. They named a crew-room mug after you. It's chipped." },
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
    { id: "four_stripes", name: "Four Stripes, Long Haul", blurb: "End as an Airways long-haul captain. The fourth stripe is, apparently, a lifestyle.", goal: { position: "M-LH-CPT" } },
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
    { id: "bonded", name: "Bonded", blurb: "Your airline paid, and your airline remembers.", perk: "File +10.", flaw: "A 20,000 euro buyout to leave the Shuttle before stage 3.",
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
    { id: "gourmand", kind: "quirk", name: "Gourmand", blurb: "Layover awards cost 200 and give morale +3. Worth it." },
    { id: "dog", kind: "quirk", name: "Has a Dog", mods: { homePerRoster: -1, moralePerRoster: 1 }, blurb: "Home -1, morale +1 per roster. The dog loves you either way." },
    { id: "commuter", kind: "quirk", name: "Commuter", start: { flags: { commuter: 1 } }, blurb: "Bills +300, fatigue +6 per roster. You live three countries away." },
    { id: "overexplainer", kind: "quirk", name: "Over-Explainer", mods: { thoroughFat: 3, thoroughFile: 1 }, blurb: "Thorough reports cost F +3 and give FI +1 more. Footnotes included." }
  ],

  items: [
    { id: "headset", name: "Noise-Cancelling Headset", price: 900, mods: { lhFatPerRoster: -3 }, blurb: "Long-haul lines Fat -3. You can now hear nothing, in comfort." },
    { id: "curtains", name: "Blackout Curtains", price: 150, mods: { crashAdj: 10 }, blurb: "Crash threshold +10. Night is whatever you say." },
    { id: "insurance", name: "Loss-of-Licence Insurance", price: 0, monthly: 120, blurb: "Grounded becomes grounded-insured. Also covers fruit baskets." },
    { id: "espresso", name: "Espresso Machine", price: 600, mods: { fatPerRoster: -2 }, blurb: "F -2 per roster; HP -1 every third roster. A fair trade." },
    { id: "counselling", name: "Couples Counselling", price: 0, monthly: 200, mods: { homeDecay: -0.4 }, blurb: "Home decay x0.6. Includes a plant." },
    { id: "earplugs", name: "Earplugs and Eye Mask", price: 12, blurb: "Unlocks berth choices. The cheapest item in the shop." },
    { id: "porsche", name: "Second-Hand Porsche", price: 18000, mods: { moralePerRoster: 1 }, onBuy: { morale: 15, home: -5 }, blurb: "MO +15 once, then +1 per roster; HM -5 once. It is also very low." },
    { id: "wheelie", name: "Wheelie Flight Bag", price: 300, mods: { moralePerRoster: 1 }, blurb: "MO +1 per roster. The wheels work." }
  ],

  flagMods: {
    commuter: { bills: 300, fatPerRoster: 6 }
  },

  strings: {
    seniorityLine: "SENIORITY: your number on the pilot list, where No. 1 is the top. Only time moves it, and it decides your bids and promotions. Requirements show it as a score out of 100.",
    coastDesc: "A desk job until retirement. You still wake at 04:30, for nobody.",
    awardReserve: "AWARDED: RESERVE. CONGRATULATIONS ON YOUR FLEXIBILITY. FAIRNESS POINTS +1.",
    atplThaw: "YOUR LICENCE HAS THAWED. NO CAPTAIN VACANCIES DETECTED.",
    crashLines: [
      "SLEPT 19 H. DAY OF WEEK: UNKNOWN.",
      "SLEPT 14 H. WOKE FOR A PARCEL. IT WAS FOR NEXT DOOR.",
      "SLEPT 16 H. DAY OF WEEK: BIN DAY? IT WAS NOT.",
      "SLEPT 12 H, THEN 6 ON THE SOFA. DINNER WAS BREAKFAST.",
      "SLEPT 18 H. WOKE UP SAYING \"CHECKED\".",
      "SLEPT 21 H. THE PHONE HAS 3 MISSED CALLS FROM CREWING AND 1 FROM YOUR MOTHER, ABOUT CREWING."
    ],
    settlementLog: "The Settlement: half the cash went with them.",
    divorce: "The Settlement. Your ex gets the house. You keep the roster.",
    mainframe: "THE MAINFRAME IS NOT THAT KIND OF GAME.",
    flashOnCourse: "Y+10: upgraded."
  }
};

typeof module === "object" ? (module.exports = PILOT_CONTENT) : (globalThis.PILOT_CONTENT = PILOT_CONTENT);
