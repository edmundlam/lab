/* Pilot Life v2 ground deck: the layover, the crew hotel and friends on the road. Data only. */
(function () {
  const DECK = [
    { id: "gnd_hotel_bar", beat: "ground", title: "THE CREW HOTEL BAR, 23:40", when: { homeSetup: ["single"] }, cooldown: 7,
      text: "The crew hotel bar, 23:40. The cabin crew are buying and somebody has found the karaoke remote. Report is at 07:00.",
      options: [
        { label: "Go up to bed", fx: { rest: 6, friends: -4, morale: -2 },
          out: "You are asleep by 00:10. The group chat reports a karaoke version of the safety briefing, and you miss it." },
        { label: "One drink, then bed", fx: { friends: 4, morale: 3, rest: -3 },
          out: "One drink, one good story, bed by 00:30. Nobody can fault the plan." },
        { label: "See where the night goes", fx: { friends: 8, morale: 6, rest: -10, career: -3 },
          out: "The night goes to a second bar, a taxi and a kebab. You arrive at 07:00 in sunglasses and a good mood." }
      ] },

    { id: "gnd_hotel_bar_partnered", beat: "ground", title: "THE CREW HOTEL BAR, 23:40", when: { homeSetup: ["partnered", "kids"] }, cooldown: 7,
      text: "The crew hotel bar, 23:40. Someone from the crew keeps finding reasons to sit next to you, and your phone is face up with a photo of home on it.",
      options: [
        { label: "Go up to bed", fx: { rest: 6, home: 2, friends: -4, morale: -2 },
          out: "You send a goodnight message and are asleep by 00:10. Nobody at the bar remembers you left." },
        { label: "One drink, then bed", fx: { friends: 4, morale: 3, rest: -3 },
          out: "One drink, one good story, bed by 00:30, having mentioned home four times." },
        { label: "See where the night goes", fx: { friends: 6, morale: 8, rest: -8, plant: { card: "skel_bar_photo", in: [1, 2] } },
          out: "The night is a lot of laughing and a little more. Nobody mentions it at breakfast, least of all you." }
      ] },

    { id: "gnd_karaoke", beat: "ground", title: "SUSPICIOUSLY COOL FO", cast: "fo",
      text: "{fo.name} is cool. Suspiciously cool. They know a karaoke bar in this city, and this city does not have one.",
      options: [
        { label: "Go", fx: { friends: 6, morale: 6, rest: -8 },
          out: "{fo.name} sings 'Africa' perfectly and you sing it badly. Nobody films it, as far as you know." },
        { label: "Sleep", fx: { rest: 8, friends: -5, morale: -2 },
          out: "You sleep nine hours. The crew group chat has 140 messages and a video you are not in." },
        { label: "Go \"for one song\"", fx: { friends: 4, rest: -5, morale: 2, regard: { fo: 1 } },
          out: "One song becomes nine. You are back by midnight with no voice and a duet partner." }
      ] },

    { id: "gnd_fire_alarm", beat: "ground", title: "FIRE ALARM, 03:10", cast: "purser", abs: 1,
      text: "A fire alarm at 03:10, the second this month. Forty crew stand in a car park in pyjamas with {purser.name}. It is the same toaster.",
      options: [
        { label: "Help the hotel staff count heads", fx: { rest: -6, file: 4, regard: { purser: 1 } },
          out: "Everyone is accounted for, including a man who is not staying here." },
        { label: "Call home from the car park", fx: { home: 6, rest: -4 },
          out: "It is dinner time at home. Everyone wants to see the pyjamas." },
        { label: "Sleep in the crew bus", fx: { rest: 5, friends: -3, morale: -3 },
          out: "The bus is warm and the driver is asleep too. {purser.name} knocks on the window at 04:20." }
      ] },

    { id: "gnd_ramen", beat: "ground", title: "WIDE AWAKE AT 03:00", when: { level: ["long"] }, routes: ["long"],
      text: "You are wide awake at 03:00 local time. The ramen shop across the road is open.",
      options: [
        { label: "24-hour ramen", fx: { morale: 6, rest: -5 },
          out: "The chef nods at your lanyard. Three other pilots are already at the counter, not speaking." },
        { label: "Melatonin and blackout blinds", fx: { rest: 6, morale: -3 },
          out: "You sleep from 04:00 to 06:00, then from 06:10 to 11:00. That counts." },
        { label: "Call home, where it is dinner time", fx: { home: 7, rest: -5 },
          out: "You watch home eat dinner through a phone propped against the ketchup." }
      ] },

    { id: "gnd_lockdown", beat: "ground", title: "THE SECURITY BRIEF", when: { level: ["long"] },
      text: "The security brief for this layover: the hotel, the gym, and the hotel.",
      options: [
        { label: "Gym every day", fx: { rest: 6, morale: -4 },
          out: "You run 40 km on a treadmill facing a beige wall. You know the wall well now." },
        { label: "Crew-room cinema", fx: { friends: 5, morale: 3, rest: -3 },
          out: "Twelve crew watch the same film as last trip. Nobody admits it." },
        { label: "An audiobook on human factors", fx: { skill: 3, morale: 3, friends: -4, rest: -2 },
          out: "You finish a book about human factors in aviation. You recognise every captain in it." }
      ] },

    { id: "gnd_nearly_flew", beat: "ground", title: "HE NEARLY FLEW", when: { level: ["long"] }, abs: 3,
      text: "A man at the hotel bar sees your lanyard. He nearly became a pilot, and he would like to show you the real city.",
      options: [
        { label: "Go", fx: { morale: 8, rest: -8 },
          out: "The real city is his cousin's restaurant. The story takes three hours, and he mentions his near-career only twice." },
        { label: "Decline", fx: { rest: 5, morale: -3 },
          out: "You go up to bed. From the lift you hear him start again on the next crew." }
      ] },

    { id: "gnd_crew_dinner", beat: "ground", title: "ANOTHER ROUND AT 01:30", cast: "purser",
      text: "Crew dinner, with report at 07:00. {purser.name} orders another round at 01:30.",
      options: [
        { label: "Juice and bed", fx: { rest: 5, friends: -4, morale: -2 },
          out: "You are in bed by 01:40. At 03:00 the group chat reports a story about a pelican that you missed." },
        { label: "Stay, then call in unfit at 06:00", fx: { friends: 6, file: -8, rest: 2 },
          out: "You call in unfit at 06:00, honestly. The standby who covers it sends one emoji." },
        { label: "Stay and fly anyway", when: { flags: ["never"] }, why: "This was never an option.", fx: { friends: 8, morale: -20 },
          out: "This was never an option." }
      ] },

    { id: "gnd_influencer", beat: "ground", title: "A DAY IN THE LIFE",
      text: "An influencer with two million followers wants \"a day in the life\" of a pilot. The life is mostly a hotel corridor.",
      options: [
        { label: "Allow it", fx: { morale: 6, career: 8, file: -6, flag: ["famous"] },
          out: "The video is eleven minutes of you ironing a shirt. Comms calls it authentic. Security notices the door code behind you." },
        { label: "Decline", fx: { file: 3, friends: -4, morale: -2 },
          out: "You decline. The cabin crew, who had done their hair, decline to speak to you at breakfast." },
        { label: "Let the cabin crew star in it", fx: { friends: 6, rest: -6 },
          out: "The cabin crew take over the video and are brilliant. You hold the ring light for three hours." }
      ] },

    { id: "gnd_spare_room", beat: "ground", title: "A SPARE ROOM IN LISBON", cast: "friend", burner: "friends",
      text: "{friend.name} lives in Lisbon now and has a spare room on your layover. The crew hotel is by the ring road.",
      options: [
        { label: "Stay at {friend.name}'s", fx: { friends: 8, rest: -4, regard: { friend: 1 } },
          out: "You talk until two and wake to custard tarts. The crew bus collects you from the wrong street." },
        { label: "Crew hotel, ring road", fx: { rest: 4, friends: -4, morale: -2 },
          out: "The ring road is loud and the room is beige. {friend.name} sends a photo of the custard tarts." }
      ] },

    { id: "gnd_ash_cloud", beat: "ground", title: "ASH CLOUD", cooldown: 99, abs: 2, weight: 0.5,
      text: "An Icelandic volcano closes European airspace for six days. You are in Lisbon with one shirt.",
      options: [
        { label: "Enjoy it", fx: { morale: 10, home: -8, file: -2 },
          out: "Six days of custard tarts on the company. Home gets a postcard, then you." },
        { label: "Take the heroic train home", fx: { home: 8, rest: -8 },
          out: "Lisbon, Madrid, Paris, home: 41 hours. Half of Europe is on the same train." },
        { label: "Volunteer for repositioning", fx: { file: 6, career: 6, rest: -6 },
          out: "On day six you fly the first empty aircraft out. It is the quietest flight of your career." }
      ] },

    { id: "gnd_boat_visit", beat: "ground", title: "THE BOAT, IN PERSON", when: { flags: ["met_cpt_moreau"] }, cooldown: 99,
      text: "Capt. Moreau keeps the boat in a marina near the Marseille layover and has invited the whole crew. She is not a big boat. That is rather the point of her.",
      options: [
        { label: "Go sailing", fx: { friends: 6, morale: 4, rest: -6 },
          out: "The boat is small, the engine is old and the afternoon is perfect. Moreau explains the insurance history at anchor." },
        { label: "Plead jet lag", fx: { rest: 5, friends: -3, morale: -2 },
          out: "You sleep through the afternoon. The crew send forty photos of a boat that is not a big boat." }
      ] },

    { id: "gnd_market", beat: "ground", title: "CHRISTMAS MARKET LAYOVER", cooldown: 8,
      text: "Mulled wine at four euros a cup and a crew dinner that runs to 22:00. Nobody mentions the report time.",
      options: [
        { label: "Stay out with the crew", fx: { friends: 6, morale: 4, rest: -6 },
          out: "You learn the purser's life story and a song in German. Report is at 06:00, and you are there, mostly." },
        { label: "Buy presents and go to bed", fx: { home: 5, rest: 3, morale: -3 },
          out: "The presents are wooden and overpriced. You are asleep by 21:00, which nobody in the crew believes." }
      ] }
  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckGround = DECK;
})();
