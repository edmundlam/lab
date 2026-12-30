/* Pilot Life v2, Lufthastig work file. DRAFT copy for the author to rewrite. Contract: content/index.js. */
(function () {
  const WORK = {
    assignment: [
      { id: "asg_de_dienstplan_pv", beat: "assignment", title: "A GENERAL RULE, AND YOUR OWN", cast: "crewing", abs: 1, cooldown: 12,
        text: "A notice says that from next month duty days are swapped through an app. {crewing.name} explains that a general rule on rostering needs the Personalvertretung's consent under the collective agreement, while a change to your own Dienstplan does not. Yours has been changed twice since Monday, which {crewing.name} files under the second kind.",
        options: [
          { label: "Take the app to the Personalvertretung", fx: { morale: 3, friends: 3, rest: -3, file: -1, flag: ["de_pv"] },
            out: "The Personalvertretung meets on Thursday, reads the notice aloud and finds a paragraph nobody had signed." },
          { label: "Use the app and say nothing", fx: { career: 3, file: 2, morale: -3, home: -2 },
            out: "The app works. It works on Sundays too." },
          { label: "Ask which of the two this is", fx: { morale: 2, file: -2, rest: -1 },
            out: "{crewing.name} says it depends. You write \"depends\" in the margin." }
        ] },
      { id: "asg_de_verdi", beat: "assignment", title: "ONE UNION FOR THE WHOLE AIRCRAFT", cast: "purser", when: { level: ["sister"] }, abs: 1, cooldown: 99,
        text: "At {sister}, cockpit and cabin belong to the same union, and the collective agreements have years left to run. The members' meeting is Thursday at 18:00. The agenda has one item. {purser.name} has brought a second, written in biro on the back of the first.",
        options: [
          { label: "Go, and speak to the second item", fx: { friends: 4, morale: 3, rest: -3, file: -2, flag: ["union"] },
            out: "The second item takes forty minutes and comes with a vote. You are on a subcommittee before the biscuits." },
          { label: "Go, and sit at the back", fx: { friends: 2, morale: 1, rest: -2 },
            out: "You hear both items. The biscuits start at the back." },
          { label: "Read the minutes", fx: { rest: 3, friends: -3, morale: 1, file: -1 },
            out: "The minutes are accurate. They list you under \"apologies\", where the cabin has already put you." }
        ] },
      { id: "asg_de_seniority", beat: "assignment", title: "THE OTHER LIST", when: { level: ["sister"] }, abs: 1, cooldown: 99,
        text: "{airline} offers {sister} pilots a place on its own list. The conditions fit on one line: your years at {sister} count for the licence and not for the list, which you would join at the bottom. A colleague has already worked out how many people are above you. The number has a decimal in it, because of someone's maternity leave.",
        options: [
          { label: "Take the place", fx: { career: 6, home: -4, morale: -2, friends: -2, flag: ["de_reset_yes"], plant: { card: "cb_de_reset_answer", in: [2, 4] } },
            out: "Your name goes on the new list at the bottom. The bottom, you learn, is roomy." },
          { label: "Stay at {sister}", fx: { home: 3, career: -3, morale: 1, plant: { card: "cb_de_reset_answer", in: [2, 4] } },
            out: "You stay. The colleague with the number sends it to you again, in case it is useful." },
          { label: "Ask what the list does for you at forty", fx: { file: -2, morale: 2, rest: -1 },
            out: "Nobody can say what happens at forty. Someone offers to ask the Personalvertretung, who offer to ask." }
        ] },
      { id: "asg_de_extension", beat: "assignment", title: "TWICE IN SEVEN DAYS", cast: "crewing", when: { level: ["sister", "short", "captain"] }, abs: 1, cooldown: 10,
        text: "Your Dienstplan has planned extensions on Monday and Saturday: the duty day may run an hour longer, at most twice in any seven days. {crewing.name} has also pencilled one for Sunday, and explains that Sunday belongs to a different seven days. It is the same seven days.",
        options: [
          { label: "Fly all three", fx: { career: 4, file: 2, rest: -7, home: -2 },
            risk: { p: 0.3, fx: { rest: -4, file: -3 },
              out: "On Sunday the extension is used in full, plus ten minutes you do not remember." },
            out: "You fly all three. The Dienstplan reads Mon, Sat, Sun, and every one of them says \"planned\"." },
          { label: "Point at the calendar", fx: { rest: 3, file: -3, regard: { crewing: -1 } },
            out: "{crewing.name} counts on a calendar, aloud, to seven, and moves Sunday." },
          { label: "Swap Sunday with a colleague", fx: { friends: -2, rest: 2, morale: 1, file: -1 },
            out: "Your colleague takes Sunday and keeps the credit. The credit is a Bavarian pretzel." }
        ] }
    ],
    air: [
      { id: "air_de_briefings", beat: "air", title: "TWO BRIEFINGS, ONE UMLAUF", cast: "purser", abs: 1, cooldown: 10,
        text: "{purser.name} briefs the cabin on safety, service and stations, and then you join for weather and flight time. Two briefings, one Umlauf. The word also means the turnaround, so the cabin has concluded that the rotation ended an hour ago and is now boarding for the next.",
        options: [
          { label: "Join the cabin briefing from the start", fx: { friends: 3, rest: -2, file: 2 },
            out: "You hear service before weather. The crew hear weather before you have finished with it." },
          { label: "Join for your part only", fx: { rest: 1, friends: -1, file: -1 },
            out: "You arrive for weather and flight time, exactly. {purser.name} says \"thank you, Cockpit\" as if returning a coat." },
          { label: "Use the word properly", fx: { morale: 2, file: -2, friends: -1 },
            out: "You explain both meanings of Umlauf. By the end the cabin knows both and is using neither." }
        ] },
      { id: "air_de_aerodrome", beat: "air", title: "THE AIRLINE'S OWN LIST", cast: "captain", when: { level: ["sister", "short"] }, abs: 1, cooldown: 12,
        text: "Today's alternate is on {airline}'s own list of special aerodromes. The operator's list, not a national one, says whether it takes a simulator session or a visit, and who may fly the approach. {captain.name} flew the visit. You flew the simulator, in March, in a good mood.",
        options: [
          { label: "Brief it twice, aloud", fx: { rest: -3, file: 3, career: 1, morale: 1 },
            out: "{captain.name} listens to both passes and corrects nothing." },
          { label: "Leave the approach to {captain.name}", fx: { friends: 2, file: -1, morale: -1 },
            out: "{captain.name} flies it and describes the hill as you go past it. You learn the hill's name." },
          { label: "Ask dispatch for another alternate", fx: { file: -3, rest: -2, career: 1 },
            out: "Dispatch finds another alternate, further away, with a longer fuel line and a shorter list." }
        ] }
    ],
    ground: [
      { id: "gnd_de_holdover", beat: "ground", title: "TWENTY MINUTES, GENEROUSLY", cast: "captain", when: { level: ["sister", "short"] }, abs: 1, cooldown: 8,
        text: "Snow at the hub. De-icing is done, and the holdover time on the card can be under twenty minutes. The taxi queue is twenty-five long. {captain.name} says that holdover starts at the last application of anti-icing fluid, in the voice of someone reading a thing aloud to a wall.",
        options: [
          { label: "Go back for a second de-icing", fx: { rest: -2, home: -2, file: 2, morale: -1 },
            out: "The second de-icing costs forty minutes and a connection for fourteen passengers, none of whom were on the wing." },
          { label: "Take a place further up the queue", fx: { career: 2, file: -2, rest: -3 },
            risk: { p: 0.3, fx: { file: -4, morale: -3 },
              out: "The wing is checked at the runway. The queue is behind you and the de-icing truck is behind the queue." },
            out: "{captain.name} asks for the front of the queue and gets a place in the middle." },
          { label: "Ask ground to re-time the queue", fx: { friends: 1, file: -2, rest: -2 },
            out: "Ground tells you the queue is the queue. The snow tells you the same, with less patience." }
        ] },
      { id: "gnd_de_yearly_fuel", beat: "ground", title: "A YEARLY FIGURE, TODAY", when: { level: ["short", "long", "captain", "lhcaptain"] }, abs: 1, cooldown: 12,
        text: "A dispatch note reminds you that the airline must take on at least ninety per cent of its yearly fuel needs at each airport in scope. The note is accurate, and it is yearly: it says nothing about what to take today, or about the reserve, which it does not mention.",
        options: [
          { label: "Take the planned fuel and a margin", fx: { file: -2, rest: -1, morale: 1 },
            out: "The margin is two hundred kilos, entered in the box labelled \"captain's\"." },
          { label: "Take the plan exactly", fx: { career: 3, file: 2, rest: -2 },
            risk: { p: 0.3, fx: { file: -4, morale: -2 },
              out: "The weather at the destination turns worse than forecast. You and the weather agree on the next fuel number." },
            out: "You take the plan exactly. The plan is a neat piece of work." },
          { label: "Ask dispatch to read the rule aloud", fx: { morale: 2, file: -2, friends: -1 },
            out: "Dispatch reads it aloud and agrees that it is yearly. That is the whole of the debate." }
        ] },
      { id: "gnd_de_coffee", beat: "ground", title: "COFFEE BY THE GRAM", when: { level: ["sister", "short", "long"], flags: ["met_cpt_vogel"] }, abs: 1, cooldown: 99,
        text: "Kpt. Vogel has brought a kitchen scale to the crew room. The coffee is weighed by the gram, and the weather will be briefed at the same pace.",
        options: [
          { label: "Take the weighed cup", fx: { friends: 3, morale: 2, rest: -2 },
            out: "It is eleven grams of very good coffee. Vogel writes the figure down, for the first time in twenty-six years, in pencil." },
          { label: "Bring your own", fx: { friends: -2, rest: 1, morale: 1, file: -1 },
            out: "Vogel weighs your cup as well and says nothing." }
        ] },
      // DRAFT copy for the author to rewrite: the payoff for Kpt. Hartmann, as gnd_de_coffee is for Vogel.
      { id: "gnd_de_footnotes", beat: "ground", title: "THE FOOTNOTES, ALOUD", when: { level: ["sister", "short"], flags: ["met_cpt_hartmann"] }, abs: 1, cooldown: 99,
        text: "Kpt. Hartmann has printed the Dienstplan for the whole month and would like to read the footnotes at report, since nobody has asked about them yet. He has never been late, and he is early for this.",
        options: [
          { label: "Follow along in your own copy", fx: { friends: 3, morale: 1, rest: -2 },
            out: "There are nine footnotes. Hartmann reads the ninth twice, because it says the eighth still applies, and thanks you for not asking." },
          { label: "Ask whether the footnotes are on the checkride", fx: { friends: -2, rest: 2, file: -1 },
            out: "Hartmann says that everything is on the checkride, and that the checkride is the month. He is, by his own record, never wrong about this." }
        ] }
    ],
    return: [
      { id: "ret_de_fatigue", beat: "return", title: "THE FORM EXISTS", cast: "crewing", abs: 1, cooldown: 10,
        text: "The inbound was late and tomorrow's report is 05:40. You have slept in short pieces for two nights. The fatigue report form exists, it takes ten minutes, and you are not certain that it exists for you. {crewing.name} is on the phone line and is not yet asking about tomorrow.",
        options: [
          { label: "File the fatigue report", fx: { rest: 5, file: -3, career: -2, regard: { crewing: -1 }, flag: ["reports_filed"] },
            out: "{crewing.name} takes the report and finds someone for the 05:40. It is handled correctly, and a little coolly." },
          { label: "Call in sick", fx: { rest: 5, morale: -3, file: -2 },
            out: "You are sick, officially. The form for it is shorter and the record for it is worse." },
          { label: "Fly the 05:40", fx: { career: 3, rest: -8, file: 2 },
            risk: { p: 0.4, fx: { rest: -5, file: -4, morale: -3 },
              out: "On the second sector you notice you have read the same line three times. You tell {crewing.name} afterwards, which is later than it should have been." },
            out: "You fly it. You do not write that you did, and nobody asks." }
        ] },
      { id: "ret_de_discretion_fo", beat: "return", title: "THE COMMANDER ASKS YOU", cast: "captain", when: { level: ["sister", "short", "long"] }, abs: 1, cooldown: 12,
        text: "The sector home would end past the limit. {captain.name} is considering commander's discretion: unforeseen circumstances, up to two more hours, and a report to the operator afterwards. It is the commander's decision, and {captain.name} asks what you think. They ask it as someone who has already been asked.",
        options: [
          { label: "Support it, with a rest plan", fx: { rest: -5, career: 4, file: 2, flag: ["reports_filed"] },
            risk: { p: 0.3, fx: { rest: -5, file: -3 },
              out: "The rest plan is a good one. The last twenty minutes are not on it." },
            out: "You support it, and agree who watches whom. {captain.name} writes the report with you reading over it." },
          { label: "Say you are not fit for it", fx: { rest: 4, file: -3, friends: 1, career: -1 },
            out: "{captain.name} nods, deletes a sentence and finds a standby crew. Neither of you refers to it again." },
          { label: "Ask what was unforeseen", fx: { morale: 2, file: 1, rest: -2 },
            out: "The unforeseen thing is the thunderstorm. It was foreseen in the forecast, which {captain.name} says is a separate matter." }
        ] }
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = WORK;
  else (globalThis.PL2 = globalThis.PL2 || {}).lufthastigWork = WORK;
})();
