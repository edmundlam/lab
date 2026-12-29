/* Pilot Life v2 endorsements: achievements earned across careers. Pure, so it runs under node too.
   `record(book, state, on)` folds one finished career, ended on date `on` (YYYY-MM-DD), into the book and returns the new book and the endorsements it earned.
   A book is { careers, earned: [{ id, on }], tally }. `tally` counts careers by what happened in them, keyed `ending:<id>`, `background:<id>:<cause>`,
   `card:<id>` (seen) and `flag:<id>` (set), so an endorsement added later can read careers played before it shipped. `emptyBook()` is a new player's. */
(function () {
  "use strict";
  const distinctEndings = (book) => Object.keys(book.tally).filter((k) => k.startsWith("ending:")).length;

  /** One tier of Frequent Flyer. Each tier is its own id, because stored ids are the save format. */
  const endingsTier = (id, name, goal, text) => ({ id, name, text, hint: `Reach ${goal} different endings.`, progress: (book) => [Math.min(distinctEndings(book), goal), goal], earned: (book) => distinctEndings(book) >= goal });
  /** Earned by a career that ends with every one of `flags` set. The flags are data, so a test can check some card sets each one. */
  const flagged = (...flags) => ({ flags, earned: (book, state) => flags.every((f) => state.flags[f]) });
  const retired = (state) => state.phase.cause === "retired";
  const EARLY_ENDS = ["grounded", "released", "burnout"];
  /** A visible endorsement's hint is the line's first sentence; the whole line is its payoff once earned. */
  const visible = (id, name, line, earned) => ({ id, name, text: line, hint: line.split(". ")[0].replace(/\.?$/, "."), earned });
  /** Each `earned(book, state, facts)` reads the book after this career is counted, the career's final state, and facts only the UI sees (`lockedTaps`).
   *  `text` is the payoff line once earned. An unearned one shows `hint` (else `text`) and its `progress(book)` as [n, goal] if it has one.
   *  A `hidden` one is CLASSIFIED on the list until it is earned. */
  const ENDORSEMENTS = [
    endingsTier("frequent_flyer", "Frequent Flyer", 5, "Five different endings. The peacock is still ahead of you."),
    endingsTier("frequent_flyer_10", "Frequent Flyer II", 10, "Ten different endings. Crewing has started a file."),
    endingsTier("frequent_flyer_20", "Frequent Flyer III", 20, "Twenty different endings. The peacock concedes."),
    visible("pension_vested", "Pension, Vested", "Reach retirement. Crewing rings the next morning anyway.", (book, s) => retired(s)),
    visible("unscheduled_removal", "Unscheduled Removal", "Leave the airline before the airline expected.", (book, s) => EARLY_ENDS.includes(s.phase.cause)),
    visible("phone_on_loud", "Phone on Loud", "Retire without ever asking for anything but Standby. Crewing has sent a card.", (book, s) => retired(s) && s.stats.bids > 0 && s.stats.bids === s.stats.standbyBids),
    visible("somebody_junior", "Somebody Junior Took It", "Turn down three moves in one career, and retire. They sent a photo of the hat.", (book, s) => retired(s) && s.stats.stays >= 3),
    { id: "captain_allegedly", name: "Captain, Allegedly", text: "Pass the command check with two meters in the red. Nobody on the board looked down.", hidden: true, earned: (book, s) => s.stats.redCommand },
    { id: "same_story_slower", name: "Same Story, Slower", text: "Double down to Safety and still collect the pension.", hidden: true, earned: (book, s) => retired(s) && !!s.flags.skeleton_hit },
    { id: "dennis", name: "Dennis", text: "He remembers you.", hidden: true, ...flagged("gull") },
    { id: "never_an_option", name: "This Was Never an Option", text: "You asked. Three times.", hidden: true, earned: (book, s, facts) => (facts.lockedTaps || 0) >= 3 },
    { id: "same_toaster", name: "It Is the Same Toaster", text: "Three fire alarms. One appliance.", hidden: true, earned: (book) => (book.tally["card:gnd_fire_alarm"] || 0) >= 3 },
  ];

  const emptyBook = () => ({ careers: 0, earned: [], tally: {} });

  const isCount = (n) => Number.isInteger(n) && n > 0;
  const isMap = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const isEntry = (e) => isMap(e) && typeof e.id === "string" && typeof e.on === "string";
  /** Each field of a stored book parses on its own and a bad one reads as empty, so a field added later never wipes what a player has earned. */
  function parseBook(x) {
    const b = isMap(x) ? x : {};
    return {
      careers: isCount(b.careers) ? b.careers : 0,
      earned: Array.isArray(b.earned) ? b.earned.filter(isEntry).map(({ id, on }) => ({ id, on })) : [],
      tally: isMap(b.tally) ? Object.fromEntries(Object.entries(b.tally).filter(([, n]) => isCount(n))) : {},
    };
  }

  const earnedOn = (book, id) => (book.earned.find((e) => e.id === id) || {}).on || null;
  /** What one finished career adds to the tally: each key once. */
  const careerKeys = (state) => [
    "ending:" + state.ending,
    `background:${state.background}:${state.phase.cause}`,
    ...Object.keys(state.seen).map((id) => "card:" + id),
    ...Object.keys(state.flags).filter((f) => state.flags[f]).map((f) => "flag:" + f),
  ];

  /** The book with one finished career counted, and nothing earned. */
  function withCareer(book, state) {
    if (state.phase.kind !== "end") throw new Error("illegal: record needs a finished career, got phase " + state.phase.kind);
    const tally = { ...book.tally };
    for (const k of careerKeys(state)) tally[k] = (tally[k] || 0) + 1;
    return { careers: book.careers + 1, earned: book.earned.slice(), tally };
  }

  function record(book, state, on, facts = {}) {
    const next = withCareer(book, state);
    const fresh = ENDORSEMENTS.filter((d) => !earnedOn(next, d.id) && d.earned(next, state, facts));
    next.earned.push(...fresh.map((d) => ({ id: d.id, on })));
    return { book: next, fresh };
  }

  /** Every endorsement as the list shows it. An earned one has its date; an unearned one its hint and progress (null if none); a hidden unearned one is only `classified`. */
  function listOf(book) {
    return ENDORSEMENTS.map((d) => {
      const on = earnedOn(book, d.id);
      if (on) return { id: d.id, name: d.name, text: d.text, on };
      if (d.hidden) return { id: d.id, classified: true };
      return { id: d.id, name: d.name, text: d.hint || d.text, progress: d.progress ? d.progress(book) : null };
    });
  }

  /** The CREWING NOTE: one unearned visible endorsement, as listOf shows it, picked by how many careers the book holds so it changes from career to career. Null when none is left. */
  function goalOf(book) {
    const open = listOf(book).filter((x) => !x.classified && !x.on);
    return open.length ? open[book.careers % open.length] : null;
  }

  const api = { goalOf, ENDORSEMENTS, emptyBook, parseBook, withCareer, record, listOf, distinctEndings };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).endorsements = api;
})();
