/* Pilot Life v2, Lufthastig life cards: home and special (callback) decks. Data only. DRAFT copy for the author to rewrite.
   Export { home, special }: arrays of cards, each gated with when.base: ["lufthastig"]. lint.js fails a card here that is not gated to lufthastig. */
(function () {
  const LIFE = {
    home: [
      { id: "home_de_bereitschaft", beat: "home", title: "BEREITSCHAFT, ON THE SOFA", cast: "partner", prop: "roster", burner: "home", when: { base: ["lufthastig"], homeSetup: ["partnered", "kids"] }, abs: 1, cooldown: 14,
        text: "Your Bereitschaft began at 05:00 and the phone has been face-up on the sofa arm since. It is 13:00. {partner.name} has booked a table for 14:00 and has asked whether the phone is coming.",
        options: [
          { label: "Take the phone to lunch", fx: { home: 3, rest: -3, morale: -2 },
            out: "The phone sits between the bread and the olives. It does not ring, and {partner.name} watches it throughout." },
          { label: "Stay home, ready to go", fx: { rest: 3, home: -5, morale: -2 },
            out: "You eat toast at the kitchen counter in your uniform trousers. At 18:00 the standby ends and nobody has called." },
          { label: "Ask {crewing.name} to release you", fx: { home: 4, file: -3, career: -1 },
            out: "{crewing.name} says the standby is a standby. At 13:40 it is released, and you are twenty minutes late to a table you are now expected to enjoy." }
        ] },
      { id: "home_de_dienstplan", beat: "home", title: "FOR THE MINUTES", cast: "friend", burner: "friends", when: { base: ["lufthastig"], flags: ["de_pv"] }, abs: 1, cooldown: 99,
        text: "{friend.name} sits on the Personalvertretung and has taken your app to the table. The new Dienstplan rule moves report times for the whole fleet, and the tariff says the Personalvertretung must be heard first. It has been announced, not heard. She would like a pilot's reaction \"for the minutes\".",
        options: [
          { label: "Give her a quote", fx: { friends: 5, file: -3, morale: 2, flag: ["union"] },
            out: "Your sentence goes into the minutes between the biscuits and the roster. It is the most complete one on the page." },
          { label: "Say you are not on record", fx: { friends: -3, file: 2, morale: -1 },
            out: "\"Off the record, then,\" says {friend.name}, and writes it down anyway under a different heading." },
          { label: "Ask what happens to the minutes", fx: { friends: 3, rest: -2, morale: 1 },
            out: "They are filed, she says, in the same cabinet as the app. You are reassured by the cabinet." }
        ] },
      { id: "home_de_survey", beat: "home", title: "THE SURVEY, OVER BEER", cast: "friend", burner: "friends", when: { base: ["lufthastig"] }, abs: 1, cooldown: 14,
        text: "A European survey of seven thousand pilots has been going around the crew rooms. {friend.name} has read it twice. \"One in four say they fly tired anyway,\" she says. \"I would like to know which row you are in.\"",
        options: [
          { label: "Tell her the truth", fx: { friends: 5, morale: -2, rest: -2 },
            out: "You say it aloud for the first time. She says nothing and refills the glasses, which is the correct response." },
          { label: "Say you always report", fx: { friends: -2, file: 3, morale: 1 },
            out: "She nods at the figure on the page, which says that few do." },
          { label: "Talk about the cabin side instead", fx: { friends: 3, rest: -1, morale: 2 },
            out: "{friend.name} has a view on cabin fatigue and takes forty minutes to deliver it. You are glad you asked." }
        ] },
      { id: "home_de_recovery", beat: "home", title: "TWO LOCAL NIGHTS", cast: "partner", prop: "roster", burner: "home", when: { base: ["lufthastig"], homeSetup: ["partnered", "kids"] }, abs: 1, cooldown: 14,
        text: "{partner.name} has counted. Your recovery period is thirty-six hours, including two local nights, and you land at 23:40 on a Friday. \"So the first night is tonight,\" says {partner.name}, \"and the second one is Sunday's?\" You explain that the Saturday morning counts as a day, but not as a night.",
        options: [
          { label: "Plan a Saturday walk", fx: { home: 5, rest: -3, morale: 1 },
            out: "The walk is two hours and the park has a lake. You sleep on the bench, which {partner.name} documents." },
          { label: "Sleep until Sunday", fx: { rest: 6, home: -4, morale: -1 },
            out: "You wake on Sunday at 11:00 with the legal minimum honoured. {partner.name} has been to the park alone." },
          { label: "Explain the rule at length", fx: { home: -4, file: 2, morale: 2 },
            out: "You give the whole rule, with the arithmetic. {partner.name} says that is very interesting, in a level voice." }
        ] },
      { id: "home_de_reset", beat: "home", title: "FROM THE SISTER, IN WRITING", cast: "partner", prop: "roster", burner: "home", when: { base: ["lufthastig"], level: ["short"], homeSetup: ["partnered", "kids"] }, abs: 1, cooldown: 99,
        text: "A letter from the sister airline offers you a {sister} transfer. The pay is better. The paragraph that matters is in the middle: your years of seniority begin again at zero. {partner.name} reads the letter twice, then reads the paragraph once more aloud.",
        options: [
          { label: "Say yes, on principle", fx: { career: 4, home: -4, morale: 2, flag: ["de_reset_yes"], plant: { card: "cb_de_reset_answer", in: [2, 4] } },
            out: "You mark the box. {partner.name} puts the letter in the folder labelled for the day you were sure." },
          { label: "Say no and stay", fx: { home: 4, career: -2, morale: -2, plant: { card: "cb_de_reset_answer", in: [2, 4] } },
            out: "You send a polite refusal. The reply says the offer \"remains open in the future\", which is a way of saying it will be more expensive." },
          { label: "Ask the Personalvertretung first", fx: { file: 2, rest: -2, home: 1, plant: { card: "cb_de_reset_answer", in: [2, 4] } },
            out: "The Personalvertretung gives you a form, a phone number and eleven minutes of her time, in that order." }
        ] }
    ],
    special: [
      { id: "cb_de_reset_answer", beat: "callback", title: "AT THE NEW DESK", cast: "partner", prop: "roster", burner: "home", when: { base: ["lufthastig"] },
        text: "A colleague who counted the seniority list and took the transfer anyway is on the phone. He is the most junior pilot on the fleet, and the most senior one at the pool. \"Come and see,\" he says. {partner.name} has already packed a lunch.",
        options: [
          { label: "Go and look", fx: { career: 3, home: 3, rest: -4 },
            out: "The new base has a good canteen and a smaller number on the seniority list. You keep both facts in mind on the way home." },
          { label: "Send a message back", fx: { friends: 2, morale: 2, career: -2 },
            out: "You send a long message and receive a short one: a photo of his new locker, number 12." },
          { label: "Compare lockers", when: { flags: ["de_reset_yes"] }, why: "You did not take the transfer.", fx: { friends: 4, morale: 2, career: 1, rest: -2 },
            out: "You started at the bottom on the same Monday. Your locker is number 13, and the two of you are neighbours." }
        ] }
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = LIFE;
  else (globalThis.PL2 = globalThis.PL2 || {}).lufthastigLife = LIFE;
})();
