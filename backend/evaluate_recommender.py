# Run from the backend folder:  python evaluate_recommender.py
# Only reads the database. Nothing is changed.
import random
from collections import defaultdict
from database import SessionLocal
from models import Product, Sale, SaleItem
from recommender import build_content_vectors, cosine_similarity

K, TRAIN_SHARE, SEED = 4, 0.8, 42

db = SessionLocal()
products = db.query(Product).all()
ids = {p.id for p in products}
vectors = build_content_vectors(products)
rows = (db.query(SaleItem.sale_id, SaleItem.product_id)
        .join(Sale, Sale.id == SaleItem.sale_id)
        .filter(Sale.status == "completed").all())
db.close()

baskets = defaultdict(set)
for sale_id, pid in rows:
    if pid in ids:
        baskets[sale_id].add(pid)
sales = [baskets[s] for s in sorted(baskets) if len(baskets[s]) > 1]
random.Random(SEED).shuffle(sales)
cut = int(len(sales) * TRAIN_SHARE)
train, test = sales[:cut], sales[cut:]
if not train or not test:
    raise SystemExit("Not enough sales with 2 or more different products.")

co = defaultdict(int)
for b in train:
    for i in b:
        for j in b:
            if i != j:
                co[(i, j)] += 1
max_co = max(co.values())

print(f"Products: {len(products)}  Training sales: {len(train)}  Test sales: {len(test)}")
for name, w in [("Content only", 1.0), ("Co-purchase only", 0.0), ("Hybrid (0.5)", 0.5)]:
    tp = fp = fn = tn = hits = cases = 0
    for basket in test:
        for item in sorted(basket):
            def score(p):
                return (w * cosine_similarity(vectors[item], vectors[p.id])
                        + (1 - w) * co.get((item, p.id), 0) / max_co)
            ranked = sorted((p for p in products if p.id != item), key=score, reverse=True)
            rec = {p.id for p in ranked[:K]}
            actual = basket - {item}
            t = len(rec & actual)
            tp += t
            fp += len(rec) - t
            fn += len(actual) - t
            tn += len(ids) - 1 - len(rec | actual)
            hits += t > 0
            cases += 1
    pr = tp / (tp + fp)
    rc = tp / (tp + fn)
    f1 = 2 * pr * rc / (pr + rc) if pr + rc else 0
    print(f"\n{name}  ({cases} test cases)")
    print(f"  TP={tp}  FP={fp}  FN={fn}  TN={tn}")
    print(f"  Precision@{K}={pr:.4f}  Recall@{K}={rc:.4f}  F1@{K}={f1:.4f}  Hit rate@{K}={hits/cases:.4f}")