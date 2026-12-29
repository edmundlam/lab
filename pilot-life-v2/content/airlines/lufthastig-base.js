/* Pilot Life v2, Lufthastig base file. DRAFT copy for the author to rewrite. Contract: content/index.js. */
(function () {
  const BASE = {
    base: { id: "lufthastig", name: "Lufthastig", sister: "Euroflings", region: "EU",
      enRouteCity: "Stuttgart", medicalDiversion: "Hannover", wineAlternate: "Baden-Baden", stormCity: "Hamburg", marinaCity: "Kiel", sunnyTurn: "Palma", drabNightstop: "Paderborn", mealLegOrigin: "Münster",
      capital: "Berlin", demonym: "German", memoGreeting: "Liebe Kolleginnen und Kollegen",
      names: { cpt_lindqvist: "Kpt. Lindner", cpt_okafor: "Kpt. Obermaier", cpt_brandt: "Kpt. Brandt", fo_kev: "Kai", pur_bernadette: "Annegret", crw_gerald: "Gerhard in Crewing", exm_hollis: "Dr. Hollmann", frd_delphine: "Dörte", prt_camille: "Sabine" },
      blurb: "The German flag carrier. The name means hasty, and the roster is published with great thoroughness and no apparent hurry." },
    cast: [
      { id: "cpt_vogel", role: "captain", name: "Kpt. Vogel", levels: ["sister", "short", "long"], regard: 0,
        blurb: "Twenty-six years, and every Umlauf has been the same Umlauf. Briefs the weather by the minute and the coffee by the gram." },
      { id: "cpt_hartmann", role: "captain", name: "Kpt. Hartmann", levels: ["sister", "short"], regard: 0,
        blurb: "Reads the Dienstplan aloud at report, including the footnotes. Has never been late and considers it a hobby." },
      { id: "chf_weidner", role: "chief", name: "Flottenchef Weidner", regard: 0,
        blurb: "Chief Pilot. Answers every report within the legal period, in full paragraphs, with a reference number. Has a laminated flow chart of the flow chart." },
      { id: "par_mutti", role: "parent", name: "Mutti", regard: 0,
        blurb: "Asks when you will be a Kapitän. Asks it on Sunday, again at Kaffee und Kuchen, and a third time with the cake." }
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = BASE;
  else (globalThis.PL2 = globalThis.PL2 || {}).lufthastigBase = BASE;
})();
