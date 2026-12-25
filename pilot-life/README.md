# Pilot Life

Pilot Life is a parody career sim about a first officer at Ptarmigan Airways, a fictional European airline. You bid for
rosters, survive events, file reports and try to reach 65 with your home life intact. The design is in
`docs/specs/pilot-life-design.md`.

## Play

Open `pilot-life/index.html` in a browser; it works from `file://`. `?seed=N` starts a seeded run, and `&abs=1|2|3`
sets the absurdity. A link with `&moves=...` replays a run as a sandbox, which never overwrites your saved run.

## Files

| File | Role |
|---|---|
| `content.js` | All data and text: events, lines, cast, backgrounds, endings. Edit content here. |
| `format.js` | The closed condition and effect language that content uses. |
| `engine.js` | The pure, seeded engine: `newGame`, `getView`, `act`, `parseMove`, `formatMove`. |
| `index.html` | The UI. It renders `getView` and sends `act`. |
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

## Playtest with agents

The CLI replays the whole move list on every call, so an agent plays by appending moves:

```sh
node pilot-life/cli.js --seed 42 --moves ""
node pilot-life/cli.js --seed 42 --moves "bg bonded; trait silver"
```

The last line lists the legal moves. `--json` prints machine output, and `--debug` shows the effects applied.
`node pilot-life/sim.js --trace 9` prints one bot run with all its text, which makes a text review cheap.
