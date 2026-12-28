# Žinomų matmenų pastatai fasado parametrams tikrinti. Tiesa (tiesa/*.json) užrašoma iš tų pačių skaičių, iš kurių braižoma, o ne matuojama.
import json,math,os,sys,ifcopenshell,ifcopenshell.guid as G
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
class B:
    def __init__(s,schema='IFC4',unit='MILLIMETRE',north=None,site=None,origin=(0,0,0),rot=0,mapc=None,siterot=False):
        f=s.f=ifcopenshell.file(schema=schema);s.k={'MILLIMETRE':1000,'METRE':1,'FOOT':1/0.3048}[unit];s.sch=schema;s.rot=rot;s.org=origin
        g=s.g=lambda:G.new()
        per=f.create_entity('IfcPerson',FamilyName='X');org=f.create_entity('IfcOrganization',Name='X');po=f.create_entity('IfcPersonAndOrganization',per,org);app=f.create_entity('IfcApplication',org,'1','Bandymas','B');s.oh=f.create_entity('IfcOwnerHistory',po,app,None,'ADDED',None,None,None,0)
        if unit=='FOOT':
            m=f.create_entity('IfcSIUnit',UnitType='LENGTHUNIT',Name='METRE');u=f.create_entity('IfcConversionBasedUnit',f.create_entity('IfcDimensionalExponents',1,0,0,0,0,0,0),'LENGTHUNIT','FOOT',f.create_entity('IfcMeasureWithUnit',f.create_entity('IfcLengthMeasure',0.3048),m))
        else: u=f.create_entity('IfcSIUnit',UnitType='LENGTHUNIT',Prefix='MILLI' if unit=='MILLIMETRE' else None,Name='METRE')
        ua=f.create_entity('IfcUnitAssignment',[u,f.create_entity('IfcSIUnit',UnitType='PLANEANGLEUNIT',Name='RADIAN')])
        tn=f.create_entity('IfcDirection',tuple(map(float,north))) if north else None
        s.ctx=f.create_entity('IfcGeometricRepresentationContext',None,'Model',3,1e-5,s.ax(0,0,0),tn);s.body=f.create_entity('IfcGeometricRepresentationSubContext',ContextIdentifier='Body',ContextType='Model',ParentContext=s.ctx,TargetView='MODEL_VIEW')
        if mapc: crs=f.create_entity('IfcProjectedCRS',Name='EPSG:3346');f.create_entity('IfcMapConversion',s.ctx,crs,*mapc)
        s.proj=f.create_entity('IfcProject',g(),s.oh,'P',None,None,None,None,[s.ctx],ua)
        a=math.radians(rot);s.siteP=f.create_entity('IfcLocalPlacement',None,s.ax(*origin,d=(math.cos(a),math.sin(a),0.)))
        s.site=f.create_entity('IfcSite',GlobalId=g(),OwnerHistory=s.oh,Name='Sklypas',ObjectPlacement=s.siteP,CompositionType='ELEMENT',RefLatitude=site and site[0],RefLongitude=site and site[1],RefElevation=site and site[2]*s.k)
        s.bp=f.create_entity('IfcLocalPlacement',s.siteP,s.ax(0,0,0));s.bld=f.create_entity('IfcBuilding',GlobalId=g(),OwnerHistory=s.oh,Name='Namas',ObjectPlacement=s.bp,CompositionType='ELEMENT')
        f.create_entity('IfcRelAggregates',g(),s.oh,None,None,s.proj,[s.site]);f.create_entity('IfcRelAggregates',g(),s.oh,None,None,s.site,[s.bld]);s.st=[];s.cont={}
    def ax(s,x,y,z,d=None):
        f=s.f;return f.create_entity('IfcAxis2Placement3D',f.create_entity('IfcCartesianPoint',(x*s.k,y*s.k,z*s.k)),f.create_entity('IfcDirection',(0.,0.,1.)) if d else None,f.create_entity('IfcDirection',tuple(map(float,d))) if d else None)
    def storey(s,name,z):
        p=s.f.create_entity('IfcLocalPlacement',s.bp,s.ax(0,0,z));o=s.f.create_entity('IfcBuildingStorey',GlobalId=s.g(),OwnerHistory=s.oh,Name=name,ObjectPlacement=p,CompositionType='ELEMENT',Elevation=float(z*s.k));s.st.append(o);s.cont[o.id()]=(o,z,[]);return o
    def poly(s,pts,holes=()):
        f=s.f;l=lambda q:f.create_entity('IfcPolyline',[f.create_entity('IfcCartesianPoint',(a*s.k,b*s.k)) for a,b in [*q,q[0]]])
        return f.create_entity('IfcArbitraryProfileDefWithVoids','AREA',None,l(pts),[l(h) for h in holes]) if holes else f.create_entity('IfcArbitraryClosedProfileDef','AREA',None,l(pts))
    def ext(s,prof,h,dir=(0,0,1),pos=None): return s.f.create_entity('IfcExtrudedAreaSolid',prof,pos or s.ax(0,0,0),s.f.create_entity('IfcDirection',tuple(map(float,dir))),h*s.k)
    def rep(s,items,t='SweptSolid'): return s.f.create_entity('IfcProductDefinitionShape',None,None,[s.f.create_entity('IfcShapeRepresentation',s.body,'Body',t,items)])
    def add(s,cls,st,items,place=(0,0,0),d=None,t='SweptSolid',name=None,**kw):
        o,z,l=s.cont[st.id()];p=s.f.create_entity('IfcLocalPlacement',o.ObjectPlacement,s.ax(*place,d=d));e=s.f.create_entity(cls,GlobalId=s.g(),OwnerHistory=s.oh,Name=name or cls,ObjectPlacement=p,Representation=s.rep(items,t),**kw);l.append(e);return e
    def ext_prop(s,es,v=True):
        p=s.f.create_entity('IfcPropertySingleValue','IsExternal',None,s.f.create_entity('IfcBoolean',v),None);q=s.f.create_entity('IfcPropertySet',s.g(),s.oh,'Pset_WallCommon',None,[p]);s.f.create_entity('IfcRelDefinesByProperties',s.g(),s.oh,None,None,es,q)
    def tess(s,V,F): # daugiakampis kūnas trikampiais
        f=s.f
        if s.sch=='IFC2X3':
            P=[f.create_entity('IfcCartesianPoint',tuple(c*s.k for c in v)) for v in V];return f.create_entity('IfcFacetedBrep',f.create_entity('IfcClosedShell',[f.create_entity('IfcFace',[f.create_entity('IfcFaceOuterBound',f.create_entity('IfcPolyLoop',[P[i] for i in q]),True)]) for q in F]))
        T=[t for q in F for t in [(q[0]+1,q[i]+1,q[i+1]+1) for i in range(1,len(q)-1)]];return f.create_entity('IfcTriangulatedFaceSet',f.create_entity('IfcCartesianPointList3D',[tuple(c*s.k for c in v) for v in V]),None,True,T)
    def prism(s,pts,z0,z1): n=len(pts);V=[(*p,z0) for p in pts]+[(*p,z1) for p in pts];return s.tess(V,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
    def window(s,st,wall,cx,cy,z,w,h,t,ang,cls='IfcWindow'):
        # anga ir langas; cx,cy – išorinio krašto vidurys, ang – sienos kryptis
        a=math.radians(ang);d=(math.cos(a),math.sin(a),0);f=s.f;o,zz,l=s.cont[st.id()]
        pr=lambda b:f.create_entity('IfcRectangleProfileDef','AREA',None,f.create_entity('IfcAxis2Placement2D',f.create_entity('IfcCartesianPoint',(0.,(t/2)*s.k)),None),w*s.k,b*s.k)
        p=lambda:f.create_entity('IfcLocalPlacement',o.ObjectPlacement,s.ax(cx,cy,z,d=d))
        op=f.create_entity('IfcOpeningElement',GlobalId=s.g(),OwnerHistory=s.oh,Name='anga',ObjectPlacement=p(),Representation=s.rep([s.ext(pr(t*2),h)]));f.create_entity('IfcRelVoidsElement',s.g(),s.oh,None,None,wall,op)
        e=f.create_entity(cls,GlobalId=s.g(),OwnerHistory=s.oh,Name=cls,ObjectPlacement=p(),Representation=s.rep([s.ext(pr(.08),h)]),OverallHeight=h*s.k,OverallWidth=w*s.k);f.create_entity('IfcRelFillsElement',s.g(),s.oh,None,None,op,e);l.append(e);return e
    def save(s,name,truth):
        f=s.f;f.create_entity('IfcRelAggregates',s.g(),s.oh,None,None,s.bld,s.st)
        for o,z,l in s.cont.values():
            if l: f.create_entity('IfcRelContainedInSpatialStructure',s.g(),s.oh,None,None,l,o)
        f.write(f'{OUT}/{name}.ifc');json.dump(truth,open(f'{OUT}/{name}.tiesa','w'),indent=1);print(name)
def off(pts,t): # daugiakampis, įtrauktas į vidų per t (pts – prieš laikrodžio rodyklę)
    n=len(pts);R=[]
    for i in range(n):
        a,b,c=pts[i-1],pts[i],pts[(i+1)%n];u=(b[0]-a[0],b[1]-a[1]);v=(c[0]-b[0],c[1]-b[1]);lu,lv=math.hypot(*u),math.hypot(*v);n1=(-u[1]/lu,u[0]/lu);n2=(-v[1]/lv,v[0]/lv);k=t/(1+n1[0]*n2[0]+n1[1]*n2[1]);R.append((b[0]+(n1[0]+n2[0])*k,b[1]+(n1[1]+n2[1])*k))
    return R
def walls(b,st,pts,t,h,style='mitre',wins=True,cls='IfcWall',z=0,t2=None):
    W=[];n=len(pts);I=off(pts,t)
    for i in range(n):
        a,c=pts[i],pts[(i+1)%n];ia,ic=I[i],I[(i+1)%n];L=math.hypot(c[0]-a[0],c[1]-a[1]);d=((c[0]-a[0])/L,(c[1]-a[1])/L);m=(-d[1],d[0])
        if style=='mitre': q=[a,c,ic,ia]
        elif style=='butt': # lyginės per visą ilgį, nelyginės tarp jų (tik statiems kampams)
            q=[a,c,(c[0]+m[0]*t,c[1]+m[1]*t),(a[0]+m[0]*t,a[1]+m[1]*t)] if i%2==0 else [(a[0]+d[0]*t,a[1]+d[1]*t),(c[0]-d[0]*t,c[1]-d[1]*t),(c[0]-d[0]*t+m[0]*t,c[1]-d[1]*t+m[1]*t),(a[0]+d[0]*t+m[0]*t,a[1]+d[1]*t+m[1]*t)]
        elif style=='overlap': q=[a,c,(c[0]+m[0]*t,c[1]+m[1]*t),(a[0]+m[0]*t,a[1]+m[1]*t)]
        if style=='tess' or style=='tess-mitre': q=[a,c,ic,ia];w=b.add(cls,st,[b.prism(q,z,z+h)],t='Tessellation' if b.sch!='IFC2X3' else 'Brep')
        else: w=b.add(cls,st,[b.ext(b.poly(q),h)],place=(0,0,z))
        W.append(w)
        if wins and L>3 and not style.startswith('tess'):
            k=max(1,int(L//3.5));ang=math.degrees(math.atan2(d[1],d[0]))
            for j in range(k): u=L*(j+.5)/k;b.window(st,w,a[0]+d[0]*u,a[1]+d[1]*u,z+.9,1.2,1.4,t,ang)
    return W
def fas(b,pts,h,z0=0,az0=None):
    # tiesa: kiekvienos kraštinės ilgis, aukštis, azimutas pagal šiaurę (az0 – šiaurės kampas nuo y ašies pagal laikrodį), pasukus sklypą
    R=[]
    for i in range(len(pts)):
        a,c=pts[i],pts[(i+1)%len(pts)];n=(c[1]-a[1],-(c[0]-a[0]));r=math.radians(b.rot);n=(n[0]*math.cos(r)-n[1]*math.sin(r),n[0]*math.sin(r)+n[1]*math.cos(r));p=math.degrees(math.atan2(n[0],n[1]))%360
        R.append({'length':math.hypot(c[0]-a[0],c[1]-a[1]),'height':h,'proj':p,'az':None if az0 is None else (p-az0)%360,'z':z0+b.org[2]})
    return R
def W2(b,x,y,z=0): r=math.radians(b.rot);return [x*math.cos(r)-y*math.sin(r)+b.org[0],x*math.sin(r)+y*math.cos(r)+b.org[1],z+b.org[2]]
def slab(b,st,pts,t,top,holes=(),kind='FLOOR',**k): return b.add('IfcSlab',st,[b.ext(b.poly(pts,holes),t)],place=(0,0,top-t),PredefinedType=kind,**k)
R=lambda w,d:[(0,0),(w,0),(w,d),(0,d)]
nor=lambda deg:(math.sin(math.radians(deg)),math.cos(math.radians(deg)))
VILN=((54,41,13,920000),(25,16,46,560000),112.0);vl=(54+41/60+13.92/3600,25+16/60+46.56/3600)
def sl(p,t,z,b): return {'length':max(p),'width':min(p),'thickness':t,'z':z+b.org[2]}
# 1. Paprasčiausias: vieno aukšto stačiakampis, sudurtos sienos, milimetrai, pasukta šiaurė
b=B(north=nor(30),site=VILN);s=b.storey('1 aukštas',0);slab(b,s,R(10,8),.25,0);W=walls(b,s,R(10,8),.3,3,'butt');b.ext_prop(W);slab(b,s,R(10,8),.2,3.2,kind='ROOF')
b.save('t01_staciakampis',{'fas':fas(b,R(10,8),3,0,30),'slabs':[sl((10,8),.25,0,b),sl((10,8),.2,3.2,b)],'cols':[],'north':30,'lat':vl[0],'lon':vl[1],'total':3.45,'zero':3.2})
# 2. Tas pats metrais, sienos trikampiais (be aprašo), be šiaurės ir vietos
b=B('IFC4','METRE');s=b.storey('GF',0);slab(b,s,R(12.345,7.8),.22,0);walls(b,s,R(12.345,7.8),.25,2.85,'tess');slab(b,s,R(12.345,7.8),.2,3.05)
b.save('t02_trikampiai',{'fas':fas(b,R(12.345,7.8),2.85),'slabs':[sl((12.345,7.8),.22,0,b),sl((12.345,7.8),.2,3.05,b)],'cols':[],'north':None,'lat':None,'lon':None,'total':3.27,'zero':3.05})
# 3. L formos planas, 2 aukštai, IFC2X3, BRep
P=[(0,0),(14,0),(14,6),(6,6),(6,11),(0,11)];b=B('IFC2X3','MILLIMETRE',north=nor(-12.5),site=VILN);T=[]
for i in range(2): s=b.storey(f'{i+1}',i*3.1);slab(b,s,P,.25,0);walls(b,s,P,.35,3.1,'tess');T.append({**sl((14,11),.25,i*3.1,b)})
s=b.storey('Stogas',6.2);slab(b,s,P,.25,.25,kind='ROOF');T.append(sl((14,11),.25,6.45,b))
b.save('t03_L_forma',{'fas':fas(b,P,6.2,0,-12.5),'slabs':T,'cols':[],'north':-12.5,'lat':vl[0],'lon':vl[1],'total':6.7,'zero':6.45})
# 4. Keturi aukštai, pasuktas plane 23,5° ir toli nuo pradžios (LKS-94 koordinatės), kolonos viduje
b=B('IFC4','MILLIMETRE',north=(0,1),site=VILN,origin=(582345.678,6061234.567,112.0),rot=23.5);T=[];C=[]
for i in range(4):
    s=b.storey(f'{i}',i*3.4);slab(b,s,R(24,12),.3,0);T.append(sl((24,12),.3,i*3.4,b));walls(b,s,R(24,12),.4,3.4 if i==3 else 3.4,'mitre')
    for x in (6,12,18): e=b.add('IfcColumn',s,[b.ext(b.f.create_entity('IfcRectangleProfileDef','AREA',None,None,400.,300.),3.1)],place=(x,6,0));w=W2(b,x,6,i*3.4);C.append({'x':w[0],'y':w[1],'z':w[2],'h':3.1,'a':.4,'b':.3})
s=b.storey('Stogas',13.6);slab(b,s,R(24,12),.3,.3);T.append(sl((24,12),.3,13.9,b))
b.save('t04_pasuktas_LKS',{'fas':fas(b,R(24,12),13.6,0,0),'slabs':T,'cols':C,'north':0,'lat':vl[0],'lon':vl[1],'total':14.2,'zero':13.9})
# 5. Frontonai: nestačiakampiai fasadai, dvišlaitis stogas
b=B(north=nor(75),site=VILN);s=b.storey('1',0);slab(b,s,R(9,7),.2,0);w,d,t,h,k=9,7,.3,3,2.1;W=[]
W+=[b.add('IfcWall',s,[b.ext(b.poly([(0,0),(w,0),(w,t),(0,t)]),h)]),b.add('IfcWall',s,[b.ext(b.poly([(0,d-t),(w,d-t),(w,d),(0,d)]),h)])]
for x in (0,w-t): # frontonas: profilis y–z plokštumoje
    f=b.f;ps=f.create_entity('IfcAxis2Placement3D',f.create_entity('IfcCartesianPoint',(x*1000.,0.,0.)),f.create_entity('IfcDirection',(1.,0.,0.)),f.create_entity('IfcDirection',(0.,1.,0.)))
    W.append(b.add('IfcWall',s,[b.ext(b.poly([(t,0),(d-t,0),(d-t,h+k*t/(d/2)),(d/2,h+k),(t,h+k*t/(d/2))]),t,pos=ps)]))
# priekinių sienų viršus ties kampais plokščias (h), frontonas tarp jų; stogo šlaitai
for y0,y1,z0,z1 in ((0,d/2,h,h+k),(d,d/2,h,h+k)): V=[(-.4,y0,z0+.25),(w+.4,y0,z0+.25),(w+.4,y1,z1+.25),(-.4,y1,z1+.25)];V=V if y0<y1 else V[::-1];b.add('IfcSlab',s,[b.tess([(x,y,z-.2) for x,y,z in V]+V,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)])],t='Tessellation',PredefinedType='ROOF')
F=fas(b,R(9,7),3,0,75);F[1]['height']=F[3]['height']=5.1;F[1]['rect']=F[3]['rect']=False
b.save('t05_frontonai',{'fas':F,'slabs':[sl((9,7),.2,0,b)],'cols':[],'north':75,'lat':vl[0],'lon':vl[1],'total':5.55,'zero':5.35})
# 6. Nestatūs kampai plane, 3 aukštai, ketvirtas atitrauktas 2 m
P=[(0,0),(20,0),(23,9),(12,15),(0,11)];Q=[(2,2),(12,2),(12,9),(2,9)];b=B('IFC4','METRE',north=nor(200),site=VILN);T=[]
import itertools
def rect(P):
    best=None
    for i in range(len(P)):
        a,c=P[i],P[(i+1)%len(P)];L=math.hypot(c[0]-a[0],c[1]-a[1]);u=((c[0]-a[0])/L,(c[1]-a[1])/L);U=[p[0]*u[0]+p[1]*u[1] for p in P];V=[-p[0]*u[1]+p[1]*u[0] for p in P];q=(max(U)-min(U),max(V)-min(V))
        if best is None or q[0]*q[1]<best[0]*best[1]: best=q
    return best
for i in range(3): s=b.storey(f'{i}',i*3.);slab(b,s,P,.25,0);walls(b,s,P,.3,3.,'mitre');T.append(sl(rect(P),.25,i*3,b))
s=b.storey('3',9.);slab(b,s,P,.25,0);T.append(sl(rect(P),.25,9,b));walls(b,s,Q,.3,3.,'mitre');s=b.storey('4',12.);slab(b,s,Q,.25,.25);T.append(sl((10,7),.25,12.25,b))
b.save('t06_nestatus_kampai',{'fas':fas(b,P,9,0,200)+fas(b,Q,3,9,200),'slabs':T,'cols':[],'north':-160,'lat':vl[0],'lon':vl[1],'total':12.5,'zero':12.25})
# 7. Atviras karkasas: penkios perdangos ir kolonos, sienų nėra
b=B(north=nor(45),site=VILN);T=[];C=[]
for i in range(5):
    s=b.storey(f'{i}',i*3.6);slab(b,s,R(18,12),.28,0);T.append(sl((18,12),.28,i*3.6,b))
    if i<4:
        for x in (.5,6.5,11.5,17.5):
            for y in (.5,11.5): b.add('IfcColumn',s,[b.ext(b.f.create_entity('IfcCircleProfileDef','AREA',None,None,200.),3.32)],place=(x,y,0));C.append({'x':x,'y':y,'z':i*3.6,'h':3.32,'d':.4})
b.save('t07_karkasas',{'fas':fas(b,R(18,12),14.4,0,45),'slabs':T,'cols':C,'north':45,'lat':vl[0],'lon':vl[1],'total':14.68,'zero':14.4})
# 8. Pėdos, dviejų sluoksnių sienos kaip atskiri elementai
ft=.3048;P=R(40*ft,25*ft);b=B('IFC2X3','FOOT',north=nor(5),site=((42,30,0),(-83,-15,0),0));s=b.storey('L1',0);slab(b,s,P,.8*ft,0);walls(b,s,P,.3*ft,10*ft,'mitre',cls='IfcWallStandardCase');walls(b,s,off(P,.4*ft),.6*ft,10*ft,'mitre',wins=False,cls='IfcWallStandardCase');slab(b,s,P,.8*ft,10.8*ft)
b.save('t08_pedos_dvi_sienos',{'fas':fas(b,P,10*ft,0,5),'slabs':[sl((40*ft,25*ft),.8*ft,0,b),sl((40*ft,25*ft),.8*ft,10.8*ft,b)],'cols':[],'north':5,'lat':42.5,'lon':-83.25,'total':11.6*ft,'zero':10.8*ft})
# 9. Kolonų rūšys: pasukta, dvitėjė, apvali trikampiais, pasvirusi, pakartotinė (mapped)
b=B(north=(0,1),site=VILN,mapc=(582000.,6061000.,110.,math.cos(math.radians(10)),math.sin(math.radians(10)),1.));s=b.storey('1',0);slab(b,s,R(20,10),.3,0);f=b.f;C=[]
a=math.radians(30);b.add('IfcColumn',s,[b.ext(f.create_entity('IfcRectangleProfileDef','AREA','C500x250',None,500.,250.),4)],place=(3,3,0),d=(math.cos(a),math.sin(a),0));C.append({'x':3,'y':3,'z':0,'h':4,'a':.5,'b':.25})
b.add('IfcColumn',s,[b.ext(f.create_entity('IfcIShapeProfileDef','AREA','HEA200',None,200.,190.,6.5,10.,18.),4)],place=(7,3,0));C.append({'x':7,'y':3,'z':0,'h':4,'a':.2,'b':.19})
b.add('IfcColumn',s,[b.prism([(11+.25*math.cos(2*math.pi*i/36),3+.25*math.sin(2*math.pi*i/36)) for i in range(36)],0,4)],t='Tessellation');C.append({'x':11,'y':3,'z':0,'h':4,'d':.5})
q=[(.2,.2),(-.2,.2),(-.2,-.2),(.2,-.2)];q=q[::-1];b.add('IfcColumn',s,[b.tess([(15+x,3+y,0) for x,y in q]+[(16+x,3+y,4) for x,y in q],[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)])],t='Tessellation');C.append({'x':15,'y':3,'z':0,'h':4,'a':.4,'b':.4,'pasv':math.degrees(math.atan2(1,4))})
mp=f.create_entity('IfcRepresentationMap',b.ax(0,0,0),f.create_entity('IfcShapeRepresentation',b.body,'Body','SweptSolid',[b.ext(f.create_entity('IfcRectangleProfileDef','AREA',None,None,300.,300.),4)]))
for x in (3,7): b.add('IfcColumn',s,[f.create_entity('IfcMappedItem',mp,f.create_entity('IfcCartesianTransformationOperator3D',None,None,f.create_entity('IfcCartesianPoint',(0.,0.,0.)),None,None))],place=(x,7,0),t='MappedRepresentation');C.append({'x':x,'y':7,'z':0,'h':4,'a':.3,'b':.3})
slab(b,s,R(20,10),.3,4.3)
b.save('t09_kolonos',{'fas':fas(b,R(20,10),4.3,0,0),'slabs':[sl((20,10),.3,0,b),sl((20,10),.3,4.3,b)],'cols':C,'north':0,'lat':vl[0],'lon':vl[1],'total':4.6,'zero':4.3})
# 10. Stiklo fasadas priekyje (IfcCurtainWall su plokštėmis), kitur sienos, 2 aukštai
b=B(north=nor(-90),site=VILN);T=[];f=b.f
for i in range(2):
    s=b.storey(f'{i}',i*3.5);slab(b,s,[(0,.2),(15,.2),(15,9),(0,9)],.3,0);T.append(sl((15,8.8),.3,i*3.5,b));W=[(0,0),(15,0),(15,9),(0,9)]
    for q in ([(14.7,0),(15,0),(15,9),(14.7,9)],[(.3,8.7),(14.7,8.7),(14.7,9),(.3,9)],[(0,0),(.3,0),(.3,9),(0,9)]): b.add('IfcWall',s,[b.ext(b.poly(q),3.5)])
    cw=f.create_entity('IfcCurtainWall',GlobalId=b.g(),OwnerHistory=b.oh,Name='Stiklas',ObjectPlacement=f.create_entity('IfcLocalPlacement',s.ObjectPlacement,b.ax(0,0,0)));b.cont[s.id()][2].append(cw);dl=[]
    for j in range(8):
        x=.3+j*1.8;e=f.create_entity('IfcPlate',GlobalId=b.g(),OwnerHistory=b.oh,Name='p',ObjectPlacement=f.create_entity('IfcLocalPlacement',s.ObjectPlacement,b.ax(0,0,0)),Representation=b.rep([b.ext(b.poly([(x,.04),(x+1.8,.04),(x+1.8,.07),(x,.07)]),3.5)]));dl.append(e)
        e=f.create_entity('IfcMember',GlobalId=b.g(),OwnerHistory=b.oh,Name='m',ObjectPlacement=f.create_entity('IfcLocalPlacement',s.ObjectPlacement,b.ax(0,0,0)),Representation=b.rep([b.ext(b.poly([(x,0),(x+.06,0),(x+.06,.15),(x,.15)]),3.5)]));dl.append(e)
    f.create_entity('IfcRelAggregates',b.g(),b.oh,None,None,cw,dl)
s=b.storey('Stogas',7.);slab(b,s,R(15,9),.3,.3);T.append(sl((15,9),.3,7.3,b))
b.save('t10_stiklo_fasadas',{'fas':fas(b,R(15,9),7,0,-90),'slabs':T,'cols':[],'north':-90,'lat':vl[0],'lon':vl[1],'total':7.6,'zero':7.3})
# 11. Lenkta siena viename krašte (pusapskritis r=4), kitos tiesios
b=B(north=nor(0),site=VILN);s=b.storey('1',0);n=48;arc=lambda r:[(10+r*math.sin(math.pi*i/n),4-r*math.cos(math.pi*i/n)) for i in range(n+1)];o,ii=arc(4),arc(3.7);slab(b,s,[(0,0),*o,(0,8)],.25,0)
b.add('IfcWall',s,[b.ext(b.poly(o+ii[::-1]),3)])
for q in ([(0,0),(10,0),(10,.3),(0,.3)],[(0,7.7),(10,7.7),(10,8),(0,8)],[(0,.3),(.3,.3),(.3,7.7),(0,7.7)]): b.add('IfcWall',s,[b.ext(b.poly(q),3)])
slab(b,s,[(0,0),*o,(0,8)],.25,3.25);F=fas(b,[(0,0),(10,0)],3,0,0)[:1]+fas(b,[(10,8),(0,8)],3,0,0)[:1]+fas(b,[(0,8),(0,0)],3,0,0)[:1]+[{'length':n*2*4*math.sin(math.pi/2/n),'height':3,'proj':90,'az':90,'z':0,'curved':True}]
b.save('t11_lenkta_siena',{'fas':F,'slabs':[sl((14,8),.25,0,b),sl((14,8),.25,3.25,b)],'cols':[],'north':0,'lat':vl[0],'lon':vl[1],'total':3.5,'zero':3.25})
# 12. U formos planas su kiemu, 3 aukštai, sienos persidengia kampuose, cokolis pasislinkęs 10 cm
P=[(0,0),(20,0),(20,14),(14,14),(14,6),(6,6),(6,14),(0,14)];b=B('IFC4','METRE',north=nor(140),site=VILN);T=[]
s=b.storey('-1',-2.8);walls(b,s,off(P,.1),.3,2.8,'mitre',wins=False);slab(b,s,off(P,.1),.3,0);T.append(sl((19.8,13.8),.3,-2.8,b))
for i in range(3): s=b.storey(f'{i}',i*3.2);slab(b,s,P,.25,0);walls(b,s,P,.3,3.2,'mitre');T.append(sl((20,14),.25,i*3.2,b))
s=b.storey('S',9.6);slab(b,s,P,.25,.25);T.append(sl((20,14),.25,9.85,b))
b.save('t12_U_su_rusiu',{'fas':fas(b,P,12.4,-2.8,140),'slabs':T,'cols':[],'north':140,'lat':vl[0],'lon':vl[1],'total':12.95,'zero':9.85})
