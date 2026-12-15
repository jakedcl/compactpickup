"""Score held-out scanner queries against DB fingerprints with the same matching as src/lib/binder/scan.ts.

  python scripts/scanner-eval/score.py db.f32 db_labels.txt queries.f32 query_labels.txt [makes.json]
  python scripts/scanner-eval/score.py --json ...   # machine-readable metrics on stdout
  python scripts/scanner-eval/score.py --tune-cutoff dev.f32 dev_labels.txt db.f32 db_labels.txt
  python scripts/scanner-eval/score.py --check data/scanner-eval/baseline.json ...

*.f32: float32, 768 per row (from embed.mjs, or exported from photos.embedding_siglip).
*_labels.txt: one truck slug per row, same order as the vectors.
makes.json (optional): {"slug": "make"} for make accuracy.
Needs numpy only.
"""
import argparse
import json
import sys
from collections import defaultdict

import numpy as np

CUTOFF, MARGIN, NEIGHBORS, PER_TRUCK = 0.80, 0.02, 40, 3  # keep in sync with scan.ts


def load(vec_path, label_path):
    labels = [line.strip() for line in open(label_path, encoding='utf-8') if line.strip()]
    vectors = np.fromfile(vec_path, dtype=np.float32).reshape(-1, 768)
    assert len(vectors) == len(labels), f'{vec_path}: {len(vectors)} vectors vs {len(labels)} labels'
    return vectors / np.linalg.norm(vectors, axis=1, keepdims=True), np.array(labels)


def rank(sims, labels):
    """nearestApproved (top 40 by cosine) + aggregateTruckScores (mean of best 3, padded with the 40th score)."""
    idx = np.argsort(-sims)[:NEIGHBORS]
    floor = sims[idx].min()
    groups = defaultdict(list)
    for i in idx:
        groups[labels[i]].append(sims[i])
    scores = {
        k: sum((sorted(v, reverse=True)[:PER_TRUCK] + [floor] * PER_TRUCK)[:PER_TRUCK]) / PER_TRUCK
        for k, v in groups.items()
    }
    return sorted(scores, key=lambda k: (-scores[k], k)), scores


def evaluate(db, db_y, q, q_y, makes, cutoff, margin):
    hits = {1: 0, 3: 0, 5: 0}
    make_hits = fired = fired_right = 0
    for vector, truth in zip(q, q_y):
        ranked, scores = rank(db @ vector, db_y)
        for k in hits:
            hits[k] += truth in ranked[:k]
        if makes:
            make_hits += makes.get(ranked[0]) == makes.get(truth)
        second = scores[ranked[1]] if len(ranked) > 1 else -1
        if scores[ranked[0]] >= cutoff and scores[ranked[0]] - second >= margin:
            fired += 1
            fired_right += ranked[0] == truth
    n = len(q_y)
    return {
        'n': n,
        'top1': hits[1] / n,
        'top3': hits[3] / n,
        'top5': hits[5] / n,
        'top1Count': hits[1],
        'top3Count': hits[3],
        'make': (make_hits / n) if makes else None,
        'confidentFires': fired,
        'confidentCoverage': fired / n,
        'confidentPrecision': fired_right / max(fired, 1),
        'confidentRight': fired_right,
        'cutoff': cutoff,
        'margin': margin,
    }


def print_human(metrics):
    n = metrics['n']
    make = f"  make {metrics['make']:.1%}" if metrics['make'] is not None else ''
    print(
        f"{n} queries  top-1 {metrics['top1']:.1%}  top-3 {metrics['top3']:.1%}  "
        f"top-5 {metrics['top5']:.1%}{make}"
    )
    print(
        f"confident match ({metrics['cutoff']}/{metrics['margin']}): "
        f"fires {metrics['confidentFires']}/{n} ({metrics['confidentCoverage']:.0%}), "
        f"right {metrics['confidentPrecision']:.1%}"
    )


def tune_cutoff(db, db_y, q, q_y, margin=MARGIN, min_precision=0.85):
    candidates = []
    for step in range(50, 96):
        cutoff = step / 100.0
        candidates.append(evaluate(db, db_y, q, q_y, None, cutoff, margin))
    qualified = [m for m in candidates if m['confidentPrecision'] >= min_precision and m['confidentFires'] > 0]
    if qualified:
        return max(qualified, key=lambda m: (m['confidentCoverage'], m['confidentPrecision']))
    return max(candidates, key=lambda m: (m['confidentPrecision'], m['confidentCoverage']))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--json', action='store_true')
    parser.add_argument('--tune-cutoff', action='store_true')
    parser.add_argument('--check', metavar='BASELINE.json')
    parser.add_argument('--cutoff', type=float, default=CUTOFF)
    parser.add_argument('--margin', type=float, default=MARGIN)
    parser.add_argument('paths', nargs='*')
    args = parser.parse_args()

    if args.tune_cutoff:
        q, q_y = load(args.paths[0], args.paths[1])
        db, db_y = load(args.paths[2], args.paths[3])
        best = tune_cutoff(db, db_y, q, q_y, args.margin)
        if args.json:
            print(json.dumps({'tunedOn': 'dev', 'best': best}, indent=2))
        else:
            print('tuned confident cutoff on dev (max precision, then coverage):')
            print_human(best)
        return

    if len(args.paths) < 4:
        parser.error('need db.f32 db_labels.txt queries.f32 query_labels.txt [makes.json]')
    makes = json.load(open(args.paths[4], encoding='utf-8')) if len(args.paths) > 4 else None
    db, db_y = load(args.paths[0], args.paths[1])
    q, q_y = load(args.paths[2], args.paths[3])
    metrics = evaluate(db, db_y, q, q_y, makes, args.cutoff, args.margin)

    if args.check:
        baseline = json.load(open(args.check, encoding='utf-8'))
        hold = baseline.get('holdout', baseline)
        min_top1 = hold['minTop1']
        min_top3 = hold['minTop3']
        ok = metrics['top1'] + 1e-9 >= min_top1 and metrics['top3'] + 1e-9 >= min_top3
        if args.json:
            print(json.dumps({'ok': ok, 'metrics': metrics, 'baseline': hold}, indent=2))
        else:
            print_human(metrics)
            print(f"baseline gate: top-1 >= {min_top1:.4f} top-3 >= {min_top3:.4f} -> {'PASS' if ok else 'FAIL'}")
        sys.exit(0 if ok else 1)
        return

    if args.json:
        print(json.dumps(metrics, indent=2))
    else:
        print_human(metrics)


if __name__ == '__main__':
    main()