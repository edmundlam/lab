/* Pilot Life v2 air deck: the outbound flight. Passengers, crew and incidents. Data only.
   Cards with the captain role are FO-only (the pilot is the captain at level captain); captain-level cards use fo or purser. */
(function () {
  const FO_LEVELS = ["sister", "short", "long"];
  const SHORT_LEVELS = ["sister", "short", "captain"];
  const DECK = [
    { id: "air_platinum", beat: "air", title: "PLATINUM ELSEWHERE", cast: "purser", abs: 1,
      text: "14C is Platinum with a different airline and would like 1A. {purser.name} looks at the flight deck.",
      options: [
        { label: "Back {purser.name}", fx: { file: -4, friends: 3, regard: { purser: 2 } }, log: "Backed {purser.name} over a seat upgrade.",
          out: "14C stays in 14C and writes to head office from there. {purser.name} remembers this at Christmas." },
        { label: "Explain in person", fx: { rest: -4, morale: 4 },
          risk: { p: 0.35, good: true, fx: { morale: 6 },
            out: "14C sits down and tells row 15 it was handled well." },
          out: "You explain, slowly, that this is a different airline. 14C, astonished, sits down." },
        { label: "Send 14C the flight-deck chocolates", fx: { morale: -4, file: 4, regard: { purser: -1 } },
          out: "14C eats the chocolates in 14C. The cabin crew have noted who rewards what." }
      ] },

    { id: "air_door", beat: "air", title: "DO YOU KNOW WHO I AM", cooldown: 99,
      text: "A man in the jet bridge asks if you know who he is. You do not, and the door is still open.",
      options: [
        { label: "Wait for him", fx: { file: -5, morale: 3 },
          out: "He is a man who holds doors. The departure is four minutes late, and the slot is gone." },
        { label: "Close the door", fx: { file: 2, career: 6, morale: -2, plant: { card: "skel_vip_letter", in: [1, 3] } },
          out: "The door closes on time. Through the window, he writes down the registration." }
      ] },

    { id: "air_stag_fo", beat: "air", title: "STAG PARTY OVER LYON", cast: "captain", when: { level: FO_LEVELS },
      text: "A stag party is ignoring crew instructions over {enRouteCity}. Mostly it is the groom, who is wearing a veil. {captain.name} asks what you think.",
      options: [
        { label: "Recommend diverting", fx: { rest: -8, file: 5, home: -3, regard: { captain: 1 } },
          out: "{captain.name} agrees and diverts. The groom shakes your hand on the way to the police car." },
        { label: "Back whatever the captain decides", fx: { morale: -5, career: 8, regard: { captain: 2 } },
          out: "{captain.name} diverts anyway and tells the fleet office you were \"solid\". In the debrief they add, \"Next time, have a view.\"" },
        { label: "Have the purser move the groom and close the bar", fx: { friends: 4, morale: 3, file: -5 },
          out: "The groom spends the rest of the flight in 32C with a cup of water and his veil. Safety asks later why nobody diverted." }
      ] },

    { id: "air_stag_cpt", beat: "air", title: "STAG PARTY OVER LYON", cast: "purser", when: { level: ["captain"] },
      text: "A stag party is ignoring crew instructions over {enRouteCity}. {purser.name} wants to know if you are diverting, and has the restraint kit in the other hand.",
      options: [
        { label: "Divert to {enRouteCity}", fx: { rest: -8, home: -4, file: 5 },
          out: "The police meet you in {enRouteCity}. The groom leaves with them, still in the veil." },
        { label: "Continue, restraint kit ready", fx: { file: -6, morale: 4, career: 6 },
          out: "The best man sits on the groom. You land on time with eleven witness statements, and Safety asks why {enRouteCity} was not an option." }
      ] },

    { id: "air_doctor", beat: "air", title: "IS THERE A DOCTOR",
      text: "\"Is there a doctor on board?\" Three answer: a vet, a dentist, and 23C, who did first aid in 2004 and has brought the certificate.",
      options: [
        { label: "Divert to {medicalDiversion}", fx: { rest: -6, home: -3, file: 5 },
          out: "Paramedics board in {medicalDiversion} and thank the vet, who was right." },
        { label: "Ground medical on the phone, the vet assisting", fx: { rest: -4, morale: 5 },
          out: "Ground medical agrees with the vet. The vet asks for that in writing." },
        { label: "Let 23C take charge", when: { absurdity: 3 }, fx: { morale: 8, file: -6 },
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
        { label: "Have the dog offloaded to wait in the cool", fx: { file: -5, morale: 6 },
          out: "The dog waits in the cargo office with the air conditioning on. Loading it again costs the slot, and ops sends you the cost of the slot, itemised." },
        { label: "Board it and go, hold ventilation on", fx: { morale: -2, career: 10 },
          risk: { p: 0.25, fx: { morale: -3, file: -4 },
            out: "The hold temperature log shows a four-degree spike. Ops would like a word." },
          out: "The dog is fine. You check the hold temperature eleven times anyway." }
      ] },

    { id: "air_boat", beat: "air", title: "TEN HOURS OF ONE BOAT", cast: "captain", prop: "boat", when: { level: ["long"] }, routes: ["long"],
      text: "{captain.name} has a boat, and ten hours to explain it. The captain's tone sets the flight, and the tone is the tale of a boat.",
      options: [
        { label: "Become the audience", fx: { rest: -6, career: 6, regard: { captain: 2 } },
          out: "You learn the boat's name, its engine and its insurance history. {captain.name} puts in a word with the fleet office." },
        { label: "Suggest a quiet hour over the ocean", fx: { rest: 5, morale: -3, regard: { captain: -1 } },
          out: "{captain.name} agrees, and spends the quiet hour humming." },
        { label: "Put your headset on", fx: { rest: 8, file: -4, regard: { captain: -2 } },
          out: "{captain.name} carries on to the side window. The window now knows about the boat." }
      ] },

    { id: "air_silent", beat: "air", title: "FOUR WORDS SINCE FRANKFURT", cast: "captain", prop: "silence", when: { level: FO_LEVELS }, abs: 1,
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
        { label: "Ask for advice", fx: { skill: 4, morale: 2, rest: -3, regard: { captain: 1 } },
          risk: { p: 0.35, good: true, fx: { morale: 6, skill: 1 },
            out: "He tells the Innsbruck story. It has a second half, and you were not told about it." },
          out: "\"Fly the aircraft, then the passengers, then the company.\" You write it on the back of the loadsheet." },
        { label: "Ask about the command course", fx: { career: 10, rest: -4, regard: { captain: 1 }, flag: ["napkin"] },
          out: "{captain.name} draws the sim profile on a napkin. It is the most useful napkin of your career." },
        { label: "Talk about yourself", fx: { morale: 5, file: -3, regard: { captain: -2 } },
          out: "{captain.name} listens politely for forty minutes. You learn nothing about them at all." }
      ] },

    { id: "air_checker", beat: "air", title: "READ-BACK OF A READ-BACK", cast: "captain", prop: "comma", when: { level: FO_LEVELS },
      text: "{captain.name} corrects your read-back of a read-back.",
      options: [
        { label: "SOP by the book", fx: { rest: -3, file: 5, regard: { captain: 1 } },
          out: "Six sectors of perfect read-backs. On the last one {captain.name} says \"better\", unprompted." },
        { label: "Push back on the nitpick", fx: { morale: 6, file: -2, regard: { captain: -1 } },
          risk: { p: 0.4, fx: { file: -8, regard: { captain: -1 } },
            out: "{captain.name} mentions it in the debrief, under \"attitude\"." },
          out: "You cite the manual and get the paragraph slightly wrong. {captain.name} reads you the right one, aloud." },
        { label: "Grey-rock them", fx: { morale: -6, rest: 3 },
          out: "You say \"checks\" for the rest of the day. In the crew room, someone asks why you keep saying it." }
      ] },

    { id: "air_checklist", beat: "air", favour: { file: [0, 40] }, title: "SKIP A CHECKLIST ITEM", cast: "captain", prop: "checklist", when: { level: FO_LEVELS }, cooldown: 99,
      text: "{captain.name} wants to skip a checklist item \"to save the slot\".",
      options: [
        { label: "Read it anyway", fx: { file: 5, morale: -4, skill: 2, regard: { captain: -2 } },
          out: "{captain.name} answers through their teeth, and you still make the slot." },
        { label: "Comply", fx: { career: 12, morale: -3, regard: { captain: 1 }, plant: { card: "skel_checklist", in: [2, 5] } },
          out: "Nothing happens. That is the trouble with nothing happening." }
      ] },

    { id: "air_eng_fire", beat: "air", title: "ENG 2 FIRE",
      text: "ENG 2 FIRE on climb-out. It is probably a sensor, and you do not find out by guessing.",
      options: [
        { label: "Full drill and return", fx: { rest: -8, file: 6, skill: 2 },
          out: "It was a sensor. You found out properly, and the fire service enjoyed the outing." },
        { label: "Nearest suitable: {wineAlternate}", fx: { rest: -5, morale: 6, home: -4 },
          out: "It was a sensor. The crew hotel in {wineAlternate} has a wine list and a river, and you are not home tonight." }
      ] },

    { id: "air_crosswind", beat: "air", title: "GUSTING 33",
      text: "The wind gusts to 33 knots against a company limit of 35, the aircraft ahead reported windshear on short final, and the planespotters are streaming.",
      options: [
        { label: "Go around and divert", fx: { rest: -6, file: 8, morale: -2 },
          out: "The stream's chat calls you a coward. Training sends a two-word email: \"Nice decision.\"" },
        { label: "Land it", fx: { morale: 7, career: 10, file: -3 },
          risk: { p: 0.3, fx: { file: -10, morale: -4 },
            out: "FDM's numbers show the float went well past the touchdown zone. The stream did not catch that part." },
          out: "It is the smoothest landing of your week. The stream gives it a seven. FDM gets the numbers, de-identified, and gives it a different one." }
      ] },

    { id: "air_seagull", beat: "air", favour: { morale: [0, 40] }, title: "SEAGULL ON THE FLIGHT DECK", when: { level: SHORT_LEVELS }, abs: 3, cooldown: 12,
      text: "A seagull has entered the flight deck in Palma and is standing on the FMS. It has selected a different departure.",
      options: [
        { label: "Shoo it", fx: { rest: -5, file: 3 },
          out: "It leaves through the cabin with a sandwich from 4C. You reload the departure twice." },
        { label: "Name it", fx: { morale: 6, file: -3, flag: ["gull"] },
          risk: { p: 0.3, good: true, fx: { morale: 7 },
            out: "The cabin crew name its replacement. The flight deck coffee machine gets a card." },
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

    { id: "air_chicken", beat: "air", title: "RUBBER CHICKEN", cast: "purser", prop: "chicken", cooldown: 99,
      text: "There is a rubber chicken in your flight bag. {purser.name} is looking elsewhere, loudly.",
      options: [
        { label: "Retaliate", fx: { morale: 4, friends: 4, file: -3, regard: { purser: 1 } },
          risk: { p: 0.3, good: true, fx: { morale: 6 },
            out: "The chicken returns on the next sector, wearing a captain's hat. {purser.name} looks innocent." },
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

    { id: "air_applause", beat: "air", favour: { morale: [0, 40] }, title: "APPLAUSE, REGRETTABLE", cast: "captain", when: { level: FO_LEVELS }, abs: 1,
      text: "The passengers clap your landing. The FDM data will flag it, and {captain.name} is not clapping.",
      options: [
        { label: "PA: \"That was the captain\"", fx: { morale: -3, file: 3, regard: { captain: -1 } },
          out: "The passengers thank {captain.name} at the door, one by one. {captain.name} smiles at every one of them and none at you." },
        { label: "Bow at the door", fx: { morale: 8, file: -1 },
          risk: { p: 0.35, fx: { file: -8, morale: -3 },
            out: "The bow is on video, and the video is on the company's internal channel." },
          out: "Row 12 asks for a selfie. Row 13 asks if the bump was normal." },
        { label: "Debrief it honestly", fx: { skill: 3, morale: -4, file: 3 },
          out: "You both agree it was firm. A week later the FDM gatekeeper rings, and agrees more firmly." }
      ] },

    { id: "air_set_tone", beat: "air", title: "YOU SET THE TONE", cast: "fo", when: { level: ["captain"] },
      text: "{fo.name} is fresh from {sister} and terrified of you. You are now the captain whose tone sets the flight.",
      options: [
        { label: "Relaxed", fx: { morale: 5, friends: 4, file: -3, regard: { fo: 1 } },
          out: "{fo.name} relaxes by the second sector. By the fourth they are telling you which captains to avoid." },
        { label: "Strict SOP", fx: { file: 5, friends: -4, morale: -2 },
          out: "Everything is flawless and nobody speaks. You have become a captain first officers tell stories about." },
        { label: "Walk them through the Innsbruck brief", fx: { rest: -4, skill: 2, morale: 5, career: 4, regard: { fo: 2 } },
          out: "{fo.name} takes notes in two colours. You remember someone doing this for you." }
      ] },

    { id: "air_berth", beat: "air", favour: { rest: [0, 40] }, title: "ABOVE 2A", when: { level: ["long", "lhcaptain"] }, routes: ["long"], abs: 3, cooldown: 99, weight: 4,
      text: "Above 2A, in the crew bunk, your digestion files its own report. The first-class cabin is directly below.",
      options: [
        { label: "Hold it until landfall", fx: { rest: -8, morale: 3 },
          out: "You lie rigid for three hours. You arrive more tired than you lay down, but dignified." },
        { label: "Trust the insulation", fx: { rest: 8, morale: -2, plant: { card: "skel_berth", in: [1, 3] } },
          out: "The insulation is mostly a curtain. Below, the purser apologises to 2A for some unexpected turbulence in the crew rest." }
      ] },

    { id: "air_atc_strike", beat: "air", title: "FRENCH ATC STRIKE", when: { level: SHORT_LEVELS }, abs: 1,
      text: "{demonym} air traffic control is on strike. Your route crosses {demonym} airspace, or rather it does not.",
      options: [
        { label: "Let them wait in the terminal", fx: { morale: 5, file: -4 },
          out: "The cabin cheers up in the terminal. Reboarding takes 40 minutes, and two of them are in duty-free when the slot comes." },
        { label: "Reroute via the Alps", fx: { rest: -6, file: 3 },
          out: "The Alps are beautiful and an hour out of the way. Everyone else in Europe has had the same idea." },
        { label: "Cancel and go home", fx: { home: 8, file: -5, career: -3 },
          out: "You are home by lunch. The passengers are rebooked for Thursday, via Madrid." }
      ] },

    { id: "air_deice", beat: "air", title: "14TH IN THE DE-ICE QUEUE", when: { level: SHORT_LEVELS }, abs: 1,
      text: "You are 14th in the de-icing queue with 1 hour 50 of duty left.",
      options: [
        { label: "Wait", fx: { rest: -4, file: 3 },
          out: "You are de-iced with eight minutes of duty to spare. The cabin applauds the fluid." },
        { label: "Cancel and nightstop", fx: { home: -6, rest: 4, file: -2 },
          out: "The airport hotel has one room left, next to the snowplough depot." },
        { label: "Take a one-step spray and go", fx: { career: 10, file: -3 },
          risk: { p: 0.35, fx: { file: -14 },
            out: "On stand at the other end, the engineer finds dried de-icing fluid in the elevator gaps. The tech log gets an entry, and so do you." },
          out: "One coat, airborne with three minutes of duty to spare. The holdover table and Safety both have opinions." }
      ] },

    { id: "air_four_sectors", beat: "air", title: "BREAKFAST, SECTOR ONE", cast: "purser", when: { route: ["short"] },
      text: "Four sectors today, with 25-minute turns. The first is 40 minutes in the dark. Breakfast was porridge at 04:30, and the protein bar and banana are for the turns.",
      options: [
        { label: "Eat properly on the turn", fx: { rest: 3, morale: 2, file: -5 },
          out: "You eat a warm croissant on the airstairs and push back three minutes late. The delay code asks for a reason and does not accept croissant." },
        { label: "Graze and keep the turns", fx: { rest: -5, file: 4, career: 4 },
          out: "Banana in Porto, half a bar in Seville, third coffee by the long sector. Every turn is on time, and you are not." },
        { label: "Ask {purser.name} for the crew meal early", fx: { morale: 4, friends: -3, file: -2, regard: { purser: -1 } },
          out: "{purser.name} heats it at 06:40, between the trolley and the duty-free, and mentions it at the debrief. Lunch is a sandwich {purser.name} calls boring." }
      ] },

    { id: "air_ctot", beat: "air", title: "CTOT 11:40",
      text: "Boarding is complete except two transfer passengers still in security. The slot is 11:40, 85 minutes away, and you have a full cabin to tell.",
      options: [
        { label: "PA the real number", fx: { morale: -4, file: 4 },
          out: "The cabin groans once and settles. The two transfers' bags come out of the hold, you push back at 11:32, and nobody writes in." },
        { label: "PA: \"moving shortly\"", fx: { morale: 4, file: -2 },
          risk: { p: 0.4, fx: { file: -8 },
            out: "Moving shortly was twelve minutes ago. A passenger in 4A has the flight tracker on his phone, and it says 12:40." },
          out: "You say \"shortly\" four times in 85 minutes. Row 14 has timed each one." },
        { label: "Hold the door for the transfers", fx: { morale: 3, rest: -5, file: -5 },
          out: "They board at 11:46. You reach the runway outside the slot window, and the new slot is 13:20." }
      ] },

    { id: "air_tankering", beat: "air", title: "FUEL FOR THE WAY BACK", cast: "captain", when: { level: ["sister", "short"] },
      text: "{captain.name} wants 3.4 tonnes over the flight plan. To you it looks like a lot of fuel to carry to Agadir.",
      options: [
        { label: "Ask why before engine start", fx: { rest: -2, morale: 3, file: -2, skill: 3, regard: { captain: 1 } },
          out: "Fuel in Agadir is dear and the bowser is slow. The push is four minutes late while {captain.name} shows you the tankering sum on the back of the OFP." },
        { label: "Challenge the figures in front of ops", fx: { file: 3, friends: -4, morale: -3, regard: { captain: -2 } },
          out: "You were right to ask and wrong to ask there. {captain.name} explains the return fuel slowly, for ops as well." },
        { label: "Accept it and look it up tonight", fx: { rest: -3, file: 2, skill: 2 },
          out: "The ops manual has a tankering table. Since 2025 it also has a page on the EU rule against tankering fuel into Europe. This fuel is bought in Europe and carried out, which the rule allows, and the table agrees with {captain.name}." }
      ] },

    { id: "air_my_leg", beat: "air", title: "IT'S MY LEG", cast: "captain", when: { level: FO_LEVELS },
      text: "You are pilot flying, with storms across track at {stormCity}. {captain.name} asks ATC for an early diversion without asking you.",
      options: [
        { label: "\"It's my leg\"", fx: { morale: 5, file: -2, regard: { captain: -2 } },
          risk: { p: 0.4, fx: { file: -8 },
            out: "The captain logs the exchange as a \"crew dynamic\". The words are in capitals." },
          out: "{captain.name} agrees it is your leg and points out it is their aircraft. You divert to {wineAlternate} and discuss it on the ground, at length." },
        { label: "Fly the diversion, raise it later", fx: { morale: -4, file: 4, career: 5, regard: { captain: 1 } },
          out: "A tidy diversion. In the debrief {captain.name} says they should have asked first, and you should have said so first." },
        { label: "\"What are you seeing?\"", fx: { rest: -3, morale: 2, career: 4, skill: 3, regard: { captain: 1 } },
          out: "{captain.name} points at the cell over the field and asks what you would do. You would go to {wineAlternate} too." }
      ] },

    { id: "air_gate_drunk", beat: "air", title: "THE BAG THAT CLINKS", cast: "purser",
      text: "At the door, {purser.name} reports that 21C was steadied up the airstairs by two friends. His duty-free bag clinks.",
      options: [
        { label: "Offload him and his bag", fx: { file: 4, career: 4, rest: -5, morale: -3 },
          out: "Finding his bag in the hold takes 25 minutes and the slot. His friends write to customer relations before you push back." },
        { label: "Board him, his bottle stowed in the galley", fx: { morale: 3, rest: -3, file: -4, regard: { purser: -1 } },
          out: "He sleeps all the way and leaves apologising to the wrong row. {purser.name}'s cabin report says he was drunk at boarding, and who boarded him." }
      ] },

    { id: "air_gate_report", beat: "air", favour: { file: [0, 40] }, title: "THE GATE KNEW", cast: "purser",
      text: "Police meet the aircraft for 14D, abusive by his second drink. {purser.name}'s report says he was visibly drunk at boarding. The gate's report says nothing.",
      options: [
        { label: "Name the gate in your report", fx: { file: 4, career: 3, friends: -5, morale: -2 },
          out: "The gate supervisor reads your report aloud in the ground crew room. Coffee at that gate gets slower." },
        { label: "Leave the gate out of it", fx: { friends: 4, file: -5, regard: { purser: -1 } },
          out: "Safety asks why your report and the cabin's disagree. {purser.name} asks the same, less politely." },
        { label: "Phone the gate supervisor first", fx: { rest: -6, friends: 3, file: 2, career: 4 },
          out: "The agent was alone with 180 boarding. Your report says both things, and next month's briefing mentions staffing." }
      ] },

    { id: "air_bunk_break", beat: "air", favour: { rest: [0, 40] }, title: "BREAK TWO, 01:10", when: { level: ["long", "lhcaptain"] }, routes: ["long"],
      text: "Your bunk break is 01:10 to 04:10. Greenland is coming up on the left under a full moon, and the relief pilot says it has never looked better.",
      options: [
        { label: "Take the full break", fx: { rest: 6, morale: -4 },
          out: "You sleep two hours of the three and come back to the flight deck saying good morning. Nobody is sure it is." },
        { label: "Stay up for Greenland", fx: { morale: 6, rest: -7 },
          out: "An hour of ice, two of bunk. On the approach your body asks which morning this is, and you have no answer." }
      ] },

    { id: "air_tray", beat: "air", title: "LUNCH, FL370",
      text: "Lunch is a tray on your knees at FL370 and the frequency is busy. A toilet break means a call to the cabin, a trolley across the aisle and a look at the door camera.",
      options: [
        { label: "Hand over and take a proper break", fx: { rest: 4, file: -4 },
          out: "Twelve minutes, upright, with a fork. The other pilot misses one frequency change and {marinaCity} mentions it." },
        { label: "Eat between calls", fx: { rest: -5, file: 3 },
          out: "You eat the chicken in eleven bites between {mealLegOrigin} and Geneva. The tray goes back with the dessert still on it." }
      ] },

    { id: "air_funny_pa", beat: "air", favour: { morale: [0, 40] }, title: "A FUNNY PA", cast: "chief",
      text: "Fifty minutes late and the cabin is sulking. You have a PA joke about de-icing fluid that always gets a laugh.",
      options: [
        { label: "Do the joke", fx: { morale: 6, file: -2 },
          risk: { p: 0.35, fx: { file: -8 },
            out: "Row 12 files a comment card. It is a long comment card, and it quotes you." },
          out: "Row 30 laughs too. Two weeks later {chief.name} calls you in over two complaints that it was unprofessional. Nobody wrote in to say it was funny." },
        { label: "Read the script", fx: { morale: -4, file: 3, career: 3 },
          out: "\"We apologise for any inconvenience.\" The cabin goes on sulking, in compliance." },
        { label: "The script, then one line of your own", fx: { morale: 3, rest: -2, file: -2 },
          out: "\"And the coffee is on me, figuratively.\" One passenger asks for the coffee, literally." }
      ] },

    { id: "air_after_divert", beat: "air", title: "HALF A DIVERSION", cast: "crewing", when: { level: ["captain"] },
      text: "The medical is off in {marinaCity} and in an ambulance. Still to do: fuel, her bag out of the hold, a new slot in 70 minutes, and an FDP that runs out 40 minutes after it.",
      options: [
        { label: "Ask the crew, then use discretion", fx: { rest: -8, skill: 2, file: 2, career: 4 },
          out: "Everyone says they are fine, and two of them mean it. You land with 25 minutes of discretion left and a report to write." },
        { label: "Ask {crewing.name} for a fresh crew", fx: { rest: 3, morale: -4, file: -2 },
          out: "{crewing.name} positions a fresh crew in on the next flight. They arrive after the new slot, and the passengers stop being patient at hour three." },
        { label: "Stop here and nightstop in {marinaCity}", fx: { rest: 6, home: -4, file: -5 },
          out: "180 passengers spend the night in {marinaCity}. By the hotel lobby, 41 of them have looked up their delay rights, and none of them has reached the part about medical diversions." }
      ] },

    { id: "air_good_mood", beat: "air", title: "WHY ARE YOU SMILING", cast: "captain", when: { morale: [88, 100], level: FO_LEVELS }, favour: { morale: [88, 100] }, cooldown: 8,
      text: "{captain.name} looks across the cockpit at 05:40. \"Why are you smiling?\" It is the fourth time this week someone has asked.",
      options: [
        { label: "Say it is the coffee", fx: { morale: -3, file: -3, regard: { captain: -1 } },
          out: "{captain.name} says the coffee is from the same machine as everyone else's. The smile lasts until the first sip." },
        { label: "Say you slept well", fx: { morale: -4, friends: -3 },
          out: "Nobody on the flight deck has slept well since 2019. The silence runs from {enRouteCity} to the Alps." }
      ] },

    { id: "air_purser_covers", beat: "air", title: "CATERING, SHE SAYS", cast: "purser", when: { regard: { purser: [2, 99] } }, weight: 4, cooldown: 10,
      text: "The door closed eleven minutes late again, and it is on the delay report. {purser.name} reaches the flight deck before Ops does and says, to nobody yet, \"Catering. It was catering.\"",
      options: [
        { label: "Let {purser.name} take it", fx: { file: 4, morale: -3, rest: -1 },
          out: "Ops writes CATERING in the log. You owe {purser.name} one, and {purser.name} keeps a short list.",
          log: "{purser.name} covered a late door for you." },
        { label: "Own the delay", fx: { file: -3, morale: 4, regard: { purser: 1 } },
          out: "You tell Ops it was you. {purser.name} looks at you the way one looks at a form that has just been filled in correctly." }
      ] },

    { id: "air_examiner_jumpseat", beat: "air", title: "A PASSENGER IN UNIFORM", cast: "examiner", cooldown: 8,
      text: "{examiner.name} is on the jump seat for the sector, on the way to a seminar on \"decision-making under pressure\". Nothing on this sector is under pressure. {examiner.name} writes it all down anyway.",
      options: [
        { label: "Brief like a line check", fx: { file: 3, rest: -4, regard: { examiner: 2 } },
          out: "{examiner.name} says \"interesting\" in the third tone, which you have heard is the good one." },
        { label: "Ask about the research", fx: { morale: 4, file: -2, regard: { examiner: 1 } },
          out: "{examiner.name} talks about human factors until the top of descent. You are, at last, a human factor with a topic." },
        { label: "Fly with your back to the jump seat", fx: { rest: 3, file: -3, regard: { examiner: -2 } },
          out: "You fly the sector without turning round once. {examiner.name} writes for most of it." }
      ] },

    // W2 chains: a card here plants a callback in deck-special.js.
    { id: "air_headset", beat: "air", title: "THE BOOM MIC IS DEAD", cast: "captain", when: { level: FO_LEVELS }, cooldown: 99,
      text: "{captain.name}'s headset dies on the climb. ATC now hears a hum with opinions. The spare is in the cabinet, and the cabinet has a seal.",
      options: [
        { label: "Lend your own headset", fx: { file: 3, morale: -3, regard: { captain: 1 }, flag: ["lent_headset"], plant: { card: "cb_headset_back", in: [2, 4] } },
          out: "{captain.name} adjusts the band by one notch and says nothing for the rest of the sector. It is the warmest thing {captain.name} has said." },
        { label: "Work the radios yourself", fx: { rest: -5, file: 3, plant: { card: "cb_headset_back", in: [2, 4] } },
          out: "You fly and talk until top of descent. Your voice is gone, and ATC has learned your name." }
      ] },

    { id: "air_fo_landing", beat: "air", title: "WITHIN MY LIMITS", cast: "fo", when: { level: ["captain", "lhcaptain"] }, cooldown: 99,
      text: "{fo.name} asks to fly the landing in the crosswind. \"It is within limits,\" says {fo.name}, \"and mine.\"",
      options: [
        { label: "Let {fo.name} fly it", fx: { rest: -3, file: -3, morale: 4, flag: ["fo_trusted"], plant: { card: "cb_fo_report", in: [2, 4] } },
          out: "The landing is firm and straight, with four degrees of drift still on. {fo.name} says \"stable\" twice, once to you and once to the aircraft." },
        { label: "Take it yourself", fx: { rest: -4, file: 3, plant: { card: "cb_fo_report", in: [2, 4] } },
          out: "You land it. {fo.name} writes something on a knee-board and does not look up." }
      ] },

    // EU region (any European airline). DRAFT copy for the author.
    { id: "air_eu_rest_turns", beat: "air", title: "THE BUNK, IN TURNS", cast: "fo", when: { region: ["EU"], level: ["long", "lhcaptain"] }, abs: 1, cooldown: 10,
      text: "On an augmented crew each pilot's in-flight rest is at least ninety minutes, and the one at the controls for landing gets two hours. {fo.name} has just come back from a hundred and ten minutes and is reporting that nothing could be better. {airline}'s rest roster says it is your turn.",
      options: [
        { label: "Rest the full ninety", fx: { rest: 5, morale: 2, file: -2 },
          out: "You sleep for exactly ninety minutes by a clock that is exactly right. Waking up is the hard part." },
        { label: "Rest an hour, stay with {fo.name}", fx: { friends: 3, rest: -2, morale: 2 },
          out: "You and {fo.name} swap crossword clues until top of descent. It is not what the roster had in mind." },
        { label: "Skip it, you are fine", fx: { rest: -6, career: 3, file: 2 },
          risk: { p: 0.35, fx: { rest: -6, file: -4 },
            out: "By the descent briefing you are reading the checklist twice. {fo.name} points at the second pass." },
          out: "You skip the rest. The flight deck coffee machine knows your name, and you know its failure modes." }
      ] },

  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckAir = DECK;
})();
