/* Pilot Life v2 return deck: the tired flight home, and the reports it leaves behind. Data only.
   A report option either files it (costs REST, protects FILE) or lets it go (saves REST, plants a skeleton). */
(function () {
  const FO_LEVELS = ["sister", "short", "long"];
  const DECK = [
    { id: "ret_long_landing", beat: "return", title: "A LONG LANDING",
      text: "Tired, late, wet runway. You touch down past the markers. Nobody in the back noticed.",
      options: [
        { label: "File it", fx: { file: 2, rest: -5, morale: -2, skill: 1 },
          out: "Twenty minutes of forms at 01:00. Safety thanks you in a template, and the report sits on your file as a good mark." },
        { label: "Let it go", fx: { rest: 6, morale: -1, plant: { card: "skel_long_landing", in: [2, 5] } },
          out: "You are home by 00:40. The data recorder is not." }
      ] },

    { id: "ret_microsleep", beat: "return", title: "YOU JOLT AWAKE", when: { rest: [0, 45] },
      text: "You jolt awake, and the other pilot is reading the paper. Neither of you mentions the last four minutes.",
      options: [
        { label: "Tell them, and file a fatigue report", fx: { file: 2, rest: -3, morale: -3 },
          out: "The other pilot admits to two minutes of their own. The report has two authors and takes an hour." },
        { label: "Coffee, say nothing", fx: { rest: 4, morale: -1, plant: { card: "skel_microsleep", in: [2, 5] } },
          out: "The coffee lasts twenty minutes. The four minutes last longer." },
        { label: "Brief controlled rest, by the book", when: { skill: [55, 999] }, why: "Needs the training to know the procedure cold.",
          fx: { rest: 8, morale: -2 },
          out: "You take forty minutes, briefed and timed, and wake at the agreed minute to a coffee." }
      ] },

    { id: "ret_two_more_hours", beat: "return", title: "TWO MORE HOURS", cast: "captain", when: { level: FO_LEVELS },
      text: "Heraklion, 34 degrees, 180 boarded, and the delay will take you into commander's discretion. {captain.name} asks how you feel about two more hours.",
      options: [
        { label: "\"Fine\"", fx: { rest: -10, file: 2, career: 8, regard: { captain: 1 } },
          out: "It is not fine by hour twelve. It is in writing by hour fourteen, with both your names on it." },
        { label: "\"I'm fatigued\"", fx: { rest: 5, file: -3, regard: { captain: 1 } },
          out: "{captain.name} refuses for you both, with visible relief. They were waiting for someone to say it." }
      ] },

    { id: "ret_discretion", beat: "return", title: "COMMANDER'S DISCRETION", cast: "crewing", when: { level: ["captain"] },
      text: "{crewing.name} asks for commander's discretion: two more hours, \"if you're comfortable\". Crewing is comfortable. Crewing is at home.",
      options: [
        { label: "Extend, after asking the crew", fx: { rest: -10, file: 2, career: 6, regard: { crewing: 1 } },
          out: "The crew agree, some of them out loud. You file the discretion report from a hotel bed at 02:40." },
        { label: "Refuse", fx: { rest: 5, file: -3, regard: { crewing: -1 } },
          out: "{crewing.name} finds a standby crew, and a tone of voice." }
      ] },

    { id: "ret_holding", beat: "return", title: "HOLDING AT THE HUB", cooldown: 8,
      text: "Thunderstorms at the hub. You are holding with fuel at the planned minimum, and the approach is not getting any shorter.",
      options: [
        { label: "Declare minimum fuel and divert", fx: { rest: -6, home: -5, file: 4 },
          out: "You land in Bremen with your reserve intact and 180 people who wanted Paris." },
        { label: "One more lap", fx: { career: 8, rest: -4, morale: -4 },
          out: "The approach comes on the last lap. FDM counts the fuel for you, in minutes, in an email." }
      ] },

    { id: "ret_laser", beat: "return", title: "GREEN LASER", abs: 1, cooldown: 99,
      text: "A green laser hits the flight deck on short final.",
      options: [
        { label: "Full report and police statement", fx: { rest: -6, file: 3 },
          out: "The police find him from your timestamp. He says he was looking for his cat." },
        { label: "Shrug it off", fx: { rest: 4, morale: -1, plant: { card: "skel_laser", in: [2, 5] } },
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

    { id: "ret_what_day", beat: "return", title: "IT IS TUESDAY. IT IS SATURDAY.", when: { rest: [0, 50] }, burner: "home",
      text: "You tell the cabin it is Tuesday. It is Saturday, and you have missed something at home.",
      options: [
        { label: "Apologise with airport flowers", fx: { home: -4, morale: -3 },
          out: "The flowers still have the price on. Whoever receives them reads it aloud." },
        { label: "Pretend you knew", fx: { home: -8, rest: 3, morale: -2 },
          out: "Everyone pretends to believe you, which is worse." },
        { label: "Buy a weekday pill organiser", fx: { morale: 5, home: -4, rest: -2, flag: ["organiser"] },
          out: "It holds no pills. It is the only thing in your house that knows it is Thursday." }
      ] },

    { id: "ret_rest_seat", beat: "return", title: "7K HAS A PHONE", when: { level: ["long"] }, abs: 3, cooldown: 99,
      text: "Your crew rest seat is a curtained business-class seat, and 7K is photographing you asleep.",
      options: [
        { label: "Wave", fx: { morale: 5, file: -5, flag: ["famous"] },
          out: "The caption reads WHO IS FLYING THE PLANE. Two other pilots are, but that does not trend." },
        { label: "Pretend to be a passenger", fx: { rest: 5, morale: -3 },
          out: "You ask 7K for a blanket. 7K gives you one." },
        { label: "Move to the galley", fx: { rest: -5, friends: 5, morale: 2 },
          out: "You sit on a jump seat by the ovens. The crew feed you the first-class cheese." }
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

    { id: "ret_no_handling", beat: "return", title: "NO HANDLING AGENT", cast: "purser", when: { level: ["captain"] },
      text: "You have diverted to a field where Air Frousse has no handling agent, and 180 people need hotels.",
      options: [
        { label: "Put the hotel deposit on your own card", fx: { file: 5, morale: -5, flag: ["money_trouble"] },
          out: "Yours is the only card at the desk. Ops repays it over three months, without interest or apology." },
        { label: "Let {purser.name} sort it out", fx: { rest: -6, friends: 4, regard: { purser: 1 } },
          out: "By 01:00 {purser.name} has found 180 beds, two coaches and a vegetarian option. You carry bags." }
      ] },

    { id: "ret_deadhead", beat: "return", title: "DEADHEADING IN 2A", abs: 1,
      text: "You are positioning home as a passenger, in uniform, bag on your knees. 2B asks if you are the pilot.",
      options: [
        { label: "Answer every question", fx: { rest: -5, morale: 3, file: 2 },
          out: "2B learns about crosswinds, crew meals and your pension. They give the flight five stars and name you." },
        { label: "Say you are an accountant", fx: { rest: 5, morale: -3 },
          out: "2B wants your view on their tax return. You give it, badly, for an hour." }
      ] },

    { id: "ret_bird_strike", beat: "return", title: "PIGEON, SMUG", when: { level: ["sister", "short", "captain"] },
      text: "On the last sector home, a pigeon, looking smug, meets the radome. The bird strike form is four pages.",
      options: [
        { label: "Fill in all four pages", fx: { file: 2, rest: -4, morale: -2 },
          out: "Engineering finds a dent, a feather and no pigeon. Safety files your form under COMPLETE." },
        { label: "Write NIL FURTHER", fx: { rest: 4, morale: -1, plant: { card: "skel_nil_further", in: [1, 4] } },
          out: "One line, signed, in the tray by 23:10. Safety will want a second line." },
        { label: "Enter the species as SMUG", when: { absurdity: 3 }, why: "Only on Unhinged Ops.", fx: { morale: 6, file: -4 },
          out: "Safety circulates it as an example of what not to write. It is the most-read form of the year." }
      ] }
  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckReturn = DECK;
})();
