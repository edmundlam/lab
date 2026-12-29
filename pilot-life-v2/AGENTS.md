# Pilot Life 2: rules for agents

Run all commands from the repo root. Work in a git worktree on a feature branch, never in the main checkout.

## Gates

Run `pilot-life-v2/gates.sh` before every commit that changes code or content. It exits non-zero when any step fails. It runs these two steps in order and stops at the first failure:

1. `node pilot-life-v2/lint.js`
2. `node --test` on every `pilot-life-v2/test*.js` except `test-balance*.js`

Then it runs the three slow steps at the same time. It prefixes each output line with the step's name in brackets, and prints each step's time:

3. `node --test pilot-life-v2/test-balance.js`, the balance gate: it runs `checkParallel` (`sim.js` `check` on worker threads) at n=300 in both modes, so `gates.sh` does not call `sim.js --check` again.
4. `node pilot-life-v2/ui-check.js --out <temp dir>`, which needs Playwright (see the header of `ui-check.js`)
5. `node pilot-life-v2/sweep.js --n 300`, which plays every mode at every base (hidden ones too) and fails on a crash, a run with no ending, or a meter out of range

To run the sim by hand, write `--mode full` literally. In zsh, a variable holding `"--mode full"` expands to one argument, so the sim silently runs highlights.

## Adding an airline

Run `node pilot-life-v2/new-base.js <id> "<Airline name>" "<Sister name>"`. It writes hidden-base stubs in `content/airlines/`, registers the id in `content/index.js` and adds the script tags to `index.html`. Replace every TODO, add cards, and run `gates.sh`. Use `{airline}` and `{sister}` in cards, never the airline's own name, unless the card is gated to that base.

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

Publish only when the owner asks, because it ships to players. Follow step 9 of the `pl-ship` skill (`.claude/skills/pl-ship/SKILL.md`), which checks `?v=` against staging and then runs `publish-it`.

Every published HTML page keeps the Umami tag in its `<head>`. `index.html` has it today.
