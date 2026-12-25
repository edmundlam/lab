# Pilot Life: design spec v2

Status: v2, 2026-12-25. Sources: `context/pilot-life/idea.md` (decisions and the friend's stories),
`context/pilot-life/lemonade-startup-summary.md`, `context/research/pilot-life-facts.md`, and the council reviews in
`context/reviews/2026-12-25-pilot-life/`.

**Fact tags.** **[F]** comes from the friend. **[R]** comes from the research file and should be re-checked before it
is quoted as fact. **[I]** is invented and is tuning material.

## v2 changelog

The council reviews drove these changes:
- **Structure.** Ptarmigan Airways and Ptarmigan Shuttle. A roster is 3 screens (BID with award, THE MONTH, PAYSLIP
  with one days-off pick). Stage 1 has 3 rosters (23 in all). Stages end with a checkride boss; stage 5 has a climax.
- **Goals and people.** An Ambition card after stage 1 replaces `endingBonus`. A cast of 8 is drawn per seed.
- **Bids and reports.** Lower preferences roll at −0.20 per rank, and karma becomes fairness points. Rk 0 reports
  auto-file with a joke and a counter. Skeletons split into mandatory (×3) and embarrassment (×1).
- **Accuracy.** Five visible bars. One company seniority list, pay by years on scale, rolling FTL limits, fixed
  routes. Disclosure and peer support pay off; fuel and discretion gambles never top the rewards.
- **Engine.** Classic scripts, a closed data format (§7), one move grammar, a stateless `--moves` CLI, an event
  queue, goodwill ×15 in rolls, the view object (§11), replay/resume/fuzz tests and `sim.js --check`.
- **Rules and cuts.** An effect floor on every choice (§7.4). Cut: `ack`, golden logs, Training Captain, Polyglot,
  Heavy-Paperwork, split-flap and 1-bit art.

## 1. Pitch and goals

You start as a first officer at Ptarmigan Shuttle with a training loan the size of a flat [R: ATPL €70–130k]. You
never touch the controls. You bid for rosters, answer events, file paperwork, spend days off and pick career forks.
Then the game flash-forwards to retirement at 65 [R: FCL.065]. A run takes 15 to 30 minutes and ends with a verdict,
an ambition met or missed, a Logbook Score and a logbook reveal. The goals, in order, are replayability, delight,
absurdity grounded in accuracy, and fun. The voice is a 1987 crew-scheduling mainframe that is mildly disappointed in
you (references: Oregon Trail, FTL, Reigns). Against Lemonade Startup's flaws, a lint stops bid lines dominating,
every choice matters, the run can fail early, bots prove every ending reachable, and odds show as badges.

## 2. Structure

**Run.** Stage 1 has 3 rosters, and stages 2 to 5 have 5 each, for 23 rosters. A roster is one month, the real bid
unit [R]. After stage 1 the player picks an Ambition. After each of stages 1 to 4 comes SKIP (2–4 years of cruise
drift and one life event), then CROSSROADS (the career move). After stage 5 comes FLASH (a cruise setting until 65),
then END.

**Pacing [I].** A roster takes about 45 s (BID 10 s, THE MONTH 25 s, PAYSLIP 10 s): about 20 min a run, 30 for a
slow reader.

**Phase machine (exact).**
```
SETUP      bg <id> -> trait <id>                     (skipped if options.background/traits given)
BID        bid ...  -> award resolved in the same act; log shows award; queue built; phase -> MONTH
MONTH      serve queue: each event -> c <i>; if resolved rk>=1 -> r <style>
           queue empty -> payday() -> fail state ? END : PAYSLIP
PAYSLIP    free: buy <item>, pay <n>; closing move: off <pick>
           -> turnInStage == rostersInStage ? (stage==1 ? AMBITION : stage<5 ? SKIP : FLASH)
           -> else turn+1 -> BID
AMBITION   amb <id> -> SKIP
SKIP       skip <setting> -> drift; one skip event queued and served (MONTH-style) -> CROSSROADS
CROSSROADS [amb <id>] x <to> -> stage+1, turnInStage=1, prep=0 -> BID
FLASH      skip <setting> -> drift to 65, on-course roll -> END
END        no actions
```
`state.queue` holds pending event ids. Any phase may push to it (for example, payday pushes `skeleton_surfaces` for
the next roster). `getView` serves `state.event` before the phase continues.

## 3. State

The state is plain JSON, and `JSON.parse(JSON.stringify(s))` must deep-equal `s`. Money is rounded with
`Math.round` after each operation. Seniority values are floats and are displayed floored.

| Field | Type / range | Start | Notes |
|---|---|---|---|
| `v`, `seed`, `absurdity`, `phase` | 1, string, 1–3, §2 enum | 1, input, 2, SETUP | |
| `rng` | uint32 | `cyrb53(seed+":"+absurdity)>>>0` | mulberry32, single stream |
| `stage`, `turnInStage`, `turn` | 1–5, 1–5, 1–23 | 1, 1, 1 | `turn` counts played rosters |
| `month`, `age` | 0–11, float | 2 (Mar), background | Age rises by 1/12 per roster |
| `position` | `X-SH-FO\|X-SH-CPT\|M-SH-FO\|M-LH-FO\|M-SH-CPT\|M-LH-CPT` | X-SH-FO | X = Shuttle, M = Airways |
| `yearsOnScale` | float 0–15 | 0 | Reset on an airline change |
| `cash`, `debt` | € int | background | Debt grows 0.5%/month; minimum payment €900 |
| `fatigue`, `health`, `home`, `morale`, `file` | 0–100 | 20, 80, 60, 65, 50 | The five visible bars |
| `prof`, `goodwill`, `karma` | 0–100, 0–6, 0–3 | background, 1, 0 | Prof is hidden (odds badges only); goodwill shows as tokens; karma = fairness points |
| `coSen` | 0–100 float | 5 | Company seniority; reset to 2 on an airline change |
| `hours`, `yearHours` | int | background, 0 | `yearHours` resets in January |
| `hist` | int[≤12] | [] | Hours per roster over the last 12 months (FTL) |
| `partner`, `kids` | `partnered\|single\|divorced`, 0–3 | seeded (60% partnered), 0 | |
| `skel`, `published`, `reportsFiled`, `prep` | int ≥ 0 | 0 | skel = weighted points (UI shows a rattle); prep = boss preparation, reset each stage |
| `simDue`, `medDue`, `simFails` | turn, turn, 0–2 | 6, 12, 0 | |
| `cast` | `{id, slot, name, type, att}[8]` | drawn | §6 |
| `ambition`, `ambChanged`, `items`, `traits` | id\|null, bool, string[], string[] | null, false, [], [] | |
| `flags` | `{[k]: number}` | {} | Numeric, for counters such as `boss_retry` |
| `mods` | `{key, v, until}[]` | [] | Closed keys (§7.3) |
| `eventLog`, `pending` | `{[id]: turn}`, `{id, due}[]` | {}, [] | Cooldowns, one-time events, follow-ups |
| `queue`, `event` | string[], `null\|{id, who, resolved, outcome, rk, kind, own}` | [], null | |
| `sheet`, `award` | lineId[], `null\|{id, fat, slots, hours, payMult, morale, tags, xmas, reserveText}` | [], null | |
| `rk`, `rkKind` | int, `m\|e` | 0, e | Roster maximum; reset at BID |
| `logbook`, `log` | string[] | [] | Ending-reveal lines; lines produced by the last act |
| `setting`, `ending`, `score` | id\|null, id\|null, int\|null | null | |

**Derived values (not stored).** `catSen = clamp((coSen − floor[pos]) / (100 − floor[pos]) × 100, 0, 100)` is your
place within the fleet on the single company list [R]. The readout is "No. `1 + round(size × (1 − catSen/100))` of
`size`". `weekdayShown` is the true weekday when fatigue ≤ 70, and otherwise `DAYS[cyrb53(seed+turn) % 7] + "?"`
without advancing the RNG [F: losing track of the day]. `netWorth = cash − debt`. `rattle` is 0, 1 (skel 1–5) or 2.

## 4. Positions, pay, career graph

| Position | Display | Type | Base net €/mo | floor | size |
|---|---|---|---|---|---|
| X-SH-FO | Ptarmigan Shuttle FO | A320 | 3,300 | 0 | 420 |
| X-SH-CPT | Ptarmigan Shuttle Captain | A320 | 6,000 | 40 | 210 |
| M-SH-FO | Ptarmigan Airways FO, short haul | A320 | 4,800 | 0 | 900 |
| M-LH-FO | Ptarmigan Airways FO, long haul | A350 | 5,600 | 25 | 600 |
| M-SH-CPT | Ptarmigan Airways Captain, short haul | A320 | 8,500 | 50 | 450 |
| M-LH-CPT | Ptarmigan Airways Captain, long haul | A350 | 10,000 | 70 | 300 |

**Pay** is `base × (1 + 0.03 × min(yearsOnScale, 15)) × (award.payMult + payMult mods)` [R: scales rise yearly;
base ≈ 60% of aggregator gross]; the long-haul premium is allowances only [R: many airlines use one scale]. **Bills**
are `1,300 + 350×stage + 250×kids` (+300 with `flags.commuter`) [I]. **Drift [I]:** coSen +1 per roster and +8 per
skip year; yearsOnScale +1/12 per roster and +1 per skip year. **Type ratings [F, R]:** one type at a time. A320 →
A350 is a full conversion unless `flags.ccq` is set (Airbus cross-crew qualification, about 8 days [R]). A
conversion reads "3 months, 9 sim sessions and a training captain who says 'interesting'" [R: 2–4 months], costs
`prof −10` (0 with ccq), and queues a `line_check` in the next roster. **Frozen ATPL [R]:** when hours first reach
1,500, the payslip log reads "YOUR LICENCE HAS THAWED. NO CAPTAIN VACANCIES DETECTED." and sets `flags.atpl`.

**Crossroads options** (shown after SKIP). Requirements are listed as met or unmet. "Stay" is always legal and gives
MO +5.

| From | To | Requirement [I] | Effect |
|---|---|---|---|
| X-SH-FO | M-SH-FO | atpl, file ≥ 40, `boss_ok:M-SH-FO` | coSen 2, yearsOnScale 0; $ −20,000 if the background is `bonded` and stage ≤ 2 [R: bonds] |
| X-SH-FO | X-SH-CPT | hours ≥ 3,000, coSen ≥ 45, `boss_ok:X-SH-CPT` | |
| X-SH-CPT | M-SH-FO | atpl, file ≥ 40, `boss_ok:M-SH-FO` | coSen 2, yearsOnScale 0, MO −15 ("give up the left seat") |
| M-SH-FO | M-LH-FO | coSen ≥ 25, `boss_ok:M-LH-FO` | Conversion |
| M-SH-FO, M-LH-FO | M-SH-CPT | hours ≥ 4,500, coSen ≥ 55, `boss_ok:M-SH-CPT` | [F: long-haul FOs return to short haul for command]; conversion if from LH |
| M-SH-CPT | M-LH-CPT | coSen ≥ 75, `boss_ok:M-LH-CPT` | Conversion |
| any (hours ≥ 5,000) | gulf | `flags.gulf_offer` | END (`gulf`) |
| any | quit | none | Sets `flags.quit`, then FLASH |

The player may change ambition once per run with `amb <id>` at a crossroads. It costs GW −2, or MO −10 if goodwill
is below 2. Boss flags clear after the crossroads. A failed boss leaves `flags.boss_retry` (+10 per point on later
boss rolls).

## 5. Bidding

### 5.1 Lines

Each BID draws 4 lines (seeded) from the current fleet's table, respecting the season and the FTL filter. Reserve is
always added. Values are per roster [I].

**Short haul.** Dec–Mar means only drawn in those months.

| id | Name | Pay× | Fat+ | Slots | Mor | Pop | Hrs | Tags |
|---|---|---|---|---|---|---|---|---|
| `earlies` | Earlies Block (05:10 report) | 1.00 | 24 | 3 | −2 | 30 | 70 | sh early |
| `lates` | Lates (home by 01:30) | 1.00 | 18 | 2 | 0 | 35 | 70 | sh late |
| `biz` | Business Shuttle BRU/ZRH/LIN | 1.05 | 16 | 3 | −5 | 55 | 65 | sh biz |
| `islands` | Island Shuttle IBZ/PMI/HER (Jun–Aug: Fat +4) | 1.10 | 20 | 2 | +4 | 20 | 75 | sh party |
| `ski` | Ski Run INN/SZG/GVA (Dec–Mar) | 1.00 | 22 | 2 | +9 | 75 | 65 | sh winter |
| `nightstop` | Nightstop Tour, 4-day W | 1.15 | 14 | 1 | +5 | 45 | 75 | sh layover |
| `hoover` | Overtime Hoover | 1.35 | 32 | 1 | −3 | 15 | 95 | sh ot |
| `parttime` | Part-time Line 50% | 0.55 | 8 | 4 | +3 | 85 | 35 | sh pt |

**Long haul**

| id | Name | Pay× | Fat+ | Slots | Mor | Pop | Hrs | Tags |
|---|---|---|---|---|---|---|---|---|
| `carib` | Caribbean BGI/ANU | 1.00 | 18 | 2 | +10 | 80 | 70 | lh beach layover |
| `useast` | JFK/BOS 24 h layovers | 1.05 | 22 | 3 | +2 | 50 | 75 | lh us layover |
| `tokyo` | Tokyo HND (8 h jet lag) | 1.10 | 28 | 2 | +12 | 65 | 80 | lh asia berth layover |
| `capetown` | Cape Town (no jet lag, overnight both ways) | 1.05 | 16 | 2 | +10 | 95 | 75 | lh beach layover |
| `westafrica` | West Africa (hotel lockdown) | 1.15 | 20 | 2 | −5 | 20 | 75 | lh lockdown |
| `santiago` | Santiago nonstop (16 h, 4 pilots) | 1.25 | 32 | 1 | +6 | 30 | 90 | lh ulr berth |
| `indianights` | Delhi/Mumbai red-eyes | 1.10 | 26 | 2 | 0 | 25 | 80 | lh night berth |

**Reserve** (`reserve`: Pay× 0.95, Mor −4, Pop 0, tags `sh|lh reserve`) rolls its outcome at the award, with hours
capped by the FTL filter [R: home standby ≤ 16 h]: "The phone never rang" (p 0.2: Fat 5, slots 3, 20 h), mixed (p
0.5: Fat 18, slots 2, 60 h), or "Called at 02:00 for a city you cannot pronounce" (p 0.3: Fat 30, slots 1, 85 h).
The `instructor` background uses p 0.1 for the first outcome, with the difference moved to the third.

### 5.2 Award (resolved inside the `bid` act)

`bid a [b [c]] [f0|f1|f2]` takes up to 3 distinct sheet lines and an optional favour of 0–2 goodwill, which is spent
whether or not the bid wins. Preference *k* (0-based) wins with probability
`p = clamp(0.5 + (catSen − pop)/40 − 0.20k + 0.10·karma + 0.20·favour·[k=0] + 0.05·att(crewing), 0.05, 0.98)`.

The first win takes the line, and a first-choice win resets karma. If every preference fails, the award is Reserve,
karma +1 (max 3), and the log reads "AWARDED: RESERVE. CONGRATULATIONS ON YOUR FLEXIBILITY. FAIRNESS POINTS +1."
Fairness points nod to the European airlines that rotate rosters rather than bid on pure seniority [R]. Badges are
LIKELY (p ≥ 0.8), EVEN (≥ 0.5), LONG SHOT (≥ 0.2) and DREAM ON. The view gives a badge per rank position, plus exact
p with the Spreadsheet Brain trait.

### 5.3 Junior junk, seasons, FTL

**December [R folklore]:** lines with pop < 50 set `award.xmas`, which costs HM −15 at payday unless
`flags.xmas_swap` was set this roster; popular lines get pop +20. **Junior penalty:** catSen < 20 gives MO −2 per
roster ("You are No. 1,412 of 1,430."). **FTL filter [R: ORO.FTL.210]:** a line is `blocked: "FTL"` if
`sum(last 11 of hist) + hrs > 1000` or `yearHours + hrs > 900`, with the log line "CREWING REGRETS YOU ARE LEGALLY
TOO TIRED TO EXPLOIT." **No-dominance lint:** no non-reserve line may Pareto-dominate another in its table on (pay×,
−fat, slots, mor, −pop). The tables above pass.

## 6. Cast

Each seed draws 3 captains, 2 FOs, 1 purser, 1 crewing and 1 examiner from a pool of 20 [I], all at `att` 0.

| Slot | Pool (name: type) |
|---|---|
| captain | Brandt: checker · Okafor: legend · Lindqvist: silent · Moreau: monologuer · Vasquez: legend · Hughes: monologuer · Kowalczyk: checker · Abernathy: legend, over 60 and multi-pilot only [R] |
| fo | Sanne: cool · Tobias: nervous · Priya: cool · Dimitri: nervous · Kev: cool |
| purser | Bernadette: chicken keeper · Luca: unflappable |
| crewing | Gerald: biscuits · Mireille: spreadsheets |
| examiner | Dr Hollis: "interesting" · Captain Ng: silent |

An event with `cast: {slot, type?}` is eligible only if a matching member exists, and the engine binds one (seeded)
into `event.who`. Text fills `{captain}`, `{fo}`, `{purser}`, `{crewing}`, `{examiner}`, `{type}` (the bound
member's type) and `{to}`/`{track}` in boss events. `att ±n` in Fx changes the bound member's attitude (clamped
−2..2), and `att` in Cond reads it. Crewing's attitude moves bid odds by 0.05 per point, and the examiner's adds 5
per point to boss and sim rolls. A captain at att 2 unlocks "cover my Christmas" in `swap_xmas`. The ending card
lists the cast with attitudes.

## 7. Data format (closed)

`content.js` defines `PILOT_CONTENT = {lines, reserve, events, endings, ambitions, backgrounds, traits, items, cast,
jokes, positions}`. It holds data only. Lints reject functions and any key outside the sets below.

### 7.1 Cond (used by `when` and `req`)

```js
Cond = {
  fatigue?, health?, home?, morale?, file?, prof?, goodwill?, cash?, debt?, kids?, coSen?, catSen?,
  hours?, age?, skel?, published?, slots?, att?,        // [lo, hi] inclusive; slots = award.slots; att = bound member
  position?: PosId[], fleet?: "SH"|"LH", seat?: "FO"|"CPT", airline?: "X"|"M",
  months?: int[], stageMin?: int, stageMax?: int, partner?: string[],
  flagsAll?: string[], flagsNone?: string[], items?: string[], trait?: string, absMin?: 1|2|3,
  never?: true                                          // always false; renders a locked joke choice
}
```

### 7.2 Fx, Choice, Outcome, Event

```js
Fx = {
  fatigue?, health?, home?, morale?, file?, prof?, goodwill?, cash?, debt?, kids?, published?, skel?,
  prep?, karma?, simFails?, att?,                       // numeric deltas (bars clamp 0-100)
  flag?: string[], unflag?: string[],                   // flag: flags[k] += 1; unflag: delete
  follow?: { id, in },                                  // in rosters; 0 = push to the front of the queue now
  mod?: { key, v, turns },                              // section 7.3; turns 99 = rest of run
  item?: string, set?: { partner?, simFails?, skel? }, end?: EndingId
}
Choice  = { label, req?: Cond, fx?: Fx, rk?: 0|1|2|3, kind?: "m"|"e", own?: true, log?: string,
            roll?: { stat?: string, mod?: int, p?: number }, ok?: Outcome, fail?: Outcome }
Outcome = { fx?: Fx, rk?, kind?, own?, log?: string }
Event   = { id, title, tier: 1|2|3, tags: string[], when?: Cond, cast?: { slot, type? }, weight?: number,
            once?: boolean, cooldown?: number, cooldownKey?: string, scheduled?: boolean, text, choices: Choice[] }
```
**Resolution.** Apply the choice's `fx`. With a `roll`, draw once and apply `ok` on success or `fail` otherwise. Then
`state.rk = max(rk, choice.rk, outcome.rk)` (kind `m` beats `e`; `own` sticks if any part sets it). "25% something
bad" is `roll: {p: 0.75}` with the bad part in `fail`. **Roll odds** are `p` when given, else `clamp(0.5 + (v + mod −
55)/50, 0.1, 0.9)`, where `v` is the stat value, goodwill × 15, `(att + 2) × 25`, or the derived `boss = prof +
8·prep + 5·att(examiner) + 10·flags.boss_retry` (−10 for dynasty). Choices with a roll show badges like bids. A
choice whose `req` fails is listed with `locked: reason` (the first failing Cond key in words); `never` reads "THE
MAINFRAME IS NOT THAT KIND OF GAME." **Defaults:** weight 3, cooldown 8, once false; tier-3 rarities use weight 0.3.

### 7.3 Mod keys (closed)

`payMult` (added to the award's pay×), `cashPerRoster` (€ at payday), `homePerRoster`, `fatPerRoster` and
`moralePerRoster` (bar deltas at payday), and `popAdj` (added to every line's pop). A mod gets `until = turn + turns`
and expires at payday once `turn ≥ until`.

### 7.4 Lints (test.js)

Every event has ≥ 2 choices, ids are unique, and follow ids exist. **Effect floor:** every choice has at least one
significant branch among `fx`, `ok` and `fail`, meaning |Δ| ≥ 10 on a bar or prof, |Δcash| ≥ 500, |Δgoodwill| ≥ 2,
or any `att`, flag, unflag, follow, mod, item, set, end, published, skel, kids or prep. Tags come from `TAGS`, all
Cond, Fx and mod keys come from the closed sets, and content holds no functions.

`TAGS` = any, sh, lh, early, late, biz, party, winter, layover, ot, pt, beach, us, asia, lockdown, ulr, berth, night,
reserve, skip, follow.

### 7.5 Shorthand used in §8 (transcribe mechanically)

`F HP HM MO FI PR GW $ D SK PB KD` are fatigue, health, home, morale, file, prof, goodwill, cash, debt, skel,
published and kids; `F+10` is a delta. `att+1` targets the bound member. `rk2m` is `rk: 2, kind: "m"` (mandatory
occurrence), `rk1e` uses kind `e` (embarrassment), and a trailing `*` sets `own`. `+flag:x` and `-flag:x` set and
clear flags. `→id@n` is a follow and `mod:key±v/n` a mod for n turns. `?p0.7` and `?roll(stat±m)` are rolls with
`ok[...]` and `fail[...]` branches (a missing branch is empty). `req(...)` is a Cond, `[never]` is `req: {never:
true}`, and a quoted string is `log`. In the tags column, `seat FO`, `F 65+` and similar map to `when`, and `cast X
Y` maps to `cast: {slot: X, type: Y}`.

## 8. Events

### 8.1 Selection (built at the end of the `bid` act)

1. **Queue order.** Scheduled events come first: `boss` on the last roster of stages 1–4; `sim_check` when
   `turn ≥ simDue` (then simDue += 6; a boss in the same roster replaces it and counts as it); `medical` when
   `turn ≥ medDue` (then += 12, or 6 at age ≥ 60). Stage 5 adds `medical` on rosters 1 and 4 and `last_line_check`
   on roster 5. Follow-ups with `due ≤ turn` come next, dropped if their event's `when` fails, then exactly one drawn event.
2. **Pool.** Eligible events are not scheduled, not tagged `follow` or `skip`, satisfy `when`, share a tag with the
   award (or carry `any`), are off cooldown and unspent if `once`, and can bind their cast slot. Events with the same
   `cooldownKey` share one cooldown.
3. **Weight.** `weight × A[absurdity][tier] × (1.5 if tags ≠ ["any"])`.

| Absurdity | Tier 1 | Tier 2 | Tier 3 |
|---|---|---|---|
| 1 By the Book | 1.5 | 1.0 | 0.1 |
| 2 Line Ops (default) | 1.0 | 1.0 | 0.6 |
| 3 Unhinged Ops | 0.6 | 1.0 | 2.0 |

4. **SKIP** draws one `skip`-tagged event with the same weighting. **Payday** may put `skeleton_surfaces` (§9.2) and
   `low_month` (morale ≤ 25, cooldown 6) at the front of the next roster's queue.

### 8.2 Drafts (74)

| id | T | tags / when / cast | Text | Choices |
|---|---|---|---|---|
| `platinum_elsewhere` | 1 | any; cast purser | 14C is "Platinum with a different airline" and wants 1A. [F: entitled pax] | Back {purser}: att+1 ?p0.75 fail[FI−10] · Flight-deck biscuit diplomacy: GW−2 MO+5 · Explain in person: F+5 ?p0.7 ok[MO+10] fail[→viral@0] |
| `do_you_know_who` | 1 | biz | A man holding the door asks if you know who he is. | Wait for him: FI−5 ?p0.4 ok[FI+15 "The CEO's brother-in-law."] · Close the door: FI+3 →vip_letter@2 |
| `vip_letter` | 2 | follow | His four-page letter names you twice in bold. | Rebut in writing: F+10 ?roll(file) ok[FI+5] fail[FI−10] · Apologise: MO−10 · Frame it: MO+10 FI−5 |
| `unruly_divert` | 2 | party; seat CPT | A stag party ignores crew instructions over Lyon. [R: 1 in 480 flights] | Divert: F+15 HM−5 FI+5 rk2m · Continue with the restraint kit used: ?roll(prof) ok[MO+10 rk2m] fail[FI−10 rk3m] |
| `unruly_fo` | 2 | party; seat FO; cast captain | The same stag party. {captain} ({type}) asks what you think. | Recommend diverting: F+15 att+1 rk2m · "Your call": MO−10 att−1 rk2m |
| `doctor_onboard` | 1 | any | "Is there a doctor on board?" Three answer. One is a doctor of philosophy. [R: ~7% divert] | Divert: F+12 HM−5 FI+5 rk1m · Trust the cardiologist: ?p0.85 ok[MO+10] fail[F+20 rk1m] · Let the philosopher reassure: req(absMin 3) MO+10 +flag:philosopher rk1e |
| `influencer` | 2 | biz layover | An influencer with 2M followers wants "a day in the life". | Allow after landing: MO+5 ?roll(file) ok[FI+10] fail[FI−10 →viral@0] · Decline: MO−3 →influencer_review@1 |
| `influencer_review` | 2 | follow | A 40-second video says your PA was "giving morgue". | Post a reply: MO+10 FI−5 →viral@0 · Ignore it: MO−10 · Ask comms: GW−2 FI+5 |
| `viral` | 2 | follow | You are trending. The thumbnail decides whether you are a hero or a villain. | Lean in: MO+15 FI−10 +flag:famous · Let comms handle it: FI+10 MO−5 · Delete your apps: MO−10 HM+10 |
| `clap_landing` | 1 | any; seat FO; cast captain | Passengers clap after a landing the flight data recorder will remember. | PA "That was the captain": MO+10 att−1 · Bow at the door: MO+10 F+3 · Debrief it honestly: PR+10 |
| `peacock` | 3 | any | A passenger insists his peacock is an emotional support animal. | Accept with paperwork: MO+10 rk1e · Refuse: FI+3 MO−10 · Let the purser decide: GW−2 +flag:peacock |
| `pet_in_hold` | 2 | sh; months 5–7 | There is a dog in the hold, it is 31 °C, and the ATC slot is in 40 minutes. | Ask for ground air and lose the slot: FI−5 MO+10 · Ask Ops for a new slot: ?roll(goodwill) ok[MO+10] fail[GW−2] · Depart now: MO−15 |
| `captain_monologuer` | 1 | lh; seat FO; cast captain monologuer | Ten hours with {captain}, a monologuer. [F: the captain's tone sets the flight] | Become the audience: F+10 att+2 · Set polite boundaries: PR+10 att−1 · Put your headset on: F−10 att−2 |
| `captain_silent` | 1 | any; seat FO; cast captain silent | {captain} has said four words since Frankfurt, and two of them were "gear up". | Enjoy the silence: F−10 att+1 · Make conversation: MO−10 att−1 · Study the QRH: PR+10 |
| `captain_legend` | 1 | any; seat FO; cast captain legend | {captain} is a legend. The purser brings them the good biscuits unasked. | Ask for advice: PR+10 att+1 · Ask about the command course: prep+1 att+1 · Talk about yourself: MO+5 att−2 |
| `captain_checker` | 1 | any; seat FO; cast captain checker | {captain} corrects your read-back of a read-back. | SOP by the book: F+10 FI+5 att+1 · Push back on the nitpick: ?roll(prof) ok[MO+10 att+1] fail[FI−5 att−2] · Grey-rock them: MO−10 |
| `you_set_tone` | 1 | any; seat CPT; cast fo | {fo} ({type}) is fresh from the Shuttle and terrified of you. [F] | Relaxed: MO+10 att+1 · Strict SOP: FI+5 att−1 · Walk them through the Innsbruck brief: PR+5 att+2 |
| `cool_fo_karaoke` | 2 | layover; cast fo cool | {fo} is cool. Suspiciously cool. They know a karaoke bar. [F] | Go: MO+12 F+10 ?p0.8 fail[→viral@0] · Sleep: F−10 att−1 · Go "for one": F+15 MO+8 att+1 |
| `checklist_skip` | 2 | any; seat FO; cast captain | {captain} wants to skip a checklist item "to save the slot". | Challenge them: FI+5 att−2 · Hint: ?roll(prof) ok[att+1] fail[MO−10] · Comply: SK+3 |
| `microsleep` | 1 | any; F 65+ | You jolt awake, and the other pilot is reading the paper. [R: 77% report microsleeps] | Tell them and file a fatigue report: F−10 rk2m* · Brief controlled rest next time: F−10 +flag:controlled_rest · Coffee, say nothing: F+5 SK+3 |
| `swap_xmas` | 1 | any; months 10–11; cast captain | {captain} begs you to take their Christmas trip. | Take it: GW+2 att+2 HM−12 · Refuse: GW−1 att−1 · Ask them to cover yours: req(att 2–2) +flag:xmas_swap att−1 |
| `strike_ballot` | 2 | any; airline M | The union ballots for strike action over pensions. [R: 2026 strikes] | Vote yes: GW+2 →strike_day@1 · Vote no: GW−2 "The ballot is secret. Your face is not." · Abstain: MO−10 |
| `strike_day` | 2 | follow | Strike day. The strike fund covers part of the lost pay. [R] | Picket with biscuits: $−800 GW+2 ?p0.5 ok[mod:payMult+0.05/99] fail[MO−10] · Stay home: $−800 HM+10 |
| `crew_meals` | 2 | any; cast captain | Pilots eat different meals by procedure, and you both want the fish. [R folklore] | Take the pasta: MO−5 att+1 · You both have the fish: ?p0.85 ok[MO+10] fail[F+15 FI−10 rk2m*] |
| `galley_prank` | 2 | any; cast purser | There is a rubber chicken in your flight bag. | Retaliate: MO+10 att+1 · Report it: FI+3 att−2 · Adopt it: MO+5 +flag:chicken |
| `jumpseat_request` | 1 | any; seat CPT | A commuter from another airline asks for your jump seat. | Accept: GW+2 +flag:jumpseat_friend · Decline: GW−2 |
| `roster_change_2300` | 1 | any | "YOUR ROSTER HAS CHANGED" arrives at 23:04 on a day off. | Read it: F+3 GW+2 · Leave it until 09:00: MO+10 ?p0.7 fail[F+12] |
| `annual_leave_bid` | 1 | any; months 0 | The summer leave bid goes by seniority. You got two weeks in November. | Swap with a parent of school-age kids: GW+2 HM−10 · Take November: MO+10 HM−5 "Lanzarote is lovely in November." |
| `bird_strike` | 1 | sh | A pigeon, looking smug, meets the radome. | Return to stand: F+10 rk1m · Continue after checks: req(seat CPT) rk1m ?roll(prof) ok[MO+10] fail[FI−10 F+10] |
| `eng_fire_warning` | 2 | any | ENG 2 FIRE on climb-out. It is probably a sensor, and you do not find out by guessing. | Full drill and return: F+15 PR+5 FI+5 rk2m · The nearest suitable airport is Bordeaux: F+12 rk2m ?p0.5 ok[MO+10 "Good hotel."] fail[F+5] |
| `min_fuel` | 1 | any | The fuel office emails your extra-fuel league table. You are an outlier. | Keep carrying extra: FI−5 +flag:fuel_outlier · Take the minimum: FI+5 ?p0.6 fail[→holding_pattern@0] |
| `holding_pattern` | 2 | follow | You are holding at the hub with fuel at the planned minimum. | Declare MINIMUM FUEL and divert: F+12 HM−5 rk1m · One more lap: ?p0.6 ok[F+10 HM−5 rk1m "Minimum fuel call logged."] fail[rk3m* FI−15 MO−10 "MAYDAY FUEL."] |
| `discretion` | 1 | any; seat CPT; cast crewing | Ops asks for commander's discretion: 2 more hours. [R: ORO.FTL.205(f)] | Extend after consulting the crew: F+15 att+1 rk1m · Refuse: F−10 att−1 |
| `discretion_fo` | 1 | any; seat FO; cast captain | {captain} asks how you feel about two more hours. | "Fine": F+15 rk1m · "I'm fatigued": F−10 att+1 |
| `atc_strike` | 1 | sh; months 2–6 | French ATC is on strike. You are overflying France, or rather you are not. [R] | Comedy PA: MO+10 F+5 · Reroute via the Alps: F+12 · Cancel: HM+10 FI−3 |
| `deicing_queue` | 1 | winter | You are 14th in the de-icing queue with 1 h 50 of duty left. | Wait: ?p0.5 ok[MO+5] fail[F+12 rk1m] · Cancel and nightstop: HM−10 MO+5 |
| `crosswind` | 2 | any | The wind gusts to 33 kt against a company limit of 35, and planespotters are streaming. | Go around and divert: F+10 PR+5 FI+10 rk1m "Training sends: nice decision." · Land it: ?roll(prof) ok[MO+10] fail[FI−10 F+10 rk2m] |
| `laser` | 1 | sh | A green laser hits the cockpit on short final. [R] | Full report and a police statement: F+12 FI+5 rk1m · Shrug it off: SK+3 MO+3 |
| `mel_christmas_tree` | 1 | any | The aircraft arrives with 11 deferred defects, and the MEL says it can go. | Accept it: MO−10 · Refuse the 12th (APU out at a hot outstation): FI+5 F+10 rk1m |
| `diversion_no_handling` | 2 | any; seat CPT; cast purser | You have diverted to a field where the airline has no handling, and 180 people need hotels. | Your own credit card: $−9000 mod:cashPerRoster+3000/3 · {purser} sorts it out: att+1 GW+2 F+10 |
| `airac_midnight` | 2 | lh | The navigation database expires at 00:00 UTC, mid-flight. | Cross-check with the other pilot: PR+10 F+3 · Trust the engineer: ?p0.8 fail[rk1m FI−5 MO−10 "A navaid moved 400 m."] |
| `left_licence_home` | 1 | any; cast crewing | Your licence is in yesterday's shirt. | Taxi home: $−90 F+10 · Ask {crewing} for Reserve: GW−2 att−1 · Fly without it: [never] |
| `ash_cloud` | 3 | any; once; weight 0.3 | A volcano closes European airspace for 6 days, and you are in Lisbon. [R: 2010] | Enjoy it: MO+12 HM−8 · Take the heroic train home: $−600 HM+10 · Volunteer for repositioning: $+900 FI+5 F+10 |
| `seagull_flightdeck` | 3 | sh; weight 0.3 | A seagull has entered the flight deck in Palma and has opinions. | Shoo it: F+10 rk1e · Name it: MO+10 +flag:gull · Hand it the QRH: ?p0.3 ok[PB+1] fail[MO−5 rk1e] |
| `gulf_offer` | 2 | any; hours 5000+; once | A Gulf carrier offers tax-free pay and a villa. | Take it seriously: +flag:gulf_offer · Use it as leverage: ?roll(file) ok[FI+10 GW+2] fail[FI−10] · Delete it: MO+10 |
| `ccq_offer` | 2 | any; airline M; once; weight 1 | Training wants volunteers for cross-crew qualification. [R: A320→A350 in 8 days] | Volunteer: F+10 +flag:ccq · Not now: GW+2 |
| `fatigue_call` | 1 | any; F 80+ | You are not fit to fly. You are 80% sure. [R: 69% fear refusing] | Call fatigued: F−30 rk1m ?p0.5 fail[$−700 "Your airline docks it."] · Fly: F+10 ?p0.75 fail[rk2m* SK+3] · Call in sick: F−25 SK+1 |
| `sim_check` | 1 | scheduled; cast examiner | OPC with {examiner}: an engine fire at V1, at 03:00 on your body clock. [R: every 6 months] | Study the night before: F+10 HM−5 ?roll(prof+10) ok[set simFails 0, FI+5] fail[simFails+1 FI−10 →sim_retest@1] · Wing it: ?roll(prof) with the same ok and fail · Biscuits for the examiner: req(absMin 2) GW−1 att+1 ?roll(prof) with the same ok and fail "They eat them and fail your go-around anyway." |
| `sim_retest` | 1 | follow; cast examiner | The retest. {examiner} says "interesting". | Study: F+10 ?roll(prof+15) ok[set simFails 0, FI+5] fail[simFails+1] · Ask {examiner} for advice first: att+1 ?roll(prof+5) ok[set simFails 0] fail[simFails+1] |
| `medical` | 1 | scheduled | Class 1 renewal. The doctor asks about your back, your sleep and how things are. [R] | Disclose everything: HP+15 -flag:med_concealed ?roll(health) fail[mod:payMult−0.4/2 "Temporarily unfit. Sick pay."] · Talk to peer support, then disclose: HP+10 MO+10 HM+5 -flag:med_concealed · Leave things out: +flag:med_concealed |
| `line_check` | 1 | any; once per stage (cooldown 5); cast examiner | {examiner} sits in the jump seat, "just observing". | Fly naturally: ?roll(prof) ok[FI+10] fail[FI−5 PR+5] · SOP theatre: F+10 FI+5 · Small talk: ?roll(att) ok[att+1 FI+5] fail[att−1] |
| `crew_dinner` | 1 | layover; cast purser | Crew dinner, with report at 07:00. {purser} orders another round at 01:30. [R: 0.2 g/l, random tests] | Juice and bed: F−10 att−1 · Stay, then call in unfit at 06:00: $−1000 MO−5 · Stay and fly anyway: [never] |
| `boss` | 1 | scheduled; cast examiner | The stage-end board. Pick the application this stage was for. | One generated choice per crossroads option leaving the current position (excluding stay, quit and gulf): "Apply: {to}" +flag:track:{to} →boss_test@0 · Don't apply this time: MO+10 F−10 |
| `boss_test` | 1 | follow; cast examiner | The board: two days, three sim sessions and {examiner}. | Give it everything: F+15 ?roll(boss) ok[+flag:boss_ok:{track}] fail[+flag:boss_retry MO−10] · Sleep first, then go: F−10 ?roll(boss−10) with the same ok and fail |
| `hotel_fire_alarm` | 1 | layover; cast purser | A fire alarm at 03:10. Forty crew stand in pyjamas in a car park. | Help the hotel staff: F+10 GW+2 · Call home from the car park: HM+10 F+6 · Sleep in the crew bus: F−10 att−1 |
| `jetlag_ramen` | 1 | asia us | You are wide awake at 03:00 local time. | 24-hour ramen: MO+10 HP−3 · Melatonin and blackout blinds: F−10 · Call home (they are at dinner): HM+10 F+5 |
| `hotel_lockdown` | 2 | lockdown | The security brief: the hotel, the gym, and the hotel. | Gym every day: HP+10 MO−3 · Crew-room cinema: GW+2 MO+5 · Audiobook: PR+10 |
| `local_guide` | 3 | lh layover | A man called "Captain Joe" offers to show you the real city. | Go: ?p0.5 ok[MO+15] fail[$−300 F+10] · Decline: F−10 |
| `berth_fart` | 3 | berth; F 50+ | Above 2A, in the crew bunk, your digestion files its own report. [F; R: crown bunks above the forward cabin] | Hold it until landfall: F+12 · Release and trust the insulation: F−15 ?p0.5 fail[MO−5 rk1e* +flag:berth →berth_letter@2] · Earplugs, sleep through it: req(items earplugs) F−15 |
| `berth_letter` | 3 | follow | 2A writes about "a low rumble from the ceiling, recurring". | Report it honestly: FI+5 MO−10 ?p0.5 ok[PB+1] · Blame turbulence: SK+1 · Send 2A some fruit: $−80 MO+10 |
| `rest_seat` | 3 | berth; once | Your rest seat is a curtained business-class seat, and 7K is photographing you asleep. [R: older widebodies] | Wave: MO+10 →viral@0 · Pretend to be a passenger: F−10 · Move to the galley: F+10 GW+2 |
| `what_day_is_it` | 1 | any; F 70+ | You tell the cabin it is Tuesday. It is Saturday, and you have missed something at home. [F] | Apologise with flowers: $−60 HM−10 · Pretend you knew: HM−15 · Buy a weekday pill organiser: MO+10 +flag:organiser |
| `missed_birthday` | 1 | any; slots 0–2; partner partnered | Your partner's birthday is on day 3 of the trip. | Swap the trip: GW−2 HM+5 · Video call from the hotel: HM−10 · Courier the big gift: $−500 HM−3 |
| `boiler` | 1 | any; months 10,11,0,1 | The boiler dies. | Pay now: $−2200 · Cold showers: HP−5 MO−10 · Ask your parents: MO−10 HM+5 |
| `partner_job` | 2 | any; stageMin 2; partner partnered | Your partner is offered a job in Lisbon. | Move and commute: +flag:commuter HM+12 · Ask them to decline: HM−15 · Go long-distance: mod:homePerRoster−6/5 MO+5 |
| `low_month` | 1 | follow | It has been a low month. The peer support line is staffed by pilots. [R: CAT.GEN.MPA.215] | Talk to peer support: MO+15 HM+5 · Take a month of leave: mod:payMult−0.5/1 MO+20 HM+10 · Push through: MO−5 F+10 |
| `please_elaborate` | 1 | follow | Safety would like you to elaborate on "NIL FURTHER." | Elaborate: F+10 FI+3 · Reply "See above": FI−10 |
| `skeleton_surfaces` | 1 | follow | Safety would like to discuss an event from 14 months ago. | Confess: FI−min(30, 3·skel) MO−10 set skel 0 (engine-computed fx) · Stonewall: ?roll(file) ok[MO−10] fail[FI−25] |
| `retirement_plan` | 1 | any; stageMin 5; once; weight 20 | The pension office brochure has a sailboat on it. | Top up your pension: $−5000 +flag:pension · Buy the actual boat: $−15000 MO+15 +flag:boat · Plan to retire at 60: +flag:early |
| `last_line_check` | 1 | scheduled; cast examiner | Your last line check, with {examiner} in the jump seat. The view lists the cast. | Fly it by the book: FI+10 +flag:clean_finish · Make one last PA: MO+15 +flag:last_pa · Let the FO land it: GW+2 MO+10 +flag:handed_over |
| `downturn` | 2 | skip; weight 1 | A downturn, and junior pilots are furloughed. | Take unpaid leave: $−8000 HM+15 · Go part-time: $−4000 F−10 · Hang on: ?roll(coSen+30) fail[$−6000 MO−15] |
| `kid_news` | 1 | skip; partner partnered | Two lines on a test. | Celebrate: KD+1 HM+15 · Celebrate, then bid part-time next stage: KD+1 HM+20 mod:popAdj−20/5 |
| `wedding` | 1 | skip; partner partnered; once | Your partner says, "So, are we doing this?" | A big wedding: $−25000 HM+20 · Registry office and a pub: $−2000 HM+10 · "After the next upgrade": HM−15 |
| `flat_or_rent` | 1 | skip; once | The bank says pilots are "low risk". | Buy a flat: D+200000 $−20000 HM+10 +flag:owner · Keep renting: $+5000 MO−5 |

The `boss` choices and the `skeleton_surfaces` confession are the only engine-generated parts. Both are written as
special cases in engine.js, keyed by event id.

## 9. Reports

### 9.1 Volume

[F] The friend writes at least one report per flight. [R] Most flights need only a tech-log entry, and voyage reports
or mandatory occurrence reports (EU 376/2014, due within 72 h) follow events, so the game splits paperwork in two.
**Rk 0 is automatic:** at payday `reportsFiled += round(award.hours / 2)` (about one per sector), and the log
prints a seeded joke, for example "ASR #4,211: Seat 31F reclines with intent. FILED." **Rk ≥ 1 is a decision:**
the event screen shows the outcome and the report form, and `r <style>` adds 1 to `reportsFiled`.

**Jokes** (T3 only at absurdity ≥ 2): coffee maker U/S (smells of fish) · seat 31F reclines with intent · hairspray
set off the lavatory smoke detector · tug driver waved with the wrong hand · flight-deck door squeaks in B-flat ·
sick bag returned "unused, for a refund" · tray table 14C has a smiling face · (T3) lavatory 3L reported haunted by
two cabin crew independently.

| Style | Effect (rk of this event) |
|---|---|
| `t` thorough | F +6, FI +3×rk; `own` adds FI +2 (just culture: honest self-reports protect you) |
| `b` brief ("NIL FURTHER.") | 35%: `please_elaborate` follows next roster |
| `c` creative (witty and accurate, never invented) | MO +6, then roll(prof): ok PB +1 and FI +2; fail FI −8 ("a chat with the Chief Pilot"). Silver Tongue gives +20 |
| `s` skip | F −3, skel += rk × (kind m ? 3 : 1) |

### 9.2 Skeletons

At payday, `skeleton_surfaces` is queued with `p = min(0.5, 0.04 × skel)`. Medical concealment is separate: with
`flags.med_concealed` set, each later `medical` first rolls p 0.3, and a hit ends the run at `grounded` with the
verdict variant "Non-disclosure is a licence offence." Disclosing at any medical clears the flag.

## 10. Days off, shop, skips, payday

### 10.1 PAYSLIP (one pick)

Payday (§10.4) runs on entering PAYSLIP. **THE CRASH [F]** is `crash = [F ≥ 60 + adj] + [F ≥ 85 + adj]`, where
`adj` is +10 each for Sleeps Anywhere and Blackout curtains and −10 for Light Sleeper. Crashed slots apply `sleep` at
half effect, with the log line "SLEPT 19 H. DAY OF WEEK: UNKNOWN." Then `free = max(0, award.slots − crash)`, and
`off <pick>` applies `free ×` the pick's per-slot effect and closes the roster.

**Picks, per slot [I]:** `sleep` F −10, HP +1 · `home` HM +6, MO +1 ("friends" when single) · `study` PR +3,
prep +1 · `hustle` (ground-school teaching) $ +350, F +5, HM −2 · `gym` HP +3, MO +2, F +2.

**Free actions.** `buy <item>`, and `pay <n>` with 100 ≤ n ≤ min(cash, debt).

### 10.2 Duty Free (permanent items)

| id | Item | € | Effect [I] |
|---|---|---|---|
| `headset` | Noise-cancelling headset | 900 | LH lines Fat −3 |
| `curtains` | Blackout curtains | 150 | Crash adj +10 |
| `insurance` | Loss-of-licence insurance | 120/mo, added to bills | `grounded` becomes `grounded_insured` [R: often arranged via the union] |
| `espresso` | Espresso machine | 600 | F −2 per roster; HP −1 every third roster |
| `counselling` | Couples counselling | 200/mo, added to bills | Home decay × 0.6 |
| `earplugs` | Earplugs and eye mask | 12 | Unlocks berth choices |
| `porsche` | Second-hand Porsche | 18,000 | MO +15 once, then +1 per roster; HM −5 once |
| `wheelie` | Wheelie flight bag whose wheels work | 300 | MO +1 per roster |

### 10.3 SKIP and FLASH

**Skip length** is `min(seeded 2–4, max(1, floor((64 − age) / stagesLeft)))` years. Each setting applies per year;
"F →" sets fatigue to the target.

| Setting | $ | Hours | F → | HP | HM | MO |
|---|---|---|---|---|---|---|
| `grind` | +18k | +800 | 50 | −4 | −8 | −3 |
| `bal` | +10k | +650 | 35 | −1 | −2 | 0 |
| `home` | +3k | +350 | 20 | +2 | +6 | +2 |

Each skip year also gives coSen +8 and yearsOnScale +1, applies debt interest and service 12 times, ages the
pilot, and refills `hist` with `hours/12` per month (within the 900 h cap [R]). Bars clamp at a minimum of 1 during
drift, so a skip never fails the run. The skip event resolves after the drift. **FLASH** applies the chosen setting
until 65 (60 with `flags.early`), with the same clamp; `flags.pension` multiplies the final cash by 1.3. **On-course
roll:** with ambition `four_stripes` or `left_seat`, if the next crossroads option toward it has its non-boss
requirements met after 10 more years of drift, the engine takes it with p 0.6 and logs "Y+10: upgraded."

### 10.4 Payday (exact order)

1. **Money.** `debt += round(debt × 0.005)` (0.0025 for secondcareer), `service = min(debt, 900)`, then
   `cash += pay − bills − service` and `debt −= service`. `pay` and `bills` come from §4, with mods and the bills
   items.
2. **Fatigue.** `fatigue += award.fat − 10` + fatPerRoster + items (headset, espresso) + commuter (+6).
3. **Health.** If F > 70, `health −= floor((F − 70) / 4)` (×0.7 with Iron Constitution). If F < 35, health +2.
   Long haul gives −1, and age > 50 gives −1.
4. **Home.** `home −= ((4 − slots) × 3 + 2×stage + 2×kids) × (counselling ? 0.6 : 1)`, then add homePerRoster. The dog
   quirk gives −1 more.
5. **Morale.** `morale += award.morale − 1` + moralePerRoster + items. catSen < 20 gives −2, the dog gives +1, and
   military multiplies losses by 0.75.
6. **Christmas** (§5.3). With gourmand, a layover-tagged award gives $ −200 and MO +3.
7. **Counters.** coSen +1, yearsOnScale +1/12, hours and yearHours += award.hours, hist push (keep 12), prof +1 (max
   80), age +1/12, month+1 (month 0 resets yearHours). Check the ATPL thaw, file Rk 0 reports, expire mods, and queue
   `skeleton_surfaces` (§9.2) and `low_month` (morale ≤ 25) for the next roster.
8. **Divorce.** If home ≤ 0 and partnered: halve cash if it is positive, set partner to divorced, home 35 and MO
   −15, and log "The Settlement." to the logbook.
9. **Fail checks** (§12.1), in table order.

## 11. Views (what the UI renders)

`getView(state)` is pure and shows no effects (only bid-sheet line stats and odds badges).
```js
View = {
  v: 1, phase, seed, absurdity, turn, stage, turnInStage, rostersInStage,
  header: { month: "MAR", year: 2, weekday: "WED?", position: "X-SH-FO", positionName, airline, type: "A320",
            bars: { fatigue, health, home, morale, file }, cash, debt, goodwill,
            seniority: { n, of }, rattle: 0|1|2, ambition: { id, name } | null },
  log: string[],                 // lines from the last act (award text, payslip lines, crash, jokes)
  actions: Action[],             // every legal action; pay is enumerated as [100, 1000, max]
  // exactly one of these, by phase:
  setup:      { step: "background"|"trait", backgrounds?: [{ id, name, blurb, locked, unlockHint }],
                perks?: [{ id, name, blurb }], quirk?: { id, name, blurb } },
  bid:        { lines: [{ id, name, payMult, fat, slots, morale, tags, xmas, blocked?: "FTL",
                badges: [b0, b1, b2], exact?: [p0, p1, p2] }], maxPrefs: 3, favourMax, karma },
  month:      { award: { id, name, reserveText? }, queueLeft,
                event: { id, title, tier, text,                      // templates filled
                         cast?: { name, slot, type, att },
                         choices?: [{ i, label, locked?, badge? }],  // before choosing
                         outcome?: string,                           // after choosing
                         report?: { rk, kind, styles: [{ id, label, risk: "none"|"low"|"high" }] },
                         castList?: [{ name, slot, att }] } },       // last_line_check only
  payslip:    { lines: [{ label, amount }], net, crash: { slots, text }, free,
                picks: [{ id, label, perSlotText }], shop: [{ id, name, price, owned, affordable }], debtMin: 900 },
  ambition:   { options: [{ id, name, blurb }], current },
  skip:       { years, flash: boolean, event?: View["month"]["event"],
                settings: [{ id, label, perYearText }] },
  crossroads: { options: [{ to, name, reqs: [{ text, met }], legal, effectText }],
                ambitionChange?: { cost, options: [{ id, name }] } },
  end:        { ending: { id, name, verdict }, ambition: { id, name, met }, score, rank, stamps: string[],
                logbook: string[], cast: [{ name, att }], reportsFiled, seed }
}
```

**Month steps.** The screen starts with `choices`. After `c i` it shows `outcome`. If rk ≥ 1 it also shows `report`
and waits for `r`. Otherwise the next queued event, or the payslip, appears with the previous outcome in `log`.

## 12. Endings, ambitions, score

### 12.1 Fail states (checked at payday, in this order)

| id | Trigger | Verdict sketch |
|---|---|---|
| `grounded` | health ≤ 0, or a surfaced concealment | "Your medical is suspended. Your houseplants report record attention." |
| `grounded_insured` | as `grounded`, with insurance | "Unfit to fly, fit to invoice. €80,000 and a fruit basket." |
| `burnout` | morale ≤ 0 | "You resigned by PA. The passengers clapped. You run a café called Final Approach." |
| `bankrupt` | cash < −15,000 | "The bank repossessed your flight bag. The wheels still don't work." |
| `fired` | file ≤ 0, or simFails ≥ 2 | "Your badge no longer opens the crew room. It never opened the good biscuits." |
| `ghost` | home ≤ 0 while single or divorced | "Reception knows your name. Nobody else does." |

### 12.2 End-of-run endings (first match wins)

| P | id | Condition | Verdict sketch |
|---|---|---|---|
| 10 | `gulf` | Took gulf | "Tax-free, a villa, sand in the FMS. You send Crewing a postcard, and they roster it for Christmas." |
| 9 | `legend` | M-LH-CPT, home ≥ 60, health ≥ 50, not quit | "Four stripes, one marriage, both knees. The junior FOs fight to fly with you." |
| 8 | `required_reading` | published ≥ 4, file ≥ 70 | "Your report on the haunted lavatory is now taught at three airlines." |
| 7 | `lh_marriage` | M-LH-CPT and (home < 40 or divorced), not quit | "61 sunrises over the Atlantic this year, and none over breakfast." |
| 6 | `senior_fo` | M-LH-FO, catSen ≥ 70, morale ≥ 60, not quit | "You never got the fourth stripe. You did get every Cape Town in February for nineteen years." |
| 5 | `dusseldorf` | seat CPT, fleet SH, not quit | "Command at last. Your kingdom is 180 seats and a 25-minute turnaround." |
| 4 | `lifer` | airline X, not quit | "Loyal to the Shuttle. They named a crew-room mug after you. It's chipped." |
| 3 | `dead_inside` | netWorth ≥ 400k, morale < 35 | "Mortgage paid. Pension maxed. You check the roster on holiday." |
| 2 | `happily_grounded` | quit, home ≥ 60 | "You learned what day it is. It's Sunday. It has always been Sunday." |
| 1 | `still_flying` | otherwise; quitters get "You left. The mainframe kept your seat warm." | "The mainframe has filed you under 'Pilot'." |

**Verdict suffixes from flags:** `chicken` adds "...and the rubber chicken retired with you.", `gull` adds "Gull
Whisperer.", and `handed_over` adds "You flew your last with {cast member with the highest att}."

### 12.3 Ambitions (picked after stage 1)

`four_stripes` Four Stripes, Long Haul (M-LH-CPT at the end) · `left_seat` Any Left Seat (seat CPT at the end) ·
`cape_town` Every Cape Town in February (ending `senior_fo`) · `home_dinner` Home for Dinner (home ≥ 70 at the end,
never divorced) · `debt_zero` Debt Zero (debt 0 and netWorth ≥ 250k) · `required` Required Reading (published ≥ 4) ·
`tax_free` Tax-Free (ending `gulf`).

### 12.4 Score

`score = career + floor(hours/50) + clamp(floor(netWorth/1000), −100, 300) + home + health + morale + 25·published
− 10·skel + (ambition met ? 500 : 0) − (fail ? 150 : 0)`.

Career points are X-SH-FO 0, M-SH-FO 100, X-SH-CPT 150, M-LH-FO 200, M-SH-CPT 300 and M-LH-CPT 400. Ranks run
Cadet (< 300), Line Pilot (< 600), Senior First Officer (< 900), Base Captain (< 1200) and Absolute Unit of the
Skies. Stamps come from the rare flags gull, ash, philosopher, chicken and famous. The logbook reveal shows up to 5
`logbook` lines (first award, first crash, the settlement, first published report, last event) and "Reports filed:
N".

## 13. Replayability

**Backgrounds.** Locked ones need their id in `options.unlocked` (the UI keeps `pilotlife.unlocked` in localStorage).

| id | Start | Perk | Flaw |
|---|---|---|---|
| `selfsponsored` | age 24, D €110k, $2k, PR 55, 250 h | Morale floor 10 | The debt |
| `bonded` | age 23, D €35k, $1k, PR 55, FI 60 | FI +10 | €20k buyout to leave X before stage 3 [R] |
| `military` | age 33, D 0, $8k, PR 70, HM 45 | Morale losses × 0.75 | Fewer years left |
| `instructor` | age 28, 1,500 h (atpl set), D €60k, $500, PR 65 | Licence already thawed | Fewer reserve "phone never rang" rolls (p 0.1) |
| `secondcareer` | age 38, $40k, D €90k, PR 50 | Interest 0.25% | Shorter skips |
| `dynasty` (locked: any CPT ending) | age 25, GW 4, FI 60, D €80k | Bid p +0.10 | Boss −10 |
| `returner` (locked: `fired`) | age 35, FI 30, 3,000 h, coSen 30 | Hours | `line_check` once per stage, scheduled |
| `gulfreturnee` (locked: `gulf`) | age 45, $200k, 9,000 h, M-SH-FO, starts at stage 2 | Cash | HM 30 |

**Traits.** SETUP offers 3 seeded perks, the player keeps 1, and one random quirk is added. Perks: `sleeper`
(crash adj +10), `iron` (health loss ×0.7), `unionrep` (GW +1 per stage), `spreadsheet` (exact odds), `silver`
(creative +20), `airbuslifer` (starts with `ccq`). Quirks: `lightsleeper` (crash adj −10), `gourmand`, `dog`,
`commuter` (sets `flags.commuter`), `overexplainer` (thorough F +3 and FI +1 more).

**Other levers.** Seeded sheets and casts, chains (berth, influencer and viral, fuel, strike, hotel, partner), rare
tier-3 events, and a Daily Roster (seed `YYYY-MM-DD`, background `selfsponsored`, absurdity 2). The next content
batch should be stage-specific (`stageMin`/`stageMax`), so stage 4 never sees stage 1 cards.

## 14. Engine, CLI, tests

### 14.1 Files (lab repo: no build step, no package.json)

```
pilot-life/index.html   UI: inline script, <script src=content.js>, <script src=engine.js>, Umami tag
pilot-life/content.js   PILOT_CONTENT, data only
pilot-life/engine.js    newGame, getView, act, isOver, result, parseMove, replay (pure)
pilot-life/cli.js       stateless agent frontend
pilot-life/sim.js       policies, balance report, --check
pilot-life/ui-check.js  Playwright screenshots and a11y snapshots per screen type
pilot-life/test.js      node:test (run: node --test pilot-life/)
```
Shared files are classic scripts ending with `typeof module === "object" ? (module.exports = X) : (globalThis.X =
X)`, so the page works from `file://`. engine.js loads `require("./content.js")` in Node and reads
`globalThis.PILOT_CONTENT` in the browser. The engine never calls `Math.random`, `Date` or `document`, and a test
greps for them. `act` does `structuredClone(state)`, mutates the clone and returns `{state, log}`. Any action not
deep-equal to an entry in `getView(state).actions` throws `Error("illegal: ...")`, except multi-line bids (§14.2).

### 14.2 API and move grammar

```js
newGame(seed, { absurdity?, background?, traits?, unlocked? }) -> State
getView(state) -> View            act(state, action) -> { state, log }
isOver(state) -> boolean          result(state) -> View["end"] | null
parseMove("bid c a f1") -> Action replay(seed, opts, moves: string[]) -> State   // moves.reduce over act
```

```
SETUP       bg <id> -> {t:"bg", id}          trait <id> -> {t:"trait", id}
BID         bid <l> [<l> [<l>]] [f0|f1|f2] -> {t:"bid", prefs, favour}       (favour defaults to 0)
MONTH/SKIP  c <i> -> {t:"choose", i}  (1-based text, 0-based JSON)          r t|b|c|s -> {t:"report", style}
PAYSLIP     buy <id> -> {t:"buy", id}   pay <n> -> {t:"pay", amount}   off <pick> -> {t:"off", pick}
AMBITION/X  amb <id> -> {t:"amb", id}   x <to> -> {t:"cross", to}  (to = PosId | stay | quit | gulf)
SKIP/FLASH  skip grind|bal|home -> {t:"skip", setting}
```
Moves are joined with `;` in `--moves` and in the `?moves=` URL parameter. The illegal-move check for
`{t:"bid"}` accepts any ordering of 1–3 distinct sheet lines with favour ≤ min(2, goodwill), and `getView` lists
the single-line bids plus the favour range.

### 14.3 CLI (stateless)

`node pilot-life/cli.js --seed X [--abs 2] --moves "bg selfsponsored; trait sleeper; bid c a f1"` replays the moves
(about 1 ms) and prints the current decision frame:
```
moves: bg selfsponsored; trait sleeper; bid c a f1
AWARDED: NIGHTSTOP TOUR. CREWING NOTES YOUR BISCUITS.
T01 MAR Y1 WED | PTARMIGAN SHUTTLE FO A320 | No. 399 of 420 | €2,000 DEBT 110k | GW 0
FAT 20 HP 80 HOME 60 MOR 65 FILE 50 | RATTLE - | AMBITION -
== THE MONTH 1/1: COOL FO, KARAOKE (T2) == Sanne (cool, att 0)
Sanne is cool. Suspiciously cool. They know a karaoke bar.
 1 Go [EVEN]   2 Sleep   3 Go "for one"
> c 1-3
```
`--json` prints `{view, moves}` on one line, and `--debug` adds the applied Fx per move for balance work. The exit
code is 0 for a decision or END frame, and 2 for an illegal move, which also lists the legal moves.

### 14.4 sim.js

`node pilot-life/sim.js --policy all --n 500 [--abs 2] [--check] [--trace seed]`

A policy is `{bid, choose, report, off, cross, skip, amb}`, each a function of `(view, state, content)`. The bases
are `random`, `greedyCash`, `familyFirst` and `seniorityHoarder`. Each ending or ambition bot is a preset that
overrides `cross`, `skip`, `report` and `amb` on a base. The report (≤ 30 lines) gives, per policy, ending %, fail %,
median rosters, score mean ± sd and stage-end medians of cash, debt, fatigue and home; per line, pick share and
award rate; per event, fire counts, never-fired events, and choices picked under 3% under random play. `--trace
seed` prints one run as CLI frames.

**`--check` targets [I]** (exit 1 on any FAIL): each ending bot reaches its ending in ≥ 20% of seeds; no ending
exceeds 30% under random play; random play fails 25–40% of runs; non-failing runs complete 23 rosters; no line
exceeds a 35% pick share under greedy play; each ambition bot meets its ambition in 15–60% of runs.

### 14.5 test.js (behaviour, not internals)

The suite checks behaviour, not internals:
1. **Determinism and resume.** The same seed and moves give deepEqual states, and a JSON round-trip at turn 12
   continues to an equal end state.
2. **Fuzz.** Over 200 seeds, random legal actions never throw, bars stay in 0–100, runs end within 400 acts, and
   `result` is non-null.
3. **Legality.** Listed actions are accepted. An unknown line, `c 9`, an unaffordable buy and `r` at rk 0 throw.
4. **Rules.** Award (catSen 100 beats pop 0; all-fail gives Reserve and karma +1; a first-choice win resets karma;
   rank penalty). Crash (F 60 → 1 slot, F 85 → 2, moved by curtains and traits). Each fail state and divorce from a
   crafted state plus one payday. Ending priority, including a quitter at M-LH-CPT. Reports (`s` at rk2m adds skel 6,
   at rk1e adds 1; `t` with `own` at rk 1 gives FI +5). FTL (with the last 11 rosters at 910 h, hoover is blocked).
5. **Lints.** §7.4, the no-dominance lint, and the purity grep.

**ui-check.js.** `index.html?seed=X&abs=2&moves=<urlencoded>` deep-links any state through `replay`. The script
loads one move list per screen type: setup, bid, month with a report, payslip, ambition, skip, crossroads and end.
It screenshots each at 390, 768 and 1280 px into `pilot-life/.ui-check/` (gitignored), saves an accessibility
snapshot, and fails on console errors. It runs with `npx playwright` and the cached browsers, without a
package.json.

## 15. UI notes

- **Look.** A crew-scheduling mainframe: green or amber phosphor, a monospace grid, F-key labels on buttons ("F3
  BID", "F7 FILE ASR"), a typewriter award reveal, and parody payslip items ("ALLOWANCE: SANDWICH, PARTIAL").
- **Screens.** Setup (crew ID card), Bid sheet, The Month (teletype with the report form inline), Payslip and days
  off, Ambition card, Skip (logbook pages), Crossroads board, and the Ending card (verdict, ambition stamp, score,
  stamps, logbook reveal, cast, seed).
- **Header.** Two lines that fit a 390 px phone: five bars, cash and debt, goodwill tokens, seniority number,
  filing-cabinet rattle, and the weekday with its "?".
- **Input.** Keyboard first (number keys, Enter, Esc), with large tap targets in one column on phones.

## 16. Deferred

Deferred items are the Heavy-Paperwork quirk, Polyglot, Training Captain, a Gulf direct-entry captain variant,
other home bases, pre-airline training stages, and the second no-dominance invariant (sim.js only reports it). The
friend should review the accuracy of `crew_dinner`, `medical`, `checklist_skip`, `fatigue_call` and
`holding_pattern` first.
