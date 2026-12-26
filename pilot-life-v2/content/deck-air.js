/* Pilot Life v2 air deck: the outbound flight. Passengers, crew and incidents. Data only.
   Cards with the captain role are FO-only (the pilot is the captain at level captain); captain-level cards use fo or purser. */
(function () {
  const FO_LEVELS = ["sister", "short", "long"];
  const SHORT_LEVELS = ["sister", "short", "captain"];
  const DECK = [
    { id: "air_platinum", beat: "air", title: "PLATINUM ELSEWHERE", cast: "purser", abs: 1,
      text: "14C is Platinum with a different airline and would like 1A. {purser.name} looks at the flight deck.",
      options: [
        { label: "Back {purser.name}", fx: { file: -4, friends: 3, regard: { purser: 2 } },
          out: "14C stays in 14C and writes to head office from there. {purser.name} remembers this at Christmas." },
        { label: "Explain in person", fx: { rest: -4, morale: 6 },
          out: "You explain, slowly, that this is a different airline. 14C, astonished, sits down." },
        { label: "Send 14C the flight-deck chocolates", fx: { morale: -4, file: 4, regard: { purser: -1 } },
          out: "14C eats the chocolates in 14C. The cabin crew have noted who rewards what." }
      ] },

    { id: "air_door", beat: "air", title: "DO YOU KNOW WHO I AM",
      text: "A man in the jet bridge asks if you know who he is. You do not, and the door is still open.",
      options: [
        { label: "Wait for him", fx: { file: -5, morale: 3 },
          out: "He is a man who holds doors. The departure is four minutes late, and the slot is gone." },
        { label: "Close the door", fx: { file: 2, career: 6, morale: -2, plant: { card: "skel_vip_letter", in: [1, 3] } },
          out: "The door closes on time. Through the window, he writes down the registration." }
      ] },

    { id: "air_stag_fo", beat: "air", title: "STAG PARTY OVER LYON", cast: "captain", when: { level: FO_LEVELS },
      text: "A stag party is ignoring crew instructions over Lyon. Mostly it is the groom, who is wearing a veil. {captain.name} asks what you think.",
      options: [
        { label: "Recommend diverting", fx: { rest: -8, file: 5, home: -3, regard: { captain: 1 } },
          out: "{captain.name} agrees and diverts. The groom shakes your hand on the way to the police car." },
        { label: "Back whatever the captain decides", fx: { morale: -5, career: 8, regard: { captain: 2 } },
          out: "{captain.name} diverts anyway and tells the fleet office you were \"solid\". In the debrief they add, \"Next time, have a view.\"" },
        { label: "Have the purser move the groom and close the bar", fx: { friends: 4, morale: 3, file: -5 },
          out: "The groom spends the rest of the flight in 32C with a cup of water and his veil. Safety asks later why nobody diverted." }
      ] },

    { id: "air_stag_cpt", beat: "air", title: "STAG PARTY OVER LYON", cast: "purser", when: { level: ["captain"] },
      text: "A stag party is ignoring crew instructions over Lyon. {purser.name} wants to know if you are diverting, and has the restraint kit in the other hand.",
      options: [
        { label: "Divert to Lyon", fx: { rest: -8, home: -4, file: 5 },
          out: "The police meet you in Lyon. The groom leaves with them, still in the veil." },
        { label: "Continue, restraint kit ready", fx: { file: -6, morale: 4, career: 6 },
          out: "The best man sits on the groom. You land on time with eleven witness statements, and Safety asks why Lyon was not an option." }
      ] },

    { id: "air_doctor", beat: "air", title: "IS THERE A DOCTOR",
      text: "\"Is there a doctor on board?\" Three answer: a vet, a dentist, and 23C, who did first aid in 2004 and has brought the certificate.",
      options: [
        { label: "Divert to Nantes", fx: { rest: -6, home: -3, file: 5 },
          out: "Paramedics board in Nantes and thank the vet, who was right." },
        { label: "Ground medical on the phone, the vet assisting", fx: { rest: -4, morale: 5 },
          out: "Ground medical agrees with the vet. The vet asks for that in writing." },
        { label: "Let 23C take charge", when: { absurdity: 3 }, why: "Only on Unhinged Ops.", fx: { morale: 8, file: -6 },
          out: "23C reads the certificate aloud. The patient recovers, mainly to make it stop." }
      ] },

    { id: "air_peacock", beat: "air", title: "EMOTIONAL SUPPORT PEACOCK", cast: "purser", abs: 3, cooldown: 12,
      text: "A passenger insists his peacock is an emotional support animal. The peacock has a boarding pass and Gold status. You do not.",
      options: [
        { label: "Accept, with paperwork", fx: { rest: -4, morale: 8 },
          out: "The form has no box for peacock, so you tick OTHER. It boards first, as Gold." },
        { label: "Refuse", fx: { file: 3, morale: -6 },
          out: "The peacock is rebooked on a partner airline. It is upgraded." },
        { label: "Let {purser.name} decide", fx: { morale: 4, file: -3, regard: { purser: 1 }, flag: ["peacock"] },
          out: "The peacock watches the whole safety demonstration, which is more than row 9 does." }
      ] },

    { id: "air_dog_hold", beat: "air", title: "DOG IN THE HOLD", when: { level: SHORT_LEVELS },
      text: "There is a dog in the hold, it is 31 degrees on the apron, and the take-off slot is in 40 minutes.",
      options: [
        { label: "Ground air, lose the slot", fx: { file: -5, morale: 6 },
          out: "The dog arrives cool and an hour late. Ops sends you the cost of the slot, itemised." },
        { label: "Depart now", fx: { morale: -8, career: 10 },
          out: "The dog is fine. You check the hold temperature eleven times anyway." }
      ] },

    { id: "air_boat", beat: "air", title: "TEN HOURS OF ONE BOAT", cast: "captain", when: { level: ["long"] }, routes: ["long"],
      text: "{captain.name} has a boat, and ten hours to explain it. The captain's tone sets the flight, and the tone is the tale of a boat.",
      options: [
        { label: "Become the audience", fx: { rest: -6, career: 6, regard: { captain: 2 } },
          out: "You learn the boat's name, its engine and its insurance history. {captain.name} puts in a word with the fleet office." },
        { label: "Suggest a quiet hour over the ocean", fx: { rest: 5, morale: -3, regard: { captain: -1 } },
          out: "{captain.name} agrees, and spends the quiet hour humming." },
        { label: "Put your headset on", fx: { rest: 8, file: -4, regard: { captain: -2 } },
          out: "{captain.name} carries on to the side window. The window now knows about the boat." }
      ] },

    { id: "air_silent", beat: "air", title: "FOUR WORDS SINCE FRANKFURT", cast: "captain", when: { level: FO_LEVELS }, abs: 1,
      text: "{captain.name} has said four words since Frankfurt, and two of them were \"gear up\".",
      options: [
        { label: "Enjoy the silence", fx: { rest: 6, friends: -4, morale: -2, regard: { captain: 1 } },
          out: "At the gate {captain.name} says \"good flight\". It is the warmest thing you hear all month." },
        { label: "Make conversation", fx: { morale: -6, rest: -2, regard: { captain: -1 } },
          out: "You ask about their weekend. {captain.name} answers it fully, in one word." },
        { label: "Study the QRH", fx: { skill: 3, rest: -4, morale: 3 },
          out: "{captain.name} watches you read it and at last speaks: \"Page four.\"" }
      ] },

    { id: "air_legend", beat: "air", title: "A LEGEND IN THE LEFT SEAT", cast: "captain", when: { level: FO_LEVELS },
      text: "{captain.name} is a legend. The purser brings their coffee without asking how they take it.",
      options: [
        { label: "Ask for advice", fx: { skill: 4, morale: 4, rest: -3, regard: { captain: 1 } },
          out: "\"Fly the aircraft, then the passengers, then the company.\" You write it on the back of the loadsheet." },
        { label: "Ask about the command course", fx: { career: 10, rest: -4, regard: { captain: 1 }, flag: ["napkin"] },
          out: "{captain.name} draws the sim profile on a napkin. It is the most useful napkin of your career." },
        { label: "Talk about yourself", fx: { morale: 5, file: -3, regard: { captain: -2 } },
          out: "{captain.name} listens politely for forty minutes. You learn nothing about them at all." }
      ] },

    { id: "air_checker", beat: "air", title: "READ-BACK OF A READ-BACK", cast: "captain", when: { level: FO_LEVELS },
      text: "{captain.name} corrects your read-back of a read-back.",
      options: [
        { label: "SOP by the book", fx: { rest: -6, file: 5, regard: { captain: 1 } },
          out: "Six sectors of perfect read-backs. At the hotel {captain.name} says \"better\", unprompted." },
        { label: "Push back on the nitpick", fx: { morale: 6, file: -5, regard: { captain: -1 } },
          out: "You cite the manual and get the paragraph slightly wrong. {captain.name} reads you the right one, aloud." },
        { label: "Grey-rock them", fx: { morale: -6, rest: 3 },
          out: "You say \"checks\" for four days. At dinner, someone asks why you keep saying it." }
      ] },

    { id: "air_checklist", beat: "air", title: "SKIP A CHECKLIST ITEM", cast: "captain", when: { level: FO_LEVELS },
      text: "{captain.name} wants to skip a checklist item \"to save the slot\".",
      options: [
        { label: "Read it anyway", fx: { file: 5, morale: -4, regard: { captain: -2 } },
          out: "{captain.name} answers through their teeth, and you still make the slot." },
        { label: "Comply", fx: { career: 12, morale: -3, regard: { captain: 1 }, plant: { card: "skel_checklist", in: [2, 5] } },
          out: "Nothing happens. That is the trouble with nothing happening." }
      ] },

    { id: "air_eng_fire", beat: "air", title: "ENG 2 FIRE",
      text: "ENG 2 FIRE on climb-out. It is probably a sensor, and you do not find out by guessing.",
      options: [
        { label: "Full drill and return", fx: { rest: -8, file: 6, skill: 2 },
          out: "It was a sensor. You found out properly, and the fire service enjoyed the outing." },
        { label: "Nearest suitable: Bordeaux", fx: { rest: -5, morale: 6, home: -4 },
          out: "It was a sensor. The crew hotel in Bordeaux has a wine list and a river, and you are not home tonight." }
      ] },

    { id: "air_crosswind", beat: "air", title: "GUSTING 33",
      text: "The wind gusts to 33 knots against a company limit of 35, and the planespotters are streaming.",
      options: [
        { label: "Go around and divert", fx: { rest: -6, file: 8, morale: -2 },
          out: "The stream's chat calls you a coward. Training sends a two-word email: \"Nice decision.\"" },
        { label: "Land it", fx: { morale: 6, career: 10, file: -6 },
          out: "It is the smoothest landing of your week. The stream gives it a seven, and the FDM team watches it with the sound on." }
      ] },

    { id: "air_seagull", beat: "air", title: "SEAGULL ON THE FLIGHT DECK", when: { level: SHORT_LEVELS }, abs: 3, cooldown: 12,
      text: "A seagull has entered the flight deck in Palma and is standing on the FMS. It has selected a different departure.",
      options: [
        { label: "Shoo it", fx: { rest: -5, file: 3 },
          out: "It leaves through the cabin with a sandwich from 4C. You reload the departure twice." },
        { label: "Name it", fx: { morale: 8, file: -3, flag: ["gull"] },
          out: "You name it Dennis. Dennis meets every Palma turnaround from then on, on the same lamp post." }
      ] },

    { id: "air_fish", beat: "air", title: "BOTH HAVE THE FISH", cast: "captain", when: { level: FO_LEVELS },
      text: "The pilots must eat different meals. There is one fish. {captain.name} is senior and is already reaching.",
      options: [
        { label: "Take the pasta", fx: { morale: -4, file: 2, regard: { captain: 1 } },
          out: "The pasta is a beige rectangle. It is the safer rectangle." },
        { label: "You both have the fish", fx: { morale: 5, file: -4 },
          out: "The fish is fine. You both agree never to mention it, and the crew-meal policy gets a new paragraph anyway." }
      ] },

    { id: "air_chicken", beat: "air", title: "RUBBER CHICKEN", cast: "purser", cooldown: 99,
      text: "There is a rubber chicken in your flight bag. {purser.name} is looking elsewhere, loudly.",
      options: [
        { label: "Retaliate", fx: { morale: 6, friends: 4, file: -3, regard: { purser: 1 } },
          out: "The chicken turns up in {purser.name}'s crew bag, wearing a hi-vis vest." },
        { label: "Report it to engineering", fx: { file: 3, friends: -5, morale: -2, regard: { purser: -2 } },
          out: "Engineering replies: NO FAULT FOUND. {purser.name} has the reply laminated." },
        { label: "Adopt it", fx: { morale: 3, file: -4, flag: ["chicken"] },
          out: "It flies every sector now, in the side pocket. The cabin crew include it in the briefing." }
      ] },

    { id: "air_jumpseat_ex", beat: "air", title: "JUMPSEAT, 06:10", cast: "captain", cooldown: 6, when: { level: FO_LEVELS },
      text: "{captain.name} has a friend on the jumpseat: your ex, now cabin crew at a rival. The captain thinks it is wonderful.",
      options: [
        { label: "Be civil and fly the leg", fx: { morale: -6, file: 3 },
          out: "Four hours of professional nodding. The landing is excellent; nobody mentions it." },
        { label: "Swap legs so you are flying, not talking", fx: { rest: -8, morale: 3, regard: { captain: -1 } },
          out: "You hand-fly to 10,000 feet and keep both hands busy." },
        { label: "Ask a friend on the crew to take the galley chat", when: { perk: ["friends"] }, why: "Needs FRIENDS 70 or more: no friend on this crew yet.", fx: { friends: -6, morale: 6, rest: -2 },
          out: "{friend.name} runs interference with a trolley and a story about a goat. You owe a dinner." }
      ] },

    { id: "air_applause", beat: "air", title: "APPLAUSE, REGRETTABLE", cast: "captain", when: { level: FO_LEVELS }, abs: 1,
      text: "The passengers clap your landing. The FDM team will email you about it, and {captain.name} is not clapping.",
      options: [
        { label: "PA: \"That was the captain\"", fx: { morale: -3, file: 3, regard: { captain: -1 } },
          out: "The passengers thank {captain.name} at the door, one by one. {captain.name} smiles at every one of them and none at you." },
        { label: "Bow at the door", fx: { morale: 8, file: -4 },
          out: "Row 12 asks for a selfie. Row 13 asks if the bump was normal." },
        { label: "Debrief it honestly", fx: { skill: 3, morale: -4, file: 3 },
          out: "You both agree it was firm. The FDM email agrees more firmly." }
      ] },

    { id: "air_set_tone", beat: "air", title: "YOU SET THE TONE", cast: "fo", when: { level: ["captain"] },
      text: "{fo.name} is fresh from Transavachi and terrified of you. You are now the captain whose tone sets the flight.",
      options: [
        { label: "Relaxed", fx: { morale: 5, friends: 4, file: -3, regard: { fo: 1 } },
          out: "{fo.name} relaxes by the second sector. By the fourth they are telling you which captains to avoid." },
        { label: "Strict SOP", fx: { file: 5, friends: -4, morale: -2 },
          out: "Everything is flawless and nobody speaks. You have become a captain first officers tell stories about." },
        { label: "Walk them through the Innsbruck brief", fx: { rest: -4, morale: 5, career: 4, regard: { fo: 2 } },
          out: "{fo.name} takes notes in two colours. You remember someone doing this for you." }
      ] },

    { id: "air_berth", beat: "air", title: "ABOVE 2A", when: { level: ["long"] }, routes: ["long"], abs: 3, cooldown: 99, weight: 4,
      text: "Above 2A, in the crew bunk, your digestion files its own report. The first-class cabin is directly below.",
      options: [
        { label: "Hold it until landfall", fx: { rest: -8, morale: 3 },
          out: "You lie rigid for three hours. You arrive more tired than you lay down, but dignified." },
        { label: "Trust the insulation", fx: { rest: 8, morale: -2, plant: { card: "skel_berth", in: [1, 3] } },
          out: "The insulation is mostly a curtain. Below, the purser apologises to 2A for some unexpected turbulence in the crew rest." }
      ] },

    { id: "air_atc_strike", beat: "air", title: "FRENCH ATC STRIKE", when: { level: SHORT_LEVELS }, abs: 1,
      text: "French air traffic control is on strike. You are overflying France, or rather you are not.",
      options: [
        { label: "A comedy PA", fx: { morale: 6, file: -3 },
          out: "Row 3 laughs. Row 30 claims compensation and quotes the PA." },
        { label: "Reroute via the Alps", fx: { rest: -6, file: 3 },
          out: "The Alps are beautiful and an hour out of the way. Everyone else in Europe has had the same idea." },
        { label: "Cancel and go home", fx: { home: 8, file: -5, career: -3 },
          out: "You are home by lunch. The passengers are rebooked for Thursday, via Madrid." }
      ] },

    { id: "air_deice", beat: "air", title: "14TH IN THE DE-ICE QUEUE", when: { level: SHORT_LEVELS }, abs: 1,
      text: "You are 14th in the de-icing queue with 1 hour 50 of duty left.",
      options: [
        { label: "Wait", fx: { rest: -6, file: 3 },
          out: "You are de-iced with eight minutes of duty to spare. The cabin applauds the fluid." },
        { label: "Cancel and nightstop", fx: { home: -6, rest: 4, file: -2 },
          out: "The airport hotel has one room left, next to the snowplough depot." },
        { label: "Take a one-step spray and go", fx: { career: 10, file: -5 },
          out: "One coat, airborne with three minutes of duty to spare. The holdover table and Safety both have opinions." }
      ] }
  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckAir = DECK;
})();
