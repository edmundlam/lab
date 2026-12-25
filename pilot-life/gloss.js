/* Pilot Life tap-to-explain: dotted terms in the page's text open a note from the glossary. Browser only. */
(function () {
  "use strict";
  const C = globalThis.PILOT_CONTENT, E = globalThis.PilotEngine;

  // The page hands over its DOM helpers, its analytics hook and the view on screen (null on the title).
  function createGloss({ $, h, track, view }) {
    // One table: C.glossary. An entry's optional `match` lists the case-sensitive surface forms that link in text; position codes link via C.positions.
    // Names of the airline family are placeholders in content; text read straight from content is resolved here for the run's family.
    const nm = (t) => E.fillNames(view() && view().brand ? view().brand.id : C.families[0].id, t);
    const resolved = (e) => ({ ...e, title: nm(e.title), text: nm(e.text) });
    const FORM = {}, POSBY = Object.fromEntries(C.positions.map((p) => [p.id, p]));
    for (const [k, e] of Object.entries(C.glossary)) for (const m of e.match || []) FORM[m] = k;
    const TERM_RE = new RegExp("\\b(?:" + Object.keys(POSBY).concat(Object.keys(FORM)).sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\b", "g");
    const termKey = (m) => (POSBY[m] ? m : FORM[m]);
    const termsIn = (text) => [...new Set((String(text).match(TERM_RE) || []).map(termKey))];
    // A cast chip's term is "cast:Name"; the bio comes from the event view on screen.
    function castEntry(name) {
      const c = [view().month, view().skip].map((x) => x && x.event && x.event.cast).find((x) => x && x.name === name);
      return { title: `${c.name} (${c.slot})`, lines: c.bio.map((l) => nm(l)) };
    }
    function glossEntry(term) {
      if (term.startsWith("cast:")) return castEntry(term.slice(5));
      const p = POSBY[term];
      return p ? { title: term, text: `${nm(p.name)}. ${resolved(C.glossary.poscode).text}` } : resolved(C.glossary[term]);
    }
    let glossFrom = null;
    // Refocus the term only for Escape and GOT IT; an outside tap has already moved the focus to what was tapped.
    function closeGloss(refocus) {
      const g = $("#gloss"); if (g.hidden) return false;
      g.hidden = true; g.replaceChildren();
      if (refocus && glossFrom && document.contains(glossFrom) && glossFrom.tabIndex >= 0) glossFrom.focus({ preventScroll: true });
      glossFrom = null; return true;
    }
    function openGloss(el) {
      const g = $("#gloss"), e = glossEntry(el.dataset.term);
      glossFrom = el;
      track("gloss_tap", { term: el.dataset.term });
      g.replaceChildren(h("div", { class: "gt", text: e.title }), ...(e.lines || [e.text]).map((t) => h("p", { text: t })), h("button", { class: "ghost", type: "button", id: "glossX", text: "GOT IT [ESC]", onclick: () => closeGloss(true) }));
      g.hidden = false; $("#glossX").focus({ preventScroll: true });
    }
    // A term chip. Inside a button (or aria-hidden text) it is plain: tapping selects the option, and the option's note explains it.
    const gl = (term, label, plain) => h("span", { class: "gl", role: plain ? null : "button", tabindex: plain ? null : "0", "data-term": term, "aria-haspopup": plain ? null : "dialog", text: label || term });
    function rich(text, plain) {
      const out = []; let last = 0; text = String(text);
      text.replace(TERM_RE, (m, i) => { out.push(text.slice(last, i), gl(termKey(m), m, plain)); last = i + m.length; return m; });
      out.push(text.slice(last));
      return out;
    }
    function glossaryDialog() {
      const d = $("#dlg");
      d.replaceChildren(h("h2", { id: "dlgT", text: "GLOSSARY" }), h("p", { class: "faint", text: "Tap any dotted term in the game for the same note." }),
        ...Object.values(C.glossary).map(resolved).map((e) => h("p", {}, h("b", { class: "hi", text: e.title }), h("br"), e.text)),
        h("div", { class: "row" }, h("button", { class: "go", type: "button", text: "CLOSE [ESC]", onclick: () => d.close() })));
    }
    // Notes under option buttons: a locked option shows its reason with tappable terms; a selected one explains the terms it names.
    function addTermNotes() {
      document.querySelectorAll("#screen button").forEach((b) => {
        const tn = b._tn; if (!tn) return;
        const note = tn.lock && termsIn(tn.lock).length ? h("div", { class: "tnote lock" }, "Locked: ", rich(tn.lock))
          : tn.terms.length ? h("div", { class: "tnote", hidden: true }, tn.terms.map((k) => { const e = glossEntry(k); return h("p", {}, h("b", { class: "hi", text: e.title }), " " + e.text); })) : null;
        if (note) { b.after(note); b._note = note; }
      });
    }
    function syncNotes() {
      document.querySelectorAll("#screen button").forEach((b) => { if (b._note && !b._note.classList.contains("lock")) b._note.hidden = b.getAttribute("aria-pressed") !== "true"; });
    }

    return { rich, gl, termsIn, openGloss, closeGloss, glossaryDialog, addTermNotes, syncNotes };
  }

  globalThis.PilotGloss = { createGloss };
})();
