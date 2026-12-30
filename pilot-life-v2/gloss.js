/* Pilot Life v2 tap-to-explain: dotted terms in the page's text open a short note. Browser only. */
(function () {
  "use strict";
  const GLOSSARY = {
    rest: { title: "REST", text: "How rested you are. It runs out on its own each trip, and at 0 you are grounded. A high REST makes your CAREER gains from cards half as big again (a perk).", match: ["REST"] },
    home: { title: "HOME", text: "Your life on the ground. High HOME refills MORALE (a perk). If it hits 0 it goes OUT for good: no more home cards, and a lasting cap on MORALE.", match: ["HOME"] },
    friends: { title: "FRIENDS", text: "Who still picks up the phone. High FRIENDS unlocks options that need a favour. At 0 it goes OUT for good.", match: ["FRIENDS"] },
    file: { title: "FILE", text: "Your record with the airline: high is a clean file, low means you are close to being released. Cutting corners and getting caught lowers it. High FILE improves your odds in roster requests (a perk). At 0 you are released.", match: ["FILE"] },
    morale: { title: "MORALE", text: "How you feel about all of it. It slips a little every trip; good choices on cards raise it, and a high HOME tops it up each trip (a perk). HOME or FRIENDS going OUT lowers the most it can reach. At 0 you burn out.", match: ["MORALE"] },
    career: { title: "CAREER", text: "Progress toward your next move. It fills a little every trip, faster with more seniority, and some cards push it. Your first move, from the sister airline to the main one, comes on its own after a trip or two: sooner if CAREER reaches 65. After that, at 100 a crossroads opens: take a move (CAREER restarts partway up on the new rung) or stay put and keep part of it. Seniority is one factor in it, not the same thing.", match: ["CAREER"] },
    seniority: { title: "SENIORITY", text: "Your place on the airline's list, No. 1 being the most senior. A lower number wins more roster requests and fills CAREER faster.", match: ["seniority", "Seniority", "SENIORITY"] },
    years: { title: "YEARS", text: "Years flown: the clock, and your score. The run ends at retirement age.", match: ["YEARS"] },
    perk: { title: "PERK", text: "A star next to a meter means its perk is active: the meter is high enough to pay you back.", match: ["PERK", "perk"] },
    out: { title: "OUT", text: "A meter that hit 0 and is gone for the rest of the run. Options that depend on it disappear.", match: ["OUT"] },
    fo: { title: "FO", text: "First Officer: the right-hand seat, and the junior pilot of two.", match: ["FO", "First Officer"] },
    captain: { title: "Captain", text: "The pilot in command, left seat. Becoming one takes a command upgrade check. Long-haul command is a conversion course on top.", match: ["Captain", "captain"] },
    bid: { title: "Roster requests", text: "Pilots rank the routes they want. Seniority and FILE decide who gets what. A refused request lands you on standby.", match: ["roster request", "roster requests", "Roster request", "Roster requests"] },
    crewing: { title: "Crewing", text: "The desk that runs the day: it calls standbys and changes trips. Rostering builds next month.", match: ["Crewing", "crewing"] },
    roster: { title: "Roster", text: "Your month of trips and days off, built by the rostering office.", match: ["roster", "rosters", "Roster", "rostering", "Rostering"] },
    sector: { title: "Sector", text: "One flight, from leaving the stand to parking at the next one. A short-haul day is often four of them.", match: ["sector", "sectors"] },
    report: { title: "Report", text: "Signing on for duty at the airport, about an hour before the first departure.", match: [] },
    outbound: { title: "Outbound", text: "The sector or sectors flying out from your home base.", match: ["OUTBOUND"] },
    turnaround: { title: "Turnaround", text: "The time on the ground at the far end before you fly straight back. It is short at a low-cost airline and about 50 minutes at a flag carrier. It is work, not rest.", match: ["TURNAROUND"] },
    layover: { title: "Layover", text: "A night or more away from base between two flights, usually in a crew hotel.", match: ["layover", "layovers", "Layover", "LAYOVER"] },
    nightstop: { title: "Nightstop", text: "One night away from base, in a hotel near the airport, before flying on or home.", match: ["NIGHTSTOP"] },
    downroute: { title: "Downroute", text: "Being away from your home base, wherever crewing has sent you. On the Standby route it is the beat spent called out downroute.", match: ["DOWNROUTE"] },
    inbound: { title: "Inbound", text: "The sector home: the flying back to your base.", match: ["INBOUND"] },
    standby: { title: "Standby", text: "On call, at home or in the airport crew room, until crewing rings with a trip. You cannot plan a life around it.", match: ["STANDBY", "Standby", "standby"] },
    daysoff: { title: "Days off", text: "The days between trips when the airline cannot roster you.", match: ["DAYS OFF"] },
    jumpseat: { title: "Jumpseat", text: "The fold-down seat in the cockpit, used by off-duty crew travelling for free.", match: ["jumpseat", "Jumpseat", "JUMPSEAT"] },
    purser: { title: "Purser", text: "The senior member of the cabin crew, in charge of the cabin.", match: ["purser", "Purser"] },
    sim: { title: "Sim", text: "The flight simulator, where failures are practised so they are not met for the first time at altitude.", match: ["sim", "simulator"] },
    v1: { title: "V1", text: "The speed past which a takeoff is no longer aborted. An engine fire here means you go.", match: ["V1"] },
    deadhead: { title: "Positioning", text: "Travelling as a passenger to get to your next flight, also called deadheading. It counts as duty, not rest, and as flight duty when you fly after it, but not as a sector.", match: ["positioning", "Positioning", "deadhead", "Deadhead"] },
    fdm: { title: "Flight data monitoring", text: "The airline reads the flight recorder for anything the crew did not report.", match: ["Flight Data Monitoring", "FLIGHT DATA MONITORING"] },
    upgrade: { title: "Upgrade check", text: "The command course for promotion to captain: a simulator check from the left seat, then line training and a final line check. Your odds depend on your record and the choices you make during it.", match: ["upgrade", "command upgrade", "COMMAND UPGRADE"] },
  };
  // HOW TO PLAY on the title screen, one paragraph a line. Draft copy for the author to rewrite.
  const HOW_TO_PLAY = [
    "You fly fifteen trips, from age 30 to retirement at 60. Each trip adds two years, and YEARS flown is your score.",
    "Before the first trip you pick a background and a home life. ABSURDITY sets how strange the cards get. TRIP sets how many cards each trip deals.",
    "You have five meters: REST, HOME, FRIENDS, FILE and MORALE. They drain a little every trip, and cards move them. The run ends when REST, FILE or MORALE reaches 0. When HOME or FRIENDS reaches 0, it goes OUT for good and the run goes on.",
    "A card gives you options. Pick one with its number key or a tap. The dots under an option show which meters it touches and by how much. A meter kept high turns on its perk, marked with a star. A dashed RISK line means a second roll: its label says how likely it is to bite, and the dots on that line show what it costs. A miss is a close call. A LUCK line is the same roll in your favour, and a miss costs nothing.",
    "Before the first trip and every four trips after, you make roster requests: a route, and one meter to protect. Seniority and FILE decide your odds.",
    "CAREER fills as the years go by. Your first move, to the main airline, comes on its own within two trips. After that, at 100 a crossroads opens, where you take the next move or stay put. To become captain, you must pass a three-part upgrade check.",
    "Tap any dotted word for a short explanation. GLOSSARY in the top bar lists them all. SETTINGS on the main menu turns sound on; it starts off.",
  ];
  const labelKey = (label) => Object.keys(GLOSSARY).find((k) => GLOSSARY[k].title.toUpperCase() === label);
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const FORM = {};
  for (const [k, e] of Object.entries(GLOSSARY)) for (const m of e.match) FORM[m] = k;
  const TERM_RE = new RegExp("\\b(?:" + Object.keys(FORM).sort((a, b) => b.length - a.length).map(esc).join("|") + ")\\b", "g");

  /** `refocusTo(opener)` picks the element that gets focus back when a note closes; by default its opener. */
  function createGloss({ $, h, refocusTo = (from) => from }) {
    let from = null;
    const notes = new WeakMap();
    function close(refocus) {
      const g = $("#gloss"); if (g.hidden) return false;
      g.hidden = true; g.replaceChildren();
      if (refocus && from && document.contains(from)) refocusTo(from).focus({ preventScroll: true });
      from = null; return true;
    }
    function open(el) {
      const e = notes.get(el) || GLOSSARY[el.dataset.term], g = $("#gloss");
      from = el;
      g.replaceChildren(h("div", { class: "gt", text: e.title }), ...(e.img ? [e.img.cloneNode()] : []), ...[].concat(e.text).map((t) => h("p", { text: t })), h("button", { class: "ghost", type: "button", id: "glossX", text: "GOT IT [ESC]", onclick: () => close(true) }));
      g.hidden = false; $("#glossX").focus({ preventScroll: true });
    }
    const term = (key, label) => h("span", { class: "gl", role: "button", tabindex: "0", "data-term": key, "aria-haspopup": "dialog", text: label });
    /** A trip-strip label as a glossary term: tappable but not a tab stop, since the glossary dialog lists every entry. */
    const labelTerm = (label) => { const el = term(labelKey(label), label); el.tabIndex = -1; return el; };
    // A term whose note is not in the glossary, e.g. a cast member: `note` is { title, text, img? } with text a string or a list of paragraphs and img an element shown under the title.
    const noteTerm = (label, note) => { const el = h("span", { class: "gl", role: "button", tabindex: "0", "aria-haspopup": "dialog", text: label }); notes.set(el, note); return el; };
    function rich(text) {
      const out = []; let last = 0; text = String(text);
      text.replace(TERM_RE, (m, i) => { out.push(text.slice(last, i), term(FORM[m], m)); last = i + m.length; return m; });
      out.push(text.slice(last));
      return out;
    }
    function glossaryDialog() {
      const d = $("#dlg");
      d.replaceChildren(h("h2", { id: "dlgT", text: "GLOSSARY" }), h("p", { class: "faint", text: "Tap any dotted term in the game for the same note." }),
        ...Object.values(GLOSSARY).map((e) => h("p", {}, h("b", { class: "hi", text: e.title }), h("br"), e.text)),
        h("div", { class: "row" }, h("button", { class: "go", type: "button", text: "CLOSE [ESC]", onclick: () => d.close() })));
      d.showModal();
    }
    document.addEventListener("click", (ev) => { const t = ev.target.closest && ev.target.closest(".gl"); if (t) open(t); else if (!ev.target.closest("#gloss")) close(false); });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && close(true)) ev.preventDefault();
      else if ((ev.key === "Enter" || ev.key === " ") && ev.target.classList && ev.target.classList.contains("gl")) { ev.preventDefault(); open(ev.target); }
    });
    return { rich, term, labelTerm, noteTerm, glossaryDialog, close };
  }

  const api = { GLOSSARY, HOW_TO_PLAY, labelKey, createGloss };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).gloss = api;
})();
