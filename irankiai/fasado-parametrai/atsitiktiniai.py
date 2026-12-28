# Atsitiktiniai žinomų matmenų pastatai: python3 atsitiktiniai.py <katalogas> <kiek> <sėkla>
# Ketvirtas argumentas „sklypas“ prideda sienas, kurios pastatui nepriklauso: atramines, kiemo ir išsikišusias už kampo.
# Skiriasi planas, aukštai, sienų suvedimas ir tarpai kampuose, vienetai, pasukimas, šiaurė; dalis – karkasai be sienų.
import random
from braizyti import *
K,SEKLA,SKL=int(sys.argv[2]),int(sys.argv[3]),len(sys.argv)>4;r=random.Random(SEKLA);u=lambda a,b,z=3:round(r.uniform(a,b),z)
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
for nr in range(K):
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
