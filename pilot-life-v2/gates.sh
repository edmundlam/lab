#!/usr/bin/env bash
# Runs every Pilot Life v2 gate from the repo root and stops at the first failure.
# Usage: pilot-life-v2/gates.sh
set -euo pipefail
cd "$(dirname "$0")/.."

step() {
  local name=$1; shift
  local start=$SECONDS
  echo "== $name"
  "$@"
  echo "   ok ($((SECONDS - start))s)"
}

step "lint" node pilot-life-v2/lint.js
step "tests" node --test pilot-life-v2/test*.js
step "ui-check" node pilot-life-v2/ui-check.js --out "$(mktemp -d)"
step "sim --check, highlights" node pilot-life-v2/sim.js --check --n 300
step "sim --check, full" node pilot-life-v2/sim.js --check --n 300 --mode full

step "invariant sweep, n=300" node pilot-life-v2/sweep.js --n 300

echo "gates: all passed in ${SECONDS}s"
