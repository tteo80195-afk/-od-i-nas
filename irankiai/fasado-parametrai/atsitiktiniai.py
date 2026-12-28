# Atsitiktiniai žinomų matmenų pastatai: python3 atsitiktiniai.py <katalogas> <kiek> <sėkla>
# Ketvirtas argumentas „sklypas“ prideda sienas, kurios pastatui nepriklauso: atramines, kiemo ir išsikišusias už kampo.
# „karkasai“ – vien karkasai be sienų: L ir T planai, perdanga vienu daugiakampiu, dviem kūnais, dviem elementais, trikampiais arba su anga, kolonų 6–24.
# „pertvaros“ – į pastatą su sienomis įdedamos vidinės: išilgai ir skersai, prie įgaubto kampo fasado tęsinyje, su tarpais iki išorinių.
# Skiriasi planas, aukštai, sienų suvedimas ir tarpai kampuose, vienetai, pasukimas, šiaurė; dalis – karkasai be sienų.
import random
from braizyti import *
K,SEKLA,SKL=int(sys.argv[2]),int(sys.argv[3]),'sklypas' in sys.argv[4:];r=random.Random(SEKLA);u=lambda a,b,z=3:round(r.uniform(a,b),z)
def planas():
    w,d=u(7,28),u(6,18);t=r.choice(['stac','stac','L','T','U','Z','kryzius','nestatus','trapecija'])
    a,b=u(.3,.45)*w,u(.35,.6)*d
    if t=='stac': p=R(w,d)
    elif t=='L': p=[(0,0),(w,0),(w,b),(a,b),(a,d),(0,d)]
    elif t=='T': p=[(0,0),(w,0),(w,b),((w+a)/2,b),((w+a)/2,d),((w-a)/2,d),((w-a)/2,b),(0,b)]
    elif t=='U': c=w*.3;p=[(0,0),(w,0),(w,d),(w-c,d),(w-c,b),(c,b),(c,d),(0,d)]
    elif t=='Z': p=[(0,0),(w*.6,0),(w*.6,b),(w,b),(w,d),(w*.4,d),(w*.4,d-b/2 if d-b/2<d-1.2 and d-b/2>1.5 else d*.6),(0,d-b/2 if d-b/2<d-1.2 and d-b/2>1.5 else d*.6)]
    elif t=='kryzius': x,y=w*.3,d*.3;p=[(x,0),(w-x,0),(w-x,y),(w,y),(w,d-y),(w-x,d-y),(w-x,d),(x,d),(x,d-y),(0,d-y),(0,y),(x,y)]
    elif t=='trapecija': p=[(0,0),(w,0),(w-u(1,3),d),(u(1,2.5),d)]
    else: # nestatūs kampai: iškilas 5–6 kampų planas ant elipsės
        n=r.choice([5,6]);k=[2*math.pi*(i+u(-.22,.22))/n for i in range(n)];p=[(w/2*(1+math.cos(q)),d/2*(1+math.sin(q))) for q in k]
    return t,p
def sienos(b,st,pts,t,h,g,pjuvis,langai,tess,z=0):
    # g – kiek siena trumpesnė kiekviename gale; pjuvis: 'ist' – įstrižas galas, 'stat' – status galas
    W=[];n=len(pts);I=off(pts,t)
    for i in range(n):
        a,c=pts[i],pts[(i+1)%n];L=math.hypot(c[0]-a[0],c[1]-a[1]);d=((c[0]-a[0])/L,(c[1]-a[1])/L);m=(-d[1],d[0]);g1,g2=g[i];A=(a[0]+d[0]*g1,a[1]+d[1]*g1);C=(c[0]-d[0]*g2,c[1]-d[1]*g2)
        if pjuvis=='ist': q=[A,C,(I[(i+1)%n][0]-d[0]*g2,I[(i+1)%n][1]-d[1]*g2),(I[i][0]+d[0]*g1,I[i][1]+d[1]*g1)]
        else: q=[A,C,(C[0]+m[0]*t,C[1]+m[1]*t),(A[0]+m[0]*t,A[1]+m[1]*t)]
        w=b.add('IfcWall',st,[b.prism(q,z,z+h)],t='Tessellation' if b.sch!='IFC2X3' else 'Brep') if tess else b.add('IfcWall',st,[b.ext(b.poly(q),h)],place=(0,0,z));W.append(w)
        if langai and L>3.5 and not tess:
            k=max(1,int(L//4));an=math.degrees(math.atan2(d[1],d[0]))
            for j in range(k): x=L*(j+.5)/k;b.window(st,w,a[0]+d[0]*x,a[1]+d[1]*x,z+.9,1.1,1.3,t,an)
    return W
def pertvaros(b,st,P,t,h,nr):
    # atskiras atsitiktinumo šaltinis: kitų rūšių pastatai su ta pačia sėkla lieka tokie patys
    q=random.Random(f'{SEKLA}/{nr}/{st.Name}');I=off(P,t);n=len(I);tar=q.choice([0,.02,.1,.25]);s=q.choice([.1,.12,.2,t]);eil=[]
    for i in range(n): # prie įgaubto kampo vidinė siena tęsia fasado liniją
        a,c,e=P[i-1],P[i],P[(i+1)%n];x=(c[0]-a[0])*(e[1]-c[1])-(c[1]-a[1])*(e[0]-c[0]);L=math.hypot(c[0]-a[0],c[1]-a[1])
        if x<-1e-6 and q.random()<.7: d=((c[0]-a[0])/L,(c[1]-a[1])/L);o=q.choice([t/2,s/2,t-s/2]);eil.append(((c[0]-d[1]*o,c[1]+d[0]*o),d,(c[0]*d[0]+c[1]*d[1])))
    for _ in range(q.choice([1,2,3])):
        i=q.randrange(n);a,c=P[i],P[(i+1)%n];L=math.hypot(c[0]-a[0],c[1]-a[1]);d=((c[0]-a[0])/L,(c[1]-a[1])/L);d=q.choice([d,(-d[1],d[0])]);w=[q.random() for _ in I];w=[x/sum(w) for x in w];eil.append(((sum(x*p[0] for x,p in zip(w,I)),sum(x*p[1] for x,p in zip(w,I))),d,None))
    if q.random()<.35: # įstriža pertvara tiesiai į kampą: per kampo tarpą ją matyti iš lauko
        i=q.randrange(n);a,c,e=P[i-1],P[i],P[(i+1)%n];L=math.hypot(a[0]-c[0],a[1]-c[1]);M=math.hypot(e[0]-c[0],e[1]-c[1]);g=((a[0]-c[0])/L+(e[0]-c[0])/M,(a[1]-c[1])/L+(e[1]-c[1])/M);k=math.hypot(*g)
        if k>.3 and (c[0]-a[0])*(e[1]-c[1])-(c[1]-a[1])*(e[0]-c[0])>0: d=(g[0]/k,g[1]/k);eil.append(((c[0]+d[0]*2*t,c[1]+d[1]*2*t),d,None))
    for p,d,nuo in eil:
        k=[]
        for j in range(n):
            a,c=I[j],I[(j+1)%n];e=(c[0]-a[0],c[1]-a[1]);v=d[0]*e[1]-d[1]*e[0]
            if abs(v)<1e-9: continue
            m=(a[0]-p[0],a[1]-p[1]);y=(m[0]*d[1]-m[1]*d[0])/v
            if 0<=y<1: k.append((m[0]*e[1]-m[1]*e[0])/v)
        k.sort()
        vid=lambda x,y:sum((I[j][1]>y)!=(I[(j+1)%n][1]>y) and x<(I[(j+1)%n][0]-I[j][0])*(y-I[j][1])/(I[(j+1)%n][1]-I[j][1])+I[j][0] for j in range(n))%2
        for x0,x1 in zip(k,k[1:]): # tik tos atkarpos, kurios tikrai pastato viduje
            if not all(vid(p[0]+d[0]*(x0+(x1-x0)*g),p[1]+d[1]*(x0+(x1-x0)*g)) for g in (.1,.5,.9)): continue
            if nuo is not None and x0+p[0]*d[0]+p[1]*d[1]<nuo-2*t-.5: continue
            x0+=tar;x1-=tar
            if x1-x0<1.2: continue
            v=(-d[1]*s/2,d[0]*s/2);z=[(p[0]+d[0]*x+v[0]*g,p[1]+d[1]*x+v[1]*g) for x,g in ((x0,-1),(x1,-1),(x1,1),(x0,1))];b.add('IfcWall',st,[b.ext(b.poly(z),h)])
def karkasas_LT(nr):
    w,d=u(8,28),u(7,20);a,h=u(.25,.6)*w,u(.3,.6)*d;t=r.choice(['T','T','L']);x=u(1.5,w-a-1.5) if t=='T' and w-a>3.2 else 0
    if r.random()<.4: w,d,a,h,x=[round(q,1) for q in (w,d,a,h,x)]
    R1=[(0,0),(w,0),(w,h),(0,h)];R2=[(x,h),(x+a,h),(x+a,d),(x,d)];P=[(0,0),(w,0),(w,h),(x+a,h),(x+a,d),(x,d)]+([(x,h)] if x>0 else [])+([(0,h)] if x>0 else [])
    if x==0: P=[(0,0),(w,0),(w,h),(a,h),(a,d),(0,d)]
    n=r.choice([1,2,2,3,3]);H=u(2.7,4.2,2);tl=u(.15,.35,2);kaip=r.choice(['vienas','du kunai','du elementai','trikampiai','anga','suliestos']);az=r.choice([None,0,u(-180,180,1)]);apat=r.random()<.6
    b=B(r.choice(['IFC4','IFC2X3']),r.choice(['MILLIMETRE','METRE','FOOT']),north=None if az is None else nor(az),origin=r.choice([(0,0,0),(u(4e5,6e5),u(6e6,61e5),u(0,200))]),rot=r.choice([0,0,u(0,90,2)]))
    nk=r.randint(3,12);K=[(u(.4,w-.4),u(.4,h-.4)) for _ in range(nk)]+[(u(x+.4,x+a-.4),u(h,d-.4)) for _ in range(nk)]
    for i in range(n+1):
        s=b.storey(f'{i+1}',round(i*H,4))
        if i or apat:
            pl=lambda items,ty='SweptSolid':b.add('IfcSlab',s,items,place=(0,0,-tl),PredefinedType='FLOOR',t=ty)
            if kaip=='vienas': pl([b.ext(b.poly(P),tl)])
            elif kaip=='du kunai': pl([b.ext(b.poly(R1),tl),b.ext(b.poly(R2),tl)])
            elif kaip=='suliestos': pl([b.ext(b.poly(R1),tl),b.ext(b.poly([(x,h-1),(x+a,h-1),(x+a,d),(x,d)]),tl)]) # persidengia 1 m
            elif kaip=='du elementai': pl([b.ext(b.poly(R1),tl)]);pl([b.ext(b.poly(R2),tl)])
            elif kaip=='anga': pl([b.ext(b.poly(P,[[(w*.3,h*.3),(w*.3,h*.7),(w*.5,h*.7),(w*.5,h*.3)]]),tl)])
            else: pl([b.prism(R1,0,tl),b.prism(R2,0,tl)],'Tessellation' if b.sch!='IFC2X3' else 'Brep')
        if i==n: break
        for q in K: b.add('IfcColumn',s,[b.ext(b.f.create_entity('IfcRectangleProfileDef','AREA',None,None,.3*b.k,.3*b.k),H-tl)],place=(q[0],q[1],0))
    b.save(f'{SEKLA}_{nr:03d}',{'fas':fas(b,P,n*H,0,az),'slabs':[],'cols':[],'rusis':t,'tarpai':False,'karkasas':('su grindimis' if apat else 'be grindų')+', '+kaip,'sklypas':[],'aukstai':n,'pjuvis':'-'})
for nr in range(K):
    if 'karkasai' in sys.argv[4:]: karkasas_LT(nr);continue
    rusis,P=planas();az=r.choice([None,0,u(-180,180,1)]);rot=r.choice([0,0,u(0,90,2)]);b=B(r.choice(['IFC4','IFC2X3']),r.choice(['MILLIMETRE','METRE','FOOT']),north=None if az is None else nor(az),site=r.choice([None,VILN]),origin=r.choice([(0,0,0),(u(4e5,6e5),u(6e6,61e5),u(0,200))]),rot=rot)
    n=r.choice([1,1,2,3,4]);H=u(2.6,4.2,2);t=u(.15,.5,2);sl0=u(.15,.35,2);T=[];C=[];karkasas=r.random()<.2;apatine=not karkasas or r.random()<.6
    tarpai=not karkasas and r.random()<.5;did=r.choice([.05,.15,.3,.35]);G=[(u(.01,did),u(.01,did)) if tarpai else (0,0) for _ in P];pj=r.choice(['ist','stat']) if tarpai else 'ist';tess=r.random()<.3;lan=r.random()<.7;sav=r.random()<.6
    for i in range(n+1):
        s=b.storey(f'{i+1}',round(i*H,4)); 
        if i or apatine: slab(b,s,P,sl0,0,kind='ROOF' if i==n and r.random()<.5 else 'FLOOR')
        if i==n: break
        if karkasas:
            for q in off(P,.4): b.add('IfcColumn',s,[b.ext(b.f.create_entity('IfcRectangleProfileDef','AREA',None,None,.3*b.k,.3*b.k),H-sl0)],place=(q[0],q[1],0))
        else:
            W=sienos(b,s,P,t,H-sl0,G,pj,lan,tess)
            if sav: b.ext_prop(W)
            if 'pertvaros' in sys.argv[4:]: pertvaros(b,s,P,t,H-sl0,nr)
    skl=[]
    if SKL and not karkasas and not tarpai:
        # iškilus kampas: siena i pratęsiama už jo; atraminė – žemesnė, eina nuo kampo statmenai fasadui; kiemas – trys žemos sienos prie fasado
        st0=b.st[0];m=len(P);isk=[]
        for i in range(m):
            a,c,e=P[i],P[(i+1)%m],P[(i+2)%m];x=(c[0]-a[0])*(e[1]-c[1])-(c[1]-a[1])*(e[0]-c[0]);L=math.hypot(c[0]-a[0],c[1]-a[1])
            if x>.3*L*math.hypot(e[0]-c[0],e[1]-c[1]) and L>4: isk.append((c,((c[0]-a[0])/L,(c[1]-a[1])/L),a,L))
        r.shuffle(isk)
        for (c,d,a,L),kas in zip(isk,r.sample(['issikisusi','atramine','kiemas'],k=r.choice([1,2,3]))):
            v=(-d[1],d[0]);pt=lambda p,s,o:(p[0]+d[0]*s+v[0]*o,p[1]+d[1]*s+v[1]*o)
            q=lambda p,x0,x1,y0,y1:[pt(p,x0,y0),pt(p,x1,y0),pt(p,x1,y1),pt(p,x0,y1)]
            if kas=='issikisusi': dal=[(q(c,0,u(1.2,4),0,t),H-sl0)]
            elif kas=='atramine': dal=[(q(c,0,u(1.5,6),0,.25),u(.6,1.6))]
            else: k0,k1,g=L*.25,L*.75,u(2,5);hk=u(.9,1.9);dal=[(q(a,k0,k0+.2,-g,0),hk),(q(a,k1-.2,k1,-g,0),hk),(q(a,k0+.2,k1-.2,-g,-g+.2),hk)]
            for z,hh in dal: b.add('IfcWall',st0,[b.ext(b.poly(z),hh)])
            skl.append(kas)
    h=n*H if karkasas else n*H-sl0
    b.save(f'{SEKLA}_{nr:03d}',{'fas':fas(b,P,h,0,az),'slabs':[],'cols':[],'rusis':rusis,'tarpai':tarpai and did,'sklypas':skl,'karkasas':karkasas and ('su grindimis' if apatine else 'be grindų'),'aukstai':n,'pjuvis':pj})
