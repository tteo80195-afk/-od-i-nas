# 12 žinomų matmenų pastatų fasado parametrams tikrinti. Tiesa (*.tiesa) užrašoma iš tų pačių skaičių, iš kurių braižoma, o ne matuojama.
from braizyti import *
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
