#!/usr/bin/env node
"use strict";
// UI/UX check, not a gameplay test. Run: node pilot-life/ui-check.js [--out DIR]
// Needs Playwright to be resolvable. If `require("playwright")` fails, this script looks in the npx cache
// (~/.npm/_npx/*/node_modules/playwright); otherwise run once: npx --yes playwright@latest install chromium
// and `NODE_PATH=$(npm root -g) node pilot-life/ui-check.js`.
const fs = require("fs"), path = require("path"), os = require("os");
const E = require("./engine.js");

// A run's first stage-1 payslip that `want(state)` accepts, found by a seeded random walk, so the scenario survives content changes.
function findPayslip(want) {
  for (let k = 0; k < 400; k++) {
    let s = E.newGame("c" + k, { absurdity: 2 }), x = k, n = 0;
    const mv = [], rr = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    const play = (a) => { s = E.act(s, a).state; mv.push(E.formatMove(a)); };
    play(E.parseMove("bg selfsponsored")); play(E.getView(s).actions[0]);
    while (!E.isOver(s) && n++ < 40 && s.stage === 1) {
      const v = E.getView(s);
      if (s.phase === "PAYSLIP") {
        if (want(s)) return { seed: "c" + k, moves: mv.join(";") };
        const picks = v.actions.filter((a) => a.t === "off"); play(picks[Math.floor(rr() * picks.length)]);
      } else if (s.phase === "BID") {
        const ls = v.bid.lines.filter((l) => l.id !== "reserve"); play({ t: "bid", prefs: [ls[Math.floor(rr() * ls.length)].id], favour: 0 });
      } else play(v.actions[Math.floor(rr() * v.actions.length)]);
    }
  }
  throw new Error("no matching payslip found");
}

// One crashed day that curtains end (2 free days once bought), with curtains in stock and affordable.
const crashingPayslip = () => findPayslip((s) => E._internals.crashSlots(s) === 1 && s.fatigue < 69 && s.award.slots === 2 && s.stock.includes("curtains") && s.cash >= 150);
// Two free days and no crash, for splitting a day each.
const twoDayPayslip = () => findPayslip((s) => E._internals.crashSlots(s) === 0 && s.award.slots === 2);

// A bid sheet whose result slip names at least one glossary term, so the printer check can test that the finished paper links its terms.
function termSlip() {
  const C = require("./content.js"), forms = Object.values(C.glossary).flatMap((g) => g.match || []);
  const re = new RegExp("\\b(?:" + forms.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\b");
  for (let k = 42; k < 142; k++) {
    let s = E.newGame(String(k), { absurdity: 2 });
    const mv = [];
    while (s.phase !== "BID") { const v = E.getView(s), a = v.phase === "SETUP" && v.setup.step === "family" ? v.actions.find((x) => x.t === "fam") : v.actions[0]; mv.push(E.formatMove(a)); s = E.act(s, a).state; }
    const r = E.act(s, { t: "bid", prefs: E.getView(s).bid.lines.slice(0, 3).map((l) => l.id), favour: 0 });
    if (re.test(r.log.join(" ") + r.state.story.slice(-2).join(" "))) return { seed: String(k), moves: mv };
  }
  throw new Error("no bid slip with a glossary term found");
}

// The first payslip of a bonded start that opens with negative cash, found the same way.
function redPayslip() {
  for (let k = 0; k < 200; k++) {
    let s = E.newGame("neg" + k, { absurdity: 2 });
    const mv = [], play = (a) => { s = E.act(s, a).state; mv.push(E.formatMove(a)); };
    play(E.parseMove("bg bonded")); play(E.getView(s).actions[0]);
    const ls = E.getView(s).bid.lines.filter((l) => l.id !== "reserve");
    play({ t: "bid", prefs: [ls.sort((a, b) => a.payMult - b.payMult)[0].id], favour: 0 });
    while (s.phase === "MONTH") play(E.getView(s).actions[0]);
    if (s.phase === "PAYSLIP" && s.cash < 0) return { seed: "neg" + k, moves: mv.join(";") };
  }
  throw new Error("no payslip in the red found");
}

const OUT = (process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : null)
  || path.resolve(__dirname, "../context/notes/2026-12-25-pilot-life/ui");
const PAGE = "file://" + path.resolve(__dirname, "index.html");
const SIZES = [["375", { width: 375, height: 740 }], ["1280", { width: 1280, height: 800 }]];
const META = { unlocked: [], best: 0, runs: 0, briefed: true };
const SETTINGS = { abs: 2, speed: "instant", sound: false, theme: "amber", scan: true, print: "off" };

// How many moves the page has saved.
const savedN = (page) => page.evaluate(() => { const v = localStorage.getItem("pilotlife.save"); return v ? JSON.parse(v).moves.length : 0; });

// A fresh context and page. `storage` is written to localStorage on every visit (only while no meta is stored with `onlyIfNew`),
// `umami` records the page's analytics calls in window.__t, and `errors` collects page errors under `tag`.
// The returned `dialog` says whether confirm() prompts are accepted and counts them.
async function newPage(browser, viewport, { storage = {}, onlyIfNew = false, umami = false, reducedMotion, errors, tag = "" } = {}) {
  const ctx = await browser.newContext({ viewport, ...(reducedMotion && { reducedMotion }) });
  await ctx.route(/umami/, (r) => r.abort());
  await ctx.addInitScript(({ storage, onlyIfNew, umami }) => {
    if (umami) window.umami = { track: (n, d) => { (window.__t = window.__t || []).push([n, d]); } };
    try {
      if (onlyIfNew && localStorage.getItem("pilotlife.meta")) return;
      for (const [k, v] of Object.entries(storage)) localStorage.setItem("pilotlife." + k, JSON.stringify(v));
    } catch (e) { /* ignore */ }
  }, { storage, onlyIfNew, umami });
  const page = await ctx.newPage();
  const dialog = { accept: true, count: 0 };
  page.on("dialog", (d) => { dialog.count++; return dialog.accept ? d.accept() : d.dismiss(); });
  if (errors) {
    page.on("pageerror", (e) => errors.push(`${tag}: ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error" && !/umami|ERR_|Failed to load resource/.test(m.text())) errors.push(`${tag}: ${m.text()}`); });
  }
  return { ctx, page, dialog };
}

// On a payslip every free day needs its own tap on a pick; elsewhere one key press picks.
async function fillDays(page) {
  const n = await page.evaluate(() => parseInt((document.querySelector(".freeslots") || { getAttribute: () => "1" }).getAttribute("aria-label")) || 1);
  for (let i = 0; i < n; i++) await page.keyboard.press("1");
}

// The outcome page shows the result text alone: no stat header, a CONTINUE button, and nothing advances until it is used.
async function checkOutcomePage(page, size, problems, what) {
  const at = `${what}@${size}`;
  await page.waitForSelector("#screen .receipt .fine", { state: "attached" });
  const st = await page.evaluate(() => ({
    h1: document.querySelector("#screen h1").textContent, text: document.querySelector("#screen .nar").textContent.trim().length,
    hdr: !document.querySelector("#hdr").hidden, alerts: !document.querySelector("#alerts").hidden,
    cont: /CONTINUE/.test((document.querySelector('#screen [data-key="enter"]') || {}).textContent || ""), choices: document.querySelectorAll("#screen .opt, #screen .bidrow, #screen .item").length,
    debug: /dice:|rolled \d+|regard [+-]?\d/.test(document.body.innerText) || !!document.querySelector(".tier"),
    saved: JSON.parse(localStorage.getItem("pilotlife.save")).moves.length }));
  if (!/RESULT|FILED/.test(st.h1)) problems.push(`outcome(${at}): not an outcome page (${st.h1})`);
  if (!st.text) problems.push(`outcome(${at}): no result text`);
  if (!st.cont) problems.push(`outcome(${at}): no CONTINUE button`);
  if (st.hdr || st.alerts) problems.push(`outcome(${at}): stat header or alerts shown beside the result`);
  if (st.debug) problems.push(`outcome(${at}): dice or regard annotations shown to the player`);
  if (st.choices) problems.push(`outcome(${at}): other options shown on the result page`);
  await page.keyboard.press("1");
  if (!(await page.evaluate(() => /RESULT|FILED/.test(document.querySelector("#screen h1").textContent)))) problems.push(`outcome(${at}): a number key advanced past the result`);
  if (what === "choice") await page.screenshot({ path: path.join(OUT, `outcome-${size}.png`), fullPage: true });
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  if (await page.evaluate(() => /RESULT|FILED/.test(document.querySelector("#screen h1").textContent))) problems.push(`outcome(${at}): Enter did not continue`);
  if (await page.evaluate(() => document.querySelector("#hdr").hidden)) problems.push(`outcome(${at}): stat header missing after continuing`);
}

function loadPlaywright() {
  try { return require("playwright"); } catch (e) { /* fall through */ }
  const root = path.join(os.homedir(), ".npm/_npx");
  for (const d of fs.existsSync(root) ? fs.readdirSync(root) : []) {
    const p = path.join(root, d, "node_modules/playwright");
    if (fs.existsSync(p)) return require(p);
  }
  throw new Error("Playwright not resolvable. See header comment of ui-check.js.");
}

// Walk a run with a policy and record the first move list that reaches each screen kind.
function walk(seed, pick, want) {
  let s = E.newGame(seed, { absurdity: 2 }), moves = [];
  const found = {};
  for (let n = 0; n < 500 && !E.isOver(s); n++) {
    const v = E.getView(s);
    const kind = v.phase === "SETUP" ? "setup-" + v.setup.step : v.phase === "MONTH" ? (v.month.event.report ? "report" : v.month.event.outcome ? "outcome" : "month")
      : v.phase === "SKIP" && v.skip.event ? "skip-event" : v.phase.toLowerCase();
    if (!found[kind]) found[kind] = moves.slice();
    if (v.month && v.month.event.choices && v.month.event.choices.some((c) => /\([XM]-\w+-\w+\)/.test(c.label)) && !found.apply) found.apply = moves.slice();
    if (v.month && v.month.event.cast && !v.month.event.outcome && !found.cast) found.cast = moves.slice();
    if (v.warnings && v.warnings.length && !found.warning) found.warning = moves.slice();
    if (v.warnings.some((w) => w.tier === 2) && !found["alert-hi"]) found["alert-hi"] = moves.slice();
    if (v.warnings.some((w) => w.tier === 3) && !found.alert3) found.alert3 = moves.slice();
    const a = pick(v, n);
    moves.push(E.formatMove(a)); s = E.act(s, a).state;
  }
  if (E.isOver(s)) found[E.result(s).ending.kind === "fail" ? "fail" : "end"] = moves.slice();
  return found;
}
const first = (v) => (v.phase === "PAYSLIP" ? v.actions.find((a) => a.t === "off") : v.phase === "SETUP" && v.setup.step === "family" ? v.actions.find((a) => a.t === "fam") : v.actions[0]);

function plan() {
  const screens = {};
  const base = walk("42", first);
  Object.assign(screens, base);
  if (base.fail) screens.failSeed = "42";
  if (base.end) screens.endSeed = "42";
  const WANT = ["apply", "report", "warning", "alert-hi", "alert3", "skip-event", "fail", "end", "crossroads", "ambition", "cast"], kindSeed = {};
  for (const k of Object.keys(base)) kindSeed[k] = "42";
  for (let i = 1; i <= 300 && WANT.some((k) => !screens[k]); i++) {
    const r = E.makeRng("ui" + i), f = walk("r" + i, (v) => { const L = v.actions.filter((a) => a.t !== "buy" && a.t !== "pay"); return L[Math.floor(r() * L.length)]; });
    for (const k of Object.keys(f)) if (!screens[k]) { screens[k] = f[k]; kindSeed[k] = "r" + i; }
  }
  screens.kindSeed = kindSeed;
  return { screens, seeds: { fail: screens.kindSeed.fail, end: screens.kindSeed.end } };
}

async function checkEveryScreen({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  // title screen
  const shots = [["title", null]].concat(kinds.map((k) => [k, screens[k]]));
  for (const [k, mv] of shots) {
    const seed = screens.kindSeed[k] || "42";
    await page.goto(mv ? `${PAGE}?seed=${seed}&abs=2&moves=${encodeURIComponent(mv.join(";"))}` : PAGE);
    await page.waitForSelector("#screen h1");
    await page.screenshot({ path: path.join(OUT, `${k}-${sizeName}.png`), fullPage: true });
    const r = await page.evaluate(() => {
      const unnamed = [...document.querySelectorAll("button,input,[role=button]")].filter((b) => !(b.getAttribute("aria-label") || b.textContent || b.value || "").trim() && !b.hidden && b.offsetParent !== null).length;
      return { overflow: document.documentElement.scrollWidth - innerWidth, unnamed, buttons: document.querySelectorAll("#screen button:not([disabled])").length,
        shortcuts: document.querySelectorAll("#screen [data-key]").length,
        tier3: !!document.querySelector("#alerts .tele.tier3"),
        dupKeys: (() => { const ks = [...document.querySelectorAll("#screen [data-key]")].map((b) => b.dataset.key); return ks.filter((k, i) => ks.indexOf(k) !== i).length; })(), small: [...document.querySelectorAll("button")].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 30).length };
    });
    await page.keyboard.press("Tab");
    const focus = await page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return "none"; const cs = getComputedStyle(a); return cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0 ? "ok" : "invisible"; });
    rows.push({ k, sizeName, ...r, focus });
    if (sizeName === "375" && r.overflow > 0) problems.push(`${k}@375: horizontal overflow ${r.overflow}px`);
    if (k === "alert3" && !r.tier3) problems.push(`alert3@${sizeName}: no tier-3 alert on screen`);
    if (r.dupKeys) problems.push(`${k}@${sizeName}: ${r.dupKeys} duplicate data-key shortcuts`);
    if (r.unnamed) problems.push(`${k}@${sizeName}: ${r.unnamed} unnamed controls`);
    if (focus === "invisible") problems.push(`${k}@${sizeName}: focus not visible`);
  }
}

async function checkKeyboardPath({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  // keyboard path: number key must advance the game on a month screen
  await page.goto(`${PAGE}?seed=42&abs=2&moves=${encodeURIComponent(screens.month.join(";"))}`);
  await page.waitForSelector("#screen .opt");
  const before = await page.evaluate(() => document.querySelector("#screen h2").textContent);
  await page.keyboard.press("1");
  await page.waitForTimeout(100);
  const early = await page.evaluate(() => JSON.parse(localStorage.getItem("pilotlife.save")).moves.length);
  if (early !== screens.month.length) problems.push(`confirm: pressing 1 committed without Enter on ${sizeName}`);
  if (await page.evaluate(() => document.querySelector("#screen .opt[aria-pressed=true]") === null)) problems.push(`confirm: pressing 1 did not select an option on ${sizeName}`);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("pilotlife.save")).moves.length);
  if (saved !== screens.month.length + 1) problems.push(`keyboard: pressing 1 did not act on ${sizeName} (${before})`);
}

async function checkOutcomePages({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  // outcome beat: after a choice with no report the RESULT screen must show, then CONTINUE advances
  await page.goto(`${PAGE}?seed=42&abs=2&moves=${encodeURIComponent(screens.month.join(";"))}`);
  await page.waitForSelector("#screen .opt");
  await page.keyboard.press("1");
  await page.keyboard.press("Enter");
  await page.waitForSelector("#screen h1");
  const beat = await page.evaluate(() => document.querySelector("#screen h1").textContent);
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, `beat-${sizeName}.png`), fullPage: true });
  if (!/RESULT|FILED/.test(beat)) problems.push(`beat: no outcome page after a choice on ${sizeName} (${beat})`);
  else await checkOutcomePage(page, sizeName, problems, "choice");
  // a bid, then a payslip confirm, each end on the same outcome page
  await page.goto(`${PAGE}?seed=42&abs=2&moves=${encodeURIComponent(screens.bid.join(";"))}`);
  await page.waitForSelector("#screen .bidrow");
  await page.keyboard.press("1");
  await page.keyboard.press("b");
  await checkOutcomePage(page, sizeName, problems, "bid");
  await page.goto(`${PAGE}?seed=42&abs=2&moves=${encodeURIComponent(screens.payslip.join(";"))}`);
  await page.waitForSelector("#screen .order");
  await fillDays(page);
  await page.keyboard.press("Enter");
  await checkOutcomePage(page, sizeName, problems, "days off");
}

async function checkSettingsDefaults({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  // settings: the defaults show as active before anything is touched
  await page.goto(`${PAGE}?seed=42&abs=2&moves=`);
  await page.waitForSelector("#screen .opt");
  await page.keyboard.press("m");
  const act = await page.evaluate(() => [...document.querySelectorAll("#dlg .seg")].map((g) => g.querySelectorAll("button[aria-pressed=true]").length));
  if (!act.length || act.some((n) => n !== 1)) problems.push(`menu: a setting shows no active button on ${sizeName} (${act})`);
  await page.keyboard.press("Escape");
}

async function checkFamily({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  // airline family: picking a non-default family renames the header and the screens after it
  await page.goto(`${PAGE}?seed=42&abs=2&moves=`);
  await page.waitForSelector("#screen .opt");
  await page.keyboard.press("2");
  await page.keyboard.press("Enter");
  await page.waitForSelector("#screen .opt");
  const fam = await page.evaluate(() => ({ sys: document.querySelector("#sys").textContent, body: document.body.innerText, moves: JSON.parse(localStorage.getItem("pilotlife.save")).moves }));
  await page.goto(PAGE);
  await page.waitForSelector("#screen .title");
  const resumed = await page.evaluate(() => document.body.innerText);
  if (!/LUFTHASTIG/i.test(resumed) || /FROUSSE/i.test(resumed)) problems.push(`title: a resumed Lufthastig run is not shown with its family on ${sizeName}`);
  if (!/LUFTHASTIG/.test(fam.sys) || /FROUSSE/i.test(fam.body) || fam.moves.join() !== "fam lufthastig") problems.push(`family: Lufthastig not applied on ${sizeName} (${fam.sys}, ${fam.moves})`);
}

async function checkReportForm({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  if (screens.report) {
    await page.goto(`${PAGE}?seed=${screens.kindSeed.report}&abs=2&moves=${encodeURIComponent(screens.report.join(";"))}`);
    await page.waitForSelector("#screen .form .opt");
    await page.screenshot({ path: path.join(OUT, `form-${sizeName}.png`), fullPage: true });
    await page.keyboard.press("1");
    await page.keyboard.press("Enter");
    await page.waitForSelector(".receipt .stamp");
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (sizeName === "375" && ov > 0) problems.push(`beat-report@375: horizontal overflow ${ov}px`);
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(OUT, `beat-report-${sizeName}.png`), fullPage: true });
  }
}

async function checkPayslip({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  // payslip: picking days off only selects; basket lists items and total; Enter commits the order
  await page.goto(`${PAGE}?seed=42&abs=2&moves=${encodeURIComponent(screens.payslip.join(";"))}`);
  await page.waitForSelector("#screen .order");
  const n0 = screens.payslip.length;
  await fillDays(page);
  if ((await savedN(page)) !== n0) problems.push(`payslip: choosing days off committed at once on ${sizeName}`);
  const shopBtn = await page.$("#screen .item:not([disabled])");
  if (shopBtn) {
    await shopBtn.click();
    if (!/Spending today/.test(await page.innerText("#screen .order"))) problems.push(`payslip: order summary missing on ${sizeName}`);
    if ((await savedN(page)) !== n0) problems.push(`payslip: tapping a shop item bought it at once on ${sizeName}`);
    if (!(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains("item")))) problems.push(`payslip: tapping a shop item dropped focus to the page on ${sizeName}`);
  }
  await page.screenshot({ path: path.join(OUT, `payslip-order-${sizeName}.png`), fullPage: true });
  // no fixed/sticky element may cover a visible button or story text
  {
    const hit = await page.evaluate(() => {
      const fx = [...document.querySelectorAll("body *")].filter((e) => { const p = getComputedStyle(e).position; return (p === "fixed" || p === "sticky") && getComputedStyle(e).pointerEvents !== "none" && !e.hidden && e.getClientRects().length; });
      const over = [];
      for (const y of [0, document.documentElement.scrollHeight]) {
        window.scrollTo(0, y);
        // a bottom bar may cover content mid-page; at the end of the page it must cover none
        for (const f of fx) { if (y === 0 && f.classList.contains("orderbar")) continue; const a = f.getBoundingClientRect(); for (const b of document.querySelectorAll("#screen button,#screen .story")) { if (f.contains(b)) continue; const r = b.getBoundingClientRect(); if (r.width && r.right > a.left && r.left < a.right && r.bottom > a.top && r.top < a.bottom) over.push(f.className || f.id || f.tagName); } }
      }
      window.scrollTo(0, 0);
      return over.length;
    });
    if (hit) problems.push(`overlap: a fixed or sticky element covers content on ${sizeName}`);
  }
  {
    const bar = await page.evaluate(() => { const r = document.querySelector("#screen .orderbar .go").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
    if (!bar) problems.push(`payslip: confirm button not visible without scrolling on ${sizeName}`);
  }
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  if ((await savedN(page)) < n0 + 1) problems.push(`payslip: Enter did not confirm on ${sizeName}`);
  // A result page with lines from several actions labels each line with the action that caused it.
  if (shopBtn) {
    const src = await page.waitForSelector("#screen .receipt .src", { timeout: 3000 }).then((e) => e.innerText(), () => "");
    if (!/^BOUGHT: /.test(src)) problems.push(`payslip result: the bought item's line has no source label on ${sizeName}`);
  }
}

async function checkSplitDays({ page, sizeName, screens, problems }) {
  // two taps on two different picks split the two free days; CONFIRM waits for both, and the result page names the split
  const two = twoDayPayslip(), n0 = two.moves.split(";").length;
  await page.goto(`${PAGE}?seed=${two.seed}&abs=2&moves=${encodeURIComponent(two.moves)}`);
  await page.waitForSelector("#screen .order");
  await page.keyboard.press("2");
  if (!(await page.evaluate(() => document.querySelector("#screen .orderbar .go").disabled))) problems.push(`split: confirm enabled with a free day unplaced on ${sizeName}`);
  await page.keyboard.press("3");
  if (await page.evaluate(() => document.querySelector("#screen .orderbar .go").disabled)) problems.push(`split: confirm locked with every day placed on ${sizeName}`);
  await page.keyboard.press("Enter");
  await page.waitForSelector("#screen .receipt .fine", { state: "attached" });
  const last = await page.evaluate(() => JSON.parse(localStorage.getItem("pilotlife.save")).moves.slice(-1)[0]);
  if (!/^off \w+1\+\w+1$/.test(last)) problems.push(`split: saved move is "${last}" on ${sizeName}`);
  if (!/1x .+ \+ 1x /.test(await page.innerText("#screen"))) problems.push(`split: the result page does not name both picks on ${sizeName}`);
  if ((await savedN(page)) !== n0 + 1) problems.push(`split: move count after confirm on ${sizeName}`);
}

async function checkCurtainsSplit({ page, sizeName, problems }) {
  // a crashing payslip: curtains in the basket end the crash, the pips grow by a day, and a 1+1 split of the new days confirms
  const { seed, moves } = crashingPayslip();
  await page.goto(`${PAGE}?seed=${seed}&abs=2&moves=${encodeURIComponent(moves)}`);
  await page.waitForSelector("#screen .order");
  const free = () => page.evaluate(() => document.querySelector(".freeslots").textContent.length);
  const crash = () => page.evaluate(() => !document.querySelector("#screen .crash").hidden);
  if (!(await crash()) || (await free()) !== 1) { problems.push(`curtains: expected a crash and 1 free day on ${sizeName}`); return; }
  await page.click("#screen .item >> text=Blackout Curtains");
  if (await crash()) problems.push(`curtains: crash line still shown with curtains in the basket on ${sizeName}`);
  if ((await free()) !== 2) problems.push(`curtains: free-day pips did not grow on ${sizeName}`);
  await page.keyboard.press("2"); await page.keyboard.press("3");
  await page.click("#screen .orderbar .go");
  await page.waitForSelector("#screen .receipt .fine", { state: "attached" });
  const last = await page.evaluate(() => JSON.parse(localStorage.getItem("pilotlife.save")).moves.slice(-1)[0]);
  if (!/^off \w+1\+\w+1$/.test(last)) problems.push(`curtains: saved move is "${last}" on ${sizeName}`);
}

async function checkPayslipInRed({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  // a payslip that opens in the red can still be confirmed with an empty basket (r13 H1)
  {
    const red = redPayslip();
    await page.goto(`${PAGE}?seed=${red.seed}&abs=2&moves=${encodeURIComponent(red.moves)}`);
    await page.waitForSelector("#screen .order");
    await fillDays(page);
    if (await page.evaluate(() => document.querySelector("#screen .orderbar .go").disabled)) problems.push(`payslip: confirm locked with negative cash and an empty basket on ${sizeName}`);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    if ((await savedN(page)) !== red.moves.split(";").length + 1) problems.push(`payslip: Enter did not confirm a negative-cash payslip on ${sizeName}`);
  }
}

async function checkEnterOnFocus({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  // M1: Enter on a focused option selects that option; it never commits the previously selected one
  await page.goto(`${PAGE}?seed=42&abs=2&moves=`);
  await page.waitForSelector("#screen .opt");
  const n1 = await savedN(page);
  await page.click("#screen .opt >> nth=0");
  await page.keyboard.press("Tab");
  const focusedTitle = await page.evaluate(() => document.activeElement.textContent);
  await page.keyboard.press("Enter");
  if ((await savedN(page)) !== n1) problems.push(`enter: Enter on a focused option committed on ${sizeName}`);
  if (!(await page.evaluate((t) => document.activeElement.textContent === t && document.activeElement.getAttribute("aria-pressed") === "true", focusedTitle))) problems.push(`enter: Enter did not select the focused option on ${sizeName}`);
  // M2: Enter on a focused bid line adds that line instead of submitting
  await page.goto(`${PAGE}?seed=42&abs=2&moves=${encodeURIComponent(screens.bid.join(";"))}`);
  await page.waitForSelector("#screen .bidrow");
  const n2 = await savedN(page);
  await page.evaluate(() => document.querySelectorAll("#screen .bidrow")[0].focus());
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  if ((await savedN(page)) !== n2) problems.push(`enter: Enter on a bid line submitted the bid on ${sizeName}`);
  if ((await page.evaluate(() => document.querySelectorAll("#screen .bidrow[aria-pressed=true]").length)) !== 2) problems.push(`enter: Enter on bid lines did not add both lines on ${sizeName}`);
}

async function checkExplainers({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  // explainers: closing one by tapping an option does not steal focus, so the next Enter does not reopen it
  await page.goto(`${PAGE}?seed=42&abs=2&moves=${encodeURIComponent(screens.month.join(";"))}`);
  await page.waitForSelector("#screen .opt");
  await page.click("#hdr .gl >> nth=0");
  await page.evaluate(() => { const o = document.querySelector("#screen .opt"); o.focus(); o.click(); });
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  if ((await savedN(page)) !== screens.month.length + 1) problems.push(`gloss: Enter after closing an explainer did not confirm on ${sizeName}`);
  // glossary: no placeholders, and every dotted term in the page resolves
  await page.goto(`${PAGE}?seed=42&abs=2&moves=${encodeURIComponent(screens.month.join(";"))}`);
  await page.waitForSelector("#screen .opt");
  await page.keyboard.press("m");
  await page.click("text=GLOSSARY");
  if (await page.evaluate(() => /PLACEHOLDER/.test(document.getElementById("dlg").innerText) || document.querySelectorAll("#dlg p").length < 60)) problems.push(`gloss: menu glossary incomplete on ${sizeName}`);
  await page.keyboard.press("Escape");
  // tap-to-explain: a header stat opens a note, Escape closes it
  await page.click("#hdr .gl >> nth=0");
  if (!(await page.evaluate(() => !document.getElementById("gloss").hidden && document.getElementById("gloss").innerText.length > 20))) problems.push(`gloss: tapping a stat showed no note on ${sizeName}`);
  await page.screenshot({ path: path.join(OUT, `gloss-${sizeName}.png`) });
  await page.keyboard.press("Escape");
  if (await page.evaluate(() => !document.getElementById("gloss").hidden)) problems.push(`gloss: Escape did not close the note on ${sizeName}`);
  // a cast name chip opens that person's four-line bio, Escape closes it
  await page.goto(`${PAGE}?seed=${screens.kindSeed.cast}&abs=2&moves=${encodeURIComponent(screens.cast.join(";"))}`);
  await page.click("#screen .cast .gl");
  const bio = await page.evaluate(() => ({ open: !document.getElementById("gloss").hidden, lines: document.querySelectorAll("#gloss p").length, title: document.querySelector("#gloss .gt").textContent }));
  if (!bio.open || bio.lines !== 4 || !/^\S.* \(\w+\)$/.test(bio.title)) problems.push(`gloss: cast chip did not open a four-line bio on ${sizeName}: ${JSON.stringify(bio)}`);
  await page.screenshot({ path: path.join(OUT, `cast-bio-${sizeName}.png`) });
  await page.keyboard.press("Escape");
  if (await page.evaluate(() => !document.getElementById("gloss").hidden)) problems.push(`gloss: Escape did not close the bio on ${sizeName}`);
}

async function checkMenu({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  // briefing opens from the menu
  await page.keyboard.press("m");
  await page.click("text=CREW BRIEFING");
  await page.screenshot({ path: path.join(OUT, `briefing-${sizeName}.png`) });
  await page.keyboard.press("Escape");
  // dialog opens with M and closes with Escape
  await page.keyboard.press("m");
  const open = await page.evaluate(() => document.getElementById("dlg").open);
  await page.keyboard.press("Escape");
  const closed = await page.evaluate(() => !document.getElementById("dlg").open);
  if (!open || !closed) problems.push(`menu: M/Esc broken on ${sizeName}`);
}

async function checkPersistence({ page, sizeName, screens, seeds, kinds, rows, problems, dialog }) {
  // reload continues the run
  await page.goto(PAGE);
  await page.waitForSelector("#screen .opt");
  const cont = await page.evaluate(() => /CONTINUE RUN/.test(document.body.innerText));
  if (!cont) problems.push(`persistence: no CONTINUE RUN on ${sizeName}`);
  const stored = () => page.evaluate(() => localStorage.getItem("pilotlife.save") + "|" + localStorage.getItem("pilotlife.meta"));
  const replayUrl = `${PAGE}?seed=${seeds.end}&abs=2&moves=${encodeURIComponent(screens.end.join(";"))}`;
  // a replay link the player declines leaves the save and meta alone
  const kept = await stored();
  dialog.accept = false;
  await page.goto(replayUrl);
  await page.waitForSelector("#screen h1");
  if ((await stored()) !== kept) problems.push(`sandbox: a declined replay link changed the save or meta on ${sizeName}`);
  // an accepted replay replaces the save but earns no run credit
  dialog.accept = true;
  const runs = () => page.evaluate(() => JSON.parse(localStorage.getItem("pilotlife.meta")).runs);
  const runsBefore = await runs();
  await page.goto(replayUrl);
  await page.waitForSelector("#screen h1");
  if ((await runs()) !== runsBefore) problems.push(`sandbox: a replay credited meta.runs on ${sizeName}`);
  if (!(await page.evaluate(() => JSON.parse(localStorage.getItem("pilotlife.save")).sandbox))) problems.push(`sandbox: replay save not flagged on ${sizeName}`);
  // ?unlocked= opens a background for the session only
  await page.goto(`${PAGE}?seed=42&unlocked=dynasty`);
  await page.waitForSelector("#screen h1");
  await page.keyboard.press("m");
  await page.click("text=CREW BRIEFING");
  await page.keyboard.press("Escape");
  if (/dynasty/.test(await page.evaluate(() => localStorage.getItem("pilotlife.meta")))) problems.push(`unlocked: ?unlocked= persisted into meta on ${sizeName}`);
  // corrupt or stale storage falls back to a clean title screen
  await page.evaluate(() => { localStorage.setItem("pilotlife.meta", '{"unlocked":"x","best":"?"}'); localStorage.setItem("pilotlife.settings", '{"abs":5,"speed":"zzz","theme":9}'); localStorage.setItem("pilotlife.save", '{"seed":"1","abs":9,"moves":"nope"}'); });
  await page.goto(PAGE);
  await page.waitForSelector("#seedIn");
  if (await page.evaluate(() => /CONTINUE RUN/.test(document.body.innerText))) problems.push(`storage: a stale save was offered on ${sizeName}`);
  // a save from another version (here: one that no longer replays) is dropped without naming its family, and an old replay link fails without a crash
  await page.evaluate(() => localStorage.setItem("pilotlife.save", JSON.stringify({ v: 2, seed: "1", abs: 2, moves: ["fam lufthastig", "bg nope"], sandbox: false })));
  await page.goto(PAGE);
  await page.waitForSelector("#seedIn");
  const stale = await page.evaluate(() => ({ cont: /CONTINUE RUN/.test(document.body.innerText), sys: document.querySelector("#sys").textContent, kept: localStorage.getItem("pilotlife.save") }));
  if (stale.cont || stale.sys !== "CREW SCHEDULING" || stale.kept) problems.push(`storage: a stale save leaked its family or stayed on ${sizeName} (${JSON.stringify(stale)})`);
  await page.evaluate(() => localStorage.setItem("pilotlife.save", JSON.stringify({ v: 2, seed: "1", abs: 2, moves: ["fam lufthastig"], sandbox: false })));
  const dialogsBefore = dialog.count;
  await page.goto(`${PAGE}?seed=1&abs=2&moves=${encodeURIComponent("bg nope;trait nope")}`);
  await page.waitForSelector("#seedIn");
  if (dialog.count !== dialogsBefore) problems.push(`replay: a link asked to replace a stale save on ${sizeName}`);
  if (!(await page.evaluate(() => /REPLAY FAILED/.test(document.body.innerText)))) problems.push(`replay: an unplayable link did not fail gracefully on ${sizeName}`);
  await page.fill("#seedIn", "7");
  await page.press("#seedIn", "Enter");
  await page.waitForSelector("#screen .opt");
  if (await page.evaluate(() => /ERROR/.test(document.body.innerText))) problems.push(`storage: corrupt settings broke a new run on ${sizeName}`);
}

// analytics: live actions send the documented events with the right shape; resuming and replay links send none
async function checkAnalytics(browser, { screens, seeds, problems, consoleErrors }) {
  const { ctx, page } = await newPage(browser, { width: 390, height: 844 }, { storage: { meta: META, settings: { speed: "instant", print: "off" } }, onlyIfNew: true, umami: true });
  const sent = () => page.evaluate(() => (window.__t || []).map(([n, d]) => n + ":" + JSON.stringify(d)));
  await page.goto(PAGE);
  await page.waitForSelector("#seedIn");
  await page.click('[data-key="n"]');
  await page.waitForSelector("#screen .opt");
  for (const k of ["1", "1", "1"]) { await page.keyboard.press(k); await page.keyboard.press("Enter"); await page.waitForTimeout(80); }
  await page.waitForSelector("#screen .bidrow");
  await page.keyboard.press("1"); await page.keyboard.press("b");
  await page.waitForSelector("#screen .receipt .fine", { state: "attached" });
  await page.keyboard.press("Enter");
  await page.waitForSelector("#screen .opt", { timeout: 4000 }).catch(async () => { throw new Error("analytics probe stuck on: " + (await page.innerText("#screen")).slice(0, 300)); });
  await page.keyboard.press("1"); await page.keyboard.press("Enter");
  await page.waitForSelector("#screen .receipt .fine", { state: "attached" });
  await page.keyboard.press("Enter");
  await page.waitForSelector("#hdr .gl", { state: "visible" });
  await page.click("#hdr .gl >> nth=0");
  const got = await page.evaluate(() => window.__t || []);
  const names = got.map((x) => x[0]), by = (n) => (got.find((x) => x[0] === n) || [])[1] || {};
  if (!["run_start", "stage", "event_choice", "gloss_tap"].every((n) => names.includes(n))) problems.push(`analytics: missing events (${names})`);
  if (typeof by("run_start").family !== "string" || typeof by("run_start").background !== "string") problems.push("analytics: run_start has the wrong shape");
  if (by("stage").stage !== 1 || by("stage").roster !== 1) problems.push("analytics: stage has the wrong shape");
  if (typeof by("event_choice").event !== "string" || !Number.isInteger(by("event_choice").choice)) problems.push("analytics: event_choice has the wrong shape");
  if (typeof by("gloss_tap").term !== "string") problems.push("analytics: gloss_tap has the wrong shape");
  if (JSON.stringify(got).match(/seed/i)) problems.push("analytics: an event carries the seed");
  const before = (await sent()).length;
  await page.goto(PAGE);
  await page.waitForSelector("#screen .opt");
  await page.keyboard.press("c");
  await page.waitForSelector("#hdr");
  const resumed = (await sent()).length;
  await page.goto(`${PAGE}?seed=42&abs=2&moves=${encodeURIComponent(screens.month.join(";"))}`);
  await page.waitForSelector("#screen .opt");
  await page.click("#hdr .gl >> nth=0");
  await page.keyboard.press("Escape");
  const replayed = await page.evaluate(() => (window.__t || []).length);
  if (resumed !== 0 || replayed !== 0) problems.push(`analytics: events fired on resume (${resumed}) or in a replay sandbox (${replayed})`);
  // a Gulf Returnee starts at stage 2 on the background pick and still sends one stage event, when setup ends
  await page.goto(`${PAGE}?unlocked=gulfreturnee`);
  await page.waitForSelector("#seedIn");
  await page.click('[data-key="n"]');
  await page.waitForSelector("#screen .opt");
  await page.keyboard.press("1"); await page.keyboard.press("Enter"); await page.waitForTimeout(80);
  await page.click("#screen .opt >> text=Gulf Returnee"); await page.keyboard.press("Enter"); await page.waitForTimeout(80);
  await page.keyboard.press("1"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => /^AMBITION/.test(document.querySelector("#screen").innerText)).catch(async () => { throw new Error("gulf probe stuck on: " + (await page.innerText("#screen")).slice(0, 400)); });
  const stages = (await sent()).filter((x) => x.startsWith("stage:"));
  if (stages.length !== 1 || !/"stage":2/.test(stages[0])) problems.push(`analytics: a Gulf Returnee start sent ${JSON.stringify(stages)}`);
  // a run that ends sends run_end once; the same ending replayed from a link sends nothing
  const kind = ["fail", "end"].find((k) => screens[k] && /^c \d+$/.test(screens[k].at(-1)));
  if (kind) {
    const moves = screens[kind], seed = screens.kindSeed[kind];
    await page.goto(`${PAGE}?seed=${seed}&abs=2&moves=${encodeURIComponent(moves.join(";"))}`);
    await page.waitForSelector("#screen .pass");
    if ((await sent()).some((x) => x.startsWith("run_end:"))) problems.push("analytics: a replayed ending sent run_end");
    await page.evaluate(([sd, mv]) => { window.__t = []; localStorage.setItem("pilotlife.save", JSON.stringify({ v: 5, seed: sd, abs: 2, moves: mv, sandbox: false })); }, [seed, moves.slice(0, -1)]);
    await page.goto(PAGE);
    await page.waitForSelector("#screen .opt");
    await page.keyboard.press("c");
    await page.waitForSelector("#hdr");
    await page.keyboard.press(moves.at(-1).slice(2)); await page.keyboard.press("Enter");
    await page.waitForSelector("#screen .receipt .fine", { state: "attached" }); await page.keyboard.press("Enter");
    await page.waitForSelector("#screen .pass");
    const ends = (await sent()).filter((x) => x.startsWith("run_end:"));
    if (ends.length !== 1) problems.push(`analytics: a live ending sent run_end ${ends.length} times`);
  }
  await ctx.close();
}

// the end screen at 390px, with the longest stamp a first finish can add (the unlock list) and a long typed seed, must not overflow
async function checkTitleAndEndScreens(browser, { screens, seeds, problems, consoleErrors }) {
  const { ctx, page } = await newPage(browser, { width: 390, height: 844 }, { storage: { meta: META }, errors: consoleErrors, tag: "390" });
  // the title has no airline until one is picked
  await page.goto(PAGE);
  await page.waitForSelector("#screen .title");
  const neutral = await page.evaluate(() => ({ body: document.body.innerText, sys: document.querySelector("#sys").textContent }));
  if (/frousse|lufthastig|errways|courage/i.test(neutral.body) || neutral.sys !== "CREW SCHEDULING") problems.push(`title: airline branding before a pick (${neutral.sys})`);
  // a save made at the family step has no airline yet, so its title stays neutral; one with a pick shows that airline
  for (const [moves, branded] of [[[], false], [["fam lufthastig"], true]]) {
    await page.evaluate((m) => localStorage.setItem("pilotlife.save", JSON.stringify({ v: 5, seed: "1", abs: 2, moves: m, sandbox: false })), moves);
    await page.goto(PAGE);
    await page.waitForSelector("#screen .title");
    const t = await page.evaluate(() => ({ body: document.body.innerText, sys: document.querySelector("#sys").textContent }));
    if (/frousse|lufthastig|errways|courage/i.test(t.body + t.sys) !== branded) problems.push(`title: a save with moves [${moves}] ${branded ? "lost" : "showed"} its airline (${t.sys})`);
  }
  await page.evaluate(() => localStorage.removeItem("pilotlife.save"));
  for (const kind of ["end", "fail"]) {
    if (!screens[kind]) continue;
    await page.goto(`${PAGE}?seed=${screens.kindSeed[kind]}&abs=2&moves=${encodeURIComponent(screens[kind].join(";"))}`);
    await page.waitForSelector("#screen .pass", { timeout: 3000 }).catch(() => { throw new Error(`end screen did not render for ${kind}: ${screens[kind].length} moves`); });
    await page.evaluate(() => { const p = document.createElement("p"); p.className = "stamp ok sm"; p.textContent = "UNLOCKED: Second career, Instructor, Military, Bonded"; document.querySelector("#screen .pass .main").append(p); document.querySelector("#hdr .pos").textContent = "British Errways Captain, long haul (retired age 65)"; document.querySelector("#screen .pass .seed").textContent = "a-very-long-custom-seed-typed-by-a-player-0123456789"; });
    const o = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, menu: document.querySelector("#btnMenu").getBoundingClientRect().right <= innerWidth }));
    if (o.over > 0 || !o.menu) problems.push(`${kind}@390: end screen overflows by ${o.over}px (menu visible: ${o.menu})`);
  }
  await ctx.close();
}

// the line printer at 375px: a Normal bid feeds out over time and ends stamped, SKIP jumps to the end, Off prints at once,
// reduced motion still prints, an event result and a payslip result print too, and the PRINTING row persists
async function checkPrinter(browser, { screens, problems, consoleErrors }) {
  const vp = { width: 375, height: 740 };
  const feedH = (page) => page.evaluate(() => document.querySelector("#screen .feed").getBoundingClientRect().height);
  const state = (page) => page.evaluate(() => ({ h1: document.querySelector("#screen h1").textContent, btn: document.querySelector('#screen [data-key="enter"]').textContent,
    stamps: [...document.querySelectorAll("#screen .feed .stamp")].map((s) => s.textContent), checking: /CHECKING/.test(document.querySelector("#screen .feed").textContent),
    full: !document.querySelector("#screen .feed").style.height, focus: !!(document.activeElement && document.activeElement.closest("#screen")), overflow: document.documentElement.scrollWidth - innerWidth }));
  const finished = (page) => page.waitForFunction(() => /CONTINUE/.test(document.querySelector('#screen [data-key="enter"]').textContent), null, { timeout: 8000 });
  const open = (print, reducedMotion = "no-preference") => newPage(browser, vp, { storage: { meta: META, settings: { ...SETTINGS, print } }, reducedMotion, errors: consoleErrors, tag: `printer-${print}-${reducedMotion}` });
  const bid = async (page) => {
    const slip = termSlip();
    await page.goto(`${PAGE}?seed=${slip.seed}&abs=2&moves=${encodeURIComponent(slip.moves.join(";"))}`);
    await page.waitForSelector("#screen .bidrow");
    for (const k of ["1", "2", "3", "b"]) await page.keyboard.press(k);
    await page.waitForSelector("#screen .prt");
  };
  // the paper grows while it prints, the result keeps the outcome page's rules, and it ends stamped within the Normal bid budget
  const grows = async (page, at) => {
    await page.waitForTimeout(300); const a = await feedH(page);
    await page.waitForTimeout(900); const b = await feedH(page);
    if (!(b > a)) problems.push(`printer(${at}): the paper did not feed (${a} then ${b} px)`);
  };
  {
    const { ctx, page } = await open("normal");
    await page.addInitScript(() => addEventListener("DOMContentLoaded", () => {
      const n = document.querySelector("#live"); window.said = [];
      new MutationObserver(() => n.textContent && window.said.push(n.textContent)).observe(n, { childList: true, characterData: true, subtree: true });
    }));
    await bid(page);
    const t0 = Date.now();
    await grows(page, "normal bid");
    if (!(await page.evaluate(() => document.querySelector("#screen .receipt").inert))) problems.push("printer(a11y): the paper is readable while it prints");
    await page.screenshot({ path: path.join(OUT, "printer-mid-375.png") });
    const mid = await state(page);
    if (!/SKIP/.test(mid.btn)) problems.push(`printer(normal bid): no SKIP while printing (${mid.btn})`);
    if (mid.overflow > 0) problems.push(`printer(normal bid): horizontal overflow ${mid.overflow}px`);
    await finished(page);
    const took = Date.now() - t0;
    if (took > 6500) problems.push(`printer(normal bid): took ${took} ms, over the 6 s budget`);
    const end = await state(page);
    if (!end.stamps.some((s) => /^AWARDED/.test(s)) || end.checking || !end.full) problems.push(`printer(normal bid): the finished slip is not complete (${JSON.stringify(end)})`);
    const wrapped = await page.evaluate(() => [...document.querySelectorAll("#screen .rrow")].filter((r) => r.lastElementChild.getBoundingClientRect().top >= r.firstElementChild.getBoundingClientRect().bottom).map((r) => r.textContent));
    if (wrapped.length) problems.push(`printer(normal bid): a stamp wrapped under its line name: ${wrapped.join(" | ")}`);
    // a screen reader hears the result once from the live region, which then empties, and can reread the finished paper with its terms
    await page.waitForTimeout(1100);
    const sr = await page.evaluate(() => {
      const paper = document.querySelector("#screen .receipt");
      return { said: window.said.filter((t) => t.startsWith("Result:")).length, left: document.querySelector("#live").textContent, hidden: paper.inert || !!paper.closest("[aria-hidden=true]"),
        terms: paper.querySelectorAll(".gl").length, focusable: paper.querySelectorAll(".gl[tabindex]").length };
    });
    if (sr.said !== 1 || sr.left) problems.push(`printer(a11y): the result was announced ${sr.said} times and the live region still holds "${sr.left}"`);
    if (sr.hidden || !sr.terms || sr.focusable !== sr.terms) problems.push(`printer(a11y): the finished paper is not readable (${JSON.stringify(sr)})`);
    await page.screenshot({ path: path.join(OUT, "printer-done-375.png"), fullPage: true });
    await checkOutcomePage(page, "375", problems, "printed bid");
    await ctx.close();
  }
  // SKIP jumps to the finished slip, the next Enter continues
  {
    const { ctx, page } = await open("normal");
    await bid(page);
    await page.waitForTimeout(300);
    await page.keyboard.press("Enter");
    const s = await state(page);
    if (!/RESULT/.test(s.h1) || !/CONTINUE/.test(s.btn) || !s.full || s.checking || !s.stamps.some((x) => /^AWARDED/.test(x))) problems.push(`printer(skip): did not stop on the finished slip (${JSON.stringify(s)})`);
    if (!s.focus) problems.push("printer(skip): focus left the screen");
    await page.keyboard.press("Enter");
    if (await page.evaluate(() => /RESULT/.test(document.querySelector("#screen h1").textContent))) problems.push("printer(skip): the second Enter did not continue");
    await ctx.close();
  }
  // a tap on the printing paper finishes it, inert or not
  {
    const { ctx, page } = await open("normal");
    await bid(page);
    await page.waitForTimeout(300);
    const box = await page.locator("#screen .feed").boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + Math.min(20, box.height / 2));
    if (!/CONTINUE/.test((await state(page)).btn)) problems.push("printer(tap): a tap on the printing slip did not finish it");
    await ctx.close();
  }
  // opening the menu mid-print finishes the slip first, so nothing prints under the menu
  {
    const { ctx, page } = await open("normal");
    await bid(page);
    await page.waitForTimeout(300);
    await page.keyboard.press("m");
    const s = await state(page);
    const menuOpen = await page.evaluate(() => document.querySelector("#dlg").open);
    if (!menuOpen || !/CONTINUE/.test(s.btn) || !s.full || s.checking || !s.stamps.some((x) => /^AWARDED/.test(x))) problems.push(`printer(menu): the menu opened over an unfinished slip (${JSON.stringify({ menuOpen, ...s })})`);
    await ctx.close();
  }
  // Off: the finished slip at once, stamps without the slam
  {
    const { ctx, page } = await open("off");
    await bid(page);
    const s = await state(page);
    if (!/CONTINUE/.test(s.btn) || !s.full || !s.stamps.some((x) => /^AWARDED/.test(x))) problems.push(`printer(off): the slip did not appear finished at once (${JSON.stringify(s)})`);
    if (await page.evaluate(() => !!document.querySelector("#screen .stampin"))) problems.push("printer(off): a stamp still slammed in");
    await ctx.close();
  }
  // reduced motion still prints at Normal, stamp slam included
  {
    const { ctx, page } = await open("normal", "reduce");
    await bid(page);
    await grows(page, "reduced motion");
    await finished(page);
    if (!(await page.evaluate(() => [...document.querySelectorAll("#screen .stampin")].some((s) => getComputedStyle(s).animationName !== "none")))) problems.push("printer(reduced motion): the stamps did not animate");
    await ctx.close();
  }
  // an event choice and a payslip confirm print their results too
  {
    const { ctx, page } = await open("normal");
    for (const [what, moves, ready] of [["event", screens.month, "#screen .opt"], ["payslip", screens.payslip, "#screen .order"]]) {
      await page.goto(`${PAGE}?seed=42&abs=2&moves=${encodeURIComponent(moves.join(";"))}`);
      await page.waitForSelector(ready);
      if (what === "event") {
        // the event text is typed in aria-hidden, so its announcement stays in the live region for a screen reader to reread
        await page.waitForTimeout(1500);
        if (!(await page.evaluate(() => document.querySelector("#live").textContent.trim()))) problems.push("printer(a11y): the event announcement left the live region");
      }
      await fillDays(page); await page.keyboard.press("Enter");
      await page.waitForSelector("#screen .prt");
      await page.waitForTimeout(150);
      const printing = await page.evaluate(() => !!document.querySelector("#screen .printer.on"));
      if (!printing) problems.push(`printer(${what}): the result did not print`);
      await page.screenshot({ path: path.join(OUT, `printer-${what}-mid-375.png`) });
      const t0 = Date.now();
      if (what === "event") {
        // the verdict stamp lands inside the fed paper, not clipped below its edge
        await page.waitForFunction(() => document.querySelector("#screen .stampbox .stamp"), null, { polling: "raf", timeout: 4000 });
        const cut = await page.evaluate(() => document.querySelector("#screen .stampbox").getBoundingClientRect().bottom - document.querySelector("#screen .feed").getBoundingClientRect().bottom);
        if (cut > 0) problems.push(`printer(event): the landed stamp is cut off ${Math.round(cut)}px below the paper`);
      }
      await finished(page);
      if (Date.now() - t0 > 3500) problems.push(`printer(${what}): took over 3 s`);
      if (what === "event") {
        const v = await page.evaluate(() => { const box = document.querySelector("#screen .stampbox"); return { text: box.textContent, hidden: !!box.closest("[aria-hidden=true]") || !!box.closest("[inert]") }; });
        if (!v.text || v.hidden) problems.push(`printer(a11y): the finished paper hides its verdict stamp (${JSON.stringify(v)})`);
      }
    }
    await ctx.close();
  }
  // the PRINTING row offers Normal, Fast and Off, starts on Normal, and keeps a change
  {
    const { ctx, page } = await newPage(browser, vp, { storage: { meta: META }, onlyIfNew: true, errors: consoleErrors, tag: "printer-menu" });
    await page.goto(PAGE);
    await page.waitForSelector("#seedIn");
    const row = () => page.evaluate(() => [...document.querySelectorAll('#dlg [aria-label="PRINTING"] button')].map((b) => b.textContent + (b.getAttribute("aria-pressed") === "true" ? "*" : "")).join(","));
    await page.keyboard.press("m");
    const before = await row();
    if (before !== "Normal*,Fast,Off") problems.push(`printer(menu): PRINTING row is ${before}`);
    await page.click('#dlg [aria-label="PRINTING"] >> text=Fast');
    await page.goto(PAGE);
    await page.waitForSelector("#seedIn");
    await page.keyboard.press("m");
    const after = await row();
    if (after !== "Normal,Fast*,Off") problems.push(`printer(menu): Fast did not persist (${after})`);
    await ctx.close();
  }
}

(async () => {
  const { chromium } = loadPlaywright();
  fs.mkdirSync(OUT, { recursive: true });
  const { screens, seeds } = plan();
  const kinds = ["setup-family", "setup-background", "setup-trait", "bid", "month", "outcome", "report", "payslip", "ambition", "skip", "skip-event", "crossroads", "apply", "warning", "alert-hi", "alert3", "end", "fail"]
    .filter((k) => screens[k]);
  const browser = await chromium.launch();
  const rows = [], problems = [];
  const consoleErrors = [];
  for (const [sizeName, vp] of SIZES) {
    const { ctx, page, dialog } = await newPage(browser, vp, { storage: { meta: META, settings: SETTINGS }, reducedMotion: "no-preference", errors: consoleErrors, tag: sizeName });
    const env = { page, sizeName, screens, seeds, kinds, rows, problems, dialog, consoleErrors };
    await checkEveryScreen(env);
    await checkKeyboardPath(env);
    await checkOutcomePages(env);
    await checkSettingsDefaults(env);
    await checkFamily(env);
    await checkReportForm(env);
    await checkPayslip(env);
    await checkPayslipInRed(env);
    await checkSplitDays(env);
    await checkCurtainsSplit(env);
    await checkEnterOnFocus(env);
    await checkExplainers(env);
    await checkMenu(env);
    await checkPersistence(env);
    await ctx.close();
  }
  const shared = { screens, seeds, problems, consoleErrors };
  await checkAnalytics(browser, shared);
  await checkTitleAndEndScreens(browser, shared);
  await checkPrinter(browser, shared);
  await browser.close();
  const bad = rows.filter((r) => r.focus !== "ok").length;
  const lines = [
    `ui-check: ${rows.length} page loads (${kinds.length + 1} screens x ${SIZES.length} widths), screenshots in ${OUT}`,
    `screens: title, ${kinds.join(", ")}`,
    `console errors: ${consoleErrors.length}${consoleErrors.length ? " | " + consoleErrors.slice(0, 3).join(" | ") : ""}`,
    `overflow@375: ${rows.filter((r) => r.sizeName === "375" && r.overflow > 0).length} screens; unnamed controls: ${rows.reduce((a, r) => a + r.unnamed, 0)}; focus not ok: ${bad}`,
    `tap targets under 30px tall: ${rows.reduce((a, r) => a + r.small, 0)}`,
    ...problems.slice(0, 10).map((p) => "PROBLEM " + p),
    problems.length || consoleErrors.length ? "RESULT: FAIL" : "RESULT: PASS",
  ];
  console.log(lines.slice(0, 20).join("\n"));
  process.exit(problems.length || consoleErrors.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
