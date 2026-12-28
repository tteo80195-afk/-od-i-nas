# Nepriklausomas tikrinimas IfcOpenShell + shapely: perdangos, kolonos, bendras aukštis, išorinis kontūras, šiaurė, vieta. Nieko nepaimta iš JS kodo.
import sys,json,math,os,time
import numpy as np, ifcopenshell, ifcopenshell.geom, ifcopenshell.util.placement as PL, ifcopenshell.util.unit as UU
from shapely.geometry import Polygon,MultiPoint
from shapely.ops import unary_union
import trimesh
f=ifcopenshell.open(sys.argv[1]);J=json.load(open(sys.argv[2]));k=UU.calculate_unit_scale(f)
s=ifcopenshell.geom.settings();s.set('use-world-coords',True);s.set('weld-vertices',True)
def tri(e):
    try: g=ifcopenshell.geom.create_shape(s,e).geometry
    except Exception: return None
    v=np.array(g.verts).reshape(-1,3);return (v,np.array(g.faces).reshape(-1,3)) if len(v) else None
def dal(e):
    t=[tri(e)] if e.Representation else []
    for r in e.IsDecomposedBy or []:
        for o in r.RelatedObjects: t+=dal(o)
    return [x for x in t if x]
def viskas(e):
    t=dal(e)
    if not t: return None
    n=0;V=[];F=[]
    for v,q in t: V.append(v);F.append(q+n);n+=len(v)
    return np.concatenate(V),np.concatenate(F)
def mrr(p):
    r=MultiPoint(p).minimum_rotated_rectangle
    if r.geom_type!='Polygon': return None
    c=list(r.exterior.coords);a=math.dist(c[0],c[1]);b=math.dist(c[1],c[2]);return max(a,b),min(a,b),r.centroid.x,r.centroid.y
out={'file':os.path.basename(sys.argv[1])};t0=time.time()
SL={x['global_id']:x for x in J['slabs']};d=[];tr=[]
A=[e for e in f.by_type('IfcSlab')];lim=400
for e in A[:lim]:
    if time.time()-t0>40: break
    t=viskas(e)
    if t is None: continue
    q=SL.get(e.GlobalId)
    if q is None: tr.append(e.GlobalId);continue
    v,F=t;a,b,c=v[F[:,0]],v[F[:,1]],v[F[:,2]];n=np.cross(b-a,c-a);L=np.linalg.norm(n,axis=1);ok=L>1e-9;n[ok]/=L[ok][:,None];up=ok&(n[:,2]>.3)
    if not up.any(): continue
    key={}
    for i in np.where(up)[0]:
        kk=(*np.round(n[i],2),round(float(n[i]@a[i]),2));key.setdefault(kk,[]).append(i)
    kk=max(key,key=lambda x:L[key[x]].sum());N=n[key[kk][0]]
    if N[2]<.9999: continue
    ids=[i for x in key if x[:3]==kk[:3] and abs(x[3]-kk[3])<.011 for i in key[x]];P=np.concatenate([a[ids],b[ids],c[ids]]);r=mrr(P[:,:2])
    if r is None: continue
    dn=ok&(n[:,2]<-.999);z=P[:,2].max();T=(z-a[np.where(dn)[0]][np.argmax(np.bincount(np.unique(np.round(a[dn][:,2],2),return_inverse=True)[1],weights=L[dn])) if False else slice(None)][:,2]) if dn.any() else None
    if dn.any():
        zz=np.round(a[dn][:,2],2);u,inv=np.unique(zz,return_inverse=True);zb=u[np.argmax(np.bincount(inv,weights=L[dn]))];zb=a[dn][:,2][np.argmin(abs(a[dn][:,2]-zb))];th=z-zb
    else: th=v[:,2].max()-v[:,2].min()
    d.append((max(abs(r[0]-q['length']['value']),abs(r[1]-q['width']['value'])),abs(th-q['thickness']['value']),abs(z-q['top_level_z']['value']),e.GlobalId,[round(x,3) for x in (*r[:2],th,z)],[q[x]['value'] for x in ('length','width','thickness','top_level_z')]))
out['slabs']={'n':len(d),'ok':sum(max(x[:3])<.005 for x in d),'truksta':len(tr),'blogos':[x[3:] for x in d if max(x[:3])>=.005][:4]}
CL={x['global_id']:x for x in J['columns']};d=[];tr=[]
for e in f.by_type('IfcColumn')[:lim]:
    if time.time()-t0>60: break
    t=viskas(e)
    if t is None: continue
    q=CL.get(e.GlobalId)
    if q is None: tr.append(e.GlobalId);continue
    v,F=t;m=trimesh.Trimesh(v,F,process=False);z0,z1=v[:,2].min(),v[:,2].max()
    def pj(z):
        sg=trimesh.intersections.mesh_plane(m,[0,0,1],[0,0,z]);return mrr(sg.reshape(-1,3)[:,:2]) if len(sg) else None
    r=pj((z0+z1)/2+.0007);lo=pj(z0+min(.05,(z1-z0)*.05))
    if not r or not lo: continue
    c=q['cross_section'];w=(c['diameter'],)*2 if 'diameter' in c else (c['width'],c['depth']);d.append((max(abs(lo[2]-q['x']['value']),abs(lo[3]-q['y']['value'])),max(abs(r[0]-w[0]),abs(r[1]-w[1])),abs(z1-z0-q['height']),e.GlobalId,[round(x,3) for x in (lo[2],lo[3],r[0],r[1])],[q['x']['value'],q['y']['value'],*w,c['shape']]))
out['columns']={'n':len(d),'ok':sum(max(x[:3])<.005 for x in d),'truksta':len(tr),'blogos':[x[3:] for x in d if max(x[:3])>=.005][:4]}
# aukštis ir kontūras
z0,z1=1e9,-1e9;P=[];g=set()
for c in ('IfcWall','IfcCurtainWall','IfcSlab','IfcRoof','IfcColumn'):
    for e in f.by_type(c):
        if time.time()-t0>100: break
        t=viskas(e) if e.id() not in g else None;g.add(e.id())
        if t is None: continue
        v,F=t;z0=min(z0,v[:,2].min());z1=max(z1,v[:,2].max())
        if c in('IfcWall','IfcCurtainWall'):
            for q in v[F][:,:,:2]:
                p=Polygon(q)
                if p.area>1e-6: P.append(p.buffer(.002,join_style=2))
h=J['building']['total_height']['value'];out['height']=[round(z1-z0,3),h]
if P:
    U=unary_union(P).buffer(.3,join_style=2).buffer(-.3,join_style=2);U=max(U.geoms,key=lambda x:x.area) if U.geom_type!='Polygon' else U;R=mrr(np.array(U.exterior.coords));out['outline_mrr']=[round(R[0],2),round(R[1],2)];out['js_mrr']=[J['building']['overall_length']['value'],J['building']['overall_width']['value']]
T=[c.TrueNorth.DirectionRatios for c in f.by_type('IfcGeometricRepresentationContext',include_subtypes=False) if c.TrueNorth];a=J['orientation']['true_north']['value'];out['north']=[round(math.degrees(math.atan2(T[0][0],T[0][1])),4) if T else None,a]
import ifcopenshell.util.geolocation as GL
S=[x for x in f.by_type('IfcSite') if x.RefLatitude and x.RefLongitude];out['lat']=[round(GL.dms2dd(*S[0].RefLatitude),6),round(GL.dms2dd(*S[0].RefLongitude),6)] if S else None;out['js_lat']=[J['location']['latitude']['value'],J['location']['longitude']['value']]
print(json.dumps(out,default=float))
