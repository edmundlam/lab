/* Pilot Life v2 endorsements: achievements earned across careers. Pure, so it runs under node too.
   `record(book, state)` folds one finished career into the book and returns the new book and the endorsements it earned.
   A book is { earned: [id], endings: { endingId: count } }; `emptyBook()` is the one a new player starts with. */
(function () {
  "use strict";
  const distinctEndings = (book) => Object.keys(book.endings).length;

  /** Each `earned(book, state)` reads the book after this career is counted, and the career's final state. */
  const ENDORSEMENTS = [
    { id: "frequent_flyer", name: "Frequent Flyer", text: "Five different endings. The peacock is still ahead of you.", earned: (book) => distinctEndings(book) >= 5 },
  ];

  const emptyBook = () => ({ earned: [], endings: {} });

  /** A stored book that is missing or malformed reads as empty, so bad storage never blocks a career from ending. */
  function parseBook(x) {
    const ok = x && Array.isArray(x.earned) && x.earned.every((id) => typeof id === "string") && x.endings && typeof x.endings === "object" && !Array.isArray(x.endings);
    return ok ? { earned: x.earned.slice(), endings: { ...x.endings } } : emptyBook();
  }

  function record(book, state) {
    if (state.phase.kind !== "end") throw new Error("illegal: record needs a finished career, got phase " + state.phase.kind);
    const next = { earned: book.earned.slice(), endings: { ...book.endings, [state.ending]: (book.endings[state.ending] || 0) + 1 } };
    const fresh = ENDORSEMENTS.filter((d) => !next.earned.includes(d.id) && d.earned(next, state));
    next.earned.push(...fresh.map((d) => d.id));
    return { book: next, fresh };
  }

  const api = { ENDORSEMENTS, emptyBook, parseBook, record, distinctEndings };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).endorsements = api;
})();
