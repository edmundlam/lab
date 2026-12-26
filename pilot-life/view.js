/* Pilot Life view: the pure projection of a game state into what a frontend shows. It reads state and never writes it. */
(function () {
  "use strict";
  const C = typeof module === "object" && module.exports ? require("./content.js") : globalThis.PILOT_CONTENT;
  const F = typeof module === "object" && module.exports ? require("./format.js") : globalThis.PilotFormat;
  const { clamp, sum, byId, posParts, posInfo, hasItem, hasTrait, flag, catSen, netWorth, rule, modSum, holds, fillTpl, familyOf, fillNamesDeep } = F;

  // The engine hands over the rules and tables a view reads, the way it takes format.js; view.js imports nothing from the engine.
  function createView(engine) {
    const { CROSS, FAVOUR_BOOST, MONTHS, QUIT_YEAR, ROSTERS, WARN_AT, WARN_CASH, actionsOf, affordable, badge, bidP, careerYear, choiceLock, crashSlots, payCrash, crashText, crashedHome, creativeP, crossOptions, crossReqs, effectiveChoices, evCtx, eventById, flashSetting, freeSlots, isBlocked, isDecember, money, quit, rattle, reportFx, result, rollP, seniorityN, sheetLine, weekdayShown } = engine;

    // The concrete steps left for an ambition: the next position with its unmet requirements, or the target value to hold.
    function ambitionNeeds(s, amb) {
      const g = amb.goal;
      if (g.position || g.seat) {
        const ok = (p) => (!g.position || p === g.position) && (!g.seat || posParts(p).seat === g.seat);
        const q = [[s.position, []]], seen = new Set([s.position]);
        let hops = null;
        while (q.length && !hops) {
          const [pos, path] = q.shift();
          if (ok(pos)) hops = path;
          else for (const r of CROSS) if (r.from.includes(pos) && !seen.has(r.to)) { seen.add(r.to); q.push([r.to, path.concat(r.to)]); }
        }
        if (!hops) return ["No route from here."];
        if (!hops.length) return ["In position. Hold it to retirement; quitting forfeits it."];
        const first = CROSS.find((r) => r.to === hops[0] && r.from.includes(s.position));
        const unmet = crossReqs(s, first).filter((x) => !x.met).map((x) => x.text);
        const board = `Its board is at the end of this stage (PREP ${s.prep}; each point adds +8, so study on days off).`;
        return [`Next: ${posInfo(hops[0]).name}, ${unmet.length ? "still needs " + unmet.join(", ") : "ready, apply at the stage-end board"}. ${board}`].concat(hops.slice(1).map((p) => "Then: " + posInfo(p).name + ". Its board is one stage later: start PREP in the stage before."));
      }
      if (g.homeMin) return [`HOME ${g.homeMin}+ at retirement (now ${s.home}), and never divorced.`];
      if (g.debt !== undefined) return [`DEBT 0 (now ${money(s.debt)}) and net worth ${money(g.netWorthMin)}+ (now ${money(netWorth(s))}).`];
      if (g.publishedMin) return [`${g.publishedMin} published reports (now ${s.published}). Creative reports can publish.`];
      if (g.ending === "gulf") return [s.hours >= 5000 ? "The Gulf offer can come now: take it at a crossroads." : `5,000 hours before the Gulf offer can come (now ${s.hours}).`];
      return [`End as ${posInfo("M-LH-FO").name} with fleet seniority 70+ and morale 60+ (now ${Math.round(catSen(s))} and ${s.morale}).`];
    }
    function headerOf(s) {
      const info = posInfo(s.position);
      const amb = s.ambition && byId(C.ambitions, s.ambition);
      return {
        month: MONTHS[s.month], year: careerYear(s), weekday: weekdayShown(s),
        position: s.position, positionName: info.name, airline: info.airline === "X" ? "{low}" : "{main}", type: info.type,
        bars: { fatigue: s.fatigue, health: s.health, home: s.home, morale: s.morale, file: s.file },
        cash: s.cash, debt: s.debt, goodwill: s.goodwill, fairness: s.karma, fairnessMax: C.pacing.fairnessMax, seniority: { n: seniorityN(s), of: info.size, label: "SENIORITY", text: C.strings.seniorityLine },
        rattle: rattle(s), ambition: amb ? { id: amb.id, name: amb.name, needs: ambitionNeeds(s, amb) } : null,
      };
    }
    function rollBadge(s, c, ctx) { return c.roll ? badge(rollP(s, c.roll, ctx)) : undefined; }
    function eventText(s, e) {
      const fits = [{ text: e.text, when: e.textWhen }].concat(e.variants || []).filter((o) => holds(s, o.when, {}));
      const pool = fits.length ? fits : [{ text: e.text }];
      return pool[((s.evCount || {})[e.id] - 1 || 0) % pool.length].text;
    }
    function eventView(s) {
      const ev = s.event, e = eventById(ev.id), ctx = evCtx(s);
      const out = { id: e.id, title: e.title, tier: e.tier, text: fillTpl(s, eventText(s, e), ctx) };
      if (ctx.member) out.cast = { name: ctx.member.name, slot: ctx.member.slot, type: ctx.member.type, att: ctx.member.att, bio: C.cast.pool[ctx.member.slot].find((m) => m.name === ctx.member.name).bio };
      if (!ev.resolved) {
        out.choices = effectiveChoices(s, e).map((c, i) => {
          const o = { i, k: c.k, to: c.to, label: fillTpl(s, c.label, ctx) + (e.id === "boss" && i === effectiveChoices(s, e).length - 1 ? " (NO BOARD: next career step stays locked until a later board)" : "") };
          const lock = choiceLock(s, c, ctx);
          if (lock) o.locked = lock;
          const b = rollBadge(s, c, ctx);
          if (b) o.badge = b;
          return o;
        });
      } else {
        out.outcome = ev.outcome;
        if (ev.verdict) out.verdict = ev.verdict;
        if (ev.rk >= 1) out.report = { rk: ev.rk, kind: ev.kind, styles: C.reports.styles.map((r) => ({ id: r.id, label: r.label, risk: r.risk, fx: reportFxText(s, ev, r.id) })) };
      }
      if (e.id === "last_line_check") out.castList = s.cast.map((m) => ({ name: m.name, slot: m.slot, att: m.att }));
      return out;
    }
    // What a reserve roster does to fatigue and days off: the mean over its call-out outcomes, and the range.
    function reserveSpread(s) {
      const reserveP = rule(s, "reserveP", null);
      const outs = C.reserve.outcomes.map((o, i) => (reserveP ? Object.assign({}, o, { p: reserveP[i] }) : o));
      const mean = Math.round(sum(outs.map((o) => o.p * o.fat)));
      const fats = outs.map((o) => o.fat), sl = outs.map((o) => o.slots);
      return { fatText: `about +${mean} (call-outs: +${Math.min(...fats)} to +${Math.max(...fats)})`, slotsText: `${Math.min(...sl)} to ${Math.max(...sl)}` };
    }
    function bidView(s) {
      const exact = hasTrait(s, "spreadsheet");
      const lines = s.sheet.map((id) => {
        const l = sheetLine(s, id);
        const ps = [0, 1, 2].map((k) => bidP(s, l, k, 0));
        const fleet = l.fleet === "SH" || l.fleet === "LH" ? l.fleet : posParts(s.position).fleet;
        const o = { id: l.id, name: l.name, haul: fleet === "LH" ? "LONG HAUL" : "SHORT HAUL", payMult: l.payMult, fat: l.fat, slots: l.slots, morale: l.morale, tags: l.tags, xmas: isDecember(s) && l.pop < 50 && id !== "reserve" };
        if (id === "reserve") Object.assign(o, reserveSpread(s));
        if (isBlocked(s, l)) o.blocked = "FTL";
        o.badges = ps.map(badge);
        o.odds = Math.round(ps[0] * 100);
        if (exact) o.exact = ps.map((p) => Math.round(p * 100) / 100);
        return o;
      });
      return {
        lines, maxPrefs: 3, favourMax: Math.min(2, s.goodwill), karma: s.karma,
        favour: { gwPerStep: 1, boost: FAVOUR_BOOST, text: `FAVOUR: each step costs 1 goodwill and adds +${Math.round(FAVOUR_BOOST * 100)}% to your 1st choice (up to ${Math.min(2, s.goodwill)} now).` },
        legend: `ODDS: 1st choice, then fallbacks 2nd (-20%) and 3rd (-40%). FAIRNESS: each month in which none of your choices comes up adds +10% next time (${s.karma}/${C.pacing.fairnessMax}). ${s.goodwill} goodwill in hand. ${C.strings.seniorityLine}`,
      };
    }
    const priceText = (i) => (i.price ? money(i.price) : i.monthly ? "" : i.onBuy && (i.onBuy.cash || i.onBuy.debt) ? ["cash", "debt"].filter((k) => i.onBuy[k]).map((k) => "+" + money(i.onBuy[k]) + " " + k).join(", ") : "FREE") + (i.monthly ? (i.price ? " + " : "") + money(i.monthly) + "/MONTH" : "");
    const signed = (n) => (n > 0 ? "+" : "") + n;
    function reportFxText(s, ev, style) {
      const f = C.reports.fx[style];
      if (style === "t") { const t = reportFx.thoroughFx(s, ev); return `FATIGUE ${signed(t.fatigue)}, FILE ${signed(t.file)}.`; }
      if (style === "b") return `Nothing now. ${Math.round(100 * f.elaborateP)}% chance Safety asks you to elaborate next month.`;
      if (style === "c") { const p = creativeP(s); return `MORALE ${signed(f.morale)}. Flying Skill roll, ${badge(p)}${hasTrait(s, "spreadsheet") ? ` (${Math.round(100 * p)}%)` : ""}: FILE ${signed(f.okFx.file)} and a published report (+${C.score.publishedEach} score), otherwise FILE ${signed(f.failFx.file)}.`; }
      const n = reportFx.skelGain(ev);
      return `FATIGUE ${signed(f.fatigue)}, +${n} skeleton${n === 1 ? "" : "s"} in the filing cabinet. Safety may dig ${n === 1 ? "it" : "them"} up later.`;
    }
    function slipView(s) {
      const crash = payCrash(s);
      const free = freeSlots(s, crash);
      return {
        lines: s.slip.lines, net: s.slip.net,
        crash: { slots: crash, text: crash ? crashText(s) : "", fatigue: crash * byId(C.picks, "sleep").perSlot.fatigue, health: crash * byId(C.picks, "sleep").perSlot.health }, free,
        picks: s.offers.map((id) => byId(C.picks, id)).map((p) => {
          const kept = crashedHome(s, p.id, crash);
          return { id: p.id, label: p.id === "home" && s.partner !== "partnered" ? p.singleLabel : p.label, perSlotText: p.perSlotText, slotsText: (free ? `x${free} free day${free === 1 ? "." : "s to share out."}` : "No free days.") + (kept ? ` ${free ? "If any day goes here" : "If you pick this"}, the crashed day${crash > 1 ? "s still give" : " still gives"} HOME +${kept}${free ? " (not added up across picks)" : ""}: you slept at home.` : "") };
        }),
        owned: s.items.map((id) => byId(C.items, id)).map((i) => ({ id: i.id, name: i.name, monthly: i.monthly || 0 })),
        shop: s.stock.map((id) => byId(C.items, id)).map((i) => ({ id: i.id, name: i.name, blurb: i.blurb, price: i.price, monthly: i.monthly || 0, priceText: priceText(i), owned: hasItem(s, i.id), affordable: affordable(s, i), cashFx: (i.onBuy && i.onBuy.cash) || 0, debtFx: (i.onBuy && i.onBuy.debt) || 0 })),
        debtMin: 900,
      };
    }
    // What the years would do to you from where you stand now.
    function previewText(s, set, years) {
      const to = (k) => `${k.toUpperCase()} ${s[k]} to ${clamp(s[k] + set[k] * years, 1, 100)}`;
      return `After ${years} year${years === 1 ? "" : "s"}: cash ${set.cash >= 0 ? "+" : ""}${money(set.cash * years)}, ${set.hours * years} flying hours, FATIGUE to ${set.fatigueTo}, ${to("health")}, ${to("home")}, ${to("morale")}.`;
    }
    function viewBody(s) {
      switch (s.phase) {
        case "SETUP":
          return { setup: s.background
            ? { step: "trait", perks: s.offer.perks.map((id) => byId(C.traits, id)).map((t) => ({ id: t.id, name: t.name, blurb: t.blurb })), quirk: (({ id, name, blurb }) => ({ id, name, blurb }))(byId(C.traits, s.offer.quirk)) }
            : !s.famPicked ? { step: "family", families: C.families.map((f) => ({ id: f.id, name: f.main, low: f.low, blurb: f.blurb })) }
            : { step: "background", backgrounds: C.backgrounds.map((b) => ({ id: b.id, name: b.name, blurb: b.blurb, locked: !!b.locked && !s.unlocked.includes(b.id), unlockHint: b.unlockHint || null })) } };
        case "BID": return { bid: bidView(s) };
        case "MONTH": return { month: { award: { id: s.award.id, name: s.award.name, reserveText: s.award.reserveText }, queueLeft: s.queue.length, event: eventView(s) } };
        case "PAYSLIP": return { payslip: slipView(s) };
        case "AMBITION": return { ambition: { options: C.ambitions.map((a) => ({ id: a.id, name: a.name, blurb: a.blurb, payoff: "+" + C.score.ambitionBonus + " SCORE IF MET AT RETIREMENT. QUITTING MISSES IT." })), current: s.ambition, scoreNote: "Score = career rank + hours + net worth + home + health + morale + published reports - skeletons + ambition bonus." } };
        case "SKIP": case "FLASH": {
          const flash = s.phase === "FLASH";
          const years = s.skipYears;
          const settings = flash
            ? (quit(s) ? [{ id: "home", label: "Coast to retirement", desc: C.strings.coastDesc, preview: previewText(s, QUIT_YEAR, years), perYearText: "A modest non-aviation income (+6k a year, no flying hours)." }]
              : [{ id: "grind", label: "Keep grinding", desc: flashSetting("grind").desc, preview: previewText(s, flashSetting("grind"), years), perYearText: flashSetting("grind").perYearText + `. Net worth earns 1 score point per EUR 1,000, up to ${C.score.netWorthClamp[1]}, and each grinding year wears the bars down.` },
                { id: "home", label: "Wind down", desc: flashSetting("home").desc, preview: previewText(s, flashSetting("home"), years), perYearText: flashSetting("home").perYearText }])
            : C.skipSettings.map((x) => ({ id: x.id, label: x.label, desc: x.desc, preview: previewText(s, x, years), perYearText: x.perYearText }));
          const k = { years: s.skipYears, flash, settings };
          if (s.event) k.event = eventView(s);
          return { skip: k };
        }
        case "CROSSROADS": {
          const k = { options: crossOptions(s) };
          if (!s.ambChanged) k.ambitionChange = { cost: s.goodwill >= 2 ? "GW -2" : "MORALE -10", options: C.ambitions.filter((a) => a.id !== s.ambition).map((a) => ({ id: a.id, name: a.name })) };
          return { crossroads: k };
        }
        default: return { end: result(s) };
      }
    }
    // Tier: 1 advisory, 2 warning, 3 final warning, by distance to the fail line.
    const barTier = (v) => (v <= 5 ? 3 : v <= 15 ? 2 : 1);
    function crashWarning(s) {
      const t = C.pacing.crashAt + modSum(s, "crashAdj");
      if (s.phase === "MONTH" && s.award) {
        const proj = s.fatigue + s.award.fat - 10 + modSum(s, "fatPerRoster") + (posParts(s.position).fleet === "LH" ? modSum(s, "lhFatPerRoster") : 0);
        if (proj >= t) return { text: `CRASH AHEAD: fatigue ${s.fatigue} will be about ${proj} at payday. From ${t} you lose a free day to sleep, from ${t + C.pacing.crashDouble} two. ${C.strings.fatigueFix}`, tier: 2 };
      } else if (s.phase === "BID" && s.fatigue >= t - 10) return { text: `FATIGUE ${s.fatigue}: a heavy roster will crash you. From ${t} a free day goes to sleep. ${C.strings.fatigueFix}`, tier: 1 };
      return null;
    }
    function warningsOf(s) {
      const w = [], add = (text, tier) => w.push({ text, tier });
      const single = s.partner !== "partnered";
      if (s.health <= WARN_AT.health) add(`HEALTH ${s.health}: the Class 1 doctor has started using your first name. At 0 your medical is suspended.`, barTier(s.health));
      if (s.morale <= WARN_AT.morale) add(`MORALE ${s.morale}: you have drafted a resignation PA. At 0 you read it out.`, barTier(s.morale));
      if (s.home <= WARN_AT.home) add((single ? `HOME ${s.home}: reception knows your name and nobody else does. At 0 you are a Ghost.` : `HOME ${s.home}: your partner has started a spreadsheet. At 0 comes The Settlement.`) + " " + C.strings.homeFix, barTier(s.home));
      if (s.file <= WARN_AT.file) add(`FILE ${s.file}: HR has bought a bigger folder. At 0 your badge stops opening doors.`, barTier(s.file));
      if (s.cash < WARN_CASH) add(`CASH ${money(s.cash)}: the bank is calling. Below -€15,000 it stops calling.`, s.cash <= -13000 ? 3 : s.cash <= -10000 ? 2 : 1);
      if (s.simFails === 0 && s.prep < 2 && s.simDue - s.turn <= 2 && s.stage < 5) add(`SIM CHECK in ${Math.max(0, s.simDue - s.turn)} roster(s) and PREP is ${s.prep}. Study on your days off: each point adds +${C.pacing.prepCheck} to the roll.`, 1);
      if (s.simFails === 1) add("SIM: one failed check on record. A second one ends your employment.", 2);
      if (s.simFails >= 2) add("SIM: two failed checks on record. Your employment ends at payday.", 3);
      if (s.fatigue >= 90) add(`FATIGUE ${s.fatigue}: you are one coffee from a very long sleep. At 95 colleagues file concerns. ${C.strings.fatigueFix}`, s.fatigue >= 98 ? 3 : s.fatigue >= 95 ? 2 : 1);
      if (flag(s, "med_concealed")) add("MEDICAL: you left things out. Each Class 1 renewal now risks a licence offence.", 2);
      const crash = crashWarning(s);
      if (crash) w.push(crash);
      return w;
    }
    function prepView(s) {
      const p = C.pacing, checkIn = Math.max(0, s.simDue - s.turn), boardIn = s.stage < 5 ? ROSTERS[s.stage] - s.turnInStage : null;
      return {
        value: s.prep, checkIn, boardIn,
        text: `PREP ${s.prep}: each point adds +${p.prepCheck} to sim checks (up to ${p.prepCap}) and +8 to boards. Study on your days off. Next sim check in ${checkIn} roster${checkIn === 1 ? "" : "s"}${boardIn === null ? "" : ", board in " + boardIn}.`,
      };
    }
    function getView(s) {
      return fillNamesDeep(s.family, Object.assign({
        v: 1, choiceDelta: s.choiceDelta || null, brand: s.famPicked || s.background ? familyOf(s.family) : null, phase: s.phase, seed: s.seed, absurdity: s.absurdity, turn: Math.min(s.turn, 23), stage: s.stage,
        turnInStage: s.turnInStage, rostersInStage: ROSTERS[s.stage], header: headerOf(s), prep: prepView(s), warnings: s.phase === "END" ? [] : warningsOf(s), log: s.log.slice(), story: s.story.slice(), monthEnd: s.monthEnd || null, actions: actionsOf(s),
      }, viewBody(s)));
    }

    return getView;
  }

  const PilotView = { createView };
  typeof module === "object" ? (module.exports = PilotView) : (globalThis.PilotView = PilotView);
})();
