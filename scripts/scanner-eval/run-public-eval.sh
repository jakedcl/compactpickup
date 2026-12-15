#!/usr/bin/env bash
# Score the public Wikimedia eval set against committed reference fingerprints.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
REF="$ROOT/data/scanner-eval/reference"
PUB="$ROOT/data/scanner-eval/public"
WORK="$ROOT/data/scanner-eval/.work"
MANIFEST="$PUB/manifest.json"
BASELINE="$ROOT/data/scanner-eval/baseline.json"
MAKES="$REF/truck-makes.json"

mkdir -p "$WORK"

node "$ROOT/scripts/scanner-eval/build-eval-lists.mjs"

echo "Embedding public eval photos (browser pipeline)…"
node "$ROOT/scripts/scanner-eval/embed.mjs" "$WORK/all.list.txt" "$WORK/all.f32"
DEV_N="$(wc -l < "$WORK/dev_labels.txt" | tr -d ' ')"
HOLD_N="$(wc -l < "$WORK/holdout_labels.txt" | tr -d ' ')"
node "$ROOT/scripts/scanner-eval/slice-f32.mjs" "$WORK/all.f32" "$WORK/dev.f32" 0 "$DEV_N"
node "$ROOT/scripts/scanner-eval/slice-f32.mjs" "$WORK/all.f32" "$WORK/holdout.f32" "$DEV_N" "$HOLD_N"

python3 "$ROOT/scripts/scanner-eval/score.py" --json \
  "$REF/db.f32" "$REF/db_labels.txt" \
  "$WORK/holdout.f32" "$WORK/holdout_labels.txt" \
  "$MAKES" > "$WORK/holdout-metrics.json"

python3 "$ROOT/scripts/scanner-eval/score.py" --json \
  "$REF/db.f32" "$REF/db_labels.txt" \
  "$WORK/dev.f32" "$WORK/dev_labels.txt" \
  "$MAKES" > "$WORK/dev-metrics.json"

python3 "$ROOT/scripts/scanner-eval/score.py" --tune-cutoff --json \
  "$WORK/dev.f32" "$WORK/dev_labels.txt" \
  "$REF/db.f32" "$REF/db_labels.txt" > "$WORK/tuned-cutoff.json"

CUTOFF="$(python3 -c "import json; print(json.load(open('$WORK/tuned-cutoff.json'))['best']['cutoff'])")"
python3 "$ROOT/scripts/scanner-eval/score.py" --json --cutoff "$CUTOFF" \
  "$REF/db.f32" "$REF/db_labels.txt" \
  "$WORK/holdout.f32" "$WORK/holdout_labels.txt" \
  "$MAKES" > "$WORK/holdout-threshold.json"

python3 "$ROOT/scripts/scanner-eval/score.py" --check "$BASELINE" \
  "$REF/db.f32" "$REF/db_labels.txt" \
  "$WORK/holdout.f32" "$WORK/holdout_labels.txt" \
  "$MAKES"

echo "holdout metrics: $WORK/holdout-metrics.json"