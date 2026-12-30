#!/usr/bin/env python3
"""Pone en OM, AE, JO, EG y TR el aviso de la Cancillería de Chile (13-10-2026). Se puede repetir.
Uso: python3 ronda-10/avisos/poner_avisos.py · Para quitarlo cuando la Cancillería lo levante, git revert del commit."""
import json,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sitio')
U='https://www.consulado.gob.cl/medio-oriente-informacion-ante-la-actual-situacion-de-seguridad'
def abre(n):return json.load(open(f'{D}/data/{n}.json',encoding='utf-8'))
def pon(n,d):open(f'{D}/data/{n}.json','w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
VU=(' y que puede haber vuelos cancelados o cierres del espacio aéreo',' and that flights may be cancelled or airspace closed')
SIN=lambda n,e,f,g:(f'El Reino Unido no desaconseja ir a {n} (revisado el {f}), pero advierte que la tensión regional puede escalar de golpe{VU[0]}.',f'The UK does not advise against travel to {e} (checked {g}), but it warns that regional tension could escalate suddenly{VU[1]}.')
P={'OM':('Omán','Oman','asia',SIN('Omán','Oman','28-12-2026','28 Dec 2026')),
 'AE':('Emiratos Árabes Unidos','the United Arab Emirates','asia',SIN('Emiratos Árabes Unidos','the United Arab Emirates','30-12-2026','30 Dec 2026')),
 'JO':('Jordania','Jordan','asia',(f'El Reino Unido (29-12-2026) desaconseja todo viaje a menos de 3 km de la frontera con Siria; Umm Qais queda muy cerca de la frontera norte. También advierte que la tensión regional puede escalar de golpe{VU[0]}.',f'The UK (29 Dec 2026) advises against all travel within 3 km of the Syrian border; Umm Qais is very close to the northern border. It also warns that regional tension could escalate suddenly{VU[1]}.')),
 'EG':('Egipto','Egypt','resto',('El Reino Unido (30-12-2026) advierte que la tensión en Medio Oriente puede escalar de golpe.','The UK (30 Dec 2026) warns that tension in the Middle East could escalate suddenly.')),
 'TR':('Turquía','Turkey','europa',('El Reino Unido (29-12-2026) desaconseja todo viaje a menos de 10 km de la frontera con Siria. También advierte que la tensión regional puede escalar de golpe.','The UK (29 Dec 2026) advises against all travel within 10 km of the Syrian border. It also warns that regional tension could escalate suddenly.'))}
FIN=('Los lugares y la ruta siguen aquí para cuando mejore. Antes de comprar, revisa el aviso oficial y las condiciones de cambio de tu vuelo.','The places and the route stay here for when things improve. Before you buy, check the official notice and the change conditions of your flight.')
LK=('Ver el aviso de la Cancillería de Chile','See the notice from Chile’s Foreign Ministry')
for c,(n,e,z,ru) in P.items():
    ti=(f'{n}: la Cancillería de Chile recomienda evitar los viajes a la región',f'{e[0].upper()+e[1:]}: Chile’s Foreign Ministry recommends avoiding travel to the region')
    ca=(f'Lo recomienda desde el 13-10-2026, por la situación en Arabia Saudita y el Golfo. El aviso no nombra a cada país, pero incluye a {n} en sus consulados de la zona. Seguía publicado el 30-12-2026.',f'The recommendation dates from 13 Oct 2026 and is due to the situation in Saudi Arabia and the Gulf. The notice does not name each country, but its list of consulates in the area covers {e}. It was still published on 30 Dec 2026.')
    d=abre(c);v=d['meta'].get('alert') or {};antes=[x for x in v.get('l',[]) if x.startswith('Nivel 2 de Estados Unidos')]
    d['meta']['alert']={'t':ti[0],'l':[ca[0]]+antes+[ru[0],FIN[0]],'u':[LK[0],U]};pon(c,d)
    f=f'D-{z}-en';Q=abre(f);Y={a for a,_ in Q}
    for a,b in((ti),('⚠ '+ti[0],'⚠ '+ti[1]),ca,ru,FIN,LK):
        if a not in Y:Q.append([a,b]);Y.add(a)
    pon(f,Q)
s=open(D+'/index.html',encoding='utf-8').read();a="h('ul',null,...a.l.map(x=>h('li',null,x))))}"
b="h('ul',null,...a.l.map(x=>h('li',null,x))));if(a&&a.u)b.append(h('a',{class:'aof',href:a.u[1],target:'_blank',rel:'noopener'},a.u[0]))}"
if b not in s:
    assert s.count(a)==1;s=s.replace(a,b);k='.alertbox h3{color:var(--mal)}';assert s.count(k)==1
    s=s.replace(k,k+'.alertbox .aof{display:inline-block;margin-top:4px;padding:10px 0;font-weight:600;color:var(--mal);text-decoration:underline}')
    open(D+'/index.html','w',encoding='utf-8').write(s)
# títulos de los demás avisos: la página los muestra con «⚠ » delante y faltaba ese par en inglés
import glob
PARES={}
for f in glob.glob(D+'/data/D-*-en.json')+[D+'/data/L-en.json']:
    PARES[os.path.basename(f)[:-5]]=abre(os.path.basename(f)[:-5])
for f in sorted(glob.glob(D+'/data/??.json')):
    a=json.load(open(f,encoding='utf-8'))
    t=(a.get('meta') or {}).get('alert') if isinstance(a,dict) else None
    if not t or any(x[0]=='⚠ '+t['t'] for Q in PARES.values() for x in Q):continue
    for n,Q in PARES.items():
        q=next((x[1] for x in Q if x[0]==t['t']),None)
        if q:Q.append(['⚠ '+t['t'],'⚠ '+q]);pon(n,Q);print('título en inglés:',f[-7:-5],q);break
    else:print('sin inglés:',f[-7:-5],t['t'])
