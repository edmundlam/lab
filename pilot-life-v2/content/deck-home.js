/* Pilot Life v2 home deck: time off, HOME and FRIENDS. Data only.
   Every card carries a burner tag and is never drawn while that burner is out. HOME means parents, siblings and
   dating for a single pilot, a partner for a partnered one, a partner and kids for the kids setup. */
(function () {
  const COUPLED = ["partnered", "kids"];
  const SH_LEVELS = ["sister", "short", "captain"];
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

    { id: "home_long_sleep", beat: "home", favour: { home: [0, 40] }, title: "THE FOURTEEN-HOUR SLEEP", burner: "home", abs: 1,
      text: "You get home at 09:00 and wake at 23:00. Home had a whole day without you and seems to have managed.",
      options: [
        { label: "Get up and join the evening", fx: { home: 6, rest: -5 },
          out: "You eat dinner at midnight in a dressing gown and catch up on the day you slept through. It sounds like a good day." },
        { label: "Go back to sleep", fx: { rest: 8, home: -5, morale: -2 },
          out: "You sleep until Tuesday, which you think is Thursday." }
      ] },

    { id: "home_birthday", beat: "home", favour: { home: [0, 50] }, title: "DAY 3 IS A BIRTHDAY", cast: "partner", prop: "roster", burner: "home", when: { homeSetup: COUPLED }, cooldown: 8,
      text: "{partner.name}'s birthday falls on day 3 of your next trip.",
      options: [
        { label: "Swap the trip", fx: { home: 8, file: -4, friends: -2 },
          out: "You make the birthday. Crewing makes a note, and you now owe someone a Christmas." },
        { label: "Video call from work", fx: { home: -6, morale: -3, plant: { card: "cb_birthday_owed", in: [2, 3] } },
          out: "{partner.name} blows out the candles at a phone leaning on a jar. The crew-room Wi-Fi freezes during the wish. You promise it will not happen again.",
          log: "Missed {partner.name}'s birthday and promised not to again." },
        { label: "Ask {friend.name} to find you a swap", when: { perk: ["friends"] }, why: "Needs FRIENDS 70 or more: nobody in the crew room owes you yet.",
          fx: { home: 8, friends: -6, rest: -2 },
          out: "{friend.name} finds a first officer who owes them one. The birthday is lovely and you are asleep by ten." }
      ] },

    { id: "home_lisbon_job", beat: "home", title: "A JOB IN LISBON", cast: "partner", burner: "home", when: { homeSetup: ["partnered"] }, cooldown: 99,
      text: "{partner.name} has been offered a job in Lisbon.",
      options: [
        { label: "Move, and commute to work", when: { noFlags: ["commuter"] }, why: "You already commute to work.", fx: { home: 8, rest: -8, flag: ["commuter"] },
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
      text: "The youngest is a sheep in the nativity on Tuesday at 14:00. You are rostered on a {dom6} night-stop.",
      options: [
        { label: "Swap the {dom6} for an early", fx: { home: 8, rest: -8 },
          out: "You report at 05:10, land at 12:40 and are in the second row by 13:58, in uniform. The sheep waves." },
        { label: "Watch the video from {dom6}", fx: { home: -6, morale: -3 },
          out: "The sheep waves at the camera, which is to say at you." },
        { label: "Ask {crewing.name} nicely", when: { regard: { crewing: [1, 99] } }, why: "Crewing does not like you enough yet.",
          fx: { home: 8, file: -2, regard: { crewing: -1 } },
          out: "{crewing.name} finds you a Tuesday off and says it is the last time. It is not the last time." }
      ] },

    { id: "home_school_run", beat: "home", title: "THE SCHOOL RUN", burner: "home", when: { homeSetup: ["kids"] }, abs: 1, favour: { home: [0, 40] },
      text: "You are home for four days and have been put in charge of the school run, a short-haul operation with worse passengers.",
      options: [
        { label: "Do every run", fx: { home: 8, rest: -6 },
          out: "You brief the car, run the checklist for lunchboxes and arrive on time four days out of four." },
        { label: "Do the runs, and the gate chat", fx: { home: 4, friends: 5, rest: -4 },
          out: "The other parents ask about the turbulence. You become, briefly, popular at the school gate." },
        { label: "Sleep through Thursday's", fx: { rest: 8, home: -6, morale: -2 },
          out: "Thursday's run is done by a neighbour, who mentions it to everyone." }
      ] },

    { id: "home_sunday_lunch", beat: "home", title: "SUNDAY LUNCH, 13:00 SHARP", cast: "parent", prop: "lunch", burner: "home", when: { homeSetup: ["single"] },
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
        { label: "Bring your roster to the first date", when: { absurdity: 3 }, fx: { home: 8, morale: -6 },
          out: "They read all of it, and stay. You marry them in your head on the drive home." }
      ] },

    { id: "home_intervention", beat: "home", favour: { home: [0, 30] }, title: "AN INTERVENTION", burner: "home", when: { home: [0, 30] }, cooldown: 6,
      text: "The people at home have booked dinner and a meeting for after it. There is a whiteboard. It says HOME, underlined twice.",
      options: [
        { label: "Take a month off at half pay", fx: { home: 15, career: -12, morale: 3 },
          out: "You take the month. Nobody at the airline notices, which is the point and also slightly hurtful." },
        { label: "Ask rostering for a lighter month", fx: { home: 10, file: -6, career: -4 },
          out: "Rostering puts you on the quiet list and HR writes \"change in commitment\" on your folder." },
        { label: "Promise next month will be better", fx: { home: 5, morale: -5 },
          out: "You promise. Everybody has heard it before, including you." }
      ] },

    { id: "home_party", beat: "home", favour: { friends: [0, 40] }, title: "A PARTY ON SATURDAY", cast: "friend", burner: "friends", cooldown: 12,
      text: "{friend.name} is having a party on Saturday. You are rostered on a Saturday. You are always rostered on a Saturday.",
      options: [
        { label: "Swap and go", fx: { friends: 8, career: -4, rest: -3 },
          out: "You arrive with wine from the duty-free and leave at 03:00 with a new best friend from the kitchen." },
        { label: "Send a voice note from the crew bus", fx: { friends: -5, morale: -3, plant: { card: "cb_friend_remembers", in: [2, 3] } },
          out: "Your voice note is played to the party at full volume. Somebody replies with a photo of the cake." },
        { label: "Go straight from the airport in uniform", fx: { friends: 6, rest: -8, morale: 3 },
          out: "You are the only guest with epaulettes. Three people ask you to look at their holiday flights." }
      ] },

    { id: "home_group_chat", beat: "home", favour: { friends: [0, 40] }, title: "THE GROUP CHAT", burner: "friends", abs: 1,
      text: "The school friends' group chat is planning a weekend away. The dates are on a roster you have not seen yet.",
      options: [
        { label: "Say yes and request the weekend", fx: { friends: 6, file: -3 },
          out: "You request the weekend off and get it. Rostering gives you the Monday 05:10 as a souvenir." },
        { label: "Say \"probably\"", fx: { friends: -4, morale: -2 },
          out: "The chat has learned what \"probably\" means from a pilot. It books the house without you." },
        { label: "Organise it around your roster", fx: { friends: 8, rest: -6, morale: 2 },
          out: "You build the whole weekend in a spreadsheet around your duties. Everyone comes, and calls it the Roster." }
      ] },

    { id: "home_five_a_side", beat: "home", favour: { friends: [0, 45] }, title: "FIVE-A-SIDE, WEDNESDAY", burner: "friends", abs: 1,
      text: "The crew-room five-a-side needs a keeper on Wednesday. You are free on a Wednesday, for once.",
      options: [
        { label: "Play", fx: { friends: 6, rest: -5, morale: 2 },
          out: "You concede nine goals and are named player of the match by a cabin crew vote." },
        { label: "Rest your back", fx: { rest: 5, friends: -4, morale: -2 },
          out: "They find a keeper from the engineers. The engineers win." }
      ] },

    { id: "home_old_friend", beat: "home", favour: { friends: [0, 45], morale: [0, 60] }, title: "WHAT DO YOU ACTUALLY DO", burner: "friends", cooldown: 12,
      text: "An old friend who does not fly asks what you actually do all day. They mean it kindly.",
      options: [
        { label: "Tell the whole truth, 04:00 reports included", fx: { friends: 6, morale: -5 },
          out: "They laugh until they cry and then ask, seriously, if you are all right. Saying it out loud does not help." },
        { label: "Make it sound like the films", fx: { morale: 6, rest: -6 },
          out: "They believe every word and ask for a cockpit visit. You spend your next day off arranging one." },
        { label: "Get them a staff-travel ticket", fx: { friends: 8, file: -5 },
          out: "They come on your Lisbon trip in flip-flops. The staff-travel dress code is now in your file." }
      ] },

    { id: "home_fixed_pattern", beat: "home", favour: { home: [0, 40] }, title: "FIVE ON, FOUR OFF", burner: "home", when: { level: SH_LEVELS }, abs: 1,
      text: "Rostering offers a fixed pattern for the year: five earlies, four off, five lates, four off, round and round. The same four airports, on a cycle you can count forward to Christmas.",
      options: [
        { label: "Take the fixed pattern", fx: { home: 8, morale: -5, career: -3 },
          out: "You can tell anyone which Christmas you will have off. By March you know the Bilbao early by heart, and the fleet office has stopped seeing your name on anything new." },
        { label: "Stay on the mixed roster", fx: { morale: 4, home: -5 },
          out: "Next month is Seville, Riga and a night-stop in Naples. Nobody at home can plan past Thursday." }
      ] },

    { id: "home_in_ink", beat: "home", favour: { home: [0, 40] }, title: "SATURDAY THE 14TH", burner: "home",
      text: "The new roster is out. Saturday the 14th, three weeks away, is a day off, and you want to book something. Rosters change in disruption.",
      options: [
        { label: "Book it, phone off on the day", fx: { home: 7, file: -3 },
          out: "On the 14th a storm cancels half the morning and crewing rings round the day-off list. A day off is yours, so your phone stays in a drawer. Next month, crewing remembers who picked up." },
        { label: "Book the refundable version", fx: { home: 3, morale: -3 },
          out: "It costs a third more. You call this the pilot rate." },
        { label: "Book nothing, just in case", fx: { home: -6, file: 3, rest: -3 },
          out: "Crewing rings on the 14th and you say yes. You had booked nothing, so nothing at home happens either." }
      ] },

    { id: "home_staff_travel", beat: "home", title: "TWELVE SEATS FREE, ON THURSDAY", burner: "home", cooldown: 12,
      text: "Four days off and a long weekend in Porto. On Thursday, staff travel shows twelve free seats. Staff travel is standby: last to board, in priority order, and only if there is room.",
      options: [
        { label: "List on staff travel", fx: { morale: 4, rest: -5, home: -3 },
          out: "By Friday the twelve seats are four. You all get on the 21:40, for almost nothing, and nobody sits together. The weekend starts on Saturday." },
        { label: "Buy confirmed seats", fx: { home: 5, morale: -4 },
          out: "You pay full fare and leave on Friday morning. The flight goes with nine empty seats, and you count them." }
      ] },

    { id: "home_three_seats", beat: "home", title: "THREE SEATS, TWENTY STAFF", cast: "friend", burner: "friends", abs: 2,
      text: "You and {friend.name} are listed for a weekend in Seville. At the gate: three seats, twenty staff and one person crying by the window. You are numbers 3 and 4.",
      options: [
        { label: "Take seat 3 and go", fx: { friends: -6, morale: 4 },
          out: "Seville is lovely and you send photos. {friend.name} replies from the gate, then from the bus home." },
        { label: "Give it to {friend.name}", fx: { friends: 4, home: 4, morale: -4 },
          out: "{friend.name} boards, waving. You ring home from the gate and are at Sunday lunch by one." },
        { label: "Both stay, and stay together", fx: { friends: 8, morale: -6 },
          out: "You watch fifteen others make new plans. Seville becomes a weekend in your kitchen, with {friend.name} and a bag of oranges from the airport shop." }
      ] },

    { id: "home_move_away", beat: "home", title: "ONE FLIGHT FROM BASE", burner: "home", when: { noFlags: ["commuter"], years: [0, 20] }, cooldown: 99,
      text: "Rent near base takes half your pay. A house with a garden costs less, one flight away and near family.",
      options: [
        { label: "Move, and commute in", fx: { home: 7, rest: -6, flag: ["commuter"] },
          out: "You are twenty minutes from family and a whole flight from work. Every trip now starts the evening before, on the staff-travel standby list." },
        { label: "Stay near base", fx: { rest: 4, home: -5 },
          out: "You stay in the flat by the airport, ten minutes from the crew room and from nothing else. You sleep well, considering the approach path." }
      ] },

    { id: "home_offloaded", beat: "home", title: "OFFLOADED FOR WEIGHT", burner: "home", when: { flags: ["commuter"] }, abs: 3,
      text: "You are commuting in for tomorrow's 06:00 report, in the last seat on the last flight. It is hot, the runway is short, and the load sheet needs one passenger off. You are the one passenger.",
      options: [
        { label: "Argue it at the door", fx: { file: -6, morale: 3 },
          out: "You make your case at the door, and make it well. The gate agent writes down your staff number, the door closes anyway, and you feel better for having said it." },
        { label: "Step off and call crewing", fx: { file: -3, home: 4, morale: -2 },
          out: "You watch your commute push back without you. Crewing calls out a standby and adds a line to your file, and you spend the evening you had written off at home." },
        { label: "Buy a seat on the 22:15 with another airline", fx: { rest: -5, morale: -4 },
          out: "You land at 23:50, sleep five hours at the airport hotel and report at 06:00. You have paid twice to go to work." }
      ] },

    { id: "home_request_points", beat: "home", favour: { home: [0, 40] }, title: "TEN REQUEST POINTS", burner: "home",
      text: "Rostering gives everyone ten request points a month, and the optimiser tries to give every pilot the same share. One Saturday that matters at home costs seven.",
      options: [
        { label: "Seven on the Saturday", fx: { home: 7, morale: -4, friends: -2 },
          out: "You get the Saturday. Next month your requests come last, and you get none of the people you like flying with." },
        { label: "Spread them across the month", fx: { morale: 4, home: -5 },
          out: "You get four small wishes: two lates, a Lisbon and a Friday off. The Saturday goes to someone who put seven points on it." }
      ] },

    { id: "home_wedding_swap", beat: "home", title: "THEIR SISTER'S WEDDING", burner: "friends", when: { level: SH_LEVELS },
      text: "A colleague needs Saturday off for their sister's wedding. They are on a four-sector early, report 05:10. Saturday is the second of your four days off. They ask you to swap.",
      options: [
        { label: "Take their early", fx: { friends: 6, home: -5, rest: -4 },
          out: "You fly Bilbao twice before lunch. The wedding photos arrive at 16:00, and one of them is captioned with your name." },
        { label: "Keep your Saturday", fx: { home: 4, friends: -5 },
          out: "You spend Saturday at home. Your colleague finds a swap on Friday night and is carefully polite to you in the crew room for a month." }
      ] },

    { id: "home_ground_job", beat: "home", title: "TWELVE FOR DINNER", cast: "partner", burner: "home", when: { home: [88, 100], homeSetup: COUPLED }, favour: { home: [88, 100] }, cooldown: 12,
      text: "{partner.name} puts a printed job advert next to the coffee: ground operations manager, office hours. \"You were home for dinner eleven times this month,\" says {partner.name}. \"Imagine twelve.\"",
      options: [
        { label: "Take the ground job", fx: { home: 6, rest: 8, morale: -8, retire: true, flag: ["ground_job"] },
          out: "You hand in the wings on Friday and the badge on Monday. Ground operations gives you a lanyard, a parking space and a tea rota." },
        { label: "Ask for one more year", fx: { career: 8, home: -6, rest: -3 },
          out: "{partner.name} writes the date in the calendar in pen." },
        { label: "\"I'll think about it\"", fx: { career: 3, morale: -5, home: -3 },
          out: "You think about it for three sectors between Bilbao and Bilbao. The advert is still on the table when you land." }
      ] },

    { id: "home_union_roped", beat: "home", title: "THE CLIPBOARD", cast: "friend", prop: "clipboard", burner: "friends", when: { friends: [88, 100] }, favour: { friends: [88, 100] }, cooldown: 12,
      text: "{friend.name} has a clipboard. \"The base needs a rep,\" says {friend.name}, \"and you know everybody. You know everybody because I introduced you.\"",
      options: [
        { label: "Become the base rep", fx: { morale: 4, file: -5, rest: -6, flag: ["union"] },
          out: "You hold a meeting in the crew room. Eleven people come, nine of them for the biscuits. You are now the person who has the minutes." },
        { label: "Take the full-time union post", fx: { friends: 6, file: -10, morale: -3, retire: true, flag: ["union_full"] },
          out: "The union gives you an office, a pension argument and a kettle. Pilots ring you when something is wrong, which is every day." },
        { label: "Offer to bring biscuits instead", fx: { friends: -5, rest: 3 },
          out: "{friend.name} writes \"biscuits\" next to your name and ticks the box, firmly." }
      ] },

    // W2 chains: a card here plants a callback in deck-special.js.
    { id: "home_goat_story", beat: "home", title: "THE GOAT STORY, IN FULL", cast: "friend", prop: "goat", burner: "friends", cooldown: 99,
      text: "{friend.name} finally tells the goat story, all of it. It starts in 2011 at a base you have not heard of, and the goat is only the third most serious character.",
      options: [
        { label: "Listen to the whole thing", fx: { friends: 6, rest: -5, flag: ["goat_heard"], plant: { card: "cb_goat_postcard", in: [2, 4] } },
          out: "It takes until midnight and has a sequel. You now know what the goat did to a catering truck." },
        { label: "Ask for the short version", fx: { friends: 2, morale: -3, plant: { card: "cb_goat_postcard", in: [2, 4] } },
          out: "The short version is eleven minutes. {friend.name} says the long one is better, and that you will find out." }
      ] },

    { id: "home_parent_ticket", beat: "home", title: "A STAFF TICKET FOR THE PARENT", cast: "parent", burner: "home", when: { homeSetup: ["single"] }, cooldown: 99,
      text: "{parent.name} has seen the staff-travel page. \"I would like to see where you work,\" says {parent.name}. \"I have been told it is a very large room.\"",
      options: [
        { label: "Give {parent.name} a staff ticket", fx: { home: 6, file: -3, plant: { card: "cb_parent_aboard", in: [1, 3] } },
          out: "{parent.name} asks what a standby is. You explain. {parent.name} says that is a queue, and you agree." },
        { label: "Say the flights are full", fx: { home: -5, morale: -2, flag: ["parent_refused"], plant: { card: "cb_parent_aboard", in: [1, 3] } },
          out: "{parent.name} says that is fine, and buys a ticket on the website for a flight you are on." }
      ] },

    { id: "home_fridge_pen", beat: "home", title: "THE FRIDGE, IN PEN", cast: "partner", prop: "roster", burner: "home", when: { homeSetup: ["partnered", "kids"] }, cooldown: 99,
      text: "{partner.name} hands you a pen. \"Just the first week of next month,\" says {partner.name}. \"In pen.\"",
      options: [
        { label: "Write it in pen", fx: { home: 5, file: -3, flag: ["roster_in_pen"], plant: { card: "cb_pen_crossed", in: [2, 4] } },
          out: "You write your own roster on the fridge in pen. The fridge has seen things, and this is among them." },
        { label: "Keep it in pencil", fx: { home: -4, rest: 2, plant: { card: "cb_pen_crossed", in: [2, 4] } },
          out: "{partner.name} says pencil is fine, and the sentence has an edge." }
      ] },

    // Air Frousse: French home life and works council (base "frousse"). DRAFT copy for the author.
    { id: "home_fr_cse", beat: "home", title: "THE WORKS COUNCIL DRAW", cast: "friend", burner: "friends", when: { base: ["frousse"] }, abs: 2, cooldown: 14,
      text: "{friend.name} sits on the works council's social committee and has been given the Christmas draw: a weekend in the mountains, cinema vouchers and one regional gift basket of unknown origin. It is 22:00, and she has a drum, a spreadsheet and a conflict of interest.",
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
          out: "The cat takes the sofa, the key goes on the hook and you have a cat." }
      ] },

  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckHome = DECK;
})();
