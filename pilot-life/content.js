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
    ],
    instructorP: [0.1, 0.5, 0.4]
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
    { text: "Coffee maker U/S. Smells of fish.", absMin: 1 },
    { text: "Seat 31F reclines with intent.", absMin: 1 },
    { text: "Hairspray sets off the lavatory smoke detector.", absMin: 1 },
    { text: "Tug driver waved with the wrong hand.", absMin: 1 },
    { text: "Flight-deck door squeaks in B-flat.", absMin: 1 },
    { text: "Sick bag returned 'unused, for a refund'.", absMin: 1 },
    { text: "Tray table 14C has a smiling face.", absMin: 1 },
    { text: "Lavatory 3L reported haunted by two cabin crew independently.", absMin: 2 },
    { text: "Galley trolley brake sticks, then does not.", absMin: 1 },
    { text: "Passenger in 9A asks if the wing is meant to move.", absMin: 1 },
    { text: "Crew bus arrived at the wrong hotel, with confidence.", absMin: 1 },
    { text: "Ground power unit hums the theme from a soap opera.", absMin: 1 },
    { text: "Catering delivered 40 vegetarian meals and one lobster.", absMin: 1 },
    { text: "Overhead locker 18C contains a cello and a quarrel.", absMin: 2 },
    { text: "Ice in the galley spells a name, thought to be Kevin.", absMin: 3 },
    { text: "Cargo hold supervisor reports one (1) unclaimed accordion.", absMin: 1 },
    { text: "Child in 6D has opened the exit row guide and been appointed.", absMin: 2 },
    { text: "Pax 24A requests the captain's autograph and a window.", absMin: 1 }
  ],

  reports: {
    autoFileFormat: "ASR #{n}: {joke} FILED.",
    styles: [
      { id: "t", label: "File it thoroughly", risk: "none", prompt: "Three paragraphs, a timeline and an appendix nobody asked for." },
      { id: "b", label: "NIL FURTHER.", risk: "low", prompt: "One line. Safety will want a second one." },
      { id: "c", label: "Write it creatively", risk: "high", prompt: "Witty and accurate, never invented. Safety reads it aloud." },
      { id: "s", label: "Skip it", risk: "high", prompt: "The form sits in a drawer, quietly aging." }
    ],
    fx: {
      t: { fatigue: 6, filePerRk: 3, ownFile: 2 },
      b: { elaborateP: 0.35 },
      c: { morale: 6, rollStat: "prof", okFx: { published: 1, file: 2 }, failFx: { file: -8 }, failLog: "A chat with the Chief Pilot.", silverBonus: 20 },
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

  picks: [
    { id: "sleep", label: "Sleep", perSlotText: "Fatigue -10, Health +1", perSlot: { fatigue: -10, health: 1 } },
    { id: "home", label: "Home", perSlotText: "Home +6, Morale +1", perSlot: { home: 6, morale: 1 }, singleLabel: "Friends" },
    { id: "study", label: "Study", perSlotText: "Prof +3, Prep +1", perSlot: { prof: 3, prep: 1 } },
    { id: "hustle", label: "Hustle (ground school)", perSlotText: "Cash +350, Fatigue +5, Home -2", perSlot: { cash: 350, fatigue: 5, home: -2 } },
    { id: "gym", label: "Gym", perSlotText: "Health +3, Morale +2, Fatigue +2", perSlot: { health: 3, morale: 2, fatigue: 2 } }
  ],

  skipSettings: [
    { id: "grind", label: "Grind", perYearText: "+30k cash, +800 h, fatigue to 50, health -4, home -8, morale -3", cash: 30000, hours: 800, fatigueTo: 50, health: -4, home: -8, morale: -3 },
    { id: "bal", label: "Balanced", perYearText: "+21k cash, +650 h, fatigue to 35, health -1, home -2", cash: 21000, hours: 650, fatigueTo: 35, health: -1, home: -2, morale: 0 },
    { id: "home", label: "Home", perYearText: "+12k cash, +350 h, fatigue to 20, health +2, home +6, morale +2", cash: 12000, hours: 350, fatigueTo: 20, health: 2, home: 6, morale: 2 }
  ],

  score: {
    formula: "career + floor(hours/50) + clamp(floor(netWorth/1000), -100, 300) + home + health + morale + 25*published - 10*skel + (ambitionMet ? 500 : 0) - (fail ? 150 : 0)",
    ambitionBonus: 500, failPenalty: 150, publishedEach: 25, skelEach: -10, netWorthClamp: [-100, 300],
    ranks: [
      { below: 300, name: "Cadet" },
      { below: 600, name: "Line Pilot" },
      { below: 900, name: "Senior First Officer" },
      { below: 1200, name: "Base Captain" },
      { below: null, name: "Absolute Unit of the Skies" }
    ],
    stamps: [
      { flag: "gull", text: "GULL WHISPERER" },
      { flag: "ash", text: "STRANDED IN LISBON" },
      { flag: "philosopher", text: "DOCTOR OF PHILOSOPHY (ONBOARD)" },
      { flag: "chicken", text: "CHICKEN CUSTODIAN" },
      { flag: "famous", text: "TRENDED, BRIEFLY" }
    ],
    logbookMax: 5
  },

  events: [
    { id: "platinum_elsewhere", title: "PLATINUM ELSEWHERE", tier: 1, tags: ["any"], cast: { slot: "purser" },
      text: "14C is 'Platinum with a different airline' and wants 1A. {purser} looks at you.",
      choices: [
        { label: "Back {purser}", fx: { att: 1 }, roll: { p: 0.75 }, fail: { fx: { file: -10 } } },
        { label: "Flight-deck biscuit diplomacy", fx: { goodwill: -2, morale: 5 } },
        { label: "Explain in person", fx: { fatigue: 5 }, roll: { p: 0.7 }, ok: { fx: { morale: 10 } }, fail: { fx: { follow: { id: "viral", in: 0 } } } }
      ] },
    { id: "do_you_know_who", title: "DO YOU KNOW WHO I AM", tier: 1, tags: ["biz"],
      text: "A man holding the door asks if you know who he is. You do not, and the door is still open.",
      choices: [
        { label: "Wait for him", fx: { file: -5 }, roll: { p: 0.4 }, ok: { fx: { file: 15 }, log: "The CEO's brother-in-law." } },
        { label: "Close the door", fx: { file: 3, follow: { id: "vip_letter", in: 2 } } }
      ] },
    { id: "vip_letter", title: "FOUR PAGES, BOLD", tier: 2, tags: ["follow"],
      text: "His four-page letter names you twice in bold.",
      choices: [
        { label: "Rebut in writing", fx: { fatigue: 10 }, roll: { stat: "file" }, ok: { fx: { file: 5 } }, fail: { fx: { file: -10 } } },
        { label: "Apologise", fx: { morale: -10 } },
        { label: "Frame it", fx: { morale: 10, file: -5 } }
      ] },
    { id: "unruly_divert", title: "STAG PARTY OVER LYON", tier: 2, tags: ["party"], when: { seat: "CPT" },
      text: "A stag party ignores crew instructions over Lyon. Mostly it is the groom's fault.",
      choices: [
        { label: "Divert", fx: { fatigue: 15, home: -5, file: 5 }, rk: 2, kind: "m" },
        { label: "Continue, restraint kit ready", roll: { stat: "prof" }, ok: { fx: { morale: 10 }, rk: 2, kind: "m" }, fail: { fx: { file: -10 }, rk: 3, kind: "m" } }
      ] },
    { id: "unruly_fo", title: "STAG PARTY, CAPTAIN'S CALL", tier: 2, tags: ["party"], when: { seat: "FO" }, cast: { slot: "captain" },
      text: "The same stag party. {captain} ({type}) asks what you think.",
      choices: [
        { label: "Recommend diverting", fx: { fatigue: 15, att: 1 }, rk: 2, kind: "m" },
        { label: "\"Your call\"", fx: { morale: -10, att: -1 }, rk: 2, kind: "m" }
      ] },
    { id: "doctor_onboard", title: "IS THERE A DOCTOR", tier: 1, tags: ["any"],
      text: "\"Is there a doctor on board?\" Three answer. One is a doctor of philosophy.",
      choices: [
        { label: "Divert", fx: { fatigue: 12, home: -5, file: 5 }, rk: 1, kind: "m" },
        { label: "Trust the cardiologist", roll: { p: 0.85 }, ok: { fx: { morale: 10 } }, fail: { fx: { fatigue: 20 }, rk: 1, kind: "m" } },
        { label: "Let the philosopher reassure", req: { absMin: 3 }, fx: { morale: 10, flag: ["philosopher"] }, rk: 1, kind: "e" }
      ] },
    { id: "influencer", title: "A DAY IN THE LIFE", tier: 2, tags: ["biz", "layover"],
      text: "An influencer with 2M followers wants 'a day in the life'. The life is mostly a hotel corridor.",
      choices: [
        { label: "Allow after landing", fx: { morale: 5 }, roll: { stat: "file" }, ok: { fx: { file: 10 } }, fail: { fx: { file: -10, follow: { id: "viral", in: 0 } } } },
        { label: "Decline", fx: { morale: -3, follow: { id: "influencer_review", in: 1 } } }
      ] },
    { id: "influencer_review", title: "GIVING MORGUE", tier: 2, tags: ["follow"],
      text: "A 40-second video says your PA was 'giving morgue'.",
      choices: [
        { label: "Post a reply", fx: { morale: 10, file: -5, follow: { id: "viral", in: 0 } } },
        { label: "Ignore it", fx: { morale: -10 } },
        { label: "Ask comms", fx: { goodwill: -2, file: 5 } }
      ] },
    { id: "viral", title: "TRENDING", tier: 2, tags: ["follow"],
      text: "You are trending. The thumbnail decides whether you are a hero or a villain.",
      choices: [
        { label: "Lean in", fx: { morale: 15, file: -10, flag: ["famous"] } },
        { label: "Let comms handle it", fx: { file: 10, morale: -5 } },
        { label: "Delete your apps", fx: { morale: -10, home: 10 } }
      ] },
    { id: "clap_landing", title: "APPLAUSE, REGRETTABLE", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain" },
      text: "Passengers clap after a landing the flight data recorder will remember. {captain} is not clapping.",
      choices: [
        { label: "PA: \"That was the captain\"", fx: { morale: 10, att: -1 } },
        { label: "Bow at the door", fx: { morale: 10, fatigue: 3 } },
        { label: "Debrief it honestly", fx: { prof: 10 } }
      ] },
    { id: "peacock", title: "EMOTIONAL SUPPORT PEACOCK", tier: 3, tags: ["any"],
      text: "A passenger insists his peacock is an emotional support animal. The peacock has a boarding pass.",
      choices: [
        { label: "Accept with paperwork", fx: { morale: 10 }, rk: 1, kind: "e" },
        { label: "Refuse", fx: { file: 3, morale: -10 } },
        { label: "Let the purser decide", fx: { goodwill: -2, flag: ["peacock"] } }
      ] },
    { id: "pet_in_hold", title: "DOG IN THE HOLD", tier: 2, tags: ["sh"], when: { months: [5, 6, 7] },
      text: "There is a dog in the hold, it is 31 degrees, and the ATC slot is in 40 minutes.",
      choices: [
        { label: "Ground air, lose the slot", fx: { file: -5, morale: 10 } },
        { label: "Ask Ops for a new slot", roll: { stat: "goodwill" }, ok: { fx: { morale: 10 } }, fail: { fx: { goodwill: -2 } } },
        { label: "Depart now", fx: { morale: -15 } }
      ] },
    { id: "captain_monologuer", title: "TEN HOURS OF MOREAU", tier: 1, tags: ["lh"], when: { seat: "FO" }, cast: { slot: "captain", type: "monologuer" },
      text: "Ten hours with {captain}, a monologuer. The captain's tone sets the flight, and the tone is the tale of a boat.",
      choices: [
        { label: "Become the audience", fx: { fatigue: 10, att: 2 } },
        { label: "Set polite boundaries", fx: { prof: 10, att: -1 } },
        { label: "Put your headset on", fx: { fatigue: -10, att: -2 } }
      ] },
    { id: "captain_silent", title: "FOUR WORDS SINCE FRANKFURT", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain", type: "silent" },
      text: "{captain} has said four words since Frankfurt, and two of them were \"gear up\".",
      choices: [
        { label: "Enjoy the silence", fx: { fatigue: -10, att: 1 } },
        { label: "Make conversation", fx: { morale: -10, att: -1 } },
        { label: "Study the QRH", fx: { prof: 10 } }
      ] },
    { id: "captain_legend", title: "A LEGEND IN THE LEFT SEAT", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain", type: "legend" },
      text: "{captain} is a legend. The purser brings them the good biscuits unasked.",
      choices: [
        { label: "Ask for advice", fx: { prof: 10, att: 1 } },
        { label: "Ask about the command course", fx: { prep: 1, att: 1 } },
        { label: "Talk about yourself", fx: { morale: 5, att: -2 } }
      ] },
    { id: "captain_checker", title: "READ-BACK OF A READ-BACK", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain", type: "checker" },
      text: "{captain} corrects your read-back of a read-back.",
      choices: [
        { label: "SOP by the book", fx: { fatigue: 10, file: 5, att: 1 } },
        { label: "Push back on the nitpick", roll: { stat: "prof" }, ok: { fx: { morale: 10, att: 1 } }, fail: { fx: { file: -5, att: -2 } } },
        { label: "Grey-rock them", fx: { morale: -10 } }
      ] },
    { id: "you_set_tone", title: "YOU SET THE TONE", tier: 1, tags: ["any"], when: { seat: "CPT" }, cast: { slot: "fo" },
      text: "{fo} ({type}) is fresh from the Shuttle and terrified of you. You are now the captain whose tone sets the flight.",
      choices: [
        { label: "Relaxed", fx: { morale: 10, att: 1 } },
        { label: "Strict SOP", fx: { file: 5, att: -1 } },
        { label: "Walk them through the Innsbruck brief", fx: { prof: 5, att: 2 } }
      ] },
    { id: "cool_fo_karaoke", title: "SUSPICIOUSLY COOL FO", tier: 2, tags: ["layover"], cast: { slot: "fo", type: "cool" },
      text: "{fo} is cool. Suspiciously cool. They know a karaoke bar.",
      choices: [
        { label: "Go", fx: { morale: 12, fatigue: 10 }, roll: { p: 0.8 }, fail: { fx: { follow: { id: "viral", in: 0 } } } },
        { label: "Sleep", fx: { fatigue: -10, att: -1 } },
        { label: "Go \"for one\"", fx: { fatigue: 15, morale: 8, att: 1 } }
      ] },
    { id: "checklist_skip", title: "SKIP A CHECKLIST ITEM", tier: 2, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain" },
      text: "{captain} wants to skip a checklist item \"to save the slot\".",
      choices: [
        { label: "Challenge them", fx: { file: 5, att: -2 } },
        { label: "Drop a hint", roll: { stat: "prof" }, ok: { fx: { att: 1 } }, fail: { fx: { morale: -10 } } },
        { label: "Comply", fx: { skel: 3 } }
      ] },
    { id: "microsleep", title: "YOU JOLT AWAKE", tier: 1, tags: ["any"], when: { fatigue: [65, 100] },
      text: "You jolt awake, and the other pilot is reading the paper. Neither of you mentions the last four minutes.",
      choices: [
        { label: "Tell them, file fatigue report", fx: { fatigue: -10 }, rk: 2, kind: "m", own: true },
        { label: "Brief controlled rest next time", fx: { fatigue: -10, flag: ["controlled_rest"] } },
        { label: "Coffee, say nothing", fx: { fatigue: 5, skel: 3 } }
      ] },
    { id: "swap_xmas", title: "COVER MY CHRISTMAS", tier: 1, tags: ["any"], when: { months: [10, 11] }, cast: { slot: "captain" },
      text: "{captain} begs you to take their Christmas trip.",
      choices: [
        { label: "Take it", fx: { goodwill: 2, att: 2, home: -12 } },
        { label: "Refuse", fx: { goodwill: -1, att: -1 } },
        { label: "Ask them to cover yours", req: { att: [2, 2] }, fx: { flag: ["xmas_swap"], att: -1 } }
      ] },
    { id: "strike_ballot", title: "STRIKE BALLOT", tier: 2, tags: ["any"], when: { airline: "M" },
      text: "The union ballots for strike action over pensions.",
      choices: [
        { label: "Vote yes", fx: { goodwill: 2, follow: { id: "strike_day", in: 1 } } },
        { label: "Vote no", fx: { goodwill: -2 }, log: "The ballot is secret. Your face is not." },
        { label: "Abstain", fx: { morale: -10 } }
      ] },
    { id: "strike_day", title: "STRIKE DAY", tier: 2, tags: ["follow"],
      text: "Strike day. The strike fund covers part of the lost pay.",
      choices: [
        { label: "Picket with biscuits", fx: { cash: -800, goodwill: 2 }, roll: { p: 0.5 }, ok: { fx: { mod: { key: "payMult", v: 0.05, turns: 99 } } }, fail: { fx: { morale: -10 } } },
        { label: "Stay home", fx: { cash: -800, home: 10 } }
      ] },
    { id: "crew_meals", title: "BOTH HAVE THE FISH", tier: 2, tags: ["any"], cast: { slot: "captain" },
      text: "Pilots eat different meals by procedure, and you and {captain} both want the fish.",
      choices: [
        { label: "Take the pasta", fx: { morale: -5, att: 1 } },
        { label: "You both have the fish", roll: { p: 0.85 }, ok: { fx: { morale: 10 } }, fail: { fx: { fatigue: 15, file: -10 }, rk: 2, kind: "m", own: true } }
      ] },
    { id: "galley_prank", title: "RUBBER CHICKEN", tier: 2, tags: ["any"], cast: { slot: "purser" },
      text: "There is a rubber chicken in your flight bag. {purser} is looking elsewhere, loudly.",
      choices: [
        { label: "Retaliate", fx: { morale: 10, att: 1 } },
        { label: "Report it", fx: { file: 3, att: -2 } },
        { label: "Adopt it", fx: { morale: 5, flag: ["chicken"] } }
      ] },
    { id: "jumpseat_request", title: "JUMP SEAT REQUEST", tier: 1, tags: ["any"], when: { seat: "CPT" },
      text: "A commuter from another airline asks for your jump seat.",
      choices: [
        { label: "Accept", fx: { goodwill: 2, flag: ["jumpseat_friend"] } },
        { label: "Decline", fx: { goodwill: -2 } }
      ] },
    { id: "roster_change_2300", title: "YOUR ROSTER HAS CHANGED", tier: 1, tags: ["any"],
      text: "\"YOUR ROSTER HAS CHANGED\" arrives at 23:04 on a day off.",
      choices: [
        { label: "Read it", fx: { fatigue: 3, goodwill: 2 } },
        { label: "Leave it until 09:00", fx: { morale: 10 }, roll: { p: 0.7 }, fail: { fx: { fatigue: 12 } } }
      ] },
    { id: "annual_leave_bid", title: "SUMMER LEAVE BID", tier: 1, tags: ["any"], when: { months: [0] },
      text: "The summer leave bid goes by seniority. You got two weeks in November.",
      choices: [
        { label: "Swap with a parent", fx: { goodwill: 2, home: -10 } },
        { label: "Take November", fx: { morale: 10, home: -5 }, log: "Lanzarote is lovely in November." }
      ] },
    { id: "bird_strike", title: "PIGEON, SMUG", tier: 1, tags: ["sh"],
      text: "A pigeon, looking smug, meets the radome.",
      choices: [
        { label: "Return to stand", fx: { fatigue: 10 }, rk: 1, kind: "m" },
        { label: "Continue after checks", req: { seat: "CPT" }, rk: 1, kind: "m", roll: { stat: "prof" }, ok: { fx: { morale: 10 } }, fail: { fx: { file: -10, fatigue: 10 } } }
      ] },
    { id: "eng_fire_warning", title: "ENG 2 FIRE", tier: 2, tags: ["any"],
      text: "ENG 2 FIRE on climb-out. It is probably a sensor, and you do not find out by guessing.",
      choices: [
        { label: "Full drill and return", fx: { fatigue: 15, prof: 5, file: 5 }, rk: 2, kind: "m" },
        { label: "Nearest suitable: Bordeaux", fx: { fatigue: 12 }, rk: 2, kind: "m", roll: { p: 0.5 }, ok: { fx: { morale: 10 }, log: "Good hotel." }, fail: { fx: { fatigue: 5 } } }
      ] },
    { id: "min_fuel", title: "THE FUEL LEAGUE TABLE", tier: 1, tags: ["any"],
      text: "The fuel office emails your extra-fuel league table. You are an outlier.",
      choices: [
        { label: "Keep carrying extra", fx: { file: -5, flag: ["fuel_outlier"] } },
        { label: "Take the minimum", fx: { file: 5 }, roll: { p: 0.6 }, fail: { fx: { follow: { id: "holding_pattern", in: 0 } } } }
      ] },
    { id: "holding_pattern", title: "HOLDING AT THE HUB", tier: 2, tags: ["follow"],
      text: "You are holding at the hub with fuel at the planned minimum.",
      choices: [
        { label: "Declare MINIMUM FUEL, divert", fx: { fatigue: 12, home: -5 }, rk: 1, kind: "m" },
        { label: "One more lap", roll: { p: 0.6 }, ok: { fx: { fatigue: 10, home: -5 }, rk: 1, kind: "m", log: "Minimum fuel call logged." }, fail: { fx: { file: -15, morale: -10 }, rk: 3, kind: "m", own: true, log: "MAYDAY FUEL." } }
      ] },
    { id: "discretion", title: "COMMANDER'S DISCRETION", tier: 1, tags: ["any"], when: { seat: "CPT" }, cast: { slot: "crewing" },
      text: "{crewing} asks for commander's discretion: two more hours.",
      choices: [
        { label: "Extend after consulting crew", fx: { fatigue: 15, att: 1 }, rk: 1, kind: "m" },
        { label: "Refuse", fx: { fatigue: -10, att: -1 } }
      ] },
    { id: "discretion_fo", title: "TWO MORE HOURS", tier: 1, tags: ["any"], when: { seat: "FO" }, cast: { slot: "captain" },
      text: "{captain} asks how you feel about two more hours.",
      choices: [
        { label: "\"Fine\"", fx: { fatigue: 15 }, rk: 1, kind: "m" },
        { label: "\"I'm fatigued\"", fx: { fatigue: -10, att: 1 } }
      ] },
    { id: "atc_strike", title: "FRENCH ATC STRIKE", tier: 1, tags: ["sh"], when: { months: [2, 3, 4, 5, 6] },
      text: "French ATC is on strike. You are overflying France, or rather you are not.",
      choices: [
        { label: "Comedy PA", fx: { morale: 10, fatigue: 5 } },
        { label: "Reroute via the Alps", fx: { fatigue: 12 } },
        { label: "Cancel", fx: { home: 10, file: -3 } }
      ] },
    { id: "deicing_queue", title: "14TH IN THE DE-ICE QUEUE", tier: 1, tags: ["winter"],
      text: "You are 14th in the de-icing queue with 1 h 50 of duty left.",
      choices: [
        { label: "Wait", roll: { p: 0.5 }, ok: { fx: { morale: 5 } }, fail: { fx: { fatigue: 12 }, rk: 1, kind: "m" } },
        { label: "Cancel and nightstop", fx: { home: -10, morale: 5 } }
      ] },
    { id: "crosswind", title: "GUSTING 33", tier: 2, tags: ["any"],
      text: "The wind gusts to 33 kt against a company limit of 35, and planespotters are streaming.",
      choices: [
        { label: "Go around and divert", fx: { fatigue: 10, prof: 5, file: 10 }, rk: 1, kind: "m", log: "Training sends: nice decision." },
        { label: "Land it", roll: { stat: "prof" }, ok: { fx: { morale: 10 } }, fail: { fx: { file: -10, fatigue: 10 }, rk: 2, kind: "m" } }
      ] },
    { id: "laser", title: "GREEN LASER", tier: 1, tags: ["sh"],
      text: "A green laser hits the cockpit on short final.",
      choices: [
        { label: "Full report and police statement", fx: { fatigue: 12, file: 5 }, rk: 1, kind: "m" },
        { label: "Shrug it off", fx: { skel: 3, morale: 3 } }
      ] },
    { id: "mel_christmas_tree", title: "MEL CHRISTMAS TREE", tier: 1, tags: ["any"],
      text: "The aircraft arrives with 11 deferred defects, and the MEL says it can go. The 12th is the APU, at a hot outstation.",
      choices: [
        { label: "Accept it", fx: { morale: -10 } },
        { label: "Refuse the 12th defect", fx: { file: 5, fatigue: 10 }, rk: 1, kind: "m" }
      ] },
    { id: "diversion_no_handling", title: "NO HANDLING AGENT", tier: 2, tags: ["any"], when: { seat: "CPT" }, cast: { slot: "purser" },
      text: "You have diverted to a field where the airline has no handling, and 180 people need hotels.",
      choices: [
        { label: "Use your own credit card", fx: { cash: -9000, mod: { key: "cashPerRoster", v: 3000, turns: 3 } } },
        { label: "{purser} sorts it out", fx: { att: 1, goodwill: 2, fatigue: 10 } }
      ] },
    { id: "airac_midnight", title: "AIRAC AT MIDNIGHT", tier: 2, tags: ["lh"],
      text: "The navigation database expires at 00:00 UTC, mid-flight.",
      choices: [
        { label: "Cross-check with the other pilot", fx: { prof: 10, fatigue: 3 } },
        { label: "Trust the engineer", roll: { p: 0.8 }, fail: { fx: { file: -5, morale: -10 }, rk: 1, kind: "m", log: "A navaid moved 400 m." } }
      ] },
    { id: "left_licence_home", title: "LICENCE IN YESTERDAY'S SHIRT", tier: 1, tags: ["any"], cast: { slot: "crewing" },
      text: "Your licence is in yesterday's shirt.",
      choices: [
        { label: "Taxi home", fx: { cash: -90, fatigue: 10 } },
        { label: "Ask {crewing} for Reserve", fx: { goodwill: -2, att: -1 } },
        { label: "Fly without it", req: { never: true }, fx: { flag: ["no_such_option"] } }
      ] },
    { id: "ash_cloud", title: "ASH CLOUD", tier: 3, tags: ["any"], once: true, weight: 0.3,
      text: "A volcano closes European airspace for 6 days, and you are in Lisbon.",
      choices: [
        { label: "Enjoy it", fx: { morale: 12, home: -8 } },
        { label: "Take the heroic train home", fx: { cash: -600, home: 10 } },
        { label: "Volunteer for repositioning", fx: { cash: 900, file: 5, fatigue: 10 } }
      ] },
    { id: "seagull_flightdeck", title: "SEAGULL ON THE FLIGHT DECK", tier: 3, tags: ["sh"], weight: 0.3,
      text: "A seagull has entered the flight deck in Palma and has opinions.",
      choices: [
        { label: "Shoo it", fx: { fatigue: 10 }, rk: 1, kind: "e" },
        { label: "Name it", fx: { morale: 10, flag: ["gull"] } },
        { label: "Hand it the QRH", roll: { p: 0.3 }, ok: { fx: { published: 1 } }, fail: { fx: { morale: -5 }, rk: 1, kind: "e" } }
      ] },
    { id: "gulf_offer", title: "TAX-FREE, WITH VILLA", tier: 2, tags: ["any"], when: { hours: [5000, 999999] }, once: true, weight: 25,
      text: "A Gulf carrier offers tax-free pay and a villa.",
      choices: [
        { label: "Take it seriously", fx: { flag: ["gulf_offer"] } },
        { label: "Use it as leverage", roll: { stat: "file" }, ok: { fx: { file: 10, goodwill: 2 } }, fail: { fx: { file: -10 } } },
        { label: "Delete it", fx: { morale: 10 } }
      ] },
    { id: "ccq_offer", title: "VOLUNTEERS FOR CCQ", tier: 2, tags: ["any"], when: { airline: "M" }, once: true, weight: 1,
      text: "Training wants volunteers for cross-crew qualification. A320 to A350 in about eight days.",
      choices: [
        { label: "Volunteer", fx: { fatigue: 10, flag: ["ccq"] } },
        { label: "Not now", fx: { goodwill: 2 } }
      ] },
    { id: "fatigue_call", title: "UNFIT, 80% SURE", tier: 1, tags: ["any"], when: { fatigue: [80, 100] },
      text: "You are not fit to fly. You are 80% sure.",
      choices: [
        { label: "Call fatigued", fx: { fatigue: -30 }, rk: 1, kind: "m", roll: { p: 0.5 }, fail: { fx: { cash: -700 }, log: "Your airline docks it." } },
        { label: "Fly", fx: { fatigue: 10 }, roll: { p: 0.75 }, fail: { fx: { skel: 3 }, rk: 2, kind: "m", own: true } },
        { label: "Call in sick", fx: { fatigue: -25, skel: 1 } }
      ] },
    { id: "sim_check", title: "OPC: ENGINE FIRE AT V1", tier: 1, tags: ["any"], scheduled: true, cast: { slot: "examiner" },
      text: "OPC with {examiner}: an engine fire at V1, at 03:00 on your body clock.",
      choices: [
        { label: "Study the night before", fx: { fatigue: 10, home: -5 }, roll: { stat: "prof", mod: 10 },
          ok: { fx: { set: { simFails: 0 }, file: 5 } }, fail: { fx: { simFails: 1, file: -10, follow: { id: "sim_retest", in: 1 } } } },
        { label: "Wing it", roll: { stat: "prof" },
          ok: { fx: { set: { simFails: 0 }, file: 5 } }, fail: { fx: { simFails: 1, file: -10, follow: { id: "sim_retest", in: 1 } } } },
        { label: "Biscuits for the examiner", req: { absMin: 2 }, fx: { goodwill: -1, att: 1 }, roll: { stat: "prof" },
          ok: { fx: { set: { simFails: 0 }, file: 5 } }, fail: { fx: { simFails: 1, file: -10, follow: { id: "sim_retest", in: 1 } }, log: "They eat them and fail your go-around anyway." } }
      ] },
    { id: "sim_retest", title: "THE RETEST", tier: 1, tags: ["follow"], cast: { slot: "examiner" },
      text: "The retest. {examiner} says \"interesting\".",
      choices: [
        { label: "Study", fx: { fatigue: 10 }, roll: { stat: "prof", mod: 15 }, ok: { fx: { set: { simFails: 0 }, file: 5 } }, fail: { fx: { simFails: 1 } } },
        { label: "Ask {examiner} for advice first", fx: { att: 1 }, roll: { stat: "prof", mod: 5 }, ok: { fx: { set: { simFails: 0 } } }, fail: { fx: { simFails: 1 } } }
      ] },
    { id: "medical", title: "CLASS 1 RENEWAL", tier: 1, tags: ["any"], scheduled: true,
      text: "Class 1 renewal. The doctor asks about your back, your sleep and how things are.",
      choices: [
        { label: "Disclose everything", fx: { health: 15, unflag: ["med_concealed"] }, roll: { stat: "health" }, fail: { fx: { mod: { key: "payMult", v: -0.4, turns: 2 } }, log: "Temporarily unfit. Sick pay." } },
        { label: "Talk to peer support, then disclose", fx: { health: 10, morale: 10, home: 5, unflag: ["med_concealed"] } },
        { label: "Leave things out", fx: { flag: ["med_concealed"] } }
      ] },
    { id: "line_check", title: "JUMP SEAT, JUST OBSERVING", tier: 1, tags: ["any"], cooldown: 5, cast: { slot: "examiner" },
      text: "{examiner} sits in the jump seat, \"just observing\".",
      choices: [
        { label: "Fly naturally", roll: { stat: "prof" }, ok: { fx: { file: 10 } }, fail: { fx: { file: -5, prof: 5 } } },
        { label: "SOP theatre", fx: { fatigue: 10, file: 5 } },
        { label: "Small talk", roll: { stat: "att" }, ok: { fx: { att: 1, file: 5 } }, fail: { fx: { att: -1 } } }
      ] },
    { id: "crew_dinner", title: "ANOTHER ROUND AT 01:30", tier: 1, tags: ["layover"], cast: { slot: "purser" },
      text: "Crew dinner, with report at 07:00. {purser} orders another round at 01:30.",
      choices: [
        { label: "Juice and bed", fx: { fatigue: -10, att: -1 } },
        { label: "Stay, call in unfit at 06:00", fx: { cash: -1000, morale: -5 } },
        { label: "Stay and fly anyway", req: { never: true }, fx: { flag: ["no_such_option"] } }
      ] },
    { id: "boss", title: "THE STAGE-END BOARD", tier: 1, tags: ["any"], scheduled: true, cast: { slot: "examiner" },
      text: "The stage-end board. Pick the application this stage was for.",
      choices: [
        { label: "Apply: {to}", fx: { flag: ["track:{to}"], follow: { id: "boss_test", in: 0 } } },
        { label: "Don't apply this time", fx: { morale: 10, fatigue: -10 } }
      ] },
    { id: "boss_test", title: "TWO DAYS, THREE SIMS", tier: 1, tags: ["follow"], cast: { slot: "examiner" },
      text: "The board: two days, three sim sessions and {examiner}.",
      choices: [
        { label: "Give it everything", fx: { fatigue: 15 }, roll: { stat: "boss" }, ok: { fx: { flag: ["boss_ok:{track}"] } }, fail: { fx: { flag: ["boss_retry"], morale: -10 } } },
        { label: "Sleep first, then go", fx: { fatigue: -10 }, roll: { stat: "boss", mod: -10 }, ok: { fx: { flag: ["boss_ok:{track}"] } }, fail: { fx: { flag: ["boss_retry"], morale: -10 } } }
      ] },
    { id: "hotel_fire_alarm", title: "FIRE ALARM, 03:10", tier: 1, tags: ["layover"], cast: { slot: "purser" },
      text: "A fire alarm at 03:10. Forty crew stand in pyjamas in a car park with {purser}.",
      choices: [
        { label: "Help the hotel staff", fx: { fatigue: 10, goodwill: 2 } },
        { label: "Call home from the car park", fx: { home: 10, fatigue: 6 } },
        { label: "Sleep in the crew bus", fx: { fatigue: -10, att: -1 } }
      ] },
    { id: "jetlag_ramen", title: "WIDE AWAKE AT 03:00", tier: 1, tags: ["asia", "us"],
      text: "You are wide awake at 03:00 local time. The ramen shop is open.",
      choices: [
        { label: "24-hour ramen", fx: { morale: 10, health: -3 } },
        { label: "Melatonin and blackout blinds", fx: { fatigue: -10 } },
        { label: "Call home (dinner time)", fx: { home: 10, fatigue: 5 } }
      ] },
    { id: "hotel_lockdown", title: "THE SECURITY BRIEF", tier: 2, tags: ["lockdown"],
      text: "The security brief: the hotel, the gym, and the hotel.",
      choices: [
        { label: "Gym every day", fx: { health: 10, morale: -3 } },
        { label: "Crew-room cinema", fx: { goodwill: 2, morale: 5 } },
        { label: "Audiobook", fx: { prof: 10 } }
      ] },
    { id: "local_guide", title: "CAPTAIN JOE", tier: 3, tags: ["lh", "layover"],
      text: "A man called \"Captain Joe\" offers to show you the real city. He is not a captain.",
      choices: [
        { label: "Go", roll: { p: 0.5 }, ok: { fx: { morale: 15 } }, fail: { fx: { cash: -300, fatigue: 10 } } },
        { label: "Decline", fx: { fatigue: -10 } }
      ] },
    { id: "berth_fart", title: "ABOVE 2A", tier: 3, tags: ["berth"], weight: 12, when: { fatigue: [40, 100] },
      text: "Above 2A, in the crew bunk, your digestion files its own report. The first-class cabin is directly below.",
      choices: [
        { label: "Hold it until landfall", fx: { fatigue: 12 } },
        { label: "Release, trust the insulation", fx: { fatigue: -15 }, roll: { p: 0.5 }, fail: { fx: { morale: -5, flag: ["berth"], follow: { id: "berth_letter", in: 2 } }, rk: 1, kind: "e", own: true } },
        { label: "Earplugs, sleep through it", req: { items: ["earplugs"] }, fx: { fatigue: -15 } }
      ] },
    { id: "berth_letter", title: "A LOW RUMBLE, RECURRING", tier: 3, tags: ["follow"],
      text: "2A writes about \"a low rumble from the ceiling, recurring\".",
      choices: [
        { label: "Report it honestly", fx: { file: 5, morale: -10 }, roll: { p: 0.5 }, ok: { fx: { published: 1 } } },
        { label: "Blame turbulence", fx: { skel: 1 } },
        { label: "Send 2A some fruit", fx: { cash: -80, morale: 10 } }
      ] },
    { id: "rest_seat", title: "7K HAS A PHONE", tier: 3, tags: ["berth"], once: true,
      text: "Your rest seat is a curtained business-class seat, and 7K is photographing you asleep.",
      choices: [
        { label: "Wave", fx: { morale: 10, follow: { id: "viral", in: 0 } } },
        { label: "Pretend to be a passenger", fx: { fatigue: -10 } },
        { label: "Move to the galley", fx: { fatigue: 10, goodwill: 2 } }
      ] },
    { id: "what_day_is_it", title: "IT IS TUESDAY. IT IS SATURDAY.", tier: 1, tags: ["any"], when: { fatigue: [70, 100] },
      text: "You tell the cabin it is Tuesday. It is Saturday, and you have missed something at home.",
      choices: [
        { label: "Apologise with flowers", fx: { cash: -60, home: -10 } },
        { label: "Pretend you knew", fx: { home: -15 } },
        { label: "Buy a weekday pill organiser", fx: { morale: 10, flag: ["organiser"] } }
      ] },
    { id: "missed_birthday", title: "DAY 3 IS A BIRTHDAY", tier: 1, tags: ["any"], when: { slots: [0, 2], partner: ["partnered"] },
      text: "Your partner's birthday is on day 3 of the trip.",
      choices: [
        { label: "Swap the trip", fx: { goodwill: -2, home: 5 } },
        { label: "Video call from the hotel", fx: { home: -10 } },
        { label: "Courier the big gift", fx: { cash: -500, home: -3 } }
      ] },
    { id: "boiler", title: "THE BOILER DIES", tier: 1, tags: ["any"], when: { months: [10, 11, 0, 1] },
      text: "The boiler dies. It is January in spirit.",
      choices: [
        { label: "Pay now", fx: { cash: -2200 } },
        { label: "Cold showers", fx: { health: -5, morale: -10 } },
        { label: "Ask your parents", fx: { morale: -10, home: 5 } }
      ] },
    { id: "partner_job", title: "A JOB IN LISBON", tier: 2, tags: ["any"], when: { stageMin: 2, partner: ["partnered"] },
      text: "Your partner is offered a job in Lisbon.",
      choices: [
        { label: "Move and commute", fx: { flag: ["commuter"], home: 12 } },
        { label: "Ask them to decline", fx: { home: -15 } },
        { label: "Go long-distance", fx: { mod: { key: "homePerRoster", v: -6, turns: 5 }, morale: 5 } }
      ] },
    { id: "low_month", title: "A LOW MONTH", tier: 1, tags: ["follow"],
      text: "It has been a low month. The peer support line is staffed by pilots.",
      choices: [
        { label: "Talk to peer support", fx: { morale: 15, home: 5 } },
        { label: "Take a month of leave", fx: { mod: { key: "payMult", v: -0.5, turns: 1 }, morale: 20, home: 10 } },
        { label: "Push through", fx: { morale: -5, fatigue: 10 } }
      ] },
    { id: "please_elaborate", title: "PLEASE ELABORATE", tier: 1, tags: ["follow"],
      text: "Safety would like you to elaborate on \"NIL FURTHER.\"",
      choices: [
        { label: "Elaborate", fx: { fatigue: 10, file: 3 } },
        { label: "Reply \"See above\"", fx: { file: -10 } }
      ] },
    { id: "skeleton_surfaces", title: "AN EVENT FROM 14 MONTHS AGO", tier: 1, tags: ["follow"],
      text: "Safety would like to discuss an event from 14 months ago.",
      choices: [
        { label: "Confess", fx: { morale: -10, set: { skel: 0 } } },
        { label: "Stonewall", roll: { stat: "file" }, ok: { fx: { morale: -10 } }, fail: { fx: { file: -25 } } }
      ] },
    { id: "retirement_plan", title: "THE BROCHURE HAS A SAILBOAT", tier: 1, tags: ["any"], when: { stageMin: 5 }, once: true, weight: 20,
      text: "The pension office brochure has a sailboat on it.",
      choices: [
        { label: "Top up your pension", fx: { cash: -5000, flag: ["pension"] } },
        { label: "Buy the actual boat", fx: { cash: -15000, morale: 15, flag: ["boat"] } },
        { label: "Plan to retire at 60", fx: { flag: ["early"] } }
      ] },
    { id: "last_line_check", title: "YOUR LAST LINE CHECK", tier: 1, tags: ["any"], scheduled: true, cast: { slot: "examiner" },
      text: "Your last line check, with {examiner} in the jump seat. Afterwards you read the names of everyone you flew with.",
      choices: [
        { label: "Fly it by the book", fx: { file: 10, flag: ["clean_finish"] } },
        { label: "Make one last PA", fx: { morale: 15, flag: ["last_pa"] } },
        { label: "Let the FO land it", fx: { goodwill: 2, morale: 10, flag: ["handed_over"] } }
      ] },
    { id: "downturn", title: "DOWNTURN, FURLOUGH", tier: 2, tags: ["skip"], weight: 1,
      text: "A downturn, and junior pilots are furloughed.",
      choices: [
        { label: "Take unpaid leave", fx: { cash: -8000, home: 15 } },
        { label: "Go part-time", fx: { cash: -4000, fatigue: -10 } },
        { label: "Hang on", roll: { stat: "coSen", mod: 30 }, fail: { fx: { cash: -6000, morale: -15 } } }
      ] },
    { id: "kid_news", title: "TWO LINES ON A TEST", tier: 1, tags: ["skip"], when: { partner: ["partnered"] },
      text: "Two lines on a test.",
      choices: [
        { label: "Celebrate", fx: { kids: 1, home: 15 } },
        { label: "Celebrate, bid part-time later", fx: { kids: 1, home: 20, mod: { key: "popAdj", v: -20, turns: 5 } } }
      ] },
    { id: "wedding", title: "ARE WE DOING THIS", tier: 1, tags: ["skip"], when: { partner: ["partnered"] }, once: true,
      text: "Your partner says, \"So, are we doing this?\"",
      choices: [
        { label: "A big wedding", fx: { cash: -25000, home: 20 } },
        { label: "Registry office and a pub", fx: { cash: -2000, home: 10 } },
        { label: "\"After the next upgrade\"", fx: { home: -15 } }
      ] },
    { id: "flat_or_rent", title: "PILOTS ARE LOW RISK", tier: 1, tags: ["skip"], once: true,
      text: "The bank says pilots are \"low risk\".",
      choices: [
        { label: "Buy a flat (EUR 20,000 deposit, EUR 200,000 mortgage)", req: { cash: [20000, 999999] }, fx: { debt: 200000, cash: -20000, home: 10, flag: ["owner"] } },
        { label: "Keep renting", fx: { cash: 5000, morale: -5 } }
      ] }
  ],

  sources: {
    platinum_elsewhere: "F", captain_monologuer: "F", you_set_tone: "F", cool_fo_karaoke: "F", berth_fart: "F,R",
    what_day_is_it: "F", unruly_divert: "R", doctor_onboard: "R", microsleep: "R", fatigue_call: "R", ash_cloud: "R",
    strike_ballot: "R", strike_day: "R", crew_meals: "R", atc_strike: "R", laser: "R", discretion: "R", crew_dinner: "R",
    medical: "R", sim_check: "R", rest_seat: "R", ccq_offer: "R", low_month: "R", pet_in_hold: "R"
  },

  endings: [
    { id: "grounded", kind: "fail", order: 1, name: "Grounded", trigger: "health <= 0, or surfaced concealment",
      verdict: "Your medical is suspended. Your houseplants report record attention.",
      verdictConcealed: "Non-disclosure is a licence offence." },
    { id: "grounded_insured", kind: "fail", order: 1, name: "Grounded, Insured", trigger: "as grounded, with insurance",
      verdict: "Unfit to fly, fit to invoice. 80,000 euros and a fruit basket.",
      verdictConcealed: "Non-disclosure is a licence offence. The insurer sends a fruit basket anyway." },
    { id: "burnout", kind: "fail", order: 2, name: "Burnout", trigger: "morale <= 0",
      verdict: "You resigned by PA. The passengers clapped. You run a cafe called Final Approach." },
    { id: "bankrupt", kind: "fail", order: 3, name: "Bankrupt", trigger: "cash < -15000",
      verdict: "The bank repossessed your flight bag. The wheels still don't work." },
    { id: "fired", kind: "fail", order: 4, name: "Fired", trigger: "file <= 0 or simFails >= 2",
      verdict: "Your badge no longer opens the crew room. It never opened the good biscuits." },
    { id: "ghost", kind: "fail", order: 5, name: "Ghost", trigger: "home <= 0 while single or divorced",
      verdict: "Reception knows your name. Nobody else does." },

    { id: "gulf", kind: "end", priority: 10, name: "Tax-Free Villa", trigger: "took gulf",
      verdict: "Tax-free, a villa, sand in the FMS. You send Crewing a postcard, and they roster it for Christmas." },
    { id: "legend", kind: "end", priority: 9, name: "Four Stripes Legend", trigger: "M-LH-CPT, home >= 60, health >= 50, not quit",
      verdict: "Four stripes, one marriage, both knees. The junior FOs fight to fly with you." },
    { id: "required_reading", kind: "end", priority: 8, name: "Required Reading", trigger: "published >= 4, file >= 70",
      verdict: "Your report on the haunted lavatory is now taught at three airlines." },
    { id: "lh_marriage", kind: "end", priority: 7, name: "The Long-Haul Marriage", trigger: "M-LH-CPT and (home < 40 or divorced), not quit",
      verdict: "61 sunrises over the Atlantic this year, and none over breakfast." },
    { id: "senior_fo", kind: "end", priority: 6, name: "Senior FO, Every Cape Town", trigger: "M-LH-FO, catSen >= 70, morale >= 60, not quit",
      verdict: "You never got the fourth stripe. You did get every Cape Town in February for nineteen years." },
    { id: "dusseldorf", kind: "end", priority: 5, name: "Command, Dusseldorf", trigger: "seat CPT, fleet SH, not quit",
      verdict: "Command at last. Your kingdom is 180 seats and a 25-minute turnaround." },
    { id: "lifer", kind: "end", priority: 4, name: "Shuttle Lifer", trigger: "airline X, not quit",
      verdict: "Loyal to the Shuttle. They named a crew-room mug after you. It's chipped." },
    { id: "dead_inside", kind: "end", priority: 3, name: "Solvent, Dead Inside", trigger: "netWorth >= 400000, morale < 35",
      verdict: "Mortgage paid. Pension maxed. You check the roster on holiday." },
    { id: "happily_grounded", kind: "end", priority: 2, name: "Happily Grounded", trigger: "quit, home >= 60",
      verdict: "You learned what day it is. It's Sunday. It has always been Sunday." },
    { id: "still_flying", kind: "end", priority: 1, name: "Still Flying", trigger: "otherwise",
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
    { id: "debt_zero", name: "Debt Zero", blurb: "End with no debt and 250,000 euros of net worth. The loan officer weeps.", goal: { debt: 0, netWorthMin: 250000 } },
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
      start: { age: 28, debt: 60000, cash: 500, prof: 65, hours: 1500, flags: { atpl: 1 } }, rules: { reserveQuietP: 0.1 } },
    { id: "secondcareer", name: "Second Career", blurb: "Eleven years of other work, and a loan to match.", perk: "Debt interest 0.25%.", flaw: "Shorter skips.",
      start: { age: 38, debt: 90000, cash: 40000, prof: 50 }, rules: { interest: 0.0025 } },
    { id: "dynasty", name: "Pilot Family", blurb: "Three generations of captains. The pressure is also hereditary.", perk: "Bid odds +0.10.", flaw: "Boss rolls -10.",
      locked: true, unlockHint: "Finish a run as any captain.",
      start: { age: 25, debt: 80000, goodwill: 4, file: 60 }, rules: { bidP: 0.1, bossP: -10 } },
    { id: "returner", name: "Returner", blurb: "You were fired once. Aviation is a small village with a long memory.", perk: "Extra hours.", flaw: "A line check each stage.",
      locked: true, unlockHint: "Get fired.",
      start: { age: 35, file: 30, hours: 3000, coSen: 30 }, rules: { stageLineCheck: true } },
    { id: "gulfreturnee", name: "Gulf Returnee", blurb: "You came back from the sand with savings and some opinions.", perk: "Cash.", flaw: "Home 30.",
      locked: true, unlockHint: "Take the Gulf offer.",
      start: { age: 45, cash: 200000, hours: 9000, home: 30, position: "M-SH-FO", stage: 2 }, rules: {} }
  ],

  traits: [
    { id: "sleeper", kind: "perk", name: "Sleeps Anywhere", blurb: "Crash threshold +10. You can sleep on a luggage trolley." },
    { id: "iron", kind: "perk", name: "Iron Constitution", blurb: "Health loss x0.7. The doctor is jealous." },
    { id: "unionrep", kind: "perk", name: "Union Rep", blurb: "Goodwill +1 per stage. You know where the bodies, and the biscuits, are buried." },
    { id: "spreadsheet", kind: "perk", name: "Spreadsheet Brain", blurb: "See exact bid odds. Crewing hates you for it." },
    { id: "silver", kind: "perk", name: "Silver Tongue", blurb: "Creative reports +20. The Chief Pilot is mildly charmed." },
    { id: "airbuslifer", kind: "perk", name: "Airbus Lifer", blurb: "Starts with CCQ. Type changes now take eight days." },
    { id: "lightsleeper", kind: "quirk", name: "Light Sleeper", blurb: "Crash threshold -10. The hotel corridor is a concert hall." },
    { id: "gourmand", kind: "quirk", name: "Gourmand", blurb: "Layover awards cost 200 and give morale +3. Worth it." },
    { id: "dog", kind: "quirk", name: "Has a Dog", blurb: "Home -1, morale +1 per roster. The dog loves you either way." },
    { id: "commuter", kind: "quirk", name: "Commuter", blurb: "Bills +300, fatigue +6 per roster. You live three countries away." },
    { id: "overexplainer", kind: "quirk", name: "Over-Explainer", blurb: "Thorough reports cost F +3 and give FI +1 more. Footnotes included." }
  ],

  items: [
    { id: "headset", name: "Noise-Cancelling Headset", price: 900, blurb: "Long-haul lines Fat -3. You can now hear nothing, in comfort." },
    { id: "curtains", name: "Blackout Curtains", price: 150, blurb: "Crash threshold +10. Night is whatever you say." },
    { id: "insurance", name: "Loss-of-Licence Insurance", price: 0, monthly: 120, blurb: "Grounded becomes grounded-insured. Also covers fruit baskets." },
    { id: "espresso", name: "Espresso Machine", price: 600, blurb: "F -2 per roster; HP -1 every third roster. A fair trade." },
    { id: "counselling", name: "Couples Counselling", price: 0, monthly: 200, blurb: "Home decay x0.6. Includes a plant." },
    { id: "earplugs", name: "Earplugs and Eye Mask", price: 12, blurb: "Unlocks berth choices. The cheapest item in the shop." },
    { id: "porsche", name: "Second-Hand Porsche", price: 18000, blurb: "MO +15 once, then +1 per roster; HM -5 once. It is also very low." },
    { id: "wheelie", name: "Wheelie Flight Bag", price: 300, blurb: "MO +1 per roster. The wheels work." }
  ],

  strings: {
    awardReserve: "AWARDED: RESERVE. CONGRATULATIONS ON YOUR FLEXIBILITY. FAIRNESS POINTS +1.",
    ftlBlocked: "CREWING REGRETS YOU ARE LEGALLY TOO TIRED TO EXPLOIT.",
    atplThaw: "YOUR LICENCE HAS THAWED. NO CAPTAIN VACANCIES DETECTED.",
    crash: "SLEPT 19 H. DAY OF WEEK: UNKNOWN.",
    divorce: "The Settlement.",
    conversion: "3 months, 9 sim sessions and a training captain who says 'interesting'.",
    junior: "You are No. 1,412 of 1,430.",
    mainframe: "THE MAINFRAME IS NOT THAT KIND OF GAME.",
    flashOnCourse: "Y+10: upgraded.",
    badges: { likely: "LIKELY", even: "EVEN", longShot: "LONG SHOT", dreamOn: "DREAM ON" }
  }
};

typeof module === "object" ? (module.exports = PILOT_CONTENT) : (globalThis.PILOT_CONTENT = PILOT_CONTENT);
