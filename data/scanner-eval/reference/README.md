# Reference DB fingerprints (eval only)

`db.f32` + `db_labels.txt` are a snapshot of **approved** `photos.embedding_siglip` vectors from production Neon (2,017 rows at export). No binder images are stored.

Regenerate locally (needs `DATABASE_URL`):

```sh
node scripts/scanner-eval/export-db-embeddings.mjs data/scanner-eval/reference
```

`truck-makes.json` maps each catalog slug to a manufacturer slug for optional make accuracy in `score.py`.