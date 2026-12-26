/* Pilot Life v2 home deck: time off, HOME and FRIENDS. Data only.
   Every card carries a burner tag and is never drawn while that burner is out. HOME means parents, siblings and
   dating for a single pilot, a partner for a partnered one, a partner and kids for the kids setup. */
(function () {
  const COUPLED = ["partnered", "kids"];
  const DECK = [
    { id: "home_boiler", beat: "home", title: "THE BOILER DIES", burner: "home", abs: 1,
      text: "The boiler dies on your first day off. It is January in spirit.",
      options: [
        { label: "Pay the emergency plumber", when: { noFlags: ["loan", "money_trouble"] }, why: "The loan payment went out yesterday.",
          fx: { home: 3, morale: -8 },
          out: "The plumber replaces it in a day and charges like a captain. The house is warm by dinner." },
        { label: "Cold showers", fx: { rest: -6, morale: -4, home: -2 },
          out: "You last eleven days. Hotel showers become the highlight of every trip." },
        { label: "Ask your parents", fx: { home: 5, morale: -6 },
          out: "Your father fixes it and explains how, for an hour. Your mother asks when you will be a captain." }
      ] },

    { id: "home_long_sleep", beat: "home", title: "THE FOURTEEN-HOUR SLEEP", burner: "home", abs: 1,
      text: "You get home at 09:00 and wake at 23:00. The house had a whole day without you and seems to have managed.",
      options: [
        { label: "Get up and join the evening", fx: { home: 6, rest: -5 },
          out: "You eat dinner at midnight in a dressing gown and hear about the day. It sounds like a good day." },
        { label: "Go back to sleep", fx: { rest: 8, home: -5, morale: -2 },
          out: "You sleep until Tuesday, which you think is Thursday." }
      ] },

    { id: "home_birthday", beat: "home", title: "DAY 3 IS A BIRTHDAY", cast: "partner", burner: "home", when: { homeSetup: COUPLED }, cooldown: 8,
      text: "{partner.name}'s birthday falls on day 3 of your next trip.",
      options: [
        { label: "Swap the trip", fx: { home: 8, file: -4, friends: -2 },
          out: "You make the birthday. Crewing makes a note, and you now owe someone a Christmas." },
        { label: "Video call from the hotel", fx: { home: -6, morale: -3 },
          out: "{partner.name} blows out the candles at a phone leaning on a jar. The hotel Wi-Fi freezes during the wish." },
        { label: "Ask {friend.name} to find you a swap", when: { perk: ["friends"] }, why: "Needs FRIENDS 70 or more: nobody in the crew room owes you yet.",
          fx: { home: 8, friends: -6, rest: -2 },
          out: "{friend.name} finds a first officer who owes them one. The birthday is lovely and you are asleep by ten." }
      ] },

    { id: "home_lisbon_job", beat: "home", title: "A JOB IN LISBON", cast: "partner", burner: "home", when: { homeSetup: ["partnered"] }, cooldown: 99,
      text: "{partner.name} has been offered a job in Lisbon.",
      options: [
        { label: "Move, and commute to work", fx: { home: 8, rest: -8, flag: ["commuter"] },
          out: "You move to Lisbon. Your commute to work is now a flight someone else flies." },
        { label: "Ask {partner.name} to decline", fx: { home: -10, career: 10, morale: -2 },
          out: "{partner.name} declines. Lisbon comes up from time to time, in arguments about the bins." },
        { label: "Go long-distance", fx: { home: -6, rest: 4, morale: -2 },
          out: "You now say goodbye at airports from both sides of the glass." }
      ] },

    { id: "home_wedding", beat: "home", title: "ARE WE DOING THIS", cast: "partner", burner: "home", when: { homeSetup: ["partnered"], noFlags: ["married"] }, cooldown: 6,
      text: "{partner.name} says, \"So, are we doing this?\"",
      options: [
        { label: "A big wedding", fx: { home: 10, rest: -6, flag: ["married"] },
          out: "The cake is shaped like an A320. Half the pilots in the room critique the flap setting." },
        { label: "Registry office and a pub", fx: { home: 6, friends: 4, rest: -2, flag: ["married"] },
          out: "Twelve guests, and you win the pub quiz. Crewing finds out from the photos." },
        { label: "\"After the next upgrade\"", fx: { home: -10, career: 12, morale: -2 },
          out: "{partner.name} nods and starts reading about upgrade timelines. They are long." }
      ] },

    { id: "home_nativity", beat: "home", title: "THE NATIVITY, TUESDAY 14:00", burner: "home", when: { homeSetup: ["kids"] }, cooldown: 8,
      text: "The youngest is a sheep in the nativity on Tuesday at 14:00. You are rostered on a Nice night-stop.",
      options: [
        { label: "Swap the Nice for an early", fx: { home: 8, rest: -8 },
          out: "You report at 05:10, land at 12:40 and are in the second row by 13:58, in uniform. The sheep waves." },
        { label: "Watch the video from Nice", fx: { home: -6, morale: -3 },
          out: "The sheep waves at the camera, which is to say at you." },
        { label: "Ask {crewing.name} nicely", when: { regard: { crewing: [1, 99] } }, why: "Crewing does not like you enough yet.",
          fx: { home: 8, file: -2, regard: { crewing: -1 } },
          out: "{crewing.name} finds you a Tuesday off and says it is the last time. It is not the last time." }
      ] },

    { id: "home_school_run", beat: "home", title: "THE SCHOOL RUN", burner: "home", when: { homeSetup: ["kids"] }, abs: 1,
      text: "You are home for four days and have been put in charge of the school run, a short-haul operation with worse passengers.",
      options: [
        { label: "Do every run", fx: { home: 8, rest: -6 },
          out: "You brief the car, run the checklist for lunchboxes and arrive on time four days out of four." },
        { label: "Do the runs, and the gate chat", fx: { home: 4, friends: 5, rest: -4 },
          out: "The other parents ask about the turbulence. You become, briefly, popular at the school gate." },
        { label: "Sleep through Thursday's", fx: { rest: 8, home: -6, morale: -2 },
          out: "Thursday's run is done by a neighbour, who mentions it to everyone." }
      ] },

    { id: "home_sunday_lunch", beat: "home", title: "SUNDAY LUNCH, 13:00 SHARP", cast: "parent", burner: "home", when: { homeSetup: ["single"] },
      text: "{parent.name} has made the lamb. Before the lamb is carved, the question is asked: when will you be a captain?",
      options: [
        { label: "Explain seniority, again", fx: { home: 6, morale: -4 },
          out: "You draw the seniority list on a napkin. {parent.name} keeps the napkin and asks again at dessert." },
        { label: "Say \"next year\"", fx: { home: 4, rest: -3, morale: 2 },
          out: "Nobody believes it, including you. You drive home full of lamb." },
        { label: "Bring {friend.name} as a buffer", when: { perk: ["friends"] }, why: "Needs FRIENDS 70 or more before anyone volunteers for this lunch.", fx: { home: 5, friends: -4, morale: 4, rest: -2 },
          out: "{friend.name} tells the goat story and the question is never asked. You owe {friend.name} a lamb." }
      ] },

    { id: "home_dating", beat: "home", title: "THE APP SAYS \"PILOT?\"", burner: "home", when: { homeSetup: ["single"] },
      text: "Your profile says pilot. Your matches want to know if you are always away. You are always away.",
      options: [
        { label: "Go on the date", fx: { home: 6, rest: -5 },
          out: "Dinner is lovely. They ask if you have seen the Northern Lights, and you have, from 38,000 feet, on a Tuesday." },
        { label: "Cancel for a standby", fx: { home: -5, file: 3, morale: -2 },
          out: "The standby is never called. The match is also never called." },
        { label: "Bring your roster to the first date", when: { absurdity: 3 }, why: "Only on Unhinged Ops.", fx: { home: 8, morale: -6 },
          out: "They read all of it, and stay. You marry them in your head on the drive home." }
      ] },

    { id: "home_intervention", beat: "home", title: "AN INTERVENTION", burner: "home", when: { home: [0, 30] }, cooldown: 6,
      text: "The people at home have booked dinner and a meeting for after it. There is a whiteboard. It says HOME, underlined twice.",
      options: [
        { label: "Take a month off at half pay", fx: { home: 15, career: -12, morale: 3 },
          out: "You take the month. Nobody at the airline notices, which is the point and also slightly hurtful." },
        { label: "Ask crewing for lighter lines", fx: { home: 10, file: -6, career: -4 },
          out: "Crewing puts you on the quiet list and HR writes \"change in commitment\" on your folder." },
        { label: "Promise next month will be better", fx: { home: 5, morale: -5 },
          out: "You promise. Everybody has heard it before, including you." }
      ] },

    { id: "home_party", beat: "home", title: "A PARTY ON SATURDAY", cast: "friend", burner: "friends",
      text: "{friend.name} is having a party on Saturday. You are rostered on a Saturday. You are always rostered on a Saturday.",
      options: [
        { label: "Swap and go", fx: { friends: 8, career: -4, rest: -3 },
          out: "You arrive with wine from the duty-free and leave at 03:00 with a new best friend from the kitchen." },
        { label: "Send a voice note from the crew bus", fx: { friends: -5, morale: -3 },
          out: "Your voice note is played to the party at full volume. Somebody replies with a photo of the cake." },
        { label: "Go straight from the airport in uniform", fx: { friends: 6, rest: -8, morale: 3 },
          out: "You are the only guest with epaulettes. Three people ask you to look at their holiday flights." }
      ] },

    { id: "home_group_chat", beat: "home", title: "THE GROUP CHAT", burner: "friends", abs: 1,
      text: "The school friends' group chat is planning a weekend away. The dates are on a roster you have not seen yet.",
      options: [
        { label: "Say yes and bid for the weekend", fx: { friends: 6, file: -3 },
          out: "You bid the weekend off and get it. Crewing gives you the Monday 05:10 as a souvenir." },
        { label: "Say \"probably\"", fx: { friends: -4, morale: -2 },
          out: "The chat has learned what \"probably\" means from a pilot. It books the house without you." },
        { label: "Organise it around your roster", fx: { friends: 8, rest: -6, morale: 2 },
          out: "You build the whole weekend in a spreadsheet around your duties. Everyone comes, and calls it the Roster." }
      ] },

    { id: "home_five_a_side", beat: "home", title: "FIVE-A-SIDE, WEDNESDAY", burner: "friends", abs: 1,
      text: "The crew-room five-a-side needs a keeper on Wednesday. You are free on a Wednesday, which has never happened before.",
      options: [
        { label: "Play", fx: { friends: 6, rest: -5, morale: 2 },
          out: "You concede nine goals and are named player of the match by a cabin crew vote." },
        { label: "Rest your back", fx: { rest: 5, friends: -4, morale: -2 },
          out: "They find a keeper from the engineers. The engineers win." }
      ] },

    { id: "home_old_friend", beat: "home", title: "WHAT DO YOU ACTUALLY DO", burner: "friends",
      text: "An old friend who does not fly asks what you actually do all day. They mean it kindly.",
      options: [
        { label: "Tell the whole truth, 04:00 reports included", fx: { friends: 6, morale: -5 },
          out: "They laugh until they cry and then ask, seriously, if you are all right. Saying it out loud does not help." },
        { label: "Make it sound like the films", fx: { morale: 6, rest: -6 },
          out: "They believe every word and ask for a cockpit visit. You spend your next day off arranging one." },
        { label: "Get them a staff-travel ticket", fx: { friends: 8, file: -5 },
          out: "They come on your Lisbon trip in flip-flops. The staff-travel dress code is now in your file." }
      ] }
  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckHome = DECK;
})();
