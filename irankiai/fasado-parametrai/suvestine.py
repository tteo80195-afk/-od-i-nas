# Kiek atsitiktinių pastatų visi fasadai teisingi: python3 suvestine.py <json katalogas> <pastatų katalogas>
import json,sys,glob,os
from collections import Counter
g,v=Counter(),Counter();bl=[];did=0;per=Counter()
for t in sorted(glob.glob(sys.argv[2]+'/*.tiesa')):
    N=os.path.basename(t)[:-6];T=json.load(open(t));gr=['visi','karkasas '+T['karkasas'] if T['karkasas'] else 'su tarpais iki %d cm'%round(T['tarpai']*100) if T['tarpai'] else 'be tarpų','planas '+T['rusis'],*('sklypo siena: '+q for q in T.get('sklypas',[]))]
    for q in gr: v[q]+=1
    try: J=json.load(open(f'{sys.argv[1]}/{N}.json'))
    except Exception: bl.append((N,'nėra rezultato'));continue
    F=[f for f in J['facades'] if f['kind']!='minor'];kl=[]
    for q in T['fas']:
        c=[f for f in F if abs((f['angle_from_project_y']-q['proj']+180)%360-180)<.5]
        f=min(c,key=lambda f:abs(f['length']['value']-q['length'])+abs(f['height']['value']-q['height']),default=None)
        if not f: kl.append(f"nėra {q['length']:.2f}");continue
        F.remove(f);d=max(abs(f['length']['value']-q['length']),abs(f['height']['value']-q['height']))
        if d>.01: kl.append(f"{f['length']['value']}x{f['height']['value']} vietoj {q['length']:.3f}x{q['height']:.3f}")
        else: did=max(did,d)
        if T['tarpai'] and f['length']['confidence']=='high': per['su tarpais, bet pasitikėjimas aukštas']+=1
        if not T['tarpai'] and not T['karkasas'] and f['length']['confidence']!='high': per['be tarpų, bet pasitikėjimas ne aukštas']+=1
    if F: kl.append(f"per daug: {[(f['length']['value'],f['height']['value']) for f in F]}")
    if kl: bl.append((N,gr[1],T['rusis'],T['aukstai'],T['pjuvis'],*kl))
    else:
        for q in gr: g[q]+=1
for q in v: print(f'{q}: {g[q]} iš {v[q]}')
print('didžiausias nuokrypis teisinguose, mm',round(did*1000,2),dict(per))
for q in bl[:int(sys.argv[3]) if len(sys.argv)>3 else 15]: print(*q,sep=' | ')
