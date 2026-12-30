"use strict";
/* Lint tests for Pilot Life v2: lintContent on the fixture, with one mutation per class of content mistake. Run: node --test pilot-life-v2/test*.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const { lintContent, lintWarnings, lintAirlines, lintScripts } = require("./lint.js");
const { makeFixture, card, o } = require("./test-fixture.js");
const { start } = require("./test-support.js");

test("the fixture lints clean", () => assert.deepEqual(lintContent(makeFixture()), []));

test("lintContent catches each class of content mistake", () => {
  const bad = (mutate, re) => {
    const c = makeFixture();
    mutate(c);
    const p = lintContent(c);
    assert.ok(p.some((x) => re.test(x)), `expected ${re} in ${JSON.stringify(p)}`);
  };
  bad((c) => (c.decks.air[1].options[0].dots = 1), /banned key "dots"/);
  bad((c) => (c.decks.air[1].options[0].fx = { rest: -2 }), /at least two header meters/);
  bad((c) => (c.decks.air[1].options[0].fx = { rest: +2, morale: +2 }), /at least one header meter down/);
  bad((c) => (c.decks.air[1].options[0].fx = { friends: -2, morale: +2 }), /free option when friends is out/);
  bad((c) => (c.decks.air[1].options[0].fx.nope = 1), /unknown effect key "nope"/);
  const risky = (c, r) => (c.decks.air[1].options[0].risk = { p: 0.3, fx: { morale: -5 }, out: "Bitten.", ...r });
  bad((c) => risky(c, { p: 0 }), /risk\.p must be a number in \(0,1\)/);
  bad((c) => risky(c, { p: 1 }), /risk\.p must be a number in \(0,1\)/);
  bad((c) => risky(c, { fx: { nope: 1, morale: -1 } }), /unknown effect key "nope"/);
  bad((c) => risky(c, { fx: { morale: 5 } }), /risk\.fx must move at least one header meter down/);
  bad((c) => risky(c, { fx: { morale: -5, retire: true } }), /risk\.fx cannot carry retire/);
  bad((c) => risky(c, { out: " " }), /risk\.out must be a non-empty string/);
  bad((c) => risky(c, { out: "{pilot.name} sighs" }), /risk\.out: unknown text slot/);
  bad((c) => (c.ladder.moves[0].risk = { p: 0.3, fx: { morale: -5 }, out: "x" }), /ladder move cannot carry a risk/);
  bad((c) => (c.decks.air[1].when = { nope: 1 }), /unknown condition key "nope"/);
  bad((c) => (c.decks.air[1].when = { rest: [9, 1] }), /bad range/);
  bad((c) => (c.decks.return[0].options[1].fx.plant.card = "ghost"), /plant\.card ghost/);
  bad((c) => (c.ladder.moves[0].to = "nowhere"), /unknown to nowhere/);
  bad((c) => (c.decks.air[0].cast = "pilot"), /unknown cast role/);
  bad((c) => { c.decks.air[1].prop = "boat"; delete c.decks.air[1].cast; }, /a prop needs a cast role/);
  bad((c) => c.cast.splice(0, 2), /no captain in the cast/);
  bad((c) => c.decks.air[1].options.push(o("C", { rest: -1, morale: +1 }, "c"), o("D", { rest: -1, morale: +1 }, "d")), /2 or 3 options/);
  bad((c) => c.decks.air[1].options.forEach((x) => (x.when = { rest: [0, 100] })), /without `when`/);
  bad((c) => delete c.decks.home[0].burner, /burner tag/);
  bad((c) => (c.decks.air[1].beat = "ground"), /does not match its deck/);
  bad((c) => (c.decks.air.length = 1), /only 1 drawable cards/);
  bad((c) => (c.endings = c.endings.filter((e) => e.id !== "plain")), /cause retired needs a fallback/);
  bad((c) => (c.decks.air[1].id = "air_c"), /duplicate id air_c/);
  bad((c) => (c.decks.air[1].text = "Hello {pilot.name}"), /unknown text slot/);
  bad((c) => (c.ladder.levels[0].name = "FO, {airlne}"), /level sister\.name: unknown text slot \{airlne\}/);
  bad((c) => (c.endings[0].name = "{sistr} Mug"), /unknown text slot \{sistr\}/);
  bad((c) => (c.setup.backgrounds[0].blurb = "{airlin} paid"), /setup background pilot_kid\.blurb: unknown text slot/);
  bad((c) => (c.ladder.priorities[0].name = "{rout}"), /priority rest\.name: unknown text slot/);
  bad((c) => (c.cast[0].blurb = "{pilot.name}"), /cast cpt_moreau\.blurb: unknown text slot/);
  bad((c) => (c.decks.air[1].options[0].why = "{airlne}"), /\.why: unknown text slot/);
  bad((c) => (c.ladder.routes = c.ladder.routes.filter((r) => r.id !== "reserve")), /reserve route/);
  bad((c) => (c.decks.special = c.decks.special.filter((x) => x.id !== "check_3")), /no card for step 3/);
  bad((c) => (c.ladder.moves = c.ladder.moves.filter((m) => !m.stay)), /no unconditional stay move/);
  bad((c) => (c.decks.air[1].options[1].when = { any: [] }), /empty `any`/);
  bad((c) => (c.ladder.levels[0].crossroads = ["Fine.", ""]), /level sister: crossroads/);
  bad((c) => delete c.ladder.levels[1].crossroads, /level short: crossroads/);
  bad((c) => delete c.tuning.career, /tuning: missing career/);
  bad((c) => delete c.tuning.oddsLabels[1].id, /oddsLabels entry needs id/);
  bad((c) => delete c.ladder.moves.find((m) => m.check).to, /move to_captain: a check move needs `to`/);
  bad((c) => delete c.lines.check.logFail, /lines\.check: missing logFail/);
  bad((c) => delete c.lines.failCard.short, /lines\.failCard: needs a title and text for level short/);
  bad((c) => (c.ladder.levels[0].autoMove = { careerAt: 70 }), /level sister\.autoMove: needs careerAt/);
  bad((c) => (c.ladder.levels[2].autoMove = { careerAt: 70, byTrip: 2 }), /level long\.autoMove: needs a plain move/);
  bad((c) => (c.ladder.moves = c.ladder.moves.filter((m) => m.check || m.stay || !m.failOnly)), /level short has no failOnly move to offer after a fail/);
  bad((c) => delete c.tuning.check.skeletonCost, /tuning: missing check\.skeletonCost/);
  bad((c) => (c.decks.air[1].when = { absurdity: 7 }), /unknown absurdity level 7/);
  bad((c) => (c.decks.air[1].when = { any: [{ level: ["moon"] }] }), /air_b\.when\.any\[0\]: unknown level moon/);
  bad((c) => delete c.tuning.perks.file.bidBonus, /tuning: missing perks\.file\.bidBonus/);
  bad((c) => (c.tuning.seniorityListSize = "900"), /tuning: seniorityListSize must be a number/);
  bad((c) => delete c.tuning.absurdity.levels[0].weight[2], /absurdity level 1 needs a weight for abs 2/);
  bad((c) => (c.tuning.absurdity.default = 9), /absurdity default 9 is not a level/);
  bad((c) => (c.tuning.defaultMode = "marathon"), /defaultMode marathon is not a mode/);
  bad((c) => (c.tuning.modes.full.cardsPerTrip = [5, 6]), /modes\.full\.cardsPerTrip must be within 0\.\.5/);
  bad((c) => delete c.tuning.modes.full.fxScale, /tuning: missing modes\.full\.fxScale/);
  bad((c) => (c.setup.backgrounds[0].start = { stamina: 5 }), /unknown meter stamina/);
  bad((c) => delete c.lines.beatLabels.long.ground, /lines\.beatLabels: missing ground label for route long/);
  bad((c) => (c.lines.beats.ground = [{ text: "The hotel has a lobby.", when: { route: ["long", "reserve"] } }]), /lines\.ground: needs a line for route short/);
  bad((c) => c.decks.air.forEach((x) => (x.when = { ...x.when, route: ["long"] })), /only 0 drawable cards on short/);
});

test("lint: favour names known meters with sound ranges, and a low favour has a way back up", () => {
  const withFavour = (favour, fx) => {
    const c = makeFixture();
    Object.assign(c.decks.air[1], { favour });
    if (fx) c.decks.air[1].options[0].fx = fx;
    return c;
  };
  assert.deepEqual(lintContent(withFavour({ rest: [0, 30] })), []);
  assert.match(lintContent(withFavour({ stamina: [0, 30] })).join("\n"), /air_b\.favour: unknown meter stamina/);
  assert.match(lintContent(withFavour({ rest: [40, 10] })).join("\n"), /air_b\.favour: bad range for rest/);
  assert.match(lintContent(withFavour({ rest: 30 })).join("\n"), /air_b\.favour: bad range for rest/);
  assert.match(lintContent(withFavour({ friends: [0, 30] })).join("\n"), /air_b\.favour: no option raises friends while costing another meter/);
  assert.deepEqual(lintContent(withFavour({ friends: [50, 100] })), []);
  assert.match(lintContent(withFavour({ rest: [0, 30], morale: [0, 30] }, { rest: -1, morale: -1 })).join("\n"), /no option raises/);
});

test("lint warns, without failing, about a multi-meter favour range narrower than the minimum span", () => {
  const c = makeFixture();
  c.decks.air[1].favour = { rest: [0, 60], morale: [0, 20] };
  assert.deepEqual(lintContent(c), []);
  assert.match(lintWarnings(c).join("\n"), /air_b\.favour: morale range 0-20 is narrower than 35 points/);
  c.decks.air[1].favour = { rest: [0, 20] };
  assert.deepEqual(lintWarnings(c), []);
});

test("lint: an option's log is a string whose slots are valid", () => {
  const withLog = (log) => { const c = makeFixture(); c.decks.air[1].options[0].log = log; return lintContent(c).join("\n"); };
  assert.equal(withLog("The {route} crew owes you."), "");
  assert.match(withLog(5), /options\[0\]: log must be a non-empty string/);
  assert.match(withLog("{nobody} owes you."), /options\[0\]\.log: unknown text slot \{nobody\}/);
});

test("lint: endTrip must be true and belongs on assignment, air or ground cards", () => {
  const mk = (deckName, fx) => {
    const base = makeFixture();
    const c = { ...base.decks[deckName][0], options: [o("A", { rest: -1, morale: 1, ...fx }, "a"), o("B", { rest: 1, morale: -1 }, "b")] };
    return lintContent({ ...base, decks: { ...base.decks, [deckName]: [c, ...base.decks[deckName].slice(1)] } });
  };
  assert.deepEqual(mk("air", { endTrip: true }), []);
  assert.match(mk("air", { endTrip: false }).join("\n"), /endTrip must be true/);
  assert.match(mk("return", { endTrip: true }).join("\n"), /endTrip only skips/);
});

test("lint: retire must be true", () => {
  const mk = (retire) => {
    const base = makeFixture();
    const c = { ...base.decks.air[0], options: [o("A", { rest: -1, morale: 1, retire }, "a"), o("B", { rest: 1, morale: -1 }, "b")] };
    return lintContent({ ...base, decks: { ...base.decks, air: [c, ...base.decks.air.slice(1)] } });
  };
  assert.deepEqual(mk(true), []);
  assert.match(mk(false).join("\n"), /retire must be true/);
});

test("lint: retire is allowed on a trip card, but not on a ladder move or a check card", () => {
  const withRetire = (mutate) => { const c = makeFixture(); mutate(c); return lintContent(c).join("\n"); };
  assert.doesNotMatch(withRetire((c) => (c.decks.air[1].options[0].fx.retire = true)), /retire/);
  assert.match(withRetire((c) => (c.ladder.moves[0].fx.retire = true)), /move to_short: retire is read only on trip cards/);
  assert.match(withRetire((c) => (c.decks.special.find((x) => x.beat === "check").options[0].fx.retire = true)), /retire is read only on trip cards/);
});

test("lint: a low favour needs a raising option that can be picked while the meter is low", () => {
  const withGate = (when) => {
    const c = makeFixture();
    c.decks.air[1].favour = { rest: [0, 30] };
    c.decks.air[1].options = [o("Lie down", { rest: +5, morale: -1 }, "a", { when }), o("Push on", { rest: -2, morale: +1 }, "b")];
    return lintContent(c).join("\n");
  };
  assert.match(withGate({ perk: ["rest"] }), /air_b\.favour: no option raises rest/);
  assert.match(withGate({ rest: [60, 100] }), /air_b\.favour: no option raises rest/);
  assert.doesNotMatch(withGate({ rest: [10, 100] }), /favour/);
});

test("with hasArt, lint reports a cast member without a portrait and a card prop without its file", () => {
  const c = makeFixture();
  c.decks.air[0].prop = "boat";
  const p = lintContent(c, { hasArt: (f) => f !== "art/cast/cpt_moreau.png" && f !== "art/cast/props/boat.png" });
  assert.ok(p.includes("cast cpt_moreau: no portrait art/cast/cpt_moreau.png"), JSON.stringify(p));
  assert.ok(p.includes("card air_jumpseat: no prop art/cast/props/boat.png"), JSON.stringify(p));
  assert.deepEqual(lintContent(c, { hasArt: () => true }), []);
});

test("a cast member who appears only at hidden bases needs no portrait", () => {
  const c = makeFixture();
  c.cast.find((m) => m.id === "cpt_moreau").bases = ["frousse"];
  c.setup.bases[0].hidden = true;
  assert.deepEqual(lintContent(c, { hasArt: () => false }).filter((x) => /cast cpt_moreau/.test(x)), []);
});

test("a luck risk must raise a meter, and a bad risk still must lower one", () => {
  const withRisk = (r) => { const c = makeFixture(); c.decks.air[1].options[0].risk = { p: 0.3, out: "x", ...r }; return lintContent(c); };
  assert.deepEqual(withRisk({ good: true, fx: { morale: 5 } }), []);
  assert.ok(withRisk({ good: true, fx: { morale: -5 } }).some((x) => /luck risk\.fx must move at least one header meter up/.test(x)));
  assert.ok(withRisk({ fx: { morale: 5 } }).some((x) => /must move at least one header meter down/.test(x)));
});

test("a TODO left in text is a warning, not a problem", () => {
  const c = makeFixture();
  c.decks.air[1].text = "TODO write this card.";
  assert.deepEqual(lintContent(c), []);
  assert.match(lintWarnings(c).join("\n"), /card air_b: TODO left in text/);
  assert.deepEqual(lintWarnings(makeFixture()).filter((w) => /TODO/.test(w)), []);
});

test("a risk with a stray key is caught, so a typo cannot turn a luck roll into a risk", () => {
  const c = makeFixture();
  c.decks.air[1].options[0].risk = { p: 0.3, fx: { morale: 5 }, out: "x", goood: true };
  assert.ok(lintContent(c).some((x) => /unknown risk key "goood"/.test(x)));
});

test("airline files leave their airline gate to assembly", () => {
  const real = require("./content/index.js").airlines;
  assert.deepEqual(Object.keys(real), require("./content/index.js").setup.bases.map((b) => b.id));
  assert.deepEqual(lintAirlines(real), []);
  const part = (c, deck = "air") => ({ base: { base: { id: "lufthastig" }, cast: [] }, work: { [deck]: [c] }, life: {} });
  const air = (when, extra) => lintAirlines({ lufthastig: part({ id: "x", beat: "air", when, ...extra }) });
  assert.match(air({ base: ["lufthastig"] })[0], /card x must not set when.base/);
  assert.match(air({ base: ["frousse"] })[0], /card x must not set when.base/);
  assert.deepEqual(air({ route: ["short"] }), []);
  assert.deepEqual(air(undefined), []);
  assert.match(lintAirlines({ lufthastig: part({ id: "x", beat: "ground" }) })[0], /card x has beat ground but sits in air/);
  const life = { lufthastig: { base: { base: { id: "lufthastig" }, cast: [] }, work: {}, life: { home: [{ id: "h", beat: "air" }], special: [{ id: "s", beat: "callback" }] } } };
  assert.match(lintAirlines(life)[0], /card h has beat air but sits in home/);
  assert.equal(lintAirlines(life).length, 1);
  const cast = { lufthastig: { base: { base: { id: "lufthastig" }, cast: [{ id: "p", bases: ["lufthastig"] }] }, work: {}, life: {} } };
  assert.match(lintAirlines(cast)[0], /cast p must not set bases/);
});

test("every airline file has a script tag in index.html", () => {
  const html = require("fs").readFileSync(require("path").join(__dirname, "index.html"), "utf8");
  assert.deepEqual(lintScripts(html, Object.keys(require("./content/index.js").airlines)), []);
  assert.deepEqual(lintScripts(html.replace("airlines/errways-life.js", "x.js"), ["errways"]), ["index.html: no script tag for airlines/errways-life.js"]);
});

test("lint rejects a plant into a card that is not special, and a default base that is hidden or missing", () => {
  const c = makeFixture();
  c.decks.air[0].options[0].fx = { ...c.decks.air[0].options[0].fx, plant: { card: c.decks.air[1].id, in: [1, 2] } };
  assert.ok(lintContent(c).some((x) => /is not a special card/.test(x)), lintContent(c).join("\n"));
  const h = makeFixture();
  h.setup.bases[0].hidden = true;
  assert.ok(lintContent(h).some((x) => /default base frousse is hidden/.test(x)));
  h.setup.base = "nowhere";
  assert.ok(lintContent(h).some((x) => /default base nowhere is not a base/.test(x)));
});

test("a base's name in text that is not gated to that base is a lint problem, so cards use {airline} and {sister}", () => {
  const named = (mutate) => { const c = makeFixture(); mutate(c); return lintContent(c).filter((x) => /Air Frousse/.test(x)); };
  assert.match(named((c) => (c.decks.air[1].text = "Welcome to Air Frousse."))[0], /card air_b: names Air Frousse; use \{airline\} or \{sister\}, or gate it to frousse/);
  assert.match(named((c) => (c.decks.air[1].options[0].out = "Air Frousse pays late."))[0], /card air_b/);
  assert.match(named((c) => (c.cast[2].blurb = "Has flown for Air Frousse forever."))[0], /cast chief_roux: names Air Frousse/);
  assert.match(named((c) => (c.endings[0].verdict = "Air Frousse remembers."))[0], /endings: names Air Frousse/);
  assert.deepEqual(named((c) => { c.decks.air[1].text = "Welcome to Air Frousse."; c.decks.air[1].when = { base: ["frousse"] }; }), []);
  assert.deepEqual(named((c) => (c.decks.air[1].text = "Welcome to {airline}.")), []);
  assert.match(named((c) => (c.decks.air[1].title = "WELCOME TO AIR FROUSSE"))[0], /card air_b: names Air Frousse/);
  assert.match(lintContent((() => { const c = makeFixture(); c.decks.air[1].text = "Fly Transavachi."; return c; })()).join("\n"), /card air_b: names Transavachi; use/);
  const gatedSister = makeFixture();
  Object.assign(gatedSister.decks.air[1], { text: "Fly Transavachi.", when: { base: ["frousse"] } });
  assert.deepEqual(lintContent(gatedSister), []);
  const cast = makeFixture();
  Object.assign(cast.cast[2], { bases: ["frousse"], blurb: "Has flown for Air Frousse forever." });
  assert.deepEqual(lintContent(cast).filter((x) => /names /.test(x)), []);
  const two = makeFixture();
  two.setup.bases.push({ ...two.setup.bases[0], id: "other", name: "Other Air", sister: "Other Lite", hidden: true });
  two.setup.bases[1].blurb = "A rival of Air Frousse.";
  assert.match(lintContent(two).join("\n"), /setup\.bases other: names Air Frousse/);
});

test("the real content names no base in text that is not gated to it", () => {
  const real = require("./content/index.js");
  assert.deepEqual(lintContent(real).filter((x) => /names /.test(x)), []);
});
