#!/usr/bin/env node
"use strict";
// UI check, not a gameplay test. Run: node pilot-life-v2/ui-check.js [--out DIR]
// Screenshots each screen at 375px and 1280px, runs basic a11y checks, and plays one run by clicking.
// Needs Playwright: `require("playwright")`, else the npx cache (~/.npm/_npx/*/node_modules/playwright).
const fs = require("fs"), path = require("path"), os = require("os");
const { createEngine } = require("./engine.js");
const CONTENT = require("./content/index.js"), E = createEngine(CONTENT);

const OUT = (process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : path.join(__dirname, "../context/notes/2026-12-26-pilot-life-v2/ui"));
const VER = require("fs").readFileSync(path.join(__dirname, "index.html"), "utf8").match(/ui\.js\?v=(\w+)/)[1];
const URL0 = "file://" + path.join(__dirname, "index.html");
const SIZES = [{ name: "375", width: 375, height: 800 }, { name: "1280", width: 1280, height: 900 }];

function loadPlaywright() {
  try { return require("playwright"); } catch (e) { }
  const root = path.join(os.homedir(), ".npm/_npx");
  for (const d of fs.existsSync(root) ? fs.readdirSync(root) : []) { try { return require(path.join(root, d, "node_modules/playwright")); } catch (e) { } }
  throw new Error("Playwright not found: npx --yes playwright@latest install chromium");
}

const SCENARIOS = {
  "setup-background": (v) => v.screen.kind === "setup" && v.screen.step === "background",
  "setup-home": (v) => v.screen.kind === "setup" && v.screen.step === "home",
  "bid": (v) => v.screen.kind === "bid",
  "card-locked": (v) => v.screen.kind === "card" && v.screen.options.some((o) => o.locked) && v.screen.cast,
  "card-home": (v) => v.screen.kind === "card" && v.screen.beat === "home" && v.screen.beatsDone.length === 4,
  "card-perk": (v) => v.screen.kind === "card" && v.header.meters.some((m) => m.perk) && v.outcome.length + v.beats.length > 1,
  "card-out": (v) => v.screen.kind === "card" && v.header.meters.some((m) => m.out),
  "crossroads": (v) => v.screen.kind === "crossroads",
  "card-danger": (v) => v.screen.kind === "card" && v.screen.options.some((o) => o.danger),
  "card-retire": (v) => v.screen.kind === "card" && v.screen.options.some((o) => o.ends === "retire"),
  "check": (v) => v.screen.kind === "check" && v.screen.step === 2,
  "end-retired": (v) => v.screen.kind === "end" && v.screen.cause === "retired",
  "end-early": (v) => v.screen.kind === "end" && v.screen.cause !== "retired",
  "result": (v, s) => v.screen.kind === "card" && (({ outcome, beats }) => outcome.length && beats.length)(E.getView(E.act(s, firstChoice(v)).state)),
  "result-bid": (v) => v.screen.kind === "bid",
  "strip-short": (v, s) => v.screen.kind === "card" && s.roster.route === "short" && v.screen.beat === "return",
  "result-long": (v, s) => v.screen.kind === "card" && s.roster.route === "long" && E.getView(E.act(s, firstChoice(v)).state).beatOf.includes("ground"),
  "setup-picked": (v) => v.screen.kind === "setup" && v.screen.step === "background",
  "trip-ends": (v, s) => v.screen.kind === "card" && v.screen.options.some((o) => !o.locked) && !!E.getView(E.act(s, firstChoice(v)).state).tripEnd,
  "setup-mode": (v) => v.screen.kind === "setup" && v.screen.step === "background",
  "strip-full": (v) => v.screen.kind === "card" && v.screen.beat === "ground" && v.screen.beatsDone.length === 2,
  "result-keys": (v, s) => SCENARIOS.result(v, s) && !E.getView(E.act(s, firstChoice(v)).state).tripEnd,
  "result-print": (v, s) => SCENARIOS.result(v, s),
  "card-risk": (v) => v.screen.kind === "card" && v.screen.options.some((o) => o.risk && !o.locked),
  "result-risk-hit": (v, s) => riskRolls(v, s) === true,
  "result-risk-miss": (v, s) => riskRolls(v, s) === false,
  "result-crossroads": (v) => v.screen.kind === "crossroads" && !v.screen.options.find((o) => !o.locked).check,
  "result-check": (v, s) => v.screen.kind === "check" && v.screen.step === 3 && careerResetWithoutBigLoss(v, E.getView(E.act(s, firstChoice(v)).state)),
  "card-luck": (v) => v.screen.kind === "card" && v.screen.options.some((o) => o.risk && o.risk.good && !o.locked),
  "result-luck-hit": (v, s) => riskRolls(v, s, true) === true,
  "result-luck-miss": (v, s) => riskRolls(v, s, true) === false,
  "card-prop": (v) => v.screen.kind === "card" && v.screen.cast && v.screen.cast.prop,
};
// What a card's first open risk option rolls when picked: true (it bites), false (close call), or null (no such option).
const riskRolls = (v, s, good = false) => {
  const o = v.screen.kind === "card" && v.screen.options.find((x) => x.risk && !!x.risk.good === good && !x.locked);
  return o ? E.getView(E.act(s, { t: "choose", i: o.i }).state).risk.hit : null;
};
// Scenarios played with a print setting other than "off".
const PRINT = { "result-print": "normal" };
// Scenarios played in a mode other than the default.
const MODE = { "setup-mode": "full", "strip-full": "full" };
// Result scenarios open on the screen before the choice; these clicks make it, the same way the player would.
/** A check result that resets CAREER and loses no balance meter past the big-loss size (a failed check's -15 MORALE rightly shakes the header). */
const careerResetWithoutBigLoss = (v, r) => !!r.careerReset && !r.header.meters.some((m) => m.id !== "career" && v.header.meters.find((b) => b.id === m.id).value - m.value > CONTENT.tuning.dots[1]);
const firstChoice = (v) => v.actions.find((a) => a.t === "choose" && !v.screen.options.find((o) => o.i === a.i).locked);
/** Clicks the first open choice on every screen until the end screen shows. */
async function playToEnd(page) {
  for (let n = 0; n < 400 && !(await page.$(".pass")); n++) {
    if (await page.$("#cont")) { await page.click("#cont"); continue; }
    if (await page.$("#confirm")) {
      if (await page.$("[aria-labelledby=g-route]")) await submitBid(page);
      else { await page.click("#screen .opt"); await page.click("#confirm"); }
      continue;
    }
    await page.click("#screen .opt:not(.locked)");
  }
}
async function submitBid(page) { await page.click("#screen [aria-labelledby=g-route] [data-id]"); await page.click("#screen [aria-labelledby=g-priority] [data-id]"); await page.click("#confirm"); }
const clickOption = (page) => page.click("#screen .opt:not(.locked)");
const clickRisk = (page) => page.click("#screen .opt:has(.risk:not(.luck)):not(.locked)");
const clickLuck = (page) => page.click("#screen .opt:has(.risk.luck):not(.locked)");
const CLICKS = { "setup-picked": (page) => page.click("#screen .opt >> nth=2"), "trip-ends": async (page, size) => {
    await clickOption(page); await page.waitForSelector("#cont");
    if (/TRIP ENDS/.test(await page.textContent(".receipt"))) bad("trip-ends: the result slip still lists trip-end changes");
    await page.screenshot({ path: path.join(OUT, `trip-ends-slip-${size.name}.png`), fullPage: true });
    await page.click("#cont");
  }, "result-risk-hit": clickRisk, "result-risk-miss": clickRisk, "result-crossroads": clickOption, "result-check": clickOption, "result-luck-hit": clickLuck, "result-luck-miss": clickLuck, "result": clickOption, "result-keys": clickOption, "result-print": clickOption, "result-long": clickOption, "result-bid": submitBid };
// Long haul needs the A350 move at a crossroads, which random play rarely survives to: steer toward it and away from danger.
const towardLong = (v) => {
  const opt = (a) => v.screen.options.find((o) => o.i === a.i);
  const prefer = v.screen.kind === "bid" ? v.actions.filter((a) => a.route === "long")
    : v.screen.kind === "crossroads" ? v.actions.filter((a) => /A350/.test(opt(a).label))
    : v.actions.filter((a) => a.t === "choose" && !opt(a).danger);
  return prefer.length ? prefer : v.actions;
};
// The ground-job and union cards need a meter at 88 or more, which random play seldom holds: steer with the sim's lifeFirst policy.
const towardPeak = (v, s, rnd) => (s.phase.kind === "setup" ? v.actions : [require("./sim.js").POLICIES.lifeFirst.pick(v, v.actions, { content: CONTENT, state: s, rnd })]);
const STEER = { "result-long": towardLong, "card-retire": towardPeak };
function find(want, steer = (v) => v.actions, mode) {
  for (let k = 1; k < 400; k++) {
    let s = E.newGame("ui" + k, { absurdity: 2, mode }), x = k * 7919, mv = [];
    const rr = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let n = 0; n < 300; n++) {
      const v = E.getView(s);
      if (want(v, s)) return { seed: "ui" + k, mode: s.mode, moves: mv };
      if (v.screen.kind === "end") break;
      const acts = steer(v, s, rr), a = acts[Math.floor(rr() * acts.length)];
      mv.push(E.formatMove(a)); s = E.act(s, a).state;
    }
  }
  throw new Error("no scenario found");
}

/** A visit opens on the title screen; its first entry is CONTINUE for a saved run with moves, else NEW GAME onto a fresh run's setup. */
async function enterFromTitle(page, name, saved) {
  await page.waitForSelector("#screen .menu");
  const first = await page.textContent("#screen .menu .opt .t");
  if (first !== (saved ? "CONTINUE" : "NEW GAME")) bad(`${name}: the title screen's first entry is ${first}`);
  await page.click("#screen .menu .opt >> nth=0");
  await page.waitForSelector("#hdr:not([hidden])");
}

async function titleChecks(ctx, size) {
  const mid = find(SCENARIOS["card-perk"]), page = await ctx.newPage(), label = `title@${size.name}`;
  await page.addInitScript(([v, s]) => {
    localStorage.setItem("pilotlife2.save", JSON.stringify({ v, seed: s.seed, absurdity: 2, mode: s.mode, moves: s.moves }));
    localStorage.setItem("pilotlife2.endorsements", JSON.stringify({ careers: 3, earned: [], tally: { "ending:grounded_wrong_thursday": 1, "ending:retired_lifer": 1 } }));
    localStorage.setItem("pilotlife2.best", "24");
  }, [VER, mid]);
  await page.goto(URL0);
  await page.waitForSelector("#screen .menu");
  const r = await page.evaluate(() => ({ menu: [...document.querySelectorAll("#screen .menu .opt .t")].map((e) => e.textContent), hdr: document.querySelector("#hdr").hidden, menuBtn: document.querySelector("#btnMenu").hidden, stats: document.querySelector("#screen .stats")?.textContent, art: document.querySelector(".cover img").naturalWidth, focus: document.activeElement?.id }));
  if (r.menu.join() !== "CONTINUE,NEW GAME,HOW TO PLAY,ENDORSEMENTS,SETTINGS,ABOUT") bad(`${label}: menu is ${r.menu.join()}`);
  if (!r.hdr || !r.menuBtn) bad(`${label}: the status header or the top-bar MENU shows on the title screen`);
  if (!/^BEST 24 · ENDINGS 1 OF \d+ · CAREERS 3$/.test(r.stats || "")) bad(`${label}: stats line reads "${r.stats}"`);
  if (!r.art) bad(`${label}: the cover art did not load`);
  if (r.focus !== "ttl") bad(`${label}: focus is not on the title heading`);
  await page.screenshot({ path: path.join(OUT, `title-${size.name}.png`), fullPage: true });
  await pageChecks(page, label);
  for (const [n, want] of [["3", "HOW TO PLAY"], ["5", "SETTINGS"], ["6", "ABOUT"], ["4", "ENDORSEMENTS"]]) {
    await page.keyboard.press(n);
    const t = await page.waitForSelector("#dlg[open]", { timeout: 2000 }).then(() => page.textContent("#dlgT"), () => "");
    if (!t.startsWith(want)) bad(`${label}: key ${n} opened "${t}", not ${want}`);
    if (n === "5") {
      await page.click("#dlg [data-print=fast]");
      const set = await page.evaluate(() => [JSON.parse(localStorage.getItem("pilotlife2.settings")).print, document.querySelector("#dlg [data-print=fast]").getAttribute("aria-pressed")]);
      if (set.join() !== "fast,true") bad(`${label}: SETTINGS PRINT FAST left ${set.join()}`);
      const sound = () => page.evaluate(() => [localStorage.getItem("pilotlife2.sound"), document.querySelector("#dlg [data-sound=on]").getAttribute("aria-pressed"), document.querySelector("#dlg [data-sound=off]").getAttribute("aria-pressed")].join());
      if ((await sound()) !== ",false,true") bad(`${label}: sound is not off by default, SETTINGS shows ${await sound()}`);
      await page.click("#dlg [data-sound=on]");
      if ((await sound()) !== "true,true,false") bad(`${label}: SETTINGS SOUND ON left ${await sound()}`);
      await page.click("#dlg [data-sound=off]");
      if ((await sound()) !== "false,false,true") bad(`${label}: SETTINGS SOUND OFF left ${await sound()}`);
      const top = await page.$$eval(".top button", (bs) => bs.map((b) => b.id).join());
      if (top !== "btnGloss,btnMenu") bad(`${label}: the top bar holds ${top}, not only GLOSSARY and MENU`);
      await page.screenshot({ path: path.join(OUT, `title-settings-${size.name}.png`) });
    }
    await page.keyboard.press("Escape");
  }
  await page.click("#screen >> text=NEW GAME");
  const asked = await page.waitForSelector("#dlg[open]", { timeout: 2000 }).then(() => page.textContent("#dlgT"), () => "");
  if (!/Abandon/.test(asked)) bad(`${label}: NEW GAME over a run in progress did not ask first`);
  await page.click("#dlg >> text=CANCEL");
  await page.keyboard.press("1");
  await page.waitForSelector("#hdr:not([hidden])");
  const saveKept = await page.evaluate(() => JSON.parse(localStorage.getItem("pilotlife2.save")).moves.length);
  if (saveKept !== mid.moves.length) bad(`${label}: CONTINUE did not resume the saved run (${saveKept} moves, want ${mid.moves.length})`);
  await page.click("#btnMenu");
  if (!(await page.$("#screen .menu"))) bad(`${label}: the top-bar MENU does not return to the title screen`);
  await page.close();
}

const problems = [];
const bad = (m) => { problems.push(m); console.log("  PROBLEM: " + m); };
// A CAREER set to a fixed value shows as a neutral "reset", never a red loss with hollow cells.
async function careerResetShown(page, label) {
  const bar = '#hdr .bar[data-meter="career"]';
  if (!/^reset$/.test((await page.textContent(bar + " .d.reset").catch(() => "")) || "")) bad(`${label}: the CAREER reset does not show as "reset"`);
  if (await page.$(bar + " .d.down, " + bar + " .l")) bad(`${label}: the CAREER reset still shows red`);
}
const CHECKS = {
  // A missing image under file:// logs net::ERR, which the console filter drops, so check the pixels arrived.
  async "card-prop"(page, label) {
    // Wait for each image to finish loading (a broken one finishes too, at width 0), so a slow decode is not read as a missing file.
    const imgs = async (sel) => { await page.waitForFunction((sel) => [...document.querySelectorAll(sel)].every((i) => i.complete), sel); return page.evaluate((sel) => [...document.querySelectorAll(sel)].map((i) => ({ w: i.naturalWidth, alt: i.alt })), sel); };
    const loaded = (list, alts) => list.every((i) => i.w === 48) && JSON.stringify(list.map((i) => i.alt)) === JSON.stringify(alts);
    const name = await page.textContent(".cast .gl").then((t) => t.replace(/ \(.*\)$/, ""));
    const card = await imgs(".portrait img");
    if (!loaded(card, [name, ""])) bad(`${label}: the face (alt "${name}") and its prop (alt "") did not both load (${JSON.stringify(card)})`);
    await page.click(".cast .gl"); await page.waitForSelector("#gloss .face");
    const note = await imgs("#gloss img");
    if (!loaded(note, [name])) bad(`${label}: the cast note does not show the plain face (${JSON.stringify(note)})`);
    await page.screenshot({ path: path.join(OUT, `${label.replace("@", "-")}-note.png`), fullPage: true });
    await page.keyboard.press("Escape");
  },
  async crossroads(page, label) {
    const r = await page.evaluate(() => ({ signed: document.querySelectorAll("#screen .opt .dots .good, #screen .opt .dots .bad").length, text: [...document.querySelectorAll("#screen .opt .dots .dm")].map((e) => e.textContent).join(" ") }));
    if (!r.signed || !/[▲▼]/.test(r.text) || !/gain|loss/.test(r.text)) bad(`${label}: the crossroads options show no signed dots`);
  },
  async "setup-picked"(page, label) {
    const r = await page.evaluate(() => ({ announced: document.querySelector("#live")?.textContent, pressed: document.querySelector("#screen .opt[aria-pressed=true]")?.dataset.id, changes: document.querySelector("#changes")?.textContent, live: document.querySelector("#changes")?.getAttribute("aria-live"), disabled: document.querySelector("#confirm")?.getAttribute("aria-disabled"), focus: document.activeElement?.dataset?.id, dots: document.querySelectorAll("#screen .opt .dots .dm").length }));
    if (!r.pressed || !/WHAT CHANGES/.test(r.changes || "") || !/SENIORITY/.test(r.changes)) bad(`${label}: a selected setup option does not list its changes (${r.changes})`);
    if (r.disabled) bad(`${label}: CONFIRM stays disabled after a pick`);
    if (r.live !== "polite") bad(`${label}: the changes list is not a polite live region`);
    if (!/SENIORITY/.test(r.announced || "")) bad(`${label}: the persistent live region does not announce the picked option's changes (${r.announced})`);
    if (r.focus !== r.pressed) bad(`${label}: focus left the picked option`);
    if (!r.dots) bad(`${label}: setup options show no preview dots`);
    await page.keyboard.press("1");
    const k = await page.evaluate(() => document.querySelector("#screen .opt[aria-pressed=true]")?.dataset.i);
    if (k !== "0") bad(`${label}: the 1 key does not select the first setup option`);
    await page.click("#confirm");
    await page.waitForFunction(() => /HOME/.test(document.querySelector("#ttl").textContent));
  },
  async "trip-ends"(page, label) {
    const r = await page.evaluate(() => ({ title: document.querySelector("#ttl")?.textContent, deltas: document.querySelectorAll("#hdr .bar .d").length, coloured: document.querySelectorAll("#hdr .bar .m .g, #hdr .bar .m .l").length, focus: document.activeElement?.id, text: document.querySelector(".ev")?.textContent }));
    if (r.title !== "TRIP ENDS") bad(`${label}: expected the TRIP ENDS screen, got ${r.title}`);
    if (!r.deltas) bad(`${label}: TRIP ENDS header shows no +/- numbers`);
    if (!r.coloured && r.deltas) console.log(`  note: ${label}: no whole cell changed, so the bar colour part is empty`);
    if (r.focus !== "cont") bad(`${label}: focus is not on CONTINUE`);
    const solidLoss = await page.evaluate(() => [...document.querySelectorAll("#hdr .bar .m .l")].filter((e) => /█/.test(e.textContent)).length);
    if (solidLoss) bad(`${label}: a lost span is drawn as filled cells, so the bar reads fuller than its value`);
  },
  async "result-keys"(page, label) {
    const title = () => page.evaluate(() => document.querySelector("#ttl")?.textContent);
    await page.click("#hdr .gl[data-term=years]");
    await page.click("#glossX");
    await page.keyboard.press("Enter");
    if ((await title()) === "RESULT") bad(`${label}: Enter after GOT IT on the YEARS note reopens it instead of continuing`);
    const deltas = await page.evaluate(() => document.querySelectorAll("#hdr .bar .d").length);
    if (!["RESULT", "TRIP ENDS"].includes(await title()) && deltas) bad(`${label}: the slip's meter changes carry over to ${await title()}`);
  },
  async "result-risk-hit"(page, label) {
    if (!(await page.$(".receipt .risk-hit"))) bad(`${label}: a risk that bit prints no red risk line on the slip`);
    if (await page.$(".receipt .stamp")) bad(`${label}: a risk that bit still shows CLOSE CALL`);
  },
  async "result-risk-miss"(page, label) {
    if (!/CLOSE CALL/.test(await page.textContent(".receipt"))) bad(`${label}: a risk that missed shows no CLOSE CALL stamp`);
    if (await page.$(".receipt .risk-hit")) bad(`${label}: a risk that missed still prints the risk line`);
  },
  async "result-check"(page, label) {
    if (await page.$("#hdr.shake")) bad(`${label}: a check pass or fail (CAREER reset) shakes the header like a big loss`);
    await careerResetShown(page, label);
  },
  async "result-crossroads"(page, label) {
    if (await page.$("#hdr.shake")) bad(`${label}: a promotion or stay (CAREER reset) shakes the header like a big loss`);
    await careerResetShown(page, label);
  },
  async "result-luck-hit"(page, label) {
    if (!(await page.$(".receipt .luck-hit"))) bad(`${label}: a luck roll that paid prints no green line on the slip`);
    if (!/LUCKY/.test(await page.textContent(".receipt"))) bad(`${label}: a luck roll that paid shows no LUCKY stamp`);
  },
  async "result-luck-miss"(page, label) {
    if (/LUCK|CLOSE CALL/.test(await page.textContent(".receipt"))) bad(`${label}: a luck roll that missed is not quiet`);
  },
  async "result-print"(page, label) {
    const title = () => page.evaluate(() => document.querySelector("#ttl")?.textContent);
    await page.waitForFunction(() => /CONTINUE/.test(document.querySelector("#cont")?.textContent || ""));
    await page.click("#cont");
    if ((await title()) !== "RESULT") bad(`${label}: a click just after SKIP became CONTINUE left the result unread`);
    await page.waitForTimeout(400);
    await page.click("#cont");
    if ((await title()) === "RESULT") bad(`${label}: CONTINUE does nothing once the hold is over`);
  },
};

// WCAG 2 contrast of two [r,g,b] colours in 0..255.
function contrast(a, b) {
  const lum = (c) => c.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const slipClasses = new Set();
async function slipContrast(page, label) {
  const r = await page.evaluate(() => {
    const rgba = (css) => { const el = document.createElement("i"); el.style.color = css; document.body.append(el); const m = getComputedStyle(el).color.match(/[\d.]+/g).map(Number); el.remove(); return m; };
    const root = getComputedStyle(document.documentElement);
    const papers = ["--paper", "--paper2"].map((v) => [v, rgba(root.getPropertyValue(v))]);
    const lines = [...document.querySelectorAll(".receipt p")].filter((p) => p.offsetParent !== null && p.textContent.trim())
      .map((p) => ({ cls: p.className || "(none)", text: p.textContent.trim().slice(0, 40), color: rgba(getComputedStyle(p).color) }));
    return { papers, lines };
  });
  for (const ln of r.lines) {
    slipClasses.add(ln.cls);
    const [cr, cg, cb, ca = 1] = ln.color;
    for (const [name, bg] of r.papers) {
      const ratio = contrast([cr, cg, cb].map((c, i) => c * ca + bg[i] * (1 - ca)), bg);
      if (ratio < 4.5) { bad(`${label}: .receipt p.${ln.cls} "${ln.text}" contrast ${ratio.toFixed(2)}:1 on ${name} (needs 4.5)`); break; }
    }
  }
}

async function pageChecks(page, label) {
  await slipContrast(page, label);
  const r = await page.evaluate(() => {
    const out = { names: [], overflow: document.documentElement.scrollWidth > innerWidth + 1, posTab: [...document.querySelectorAll("[tabindex]")].filter((e) => Number(e.getAttribute("tabindex")) > 0).length };
    for (const b of document.querySelectorAll("button,[role=button],a[href]")) {
      const name = (b.getAttribute("aria-label") || b.textContent || "").trim();
      if (!name) out.names.push(b.outerHTML.slice(0, 80));
    }
    out.leak = (document.body.innerText.match(/\b(null|undefined|NaN)\b|\{\w+(\.\w+)?\}/) || [""])[0];
    out.nested = document.querySelectorAll("button .gl, button [role=button]").length;
    out.liveLog = document.querySelector("#live").getAttribute("aria-live") === "polite";
    out.searchExcluded = !!document.querySelector("script[data-website-id][data-exclude-search=true]");
    out.noH1 = !document.querySelector("h1");
    out.noMain = !document.querySelector("main");
    out.retire = [...document.querySelectorAll("[data-ends=retire]")].filter((e) => !/Ends your flying career/.test(e.textContent) || !e.querySelector(".sr")).length;
    return out;
  });
  if (r.names.length) bad(`${label}: unnamed controls ${r.names.join(" | ")}`);
  if (r.overflow) bad(`${label}: horizontal overflow`);
  if (r.retire) bad(`${label}: a retiring option lacks "Ends your flying career" or its screen-reader text`);
  if (r.leak) bad(`${label}: placeholder text on screen: ${r.leak}`);
  if (r.nested) bad(`${label}: ${r.nested} interactive term(s) nested inside a button`);
  if (!r.liveLog) bad(`${label}: #live is not aria-live=polite`);
  if (!r.searchExcluded) bad(`${label}: the analytics tag sends the query string`);
  if (r.posTab) bad(`${label}: positive tabindex`);
  if (r.noH1 || r.noMain) bad(`${label}: missing h1 or main landmark`);
  const order = await page.evaluate(() => {
    const sel = "button:not([disabled]),a[href],[tabindex='0'],[tabindex='-1']";
    const all = [...document.querySelectorAll(sel)].filter((e) => e.tabIndex >= 0 && e.offsetParent !== null);
    return all.map((e) => all.indexOf(e));
  });
  const seen = []; 
  for (let i = 0; i < Math.min(order.length + 1, 40); i++) { await page.keyboard.press("Tab"); seen.push(await page.evaluate(() => { const a = document.activeElement; const sel = "button:not([disabled]),a[href],[tabindex='0']"; const all = [...document.querySelectorAll(sel)].filter((e) => e.tabIndex >= 0 && e.offsetParent !== null); return all.indexOf(a); })); }
  const idx = seen.filter((n) => n >= 0);
  for (let i = 1; i < idx.length; i++) if (idx[i] < idx[i - 1] && idx[i] !== 0) { bad(`${label}: focus order jumps backwards (${idx.join(",")})`); break; }
}

/** Shoots and checks every scenario at one screen size, in its own browser context. */
async function sizePass(browser, size) {
  const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height } });
  const errors = [];
  await titleChecks(ctx, size);
  for (const [name, want] of Object.entries(SCENARIOS)) {
    const sc = find(want, STEER[name], MODE[name]), page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(name + ": " + e.message));
    page.on("console", (m) => m.type() === "error" && !/umami|net::ERR/.test(m.text()) && errors.push(name + ": " + m.text()));
    await page.addInitScript(([seed, mode, moves, v, print]) => {
      localStorage.setItem("pilotlife2.settings", JSON.stringify({ print }));
      localStorage.setItem("pilotlife2.save", JSON.stringify({ v, seed, absurdity: 2, mode, moves }));
    }, [sc.seed, sc.mode, sc.moves, VER, PRINT[name] || "off"]);
    await page.goto(URL0);
    await enterFromTitle(page, name, sc.moves.length > 0);
    const foot = await page.textContent("#seedline"), modeName = CONTENT.tuning.modes[sc.mode].name;
    if (!foot.endsWith(modeName)) bad(`${name}: footer "${foot}" does not name the ${modeName} mode`);
    if (CLICKS[name]) { await CLICKS[name](page, size); if (!/^setup/.test(name)) await page.waitForSelector("#cont"); }
    if (CHECKS[name]) await CHECKS[name](page, `${name}@${size.name}`);
    const label = `${name}@${size.name}`;
    console.log(label, sc.seed, sc.moves.length + " moves");
    // Disabled animations jump to their last frame, so the stamp-in and fade effects are shot settled; portraits must have loaded too.
    await page.waitForFunction(() => [...document.images].every((i) => i.complete));
    await page.screenshot({ path: path.join(OUT, `${name}-${size.name}.png`), fullPage: true, animations: "disabled" });
    await pageChecks(page, label);
    await page.close();
  }
  if (errors.length) bad(`console/page errors at ${size.name}: ${errors.join("; ")}`);
  await ctx.close();
}

/** The ?debug=1 panel, in its own browser context: a tab that navigated several times before the playthrough sometimes lost sight of later tabs' saves under load. */
async function debugChecks(browser) {
  const ctx = await browser.newContext({ viewport: SIZES[0] }), page = await ctx.newPage();
  await page.goto(URL0 + "?seed=debugcheck&debug=1");
  const debugRows = await page.$$eval("#debug li", (li) => li.length);
  if (debugRows !== CONTENT.ladder.moves.filter((m) => !m.failOnly && !m.stay).length) bad(`the ?debug=1 panel lists ${debugRows} crossroads moves`);
  await ctx.close();
}

/** Plays one run to its end by clicking at 375px, then checks saves, replay links and the end screen, in its own browser context. */
async function playthrough(browser) {
  const ctx = await browser.newContext({ viewport: SIZES[0] }), page = await ctx.newPage();
  await page.addInitScript(() => localStorage.getItem("pilotlife2.settings") || localStorage.setItem("pilotlife2.settings", JSON.stringify({ print: "off" })));
  await debugChecks(browser);
  await page.goto(URL0 + "?seed=playthrough&abs=2");
  if (await page.$("#debug")) bad("the debug panel shows without ?debug=1");
  await playToEnd(page);
  if (!(await page.$(".pass"))) bad("playthrough did not reach the end screen");
  else {
    await pageChecks(page, "playthrough-end");
    if (!/CREWING NOTE: [A-Z]/.test(await page.textContent(".pass ~ .note"))) bad("end screen has no CREWING NOTE verdict");
    await page.screenshot({ path: path.join(OUT, "end-playthrough.png"), fullPage: true });
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("pilotlife2.save")));
    const best = await page.evaluate(() => JSON.parse(localStorage.getItem("pilotlife2.best")));
    if (!saved.moves.length || !best) bad("save or best missing after a run");
    const book = await page.evaluate(() => JSON.parse(localStorage.getItem("pilotlife2.endorsements")));
    if (!book || book.careers !== 1 || !Object.keys(book.tally).some((k) => k.startsWith("ending:"))) bad("endorsement book did not count the run's ending");
    if (!/ENDINGS 1 OF \d+/.test(await page.textContent(".pass .stub"))) bad("stub does not show ENDINGS 1 OF N");
    await page.click("text=ENDORSEMENTS");
    await pageChecks(page, "endorsement-list");
    if (!/NEW ENDORSED/.test(await page.textContent("#dlg[open]"))) bad("endorsement list does not mark this career's endorsement NEW");
    await page.screenshot({ path: path.join(OUT, "endorsement-list.png") });
    if (!/CLASSIFIED/.test(await page.textContent("#dlg[open]"))) bad("endorsement list did not open with its classified entries");
    await page.keyboard.press("Escape");
    const link = await page.getAttribute(".replay", "href");
    const r2 = await ctx.newPage();
    await r2.goto(link);
    await r2.waitForSelector(".pass");
    const after = await r2.evaluate(() => JSON.parse(localStorage.getItem("pilotlife2.save")));
    if (JSON.stringify(after) !== JSON.stringify(saved)) bad("replay link overwrote the saved run");
    if ((await r2.$$("#banner:not([hidden])")).length !== 1) bad("replay banner missing");
    await r2.screenshot({ path: path.join(OUT, "replay-375.png"), fullPage: true });

    const base = URL0;
    for (const moves of ["c 9", "next"]) {
      const r3 = await ctx.newPage();
      await r3.goto(`${base}?seed=x&abs=2&v=${VER}&moves=${encodeURIComponent(moves)}`);
      await r3.waitForSelector("#ttl");
      const kept = await r3.evaluate(() => localStorage.getItem("pilotlife2.save"));
      if (kept !== JSON.stringify(saved)) bad(`a replay link that no longer replays ("${moves}") overwrote the saved run`);
      await r3.close();
    }

    // A link with no base, the default base or an unknown base replays the same screen.
    const screens = [];
    for (const extra of ["", "&base=frousse", "&base=atlantis"]) {
      const r8 = await ctx.newPage();
      await r8.goto(`${base}?seed=${encodeURIComponent(saved.seed)}&abs=${saved.absurdity}&mode=${saved.mode}${extra}&v=${VER}&moves=${encodeURIComponent(saved.moves.join("; "))}`);
      await r8.waitForSelector(".pass");
      screens.push(await r8.evaluate(() => document.querySelector("#screen").innerText));
      await r8.close();
    }
    if (new Set(screens).size !== 1) bad("a replay link with no base, the default base, and an unknown base does not replay one screen");
    if (!new URL(link).searchParams.get("base")) bad("the replay link carries no base");
    const rs = await ctx.newPage();
    await rs.goto(`${base}?seed=picker&abs=2`);
    await rs.waitForSelector("#ttl");
    const airlines = await rs.$$eval("[data-base]", (bs) => bs.map((b) => b.dataset.base));
    const offered = require("./rules.js").offeredBases(CONTENT).map((b) => b.id);
    if (airlines.join() !== offered.join()) bad(`the AIRLINE picker shows ${airlines.join() || "nothing"}, not the offered ${offered.join()}`);
    await rs.click('[data-base="lufthastig"]');
    await rs.waitForSelector('[data-base="lufthastig"][aria-pressed="true"]', { timeout: 2000 }).catch(() => bad("the AIRLINE picker did not mark Lufthastig as picked"));
    await rs.close();

    const mid = find(SCENARIOS["card-perk"]), midSave = JSON.stringify({ v: VER, seed: mid.seed, absurdity: 2, moves: mid.moves });
    const r4 = await ctx.newPage();
    await r4.goto(URL0);
    await r4.evaluate((v) => localStorage.setItem("pilotlife2.save", v), midSave);
    await r4.goto(link);
    await r4.waitForSelector(".pass");
    await r4.click("text=NEW RUN");
    const asked = await r4.waitForSelector("#dlg[open]", { timeout: 2000 }).then(() => true, () => false);
    if (asked) await r4.click("#dlg >> text=CANCEL");
    const midAfter = await r4.evaluate(() => localStorage.getItem("pilotlife2.save"));
    if (!asked || midAfter !== midSave) bad("NEW RUN from a replay replaced a saved run in progress without asking");
    await r4.evaluate((v) => localStorage.setItem("pilotlife2.save", v), JSON.stringify(saved));
    await r4.close();

    const r6 = await ctx.newPage();
    await r6.goto(URL0);
    await r6.evaluate((s) => localStorage.setItem("pilotlife2.save", s), JSON.stringify({ v: "stale", seed: "x", absurdity: 2, moves: [] }));
    await r6.goto(URL0);
    if (!(await r6.waitForSelector(".err", { timeout: 2000 }).then(() => true, () => false))) bad("a save from another content version shows no notice");
    await r6.evaluate((v) => localStorage.setItem("pilotlife2.save", v), JSON.stringify(saved));
    await r6.close();

    const r5 = await ctx.newPage(), r5errors = [];
    r5.on("pageerror", (e) => r5errors.push(e.message));
    await r5.addInitScript(() => localStorage.setItem("pilotlife2.settings", JSON.stringify({ print: 5 })));
    await r5.goto(URL0);
    await r5.waitForSelector("#ttl");
    if (r5errors.length) bad("a bad print setting throws: " + r5errors.join("; "));
    await r5.evaluate(() => localStorage.setItem("pilotlife2.settings", JSON.stringify({ print: "off" })));
    await r5.close();
    await page.reload(); await enterFromTitle(page, "finished-run", true);
    if (!(await page.$(".pass"))) bad("CONTINUE on a finished run does not return to its end screen");
    await page.click("#btnMenu"); await page.click("#screen >> text=NEW GAME");
    const next = await page.evaluate(() => ({ asked: document.querySelector("#dlg").open, title: document.querySelector("#ttl")?.textContent, seed: JSON.parse(localStorage.getItem("pilotlife2.save")).seed }));
    if (next.asked || next.title !== "WHO ARE YOU?" || next.seed !== saved.seed + "+") bad(`NEW GAME on a finished run did not move on to the next career without asking (${JSON.stringify(next)})`);

    // A replay played to its end, then NEW RUN, must not carry the replay's career into the stored book.
    const r7 = await ctx.newPage();
    await r7.goto(`${URL0}?seed=${encodeURIComponent(saved.seed)}&abs=${saved.absurdity}&mode=${saved.mode}&v=${VER}&moves=${encodeURIComponent(saved.moves.slice(0, -1).join("; "))}`);
    await playToEnd(r7);
    await r7.click("#screen >> text=NEW RUN");
    await playToEnd(r7);
    const careers = await r7.evaluate(() => JSON.parse(localStorage.getItem("pilotlife2.endorsements")).careers);
    if (careers !== 2) bad(`after one career, a replay and one more career the book counts ${careers} careers, not 2`);
    await r7.close();
  }
  await ctx.close();
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  await Promise.all([...SIZES.map((size) => sizePass(browser, size)), playthrough(browser)]);
  await browser.close();
  for (const c of ["kick", "out", "src", "dim"]) if (!slipClasses.has(c)) bad(`no screen showed a .receipt p.${c} line, so its contrast went unchecked`);
  console.log(problems.length ? `\n${problems.length} problem(s)` : "\nui-check: all clear");
  process.exit(problems.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
