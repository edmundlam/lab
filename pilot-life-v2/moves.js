/* Pilot Life v2 move grammar: `bg pilot_kid`, `home kids`, `bid long home`, `c 2` (1-based), `next`. */
(function () {
  "use strict";
  function parseMove(str) {
    const [cmd, a, b] = String(str).trim().split(/\s+/);
    switch (cmd) {
      case "bg": if (a) return { t: "background", id: a }; break;
      case "home": if (a) return { t: "home", id: a }; break;
      case "bid": if (a && b) return { t: "bid", route: a, priority: b }; break;
      case "c": if (/^\d+$/.test(a || "") && Number(a) >= 1) return { t: "choose", i: Number(a) - 1 }; break;
      case "next": return { t: "next" };
    }
    throw new Error("illegal: cannot parse move " + JSON.stringify(str));
  }
  function formatMove(a) {
    switch (a.t) {
      case "background": return "bg " + a.id;
      case "home": return "home " + a.id;
      case "bid": return `bid ${a.route} ${a.priority}`;
      case "choose": return "c " + (a.i + 1);
      case "next": return "next";
    }
    throw new Error("illegal: unknown action " + JSON.stringify(a));
  }
  const api = { parseMove, formatMove };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).moves = api;
})();
