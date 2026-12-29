/* Pilot Life v2, British Errways base file. DRAFT copy for the author to rewrite. Contract: content/index.js. */
// Region is EU on purpose: the UK keeps ORO.FTL, so the EU-region cards apply.
(function () {
  const BASE = {
    base: { id: "errways", name: "British Errways", sister: "BE Eurotryer", region: "EU",
      enRouteCity: "Manchester", medicalDiversion: "Glasgow", wineAlternate: "Bristol", stormCity: "Aberdeen", marinaCity: "Southampton", sunnyTurn: "Jersey", drabNightstop: "Leeds Bradford", mealLegOrigin: "Inverness",
      capital: "London", demonym: "British", memoGreeting: "Dear colleagues",
      names: { cpt_lindqvist: "Capt. Lindsay", cpt_okafor: "Capt. Ogilvie", cpt_brandt: "Capt. Brennan", fo_tobias: "Toby", pur_bernadette: "Maureen", frd_delphine: "Debbie", prt_camille: "Camilla" },
      blurb: "The British flag carrier. The name is a promise about the schedule, and the roster does not argue." },
    cast: [
      { id: "cpt_hartley", role: "captain", name: "Capt. Hartley", levels: ["short", "long"], regard: 0,
        blurb: "Twenty-six years, mostly long haul, which leaves time to explain the garden properly. Has a view on the hosepipe ban and the crosswind limit, in that order." },
      { id: "cpt_pemberton", role: "captain", name: "Capt. Pemberton", levels: ["sister", "short"], regard: 0,
        blurb: "Briefs the weather in full sentences and apologises to the passengers for it. Has apologised for a tailwind." },
      { id: "chf_ashworth", role: "chief", name: "Capt. Ashworth", regard: 0,
        blurb: "Chief Pilot. Reads the fatigue reports personally and answers them with a survey about reporting fatigue. Has a framed copy of a consultation response." },
      { id: "par_mum", role: "parent", name: "Mum", regard: 0,
        blurb: "Asks when you will be a captain. Asks it every Sunday over the roast, then again over the trifle, then in the car park." }
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = BASE;
  else (globalThis.PL2 = globalThis.PL2 || {}).errwaysBase = BASE;
})();
