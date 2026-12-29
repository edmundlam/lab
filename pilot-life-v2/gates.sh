#!/usr/bin/env bash
# Runs every Pilot Life v2 gate from the repo root. Lint and the fast tests run first and stop at the first failure.
# Then the balance tests, ui-check and the sweep run at the same time, each output line prefixed with its step's name.
# Exits non-zero when any step fails.
# --fast stops after the fast tests. --long runs the sweep at n=2000 instead of n=300.
# Usage: pilot-life-v2/gates.sh [--fast|--long]
set -euo pipefail
cd "$(dirname "$0")/.."

[ $# -le 1 ] || { echo "usage: gates.sh [--fast|--long]" >&2; exit 2; }
mode=${1:-}
case $mode in ""|--fast|--long) ;; *) echo "usage: gates.sh [--fast|--long]" >&2; exit 2 ;; esac
sweep_n=300; [ "$mode" = --long ] && sweep_n=2000

step() {
  local name=$1; shift
  local start=$SECONDS
  echo "== $name"
  "$@"
  echo "   ok ($((SECONDS - start))s)"
}

# Runs one step with each output line prefixed by [name], then prints its verdict and time. Returns the step's exit code.
labelled() {
  local name=$1; shift
  local start=$SECONDS code=0
  "$@" 2>&1 | while IFS= read -r line || [ -n "$line" ]; do printf '[%s] %s\n' "$name" "$line"; done || code=$?
  if [ "$code" -eq 0 ]; then echo "[$name] ok ($((SECONDS - start))s)"; else echo "[$name] FAILED with exit $code ($((SECONDS - start))s)"; fi
  return "$code"
}

fast=()
for f in pilot-life-v2/test*.js; do case $f in */test-balance*) ;; *) fast+=("$f") ;; esac; done
step "lint" node pilot-life-v2/lint.js
step "fast tests" node --test --test-reporter=dot "${fast[@]}"
[ "$mode" = --fast ] && { echo "gates: fast steps passed in ${SECONDS}s"; exit 0; }

shots=$(mktemp -d)
pids=()
# On any exit, a SIGTERM included, stop the steps still running (each is a subshell whose children run the command) before the shots go.
stop_steps() { for p in ${pids[@]+"${pids[@]}"}; do pkill -TERM -P "$p" 2>/dev/null || true; kill "$p" 2>/dev/null || true; done; }
trap 'stop_steps; rm -rf "$shots"' EXIT
names=("balance (sim --check, both modes, n=300)" "ui-check" "sweep n=$sweep_n")
labelled "${names[0]}" node --test --test-reporter=dot pilot-life-v2/test-balance.js & pids+=($!)
labelled "${names[1]}" node pilot-life-v2/ui-check.js --out "$shots" & pids+=($!)
labelled "${names[2]}" node pilot-life-v2/sweep.js --n "$sweep_n" & pids+=($!)

failed=0
for i in "${!pids[@]}"; do wait "${pids[$i]}" || { echo "gates: FAILED: ${names[$i]}"; failed=1; }; done
[ "$failed" -eq 0 ] || exit 1
echo "gates: all passed in ${SECONDS}s"
