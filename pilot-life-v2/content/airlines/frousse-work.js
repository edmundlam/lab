/* Pilot Life v2, Air Frousse work cards: assignment, air, ground and return decks. Data only.
   Export { assignment, air, ground, return }: arrays of cards, each gated with when.base: ["frousse"]. The worked example for lufthastig-work.js and errways-work.js. lint.js fails a card here that is not gated to frousse. */
(function () {
  const WORK = {
    assignment: [
      // Air Frousse: French agreements and law (base "frousse"). DRAFT copy for the author, see events-draft-copy.md.
      { id: "asg_fr_silence", beat: "assignment", title: "NOT BEFORE SEVEN", cast: "crewing", when: { base: ["frousse"], route: ["reserve"] }, abs: 2, cooldown: 8,
        text: "Your réserve starts at 07:00. At 22:40 {crewing.name} rings to ask whether you are \"around tomorrow\". The pilot agreement says nobody rings you between 22:00 and 07:00 about a réserve that has not started.",
        options: [
          { label: "Answer, and be helpful", fx: { file: 3, career: 3, rest: -5, morale: -3, regard: { crewing: 1 } },
            out: "You are helpful until 23:15. The roster you were helpful about is, at 07:00, exactly the same roster." },
          { label: "Let it ring", fx: { rest: 5, morale: 2, file: -3, regard: { crewing: -1 } },
            risk: { p: 0.3, fx: { file: -6, morale: -2 },
              out: "At 07:00 on the dot the phone rings again, which is allowed. {crewing.name} mentions the missed call, twice." },
            out: "The phone rings out. You sleep." },
          { label: "Quote the clause, politely", fx: { rest: 3, morale: 3, file: -2, regard: { crewing: -1 } },
            out: "{crewing.name} apologises, notes the time of the call and reads the clause back to you." }
        ] },

      { id: "asg_fr_diard", beat: "assignment", title: "FORTY-EIGHT HOURS' NOTICE", cast: "crewing", when: { base: ["frousse"], level: ["short", "long", "captain", "lhcaptain"] }, abs: 1, cooldown: 12,
        text: "A strike is called for Thursday. The law asks anyone whose absence would stop a flight to say so 48 hours ahead, and again 24 hours ahead if they change their mind. {crewing.name} has a spreadsheet with a column for each.",
        options: [
          { label: "Declare that you are striking", fx: { friends: 4, morale: 3, file: -4, career: -2 },
            out: "You are in the spreadsheet on Tuesday. On Thursday you are in the crew car park, with a flask and a flag." },
          { label: "Declare that you are flying", fx: { file: 3, career: 4, friends: -4, morale: -2 },
            out: "{crewing.name} ticks your box. The crew room is quieter, and the quiet has a temperature." },
          { label: "Say nothing until you know", fx: { rest: -3, morale: -4, file: -3 },
            risk: { p: 0.35, fx: { file: -8, career: -3 },
              out: "Forty-eight hours is exact. At hour forty-eight and ten minutes you are in a column you did not choose." },
            out: "You wait. By Wednesday evening you still do not know, and neither does anyone else." }
        ] },

      { id: "asg_fr_temps", beat: "assignment", title: "THREE-QUARTER TIME", when: { base: ["frousse"], level: ["short", "long", "captain", "lhcaptain"] }, abs: 1, cooldown: 99,
        text: "The HR portal offers temps alterné. Part-time is counted in whole months: 75% is nine months on and three off, unpaid, taken from a short list of windows that nobody asked for. It wants three years' seniority and a thousand hours. You have both, and a calendar.",
        options: [
          { label: "Apply for 75%", fx: { home: 6, rest: 4, career: -6, file: -2 },
            out: "Approved. Three months are yours, from a list of windows that are everyone's second choice. You will learn what March is for." },
          { label: "Apply for 92%", fx: { home: 3, rest: 2, career: -2, morale: -1 },
            out: "One month a year. You spend it on the boiler and a long argument with a form." },
          { label: "Stay full-time", fx: { career: 4, home: -4, morale: -2 },
            out: "The portal thanks you for your continued availability, in the tone of someone filing it." }
        ] },

      { id: "asg_fr_nofly", beat: "assignment", title: "NO FLY WITH", cast: "purser", when: { base: ["frousse"] }, abs: 2, cooldown: 14,
        text: "{purser.name} mentions over coffee that someone in the cabin crew has filed a No Fly With against a captain. It means mediation, then confidential follow-up for up to two years. You have been on every crew list in between.",
        options: [
          { label: "Stay out of it", fx: { morale: 2, friends: -3, file: -2 },
            out: "You stay out of it. The software does not stay out, and that captain is never on your crew again." },
          { label: "Offer to be a witness", fx: { friends: 4, file: 3, rest: -3, morale: -2, plant: { card: "cb_fr_mediation", in: [2, 5] } },
            out: "{purser.name} writes your name down and says it will be \"one meeting\". She says it as someone who has had one meeting." },
          { label: "Ask how long the roster remembers", fx: { morale: 3, file: -3, rest: -2 },
            risk: { p: 0.3, fx: { file: -5, career: -2 },
              out: "The answer is two years. Your name goes in the notes as \"curious\", beside a date." },
            out: "Two years, then a review. Whoever wrote the software has put a reminder in it." }
        ] },

      { id: "asg_fr_elearning", beat: "assignment", title: "YOUR OWN PACE", when: { base: ["frousse"] }, abs: 1, cooldown: 99,
        text: "Pilot e-learning is not scheduled: you do it at your own pace. Your own pace is three modules of fourteen, and a commission meets by 30 October to review how the year went. It is the second week of October.",
        options: [
          { label: "Do all fourteen tonight", fx: { rest: -8, file: 4, career: 3, morale: -3 },
            out: "By module nine the narrator and you are on first-name terms. Module fourteen is about fatigue." },
          { label: "One a day, on the sofa", fx: { rest: -3, file: 2, morale: -2, home: -2 },
            out: "Fourteen days later you have a certificate and a groove in the cushion." },
          { label: "Wait for the commission", fx: { rest: 2, morale: 3, file: -5 },
            risk: { p: 0.4, fx: { file: -8 },
              out: "The commission reviews the year. The year includes the modules, and the modules include a list of names." },
            out: "You pace yourself. At your own pace the deadline arrives, ahead of you, on the 30th." }
        ] },

      { id: "asg_fr_cycle", beat: "assignment", title: "THE INSTRUCTOR CYCLE", cast: "chief", when: { base: ["frousse"], level: ["long", "captain", "lhcaptain"] }, abs: 1, cooldown: 99,
        text: "{chief.name} invites you onto the instructor list. It is called a cycle: a selection valid for three years, six months' probation from your first lesson, and a list ordered by how few cycles you have done. You would be the first.",
        options: [
          { label: "Join the list", fx: { career: 8, rest: -6, home: -3, file: 2 },
            out: "You teach your first lesson in a simulator with a broken seat. The probation starts at the broken seat." },
          { label: "Defer a cycle", fx: { home: 3, career: -3, morale: -1 },
            out: "{chief.name} writes you down for the next cycle. The next cycle is three years." },
          { label: "Ask what happens after the second avenant", fx: { file: -2, morale: 2, career: 2, rest: -1 },
            out: "After the second three years, renewal is at the company's discretion. {chief.name} says \"discretion\" in a way that closes the folder." }
        ] },
    ],
    air: [
    ],
    ground: [
      { id: "gnd_boat_visit", beat: "ground", title: "THE BOAT, IN PERSON", when: { route: ["long", "overtime", "reserve"], base: ["frousse"], flags: ["met_cpt_moreau"] }, cooldown: 99,
        text: "Capt. Moreau keeps the boat in a marina near the {marinaCity} layover and has invited the whole crew. She is not a big boat. That is rather the point of her.",
        options: [
          { label: "Go sailing", fx: { friends: 6, morale: 4, rest: -6 },
            out: "The boat is small, the engine is old and the afternoon is perfect. Moreau explains the insurance history at anchor." },
          { label: "Plead jet lag", fx: { rest: 5, friends: -3, morale: -2 },
            out: "You sleep through the afternoon. The crew send forty photos of a boat that is not a big boat." }
        ] },

      // Air Frousse: Paris nightstop (base "frousse"). DRAFT copy for the author, see events-draft-copy.md.
      { id: "gnd_fr_orly", beat: "ground", title: "A NIGHTSTOP AT ORLY", cast: "crewing", when: { base: ["frousse"], route: ["overtime", "reserve"], level: ["short", "captain"] }, abs: 1, cooldown: 8,
        text: "The roster has a programmed nightstop at Orly. The pilot agreement promises nine hours of actual hotel presence, twelve after a night sector, unless you agree to less. {crewing.name} has a form for agreeing to less.",
        options: [
          { label: "Agree to eight hours", fx: { career: 4, file: 2, rest: -8, morale: -2 },
            risk: { p: 0.4, fx: { rest: -6, morale: -2 },
              out: "Eight hours includes the lift and the breakfast queue. You sleep for five." },
            out: "You sign. Eight hours of hotel presence is eight hours of the hotel being around you." },
          { label: "Hold to the nine", fx: { rest: 4, file: -3, career: -2, regard: { crewing: -1 } },
            out: "{crewing.name} finds another crew for the early. Your name goes in a column headed \"firm\"." },
          { label: "Ask for the twelve, it was a night sector", fx: { rest: 6, file: -4, morale: 2, regard: { crewing: -1 } },
            out: "Twelve hours it is. By hour ten you are awake in the hotel anyway, with permission." }
        ] },
    ],
    return: [
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = WORK;
  else (globalThis.PL2 = globalThis.PL2 || {}).frousseWork = WORK;
})();
