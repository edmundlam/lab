/* Pilot Life v2, Air Frousse base and cast. Data only. The worked example for new airlines: the file contract is the comment in content/index.js. */
(function () {
  const BASE = {
    base: { id: "frousse", name: "Air Frousse", sister: "Transavachi", region: "EU",
      // Text slots: rules.js BASE_SLOTS says what each one is for.
      enRouteCity: "Lyon", medicalDiversion: "Nantes", wineAlternate: "Bordeaux", stormCity: "Toulouse", marinaCity: "Marseille", sunnyTurn: "Nice", drabNightstop: "Clermont-Ferrand", mealLegOrigin: "Reims",
      capital: "Paris", demonym: "French", memoGreeting: "Chers collègues",
      blurb: "The French flag carrier. The name means fright, and the staff handbook does not argue." },
    cast: [
      { id: "cpt_moreau", role: "captain", name: "Capt. Moreau", levels: ["short", "long"], regard: 0,

        blurb: "Twenty-four years, mostly long haul, which leaves time for the boat to be explained properly." },

      { id: "chf_duval", role: "chief", name: "Cdt. Duval", regard: 0,

        blurb: "Chief Pilot. Reads every report personally and replies to none of them. Has a framed photo of a fuel graph." },

      { id: "par_maman", role: "parent", name: "Maman", regard: 0,

        blurb: "Asks when you will be a captain. Asks it every Sunday, then again before dessert." }

    ]
  };

  if (typeof module === "object" && module.exports) module.exports = BASE;
  else (globalThis.PL2 = globalThis.PL2 || {}).frousseBase = BASE;
})();
