/* Pilot Life v2, Lufthastig base and cast. Data only. DRAFT copy for the author to rewrite.
   Export { base, cast }: `base` is one entry for setup.bases (every text slot filled, see rules.js BASE_SLOTS). `hidden: true` keeps the airline out of the setup picker and ?base= links while the content ships; node tooling (cli, sim, dump-text, lint) still reaches it with --base. Remove the flag to offer it. */
(function () {
  const ALL = ["sister", "short", "long", "captain", "lhcaptain"];
  const BASE = {
    base: { id: "lufthastig", name: "Lufthastig", sister: "Euroflings", region: "EU", hidden: true,
      enRouteCity: "Stuttgart", medicalDiversion: "Hannover", wineAlternate: "Baden-Baden", stormCity: "Hamburg", marinaCity: "Kiel", sunnyTurn: "Palma", drabNightstop: "Paderborn", mealLegOrigin: "Münster",
      capital: "Berlin", demonym: "German", memoGreeting: "Liebe Kolleginnen und Kollegen",
      blurb: "The German flag carrier. The name means hasty, and the roster is published with great thoroughness and no apparent hurry." },
    cast: [
      { id: "cpt_vogel", role: "captain", name: "Kpt. Vogel", levels: ["short", "long"], regard: 0, bases: ["lufthastig"],
        blurb: "Twenty-six years, and every Umlauf has been the same Umlauf. Briefs the weather by the minute and the coffee by the gram." },
      { id: "cpt_hartmann", role: "captain", name: "Kpt. Hartmann", levels: ["sister", "short"], regard: 0, bases: ["lufthastig"],
        blurb: "Reads the Dienstplan aloud at report, including the footnotes. Has never been late and considers it a hobby." },
      { id: "chf_weidner", role: "chief", name: "Flottenchef Weidner", levels: ALL, regard: 0, bases: ["lufthastig"],
        blurb: "Chief Pilot. Answers every report within the legal period, in full paragraphs, with a reference number. Has a laminated flow chart of the flow chart." },
      { id: "par_mutti", role: "parent", name: "Mutti", levels: ALL, regard: 0, bases: ["lufthastig"],
        blurb: "Asks when you will be a Kapitän. Asks it on Sunday, again at Kaffee und Kuchen, and a third time with the cake." }
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = BASE;
  else (globalThis.PL2 = globalThis.PL2 || {}).lufthastigBase = BASE;
})();
