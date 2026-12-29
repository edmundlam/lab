/* Pilot Life v2 cast: one entry per person. Cards name a role, never a person; newGame binds one member per role
   from those whose `levels` include the pilot's level. Adding a person is one entry. `bases` limits a person to those airlines; without it they appear at every airline. Every airline and person is fictional. */
(function () {
  const ALL = ["sister", "short", "long", "captain", "lhcaptain"];
  const CAST = [
    { id: "cpt_moreau", role: "captain", name: "Capt. Moreau", levels: ["short", "long"], regard: 0, bases: ["frousse"],
      blurb: "Twenty-four years, mostly long haul, which leaves time for the boat to be explained properly." },
    { id: "cpt_lindqvist", role: "captain", name: "Capt. Lindqvist", levels: ["sister", "short", "long"], regard: 0,
      blurb: "Four words between Frankfurt and anywhere. Two of them are usually \"gear up\"." },
    { id: "cpt_okafor", role: "captain", name: "Capt. Okafor", levels: ALL, regard: 0,
      blurb: "Thirty-one years. Once landed so gently in a gale that row 20 asked when they would be taking off." },
    { id: "cpt_brandt", role: "captain", name: "Capt. Brandt", levels: ["sister", "short"], regard: 0,
      blurb: "Corrects read-backs, including read-backs of read-backs. Submitted 14 amendments to the ops manual; eleven were commas." },

    { id: "fo_kev", role: "fo", name: "Kev", levels: ALL, regard: 0,
      blurb: "Nobody has seen Kev's full name. Sunglasses at the 07:00 report, in any weather." },
    { id: "fo_tobias", role: "fo", name: "Tobias", levels: ["short", "long", "captain", "lhcaptain"], regard: 0,
      blurb: "Eighteen months in. Asks whether the checklist is complete after the checklist says COMPLETE." },

    { id: "pur_bernadette", role: "purser", name: "Bernadette", levels: ALL, regard: 0,
      blurb: "Twenty-two years in the forward galley, which she considers hers. Custodian of a disputed rubber chicken." },
    { id: "crw_gerald", role: "crewing", name: "Gerald in Crewing", levels: ALL, regard: 0,
      blurb: "Remembers when the roster was a whiteboard and preferred it. Guards the good biscuits." },
    { id: "chf_duval", role: "chief", name: "Cdt. Duval", levels: ALL, regard: 0, bases: ["frousse"],
      blurb: "Chief Pilot. Reads every report personally and replies to none of them. Has a framed photo of a fuel graph." },
    { id: "exm_hollis", role: "examiner", name: "Dr Hollis", levels: ALL, regard: 0,
      blurb: "Examiner. The doctorate is in human factors, and you are a human factor. Says \"interesting\" in five tones." },

    { id: "frd_delphine", role: "friend", name: "Delphine", levels: ALL, regard: 0,
      blurb: "Cabin crew, your oldest friend at the airline. Knows everyone in every crew room, keeps a spare room in Lisbon and a story about a goat." },
    { id: "prt_camille", role: "partner", name: "Camille", levels: ALL, regard: 0,
      blurb: "Your partner. Keeps your roster on the fridge in pencil, because pen was optimistic." },
    { id: "par_maman", role: "parent", name: "Maman", levels: ALL, regard: 0, bases: ["frousse"],
      blurb: "Asks when you will be a captain. Asks it every Sunday, then again before dessert." }
  ];

  if (typeof module === "object" && module.exports) module.exports = CAST;
  else (globalThis.PL2 = globalThis.PL2 || {}).cast = CAST;
})();
