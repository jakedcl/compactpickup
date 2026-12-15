# Scanner eval

Measure `/scan` accuracy on held-out photos with the same browser embedder and Python scorer as production.

Full write-up: [docs/scanner.md](../../docs/scanner.md#how-well-it-works-evaluation).

## Public set (in repo)

- Photos + manifest: `data/scanner-eval/public/`
- Reference fingerprints: `data/scanner-eval/reference/db.f32` (+ `db_labels.txt`, `truck-makes.json`)
- Baseline gate: `data/scanner-eval/baseline.json`
- Run: `bash scripts/scanner-eval/run-public-eval.sh` (needs numpy, Playwright Chromium, taught SigLIP weights)

## Scripts

| Script | Purpose |
|---|---|
| `embed.mjs` | Fingerprints in headless Chromium via `src/lib/clip/browser.ts` |
| `score.py` | Same matching as `src/lib/binder/scan.ts`; `--check`, `--tune-cutoff`, `--json` |
| `export-db-embeddings.mjs` | Export approved `embedding_siglip` rows from Neon |
| `fetch-commons-eval.mjs` | Refresh public JPEGs + manifest from Commons pins |
| `build-commons-pins.mjs` | Regenerate `commons-pins.json` from category map |
| `run-public-eval.sh` | End-to-end public eval + baseline check |

CI: `.github/workflows/scanner-eval.yml` (path-filtered). Production probe: `.github/workflows/scan-api-health.yml`.