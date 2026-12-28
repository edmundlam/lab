/* Pilot Life v2 endorsements: achievements earned across careers. Pure, so it runs under node too.
   `record(book, state, on)` folds one finished career, ended on date `on` (YYYY-MM-DD), into the book and returns the new book and the endorsements it earned.
   A book is { earned: [{ id, on }], endings: { endingId: count } }; `emptyBook()` is the one a new player starts with. */
(function () {
  "use strict";
  const distinctEndings = (book) => Object.keys(book.endings).length;

  // Placeholders: these hidden ones fill the list until their conditions are built, and nobody can earn them yet.
  const notYetBuilt = () => false;
  /** Each `earned(book, state)` reads the book after this career is counted, and the career's final state.
   *  A `hidden` one is CLASSIFIED on the list until it is earned. */
  const ENDORSEMENTS = [
    { id: "frequent_flyer", name: "Frequent Flyer", text: "Five different endings. The peacock is still ahead of you.", earned: (book) => distinctEndings(book) >= 5 },
    { id: "dennis", name: "Dennis", text: "He remembers you.", hidden: true, earned: (book, state) => !!state.flags.gull },
    { id: "never_an_option", name: "This Was Never an Option", text: "You asked. Three times.", hidden: true, earned: notYetBuilt },
    { id: "same_toaster", name: "It Is the Same Toaster", text: "Three fire alarms. One appliance.", hidden: true, earned: notYetBuilt },
  ];

  const emptyBook = () => ({ earned: [], endings: {} });

  const isCount = (n) => Number.isInteger(n) && n > 0;
  const isMap = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const isEntry = (e) => isMap(e) && typeof e.id === "string" && typeof e.on === "string";
  /** Each field of a stored book parses on its own and a bad one reads as empty, so a field added later never wipes what a player has earned. */
  function parseBook(x) {
    const b = isMap(x) ? x : {};
    return {
      earned: Array.isArray(b.earned) ? b.earned.filter(isEntry).map(({ id, on }) => ({ id, on })) : [],
      endings: isMap(b.endings) ? Object.fromEntries(Object.entries(b.endings).filter(([, n]) => isCount(n))) : {},
    };
  }

  const earnedOn = (book, id) => (book.earned.find((e) => e.id === id) || {}).on || null;

  function record(book, state, on) {
    if (state.phase.kind !== "end") throw new Error("illegal: record needs a finished career, got phase " + state.phase.kind);
    const next = { earned: book.earned.slice(), endings: { ...book.endings, [state.ending]: (book.endings[state.ending] || 0) + 1 } };
    const fresh = ENDORSEMENTS.filter((d) => !earnedOn(next, d.id) && d.earned(next, state));
    next.earned.push(...fresh.map((d) => ({ id: d.id, on })));
    return { book: next, fresh };
  }

  /** Every endorsement as the list shows it: its date once earned (else null), and a hidden one unearned reads as classified. */
  const listOf = (book) => ENDORSEMENTS.map((d) => ({ id: d.id, name: d.name, text: d.text, on: earnedOn(book, d.id), classified: !!d.hidden && !earnedOn(book, d.id) }));

  const api = { ENDORSEMENTS, emptyBook, parseBook, record, listOf, distinctEndings };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).endorsements = api;
})();
