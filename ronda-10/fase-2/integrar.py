#!/usr/bin/env python3
"""Une los rankings nuevos con el buscador, la página y el inglés. Orden: aplicar_lugares, rankings, integrar, genera-tipos."""
import json,os,re,subprocess
import textos_rankings as T
AQ=os.path.dirname(os.path.abspath(__file__));R=os.path.join(AQ,'..','..','sitio');D=os.path.join(R,'data')
lee=lambda n:json.load(open(os.path.join(D,n+'.json'),encoding='utf-8'))
def pon(n,d):open(os.path.join(D,n+'.json'),'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
IX=os.path.join(R,'index.html');s=open(IX,encoding='utf-8').read()
def cam(a,b):
    global s
    if b in s:return
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
# buscador: lo que está en «También valen la pena» abre esa parte
S=lee('S');S['k']=[x for x in S['k'] if x[1] not in('islas','montanas')]
for te in('islas','montanas'):
    K=lee('K-'+te);tj=lambda k:re.findall(r'<div class="card" data-e=.*?<h3>(.*?)</h3>',next(x for x in K['secs'] if x[0]==k)[2],re.S)
    S['k']+=[[n,te] for n in tj('ranking')]+[[n,te,'mas'] for n in tj('mas')]
    S['k']+=[['Islas Turcas y Caicos','islas','paises']] if te=='islas' else [['Sierra Nevada del Cocuy','montanas'],['Volcán Acatenango (con vista al Fuego)','montanas']]
pon('S',S)
cam("RK.t=x[1];RK.s=null;RK.r=RK.e=RK.m=''","RK.t=x[1];RK.s=x[2]||null;RK.r=RK.e=RK.m=''")
cam("const RKN={ranking:'Top 30',","const RKN={ranking:'Top 30',mas:'También valen la pena',")
X={"BR|br-r10-noronha":["islas","noronha"],"PE|pe-r10-huayhuash":["montanas","huayhuash"],"KE|ke-r10-montekenia":["montanas","kenia"],"ZA|za-r10-drakensberg":["montanas","drakensberg"],"JO|jo-dan":["montanas","danapetra"],"MN|mn-alt":["montanas","altai"],"GL|gl-kan":["montanas","circulopolar"]}
cam('["desiertos","simpson"]},/*r10x*/','["desiertos","simpson"],'+json.dumps(X,separators=(',',':'))[1:-1]+'},/*r10x*/')
AL={"Alejandría":"Alexandria","Templo de Filé":"Philae Temple","Monte Kenia":"Mount Kenya","Lago Naivasha":"Lake Naivasha","Lago Manyara":"Lake Manyara","Tsavo Este":"Tsavo East","Isla de los Museos":"Museum Island Museumsinsel Pergamon","Islas de Toronto":"Toronto Islands","Museo del Prado":"Prado Museum","Catedral de Sal de Zipaquirá":"Salt Cathedral","Islas del Rosario":"Rosario Islands","Montaña de la Mesa":"Table Mountain","Campo base del Everest":"Everest Base Camp EBC","Circuito del Annapurna":"Annapurna Circuit","Islas Feroe":"Faroe Islands","Maldivas":"Maldives","Santa Lucía":"Saint Lucia","Monte Kinabalu":"Mount Kinabalu","Sendero del Círculo Polar Ártico":"Arctic Circle Trail","Islas del Titicaca: Uros y Taquile":"Lake Titicaca"}
cam('"Playa de Ipanema":"Ipanema Beach"},\n  es:t=>','"Playa de Ipanema":"Ipanema Beach",'+json.dumps(AL,ensure_ascii=False,separators=(',',':'))[1:-1]+'},\n  es:t=>')
s=re.sub(r'1\.(708|765|824) lugares','1.878 lugares',s);open(IX,'w',encoding='utf-8').write(s)
# inglés: la página escribe los meses completos (función MC), y así se guardan las claves
P=json.load(open(os.path.join(AQ,'pares.json'),encoding='utf-8'))
i=s.index('function MC(s){');mc=s[i:s.index('const MCH=')]
open('/tmp/mc.js','w').write("const fs=require('fs');"+mc+";const P=JSON.parse(fs.readFileSync(process.argv[2]));process.stdout.write(JSON.stringify(P.map(([a,b])=>[MC(a),b])))")
Q=json.loads(subprocess.check_output(['node','/tmp/mc.js',os.path.join(AQ,'pares.json')]))
d=json.loads(subprocess.check_output(['git','-C',AQ,'show','7faa48b:sitio/data/D-rankings-en.json']));ya={a for a,_ in d}
for a,b in Q:
    if a not in ya and a!=b:ya.add(a);d.append([a,b])
# ayudas de los puntos de color: estación + texto que ya tiene inglés; y celdas de premios
import html as H
M=dict(map(tuple,d));SN=[('Primavera (septiembre a noviembre)','Spring (September to November)'),('Verano (diciembre a febrero)','Summer (December to February)'),('Otoño (marzo a mayo)','Autumn (March to May)'),('Invierno (junio a agosto)','Winter (June to August)')]
C=[H.unescape(x) for te in('islas','montanas') for se in lee('K-'+te)['secs'] for x in re.findall(r'title="([^"]*)"|Dónde aparece">([^<]*)<',se[2]) for x in x if x]
json.dump([[x,''] for x in dict.fromkeys(C)],open('/tmp/c.json','w'))
for a,_ in json.loads(subprocess.check_output(['node','/tmp/mc.js','/tmp/c.json'])):
    if a in M:continue
    for es,en in SN:
        if a.startswith(es+': '):
            r=a[len(es)+2:]
            if r in M:M[a]=en+': '+M[r];d.append([a,M[a]])
            else:print('falta',a)
    if a.startswith('T+L') or a.startswith('Expedia'):M[a]=a.replace('nº 1 de su región','no. 1 in its region').replace('nº','no.');d.append([a,M[a]])
pon('D-rankings-en',d)
L=lee('L-en');y={a for a,_ in L}
for a,b in [('También valen la pena','Also worth it')]:
    if a not in y:L.append([a,b])
pon('L-en',L);print('pares rankings',len(d))
