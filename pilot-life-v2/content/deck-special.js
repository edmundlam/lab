/* Pilot Life v2 special cards: the upgrade check, the out cards and the skeletons. Data only.
   Check cards carry `step` (1 preparation, 2 sim scenario, 3 debrief or line phase); their options add `check` points to the score.
   The engine picks one card per step at random, ignoring card `when` and `abs`, so every check card must suit any upgrade candidate.
   Out cards carry `burner`, the burner that just went out. Skeleton cards come only through `planted`.
   Callback cards (beat "callback", the `cb_` ids) also come only through `planted`; unlike skeletons they do not cost the upgrade check anything while they wait. */
(function () {
  const DECK = [
    // Upgrade check: a three-card trip.
    { id: "chk_briefing", beat: "check", step: 1, title: "COMMAND UPGRADE: THE BRIEFING", cast: "examiner",
      text: "Command upgrade, day one. {examiner.name} briefs tomorrow's sim: \"A normal day. Mostly.\" The reading list is 140 pages and \"optional\".",
      options: [
        { label: "Read all 140 pages tonight", fx: { rest: -8, home: -4, check: 6 },
          out: "You finish at 02:10 and know the hydraulic pressures by heart. You also know what 02:10 feels like." },
        { label: "Sleep first, then go", fx: { rest: 6, morale: -3, check: 2 },
          out: "You arrive rested and blank on the hydraulics. {examiner.name} notes which of the two you are." },
        { label: "Revise with a friend who passed last month", when: { perk: ["friends"] }, why: "Needs FRIENDS 70 or more: nobody offers to drill you.", fx: { friends: -5, rest: -3, check: 5 },
          out: "{friend.name} drills you on the memory items over pizza. You will never again hear \"thrust levers\" without tasting pepperoni." }
      ] },
    { id: "chk_scenario", beat: "check", step: 2, title: "COMMAND UPGRADE: ENGINE FIRE AT V1", cast: "examiner",
      text: "An engine fire at V1, at 03:00 on your body clock. Then a hydraulic failure, a passenger with chest pains and a weather diversion. {examiner.name} says \"interesting\".",
      options: [
        { label: "Fly it by the book", fx: { rest: -6, file: 3, check: 6 },
          out: "Every checklist, every callout, in order. {examiner.name} writes STANDARD, which is the top mark." },
        { label: "Slow down and delegate", fx: { morale: 3, rest: -4, check: 4 },
          out: "You hand the radios to the first officer and think for ten seconds. {examiner.name} writes for slightly less long." },
        { label: "Fly the profile from the captain's napkin", when: { flags: ["napkin"] }, why: "Needs a legend's napkin sketch of the sim profile.",
          fx: { morale: 4, rest: -4, check: 8 },
          out: "You fly the profile from the napkin, which you have kept. It works. {examiner.name} asks where you learned it." }
      ] },
    { id: "chk_debrief", beat: "check", step: 3, title: "COMMAND UPGRADE: THE DEBRIEF", cast: "examiner",
      text: "The debrief. {examiner.name} asks, \"Tell me about a time you disagreed with a captain.\"",
      options: [
        { label: "The story where the captain thanks you", fx: { morale: -5, file: 3, check: 5 },
          out: "Your story ends with the captain thanking you. It is not quite how it happened. The board likes that ending." },
        { label: "The story where you were right", fx: { morale: 7, rest: -3, check: -3 },
          out: "Your story ends with you being right, which you were. The board does not like that ending." },
        { label: "Offer {examiner.name} a biscuit", when: { absurdity: 2 }, fx: { friends: 4, file: -5, check: 3, regard: { examiner: 1 } },
          out: "{examiner.name} takes one and records it under \"malfunctions handled\"." }
      ] },
    { id: "chk_lpc_prep", beat: "check", step: 1, title: "COMMAND UPGRADE: TWO DAYS OFF", cast: "examiner",
      text: "Your command OPC is on Thursday, four months after your last OPC. That one was from the right seat. This one is four hours from the left, with {examiner.name} behind you. You have Tuesday and Wednesday off.",
      options: [
        { label: "Spend both days at the kitchen table", fx: { home: -6, rest: -3, check: 6 },
          out: "The quick reference handbook takes over the kitchen table until midnight, twice. By Wednesday you can fly the emergency descent from memory, and nobody asks about dinner." },
        { label: "Trust your line flying", fx: { home: 4, morale: -3, check: 3 },
          out: "You spend two real days off at home. At 03:00 on Thursday you wake up sure you have forgotten the emergency descent. You have not, quite." }
      ] },
    { id: "chk_support_pilot", beat: "check", step: 2, title: "COMMAND UPGRADE: THE SUPPORT PILOT", cast: "examiner",
      text: "Your right seat for the command sim is a support pilot, a line first officer borrowed for the day. They talk you through every selection a second before you make it, in a language {examiner.name} does not speak.",
      options: [
        { label: "Ask them to wait for your calls", fx: { friends: -3, morale: -2, check: 6 },
          out: "You ask to make the calls yourself. The engine failure takes you longer, and every slow second is on the recording. The support pilot is quiet for the rest of the session and in the crew room afterwards." },
        { label: "Let them talk", fx: { friends: 4, morale: -5, check: 5 },
          out: "The support pilot calls every turn before you think of it. {examiner.name} writes \"outstanding CRM\" twice. You buy them a beer and wonder who passed." }
      ] },
    { id: "chk_line_training", beat: "check", step: 3, title: "COMMAND UPGRADE: LINE TRAINING",
      text: "Line training from the left seat, with passengers and a training captain in the right seat. Each sector ends with a report form, and the form has a box marked \"command presence\". Today is four sectors with a crosswind at the last stop.",
      options: [
        { label: "Fly it the way you would alone", fx: { home: 3, file: -2, check: 3 },
          out: "You say little, decide early and go around once at the last stop. You are home by 20:30. The report says \"sound decisions\" and \"could verbalise more\", and goes on your training file." },
        { label: "Fly it for the report", fx: { rest: -4, file: 3, check: 5 },
          out: "You brief every threat out loud, including a seagull, and each debrief runs twenty minutes. The training captain writes \"thorough\" and recommends you for the line check. You get home at 22:10." }
      ] },
    { id: "chk_line_check", beat: "check", step: 3, title: "COMMAND UPGRADE: THE FINAL LINE CHECK",
      text: "The final line check. The checker is on the jump seat writing down every call, including the fuel. Flight planning has filed the minimum, and the destination forecast has thunderstorms from 18:00.",
      options: [
        { label: "Take 800 kg extra for the storms", fx: { file: -3, rest: 2, check: 5 },
          out: "You hold for twelve minutes, land with fuel to spare and sleep well. The checker writes \"sound reasoning\". The monthly fuel report puts your name in red." },
        { label: "Take the flight plan figure", fx: { file: 3, morale: -4, check: 2 },
          out: "You watch the fuel gauge for twelve minutes in the hold and land with final reserve and little else. The checker writes \"accepted the plan\". The fuel report has no complaints." }
      ] },

    // Out cards: planted due now when HOME or FRIENDS first reaches 0.
    { id: "out_home", beat: "out", burner: "home", title: "HOME IS OUT",
      text: "You come back from a four-day and the house has rearranged itself around your absence. Nobody is angry. That is the problem.",
      options: [
        { label: "Throw yourself into the roster", fx: { career: 14, rest: -8, morale: -4 },
          out: "You volunteer for every trip nobody wants and get all of them. Crewing sends a card that says \"thank you\" and means \"more\"." },
        { label: "Move into the crash pad by the airport", fx: { rest: 6, morale: -6, friends: 3 },
          out: "The crash pad has four bunks, three pilots and one working fridge. The fridge contains a lime." },
        { label: "Call the peer support line", fx: { morale: 6, career: -6 },
          out: "A captain you have never met listens for an hour. Then you take the leave you have been saving." }
      ] },
    { id: "out_friends", beat: "out", burner: "friends", title: "FRIENDS IS OUT",
      text: "There was a party on Saturday. You found out from the photos. The group chat has been renamed and you are not in the new one.",
      options: [
        { label: "Make friends with the roster", fx: { career: 12, morale: -5, rest: -3 },
          out: "The roster is always there for you. It is there at 04:00." },
        { label: "Put it all into home", fx: { home: 8, morale: -4 },
          out: "Home gets all of you now, which is more of you than home had planned for." },
        { label: "Join the union committee", fx: { file: -5, morale: 4, flag: ["union"] },
          out: "The committee meets on Thursdays and has biscuits. It is not friends, but it is a room with people in it." }
      ] },

    // Skeletons: reports let go, coming back as FILE cards. Every option on them that costs FILE sets skeleton_caught, so a release that follows ends in The Filing Cabinet.
    { id: "skel_long_landing", beat: "skeleton", title: "FLIGHT DATA MONITORING", cast: "chief",
      text: "Safety would like a word about a landing you did not mention. {chief.name} has the trace printed in colour.",
      options: [
        { label: "Own it fully", fx: { flag: ["skeleton_caught"], file: -5, morale: -4, rest: -2 },
          out: "A retraining day in the sim, landing on wet runways until the instructor runs out of rain." },
        { label: "Blame the runway lighting", fx: { flag: ["skeleton_caught"], morale: 5, career: 8, file: -2, regard: { chief: -1 }, plant: { card: "skel_caught", in: [2, 5] } },
          out: "Safety accepts the lighting theory for now and closes the file. Files can be reopened." }
      ] },
    { id: "skel_checklist", beat: "skeleton", title: "AN EVENT FROM LAST SUMMER", cast: "chief",
      text: "A line check on another crew found the same skipped item, and the crew said they learned it from a captain you flew with. {chief.name} would like your account.",
      options: [
        { label: "Tell the whole story", fx: { flag: ["skeleton_caught"], file: -4, friends: -4, morale: -3 },
          out: "You tell it plainly. The captain is retrained, and the crew room hears who told." },
        { label: "Say you do not remember", fx: { flag: ["skeleton_caught"], morale: 5, career: 8, file: -2, plant: { card: "skel_caught", in: [2, 5] } },
          out: "{chief.name} writes \"does not recall\" and lets you go. The voice recorder recalls everything." }
      ] },
    { id: "skel_microsleep", beat: "skeleton", title: "THE FOUR MINUTES", cast: "chief",
      text: "The other pilot from that night filed a fatigue report after all. It mentions four minutes, and you.",
      options: [
        { label: "Confess", fx: { flag: ["skeleton_caught"], file: -4, rest: 4, morale: -4 },
          out: "You tell them everything. It takes an hour, and you are lighter at the end of it. You are also rostered fewer nights." },
        { label: "Stonewall", fx: { flag: ["skeleton_caught"], morale: 5, rest: 3, file: -2, plant: { card: "skel_caught", in: [2, 5] } },
          out: "They let it drop. They do not let it go." }
      ] },
    { id: "skel_laser", beat: "skeleton", title: "THE NEXT CREW", cast: "chief",
      text: "The next crew into that runway got the laser too, and reported it. Safety noticed your flight landed ten minutes earlier and reported nothing.",
      options: [
        { label: "File it late, and apologise", fx: { flag: ["skeleton_caught"], file: -4, rest: -4 },
          out: "Your late report is accepted with a note about timeliness. The man with the cat is found anyway." },
        { label: "Say you saw nothing", fx: { flag: ["skeleton_caught"], morale: 5, career: 6, file: -2, plant: { card: "skel_caught", in: [2, 5] } },
          out: "Safety takes your word for it. The flight data shows a sudden head turn on short final, and nobody has looked yet." }
      ] },
    { id: "skel_nil_further", beat: "skeleton", title: "PLEASE ELABORATE",
      text: "Safety would like you to elaborate on \"NIL FURTHER.\"",
      options: [
        { label: "Elaborate", fx: { rest: -6, file: 3 },
          out: "You elaborate over four paragraphs. Safety replies: \"Thank you. NIL FURTHER.\"" },
        { label: "Reply \"See above\"", fx: { flag: ["skeleton_caught"], file: -10, morale: 4 },
          out: "Safety sees above. Safety would now like to see you." }
      ] },
    { id: "skel_vip_letter", beat: "skeleton", title: "FOUR PAGES, BOLD", cast: "chief",
      text: "The man from the jet bridge has written. His four-page letter names you twice, in bold. {chief.name} has forwarded it with one question mark.",
      options: [
        { label: "Rebut it in one page", fx: { rest: -5, file: 4 },
          out: "Your reply is one page. The fleet office pins it up in the crew room." },
        { label: "Apologise", fx: { morale: -8, file: 2 },
          out: "You apologise for an on-time departure. Customer relations files it behind his letter, which is longer." },
        { label: "Frame it", fx: { flag: ["skeleton_caught"], morale: 8, file: -6 },
          out: "It hangs in the crew room above the kettle. Management would prefer it did not." }
      ] },
    { id: "skel_berth", beat: "skeleton", title: "A LOW RUMBLE, RECURRING", abs: 3,
      text: "2A has written to customer relations about \"a low rumble from the ceiling, recurring\". Customer relations has forwarded it to the crew rest.",
      options: [
        { label: "Report it honestly", fx: { file: 3, morale: -8 },
          out: "You file it as CREW REST: ACOUSTIC. Safety reprints it under Human Factors." },
        { label: "Blame turbulence", fx: { flag: ["skeleton_caught"], morale: 3, file: -4 },
          out: "Customer relations sends 2A a voucher for the turbulence. The turbulence was you." }
      ] },
    { id: "skel_bar_photo", beat: "skeleton", title: "A PHOTO FROM THAT NIGHT", cast: "partner", burner: "home",
      text: "Your phone buzzes at breakfast. Someone from the other crew has sent {partner.name} a photo from that night at the bar, in good faith.",
      options: [
        { label: "Tell the whole truth", fx: { home: -12, morale: -5 },
          out: "You tell it plainly. The silence afterwards is longer than the flight, and you are offered the spare room." },
        { label: "Deny everything", fx: { home: -3, morale: -2, flag: ["affair"], plant: { card: "skel_photo_original", in: [2, 6] } },
          out: "It is a bad angle and you have a calm face. {partner.name} wants to believe you, and for now does." },
        { label: "Swap a trip, fly home early and talk", fx: { home: -8, file: -4, rest: -3 },
          out: "You arrive unannounced. It is the first honest conversation in a while, and the longest." }
      ] },
    { id: "skel_photo_original", beat: "skeleton", title: "THE ORIGINAL", cast: "partner", burner: "home",
      text: "{partner.name} has found the original photo from that night. The original has a timestamp.",
      options: [
        { label: "Tell the truth, at last", fx: { home: -14, morale: -5 },
          out: "You tell it plainly, months late. The spare room is made up before you finish." },
        { label: "Move into the crash pad", fx: { home: -20, rest: 4, morale: -6 },
          out: "You take a bag and the crash pad's last bunk. The fridge contains a lime." }
      ] },
    // A lie told to Safety, caught later. Doubling down sets skeleton_hit, which also bars Required Reading. Planted by the lie options above 2-5 trips out, so a lie told late may outlast the career. One catch is pending at a time, so doubling down costs FILE enough to end a run on its own pressure.
    { id: "skel_caught", beat: "skeleton", title: "THE SECOND LOOK", cast: "chief",
      text: "Safety has reopened an old file of yours. The story you gave them has not survived contact with the flight data. {chief.name} has the printout and a fresh pen.",
      options: [
        { label: "Come clean now", fx: { file: -10, morale: -4, flag: ["skeleton_caught"] },
          out: "You tell the true version. {chief.name} writes it down without comment, which is worse than comment." },
        { label: "Double down", fx: { file: -20, morale: 3, flag: ["skeleton_hit", "skeleton_caught"] },
          out: "You tell the same story, slower. The flight data tells a different one, and the data does not get tired." }
      ] },

    { id: "cb_friend_remembers", beat: "callback", title: "THE VOICE NOTE", cast: "friend", burner: "friends",
      text: "{friend.name} has kept your voice note from the crew bus and plays it at a dinner you did not know you were invited to. \"This,\" says {friend.name}, \"is why.\"",
      options: [
        { label: "Host the dinner you owe", fx: { friends: 8, rest: -6, home: -3 },
          out: "You cook for nine in a kitchen built for four. {friend.name} calls it the apology tour, and it is." },
        { label: "Laugh along", fx: { friends: 3, morale: -4 },
          out: "You laugh at your own voice, which sounds like someone with a lanyard." }
      ] },

    { id: "cb_birthday_owed", beat: "callback", title: "THE BIRTHDAY YOU PROMISED", cast: "partner", prop: "roster", burner: "home",
      text: "It is {partner.name}'s birthday again, and you said last time that it would not happen again. The roster has it on day 3 of your next trip, and you wrote the birthday on the printout yourself.",
      options: [
        { label: "Swap the trip, whatever it costs", fx: { home: 10, file: -5, career: -4 },
          out: "Crewing finds a swap at the price of a Christmas. {partner.name} puts the candles on a cake that is not from the airport." },
        { label: "Bring a cake from the airport", fx: { home: 2, morale: -3 },
          out: "The cake has your name on it, because the shop confused the order." },
        { label: "Video call again", fx: { home: -12, morale: -3 },
          out: "{partner.name} says \"fine\" and means it in the way you have heard before. The jar still holds the phone." }
      ] },

    { id: "cb_karaoke_video", beat: "callback", title: "THE VIDEO", cast: "fo", prop: "mic",
      text: "{fo.name} has found the video. It has 4,000 views, because it is playing on the crew-room screen at the Lisbon base.",
      options: [
        { label: "Ask {fo.name} to take it down", fx: { friends: -4, morale: -3, regard: { fo: -1 } },
          out: "{fo.name} takes it down. It is back by lunch, with a better title." },
        { label: "Sing the first verse on the PA", fx: { friends: 6, morale: 4, file: -5 },
          out: "You sing at the top of descent. The passengers clap, and so does Ops, which is not a compliment." }
      ] },

    { id: "chk_recall_reports", beat: "check", step: 3, title: "COMMAND UPGRADE: THE SAFETY FILE", cast: "examiner",
      text: "{examiner.name} has your safety reports in a folder. \"Tell me about the ones you wrote,\" says {examiner.name}, \"and the ones you did not.\"",
      options: [
        { label: "Walk through the reports you filed", when: { flags: ["reports_filed"], noFlags: ["hid_long_landing", "hid_microsleep"] }, why: "Needs a report you filed, and none you let go.",
          fx: { file: 3, rest: -2, check: 7 },
          out: "Each report is in order, on the file, with your name on it. {examiner.name} turns the folder over to look for a catch." },
        { label: "Say you report what you see", fx: { morale: -3, file: 2, check: 3 },
          out: "It is true on the days it is true. {examiner.name} writes the word \"generally\"." },
        { label: "Change the subject to the weather", fx: { morale: 3, file: -4, check: -2 },
          out: "{examiner.name} lets you talk about the weather for four minutes and then asks the question again." }
      ] },
    { id: "chk_recall_reference", beat: "check", step: 1, title: "COMMAND UPGRADE: THE REFERENCES", cast: "captain",
      text: "The board wants a captain's reference with the application. You have a blank form and a number for {captain.name}.",
      options: [
        { label: "Hand in a captain's letter", when: { flags: ["captain_letter"] }, why: "Needs a captain who has already written something about you.",
          fx: { friends: 2, rest: -2, check: 8 },
          out: "The letter is already in your file, signed by a captain you flew with. The board reads it standing up." },
        { label: "Ask {captain.name} for a letter", fx: { friends: -3, rest: -2, check: 4 },
          out: "{captain.name} agrees, and the letter arrives after the deadline, with an apology and a coffee ring." },
        { label: "Send the form blank, with a note", fx: { morale: -3, file: -2, check: 1 },
          out: "The note says \"available on request\". The board does not request." }
      ] },
    { id: "chk_recall_fuel", beat: "check", step: 2, title: "COMMAND UPGRADE: THE FUEL QUESTION", cast: "examiner",
      text: "The sim sector has a long diversion and a short reserve. \"We have the league table,\" says {examiner.name}, looking up. \"You are on it.\"",
      options: [
        { label: "Show your reasons, sector by sector", when: { flags: ["fuel_outlier"] }, why: "Needs a place on the extra-fuel league table.",
          fx: { file: 2, rest: -3, check: 6 },
          out: "You have a reason for every tonne, and the reasons are in the table. {examiner.name} writes \"documented\"." },
        { label: "Say you plan to the minimum", fx: { morale: -3, file: 2, check: 3 },
          out: "You say it with a straight face and the minimum fuel figure. {examiner.name} writes it down." },
        { label: "Say you carry what the weather needs", fx: { file: -3, morale: 2, check: 4 },
          out: "{examiner.name} asks what the weather needs. You tell them, and for once the forecast agrees." }
      ] },
    { id: "chk_recall_crew", beat: "check", step: 2, title: "COMMAND UPGRADE: CREW FEEDBACK", cast: "purser",
      text: "The board has feedback forms from cabin crew you have flown with. {purser.name}'s is on top, and one box on it is a lot longer than the others.",
      options: [
        { label: "Let {purser.name}'s form speak", when: { regard: { purser: [2, 99] } }, why: "Needs a purser who thinks well of you.",
          fx: { friends: 3, rest: -2, check: 6 },
          out: "{purser.name} has written \"would fly with again\" and, below it, one line the board does not ask about. The board reads both." },
        { label: "Explain the forms yourself", fx: { morale: -4, file: -1, check: 2 },
          out: "You explain every box, in order. The board stops you at the long one." },
        { label: "Ask to see them first", fx: { file: -3, friends: -2, check: 3 },
          out: "The board lets you read them, which takes eleven minutes and a stern look. The long box is about a coffee." }
      ] },

    // W2 chains: payoffs for the trigger cards of the same name in the beat decks. Each branch of a trigger sets a flag or regard that a payoff option reads.
    { id: "cb_headset_back", beat: "callback", title: "A PADDED ENVELOPE", cast: "captain",
      text: "{captain.name} has left a padded envelope in your pigeonhole. Inside are a headset, a receipt and a laminated card.",
      options: [
        { label: "Keep the headset, and the card", fx: { morale: 4, file: -2 },
          out: "The headset is better than any you have owned. The card says LENT, NOT GIVEN, which is how it came to you." },
        { label: "Ask what the card is for", when: { flags: ["lent_headset"] }, why: "Needs a headset you lent on the climb.", fx: { friends: 3, file: -3, regard: { captain: 2 } },
          out: "\"Interest,\" says {captain.name}. \"One coffee, payable at the next stop.\" It is the longest sentence you have heard {captain.name} say." },
        { label: "Return it, unopened", fx: { morale: -3, file: 2, regard: { captain: -1 } },
          out: "{captain.name} takes it back and puts it in the cabinet with the seal. It has been a long week for both of you." }
      ] },

    { id: "cb_fo_report", beat: "callback", title: "A CRM FEEDBACK FORM", cast: "fo",
      text: "{fo.name} has submitted a CRM feedback form on you. It is eleven lines long, and nine are compliments, which is worrying.",
      options: [
        { label: "Sign it with thanks", when: { flags: ["fo_trusted"] }, why: "Needs a landing you handed over.", fx: { friends: 3, file: -2, regard: { fo: 2 } },
          out: "You sign it. The two lines that are not compliments say you were right to let {fo.name} fly it, and that you forgot to say so at the time." },
        { label: "Ask for the nine to be cut to three", fx: { file: 2, morale: -3 },
          out: "{fo.name} shortens it to three. The new version is more believable and it is harder to read." },
        { label: "Frame it", fx: { morale: 5, file: -3 },
          out: "It goes on the crew-room wall beside the fuel graph. {fo.name} blushes in a way that can be seen from the apron." }
      ] },

    { id: "cb_bag_owner", beat: "callback", title: "YOUR BAG, MY BAG", cast: "chief",
      text: "{chief.name} stops you in a corridor. \"A black case went missing from the crew pickup,\" says {chief.name}. \"A great deal of it was sentimental.\"",
      options: [
        { label: "Say it went to the front desk", fx: { file: 3, morale: -3 },
          out: "{chief.name} nods. The desk said the same, with a missing log. Nobody ends up believing anyone." },
        { label: "Admit you looked inside", when: { flags: ["opened_bag"] }, why: "Needs a bag you opened.", fx: { file: -3, morale: 4, regard: { chief: 1 } },
          out: "\"The graph,\" says {chief.name}. \"Did you read the axis?\" You say you did. It is the first time anyone has." },
        { label: "Ask what was in it", fx: { rest: -2, morale: 2, regard: { chief: -1 } },
          out: "{chief.name} says \"fuel\" and walks off. The corridor feels tidier." }
      ] },

    { id: "cb_chicken_inquiry", beat: "callback", title: "AN INCIDENT REPORT, POULTRY", cast: "chief", prop: "chicken",
      text: "Ops has found a rubber chicken on fourteen crew lists. {chief.name} asks for a statement, in writing, from the person it was last seen with.",
      options: [
        { label: "Give the flight log of fourteen sectors", when: { flags: ["chicken_contested"] }, why: "Needs a custody case you fought.", fx: { file: 3, rest: -3, plant: { card: "cb_chicken_ruling", in: [1, 3] } },
          out: "You attach the log and the vest photo. {chief.name} reads every page, and the word \"crew\" is not used." },
        { label: "Say it was always {purser.name}'s", when: { flags: ["chicken_ceded"] }, why: "Needs a chicken you handed over.", fx: { file: 2, morale: -2, regard: { purser: -1 }, plant: { card: "cb_chicken_ruling", in: [1, 3] } },
          out: "It is what you said at the time. {purser.name} will hear it in the galley before you are back." },
        { label: "Say you have never met the chicken", fx: { morale: 3, file: -4, plant: { card: "cb_chicken_ruling", in: [1, 3] } },
          out: "{chief.name} writes it down. The chicken has a photo of you on its page." }
      ] },

    { id: "cb_chicken_ruling", beat: "callback", title: "THE RULING, IN THE GALLEY", cast: "purser", prop: "chicken",
      text: "{purser.name} reads the ruling aloud at the forward galley. The chicken is awarded to the cabin, to be held on alternate sectors, with a new crew bag.",
      options: [
        { label: "Accept the alternate sectors", fx: { morale: 5, friends: 3, file: -3 },
          out: "The chicken has its own bag now, with a name tag in capitals. It is a good bag." },
        { label: "Ask for the first sector", when: { regard: { purser: [1, 99] } }, why: "Needs a purser who thinks well of you.", fx: { morale: 4, friends: 3, rest: -2, regard: { purser: 1 } },
          out: "{purser.name} reads out the schedule and gives you the first sector, for old times." },
        { label: "Appeal to the Chief Pilot", fx: { file: -4, rest: -2, morale: 2 },
          out: "{purser.name} calls this unwise. The chicken is not consulted." }
      ] },

    { id: "cb_biscuit_ledger", beat: "callback", title: "THE LEDGER", cast: "crewing", prop: "biscuit",
      text: "{crewing.name} has pinned a ledger of everyone who has had a biscuit. Your name is on it. There is a second column, headed OWED.",
      options: [
        { label: "Cash in the biscuit for a better line", when: { flags: ["in_the_tin"] }, why: "Needs a biscuit you were given.", fx: { rest: 4, file: -4, regard: { crewing: -1 } },
          out: "{crewing.name} opens the drawer a second time and gives you the Tuesday you wanted, along with a look." },
        { label: "Ask what you owe", fx: { morale: -3, rest: 3, file: -1 },
          out: "{crewing.name} writes a figure with no units. It is not a number you can pay, so it goes on your record as goodwill." },
        { label: "Cross your name out", fx: { file: -3, morale: 3, regard: { crewing: -1 } },
          out: "The ink goes through the page. {crewing.name} adds you to the ledger again, in pen." }
      ] },

    { id: "cb_shades_reveal", beat: "callback", title: "THE SUNGLASSES, EXPLAINED", cast: "fo",
      text: "{fo.name} takes the sunglasses off in the crew room. There is a good reason and a poor one, and {fo.name} would like to tell you only one of them.",
      options: [
        { label: "Say you already knew", when: { flags: ["covered_for_fo"] }, why: "Needs the morning you kept quiet.", fx: { friends: 5, file: -3, regard: { fo: 2 } },
          out: "\"I did notice,\" says {fo.name}, \"you did not say.\" The reason is on the table in a minute. It is the good one." },
        { label: "Ask for the good reason", fx: { morale: 4, file: -2 },
          out: "{fo.name} gives you a medical reason, a family reason and a hat. It is a good reason, and it is a lot of reasons." },
        { label: "Ask for the poor reason", fx: { morale: 5, rest: -3, regard: { fo: 1 } },
          out: "\"I did not sleep,\" says {fo.name}, \"and I liked how it looked.\" You stay for the next briefing." }
      ] },

    { id: "cb_graph_plaque", beat: "callback", title: "THE SECTOR, WITH A PLAQUE", cast: "chief", prop: "fuelgraph",
      text: "The graph is on the wall of the fleet office, and new first officers are taken to look at it. A small plaque has been added. It says \"THE SECTOR\".",
      options: [
        { label: "Stand beside it for the photo", when: { flags: ["on_the_wall"] }, why: "Needs a sector you agreed to frame.", fx: { morale: 5, file: 2, friends: -3, rest: -2 },
          out: "{chief.name} stands behind the camera, then in front of it. The first officers clap, then look at their watches." },
        { label: "Ask for it to come down", fx: { file: -3, morale: -2 },
          out: "{chief.name} says it is a graph, and graphs do not come down. The plaque is dusted and stays up." },
        { label: "Walk past it every day", fx: { morale: 2, rest: -2 },
          out: "You walk past it a hundred times. It is a very good graph." }
      ] },

    { id: "cb_checklist_wording", beat: "callback", title: "A SAFETY SUGGESTION", cast: "chief",
      text: "{chief.name} reads out a safety report from {fo.name}. It proposes changing the checklist's last word from COMPLETE to COMPLETED, \"for the avoidance of doubt\".",
      options: [
        { label: "Support the change", fx: { file: 3, friends: -2, morale: -2 },
          out: "The change goes to a committee for six months. At the end of it the word is COMPLETE, in a different font." },
        { label: "Say the doubt is the point", fx: { morale: 3, file: -3, regard: { fo: -1 } },
          out: "{chief.name} says that is also a view, and files it with the other one. {fo.name} says nothing and writes more." }
      ] },

    { id: "cb_hollis_paper", beat: "callback", title: "PARTICIPANT SEVEN", cast: "examiner",
      text: "{examiner.name}'s paper is out. It finds that \"line pilots frequently say fine\". Participant Seven is quoted, and has a footnote.",
      options: [
        { label: "Cite it at your next board", when: { flags: ["study_subject"] }, why: "Needs a study you volunteered for.", fx: { career: 3, morale: -3, file: -2 },
          out: "The board reads the footnote. It says \"fine\" nine times. They lean forward on the ninth." },
        { label: "Read the paper in full", fx: { rest: -5, morale: 3 },
          out: "The paper has 41 pages and a figure of you. You are the dot on the right." },
        { label: "Ask {examiner.name} to remove the footnote", fx: { file: -3, friends: -2, regard: { examiner: -1 } },
          out: "\"Interesting,\" says {examiner.name}, in the fourth tone. The footnote stays." }
      ] },

    { id: "cb_goat_postcard", beat: "callback", title: "A POSTCARD FROM LISBON", cast: "friend", prop: "goat", burner: "friends",
      text: "A postcard from the Lisbon base shows a goat. On the back, in {friend.name}'s hand: \"Same goat. Come Thursday.\"",
      options: [
        { label: "Take the Lisbon layover", fx: { friends: 6, rest: -6, file: -2, plant: { card: "cb_goat_returns", in: [2, 4] } },
          out: "You swap a trip for the Lisbon turn and arrive on Wednesday, which is the wrong day. {friend.name} says that is how the goat would have done it." },
        { label: "Arrive with the story ready", when: { flags: ["goat_heard"] }, why: "Needs the story, all of it.", fx: { friends: 8, rest: -4, file: -3, plant: { card: "cb_goat_returns", in: [1, 3] } },
          out: "You know the sequel. {friend.name} has to catch up, which has not happened before." },
        { label: "Send your regards", fx: { friends: -4, morale: 2, file: -1 },
          out: "The goat is not told. {friend.name} says that is fine, and says it twice." }
      ] },

    { id: "cb_goat_returns", beat: "callback", title: "THE GOAT, IN PERSON", cast: "friend", prop: "goat", burner: "friends",
      text: "The goat is real. It is on a grass strip behind the Lisbon hangar, which has not been disclosed to the airport. {friend.name} introduces it as a former colleague.",
      options: [
        { label: "Shake its hoof", fx: { friends: 6, morale: 5, file: -6 },
          out: "It accepts, and then it eats your lanyard. Security asks for a statement from you and none from the goat." },
        { label: "Tell it how the story ends", when: { flags: ["goat_heard"] }, why: "Needs the whole story.", fx: { friends: 8, morale: 4, rest: -3 },
          out: "The goat listens to the end. {friend.name} says nobody has ever done that, including {friend.name}." },
        { label: "Photograph it for Ops", fx: { file: 3, friends: -6, morale: -2 },
          out: "Ops replies with a single question mark. {friend.name} never learns who told them." }
      ] },

    { id: "cb_parent_aboard", beat: "callback", title: "3A, ASKING", cast: "parent", burner: "home",
      text: "{parent.name} is in seat 3A, with a thermos and a hat. In the boarding queue {parent.name} asks the purser when you will be promoted.",
      options: [
        { label: "Walk the cabin and say hello", fx: { home: 4, file: -3, morale: 3 },
          out: "{parent.name} introduces you to row 3 as \"the one who flies\". Row 3 had assumed it was someone else." },
        { label: "Have {parent.name} moved up quietly", when: { flags: ["parent_refused"] }, why: "Needs a ticket you refused.", fx: { home: 8, file: -5, rest: -2 },
          out: "The purser moves {parent.name} to row 1 and brings the crew biscuits. It is the first time you have given {parent.name} anything above row 12." },
        { label: "Stay on the flight deck", fx: { home: -4, rest: 2, file: 1 },
          out: "You stay in the left seat until the doors open. {parent.name} says that was a good use of the time, and means the opposite." }
      ] },

    { id: "cb_pen_crossed", beat: "callback", title: "CROSSED OUT, IN PEN", cast: "partner", prop: "roster", burner: "home",
      text: "Crewing has changed your roster. Eleven days of {partner.name}'s plans are now a line through a Tuesday, on the fridge, in your own pen.",
      options: [
        { label: "Fly it, and apologise", fx: { home: -10, file: 2, morale: -3 },
          out: "You say sorry in a way that has been practised. {partner.name} puts the pen back in the drawer." },
        { label: "Call Crewing, and cite the fridge", when: { flags: ["roster_in_pen"] }, why: "Needs a roster you wrote in pen.", fx: { home: 6, file: -4, regard: { crewing: -1 } },
          out: "{crewing.name} says the fridge is not a document. By Thursday it is, and the Tuesday is back." },
        { label: "Rewrite it in pencil", fx: { home: -3, rest: 2 },
          out: "The fridge has two layers of pen and a ghost of pencil. It looks like a very busy ancient map." }
      ] },

    { id: "cb_fr_mediation", beat: "callback", title: "THE HEARING, THURSDAY 10:00", cast: "purser", when: { base: ["frousse"] },
      text: "Management and HR sit on one side of the table, and a psychologist on the other, at the edge. Each side has met them separately first. {purser.name} has a typed statement. You have two paragraphs and a coffee.",
      options: [
        { label: "Read the two paragraphs", fx: { file: 2, morale: -3, rest: -2, friends: 2 },
          out: "The two paragraphs say what happened. They do not say who is right, which is thought to be the point." },
        { label: "Say you saw only the crew list", fx: { morale: 2, file: -2, friends: -2 },
          out: "The crew list is entered as evidence. It is the neatest document in the room." },
        { label: "Leave the coffee, and go", fx: { rest: 2, friends: -3, morale: -2, file: -1 },
          out: "You go. The follow-up is confidential, and so, you notice, are you." }
      ] },

  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckSpecial = DECK;
})();
