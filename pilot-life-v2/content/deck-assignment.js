/* Pilot Life v2 assignment deck: crewing, the company, and bid dilemmas. Data only. */
(function () {
  const DECK = [
    { id: "asg_roster_change", beat: "assignment", title: "YOUR ROSTER HAS CHANGED", cast: "crewing", abs: 1,
      text: "YOUR ROSTER HAS CHANGED arrives at 23:04 on a day off. The subject line is in capitals. So is the body.",
      options: [
        { label: "Read it now", fx: { rest: -4, file: 2, career: 4, regard: { crewing: 1 } },
          out: "Your Thursday off is now a Zurich return. {crewing.name} logs your acknowledgement at 23:05, with thanks." },
        { label: "Leave it until 09:00", fx: { morale: 5, rest: 3, file: -5 },
          out: "At 09:00 you learn you report at 10:10. You make it, unshaved, and crewing notes the unshaved." }
      ] },

    { id: "asg_swap_price", beat: "assignment", title: "A SWAP, FOR A PRICE",
      text: "A colleague offers to take your Sunday four-sector early via Bilbao. They have done this before, and they have a price list.",
      options: [
        { label: "Owe them a Christmas", fx: { rest: 8, home: 3, morale: -4, flag: ["owes_christmas"] },
          out: "The early is someone else's now. Your phone gets a thumbs-up and a calendar invite for 25 December." },
        { label: "Fly it", fx: { rest: -8, file: 3, career: 6 },
          out: "It is exactly as bad as the roster promised, and the roster is never wrong about that." },
        { label: "Ask {friend.name} to find you a swap", when: { perk: ["friends"] }, why: "Needs FRIENDS 70 or more: nobody in the crew room owes you yet.",
          fx: { friends: -5, rest: 8, morale: -2 },
          out: "{friend.name} finds a first officer in the crew room who owes them a favour. You owe {friend.name} a dinner." }
      ] },

    { id: "asg_xmas_cover", beat: "assignment", title: "COVER MY CHRISTMAS", cast: "captain", cooldown: 8,
      text: "{captain.name} begs you to take their Christmas trip. They have brought a photo of their grandchildren as evidence.",
      options: [
        { label: "Take it", fx: { home: -12, morale: -3, file: 2, career: 8, regard: { captain: 2 } },
          out: "Christmas dinner comes in a foil tray over the Alps. {captain.name} sends a photo of theirs." },
        { label: "Refuse", fx: { home: 6, file: -3, regard: { captain: -1 } },
          out: "{captain.name} asks four other people, loudly, in the crew room." },
        { label: "Ask them to cover your Boxing Day", when: { regard: { captain: [2, 99] } }, why: "Needs a captain who owes you one.",
          fx: { home: 8, morale: 4, rest: -3, regard: { captain: -2 } },
          out: "{captain.name} covers your Boxing Day and you cover their Christmas Eve. You both think you won." }
      ] },

    { id: "asg_trade_board", beat: "assignment", title: "THE TRADE BOARD", when: { level: ["long"] }, routes: ["long"],
      text: "On the trip trade board, someone offers your dream trip, Cape Town in February, for your Christmas off.",
      options: [
        { label: "Accept", fx: { morale: 10, home: -12, rest: -3 },
          out: "February in Cape Town is everything you hoped. Christmas is a crew-meal turkey over the Sahara." },
        { label: "Refuse", fx: { home: 6, morale: -5 },
          out: "You keep Christmas. Cape Town goes to someone who does not even like wine." },
        { label: "Counter with a Delhi red-eye", when: { seniority: [30, 100] }, why: "Needs seniority 30 or more: nobody trades Cape Town with a junior.", fx: { morale: 6, home: 6, file: -5 },
          out: "They take the Delhi red-eye, for reasons of their own, and the fleet office asks why two senior pilots are trading in the corridor." }
      ] },

    { id: "asg_leave_bid", beat: "assignment", title: "SUMMER LEAVE BID", abs: 1,
      text: "The summer leave bid goes by seniority. You got two weeks in November.",
      options: [
        { label: "Swap with a colleague who has kids", fx: { home: -8, morale: -3, file: 3, friends: 3 },
          out: "Their children get half-term at the beach. Your home gets an explanation of seniority." },
        { label: "Take November", fx: { rest: 8, home: -6, morale: -2 },
          out: "Lanzarote is lovely in November. Nobody you know can come." },
        { label: "Take it up with the union", when: { flags: ["union"] }, why: "You are not in the union.",
          fx: { home: 8, morale: -6, friends: 3 },
          out: "The union finds a clause. The clause finds you a week in August and a meeting with the fleet office." }
      ] },

    { id: "asg_strike_ballot", beat: "assignment", title: "STRIKE BALLOT", when: { level: ["short", "long", "captain"] }, cooldown: 10,
      text: "The union ballots for strike action over pensions. The company sends a video of the CEO in a cardigan.",
      options: [
        { label: "Vote yes", fx: { friends: 6, file: -5, flag: ["union"] },
          out: "The vote is 94% yes. The company finds the result disappointing, in a memo that opens \"Chers collègues\"." },
        { label: "Vote no", fx: { file: 4, friends: -6, morale: -2 },
          out: "The ballot is secret. Your face is not." },
        { label: "Abstain", fx: { morale: -6, rest: 2 },
          out: "Both sides take it personally." }
      ] },

    { id: "asg_merger", beat: "assignment", title: "THE LISTS ARE MERGING", when: { level: ["short", "long", "captain"] }, cooldown: 99,
      text: "Air Frousse is absorbing a regional airline. The two seniority lists will be integrated, a word that has never meant good news.",
      options: [
        { label: "Accept the integration", fx: { seniority: -8, morale: -6, file: 3 },
          out: "You drop down the list overnight, behind people who flew turboprops last week. The newsletter calls it a family." },
        { label: "Fight it through the union", when: { flags: ["union"] }, why: "You are not in the union.", fx: { seniority: 6, rest: -6, friends: 4 },
          out: "The arbitration takes a year and gets your old number back, and a few more. The fleet office remembers your face." },
        { label: "Write to the Chief Pilot", fx: { seniority: 3, rest: -5, file: 2, regard: { chief: -1 } },
          out: "Your letter is eight pages. The reply is two lines and grants you a few places, apparently to make the letters stop." }
      ] },

    { id: "asg_licence_shirt", beat: "assignment", title: "LICENCE IN YESTERDAY'S SHIRT", cast: "crewing", cooldown: 99, abs: 1,
      text: "It is 05:20. Your licence is in yesterday's shirt, and yesterday's shirt is in the wash.",
      options: [
        { label: "Taxi home", fx: { rest: -6, morale: -3, file: 2 },
          out: "The shirt is in the wash. The licence, being laminated, has survived the rinse cycle." },
        { label: "Ask {crewing.name} to swap you out", fx: { file: -5, rest: 4, regard: { crewing: -1 } },
          out: "{crewing.name} swaps you out, sighing audibly. Your licence spends the day at home, rested." },
        { label: "Ask {partner.name} to bring it", when: { homeSetup: ["partnered", "kids"] }, why: "Needs someone at home who is awake at 05:20.", fx: { home: -6, morale: -2, file: 2 },
          out: "{partner.name} arrives at 05:50 in a coat over pyjamas and hands it over without a word. The word comes later." }
      ] },

    { id: "asg_commute", beat: "assignment", title: "NO. 14 ON THE LIST", when: { flags: ["commuter"] }, abs: 1,
      text: "You are commuting in on staff travel, No. 14 on the standby list for the only flight that gets you to your 06:00 report.",
      options: [
        { label: "Buy a full-fare ticket", fx: { morale: -6, file: 2 },
          out: "The ticket costs more than the trip pays. The seat is beside the lavatory." },
        { label: "Call crewing now", fx: { file: -5, rest: 5 },
          out: "Crewing finds a standby pilot and makes a note. The note mentions where you live." },
        { label: "Sleep on {friend.name}'s sofa near the airport", when: { perk: ["friends"] }, why: "Needs FRIENDS 70 or more before you can ask for a sofa.", fx: { friends: -4, rest: 6, morale: -2 },
          out: "{friend.name}'s sofa is a metre too short and five minutes from the crew room. You report early and bent." }
      ] },

    { id: "asg_fuel_table", beat: "assignment", title: "THE FUEL LEAGUE TABLE", cast: "chief", abs: 1,
      text: "{chief.name} emails the extra-fuel league table to every pilot. You are an outlier, highlighted in a colour.",
      options: [
        { label: "Keep carrying extra", fx: { file: -6, rest: 3, morale: 2, flag: ["fuel_outlier", "fuel_table"] },
          out: "The fuel office adds you to a newsletter. You are the newsletter." },
        { label: "Take the minimum from now on", fx: { file: 3, career: 12, rest: -5, flag: ["fuel_table"] },
          out: "You land with exactly the planned fuel and a slightly faster pulse. The fuel office sends a smiley, inside a spreadsheet." }
      ] },

    { id: "asg_gulf_offer", beat: "assignment", title: "TAX-FREE, WITH VILLA", when: { years: [8, 99], noFlags: ["gulf_dream"] }, cooldown: 99,
      text: "A Gulf carrier offers tax-free pay, a villa and a pool. The recruiter's email signature is longer than your contract.",
      options: [
        { label: "Take it seriously", fx: { morale: 6, file: -4, flag: ["gulf_dream"] },
          out: "You download the contract. Page nine is mostly about the pool." },
        { label: "Use it as leverage", fx: { career: 14, file: -6, regard: { chief: -1 } },
          out: "The fleet office finds a training slot that was not there yesterday, and a note for your file." },
        { label: "Delete it", fx: { file: 3, morale: -4 },
          out: "You delete it and feel principled. You check the deleted folder twice." }
      ] },

    { id: "asg_reserve", beat: "assignment", title: "PHONE ON FROM 04:00", when: { route: ["reserve"] }, routes: ["reserve"], cooldown: 2,
      text: "Home standby from 04:00. You are dressed, shaved and two minutes from the car, in case the phone rings. Crewing has your number, your address and, since last month, your dentist's.",
      options: [
        { label: "Sit by the phone in uniform", fx: { rest: -6, home: -6, file: 4 },
          out: "The phone rings once. It is a survey about your last flight." },
        { label: "Breakfast out, phone face up", fx: { home: 6, morale: 3, file: -4 },
          out: "The call comes as the toast arrives. You eat it in the car, on the way to Billund, and report eleven minutes late." },
        { label: "Change into jeans and hope", fx: { morale: 6, rest: 2, file: -6 },
          out: "Ten minutes later crewing calls with a Bilbao turn. You put the uniform back on with the buttons wrong." }
      ] },

    { id: "asg_overtime", beat: "assignment", title: "THE OVERTIME HOOVER", cast: "crewing", when: { route: ["overtime"] }, routes: ["overtime"], cooldown: 2,
      text: "{crewing.name} has a trip nobody wanted: four sectors, a nightstop in Clermont-Ferrand and a 05:10 report, and a special voice for it.",
      options: [
        { label: "Take it", fx: { career: 12, rest: -8, home: -4 },
          out: "You take it. The Clermont-Ferrand hotel has a kettle and a view of another hotel." },
        { label: "Take it, for the good biscuits", when: { regard: { crewing: [1, 99] } }, why: "Crewing does not like you enough yet.",
          fx: { career: 12, rest: -5, morale: 4 },
          out: "{crewing.name} produces the good biscuits from a locked drawer. Nobody in the crew room believes you." },
        { label: "Not this one", fx: { rest: 4, file: -4, regard: { crewing: -1 } },
          out: "{crewing.name} writes something on a sticky note and puts it on your folder." }
      ] },

    { id: "asg_christmas_due", beat: "assignment", title: "25 DECEMBER, AS AGREED", when: { flags: ["owes_christmas"] }, cooldown: 99,
      text: "The calendar invite from the Bilbao swap has come due. Your colleague would like their Christmas, and has attached a photo of their turkey.",
      options: [
        { label: "Fly their Christmas", fx: { home: -10, morale: -3, file: 3, career: 4, unflag: ["owes_christmas"] },
          out: "Christmas dinner is a crew-meal turkey over Lyon. Your colleague sends a photo of theirs, carved." },
        { label: "Buy your way out with two earlies", fx: { rest: -10, home: 4, unflag: ["owes_christmas"] },
          out: "They take two of your earlies instead. You are home for Christmas, and asleep for most of it." },
        { label: "Pretend you never saw the invite", fx: { morale: 4, friends: -8, file: -3, unflag: ["owes_christmas"] },
          out: "Your colleague tells the crew room. The crew room has a long memory and a group chat." }
      ] },

    { id: "asg_ccq", beat: "assignment", title: "VOLUNTEERS WANTED", when: { level: ["short"] }, cooldown: 99,
      text: "Training wants volunteers for an early A350 course. Eight days of differences, starting Monday.",
      options: [
        { label: "Volunteer", fx: { career: 14, rest: -8, home: -4 },
          out: "Eight days of differences training. The main difference is where the cupholders are." },
        { label: "Not now", fx: { rest: 4, career: -4 },
          out: "Training finds a keener volunteer and thanks you for not wasting the slot." }
      ] },

    { id: "asg_chief_word", beat: "assignment", title: "A WORD WITH THE CHIEF PILOT", cast: "chief", when: { file: [0, 40] },
      text: "{chief.name} would like a word, and has printed your file in colour.",
      options: [
        { label: "Apologise for everything in it", fx: { file: 8, morale: -8 },
          out: "You apologise for eleven things, three of which were not you. {chief.name} accepts all eleven." },
        { label: "Bring your union rep", when: { flags: ["union"] }, why: "You are not in the union.", fx: { file: 6, friends: 3, career: -6 },
          out: "Your rep quotes the agreement from memory. {chief.name} closes the file, and also the door to the command course." },
        { label: "Argue your case", fx: { file: -4, morale: 5, regard: { chief: -1 } },
          out: "You win the argument. {chief.name} writes \"robust\" in the margin, which is not a compliment here." }
      ] }
  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckAssignment = DECK;
})();
