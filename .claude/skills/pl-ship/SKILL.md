---
name: pl-ship
description: Take finished Pilot Life 2 work from a worktree branch to published. Use when the owner says ship, "pl-ship", or asks to review, PR, merge and publish pilot-life-v2 work.
---

# pl-ship

Run the steps in order and stop at the first failure. Work in a worktree on the feature branch. Read `pilot-life-v2/AGENTS.md` first, because it holds the gate list and git rules this skill relies on.

1. **Read the handoff.** In the main checkout, run `ls -t context/handoffs | head -1` and read that file. It names the goal and the open items.
2. **Clean the diff.** Run `/deslop` on the changed code and `/unslop` on changed prose, at least once each, before any review.
3. **Run the gates.** Run `pilot-life-v2/gates.sh`. It must pass from a clean run.
4. **Check the UI.** Run this step only if `git fetch origin && git diff --name-only origin/master...HEAD` lists `ui.js`, `style.css`, `index.html` beyond the `?v=` bump, `gloss.js`, `printer.js`, `sound.js`, `view.js` or a file under `art/`. `ui-check.js` already fails on horizontal overflow at 375px. Also confirm by hand, in the browser:
   - At 375px wide no screen scrolls sideways.
   - Every control shows a visible focus ring when you tab to it.
   - Text keeps readable contrast on every panel, including the receipt and the dimmed lines.
5. **Review.** Send the diff to one Opus subagent. Give its findings to the implementer and repeat until the reviewer agrees. After the last review change, run `pilot-life-v2/gates.sh --long` once. It takes 90 to 120 seconds and must exit 0. If the review changed no files, or only `*.md` files, run only `node pilot-life-v2/sweep.js --n 2000`, because the gates already passed in step 3.
6. **Open the PR.** Use the `shipit` skill. It opens a draft PR and asks the owner to approve first.
7. **Squash-merge.** Once the owner approves, run `gh pr ready <n> && gh pr merge <n> --squash`.
8. **Publish, only if the owner asks.** Publishing resets in-progress saves whenever `?v=` changes, so wait for an explicit request. Then:
   1. In the main checkout on master, run `git pull --ff-only`.
   2. Run `git fetch origin staging`. Compare `grep -o '?v=[0-9a-z]*' pilot-life-v2/index.html | sort -u` with `git show origin/staging:pilot-life-v2/index.html | grep -o '?v=[0-9a-z]*' | sort -u`. They must differ. If they match, stop and bump `?v=` in a new PR.
   3. Run the `publish-it` skill. It pushes master and fast-forwards staging. Untracked files under `.claude/plans/` or `context/` are expected in the main checkout, and `publish-it` reports them as uncommitted changes. Abort, ask the owner to commit or move them, and rerun it. Never pick its stash option, because the stash is shared across worktrees.
   4. Confirm the checkout is back on master.
