#!/usr/bin/env python3
"""Agrega a sitio/data los lugares de lugares.py, o de otro módulo: python3 aplicar_lugares.py lugares_2
Se puede repetir: reemplaza los que ya estén."""
import importlib,json,os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
L=importlib.import_module(sys.argv[1] if len(sys.argv)>1 else 'lugares').L
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sitio');D=os.path.join(R,'data')
def lee(n):return json.load(open(os.path.join(D,n+'.json'),encoding='utf-8'))
def pon(n,d):open(os.path.join(D,n+'.json'),'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
AB='ene feb mar abr may jun jul ago sep oct nov dic'.split();ME='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
def rango(a,b,n=12):
    o=[a]
    while o[-1]!=b:o.append((o[-1]+1)%12)
    return o
def meses(t):
    if t=='todo el año':return set(range(12))
    o=set()
    for x in t.split(', '):
        p=[AB.index(y) for y in x.split('–')];o|=set(rango(p[0],p[-1]))
    return o
SITIO=[('niuepocketguide','Niue Pocket Guide'),('ncdc.gov.pg','NCDC'),('sandals.','Sandals'),('fodors','Fodor’s'),('ticotimes','The Tico Times'),('audleytravel','Audley Travel'),('rosehall','Rose Hall'),('jamaicaobserver','Jamaica Observer'),('whc.unesco','UNESCO'),('discoverpuertorico','Discover Puerto Rico'),('visitcentroamerica','Visit Centroamérica')]
CONT={'america':'CL AR PE BR CO EC BO UY PY CA AW BB BS BZ CR CW DO GT HN JM NI PA PR SV','europa':'DE ES','asia':'ID','resto':'EG KE TZ ZA AU BW MA MU NA CK FJ FM KI MH NC NU PF PG PW SB TO TV VU WS'}
MEN=dict(zip(AB,'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()))
def en_meses(t):return 'all year' if t=='todo el año' else re.sub('[a-z]{3}',lambda m:MEN[m[0]],t)
fotos={}
f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'fotos.json')
if os.path.exists(f):fotos=json.load(open(f,encoding='utf-8'))
# cuatro lugares ya tenían foto en un ranking
for pid,te,i in(('br-r10-noronha','islas','noronha'),('pe-r10-huayhuash','montanas','huayhuash'),('ke-r10-montekenia','montanas','kenia'),('za-r10-drakensberg','montanas','drakensberg')):
    x=lee('K-'+te)['photos'][i];fotos.setdefault(pid,{'a':x['a'],'l':x['l'],'p':x['p'],'f':lee(x['f'][5:-5])[i]})
I,CO,C,S=lee('I'),lee('COORDS'),lee('C'),lee('S')
html=open(os.path.join(R,'index.html'),encoding='utf-8').read()
dic={k:lee('D-'+k+'-en') for k in CONT};dic['L']=lee('L-en')
tiene={k:dict(map(tuple,v)) for k,v in dic.items()}
def par(k,es,en):
    if es==en:return
    if es in tiene['L'] and tiene['L'][es]==en:return
    v=tiene[k].get(es)
    if v is None:tiene[k][es]=en;dic[k].append([es,en])
    elif v!=en:
        for r in dic[k]:
            if r[0]==es and len(es)>40:r[1]=en;tiene[k][es]=en;break
        else:print('ya existe con otro inglés:',k,es,'=>',v,'|',en)
T=[('Qué ver','What to see'),('Cómo llegar','Getting there'),('Ten en cuenta','Keep in mind')]
par('L',*T[2])
for c in dict.fromkeys(x[0] for x in L):
    d=lee(c);k=next(k for k,v in CONT.items() if c in v.split())
    for x in L:
        if x[0]!=c:continue
        _,i,n,nen,cat,city,cen,la,lo,ap,mj,_e,tip,src,no,nen2,ver,lle,cui,q=x
        pid=f'{c.lower()}-r10-{i}';M=meses(mj);est={}
        for e in d['est']:
            a,b=[ME.index(y) for y in e['m'].split(' a ')];r=rango(a,b);z=sum(m in M for m in r)
            est[e['k']]=3 if z==3 else 2 if z else 1
        fu='Wikivoyage' if 'wikivoyage' in src else 'Wikipedia' if 'wikipedia' in src else next((n for d,n in SITIO if d in src),'Turismo Rocha')
        p={'id':pid,'n':n,'g':'Lugares','cat':cat,'city':city,'lat':la,'lng':lo,'approx':bool(ap),'mejor':mj,'est':est,'note':no,'q':q}
        if pid not in fotos and pid in d['photos']:fotos[pid]=d['photos'][pid]
        if pid in fotos:p['photo']=pid;d['photos'][pid]=fotos[pid]
        p.update(facts=[[t[0],v[0]] for t,v in zip(T,(ver,lle,cui))],unc=[],src=[fu+' (29-12-2026)',src],tipos=tip.split())
        ya=next((j for j,y in enumerate(d['places']) if y['id']==pid),None)
        if ya is None:
            d['places'].append(p)
            if ap:C.setdefault(c,{})['x']=C.get(c,{}).get('x',0)+1
        else:d['places'][ya]=p
        CO.setdefault(c,{})[pid]=[la,lo]+([1] if ap else [])
        fila=[pid,n,city,cat,'Lugares']
        z=next((j for j,y in enumerate(I[c]) if y[0]==pid),None)
        if z is None:I[c].append(fila)
        else:I[c][z]=fila
        if [city,c] not in S['y']:S['y'].append([city,c])
        for a,b in((n,nen),(city,cen)):par('L',a,b)
        for a,b in((no,nen2),ver,lle,cui):par(k,a,b)
        if mj!='todo el año':par('L',mj,en_meses(mj))
    pon(c,d)
    html,z=re.subn(r'("code":"%s",[^}]*?"n":)\d+'%c,lambda m:m[1]+str(len(d['places'])),html,count=1);assert z==1,c
    print(c,len(d['places']))
for n,v in(('I',I),('COORDS',CO),('C',C),('S',S),('L-en',dic['L'])):pon(n,v)
for k in CONT:pon('D-'+k+'-en',dic[k])
open(os.path.join(R,'index.html'),'w',encoding='utf-8').write(html)
print(sum(len(v) for v in I.values()),'lugares')
