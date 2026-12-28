# IFC pastatų braižymas bandymams: bendros priemonės failams pastatai.py ir atsitiktiniai.py
import json,math,os,sys,ifcopenshell,ifcopenshell.guid as G
OUT=sys.argv[1] if len(sys.argv)>1 else '.';os.makedirs(OUT,exist_ok=True)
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
