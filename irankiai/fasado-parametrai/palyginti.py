# Palygina JSON su žinoma tiesa; kiekvienam fasadui, perdangai ir kolonai randa atitikmenį ir užrašo nuokrypį (mm, laipsniais)
import json,sys,glob,math,os
D=sys.argv[1];mx={'ilgis':0,'aukštis':0,'azimutas':0,'perdangos':0,'kolonos':0,'pastatas':0};n={'fas':[0,0],'sl':[0,0],'kol':[0,0],'kita':[0,0]};blog=[];laik=[]
for t in sorted(glob.glob(sys.argv[2]+'/*.tiesa')):
    N=os.path.basename(t)[:-6];T=json.load(open(t))
    try: J=json.load(open(f'{D}/{N}.json'))
    except Exception: blog.append(N+' nėra rezultato');continue
    laik.append(J['log']['timing_ms']['total_until_model']);F=[f for f in J['facades'] if f['kind']!='minor'];E=[]
    for q in T['fas']:
        n['fas'][1]+=1;c=[f for f in F if abs((f['angle_from_project_y']-q['proj']+180)%360-180)<2]
        if not c: blog.append(f"{N}: nėra fasado {q}");continue
        f=min(c,key=lambda f:abs(f['length']['value']-q['length'])+abs(f['height']['value']-q['height'])+abs(f['base_level_z']-q['z']));F.remove(f);dl=abs(f['length']['value']-q['length']);dh=abs(f['height']['value']-q['height']);a=f['azimuth_true_north']['value'];da=None if q['az'] is None else abs((a-q['az']+180)%360-180)
        if (a is None)!=(q['az'] is None): blog.append(f'{N}: azimutas {a} vs {q["az"]}')
        mx['ilgis']=max(mx['ilgis'],dl);mx['aukštis']=max(mx['aukštis'],dh);mx['azimutas']=max(mx['azimutas'],da or 0);ok=dl<.005 and dh<.005 and (da or 0)<.05;n['fas'][0]+=ok
        if not ok: blog.append(f"{N}: {f['id']} ilgis {f['length']['value']} ({q['length']:.4f}) aukštis {f['height']['value']} ({q['height']}) az {a} ({q['az']})")
        if not f['sources'] or not all(s['global_id'] for s in f['sources']): blog.append(N+': fasadas be GlobalId')
        if q.get('rect',True)!=f['rectangular'] and not q.get('curved'): blog.append(f"{N}: {f['id']} stačiakampis={f['rectangular']}")
    if F: blog.append(f"{N}: pertekliniai fasadai {[(f['id'],f['length']['value'],f['height']['value']) for f in F]}")
    S=[s for s in J['slabs'] if s['slope_deg']<1]
    for q in T['slabs']:
        n['sl'][1]+=1;g=lambda s:max(abs(s['length']['value']-q['length']),abs(s['width']['value']-q['width']),abs(s['thickness']['value']-q['thickness']),abs(s['top_level_z']['value']-q['z']));s=min(S,key=g,default=None)
        if s is None: blog.append(N+': trūksta perdangos');continue
        S.remove(s);d=g(s);mx['perdangos']=max(mx['perdangos'],d);n['sl'][0]+=d<.002
        if d>=.002: blog.append(f"{N}: perdanga {q} -> {s['length']['value']},{s['width']['value']},{s['thickness']['value']},{s['top_level_z']['value']}")
    C=list(J['columns'])
    for q in T['cols']:
        n['kol'][1]+=1;c=min(C,key=lambda c:abs(c['x']['value']-q['x'])+abs(c['y']['value']-q['y'])+abs(c['base_level_z']-q['z']),default=None)
        if c is None: blog.append(N+': trūksta kolonos');continue
        C.remove(c);k=c['cross_section'];d=max(abs(c['x']['value']-q['x']),abs(c['y']['value']-q['y']),abs(c['height']-q['h']),abs(k.get('diameter',9)-q['d']) if 'd' in q else max(abs(k.get('width',9)-q['a']),abs(k.get('depth',9)-q['b'])));mx['kolonos']=max(mx['kolonos'],d);n['kol'][0]+=d<.003
        if d>=.003 or abs(c['tilt_deg']-q.get('pasv',0))>.2: blog.append(f"{N}: kolona {q} -> {c['x']['value']},{c['y']['value']} h{c['height']} {k} pasv {c['tilt_deg']}")
    if C: blog.append(f'{N}: perteklinės kolonos {len(C)}')
    B=J['building'];tn=J['orientation']['true_north']['value'];L=J['location']
    for nm,a,b,e in (('bendras aukštis',B['total_height']['value'],T['total'],.002),('virš nulio',B['height_above_zero_level']['value'],T['zero'],.002),('šiaurė',tn,T['north'],.01),('platuma',L['latitude']['value'],T['lat'],1e-6),('ilguma',L['longitude']['value'],T['lon'],1e-6)):
        n['kita'][1]+=1;ok=a is None and b is None or a is not None and b is not None and (abs(a-b)<e or nm=='šiaurė' and abs((a-b+180)%360-180)<e);n['kita'][0]+=ok
        if not ok: blog.append(f'{N}: {nm} {a} vs {b}')
        elif a is not None and 'auk' in nm: mx['pastatas']=max(mx['pastatas'],abs(a-b))
print('\n'.join(blog) or 'be neatitikimų');print({k:'%d/%d'%tuple(v) for k,v in n.items()});print('didžiausias nuokrypis',{k:(f'{v*1000:.2f} mm' if k!='azimutas' else f'{v:.4f}°') for k,v in mx.items()});print('laikas ms',min(laik),max(laik))
