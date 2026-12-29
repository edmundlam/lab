# CREWTRAK/87: A Pilot Life

CREWTRAK/87: A Pilot Life is a text game about an airline pilot's career. The code calls it Pilot Life 2. You pick a background and a home life, bid for rosters, and work through trips of event cards. Each choice trades rest, home, friends, file, morale and career against each other, and the run ends in one of several endings when you retire or burn out. Each airline base has its own cards and cast, and some bases are hidden.

## Play it locally

Serve the folder and open it in a browser, because the game loads its scripts and art by relative URL:

```
cd pilot-life-v2 && python3 -m http.server 8000
```

Then open http://localhost:8000/. Add `?seed=NAME` to the URL to replay a seed.

To play without a browser, `node pilot-life-v2/cli.js --seed 42 --moves "bg cadet; home kids"` prints the screen and the legal moves for a stateless replay.

## Files

| Path | What it holds |
| --- | --- |
| `index.html`, `style.css`, `ui.js` | The browser game. `index.html` loads every script with a `?v=` cache-buster. |
| `engine.js`, `rules.js`, `view.js`, `rng.js`, `moves.js` | The game rules, with no browser code, so Node runs them too. |
| `content/` | All text and tuning: decks, ladder, endings, and `airlines/<id>-{base,work,life}.js` per base. |
| `lint.js` | Content lint. |
| `sim.js`, `sim-worker.js`, `cli.js` | The balance simulator, the worker thread its `--check` runs on, and the stateless command-line player. |
| `test*.js`, `ui-check.js` | Node tests and the browser UI check. |
| `gates.sh` | Runs every gate. |
| `AGENTS.md` | Rules for agents working on the game. |
