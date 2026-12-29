/* Pilot Life v2 setup: backgrounds, home setups and the base. Data only.
   `start` holds deltas added to tuning.start. `drain` replaces tuning.drain per key. `perks` replaces fields of
   tuning.perks per burner (e.g. { home: { moraleRefill: 8 } }). `seniority` and `skill` are absolute starting values.
   A background's `age` replaces tuning.startAge. The home setup's overrides apply after the background's. */
(function () {
  const SETUP = {
    // The view puts "You are {startAge}." in front of the background text.
    prompts: {
      background: { title: "WHO ARE YOU?", text: "How did you get to the right seat? Whatever the answer, you start as a first officer at {sister}, the sister airline of {airline}." },
      home: { title: "WHAT IS WAITING AT HOME?", text: "Who do you go home to?" }
    },
    backgrounds: [
      {
        id: "cadet", name: "Bonded Cadet",
        blurb: "{airline} paid for your training, and {airline} remembers. Your file starts clean and supervised.",
        start: { file: 10, morale: -5 }, seniority: 12, skill: 42, flags: ["bonded"],
        perks: { file: { threshold: 65 } }
      },
      {
        id: "selfsponsored", name: "Self-Sponsored",
        blurb: "You paid for all of it. The loan has your name on it, and a very long tail.",
        start: { morale: 10, file: -5, rest: -5 }, seniority: 5, skill: 45, flags: ["loan"],
        drain: { morale: 1 }
      },
      {
        id: "military", name: "Ex-Military",
        blurb: "You flew fast jets. You now fly 180 passengers who ask about the snacks. You start later, so fewer trips.",
        start: { rest: 10, friends: -10, morale: -5 }, seniority: 0, skill: 58, flags: ["military"], age: 36,
        perks: { rest: { threshold: 60 } }
      }
    ],

    // HOME means different people per setup: parents, siblings and dating when single; a partner; a partner and kids.
    homeSetups: [
      {
        id: "single", name: "Single",
        blurb: "HOME is your parents, your sister and the dating apps. They miss you less loudly, and they also refill you less.",
        start: { home: -10, friends: 15 },
        drain: { home: 3, friends: 5 },
        perks: { home: { moraleRefill: 3 } }
      },
      {
        id: "partnered", name: "Partnered",
        blurb: "HOME is Camille, who has a job, opinions and a calendar with your roster on it in pencil.",
        start: { home: 10 }
      },
      {
        id: "kids", name: "Partner and kids",
        blurb: "HOME is a partner and two children. It drains fastest and pays back most. Sleep is a rumour.",
        start: { home: 15, rest: -5 },
        drain: { home: 5, rest: 2 },
        perks: { home: { moraleRefill: 9 } }
      }
    ],

    // The run's base id (state.base) and the bases on offer; the first build ships Air Frousse only.
    base: "frousse",
    bases: [{ id: "frousse", name: "Air Frousse", sister: "Transavachi", region: "EU",
      // Text slots (rules.js BASE_SLOTS): the home-country cities, capital and names the content refers to.
      dom1: "Lyon", dom2: "Nantes", dom3: "Bordeaux", dom4: "Toulouse", dom5: "Marseille", dom6: "Nice", dom7: "Clermont-Ferrand", dom8: "Reims",
      capital: "Paris", demonym: "French", memoGreeting: "Chers collègues", boatCaptain: "Capt. Moreau", boatCaptainShort: "Moreau",
      blurb: "The French flag carrier. The name means fright, and the staff handbook does not argue." }]
  };

  if (typeof module === "object" && module.exports) module.exports = SETUP;
  else (globalThis.PL2 = globalThis.PL2 || {}).setup = SETUP;
})();
