/* Pilot Life v2, British Errways base and cast. DRAFT copy for the author.
   Export { base, cast }. Region is "EU": the UK keeps ORO.FTL and the EU-region cards apply. `hidden` keeps the airline off the picker until it is hooked in.
   lint.js fails an entry that is not errways's own. */
(function () {
  const ALL = ["sister", "short", "long", "captain", "lhcaptain"];
  const BASE = {
    base: { id: "errways", name: "British Errways", sister: "BE Eurotryer", region: "EU", hidden: true,
      enRouteCity: "Manchester", medicalDiversion: "Glasgow", wineAlternate: "Bristol", stormCity: "Aberdeen", marinaCity: "Southampton", sunnyTurn: "Jersey", drabNightstop: "Leeds Bradford", mealLegOrigin: "Inverness",
      capital: "London", demonym: "British", memoGreeting: "Dear colleagues",
      blurb: "The British flag carrier. The name is a promise about the schedule, and the roster does not argue." },
    cast: [
      { id: "cpt_hartley", role: "captain", name: "Capt. Hartley", levels: ["short", "long"], regard: 0, bases: ["errways"],
        blurb: "Twenty-six years, mostly long haul, which leaves time to explain the garden properly. Has a view on the hosepipe ban and the crosswind limit, in that order." },
      { id: "cpt_pemberton", role: "captain", name: "Capt. Pemberton", levels: ["sister", "short"], regard: 0, bases: ["errways"],
        blurb: "Briefs the weather in full sentences and apologises to the passengers for it. Has apologised for a tailwind." },
      { id: "chf_ashworth", role: "chief", name: "Capt. Ashworth", levels: ALL, regard: 0, bases: ["errways"],
        blurb: "Chief Pilot. Reads the fatigue reports personally and answers them with a survey about reporting fatigue. Has a framed copy of a consultation response." },
      { id: "par_mum", role: "parent", name: "Mum", levels: ALL, regard: 0, bases: ["errways"],
        blurb: "Asks when you will be a captain. Asks it every Sunday over the roast, then again over the trifle, then in the car park." }
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = BASE;
  else (globalThis.PL2 = globalThis.PL2 || {}).errwaysBase = BASE;
})();
