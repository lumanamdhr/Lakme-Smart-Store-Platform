# Run from the backend folder:  python evaluate_chatbot.py
import sys,types
sys.path.insert(0,'.')
from text_utils import *
src=open('chatbot.py').read()
s=src.index('INTENT_EXAMPLES = {'); e=src.index('# Flatten')
exec(src[s:e])
data=[(t,i) for i,v in INTENT_EXAMPLES.items() for t in v]
L=list(INTENT_EXAMPLES)+['unknown']
cm={a:{b:0 for b in L} for a in L}; wrong=[]
for k,(t,i) in enumerate(data):
    tr=data[:k]+data[k+1:]
    toks=[tokenize(x) for x,_ in tr]; idf=compute_idf(toks)
    q=to_tfidf_vector(tokenize(t),idf); best,bi=0,None
    for tk,(_,j) in zip(toks,tr):
        sc=cosine_similarity(q,to_tfidf_vector(tk,idf))
        if sc>best: best,bi=sc,j
    p=bi if best>=0.15 else 'unknown'
    cm[i][p]+=1
    if p!=i: wrong.append((t,i,p,round(best,3)))
names=['Product Search','Recommendation','Order Status','Unknown']
print("CONFUSION MATRIX (rows = actual; columns = "+", ".join(names)+")")
for n,c in zip(names,L[:3]): print(f"  {n:15}", *[f"{cm[c][x]:3}" for x in L])
print("\nCLASSIFICATION REPORT        Precision  Recall  F1-Score  Support")
rows=[]
for n,c in zip(names,L[:3]):
    tp=cm[c][c];pred=sum(cm[a][c] for a in L);sup=sum(cm[c].values())
    P=tp/pred if pred else 0;R=tp/sup;F=2*P*R/(P+R) if P+R else 0
    rows.append((P,R,F))
    print(f"  {n:25}{P:9.2%}{R:8.2%}{F:10.2%}{sup:9}")
print(f"  {'Macro Average':25}"+"".join(f"{sum(x)/3:{w}.2%}" for x,w in zip(zip(*rows),(9,8,10)))+f"{len(data):9}")
ok=sum(cm[c][c] for c in L)
print(f"\nAccuracy: {ok}/{len(data)} = {ok/len(data):.2%}")
print("\nWRONG PREDICTIONS")
for t,i,p,sc in wrong: print(f"  '{t}': expected {i}, got {p} ({sc:.2f})")