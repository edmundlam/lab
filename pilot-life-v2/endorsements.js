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
  // Placeholders: these hidden ones fill the list until their conditions are built, and nobody can earn them yet.
  const notYetBuilt = () => false;
  /** Each `earned(book, state)` reads the book after this career is counted, and the career's final state.
   *  `text` is the payoff line once earned. An unearned one shows `hint` (else `text`) and its `progress(book)` as [n, goal] if it has one.
   *  A `hidden` one is CLASSIFIED on the list until it is earned. */
  const ENDORSEMENTS = [
    endingsTier("frequent_flyer", "Frequent Flyer", 5, "Five different endings. The peacock is still ahead of you."),
    endingsTier("frequent_flyer_10", "Frequent Flyer II", 10, "Ten different endings. Crewing has started a file."),
    endingsTier("frequent_flyer_20", "Frequent Flyer III", 20, "Twenty different endings. The peacock concedes."),
    { id: "dennis", name: "Dennis", text: "He remembers you.", hidden: true, ...flagged("gull") },
    { id: "never_an_option", name: "This Was Never an Option", text: "You asked. Three times.", hidden: true, earned: notYetBuilt },
    { id: "same_toaster", name: "It Is the Same Toaster", text: "Three fire alarms. One appliance.", hidden: true, earned: notYetBuilt },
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

  function record(book, state, on) {
    const next = withCareer(book, state);
    const fresh = ENDORSEMENTS.filter((d) => !earnedOn(next, d.id) && d.earned(next, state));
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

  const api = { ENDORSEMENTS, emptyBook, parseBook, withCareer, record, listOf, distinctEndings };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).endorsements = api;
})();
