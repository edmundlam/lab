/* Pilot Life v2 endings. Data only. For each cause, the highest-priority ending whose `when` holds wins.
   Each cause has one ending with no `when` as its fallback. "Strongest meter wins" is spelled when:{strongest:'home'}.
   Retirement order: burners burned, then the rung reached (a captain rung above everything else), then the strongest meter. A file strong enough to be taught outranks the plain captain endings, which most runs now reach.
   An ending never claims what the final state denies: marriage endings need HOME in play, family ones a partner. */
(function () {
  const ENDINGS = [
    // REST at 0.
    { id: "grounded_school_run", cause: "grounded", priority: 10, when: { homeSetup: ["kids"], notOut: ["home"] }, name: "Grounded, Supervised",
      verdict: "Your medical is suspended. The children have put you on the school run, which has stricter duty limits." },
    { id: "grounded_wrong_thursday", cause: "grounded", priority: 0, name: "Wrong Thursday",
      verdict: "You reported for duty on the wrong Thursday, at the wrong airport. Your medical is suspended. Your houseplants report record attention." },

    // FILE at 0.
    { id: "released_cabinet", cause: "released", priority: 20, when: { flags: ["skeleton_hit"] }, name: "The Filing Cabinet",
      verdict: "Safety opened the drawer. Everything you let go was in it, in date order." },
    { id: "released_bonded", cause: "released", priority: 10, when: { background: ["cadet"] }, name: "Bonded, Released",
      verdict: "{airline} paid for your training. The release letter reminds you, in the first paragraph." },
    { id: "released", cause: "released", priority: 0, name: "Released",
      verdict: "Your badge no longer opens the crew room. It never opened the good biscuits." },

    // MORALE at 0.
    { id: "burnout_ghost", cause: "burnout", priority: 20, when: { out: ["home", "friends"] }, name: "Ghost",
      verdict: "Reception knows your name. Nobody else does. You resign by email, and the hotel sends a card." },
    { id: "burnout", cause: "burnout", priority: 0, name: "Resigned by PA",
      verdict: "You resigned by PA. The passengers clapped. You run a crêperie now, and you still brief the barista on the lunch rush." },

    // Retirement. The first three are soft endings: an option with `retire` ends the run on the spot and the flag it sets picks the ending.
    { id: "retired_ground_job", cause: "retired", priority: 99, when: { flags: ["ground_job"] }, name: "Ground Operations",
      verdict: "You retire into ground operations: nine to five, a tea rota, and dinner at home twelve times a month. The first week you look up at every engine." },
    { id: "retired_safety_desk", cause: "retired", priority: 98, when: { flags: ["safety_desk"] }, name: "The Safety Desk",
      verdict: "A desk in the safety department, third floor, window that does not open. The reports you read were once your own, and you are the only one who spots the commas." },
    { id: "retired_union", cause: "retired", priority: 97, when: { flags: ["union_full"] }, name: "Branch Secretary",
      verdict: "You retire into the union office with a kettle, a filing cabinet and a pilot hotline. Management sends a card at Christmas, addressed to the union." },
    { id: "retired_unaccompanied", cause: "retired", priority: 95, when: { out: ["home", "friends"] }, name: "Retired, Unaccompanied",
      verdict: "You retire with a clean uniform and a carriage clock. The clock is the only one who comes to the party." },
    { id: "retired_legend", cause: "retired", priority: 92, when: { level: ["captain", "lhcaptain"], homeSetup: ["partnered", "kids"], home: [40, 100], notOut: ["friends"] }, name: "Four Stripes, One Family",
      verdict: "Four stripes, one family and both knees. The junior first officers fight to fly with you, and you are home for dinner." },
    { id: "retired_gulf", cause: "retired", priority: 88, when: { flags: ["gulf_dream"], strongest: "morale" }, name: "Tax-Free, With Villa",
      verdict: "You retire on Friday and start in the Gulf on Monday. The villa has a pool and sand in the FMS. You send Crewing a postcard; they roster it." },
    { id: "retired_happy_captain", cause: "retired", priority: 86, when: { level: ["captain", "lhcaptain"], strongest: "morale" }, name: "The Happy Captain",
      verdict: "Command, a crew that likes you and a good mood nobody in the crew room can explain. You retire mid-season, on purpose, smiling." },
    { id: "retired_spare_room", cause: "retired", priority: 80, when: { out: ["home"] }, name: "The Spare Room",
      verdict: "You retire to a one-bedroom flat under the approach path. Every landing rattles the cups, and nobody else hears them." },
    { id: "retired_lh_marriage", cause: "retired", priority: 78, when: { level: ["long", "lhcaptain"], homeSetup: ["partnered", "kids"], home: [1, 40] }, name: "The Long-Haul Marriage",
      verdict: "Sixty-one sunrises over the Atlantic this year, and none over breakfast. The marriage held, at cruising altitude." },
    { id: "retired_lonely_command", cause: "retired", priority: 76, when: { level: ["captain", "lhcaptain"], out: ["friends"] }, name: "Lonely at the Top",
      verdict: "Four stripes and a crew room that goes quiet when you walk in. You retire on a Tuesday. The card is signed by Crewing." },
    { id: "retired_lh_command", cause: "retired", priority: 71, when: { level: ["lhcaptain"] }, name: "Command, Cape Town",
      verdict: "Left seat on the A350, Cape Town in February. You stopped noticing the jet lag around year twenty-five, and the first officers still do not know how." },
    { id: "retired_dusseldorf", cause: "retired", priority: 70, when: { level: ["captain"] }, name: "Command, Düsseldorf",
      verdict: "Command at last. Your kingdom is 180 seats and a 25-minute turnaround, and you love it." },
    { id: "retired_cape_town", cause: "retired", priority: 68, when: { level: ["long"], strongest: "morale" }, name: "Senior FO, Every Cape Town",
      verdict: "You never got the fourth stripe. You did get every Cape Town in February you ever bid for." },
    { id: "retired_required_reading", cause: "retired", priority: 72, when: { strongest: "file", file: [65, 100], noFlags: ["skeleton_hit"] }, name: "Required Reading",
      verdict: "Your reports are taught at three airlines. Safety keeps a binder with your name on the spine, and lends it out." },
    { id: "retired_lifer", cause: "retired", priority: 55, when: { level: ["sister"] }, name: "{sister} Lifer",
      verdict: "Loyal to {sister}. They named a crew-room mug after you. It's chipped." },
    { id: "retired_content", cause: "retired", priority: 50, when: { strongest: "morale" }, name: "Still Likes the Job",
      verdict: "Last trip, and you still look out of the window on the climb. The crew room assumes you are on something. You are on a Tuesday off." },
    { id: "retired_home", cause: "retired", priority: 40, when: { strongest: "home" }, name: "Home for Dinner",
      verdict: "You never made captain of anything but the barbecue. Dinner was reheated, and you were there to eat it." },
    { id: "retired_crew_room", cause: "retired", priority: 40, when: { strongest: "friends" }, name: "Mayor of the Crew Room",
      verdict: "Every crew room in Europe has your mug. Half of them were stolen, by you, as a tradition." },
    { id: "retired_rested", cause: "retired", priority: 40, when: { strongest: "rest" }, name: "Well Rested",
      verdict: "You slept through most of a career, none of it on duty. The pension office is mildly suspicious." },
    { id: "retired_still_flying", cause: "retired", priority: 0, name: "Retired, On Schedule",
      verdict: "You retire on the date the roster said you would. Crewing rings the next morning anyway, out of habit, and you nearly answer." }
  ];

  if (typeof module === "object" && module.exports) module.exports = ENDINGS;
  else (globalThis.PL2 = globalThis.PL2 || {}).endings = ENDINGS;
})();
