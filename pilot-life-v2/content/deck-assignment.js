/* Pilot Life v2 assignment deck: crewing, the company, and bid dilemmas. Data only. */
(function () {
  const DECK = [
    { id: "asg_roster_change", beat: "assignment", title: "YOUR ROSTER HAS CHANGED", cast: "crewing", abs: 1, cooldown: 12,
      text: "YOUR ROSTER HAS CHANGED arrives at 23:04. Tomorrow is a home standby day. The subject line is in capitals. So is the body.",
      options: [
        { label: "Read it now", fx: { rest: -4, file: 2, career: 4, regard: { crewing: 1 } },
          out: "Your standby is now a Zurich return. {crewing.name} logs your acknowledgement at 23:05, with thanks." },
        { label: "Leave it until 09:00", fx: { morale: 5, rest: 3, file: -2 },
          risk: { p: 0.4, fx: { file: -8 },
            out: "Crewing rang twice before 09:00. Both calls are on your phone, which was on silent." },
          out: "At 09:00 you learn you report at 10:10. You make it, unshaved, and crewing notes the unshaved." }
      ] },

    { id: "asg_swap_price", beat: "assignment", title: "A SWAP, FOR A PRICE", when: { noFlags: ["owes_christmas"] },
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

    { id: "asg_xmas_cover", beat: "assignment", title: "COVER MY CHRISTMAS", cast: "fo", when: { level: ["sister", "short", "long"] }, cooldown: 8,
      text: "{fo.name}, a first officer on your fleet, begs you to take their Christmas trip. They have brought a photo of their children as evidence.",
      options: [
        { label: "Take it", fx: { home: -12, morale: -3, file: 2, career: 8, regard: { fo: 2 } },
          out: "Christmas dinner comes in a foil tray over the Alps. {fo.name} sends a photo of theirs." },
        { label: "Refuse", fx: { home: 6, file: -3, regard: { fo: -1 } },
          out: "{fo.name} asks four other first officers, loudly, in the crew room." },
        { label: "Ask them to cover your Boxing Day", when: { regard: { fo: [2, 99] } }, why: "Needs a first officer who owes you one.",
          fx: { home: 8, morale: 4, rest: -3, regard: { fo: -2 } },
          out: "{fo.name} covers your Boxing Day and you cover their Christmas Eve. You both think you won." }
      ] },

    { id: "asg_trade_board", beat: "assignment", title: "THE TRADE BOARD", when: { level: ["long", "lhcaptain"] }, routes: ["long"],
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

    { id: "asg_strike_ballot", beat: "assignment", title: "STRIKE BALLOT", when: { level: ["short", "long", "captain", "lhcaptain"] }, cooldown: 10,
      text: "The union ballots for strike action over pensions. The company sends a video of the CEO in a cardigan.",
      options: [
        { label: "Vote yes", fx: { friends: 6, file: -5, flag: ["union"] },
          out: "The vote is 94% yes. The company finds the result disappointing, in a memo that opens \"{memoGreeting}\"." },
        { label: "Vote no", fx: { file: 4, friends: -6, morale: -2 },
          out: "The ballot is secret. Your face is not." },
        { label: "Abstain", fx: { morale: -6, rest: 2 },
          out: "Both sides take it personally." }
      ] },

    { id: "asg_merger", beat: "assignment", title: "THE LISTS ARE MERGING", when: { level: ["short", "long", "captain", "lhcaptain"] }, cooldown: 99,
      text: "{airline} is absorbing a regional airline. The two seniority lists will be integrated, a word that has never meant good news.",
      options: [
        { label: "Accept the integration", fx: { seniority: -8, morale: -6, file: 3 },
          out: "You drop down the list overnight, behind people who flew turboprops last week. The newsletter calls it a family." },
        { label: "Fight it through the union", when: { flags: ["union"] }, why: "You are not in the union.", fx: { seniority: 6, rest: -6, friends: 4 },
          out: "The arbitration takes a year and gets your old number back, and a few more. The fleet office remembers your face." },
        { label: "Write to the Chief Pilot", fx: { seniority: 3, rest: -5, file: 2, regard: { chief: -1 } },
          out: "Your letter is eight pages. The reply is two lines and grants you a few places, apparently to make the letters stop." }
      ] },

    { id: "asg_licence_shirt", beat: "assignment", title: "LICENCE IN YESTERDAY'S SHIRT", cast: "crewing", when: { noFlags: ["commuter"] }, cooldown: 99, abs: 1,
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

    { id: "asg_fuel_table", beat: "assignment", title: "THE FUEL LEAGUE TABLE", cast: "chief", prop: "fuelgraph", abs: 1,
      text: "{chief.name} emails the extra-fuel league table to every pilot, by sector flown. The captain signs for the fuel, and yours are the sectors highlighted in a colour.",
      options: [
        { label: "Keep asking for extra", fx: { career: -6, rest: 3, morale: 2, flag: ["fuel_outlier", "fuel_table"] }, log: "Kept asking for extra fuel, and made the league table.",
          out: "The fuel office adds you to a newsletter. You are the newsletter." },
        { label: "Ask for the minimum from now on", fx: { rest: -5, morale: -3, flag: ["fuel_table"] },
          out: "You land with exactly the planned fuel and a slightly faster pulse. The fuel office sends a smiley, inside a spreadsheet." }
      ] },

    { id: "asg_gulf_offer", beat: "assignment", title: "TAX-FREE, WITH VILLA", when: { years: [8, 99], noFlags: ["gulf_dream"] }, cooldown: 99,
      text: "A Gulf carrier offers tax-free pay, a villa and a pool. The recruiter's email signature is longer than your contract.",
      options: [
        { label: "Take it seriously", fx: { morale: 6, file: -4, flag: ["gulf_dream"] },
          out: "You download the contract. Page nine is mostly about the pool." },
        { label: "Use it as leverage", fx: { career: 14, file: -3, regard: { chief: -1 } },
          risk: { p: 0.3, fx: { file: -8, regard: { chief: -1 } },
            out: "The chief signs off the slot, then asks for the other airline's start date on your way out. Crewing has heard." },
          out: "The fleet office finds a training slot that was not there yesterday, and a note for your file." },
        { label: "Delete it", fx: { file: 3, morale: -4 },
          out: "You delete it and feel principled. You check the deleted folder twice." }
      ] },

    { id: "asg_reserve", beat: "assignment", title: "ON CALL FROM 04:00", when: { route: ["reserve"] }, routes: ["reserve"], cooldown: 2,
      text: "Home standby from 04:00. You are dressed, shaved and two minutes from the car, in case the phone rings. Crewing has your number, your address and, since last month, your dentist's.",
      options: [
        { label: "Sit by the phone in uniform", fx: { rest: -6, home: -6, file: 4 },
          out: "The phone rings once. It is a survey about your last flight." },
        { label: "Breakfast out, phone face up", fx: { home: 6, morale: 3, file: -4 },
          out: "The call comes as the toast arrives. You eat it in the car on the way to the airport and report eleven minutes late." },
        { label: "Change into jeans and hope", fx: { morale: 6, rest: 2, file: -2 },
          risk: { p: 0.4, fx: { file: -10 },
            out: "You report in uniform trousers and the jeans' belt. Crewing notices the belt." },
          out: "Ten minutes later crewing calls with a Bilbao turn. You put the uniform back on with the buttons wrong." }
      ] },

    { id: "asg_overtime", beat: "assignment", title: "THE OVERTIME HOOVER", cast: "crewing", when: { route: ["overtime"] }, routes: ["overtime"], cooldown: 2,
      text: "{crewing.name} has a trip nobody wanted: four sectors, a nightstop in {dom7} and a 05:10 report, and a special voice for it.",
      options: [
        { label: "Take it", fx: { career: 12, rest: -8, home: -4 },
          out: "You take it. The {dom7} hotel has a kettle and a view of another hotel." },
        { label: "Take it, for the good biscuits", when: { regard: { crewing: [1, 99] } }, why: "Crewing does not like you enough yet.",
          fx: { career: 12, rest: -5, morale: 4 },
          out: "{crewing.name} produces the good biscuits from a locked drawer. Nobody in the crew room believes you." },
        { label: "Not this one", fx: { rest: 4, file: -4, regard: { crewing: -1 } },
          out: "{crewing.name} writes something on a sticky note and puts it on your folder." }
      ] },

    { id: "asg_christmas_due", beat: "assignment", title: "25 DECEMBER, AS AGREED", when: { flags: ["owes_christmas"] },
      text: "The calendar invite from the Bilbao swap has come due. Your colleague would like their Christmas, and has attached a photo of their turkey.",
      options: [
        { label: "Fly their Christmas", fx: { home: -10, morale: -3, file: 3, career: 4, unflag: ["owes_christmas"] },
          out: "Christmas dinner is a crew-meal turkey over {dom1}. Your colleague sends a photo of theirs, carved." },
        { label: "Buy your way out with two earlies", fx: { rest: -10, home: 4, unflag: ["owes_christmas"] },
          out: "They take two of your earlies instead. You are home for Christmas, and asleep for most of it." },
        { label: "Pretend you never saw the invite", fx: { morale: 4, friends: -8, file: -3, unflag: ["owes_christmas"] },
          out: "Your colleague tells the crew room. The crew room has a long memory and a group chat." }
      ] },

    { id: "asg_ccq", beat: "assignment", title: "VOLUNTEERS WANTED", when: { level: ["short"] }, cooldown: 99,
      text: "Training wants volunteers for an early A321neo differences course. Two days, starting Monday.",
      options: [
        { label: "Volunteer", fx: { career: 14, rest: -8, home: -4, skill: 2 },
          out: "Two days of differences training. The main difference is where the cupholders are." },
        { label: "Not now", fx: { rest: 4, career: -4 },
          out: "Training finds a keener volunteer and thanks you for not wasting the slot." }
      ] },

    { id: "asg_chief_word", beat: "assignment", title: "A WORD WITH THE CHIEF PILOT", cast: "chief", when: { file: [0, 40] }, favour: { file: [0, 40], morale: [0, 70] },
      text: "{chief.name} would like a word, and has printed your file in colour.",
      options: [
        { label: "Apologise for everything in it", fx: { file: 8, morale: -8 },
          out: "You apologise for eleven things, three of which were not you. {chief.name} accepts all eleven." },
        { label: "Bring your union rep", when: { flags: ["union"] }, why: "You are not in the union.", fx: { file: 6, friends: 3, career: -6 },
          out: "Your rep quotes the agreement from memory. {chief.name} closes the file, and also the door to the command course." },
        { label: "Argue your case", fx: { file: -1, morale: 5, regard: { chief: -1 } },
          risk: { p: 0.4, fx: { file: -8, regard: { chief: -1 } },
            out: "The chief adds \"defensive\" under \"robust\" and underlines both." },
          out: "You win the argument. {chief.name} writes \"robust\" in the margin, which is not a compliment here." }
      ] },

    { id: "asg_alarm_0230", beat: "assignment", title: "ALARM SET FOR 02:30", when: { route: ["short", "overtime"], level: ["sister", "short", "captain"] },
      text: "Tomorrow is a 04:30 report for the first Porto, so the alarm is set for 02:30. It is 19:10, and the dinner you said yes to starts at 20:00.",
      options: [
        { label: "Bed at 20:00", fx: { rest: 6, friends: -5, morale: -3 },
          out: "You lie in the dark listening to the neighbours eat. You are asleep by 21:00, and five and a half hours is a good night on earlies." },
        { label: "Dinner, home by 22:00", fx: { friends: 4, morale: 2, rest: -4 },
          out: "You leave before the main course is cleared, which everyone notices. You sleep four hours, which nobody notices." },
        { label: "Stay to the end", fx: { friends: 7, morale: 4, rest: -6, file: -2 },
          risk: { p: 0.4, fx: { rest: -10 },
            out: "You sleep through the 02:30 alarm and the 02:35. The taxi driver rings your room." },
          out: "Dinner ends at 00:40 with a cheese course nobody needed. You sign on at 04:30 on two hours' sleep, slowly." }
      ] },

    { id: "asg_holding_fuel", beat: "assignment", title: "FIVE CREWS AT 05:40", when: { route: ["short", "overtime"] }, abs: 1,
      text: "At 05:40 five crews are signing on in one crew room, all bound for the same busy airport. Holding is forecast there, and the flight plan carries no fuel for it. Your brief has eleven minutes and one chair.",
      options: [
        { label: "Take fifteen minutes' holding fuel", fx: { file: -3, morale: 4 },
          out: "You hold for eleven minutes and land with fuel to spare. Yours is the only flight deck of the five not doing sums on the descent." },
        { label: "Trust the plan", fx: { file: 4, morale: -3 },
          risk: { p: 0.3, fx: { morale: -8, file: -5 },
            out: "Flight planning calls back about your tidy day. Your fuel is now an item on the agenda." },
          out: "You hold for nineteen minutes and land with the contingency gone and the alternate fuel started. Flight planning calls it a tidy day." },
        { label: "Agree a figure with the other four crews", fx: { friends: 4, file: -2 },
          out: "Five crews agree on twenty minutes in the time it takes one of them to find a pen. Your own brief gets four minutes." }
      ] },

    { id: "asg_purser_quiz", beat: "assignment", title: "ONE QUESTION EACH", cast: "purser", when: { route: ["short", "long", "overtime"] },
      text: "At sign-on {purser.name} allocates the doors and asks each cabin crew member a safety question. The new one at 2R is asked the drill for smoke in the cabin and goes white. {purser.name} has stood people down for less.",
      options: [
        { label: "Mouth the answer at them", fx: { friends: 5, file: -3, regard: { purser: -1 } },
          out: "They get it, word for word, half a second late. {purser.name} looks at you for longer than the answer took." },
        { label: "Study your paperwork", fx: { skill: 3, file: 2, friends: -4, morale: -3 },
          out: "{purser.name} asks again, slower. The new one gets there on the second go and says nothing to anyone until the top of descent." },
        { label: "Say you will cover smoke drills in your brief", when: { level: ["captain", "lhcaptain"] }, why: "Needs the fourth stripe: only the captain can take over the brief.",
          fx: { friends: 6, file: -4, regard: { purser: -2 } },
          out: "You cover smoke drills in your own brief, slowly, looking at nobody in particular. The brief overruns by six minutes, and {purser.name} times it." }
      ] },

    { id: "asg_airport_standby", beat: "assignment", title: "AIRPORT STANDBY, 06:00 TO 12:00", when: { route: ["reserve"] }, routes: ["reserve"], cooldown: 3,
      text: "Airport standby from 06:00 to 12:00 in the crew room. There is no rest room, there are three sofas, and a table of cabin crew is discussing someone's divorce in detail. The passengers have the terminal, which has seats.",
      options: [
        { label: "Sleep on a sofa", fx: { rest: 6, file: -4 },
          out: "You sleep under your jacket. Crewing rings the crew room at 09:40 and someone has to wake you, in front of everyone." },
        { label: "Sit up, visibly available", fx: { file: 4, career: 3, rest: -6, morale: -3 },
          out: "You read the ops manual for six hours. Nobody calls, and you go home tired from doing nothing." },
        { label: "Join the divorce table", fx: { friends: 6, morale: 4, rest: -4, file: -2 },
          out: "By 11:00 you know more about the divorce than the lawyers do. Nobody calls, and you are invited to the leaving drinks." }
      ] },

    { id: "asg_available_day", beat: "assignment", title: "AVAILABLE, PENDING", cast: "crewing", burner: "friends", when: { route: ["reserve"] }, routes: ["reserve"], cooldown: 3,
      text: "Tomorrow is an available day. By 18:00 tonight crewing will turn it into a flight, home standby, airport standby or, now and then, a day off. It is 16:30, and {friend.name} wants an answer about dinner.",
      options: [
        { label: "Keep the evening free", fx: { rest: 4, friends: -5, morale: -2 },
          out: "At 17:58 it becomes a 06:10 report. You are in bed by 21:30, and {friend.name} sends photos of the dinner." },
        { label: "Book dinner anyway", fx: { friends: 5, morale: 2, rest: -5 },
          out: "At 17:58 it becomes a 06:10 report. You leave at 22:30, before {friend.name} orders coffee, and sleep five hours." },
        { label: "Ask {crewing.name} for a hint", when: { regard: { crewing: [1, 99] } }, why: "Crewing does not like you enough yet.",
          fx: { friends: 2, rest: 3, morale: -2, regard: { crewing: -1 } },
          out: "{crewing.name} says nothing, then says \"Eat early.\" At 18:00 it is a 06:10 report. You eat at 18:30 with {friend.name}, who is annoyed about the time." }
      ] },

    { id: "asg_reroute", beat: "assignment", title: "VIA TURIN AND BILBAO", cast: "crewing", when: { route: ["short"] }, routes: ["short"], cooldown: 12,
      text: "You sign on at 12:40 for a double Geneva there-and-back, finishing at 21:30. While you read the flight pack, {crewing.name} rings. Another aircraft has gone technical, so after the first there-and-back you go via Turin and Bilbao. The new finish is 22:50.",
      options: [
        { label: "Fine, send it over", fx: { rest: -6, file: 3, career: 4, regard: { crewing: 1 } },
          out: "{crewing.name} says you are a star. You are off duty at 22:50, and the star does not come with a taxi." },
        { label: "Ask why it has to be you", fx: { morale: 4, rest: -6, file: -5, regard: { crewing: -1 } },
          out: "The answer is that your aircraft is in the right place. You fly it anyway, and crewing remembers you asked." },
        { label: "Ask for a day off in return", fx: { rest: -6, home: 4, file: -2 },
          out: "{crewing.name} says they will see what they can do, which in crewing is a complete sentence. Three weeks later a Sunday off appears on your roster, unexplained." }
      ] },

    { id: "asg_fdp_clock", beat: "assignment", title: "WHEN DID YOUR DAY START?", cast: "crewing", when: { route: ["reserve"], level: ["sister", "short", "captain"] }, routes: ["reserve"], abs: 3, cooldown: 4,
      text: "Stood down from a 09:00 duty and put on evening standby from 18:00, you are called at 16:40 for the last Naples of the day and a night sector after it, finishing downroute at 04:45. {crewing.name} says your duty starts at report. Three colleagues you ring say it started this morning, and each cites a different paragraph.",
      options: [
        { label: "Ask {crewing.name} to show the sums", fx: { rest: 5, file: -5, regard: { crewing: -1 } },
          out: "{crewing.name} shows the sums. It takes forty minutes, and the night sector goes to someone else." },
        { label: "Operate, and file a report after", fx: { rest: -9, file: 3, career: 4, morale: -4 },
          out: "You land at 04:45 and write the report at 05:10, before you find the hotel. Nobody replies, but it is in the system." },
        { label: "Ring your union rep", when: { flags: ["union"] }, why: "You are not in the union.", fx: { rest: 5, morale: 2, file: -4 },
          out: "The rep picks up from a barbecue and asks crewing for the duty times in writing. The night sector goes to someone else, and so does the argument." }
      ] },

    { id: "asg_presleep", beat: "assignment", favour: { rest: [0, 40] }, title: "BED AT 21:00, JUST IN CASE", cooldown: 8,
      text: "Tomorrow is a 14:00 report. Your roster has changed three times this week, twice after 21:00, so you are thinking about an early night before a late report.",
      options: [
        { label: "Bed at 21:00, phone on loud", fx: { rest: 4, home: -6, morale: -2 },
          out: "Crewing rings at 21:40 and wakes you. The report is now 06:00. You are asleep again by 22:00 and get six hours." },
        { label: "Have a normal evening", fx: { home: 5, morale: 2, rest: -5 },
          out: "Crewing rings at 22:15. The report is now 06:00. You are in bed by 23:30 and get four and a half hours." }
      ] },

    { id: "asg_stranger_crew", beat: "assignment", title: "WHO FLIES WHICH SECTOR", when: { route: ["short", "overtime"], level: ["sister", "short", "captain"] }, abs: 1,
      text: "You have never met the other pilot today. You have forty minutes, one flight pack and a Valencia there-and-back to share out. Then one of you walks round the aircraft while the other sets up the flight deck.",
      options: [
        { label: "Ten minutes of small talk first", fx: { friends: 3, morale: 3, file: -3 },
          risk: { p: 0.3, good: true, fx: { friends: 4, file: 2 },
            out: "The other pilot flew with your old training captain. By Valencia you are the story." },
          out: "You learn about their allotment and their views on autobrake. You push back four minutes late and are friends by Valencia." },
        { label: "Straight to the flight pack", fx: { file: 3, friends: -3, morale: -2 },
          out: "You split the sectors in ninety seconds and say about forty words all day. Every one of them is on a checklist." },
        { label: "Let them choose their sector", fx: { friends: 5, morale: -3 },
          out: "They take the sector out, with the crosswind, and fly it beautifully. You fly the sector home and hear about the crosswind all the way." }
      ] },

    { id: "asg_company_pilot", beat: "assignment", title: "THE COMPANY'S PILOT", when: { file: [88, 100] }, favour: { file: [88, 100] }, cooldown: 8,
      text: "Your file is so clean that two captains stop talking when you sit down in the crew room. One asks, lightly, whether Tuesday's report was about them.",
      options: [
        { label: "Buy the round, mention no reports", fx: { friends: 4, file: -3, rest: -3 },
          out: "You buy eleven coffees and discuss nothing to do with safety. One captain says you are \"much more fun than the form\"." },
        { label: "Eat alone at your usual table", fx: { rest: 3, friends: -6, morale: -2 },
          out: "Your table stays quiet and tidy. By Friday the crew room has a name for you, and the name is \"Head Office\"." }
      ] },

    { id: "asg_fleet_leans", beat: "assignment", title: "THE VOLUNTEER", cast: "chief", when: { file: [88, 100] }, favour: { file: [88, 100] }, cooldown: 10,
      text: "{chief.name} has your file open on the desk and has run out of other pilots to ask. The safety committee needs a line pilot, and the word \"volunteer\" is in quotation marks.",
      options: [
        { label: "Join the committee", fx: { career: 10, rest: -5, home: -5, regard: { chief: 1 } },
          out: "You get a Thursday of minutes each month and a cup with a logo. {chief.name} says \"good\" once." },
        { label: "Take the desk job in the safety department", fx: { rest: 10, friends: -6, morale: -4, retire: true, flag: ["safety_desk"] },
          out: "You swap the roster for a desk by a window that does not open. The first report you read is one of yours." },
        { label: "Say you are too busy to volunteer", fx: { file: -6, morale: 3, regard: { chief: -1 } },
          out: "{chief.name} writes \"busy\" in the margin, which on that file is a rare entry." }
      ] },

    { id: "asg_crewing_available", beat: "assignment", title: "SUNDAY IS AVAILABLE", cast: "crewing", when: { rest: [88, 100] }, favour: { rest: [88, 100] }, cooldown: 8,
      text: "{crewing.name} has a hole on Sunday and a roster that says you have had nine days off. \"You must be bored,\" says {crewing.name}, in the voice kept for bored people.",
      options: [
        { label: "Take the Sunday", fx: { career: 6, rest: -8, home: -6, regard: { crewing: 1 } },
          out: "You fly a Sunday sector to Faro and back. {crewing.name} writes \"reliable\" in pencil, which can be rubbed out." },
        { label: "Say you are not available", fx: { home: 4, file: -4, regard: { crewing: -1 } },
          out: "{crewing.name} writes UNAVAILABLE in a box that has never been used before." }
      ] },

    { id: "asg_chief_read", beat: "assignment", title: "A LINE FROM THE CHIEF", cast: "chief", when: { regard: { chief: [1, 99] } }, weight: 4, cooldown: 12,
      text: "{chief.name} has replied to one of your reports. The reply is one line long, the first the fleet office has seen in nine years.",
      options: [
        { label: "Take the seat at the standards meeting", fx: { career: 10, rest: -5, home: -3 },
          out: "You sit in a room of captains for three hours. {chief.name} says your name once, and the right way round.",
          log: "{chief.name} replied to one of your reports." },
        { label: "Frame the line", fx: { morale: 6, file: -3 },
          out: "The line goes on the fridge. {chief.name} does not answer the next report, which is how you know it was real." }
      ] },

    { id: "asg_crewing_roster", beat: "assignment", title: "BUILT BY HAND", cast: "crewing", prop: "biscuit", when: { regard: { crewing: [1, 99] } }, weight: 4, cooldown: 10,
      text: "{crewing.name} has moved you off Tuesday's night-stop by hand. There is a note on the change that says \"for you\".",
      options: [
        { label: "Take the good biscuits down to Crewing", fx: { home: 8, rest: -4, regard: { crewing: 1 } },
          out: "Nobody has brought biscuits to Crewing before. {crewing.name} takes two and writes \"noted\"." },
        { label: "Ask for the same next week", fx: { home: 4, career: 6, morale: -3, regard: { crewing: -2 } },
          out: "{crewing.name} puts the night-stop back. \"For you,\" says {crewing.name}, \"means once.\"" }
      ] },

    // W2 chains: a card here plants a callback in deck-special.js.
    { id: "asg_biscuit_tin", beat: "assignment", title: "THE TIN IS FULL", cast: "crewing", prop: "biscuit", cooldown: 99,
      text: "A note on your pigeonhole, in {crewing.name}'s capitals: \"THE TIN IS FULL. 14:00. TELL NO ONE.\" The tin lives in the locked drawer.",
      options: [
        { label: "Go at 14:00, empty-handed", fx: { morale: 4, file: -3, regard: { crewing: 1 }, flag: ["in_the_tin"], plant: { card: "cb_biscuit_ledger", in: [2, 5] } },
          out: "You get one biscuit and a stare. {crewing.name} writes something in a book you cannot see." },
        { label: "Go at 14:00 with a packet from the shop", fx: { morale: 2, rest: -2, regard: { crewing: -1 }, plant: { card: "cb_biscuit_ledger", in: [2, 5] } },
          out: "{crewing.name} looks at the packet, then at you, then closes the drawer a little." }
      ] },

    { id: "asg_kev_shades", beat: "assignment", title: "SUNGLASSES AT 07:00", cast: "fo", cooldown: 99,
      text: "{fo.name} reports for duty in sunglasses, indoors, in January. Ops has asked whether it is a medical matter. You were the nearest pilot when they asked.",
      options: [
        { label: "Say it is a style choice", fx: { file: 2, friends: -3, morale: -1, plant: { card: "cb_shades_reveal", in: [2, 4] } },
          out: "Ops writes \"style\" in the box marked \"medical\". {fo.name} is not told, and finds out." },
        { label: "Say nothing and hold the coffee", fx: { rest: -2, friends: 3, flag: ["covered_for_fo"], plant: { card: "cb_shades_reveal", in: [2, 4] } },
          out: "You say you did not see anything. {fo.name} does not take the sunglasses off, and looks grateful through them." }
      ] },

    { id: "asg_graph_frame", beat: "assignment", title: "THE SECTOR ON THE WALL", cast: "chief", prop: "fuelgraph", cooldown: 99,
      text: "{chief.name} would like to frame one of your sectors in the fuel graph on the office wall. It is the one furthest under the line.",
      options: [
        { label: "Agree", fx: { file: 3, morale: -3, flag: ["on_the_wall"], plant: { card: "cb_graph_plaque", in: [3, 6] } },
          out: "{chief.name} shakes your hand twice and sends a photographer. The photographer is also {chief.name}." },
        { label: "Ask not to be named", fx: { rest: -2, file: 1, plant: { card: "cb_graph_plaque", in: [3, 6] } },
          out: "The sector goes up as \"A PILOT\". Everyone in the building knows which one." }
      ] },

    // Air Frousse: French agreements and law (base "frousse"). DRAFT copy for the author, see events-draft-copy.md.
    { id: "asg_fr_silence", beat: "assignment", title: "NOT BEFORE SEVEN", cast: "crewing", when: { base: ["frousse"], route: ["reserve"] }, abs: 2, cooldown: 8,
      text: "Your réserve starts at 07:00. At 22:40 {crewing.name} rings to ask whether you are \"around tomorrow\". {airline}'s pilot agreement says nobody rings you about a réserve before it starts.",
      options: [
        { label: "Answer, and be helpful", fx: { file: 3, career: 3, rest: -5, morale: -3, regard: { crewing: 1 } },
          out: "You are helpful until 23:15. The roster you were helpful about is, at 07:00, exactly the same roster." },
        { label: "Let it ring", fx: { rest: 5, morale: 2, file: -3, regard: { crewing: -1 } },
          risk: { p: 0.3, fx: { file: -6, morale: -2 },
            out: "At 07:00 on the dot the phone rings again, which is allowed. {crewing.name} mentions the missed call, twice." },
          out: "The phone rings out. You sleep, which the agreement had in mind." },
        { label: "Quote the clause, politely", fx: { rest: 3, morale: 3, file: -2, regard: { crewing: -1 } },
          out: "{crewing.name} apologises, notes the time of the call and reads the clause back to you. Both of you feel informed." }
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
          out: "One month a year. You spend it on the boiler, the dentist and a long argument with a form." },
        { label: "Stay full-time", fx: { career: 4, home: -4, morale: -2 },
          out: "The portal thanks you for your continued availability, in the tone of someone filing it." }
      ] },

    { id: "asg_fr_nofly", beat: "assignment", title: "NO FLY WITH", cast: "purser", when: { base: ["frousse"] }, abs: 2, cooldown: 14,
      text: "{purser.name} mentions over coffee that someone in the cabin crew has filed a No Fly With against a captain. It means mediation, then a quiet note in the planning software for up to two years. You have been on every crew list in between.",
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

    { id: "asg_fr_cycle", beat: "assignment", title: "A CYCLE, NOT A RANK", cast: "chief", when: { base: ["frousse"], level: ["long", "captain", "lhcaptain"] }, abs: 1, cooldown: 99,
      text: "{chief.name} invites you onto the instructor list. It is a cycle, not a rank: a selection valid for three years, six months' probation from your first lesson, and a list ordered by how few cycles you have done. You would be the first.",
      options: [
        { label: "Join the list", fx: { career: 8, rest: -6, home: -3, file: 2 },
          out: "You teach your first lesson in a simulator with a broken seat. The probation starts at the broken seat." },
        { label: "Defer a cycle", fx: { home: 3, career: -3, morale: -1 },
          out: "{chief.name} writes you down for the next cycle. The next cycle is three years." },
        { label: "Ask what happens after the second avenant", fx: { file: -2, morale: 2, career: 2, rest: -1 },
          out: "After the second three years, renewal is at the company's discretion. {chief.name} says \"discretion\" in a way that closes the folder." }
      ] },

    // EU region (any European airline): EASA flight time limitations. DRAFT copy for the author.
    { id: "asg_eu_positioned", beat: "assignment", title: "POSITIONED OUT, THEN OPERATED", cast: "crewing", when: { region: ["EU"], level: ["sister", "short", "captain"] }, abs: 1, cooldown: 10,
      text: "{crewing.name} has put you on the 05:30 as a passenger so you can operate the 09:10 from the other end. Positioning between report and operating counts toward the duty day, but it is not a sector. Your day started at 05:30, which the 09:10 would prefer not to know.",
      options: [
        { label: "Accept, and operate", fx: { rest: -6, file: 2, career: 3, morale: -2 },
          out: "You take off at 09:10 with the day already four hours old and one landing short of anything useful." },
        { label: "Ask {crewing.name} to recompute the duty day", fx: { rest: 3, file: -3, regard: { crewing: -1 } },
          risk: { p: 0.35, fx: { file: -5, rest: -3 },
            out: "The sums come back at 07:40. The day is legal. It is also two sectors longer than it was at 07:30." },
          out: "{crewing.name} recomputes it with a ruler. The day shrinks by one sector and gains a note." },
        { label: "Sleep through the positioning flight", fx: { rest: 4, morale: 2, file: -3 },
          out: "You sleep from push to the baggage belt. The 09:10 is operated by the version of you that did." }
      ] },

    { id: "asg_eu_adaptation", beat: "assignment", title: "LINE ADAPTATION, SECTOR ONE OF MANY", cast: "purser", when: { region: ["EU"], level: ["sister"] }, abs: 1, cooldown: 99,
      text: "Line adaptation starts with half a day on the jumpseat, then a run of sectors flown beside an instructor, the number printed on your schedule like a verdict. {purser.name} brings the instructor coffee and you a look.",
      options: [
        { label: "Fly every sector, take every debrief", fx: { career: 6, rest: -5, morale: -3, skill: 1 },
          out: "Each debrief is polite and has a heading. By the last one you know which of the headings is you." },
        { label: "Ask for the debrief in writing", fx: { file: 3, rest: -3, morale: -1 },
          out: "The instructor writes it down. It takes longer to write than the sector took to fly." },
        { label: "Study the manuals in the crew room", fx: { career: 3, rest: -4, friends: -3 },
          out: "You know the manual's page numbers. The instructor, who wrote some of them, asks which one you like." }
      ] },

    { id: "asg_eu_fiveonfour", beat: "assignment", title: "FIVE ON, FOUR OFF", when: { region: ["EU"], level: ["sister"] }, abs: 1, cooldown: 99,
      text: "{sister}'s recruiting page advertises five days on and four off, a roster four weeks ahead and no planned nights away. You live 600 km from the base. The page does not mention the 600 km.",
      options: [
        { label: "Rent a room near base", fx: { rest: 4, home: -6, morale: -2 },
          out: "Five nights a week you sleep in a room with a view of a car park. Four nights a week you do not sleep at home either." },
        { label: "Commute, and keep the sofa on standby", fx: { home: 4, rest: -7, flag: ["commuter"] },
          out: "The advertised four days off start the day after the long way home, and end the day before it." },
        { label: "Ask what the roster is actually like", fx: { file: -2, morale: 3, rest: -2 },
          out: "A colleague says \"it is exactly as advertised\", slowly, and looks at the ceiling." }
      ] },

    { id: "asg_eu_homestandby", beat: "assignment", title: "HOME STANDBY, HOUR SEVEN", cast: "crewing", when: { region: ["EU"], route: ["reserve"] }, abs: 1, cooldown: 6,
      text: "Home standby began at 06:00. At 13:00 {crewing.name} rings with a flight. The standby you have sat through shortens the duty day after the sixth hour, and the sums say it is still legal. \"Just,\" they add.",
      options: [
        { label: "Take it, and check the sums yourself", fx: { file: 2, rest: -4, career: 3, morale: -2 },
          out: "The sums are right to the minute. It does not feel like the minute you are in." },
        { label: "Ask {crewing.name} to show the duty day", fx: { rest: 3, file: -3, regard: { crewing: -1 } },
          out: "The sums come as a screenshot. It has a green tick, and the green tick is the argument." },
        { label: "Take it, and ask for the next day off", fx: { career: 2, rest: -3, home: 2, morale: -1 },
          out: "{crewing.name} writes it down. The next day is, in the end, an available day, which is another word for waiting." }
      ] },

  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckAssignment = DECK;
})();
