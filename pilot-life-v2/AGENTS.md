# Pilot Life 2: rules for agents

Run all commands from the repo root. Work in a git worktree on a feature branch, never in the main checkout.

## Gates

`pilot-life-v2/gates.sh` exits non-zero when any step fails. Choose the mode by the moment:

- On each commit that changes code or content, run `gates.sh --fast`. It runs lint and the fast tests, then stops (about 3 s).
- Before you push, before each review round and after your last change, run `gates.sh` (about 60 s).
- `gates.sh --long` runs the full gates with `sweep.js --n 2000` (90 to 120 s). `pl-ship` runs it once after the last review change.
- A commit that changes only `*.md` files or files under `.claude/` needs no gate, because no gate reads them. A push that adds only such commits needs no full gate either.
- If the full gates fail at the end of a branch, find the commit with `git bisect run pilot-life-v2/gates.sh`.

The full gates run these two steps in order and stop at the first failure:

1. `node pilot-life-v2/lint.js`
2. `node --test` on every `pilot-life-v2/test*.js` except `test-balance*.js`

Then they run the three slow steps at the same time, prefix each output line with the step's name in brackets, and print each step's time:

3. `node --test pilot-life-v2/test-balance.js`, the balance gate: it runs `checkParallel` (`sim.js` `check` on worker threads) at n=300 in both modes at every offered base, so `gates.sh` does not call `sim.js --check` again.
4. `node pilot-life-v2/ui-check.js --out <temp dir>`, which needs Playwright (see the header of `ui-check.js`)
5. `node pilot-life-v2/sweep.js --n 300` (`--n 2000` under `--long`), which plays every mode at every base (hidden ones too) and fails on a crash, a run with no ending, or a meter out of range

To run the sim by hand, write `--mode full` literally. In zsh, a variable holding `"--mode full"` expands to one argument, so the sim silently runs highlights.

## Adding an airline

Run `node pilot-life-v2/new-base.js <id> "<Airline name>" "<Sister name>"`. It writes hidden-base stubs in `content/airlines/`, registers the id in `content/index.js` and adds the script tags to `index.html`. Replace every TODO, add cards, and run `gates.sh`. No gate checks balance at a hidden base, so before you unhide one, run `node pilot-life-v2/sim.js --check --base <id>` in both modes (`--mode highlights` and `--mode full`). Use `{airline}` and `{sister}` in cards, never the airline's own name, unless the card is gated to that base.

## Cache-buster

Every `?v=` in `index.html` must be identical, and a publish needs a new value. Bump all of them once per branch, with a value that differs from `git show origin/staging:pilot-life-v2/index.html`. A new `?v=` resets players' in-progress saves.

## Git

- Never use `git stash` while worktrees exist. The stash is shared across them.
- Run `git pull --ff-only` on master before you branch.
- Format commits as `{feat/bugfix/doc/refactor} :: {imperative message}`.

## Logs and handoffs

- Run `date` for every timestamp you write. Do not guess the time.
- The latest handoff is `ls -t context/handoffs | head -1`. The `context/` folder is gitignored and exists only in the main checkout.

## Publishing

Publish only when the owner asks, because it ships to players. Follow step 8 of the `pl-ship` skill (`.claude/skills/pl-ship/SKILL.md`), which checks `?v=` against staging and then runs `publish-it`.

Every published HTML page keeps the Umami tag in its `<head>`. `index.html` has it today.
