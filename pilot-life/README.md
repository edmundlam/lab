# Pilot Life

Pilot Life is a parody career sim about a first officer at Air Frousse, a fictional French airline. You bid for
rosters, survive events, file reports and try to reach 65 with your home life intact.

## Play

Open `pilot-life/index.html` in a browser; it works from `file://`. `?seed=N` starts a seeded run, and `&abs=1|2|3`
sets the absurdity. A link with `&moves=...` replays a run as a sandbox, which never overwrites your saved run.

## Files

| File | Role |
|---|---|
| `content.js` | All data and text: events, lines, cast, backgrounds, endings. Edit content here. |
| `format.js` | The closed condition and effect language that content uses. |
| `engine.js` | The pure, seeded engine: `newGame`, `getView`, `act`, `parseMove`, `formatMove`. |
| `view.js` | The pure state-to-view projection that the engine exposes as `getView`. |
| `index.html` | The UI. It renders `getView` and sends `act`. |
| `printer.js` | The line printer's pure part: a bid slip's rows and the print timings for the PRINTING setting. |
| `gloss.js` | The tap-to-explain terms: dotted words in the text open a glossary note. Browser only. |
| `style.css` | The page styles. |
| `cli.js` | A stateless text frontend for agent playtests. |
| `sim.js` | Bot policies and the balance report. `--check` gates the balance targets. |
| `test.js` | node:test behaviour tests, including a lint of the content. |
| `ui-check.js` | Playwright screenshots of every screen at 375px and 1280px, plus basic a11y checks. |

## Check

Run these from the repo root:

```sh
node --test pilot-life/test.js
node pilot-life/sim.js --policy all --n 300 --check
node pilot-life/ui-check.js        # screenshots go to context/notes/2026-12-25-pilot-life/ui/
```

## Analytics

The page sends Umami custom events through `track()` in `index.html`. It does nothing when Umami is missing or blocked, never throws, and sends nothing from replay links, resumed runs or sandboxes. No event carries the seed. The Umami script tag's `data-domains` limits tracking to `edmundlam.github.io`, so a play on localhost or a LAN address sends no events at all, and a local playtest never shows up in the dashboard.

| Event | Data | Fired |
|---|---|---|
| `run_start` | family, background | when the background is picked |
| `stage` | stage, roster | when setup ends and when each later stage begins; the last one a run sends shows how far it got |
| `event_choice` | event (id), choice (index in the event's choice list) | on every event choice |
| `run_end` | ending (id), rosters, failed, score (bucket: `<250`, `250-500`, `500-1000`, `1000+`) | when a run ends |
| `gloss_tap` | term (a glossary key, or `cast:<Name>` for a crew name chip; the names are fictional) | when a dotted term is opened |

## Playtest with agents

The CLI replays the whole move list on every call, so an agent plays by appending moves:

```sh
node pilot-life/cli.js --seed 42 --moves ""
node pilot-life/cli.js --seed 42 --moves "bg bonded; trait silver"
```

The last line lists the legal moves. `--json` prints machine output, and `--debug` shows the effects applied.
The legal-move line lists `off <pick>` (all free days on one pick). The engine also accepts a split such as `off home2+sleep1`, with counts that sum to the free days, and `off home0` when there are no free days.
`node pilot-life/sim.js --trace 9` prints one bot run with all its text, which makes a text review cheap.
