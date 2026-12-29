/* Pilot Life v2, Air Frousse life cards: home and special (check, callback, out, skeleton) decks. Data only.
   Export { home, special }: arrays of cards, each gated with when.base: ["frousse"]. lint.js fails a card here that is not gated to frousse. */
(function () {
  const LIFE = {
    home: [
      // Air Frousse: French home life and works council (base "frousse"). DRAFT copy for the author.
      { id: "home_fr_cse", beat: "home", title: "THE WORKS COUNCIL DRAW", cast: "friend", burner: "friends", when: { base: ["frousse"] }, abs: 2, cooldown: 14,
        text: "{friend.name} sits on the works council's social committee and has been given the Christmas draw: a weekend in the mountains and a regional gift basket of unknown origin. It is 22:00, and she has a drum and a conflict of interest.",
        options: [
          { label: "Help her count the baskets", fx: { friends: 5, rest: -4, morale: 2 },
            out: "There are forty baskets and thirty-nine tickets. The thirty-ninth person gets the cheese." },
          { label: "Draw the tickets", fx: { friends: 3, file: -3, morale: 3 },
            risk: { p: 0.3, fx: { friends: -3, file: -5 },
              out: "Your own ticket comes out of the drum, twice. The committee asks you to sit down and draw again." },
            out: "You draw the tickets from the drum. The weekend goes to a pilot who is delighted, and who is on the roster that weekend." },
          { label: "Take the cheese and go", fx: { rest: 3, friends: -4, morale: 1 },
            out: "{friend.name} gives you the cheese. It will be in your fridge until February, a quiet reproach." }
        ] },

      { id: "home_fr_sensitive", beat: "home", title: "THE 18:00 CALL", cast: "friend", burner: "friends", when: { base: ["frousse"] }, abs: 1, cooldown: 14,
        text: "{friend.name} is at your kitchen table with her phone in her hand. The company has called Wednesday's rotation sensitive, and cabin crew can withdraw from one by phoning production before 18:00, up to two days before. It is 17:52.",
        options: [
          { label: "Tell her to ring production", fx: { friends: 5, morale: 2, rest: -2 },
            out: "She rings at 17:58 and is put on hold. At 17:59 someone picks up, and she is in time by a minute." },
          { label: "Tell her to fly it", fx: { friends: -3, morale: 2, career: 2, rest: -2 },
            out: "She flies it. It is a very ordinary Wednesday, which is what she remembers saying about it." },
          { label: "Make tea and say nothing", fx: { rest: 2, friends: 2, home: -1, file: -1 },
            out: "She rings at 17:57 and is decided before the kettle is. You hear only the first half." }
        ] },

      { id: "home_fr_backtoback", beat: "home", title: "TWO ROTATIONS, ONE ROOM", cast: "friend", burner: "friends", when: { base: ["frousse"] }, abs: 1, cooldown: 14,
        text: "{friend.name} has volunteered for a back-to-back: two long rotations with a short rest between, spent in company accommodation near the airport, once a month at most. She lives eleven minutes from the airport and has asked you for the spare key.",
        options: [
          { label: "Water her plants", fx: { friends: 5, rest: -3, home: -2 },
            out: "The plants are fine. The cat on the sofa has been told you are the new regime." },
          { label: "Talk her out of it", fx: { friends: -2, morale: 3, rest: -2 },
            out: "She says she has always wanted a company room with a view of the car park. You do not win." },
          { label: "Take the spare key and the cat", fx: { friends: 3, home: -3, morale: 2, rest: -2 },
            out: "The key goes on the hook and the cat takes the sofa. You now have a cat." }
        ] },
    ],
    special: [
      { id: "cb_fr_mediation", beat: "callback", title: "THE HEARING, THURSDAY 10:00", cast: "purser", when: { base: ["frousse"] },
        text: "Management and HR sit across the table. {purser.name} has a typed statement. You have two paragraphs and a coffee.",
        options: [
          { label: "Read the two paragraphs", fx: { file: 2, morale: -3, rest: -2, friends: 2 },
            out: "The two paragraphs say what happened. They do not say who is right, which is deliberate." },
          { label: "Say you saw only the crew list", fx: { morale: 2, file: -2, friends: -2 },
            out: "The crew list is entered as evidence. It is the neatest document in the room." },
          { label: "Leave the coffee, and go", fx: { rest: 2, friends: -3, morale: -2, file: -1 },
            out: "You go. The follow-up is confidential, and so, you notice, are you." }
        ] },
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = LIFE;
  else (globalThis.PL2 = globalThis.PL2 || {}).frousseLife = LIFE;
})();
