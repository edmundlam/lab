/* Pilot Life v2, British Errways base and cast. STUB: fill in, do not rename or move.
   Export { base, cast }. `base: null` means the airline is not offered (the stub state); set it to one setup.bases entry ({ id: "errways", name: "British Errways", sister: "BE Eurotryer", region, every text slot in rules.js BASE_SLOTS, blurb }) to offer it.
   `cast` lists people who only appear here, each with bases: ["errways"] (roles and fields as in content/cast.js). Worked example: frousse-base.js.
   lint.js fails an entry that is not errways's own. */
(function () {
  const BASE = { base: null, cast: [] };

  if (typeof module === "object" && module.exports) module.exports = BASE;
  else (globalThis.PL2 = globalThis.PL2 || {}).errwaysBase = BASE;
})();
