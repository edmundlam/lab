/* Pilot Life v2 special cards: the upgrade check, the out cards and the skeletons. Data only.
   Check cards carry `step` (1 briefing, 2 failure scenario, 3 debrief); their options add `check` points to the score.
   Out cards carry `burner`, the burner that just went out. Skeleton cards come only through `planted`. */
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
        { label: "Offer {examiner.name} a biscuit", when: { absurdity: 2 }, why: "Not on By the Book.", fx: { friends: 4, file: -5, check: 3, regard: { examiner: 1 } },
          out: "{examiner.name} takes one and records it under \"malfunctions handled\"." }
      ] },

    // Out cards: planted due now when HOME or FRIENDS first reaches 0.
    { id: "out_home", beat: "out", burner: "home", title: "HOME IS OUT",
      text: "You come back from a four-day and the house has rearranged itself around your absence. Nobody is angry. That is the problem.",
      options: [
        { label: "Throw yourself into the roster", fx: { career: 14, rest: -8, morale: -4 },
          out: "You bid every trip nobody wants and get all of them. Crewing sends a card that says \"thank you\" and means \"more\"." },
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

    // Skeletons: reports let go, coming back as FILE cards.
    { id: "skel_long_landing", beat: "skeleton", title: "FLIGHT DATA MONITORING", cast: "chief",
      text: "Safety would like a word about a landing you did not mention. {chief.name} has the trace printed in colour.",
      options: [
        { label: "Own it fully", fx: { file: -5, morale: -4, rest: -2 },
          out: "A retraining day in the sim, landing on wet runways until the instructor runs out of rain." },
        { label: "Blame the runway lighting", fx: { morale: 5, career: 8, file: -2, regard: { chief: -1 }, plant: { card: "skel_caught", in: [2, 7] } },
          out: "Safety accepts the lighting theory for now and closes the file. Files can be reopened." }
      ] },
    { id: "skel_checklist", beat: "skeleton", title: "AN EVENT FROM LAST SUMMER", cast: "chief",
      text: "A line check on another crew found the same skipped item, and the crew said they learned it from a captain you flew with. {chief.name} would like your account.",
      options: [
        { label: "Tell the whole story", fx: { file: -4, friends: -4, morale: -3 },
          out: "You tell it plainly. The captain is retrained, and the crew room hears who told." },
        { label: "Say you do not remember", fx: { morale: 5, career: 8, file: -2, plant: { card: "skel_caught", in: [2, 7] } },
          out: "{chief.name} writes \"does not recall\" and lets you go. The voice recorder recalls everything." }
      ] },
    { id: "skel_microsleep", beat: "skeleton", title: "THE FOUR MINUTES", cast: "chief",
      text: "The other pilot from that night filed a fatigue report after all. It mentions four minutes, and you.",
      options: [
        { label: "Confess", fx: { file: -4, rest: 4, morale: -4 },
          out: "You tell them everything. It takes an hour, and you are lighter at the end of it. You are also rostered fewer nights." },
        { label: "Stonewall", fx: { morale: 5, rest: 3, file: -2, plant: { card: "skel_caught", in: [2, 7] } },
          out: "They let it drop. They do not let it go." }
      ] },
    { id: "skel_laser", beat: "skeleton", title: "THE NEXT CREW", cast: "chief",
      text: "The next crew into that runway got the laser too, and reported it. Safety noticed your flight landed ten minutes earlier and reported nothing.",
      options: [
        { label: "File it late, and apologise", fx: { file: -4, rest: -4 },
          out: "Your late report is accepted with a note about timeliness. The man with the cat is found anyway." },
        { label: "Say you saw nothing", fx: { morale: 5, career: 6, file: -2, plant: { card: "skel_caught", in: [2, 7] } },
          out: "Safety takes your word for it. The flight data shows a sudden head turn on short final, and nobody has looked yet." }
      ] },
    { id: "skel_nil_further", beat: "skeleton", title: "PLEASE ELABORATE",
      text: "Safety would like you to elaborate on \"NIL FURTHER.\"",
      options: [
        { label: "Elaborate", fx: { rest: -6, file: 3 },
          out: "You elaborate over four paragraphs. Safety replies: \"Thank you. NIL FURTHER.\"" },
        { label: "Reply \"See above\"", fx: { file: -10, morale: 4 },
          out: "Safety sees above. Safety would now like to see you." }
      ] },
    { id: "skel_vip_letter", beat: "skeleton", title: "FOUR PAGES, BOLD", cast: "chief",
      text: "The man from the jet bridge has written. His four-page letter names you twice, in bold. {chief.name} has forwarded it with one question mark.",
      options: [
        { label: "Rebut it in one page", fx: { rest: -5, file: 4 },
          out: "Your reply is one page. The fleet office pins it up in the crew room." },
        { label: "Apologise", fx: { morale: -8, file: 2 },
          out: "You apologise for an on-time departure. Customer relations files it behind his letter, which is longer." },
        { label: "Frame it", fx: { morale: 8, file: -6 },
          out: "It hangs in the crew room above the kettle. Management would prefer it did not." }
      ] },
    { id: "skel_berth", beat: "skeleton", title: "A LOW RUMBLE, RECURRING", abs: 3,
      text: "2A has written to customer relations about \"a low rumble from the ceiling, recurring\". Customer relations has forwarded it to the crew rest.",
      options: [
        { label: "Report it honestly", fx: { file: 3, morale: -8 },
          out: "You file it as CREW REST: ACOUSTIC. Safety reprints it under Human Factors." },
        { label: "Blame turbulence", fx: { morale: 3, file: -4 },
          out: "Customer relations sends 2A a voucher for the turbulence. The turbulence was you." }
      ] },
    { id: "skel_bar_photo", beat: "skeleton", title: "A PHOTO FROM THE HOTEL BAR", cast: "partner", burner: "home",
      text: "Your phone buzzes at breakfast. Someone from the other crew has sent {partner.name} a photo of the hotel bar, in good faith.",
      options: [
        { label: "Tell the whole truth", fx: { home: -12, morale: -5 },
          out: "You tell it plainly. The silence afterwards is longer than the flight, and you are offered the spare room." },
        { label: "Deny everything", fx: { home: -3, morale: -2, flag: ["affair"], plant: { card: "skel_photo_original", in: [2, 6] } },
          out: "It is a bad angle and you have a calm face. {partner.name} wants to believe you, and for now does." },
        { label: "Swap a trip, fly home early and talk", fx: { home: -8, file: -4, rest: -3 },
          out: "You arrive unannounced. It is the first honest conversation in a while, and the longest." }
      ] },
    { id: "skel_photo_original", beat: "skeleton", title: "THE ORIGINAL", cast: "partner", burner: "home",
      text: "{partner.name} has found the original photo from the hotel bar. The original has a timestamp.",
      options: [
        { label: "Tell the truth, at last", fx: { home: -14, morale: -5 },
          out: "You tell it plainly, months late. The spare room is made up before you finish." },
        { label: "Move into the crash pad", fx: { home: -20, rest: 4, morale: -6 },
          out: "You take a bag and the crash pad's last bunk. The fridge contains a lime." }
      ] },
    // A lie told to Safety, caught later. Planted by the lie options above with a long window, so a lie may outlast the career.
    { id: "skel_caught", beat: "skeleton", title: "THE SECOND LOOK", cast: "chief",
      text: "Safety has reopened an old file of yours. The story you gave them has not survived contact with the flight data. {chief.name} has the printout and a fresh pen.",
      options: [
        { label: "Come clean now", fx: { file: -10, morale: -4 },
          out: "You tell the true version. {chief.name} writes it down without comment, which is worse than comment." },
        { label: "Double down", fx: { file: -16, morale: 3, flag: ["skeleton_hit"] },
          out: "You tell the same story, slower. The flight data tells a different one, and the data does not get tired." }
      ] }
  ];

  if (typeof module === "object" && module.exports) module.exports = DECK;
  else (globalThis.PL2 = globalThis.PL2 || {}).deckSpecial = DECK;
})();
