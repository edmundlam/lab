/* Pilot Life v2 ground deck: the middle of the trip. Away trips get the layover, the crew hotel and friends on the road;
   a short-haul day gets the turnaround at an outstation and comes home. Data only. */
(function () {
  const AWAY = { route: ["long", "overtime", "reserve"] }, SHORT = { route: ["short"] };
  const DECK = [
    { id: "gnd_hotel_bar", beat: "ground", title: "THE CREW HOTEL BAR, 20:40", when: { ...AWAY, homeSetup: ["single"] }, cooldown: 7,
      text: "The crew hotel bar, 20:40. The cabin crew are buying and somebody has found the karaoke remote. Report is at 07:00.",
      options: [
        { label: "Go up to bed", fx: { rest: 6, friends: -4, morale: -2 },
          out: "You are asleep by 21:30. The group chat reports a karaoke version of the safety briefing, and you miss it." },
        { label: "One drink, then bed", fx: { friends: 4, morale: 3, rest: -3 },
          out: "One drink, one good story, last sip at 20:55 and bed by 21:45. That is ten hours bottle to throttle, and nobody can fault the plan." },
        { label: "See where the night goes", fx: { friends: 8, morale: 6, rest: -7, career: -2 },
          risk: { p: 0.4, fx: { rest: -8, career: -4 },
            out: "The second bar had a karaoke machine. Your voice has not come back, and the photo has." },
          out: "You switch to lime and soda at 21:00, as the rule says, and the night goes on anyway: a second bar, a taxi and a kebab. You arrive at 07:00 in sunglasses and a good mood." }
      ] },

    { id: "gnd_hotel_bar_partnered", beat: "ground", title: "THE CREW HOTEL BAR, 20:40", when: { ...AWAY, homeSetup: ["partnered", "kids"], noFlags: ["bar_night"] }, cooldown: 7,
      text: "The crew hotel bar, 20:40. Someone from the crew keeps finding reasons to sit next to you, and your phone is face up with a photo of home on it.",
      options: [
        { label: "Go up to bed", fx: { rest: 6, home: 2, friends: -4, morale: -2 },
          out: "You send a goodnight message and are asleep by 21:30. Nobody at the bar remembers you left." },
        { label: "One drink, then bed", fx: { friends: 4, morale: 3, rest: -3 },
          out: "One drink, last sip at 20:55, bed by 21:45, having mentioned home four times." },
        { label: "See where the night goes", fx: { friends: 6, morale: 8, rest: -8, flag: ["bar_night"], plant: { card: "skel_bar_photo", in: [1, 2] } },
          out: "The night is lime and soda after 21:00, a lot of laughing and a little more. Nobody mentions it at breakfast, least of all you." }
      ] },

    { id: "gnd_karaoke", beat: "ground", title: "SUSPICIOUSLY COOL FO", when: AWAY, cast: "fo", prop: "mic",
      text: "{fo.name} is cool. Suspiciously cool. They know a karaoke bar in this city, and this city does not have one.",
      options: [
        { label: "Go", fx: { friends: 6, morale: 6, rest: -8, plant: { card: "cb_karaoke_video", in: [2, 4] } },
          out: "{fo.name} sings 'Africa' perfectly and you sing it badly. Nobody films it, as far as you know.",
          log: "Sang 'Africa' badly in a bar with {fo.name}." },
        { label: "Sleep", fx: { rest: 8, friends: -5, morale: -2 },
          out: "You sleep nine hours. The crew group chat has 140 messages and a video you are not in." },
        { label: "Go \"for one song\"", fx: { friends: 4, rest: -5, morale: 2, regard: { fo: 1 } },
          out: "One song becomes nine. You are back by midnight with no voice and a duet partner." }
      ] },

    { id: "gnd_fire_alarm", beat: "ground", title: "FIRE ALARM, 03:10", when: AWAY, cast: "purser", abs: 1,
      text: "A fire alarm at 03:10, the second this month. Forty crew stand in a car park in pyjamas with {purser.name}. It is the same toaster.",
      options: [
        { label: "Help the hotel staff count heads", fx: { rest: -6, file: 4, regard: { purser: 1 } },
          out: "Everyone is accounted for, including a man who is not staying here." },
        { label: "Call home from the car park", fx: { home: 6, rest: -4 },
          out: "It is dinner time at home. Everyone wants to see the pyjamas." },
        { label: "Sleep in the crew bus", fx: { rest: 5, friends: -3, morale: -3 },
          out: "The bus is warm and the driver is asleep too. {purser.name} knocks on the window at 04:20." }
      ] },

    { id: "gnd_ramen", beat: "ground", title: "WIDE AWAKE AT 03:00", when: { level: ["long", "lhcaptain"] }, routes: ["long"],
      text: "You are wide awake at 03:00 local time. The ramen shop across the road is open.",
      options: [
        { label: "24-hour ramen", fx: { morale: 4, rest: -5 },
          risk: { p: 0.35, good: true, fx: { morale: 6 },
            out: "The owner brings a second bowl. It is not a mistake, and nobody explains it." },
          out: "The chef nods at your lanyard. Three other pilots are already at the counter, not speaking." },
        { label: "Melatonin and blackout blinds", fx: { rest: 6, morale: -3 },
          out: "You sleep from 04:00 to 06:00, then from 06:10 to 11:00. That counts." },
        { label: "Call home, where it is dinner time", fx: { home: 7, rest: -5 },
          out: "You watch home eat dinner through a phone propped against the ketchup." }
      ] },

    { id: "gnd_lockdown", beat: "ground", title: "THE SECURITY BRIEF", when: { level: ["long", "lhcaptain"] },
      text: "The security brief for this layover: the hotel, the gym, and the hotel.",
      options: [
        { label: "Gym every day", fx: { rest: 6, morale: -4 },
          out: "You run 40 km on a treadmill facing a beige wall. You know the wall well now." },
        { label: "Crew-room cinema", fx: { friends: 5, morale: 3, rest: -3 },
          out: "Twelve crew watch the same film as last trip. Nobody admits it." },
        { label: "An audiobook on human factors", fx: { skill: 3, morale: 3, friends: -4, rest: -2 },
          out: "You finish a book about human factors in aviation. You recognise every captain in it." }
      ] },

    { id: "gnd_nearly_flew", beat: "ground", title: "HE NEARLY FLEW", when: { level: ["long", "lhcaptain"] }, abs: 3,
      text: "A man at the hotel bar sees your lanyard. He nearly became a pilot, and he would like to show you the real city.",
      options: [
        { label: "Go", fx: { morale: 8, rest: -8 },
          out: "The real city is his cousin's restaurant. The story takes three hours, and he mentions his near-career only twice." },
        { label: "Decline", fx: { rest: 5, morale: -3 },
          out: "You go up to bed. From the lift you hear him start again on the next crew." }
      ] },

    { id: "gnd_crew_dinner", beat: "ground", title: "ANOTHER ROUND AT 01:30", when: AWAY, cast: "purser",
      text: "Crew dinner, with report at 07:00. {purser.name} orders another round at 01:30.",
      options: [
        { label: "Juice and bed", fx: { rest: 5, friends: -4, morale: -2 },
          out: "You are in bed by 01:40. At 03:00 the group chat reports a story about a pelican that you missed." },
        { label: "Stay, then call in unfit at 06:00", fx: { friends: 6, file: -8, rest: 2 },
          out: "You call in unfit at 06:00, honestly. The standby who covers it sends one emoji." },
        { label: "Stay and fly anyway", when: { flags: ["never"] }, why: "This was never an option.", fx: { friends: 8, morale: -20 },
          out: "This was never an option." }
      ] },

    { id: "gnd_influencer", beat: "ground", title: "A DAY IN THE LIFE", when: AWAY,
      text: "An influencer with two million followers wants \"a day in the life\" of a pilot. The life is mostly a hotel corridor.",
      options: [
        { label: "Allow it", fx: { morale: 6, career: 8, file: -3, flag: ["famous"] },
          risk: { p: 0.35, fx: { file: -9 },
            out: "Comms forwards the video to Security with a polite subject line. Security replies to all." },
          out: "The video is eleven minutes of you ironing a shirt. Comms calls it authentic. Security notices the door code behind you." },
        { label: "Decline", fx: { file: 3, friends: -4, morale: -2 },
          out: "You decline. The cabin crew, who had done their hair, decline to speak to you at breakfast." },
        { label: "Let the cabin crew star in it", fx: { friends: 6, rest: -6 },
          out: "The cabin crew take over the video and are brilliant. You hold the ring light for three hours." }
      ] },

    { id: "gnd_spare_room", beat: "ground", title: "A SPARE ROOM IN LISBON", when: { route: ["overtime", "reserve"], level: ["sister", "short", "captain"] }, cast: "friend", burner: "friends",
      text: "{friend.name} lives in Lisbon now and has a spare room on your layover. The crew hotel is by the ring road.",
      options: [
        { label: "Stay at {friend.name}'s", fx: { friends: 6, rest: -4, regard: { friend: 1 } },
          risk: { p: 0.3, good: true, fx: { friends: 6, morale: 2 },
            out: "There is a fourth person at dinner, and she is the best part of the trip." },
          out: "You talk until two and wake to custard tarts. The crew bus collects you from the wrong street." },
        { label: "Crew hotel, ring road", fx: { rest: 4, friends: -4, morale: -2 },
          out: "The ring road is loud and the room is beige. {friend.name} sends a photo of the custard tarts." }
      ] },

    { id: "gnd_ash_cloud", beat: "ground", title: "ASH CLOUD", cooldown: 99, abs: 2, weight: 0.5,
      text: "An Icelandic volcano closes European airspace for six days. You are in Naples with one shirt.",
      options: [
        { label: "Enjoy it", fx: { morale: 10, home: -8, file: -2 },
          out: "Six days of sfogliatelle on the company. Home gets a postcard, then you." },
        { label: "Take the heroic train home", fx: { home: 8, rest: -8, endTrip: true },
          out: "Five trains and 41 hours to get home. Half of Europe is on the same trains." },
        { label: "Volunteer for repositioning", fx: { file: 6, career: 6, rest: -6 },
          out: "On day six you fly the first empty aircraft out. It is the quietest flight of your career." }
      ] },

    { id: "gnd_boat_visit", beat: "ground", title: "THE BOAT, IN PERSON", when: { ...AWAY, base: ["frousse"], flags: ["met_cpt_moreau"] }, cooldown: 99,
      text: "{boatCaptain} keeps the boat in a marina near the {dom5} layover and has invited the whole crew. She is not a big boat. That is rather the point of her.",
      options: [
        { label: "Go sailing", fx: { friends: 6, morale: 4, rest: -6 },
          out: "The boat is small, the engine is old and the afternoon is perfect. {boatCaptainShort} explains the insurance history at anchor." },
        { label: "Plead jet lag", fx: { rest: 5, friends: -3, morale: -2 },
          out: "You sleep through the afternoon. The crew send forty photos of a boat that is not a big boat." }
      ] },

    { id: "gnd_market", beat: "ground", title: "CHRISTMAS MARKET LAYOVER", when: AWAY, cooldown: 8,
      text: "Hot apple juice in paper cups for the whole crew, mulled wine for everyone else at the market, and a crew dinner that runs to 22:00. Nobody mentions the report time.",
      options: [
        { label: "Stay out with the crew", fx: { friends: 6, morale: 2, rest: -6 },
          risk: { p: 0.35, good: true, fx: { morale: 5, friends: 2 },
            out: "Someone finds the one stall selling hot wine without cloves. It is the crew's stall now." },
          out: "You learn the purser's life story and a song in German. Report is at 06:00, and you are there, mostly." },
        { label: "Buy presents and go to bed", fx: { home: 5, rest: 3, morale: -3 },
          out: "The presents are wooden and overpriced. You are asleep by 21:00, which nobody in the crew believes." }
      ] },

    { id: "gnd_turn_catering", beat: "ground", title: "NO CATERING, 25 MINUTES TO SLOT", when: SHORT,
      text: "Bilbao, 45 minutes on stand. The catering truck has not arrived, and the slot is in 25 minutes.",
      options: [
        { label: "Wait for the trolleys", fx: { rest: -4, file: 3 },
          out: "The trolleys arrive with four minutes to spare. The sandwiches are from yesterday; the paperwork is from today." },
        { label: "Go without hot meals", fx: { career: 6, friends: -2, morale: -1 },
          risk: { p: 0.3, fx: { morale: -4, friends: -2 },
            out: "Row 4 asks for the vegetarian, again. The cabin crew explain, at length, whose fault that is." },
          out: "The cabin crew serve crisps to 180 people and look at you as if you chose the crisps." },
        { label: "Carry the crew meals up yourself", fx: { friends: 4, rest: -4 },
          out: "You carry two boxes up the airstairs in the rain. The purser decides you are one of the good ones." }
      ] },

    { id: "gnd_turn_fuel", beat: "ground", title: "LITRES OR KILOS", when: SHORT,
      text: "The fuel docket says 5,250 litres. You asked for 4,200 kilos. The specific gravity box on the docket is blank.",
      options: [
        { label: "Check the uplift line by line", fx: { rest: -5, skill: 2, file: 5 },
          out: "The SG is 0.80, so 5,250 litres is 4,200 kilos. You lose the slot by six minutes and keep a clean docket." },
        { label: "Sign it and go", fx: { career: 8, file: -2 },
          risk: { p: 0.4, fx: { file: -8 },
            out: "A week later, someone audits the docket. The bowser's docket used the wrong SG, and the load sheet was out by a tonne." },
          out: "The sum works out, this time. Fuel ops would like a word about \"this time\"." }
      ] },

    { id: "gnd_turn_crew_room", beat: "ground", title: "FORTY MINUTES IN CLERMONT-FERRAND", when: SHORT,
      text: "The outstation crew room has a sofa, a vending machine and forty minutes before the next sector.",
      options: [
        { label: "Power nap on the sofa", fx: { rest: 6, friends: -3, morale: -2 },
          out: "You sleep for twenty minutes and wake with the sofa's pattern on your cheek." },
        { label: "Call home", fx: { home: 6, rest: -4 },
          out: "You catch breakfast at home on speaker. Nobody else wants to talk about the weather." },
        { label: "Coffee with the cabin crew", fx: { friends: 5, morale: 2, rest: -4 },
          out: "The vending machine takes your coins and gives you hot chocolate. The crew agree it is a sign." }
      ] },

    { id: "gnd_turn_late_inbound", beat: "ground", title: "50 MINUTES LATE IN", when: SHORT, cast: "crewing",
      text: "The aircraft for your last sector is 50 minutes late inbound, and your duty ends at 22:40. {crewing.name} has gone quiet.",
      options: [
        { label: "Fly it within your hours", fx: { rest: -6, file: 3 },
          out: "You block on at 22:31. Crewing sends a thumbs-up, and moves tomorrow's report an hour earlier." },
        { label: "Ask crewing for a standby crew", fx: { rest: 4, career: -4, regard: { crewing: -1 }, endTrip: true },
          out: "{crewing.name} finds a standby crew, and remembers your name." }
      ] },

    { id: "gnd_turn_lost_property", beat: "ground", title: "LOST PROPERTY", when: SHORT, cast: "purser", abs: 2,
      text: "The cleaners hand {purser.name} a lost-property bag: a passport, a wedding ring and a small, calm lizard. You have 35 minutes on stand.",
      options: [
        { label: "Do the paperwork together", fx: { file: 4, rest: -4, regard: { purser: 1 } },
          out: "The passport goes to Departures and the ring to a worried man at gate 12. The lizard goes to {purser.name}, for now." },
        { label: "Leave it to the ground staff", fx: { rest: 3, friends: -3, morale: -2, regard: { purser: -1 } },
          out: "Ground staff take the bag. {purser.name} watches it go and says nothing about the lizard, pointedly." }
      ] },

    { id: "gnd_turn_pick_two", beat: "ground", title: "25 MINUTES, FOUR JOBS", when: { ...SHORT, level: ["sister"] }, cast: "purser",
      text: "Third turn of the day, 25 minutes on stand. Security check, cabin tidy, catering count and boarding share the same 25 minutes. Lunch does not fit.",
      options: [
        { label: "Eat, and board a few minutes late", fx: { rest: 4, morale: 2, file: -4 },
          out: "You eat a cold pasta salad in four minutes. Boarding starts late and the delay code has your name on it." },
        { label: "Help tidy the cabin, skip lunch", fx: { friends: 4, rest: -5, regard: { purser: 1 } },
          out: "You pull forty cups out of seat pockets. {purser.name} hands you a biscuit at 15:10, and that is lunch." },
        { label: "Skip lunch, close the doors on time", fx: { file: 4, rest: -4, morale: -2 },
          out: "Doors close on the minute. You eat the crew sandwich two hours later, with the checklist on your knee." }
      ] },

    { id: "gnd_nightstop_minimum", beat: "ground", title: "TEN HOURS, BUS INCLUDED", when: { route: ["overtime", "reserve"], level: ["sister", "short", "captain"] },
      text: "A minimum nightstop: ten hours from release to report, and the hotel bus takes 30 minutes each way. The crew are going into town.",
      options: [
        { label: "Dinner in town", fx: { friends: 6, morale: 4, rest: -7 },
          out: "Dinner is good and the bill arrives at 22:50. You get six hours' sleep and use all of them." },
        { label: "Room service and bed", fx: { rest: 6, friends: -4, morale: -2 },
          out: "Club sandwich at 21:00, lights out at 21:20. The crew photo from town has a gap where you would have been." },
        { label: "Walk to the end of the street and back", fx: { morale: 3, rest: -2, friends: -2 },
          out: "You see one church, one kebab shop and the hotel again. It counts as seeing the town." }
      ] },

    { id: "gnd_earlies_lates", beat: "ground", title: "THE LATES HAVE ARRIVED", when: { route: ["overtime", "reserve"], level: ["sister", "short", "captain"] },
      text: "You are on earlies: at the hotel by 15:00, pickup at 05:15. The lates crew check in at 21:00, wide awake and ordering food. They have saved you a chair.",
      options: [
        { label: "Join them", fx: { friends: 6, morale: 3, rest: -7 },
          out: "Their evening is your middle of the night. You leave at 23:30 and they ask if you are feeling all right." },
        { label: "Eat their starters, leave before mains", fx: { friends: 4, morale: 2, rest: -3 },
          out: "You have their starters for dinner and are in bed before their mains arrive. They call it the earlies' menu." },
        { label: "Protect the 03:45 alarm", fx: { rest: 6, friends: -4, morale: -2 },
          out: "You are asleep by 21:15 in earplugs. The lates are still laughing in the corridor at midnight, faintly." }
      ] },

    { id: "gnd_tour_day_three", beat: "ground", title: "THIRD CITY, NIGHT THREE", when: { route: ["overtime", "reserve"], level: ["sister", "short", "captain"] }, cooldown: 8,
      text: "Night three of a five-day tour: Porto, Hamburg, and tonight Naples. You have unpacked nothing since Monday, and rostering's request window closes tonight.",
      options: [
        { label: "Request there-and-backs next month", fx: { home: 5, morale: -3 },
          out: "You ask for there-and-backs and home every night. Rostering will consider it." },
        { label: "Request more tours", fx: { morale: 5, rest: -2, home: -4 },
          out: "More cities, more allowances. Home learns where you are from the roster on the fridge." }
      ] },

    { id: "gnd_downtown_bus", beat: "ground", title: "THE CITY-CENTRE HOTEL", when: { level: ["long", "lhcaptain"] },
      text: "The company moved the crew hotel to the city centre, for the longer layovers. The bus from the airport takes an hour and forty minutes each way, in traffic.",
      options: [
        { label: "Go out, you are in the centre now", fx: { morale: 6, rest: -4 },
          risk: { p: 0.35, fx: { rest: -6, friends: -2 },
            out: "The centre is loud until 05:00. The bus leaves at 05:30." },
          out: "You see the river and eat late. The move was meant to give you more rest, and you spend it on the river." },
        { label: "Sleep on the bus and in the room", fx: { rest: 5, morale: -3 },
          out: "You sleep on the bus, in the lobby and in the room. The city centre is a view from the eighth floor." },
        { label: "Email crewing about the airport hotel", fx: { morale: 2, career: -2, rest: -1 },
          out: "Crewing forwards it to the hotac team, who file it with the other three hundred. The bus still takes an hour and forty, but you said it." }
      ] },

    { id: "gnd_ski_train", beat: "ground", title: "36 HOURS AND A SKI TRAIN", when: { level: ["long", "lhcaptain"] }, cast: "fo",
      text: "36 hours off. Half the crew will not leave their rooms. {fo.name} has found a train to the mountains that gets back an hour before pickup.",
      options: [
        { label: "Take the train", fx: { morale: 8, friends: 4, rest: -6, regard: { fo: 1 } },
          risk: { p: 0.3, fx: { rest: -10 },
            out: "The 15:12 waits forty minutes outside the station. You make pickup in ski socks, with no rest before report." },
          out: "Two runs, a hot chocolate and a sprint for the 15:12. You make pickup with snow in your crew bag." },
        { label: "Go, but catch the earlier train back", fx: { morale: 4, rest: -4 },
          out: "You leave after lunch. {fo.name} makes pickup with seven minutes to spare and does not mention it." },
        { label: "Stay in the room", fx: { rest: 7, morale: -3, friends: -2 },
          out: "You sleep, eat and sleep. {fo.name} sends a photo of a summit captioned \"pickup in 6h\"." }
      ] },

    { id: "gnd_room_service", beat: "ground", title: "ROOM SERVICE, PYJAMAS, 20:15", when: AWAY, cast: "purser",
      text: "Room-service fries, pyjamas and a hotel film. Your feed says crew everywhere are on rooftop bars tonight. {purser.name} messages: \"rooftop?\"",
      options: [
        { label: "Go up to the rooftop", fx: { friends: 3, morale: 3, rest: -6 },
          risk: { p: 0.35, good: true, fx: { friends: 3, morale: 2 },
            out: "The barman knows the crew rate. He also knows which table has the view." },
          out: "The rooftop is windy and the drinks cost more than the room-service fries. You get the photo, and nobody in it looks as relaxed as their feed." },
        { label: "Post the fries", fx: { morale: 4, friends: 2, rest: -2 },
          out: "You post the fries, captioned \"glamour\". It is your most-liked post. {purser.name} replies from the rooftop with a photo of a cocktail, captioned \"also glamour\"." },
        { label: "Admit you want bed", fx: { rest: 6, friends: -3, morale: -2 },
          out: "You reply \"next time\" and are asleep by 21:00. Next time is also fries." }
      ] },

    { id: "gnd_crew_room_door", beat: "ground", title: "THE DOOR WITH NO SIGN", when: { level: ["long", "lhcaptain"] },
      text: "The hotel keeps a crew room behind an unmarked door on the second floor. Your key card opens it. Inside, crews from four airlines are trading restaurant tips.",
      options: [
        { label: "Stay for one more round of stories", fx: { friends: 6, morale: 3, rest: -6 },
          out: "You collect three restaurants and a ghost story about a cargo flight, and get to bed at 01:00." },
        { label: "Take one tip and go", fx: { morale: 3, friends: 2, rest: -2 },
          out: "You leave with a noodle place written on a napkin. It is excellent, and closed on Mondays." },
        { label: "Go up to bed", fx: { rest: 5, friends: -3, morale: -2 },
          out: "You sleep well. At breakfast everyone is talking about a noodle place you have never heard of." }
      ] },

    { id: "gnd_sick_cover", beat: "ground", title: "THE MORNING CREW IS ONE PILOT SHORT", when: AWAY, cast: "crewing",
      text: "A pilot on the morning crew has gone sick and the nearest standby is in another city. {crewing.name} rings your room at 19:20 to ask if you could, possibly, report early.",
      options: [
        { label: "Cover it on minimum rest", fx: { file: 6, career: 3, rest: -5, regard: { crewing: 1 } },
          risk: { p: 0.35, fx: { rest: -9 },
            out: "Minimum rest was a generous description. You land with the 04:00 feeling at 14:00." },
          out: "You report at 05:30, ten hours after the call, with six hours' sleep in them. The flight goes, and {crewing.name} uses the word \"hero\" once, flatly." },
        { label: "Protect your rest", fx: { rest: 4, morale: -3, regard: { crewing: -1 } },
          out: "You say no. A full aircraft of passengers spends the night in the hotel next door, and breakfast is crowded." }
      ] },

    { id: "gnd_nightstop_cancelled", beat: "ground", title: "HOME TONIGHT, ALLOWANCE GONE", when: { route: ["overtime", "reserve"], level: ["sister", "short", "captain"] }, cast: "crewing",
      text: "{crewing.name} offers to cancel tonight's nightstop: position home on the last flight, no allowance, in your own bed by 23:30.",
      options: [
        { label: "Take the bed", fx: { home: 6, rest: -2, morale: -3, endTrip: true },
          out: "Your own bed, and next month a payslip with a hole in it the shape of a hotel night." },
        { label: "Keep the nightstop", fx: { morale: 5, rest: -2, home: -4 },
          out: "The allowance pays for dinner by the harbour. Home asks why you chose the harbour." }
      ] },

    { id: "gnd_usual_bakery", beat: "ground", title: "YOUR USUAL BAKERY", when: AWAY, cooldown: 8,
      text: "Your fifth layover here this year. The woman at the bakery starts your order as you walk in, and you have a usual run along the river.",
      options: [
        { label: "Keep the routine", fx: { morale: 6, rest: -2, home: -3 },
          out: "The run, the croissant, the same bench. For an hour you forget which city you live in." },
        { label: "Call home from the bench", fx: { home: 5, morale: -2 },
          out: "You describe the bench to home, who has never seen it and says so. You remember which city you live in." }
      ] },

    // W2 chains: a card here plants a callback in deck-special.js.
    { id: "gnd_wrong_bag", beat: "ground", title: "TWO IDENTICAL BAGS", when: AWAY, cooldown: 99,
      text: "The crew minibus unloads two identical black cases. You take one. It is not yours, and it is heavier than it should be.",
      options: [
        { label: "Open it to find the owner", fx: { file: -2, morale: 3, flag: ["opened_bag"], plant: { card: "cb_bag_owner", in: [2, 4] } },
          out: "Inside are a pressed uniform, a thermos and a framed photo of a fuel graph. You close it quickly." },
        { label: "Hand it to the front desk, sealed", fx: { rest: -3, file: 2, plant: { card: "cb_bag_owner", in: [2, 4] } },
          out: "The desk logs it as \"bag, black\". The log goes missing on Tuesday." }
      ] },

    { id: "gnd_chicken_custody", beat: "ground", title: "THE CHICKEN, DISPUTED", cast: "purser", prop: "chicken", when: AWAY, cooldown: 99,
      text: "{purser.name} has filed a one-page statement disputing custody of the rubber chicken. There is also a seating plan.",
      options: [
        { label: "Hand it over", fx: { morale: -4, friends: 3, regard: { purser: 1 }, flag: ["chicken_ceded"], plant: { card: "cb_chicken_inquiry", in: [2, 4] } },
          out: "{purser.name} takes the chicken and says nothing, for forty seconds, which is a record." },
        { label: "Contest custody", fx: { morale: 4, file: -2, flag: ["chicken_contested"], plant: { card: "cb_chicken_inquiry", in: [2, 4] } },
          out: "You counter with the flight log of fourteen sectors and a photo of the chicken in a hi-vis vest. Both sides call it dignified." }
      ] },

    // Air Frousse: Paris nightstop (base "frousse"). DRAFT copy for the author, see events-draft-copy.md.
    { id: "gnd_fr_orly", beat: "ground", title: "A NIGHTSTOP AT ORLY", cast: "crewing", when: { base: ["frousse"], route: ["overtime", "reserve"], level: ["sister", "short", "captain"] }, abs: 1, cooldown: 8,
      text: "The roster has a programmed nightstop at Orly. The pilot agreement promises nine hours of actual hotel presence, twelve after a night sector, unless you agree to less. {crewing.name} has a form for agreeing to less. The hotel door closing is not the same as sleep.",
      options: [
        { label: "Agree to eight hours", fx: { career: 4, file: 2, rest: -8, morale: -2 },
          risk: { p: 0.4, fx: { rest: -6, morale: -2 },
            out: "Eight hours includes the lift, the corridor and the breakfast queue. You sleep for five." },
          out: "You sign. Eight hours of hotel presence is eight hours of the hotel being around you." },
        { label: "Hold to the nine", fx: { rest: 4, file: -3, career: -2, regard: { crewing: -1 } },
          out: "{crewing.name} finds another crew for the early. Your name goes in a column headed \"firm\"." },
        { label: "Ask for the twelve, it was a night sector", fx: { rest: 6, file: -4, morale: 2, regard: { crewing: -1 } },
          out: "Twelve hours it is. By hour ten you are awake in the hotel anyway, with permission." }
      ] },

    // EU region (any European airline). DRAFT copy for the author.
    { id: "gnd_eu_split", beat: "ground", title: "THREE HOURS IN THE MIDDLE", when: { region: ["EU"], route: ["short", "overtime"], level: ["sister", "short", "captain"] }, abs: 1, cooldown: 8,
      text: "Your day has a split duty: a three-hour break in the middle that counts as duty and stretches the day by up to half of itself. A break this short needs no proper room. {airline}'s crew room has a sofa.",
      options: [
        { label: "Sleep on the sofa", fx: { rest: 4, file: -2, morale: -1 },
          risk: { p: 0.35, fx: { rest: -5, file: -3 },
            out: "The vending machine restocks at 14:10, loudly, and the three hours turn out to be one and a half." },
          out: "Three hours on a sofa is a nap with a deadline. You wake up with the arm of the sofa written on your face." },
        { label: "Take the train into town", fx: { morale: 4, friends: 2, rest: -4 },
          out: "You see a market, a cathedral and the inside of a pharmacy. The train back is the one you planned." },
        { label: "Do the paperwork", fx: { file: 3, career: 2, rest: -3, morale: -2 },
          out: "Every form is up to date. For three hours you are the best-filed pilot in Europe." }
      ] },

    { id: "gnd_eu_care", beat: "ground", title: "CARE IS NOT COMPENSATION", cast: "purser", when: { region: ["EU"] }, abs: 1, cooldown: 8,
      text: "The flight is three hours late and the cause is weather. A passenger holds up a printout of the delay rules. Meals and a phone call are owed after a set wait that depends on the distance, a bed for the night if the departure slips to tomorrow, bad weather or not. {purser.name} looks at you. The ground agent has run out of vouchers.",
      options: [
        { label: "Announce the rules yourself", fx: { morale: 4, file: 2, rest: -4 },
          out: "You read out the care rules and the word \"compensation\" is not in them, which gets a second round of applause." },
        { label: "Send {purser.name} for the vouchers", fx: { friends: 3, rest: -3, file: -2, regard: { purser: 1 } },
          out: "{purser.name} returns with seventeen vouchers and a look. Row 4 gets the sandwiches, and row 5 gets the leftover look." },
        { label: "Tell them the ground team will explain", fx: { rest: 2, morale: -4, file: -3 },
          risk: { p: 0.3, fx: { file: -6 },
            out: "Row 12 posts the printout, the delay and your employer's name. It has a lot of reposts." },
          out: "The ground team explains. By hour four the passengers know the rules better than the ground team." }
      ] },

    { id: "gnd_eu_ramp", beat: "ground", title: "THE RAMP, 06:40", when: { region: ["EU"], route: ["long", "overtime", "reserve"] }, abs: 2, cooldown: 12,
      text: "A ramp inspector in a high-vis vest is breath-testing crew at the aircraft door. The limit is 0.2 g/L, or the national limit if that is lower. A refusal counts as a failed test. You had two glasses at dinner ten hours ago, and now it is a sentence you rehearse.",
      options: [
        { label: "Take the test, calmly", fx: { file: 3, morale: -3, rest: -1 },
          risk: { p: 0.25, fx: { file: -8, career: -4, morale: -3 },
            out: "A trace. It is under the limit, and it is still a trace, and the word \"trace\" is now on a form." },
          out: "Zero point zero. The inspector wishes you a good flight in the voice of a person who has said it before." },
        { label: "Ask the inspector to test the other pilot first", fx: { friends: -3, file: 2, rest: -2, morale: -2 },
          out: "The inspector tests the other pilot, then you, in the order you were standing. The order goes on the form." },
        { label: "Ask for five minutes first", fx: { morale: -4, rest: -2, file: -4 },
          risk: { p: 0.5, fx: { file: -12, career: -8, morale: -4 },
            out: "The inspector notes the request and the time. Both are written down, in that order." },
          out: "The inspector grants the five minutes and writes down the time. You use them to understand the form." }
      ] },

    { id: "gnd_eu_lookalike", beat: "ground", title: "THE OTHER HOTEL, SAME NAME", cast: "crewing", when: { region: ["EU"], route: ["long", "overtime", "reserve"] }, abs: 2, cooldown: 16,
      text: "The crew van drops you at a hotel with the right name and the wrong star count. It charges by the hour and has a mirror on the ceiling. At 23:30 {crewing.name} confirms that the crew booking is for a different hotel with the same name, across the ring road, and asks you to confirm the address \"as booked\".",
      options: [
        { label: "Stay, and report it in the morning", fx: { rest: -5, file: 3, morale: -3, regard: { crewing: -1 } },
          risk: { p: 0.4, fx: { rest: -8, morale: -3 },
            out: "The corridor has opinions about the night. At 06:00 you are alert and writing a report about the wrong hotel." },
          out: "You sleep in your uniform shirt with the chain on. The morning report has a section for this, and it fills a page." },
        { label: "Take a taxi to the hotel you booked", fx: { rest: -3, file: -2, morale: 2 },
          out: "The booked hotel has your name, your room and a lobby cat. You sleep from 00:50 to 06:00 and call it a result." },
        { label: "Wake the rest of the crew", fx: { friends: 3, rest: -4, file: 2 },
          out: "Eleven crew members move to the right hotel in one taxi convoy. {crewing.name} says the van is \"on its way\" at 00:40." }
      ] },

  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckGround = DECK;
})();
