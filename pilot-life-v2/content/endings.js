/* Pilot Life v2 endings. Data only. For each cause, the highest-priority ending whose `when` holds wins.
   Each cause has one ending with no `when` as its fallback. "Strongest meter wins" is spelled when:{strongest:'home'}. */
(function () {
  const ENDINGS = [
    // REST at 0.
    { id: "grounded_school_run", cause: "grounded", priority: 10, when: { homeSetup: ["kids"] }, name: "Grounded, Supervised",
      verdict: "Your medical is suspended. The children have put you on the school run, which has stricter duty limits." },
    { id: "grounded_wrong_thursday", cause: "grounded", priority: 0, name: "Wrong Thursday",
      verdict: "You reported for duty on the wrong Thursday, at the wrong airport. Your medical is suspended. Your houseplants report record attention." },

    // FILE at 0.
    { id: "released_cabinet", cause: "released", priority: 20, when: { flags: ["skeleton_hit"] }, name: "The Filing Cabinet",
      verdict: "Safety opened the drawer. Everything you let go was in it, in date order." },
    { id: "released_bonded", cause: "released", priority: 10, when: { background: ["cadet"] }, name: "Bonded, Released",
      verdict: "Air Frousse paid for your training and would like it back, in instalments, with a covering letter." },
    { id: "released", cause: "released", priority: 0, name: "Released",
      verdict: "Your badge no longer opens the crew room. It never opened the good biscuits." },

    // MORALE at 0.
    { id: "burnout_ghost", cause: "burnout", priority: 20, when: { out: ["home", "friends"] }, name: "Ghost",
      verdict: "Reception knows your name. Nobody else does. You resign by email, and the hotel sends a card." },
    { id: "burnout", cause: "burnout", priority: 0, name: "Resigned by PA",
      verdict: "You resigned by PA. The passengers clapped. You run a crêperie now, and you still brief the barista on the lunch rush." },

    // Retirement.
    { id: "retired_unaccompanied", cause: "retired", priority: 95, when: { out: ["home", "friends"] }, name: "Retired, Unaccompanied",
      verdict: "You retire with a clean file and a carriage clock. The clock is the only one who comes to the party." },
    { id: "retired_legend", cause: "retired", priority: 90, when: { level: ["captain"], home: [55, 100], friends: [40, 100] }, name: "Four Stripes, One Marriage",
      verdict: "Four stripes, one family and both knees. The junior first officers fight to fly with you." },
    { id: "retired_gulf", cause: "retired", priority: 85, when: { flags: ["gulf_dream"], strongest: "morale" }, name: "Tax-Free, With Villa",
      verdict: "You retire on Friday and start in the Gulf on Monday. The villa has a pool and sand in the FMS. You send Crewing a postcard; they roster it." },
    { id: "retired_lh_marriage", cause: "retired", priority: 80, when: { level: ["long"], out: ["home"] }, name: "The Long-Haul Marriage",
      verdict: "Sixty-one sunrises over the Atlantic this year, and none over breakfast." },
    { id: "retired_cape_town", cause: "retired", priority: 70, when: { level: ["long"], strongest: "morale" }, name: "Senior FO, Every Cape Town",
      verdict: "You never got the fourth stripe. You did get every Cape Town in February for nineteen years." },
    { id: "retired_required_reading", cause: "retired", priority: 60, when: { strongest: "file" }, name: "Required Reading",
      verdict: "Your report on the haunted lavatory is now taught at three airlines. The fleet office has your photo, and uses it." },
    { id: "retired_lifer", cause: "retired", priority: 55, when: { level: ["sister"] }, name: "Transavachi Lifer",
      verdict: "Loyal to Transavachi. They named a crew-room mug after you. It's chipped." },
    { id: "retired_dusseldorf", cause: "retired", priority: 50, when: { level: ["captain"] }, name: "Command, Düsseldorf",
      verdict: "Command at last. Your kingdom is 180 seats and a 25-minute turnaround, and you love it." },
    { id: "retired_home", cause: "retired", priority: 40, when: { strongest: "home" }, name: "Home for Dinner",
      verdict: "You never made captain of anything but the barbecue. Dinner was reheated, and you were there to eat it." },
    { id: "retired_crew_room", cause: "retired", priority: 40, when: { strongest: "friends" }, name: "Mayor of the Crew Room",
      verdict: "Every crew room in Europe has your mug. Half of them were stolen, by you, as a tradition." },
    { id: "retired_rested", cause: "retired", priority: 40, when: { strongest: "rest" }, name: "Well Rested",
      verdict: "You slept through most of a career, none of it on duty. The pension office is mildly suspicious." },
    { id: "retired_still_flying", cause: "retired", priority: 0, name: "Still Flying",
      verdict: "The mainframe has filed you under \"Pilot\"." }
  ];

  if (typeof module === "object" && module.exports) module.exports = ENDINGS;
  else (globalThis.PL2 = globalThis.PL2 || {}).endings = ENDINGS;
})();
