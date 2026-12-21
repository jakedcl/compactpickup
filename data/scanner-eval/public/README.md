# Public scanner eval set

Openly licensed photos from [Wikimedia Commons](https://commons.wikimedia.org/) used to regression-test `/scan` without checked-in third-party auction photos.

- **`manifest.json`**: one row per photo (slug label, license, author, Commons URLs, sha256 of the committed JPEG).
- **`images/`**: 640px max-edge JPEGs derived from Commons thumbnails (~30–80 KB each). Full-resolution files stay on Commons.

## Split

Holdout vs dev is **not** hand-picked. For each photo id, `holdout` when `sha256(id)[0] % 5 === 0` (~20% holdout). See `manifest.json` → `splitRule`.

## Refresh

```sh
node scripts/scanner-eval/fetch-commons-eval.mjs
```

Only CC0, CC-BY, CC-BY-SA, and public-domain files pass license checks. If a catalog slug has no acceptable hit, the script exits non-zero and lists `slugsMissing` in the manifest.

## Run eval

```sh
# Install taught SigLIP weights first (see public/models/siglip2-base-ft20261112/README.md)
SIGLIP_VISION_ONNX_URL='https://compactpickup.dcldev.com/models/…/vision_model_q4.onnx' npm run install:siglip-vision
bash scripts/scanner-eval/run-public-eval.sh
```

Reference DB fingerprints live in `data/scanner-eval/reference/` (exported from Neon approved photos, no images).