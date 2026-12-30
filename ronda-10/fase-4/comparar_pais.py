#!/usr/bin/env python3
"""Compara países nuevos con un país modelo en todos los archivos de sitio/data/ y en index.html.
Uso: python3 comparar_pais.py [--modelo DM] TC KY …   (sin códigos: los ocho de la Fase 4; modelo DM en el Caribe, GE en Europa y SY en África)
Sale con error si a alguno le falta algo que el modelo tiene."""
import json,os,re,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sitio');D=os.path.join(R,'data')
a=sys.argv[1:];mod=None
if '--modelo' in a:i=a.index('--modelo');mod=a[i+1];a=a[:i]+a[i+2:]
NU=a or 'TC KY VC KN MC SM SZ MZ'.split();lee=lambda n:json.load(open(os.path.join(D,n),encoding='utf-8'))
CAT={}   # archivo -> rutas donde un código de país es clave, o valor de una lista
IG=re.compile(r'^(F-|K-|V-|REC-F|TIENDAS|ALER|AIR|R-|L-|D-|[A-Z][A-Z]\.json|H-)')
def claves(o,c,p='',n=0):
    r=set()
    if n>4:return r
    if isinstance(o,dict):
        if c in o:r.add(p+'/{país}')
        for k,v in o.items():
            if not re.fullmatch('[A-Z]{2}',str(k)):r|=claves(v,c,p+'/'+str(k),n+1)
    elif isinstance(o,list):
        if any(isinstance(x,list) and c in x for x in o):r.add(p+'[…país…]')
    elif isinstance(o,str) and len(o)<3000 and re.fullmatch('[A-Z ]+',o) and c in o.split():r.add(p+' (lista)')
    return r
def forma(o):
    """claves de un objeto y de sus partes"""
    r=set()
    def go(o,p,n):
        if isinstance(o,dict):
            for k,v in o.items():
                if p=='/photos':r.add(p+'/*');[r.add(p+'/*/'+q) for q in v];continue
                kk='{país}' if re.fullmatch('[A-Z]{2}',k) else k;r.add(p+'/'+kk);go(v,p+'/'+kk,n+1) if n<4 else 0
        elif isinstance(o,list):
            for x in o:go(x,p+'[]',n+1)
    go(o,'',0);return r
H=open(os.path.join(R,'index.html'),encoding='utf-8').read().split('\n')
def pag(c):
    """nombres de las constantes o propiedades de index.html donde está el código"""
    r=set()
    for l in H:
        if not re.search(r'\b'+c+r'\b',l):continue
        for m in re.finditer(r'\b'+c+r'\b',l):
            if not(re.search(r'["\'{, ]$',l[max(0,m.start()-1):m.start()] or ' ')):continue
            q=re.findall(r'(?:const |\n  |^  |,)([A-Z]{2,6})=[{\[]|^  ([A-Za-z]{1,6}):',l[:m.start()]);r.add('·'.join(q[-1]).strip('·') if q else l.strip()[:18])
    return r
MIN=dict(places=14,itin=5,rest=6,food2=5,est=4);mal=0
man=json.loads(re.search(r'const MAN=(\[.*?\]);','\n'.join(H))[1]);reg={m['code']:m['reg'] for m in man}
idx=[f for f in sorted(os.listdir(D)) if f.endswith('.json') and not IG.match(f)]
EN={a for a,_ in lee('L-en.json')}
s='\n'.join(H);i=s.index('function MC(s){');MCJS=s[i:s.index('const MCH=')]
OPC={'C.json /{país}':0,'TRAS.json /S (lista)':1,'TRAS.json /M (lista)':1,'LLU.json /t/{país}':1,'W.json /c/{país}':1,'TRAS.json /a (lista)':1,'TRAS.json /b (lista)':1,'TRAS.json /c (lista)':1,'index RK.X':1}
for c in NU:
    M=mod or ('DM' if reg.get(c)=='Caribe' else 'SY' if reg.get(c)=='África' else 'GE');f=[]
    if c not in reg:print(c,'no está en MAN');mal+=1;continue
    d,m=lee(c+'.json'),lee(M+'.json');dif=forma(m)-forma(d)-{'/meta/south','/meta/estTxt'}
    if dif:f.append('ficha sin '+', '.join(sorted(dif)))
    for k,n in MIN.items():
        v=len(d['food'][2]) if k=='food2' else len(d[k])
        if v<n:f.append(f'{k}: {v}, mínimo {n}')
    if {x['lv'] for x in d['aloj']}!={0,1,2}:f.append('hoteles sin los tres niveles')
    if {x['lv'] for x in d['rest']}!={0,1,2}:f.append('restaurantes sin los tres niveles')
    if not d.get('req'):f.append('sin requisitos de entrada')
    if any(not re.search('20(26|27)',x['d']) for x in d['rest']):f.append('restaurante sin fuente de 2026')
    sf=[x['n'] for x in d['places'] if not x['photo']]
    if len(sf)>3:f.append(f'{len(sf)} lugares sin foto')
    if not d['photos'].get(d['meta']['heroKey']) or not os.path.exists(D+'/H-'+c+'.json'):f.append('sin foto de portada')
    ids=[x['id'] for x in d['places']]
    if len(set(ids))!=len(ids):f.append('ids repetidos')
    for x in idx:
        j=lee(x);A,Z=claves(j,M),claves(j,c)
        for q in A-Z:
            if not OPC.get(x+' '+q):f.append(x+' '+q)
    fa={x for x in pag(M)-pag(c) if not re.match(r"\d:|E$|T$|const FR_NO|X$|FR_NO",x)}
    # Esuatini: la visa sigue por confirmar porque gov.sz no respondió; no se inventa un plazo en DIP.M
    if c=='SZ' and 'por confirmar' in str(lee('G.json')['paises'].get(c,{}).get('visa',{}).get('t','')).lower():
        fa.discard('M')
    if fa:f.append('index.html: '+', '.join(sorted(fa)))
    A0=s[s.index('const PSD={'):];A0=A0[:A0.index('\n};')]
    if not re.search(r"A:\{0:[^}]*\b"+c+r'\b[^}]*\}',A0):f.append('index.html: agua de la llave (PSD.A)')
    if not re.search(r'\b'+c+r":'",A0):f.append('index.html: estafas (PSD.E)')
    # inglés: todo texto visible con par exacto
    k={'Asia':'asia','Europa':'europa','Caribe':'america','África':'resto'}.get(reg[c]) or ('europa' if 'Europa' in reg[c] else 'resto');D2={a for a,_ in lee('D-'+k+'-en.json')}|EN
    T=[d['meta']['name'],*[y for x in d['places'] for y in(x['n'],x['city'],x['note'],x['mejor'])],*[y for x in d['itin'] for y in(x['c'],x['t'])],*[y for x in d['rest'] for y in(x['z'],x['d'])],*[y for x in d['aloj'] for y in(x['z'],x['d'],x['nt'])],*[x[0] for x in d['food'][2]],*[y for x in d['food'][4] for y in x],*[x['j'][1] for x in d['est']],*d['hotel'],*d['comer'],*d['reglas'][c]['l'],*([d['req']['t'],*d['req']['l']] if d.get('req') else []),*[y for x in d.get('guias',[]) for y in(x[0],x[4])],*((d['meta']['alert'] or {}).get('l',[]))]
    if 'salud:'+c not in D2:f.append('inglés sin salud:'+c)
    if 'tips:'+c not in D2:f.append('inglés sin tips:'+c)
    import subprocess
    open('/tmp/cmp.js','w').write("const fs=require('fs');"+MCJS+";process.stdout.write(JSON.stringify(JSON.parse(fs.readFileSync(0)).map(x=>MC(x))))")
    T2=json.loads(subprocess.run(['node','/tmp/cmp.js'],input=json.dumps(T),capture_output=True,text=True,check=True).stdout)
    si=sorted({t for t in T2 if t and t not in D2 and re.search('[a-záéíóúñ]{3}',t)})
    print(f"{c} contra {M}: "+('COMPLETO' if not f else 'FALTA'),f"· {len(d['places'])} lugares, {len(d['photos'])} fotos, {len(d['aloj'])} hoteles")
    for x in f:print('   -',x)
    if si:print('   sin par en inglés (revisar si son nombres propios):',si)
    mal+=bool(f)
sys.exit(1 if mal else 0)
