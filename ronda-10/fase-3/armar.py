#!/usr/bin/env python3
"""Arma los ocho destinos de la Fase 3 y los suma a todos los archivos de sitio/.
Parte siempre de la versión BASE de git, así que se puede repetir.
Uso: python3 armar.py <carpeta con countries-10m/50m.json y node_modules (topojson-client, flag-icons 7.10.0, circle-flags 2.8.3)> [fotos.json]
Necesita: geonamescache 3.0.2, holidays 0.111, cairosvg, pillow. Después: genera-tipos.py y comparar_pais.py"""
import json,os,re,subprocess,sys,io,base64,math,collections,datetime,colorsys,warnings
warnings.filterwarnings('ignore')
import cairosvg,holidays
from PIL import Image
AQ=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,AQ)
from paises import P,F,SALUD
from lugares import lee as lugares
from hoteles import H
B=sys.argv[1];FO=json.load(open(sys.argv[2],encoding='utf-8')) if len(sys.argv)>2 else {}
R=os.path.join(AQ,'..','..','sitio');D=os.path.join(R,'data');BASE='517bbea'
git=lambda n:subprocess.check_output(['git','-C',AQ,'show',BASE+':sitio/'+n])
lee=lambda n:json.loads(git('data/'+n+'.json'))
def pon(n,d):open(os.path.join(D,n+'.json'),'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
NU=list(P);HOY='2026-12-30';CLP=1018.82
TASA={'HKD':129.98,'MOP':126.19,'KZT':2.2404,'KGS':11.649,'TJS':110.56,'AZN':599.30,'MDL':54.40}
PAR={'asia':[], 'europa':[]};LE=[]
def par(c,t):
    """«es ¦ en» -> español, y guarda el par"""
    if '¦' not in t:return t
    a,b=[x.strip() for x in t.split('¦')];PAR['asia' if P[c]['asia'] else 'europa'].append([a,b]);return a
def pe(c,a,b):PAR['asia' if P[c]['asia'] else 'europa'].append([a,b])
SIL=json.loads(subprocess.check_output(['node',AQ+'/silueta.js',B]))
SEA=[('P','Primavera','septiembre a noviembre',2),('V','Verano','diciembre a febrero',3),('O','Otoño','marzo a mayo',0),('I','Invierno','junio a agosto',1)]
SEE=[('P','Primavera','marzo a mayo',0),('V','Verano','junio a agosto',1),('O','Otoño','septiembre a noviembre',2),('I','Invierno','diciembre a febrero',3)]
JS={};CO=lee('COORDS')
for c in NU:
    p=P[c];n=p['name'];L=lugares(c);S=SEA if p['asia'] else SEE;pl=[];ph={};CO[c]={}
    for x in L:
        g=x['id'].startswith('g-');v=x['ll'].split(',');la,lo=float(v[0]),float(v[1])
        CO[c][x['id']]=[la,lo]+([1] if len(v)>2 else [])
        f=FO.get(x['id'])
        if f:ph[x['id']]={'a':f['a'] or 'Wikimedia Commons','l':f['l'],'p':f['p'],'f':f['f']}
        pl.append({'id':x['id'],'n':x['n'],'g':'Hidden gems' if g else 'Lugares','cat':'Hidden gem' if g else x['cat'],'city':x['city'],'lat':la,'lng':lo,'approx':len(v)>2,'mejor':x['mejor'],'est':{k:int(x['est'][i]) for k,_,_,i in S},'note':x['note'],'q':x['q'],'photo':x['id'] if f else None,'facts':[],'unc':[],'tipos':x['tipos'].split()})
        for a,b in((x['n'],x['en']),(x['city'],x['cityen']),(x['note'],x['noten'])):pe(c,a,b)
    lat=[x['lat'] for x in pl];lng=[x['lng'] for x in pl];sp=max(max(lat)-min(lat),max(lng)-min(lng))
    m={'code':c,'name':n,'native':p['native'],'reg':p['reg'],'heroKey':p['hero'],'heroP':f'Lugares, hidden gems, restaurantes, hoteles e itinerario de {n} en un solo sitio, con mapa y filtros por estación y presupuesto.','lat0':round(sum(lat)/len(lat),2),'step':10 if sp>30 else 5 if sp>12 else 2 if sp>5 else 1 if sp>1 else .1,'cur':p['cur'],'dorm':[[c,'Hoteles',c]],'path':SIL[c],'pn':n,'alert':None}
    pe(c,m['heroP'],f"Places, hidden gems, restaurants, hotels and an itinerary for {p['en']} in one place, with a map and filters by season and budget.")
    if p.get('alert'):m['alert']={'t':par(c,p['alert'][0]),'l':[par(c,x) for x in p['alert'][1]]}
    if p['asia']:m['south']=False;m['estTxt']='nombradas como en Chile: verano es diciembre a febrero'
    rest=[]
    for lv,nn,z,d,pr,fu in p['rest']:
        t,e=F[fu];a,b=[x.strip() for x in d.split('¦')];ta,tb=[x.strip() for x in t.split('¦')]
        if e:ta+='; precio estimado por mí';tb+='; price is my own estimate'
        zz=par(c,z);pe(c,a+' · '+ta,b+' · '+tb);pe(c,a,b);pe(c,ta,tb)
        rest.append({'n':nn,'z':zz,'d':a+' · '+ta,'p':f'≈ US${pr} por persona','lv':lv,'q':nn+' '+zz})
    al=[]
    for lv,nn,z,es,no,op,pr,nt,sl in H[c]:
        o=f'{op:,}';d=f"Hotel de {es}★, nota {no} ({o.replace(',','.')} opiniones)";pe(c,d,f"{es}-star hotel, rated {no.replace(',','.')} ({o} reviews)")

        al.append({'k':c,'lv':lv,'n':nn,'z':z,'d':d,'p':pr,'nt':nt,'m':'No verificado.','s':'Booking.com, 9–10 mar 2027, 2 adultos, consultado el 30-12-2026','u':f'https://www.booking.com/hotel/{sl}.html?aid=8132308&checkin=2027-03-09&checkout=2027-03-10&no_rooms=1&group_adults=2&selected_currency=USD'})
    BYID={x['id']:x['n'] for x in pl}
    T={'t':'Entrada a '+n+' con pasaporte chileno','l':[par(c,x) for x in p['req']]};pe(c,T['t'],f"Entering {p['en']} with a Chilean passport")
    fu=f"Fuente: {p['reqf'][0]}, consultada el 30 de diciembre de 2026.";T['l'].append(fu);pe(c,fu,f"Source: {p['reqf'][0]}, checked on 30 December 2026.")
    pe(c,'Hoteles en '+n,'Hotels in '+p['en']);pe(c,'Antes de viajar a '+n,'Before you travel to '+p['en'])
    GU=[]
    for i,(t,u) in enumerate(p['guias']):GU.append([par(c,t),'Gratis','Oficial' if i else 'Guía',u,'Sitio oficial de turismo.' if i and 'consular' not in t else 'Requisitos de entrada y registro.' if i else 'Guía colaborativa.'])
    J={'meta':m,'places':pl,'itin':[{'c':par(c,a),'t':par(c,b),'q':q} for a,b,q in p['itin']],'rest':rest,'aloj':al,
     'food':[n,n,[[par(c,x),''] for x in p['food']],[],[[par(c,y) for y in x] for x in p['merc']]],
     'est':[{'k':k,'n':nn,'m':me,'j':[n,par(c,p['clima'][i][0]),[BYID[y] for y in p['clima'][i][1]]]} for k,nn,me,i in S],
     'dia':p['dia'],'hotel':[par(c,x) for x in p['hotel']],'comer':[par(c,x) for x in p['comer']],'solo':p['solo'],'rank':None,
     'reglas':{c:{'t':'Hoteles en '+n,'l':[par(c,p['regla'])]}},'photos':ph,'req':T,'guias':GU}
    JS[c]=J;pon(c,J)
pon('COORDS',CO)
pe('TJ','Requisitos de entrada y registro.','Entry and registration requirements.')
# ayudas que el inglés muestra con otra redacción (sin hablar del pasaporte chileno)
SE={'HK':'Yellow fever: no risk here; a certificate is required if you arrive from a country with risk, or spent more than 12 hours in one of its airports. Malaria: no risk. Vaccines: tetanus; depending on your trip, hepatitis A and B, typhoid and Japanese encephalitis. Dengue is present: use repellent. Check again near your trip.',
'KZ':'Yellow fever: a certificate is required only if you arrive from a country with risk. Vaccines: tetanus; depending on your trip, tick-borne encephalitis (Almaty area and others). Other risks: altitude sickness and Crimean-Congo fever. Check again near your trip.',
'KG':'Yellow fever: no certificate required. Vaccines: hepatitis A and tetanus. Other risks: ticks (for example in Ala Archa) and altitude sickness. Check again near your trip.',
'TJ':'Yellow fever: no certificate required. Malaria: free since 2023. Vaccines: hepatitis A and tetanus; depending on your trip, typhoid. Other risk: altitude sickness. Check again near your trip.',
'AZ':'Yellow fever: no certificate required. Malaria: free since 2023. Vaccines: hepatitis A and tetanus. Check again near your trip.',
'AD':'Yellow fever: no certificate required. Vaccine: tetanus. Take care with altitude in the mountains. Check again near your trip.',
'MD':'Yellow fever: no certificate required. Vaccines: hepatitis A and tetanus. Check again near your trip.'}
SE['MO']=SE['HK']
TI={'HK':'Hong Kong has its own immigration control, separate from mainland China.¶Carry an onward ticket and funds for your stay; they may ask for them.','MO':'Macau has its own immigration control, separate from Hong Kong and mainland China.¶Your passport must be valid 90 days beyond the authorised stay.','KZ':'Some areas near the Chinese border need a separate permit: ask your agency before you go.','KG':'Some valleys near China need a border-zone permit: arrange it through an agency weeks ahead.','TJ':'The official consular page asks visitors to register within 10 working days of arrival.¶Gorno-Badakhshan (the Pamirs) needs a separate permit and has a safety warning.','AZ':'Apply for an e-visa only at evisa.gov.az, the official site, if your passport needs one.¶Land borders have been closed to travellers since 2020; I could not confirm that they have reopened.¶If you stay more than 15 days you must register: ask your hotel.','AD':'Andorra has no commercial airport: you enter through Spain or France, so their rules apply.¶Andorra is not part of Schengen: always carry your passport.','MD':'Your passport must be valid for 3 months after departure.¶Do not cross through Transnistria.'}
for c in NU:
    pe(c,'salud:'+c,SE[c]);pe(c,'tips:'+c,TI[c]);pe(c,'Booking.com, 9–10 mar 2027, 2 adultos, consultado el 30-12-2026','Booking.com, 9–10 Mar 2027, 2 adults, checked 30-12-2026')
    if P[c].get('alert'):pe(c,'⚠ '+JS[c]['meta']['alert']['t'],'⚠ '+P[c]['alert'][0].split('¦')[1].strip())
# zonas y notas de hoteles
ZE={'Andorra la Vieja':'Andorra la Vella','Tung Chung (Lantau)':'Tung Chung (Lantau)','Centro de Macao':'Central Macau','Almaty (cañón de Ayusai)':'Almaty (Ayusai Gorge)','Biskek':'Bishkek','Dusambé':'Dushanbe','Bakú (Ciudad Vieja)':'Baku (Old City)','Bakú (Nasimi)':'Baku (Nasimi)','Bakú (Sabail)':'Baku (Sabail)','Bakú (malecón)':'Baku (seafront)','Bakú':'Baku','Chisináu':'Chișinău','Bakú (centro)':'Baku (centre)','Astaná':'Astana'}
def note(t):
    for a,b in(('Sin cargo por servicio ni tasa turística','Service charge and tourism tax not included'),('Sin cargo por servicio ni impuesto','Service charge and tax not included'),('Sin el cargo por servicio','Service charge not included'),('Sin la tasa turística','Tourist tax not included'),('Sin impuestos ni servicio','Taxes and service not included'),('Sin tasas locales','Local taxes not included'),('Sin impuestos','Taxes not included')):
        if t.startswith(a):return b+t[len(a):]
    raise SystemExit('nota sin inglés: '+t)
for c in NU:
    for h in H[c]:
        if h[2] in ZE:pe(c,h[2],ZE[h[2]])
        if h[7]:pe(c,h[7],note(h[7]))
# ---------- buscador, por confirmar, comidas ----------
S=lee('S');C=lee('C');I=lee('I');LL=lee('LLU');RE=lee('REC')
for c in NU:
    J=JS[c];p=P[c]
    S['r']+=[[x['n'],x['z'],c,x['lv']] for x in J['rest']];S['a']+=[[x['n'],x['z'],c,x['k'],x['lv']] for x in J['aloj']]
    S['f']+=[[x[0],'',c] for x in J['food'][2]];S['y']+=[[y,c] for y in sorted({x['city'] for x in J['places']}|{x['c'] for x in J['itin']})]
    S['i']+=[[x['c'],x['t'],c,i+1] for i,x in enumerate(J['itin'])];S['e']+=[[x['n'],x['m'],x['j'][1][:90],c] for x in J['est']]
    o={}
    r=[[x['n'],x['z'],'precio estimado, no cotizado'] for x in J['rest'] if 'estimad' in x['d']]
    if r:o['r']=r
    o['a']=[[x['n'],x['z'],'comidas incluidas no verificado'] for x in J['aloj']]
    k=sum(x['approx'] for x in J['places'])
    if k:o['x']=k
    C[c]=o;I[c]=[[x['id'],x['n'],x['city'],x['cat'],x['g']] for x in J['places']]
    if p['tech']:LL['t'][c]=p['tech']
    RE[c]=[[int(x[0]=='*'),*x.lstrip('*').split('|')] for x in p['rec']]
    for x in J['est']:
        t=x['j'][1]
        if len(t)>90:
            en=next(b for a,b in PAR['asia' if p['asia'] else 'europa'] if a==t);pe(c,t[:90],en[:90])
pon('S',S);pon('C',C);pon('I',I);pon('LLU',LL);pon('REC',RE)
# ---------- embajadas, frases, llegada ----------
E=lee('EMB');X={'BIS':['KG','Biskek',2,'Avenida Chui 128, Departamento 6, Biskek, 720001','','','',''],'BAK':['AZ','Bakú',0,'Avenida Khojaly 37, Demirichi Tower, piso 24, oficinas 2405 y 2406, Bakú','+994 12 310 35 82','','baku@consulado.gob.cl',''],'AND':['AD','Andorra la Vieja',2,'Prat Primero 4, despacho 14, AD500, Andorra la Vieja','+376 860 370','','','']}
ix={}
for k,v in X.items():ix[k]=len(E['L']);E['L'].append(v)
for c in NU:E['P'][c]={k:[ix.get(i,i) for i in v] for k,v in P[c]['cons'].items()}
E['f']=HOY;pon('EMB',E)
FR=lee('FRASES')
for c in NU:
    FR['P'][c]=P[c]['fr']
    if P[c]['H']:FR['H'][c]=P[c]['H']
pon('FRASES',FR)
G=lee('G')
f=lambda n,u:{'n':n,'u':u,'d':HOY,'c':True}
THP='https://travelhealthpro.org.uk/countries/'
for c in NU:
    p=P[c];ti,vo,ad=p['enchufe']
    en=f'Tipo {ti} · {vo} V · 50 Hz. '+('Lleva adaptador para el tipo G (el voltaje es similar al de Chile: 220–240 V).' if ad else 'Tus cargadores chilenos (tipo C, 220 V) sirven; el enchufe C suele encajar.')
    si=p['sim']
    for mo,ta in(('€',1074.46),('£',1284.04)):si=re.sub(mo+r'([\d,]+)',lambda m:m[0]+' (≈ $'+f"{round(float(m[1].replace(',','.'))*ta/100)*100:,}".replace(',','.')+' CLP)',si)
    st,ss=SALUD[c];su=THP+ss if ss!='hong-kong-china' else 'https://travelhealthpro.org.uk/pdfs/generate/country.php?cnt=102'
    G['paises'][c]={'visa':{'t':p['visa'],'ok':c!='AD','f':[f(*p['reqf'][:2]),f('Pasaporte.cl: requisitos para chilenos','https://pasaporte.cl/requisitos/'+p['reqf'][2]+'/')],'rev':[],'k':p.get('visak',0)},
     'enchufe':{'t':en,'ok':True,'f':[f('Wikipedia: red eléctrica por país (copia 30-nov-2026)','https://en.wikipedia.org/wiki/Mains_electricity_by_country')],'rev':[{'n':'IEC: enchufes y voltajes del mundo','u':'https://www.iec.ch/technical-resources/world-plugs'}]},
     'sim':{'t':f'<b>eSIM (precio referencial)</b>: {si}. Con las apps <b>Airalo</b> o <b>Saily</b> (iOS y Android) compras el plan del país y se activa al llegar; revisa antes que tu celular admita eSIM y esté liberado. <b>Precios y planes cambian: confirma en la app.</b>','ok':False,'f':[f('Airalo: eSIM de '+p['name']+' (2026)','https://www.airalo.com/'+p['simu']),f('Saily: app eSIM (iOS y Android)','https://saily.com/')],'rev':[]},
     'salud':{'t':st+' Revisa la ficha cerca del viaje.','ok':True,'f':[f('TravelHealthPro (UKHSA, Reino Unido)',su)],'rev':[{'n':'OMS: viajes y salud','u':'https://www.who.int/health-topics/travel-and-health'}]},
     'seguro':{'t':('Se entra por España o Francia, así que valen sus reglas. No encontré una exigencia de seguro médico para entrar a Andorra. ' if c=='AD' else 'No encontré una exigencia de seguro médico en la fuente oficial de entrada. ')+'<b>Por confirmar</b>; igual conviene viajar con uno.','ok':False,'f':[f(*p['reqf'][:2])],'rev':[]}}
pon('G',G)
# ---------- mano: hora, emergencias, estaciones ----------
MN=lee('MANO');TP={'Playa':'pl','Isla':'pl','Costa':'pl','Montaña':'mo','Aventura':'mo','Naturaleza':'na','Parque nacional':'na','Desierto':'na','Parque':'na','Lago':'na','Cultura':'cu','Museo':'cu','Castillo':'cu','Pueblo':'cu','Ciudad':'ci','Mercado':'ci','Termas':'te'}
for c in NU:
    p=P[c];n,la,lo,z=p['capital'];Q=JS[c]['places'];t=collections.Counter(TP.get(x['cat']) for x in Q);t.pop(None,None)
    MN[c]={'n':n,'la':la,'lo':lo,'z':z,'e':p['em'].split('|'),'s':{k:round(sum(x['est'][k] for x in Q)/len(Q),2) for k in 'PVOI'},'h':1 if p['asia'] else 0,'t':dict(t),'d':p['dia'],'u':p['solo']}
pon('MANO',MN)
# ---------- zonas ----------
CIU={'HK':[('*','Hong Kong',22.28,114.16)],'MO':[('*','Macao',22.2,113.55)],'KZ':[('Almaty','Almaty',43.24,76.89),('Astaná','Astaná',51.18,71.45),('Turkistán','Turkistán',43.3,68.27)],'KG':[('Biskek','Biskek',42.87,74.59)],'TJ':[('Dusambé','Dusambé',38.54,68.78)],'AZ':[('Bakú','Bakú',40.38,49.89)],'AD':[('*','Andorra la Vieja',42.51,1.52)],'MD':[('Chisináu','Chisináu',47.01,28.86)]}
NN=lee('N')
for c in NU:
    Z={x['z'] for x in JS[c]['rest']+JS[c]['aloj']};NN[c]={}
    for z in sorted(Z):
        k=next((k for k in CIU[c] if k[0]=='*' or z.startswith(k[0])),None);assert k,(c,z);NN[c][z]=list(k[1:])
pon('N',NN)
# ---------- feriados ----------
FE=lee('FER');idx={x[0]:i for i,x in enumerate(FE['N'])};assert holidays.__version__==FE['v']
ES=dict(l.split('|') for l in open(AQ+'/feriados.txt',encoding='utf-8').read().splitlines() if '|' in l);falta=set()
for c in NU:
    L=holidays.list_localized_countries().get(c,[]);HH=holidays.country_holidays(c,years=range(2026,2030),language='en_US' if 'en_US' in L else None);o=[]
    for d in sorted(HH):
        if d.isoformat()<'2026-12-01':continue
        m=0;K=[]
        for n in HH[d].split('; '):
            q=re.search(r' \(([^()]*(?:observed|estimated|in lieu)[^()]*)\)$',n)
            if q:m|=(1 if re.search('observed|lieu',q[1]) else 0)|(2 if 'estimated' in q[1] else 0);n=n[:q.start()]
            n=re.sub(r'^Day off \(substituted.*','Day off',n);n=re.sub(r'^Alternative holiday for .*','Substitute Holiday',n)
            if n not in idx:
                if n not in ES:falta.add(c+': '+n)
                idx[n]=len(FE['N']);FE['N'].append([n,ES.get(n,n)])
            if idx[n] not in K:K.append(idx[n])
        o.append([d.strftime('%y%m%d'),K,m])
    FE['P'][c]=o
if falta:print('FERIADOS SIN ESPAÑOL',sorted(falta))
pon('FER',FE)
# ---------- traslados ----------
TR=lee('TRAS');k0=1+max([x[2] for v in TR['m'].values() if isinstance(v,list) for x in v]+[v for v in TR['m'].values() if isinstance(v,int)])
for c in NU:TR['m'][c]=0
is_=[x for x in JS['HK']['places'] if x['city'] in('Cheung Chau','Isla de Lamma','Lamma')]
if is_:
    n={};TR['m']['HK']=[]
    for x in JS['HK']['places']:
        v=0
        if x in is_:v=n.setdefault(x['city'],k0+len(n))
        TR['m']['HK'].append([round(x['lat'],2),round(x['lng'],2),v])
TR['v']=sorted(TR['v']+['KGKZ','KGTJ','KGUZ','KZRU','KZUZ','TJUZ','CNKZ','CNKG','CNHK','CNMO','HKMO','ADES','ADFR','MDRO']);TR['b']+=' HK';TR['c']+=' KZ AZ MD';TR['M']+=' KG TJ AD';pon('TRAS',TR)
# ---------- mapas ----------
t=json.load(open(B+'/countries-50m.json'));sx,sy=t['transform']['scale'];tx,ty=t['transform']['translate'];crudo=[]
for a in t['arcs']:
    x=y=0;q=[]
    for dx,dy in a:x+=dx;y+=dy;q.append((x*sx+tx,y*sy+ty))
    crudo.append(q)
def rv(p,e):
    keep={0,len(p)-1};st=[(0,len(p)-1)]
    while st:
        a,b=st.pop();(x1,y1),(x2,y2)=p[a],p[b];L=math.hypot(x2-x1,y2-y1);dm=0;im=0
        for i in range(a+1,b):
            d=abs((y2-y1)*p[i][0]-(x2-x1)*p[i][1]+x2*y1-y2*x1)/L if L>1e-9 else math.hypot(p[i][0]-x1,p[i][1]-y1)
            if d>dm:dm=d;im=i
        if dm>e:keep.add(im);st+=[(a,im),(im,b)]
    return [p[i] for i in sorted(keep)]
arcv=[rv(a,.03) for a in crudo]
def ring(ix,A):
    o=[]
    for i in ix:
        p=A[i] if i>=0 else A[~i][::-1];o+=p if not o else p[1:]
    return o
area=lambda r:abs(sum(r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1] for i in range(len(r)-1)))/2
polys=lambda g:[g['arcs']] if g['type']=='Polygon' else g['arcs'] if g['type']=='MultiPolygon' else []
n2=lambda v:f'{round(v,2):g}'
def pv(g,A=arcv,mi=.004,nd=2):
    d='';n_=lambda v:f'{round(v,nd):g}'
    for poly in polys(g):
        for r in poly:
            p=ring(r,A)
            if len(p)<4 or area(p)<mi:continue
            if any(x>170 for x,_ in p) and any(x<-170 for x,_ in p):p=[(x+360 if x<0 else x,y) for x,y in p]
            q=[(round(x,nd),round(-y,nd)) for x,y in p[:-1]];s=f'M{n_(q[0][0])},{n_(q[0][1])}l';prev=q[0];L=[]
            for c in q[1:]:L.append(f'{n_(c[0]-prev[0])},{n_(c[1]-prev[1])}');prev=c
            d+=s+' '.join(L)+'z'
    return d
def rw(p,e):
    if len(p)<3:return p
    (x1,y1),(x2,y2)=p[0],p[-1];dm=0;im=0;L=math.hypot(x2-x1,y2-y1) or 1e-9
    for i in range(1,len(p)-1):
        d=abs((y2-y1)*p[i][0]-(x2-x1)*p[i][1]+x2*y1-y2*x1)/L
        if d>dm:dm=d;im=i
    return rw(p[:im+1],e)[:-1]+rw(p[im:],e) if dm>e else [p[0],p[-1]]
def pw(g,eps,mi):
    d=[]
    for poly in polys(g):
        for k,r in enumerate(poly):
            p=ring(r,crudo)
            if any(x>170 for x,_ in p) and any(x<-170 for x,_ in p):p=[(x+360 if x<0 else x,y) for x,y in p]
            if area(p)<(mi if k==0 else .6):continue
            m=len(p)//2;s=rw(p[:m+1],eps)[:-1]+rw(p[m:],eps)
            if len(s)>3:d.append('M'+'L'.join(f'{round(x,1):g},{round(-y,1):g}' for x,y in s)+'Z')
    return ''.join(d)
NUM={'HK':'344','MO':'446','KZ':'398','KG':'417','TJ':'762','AZ':'031','AD':'020','MD':'498'};GE={str(g.get('id')):g for g in t['objects']['countries']['geometries']}
V=lee('V');W=lee('W')
for c in NU:
    g=GE[NUM[c]];d=pv(g)
    if d:
        assert V['_'].count(d)==1,(c,'V',V['_'].count(d));V['_']=V['_'].replace(d,'')
    V[c]=d if len(d)>60 else pv(g,crudo,0,3)
    d=pw(g,.2,.3)
    if d:
        assert W['land'].count(d)==1,(c,'W');W['land']=W['land'].replace(d,'')
    d=pw(g,.15,.2)
    if d:W['c'][c]=d
    W['p'][c]=list(P[c]['capital'][1:3])
pon('V',V);pon('W',W)
# ---------- fotos de portada y miniaturas ----------
def jpg(im,q):b=io.BytesIO();im.save(b,'JPEG',quality=q,progressive=True);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
MI={'asia':lee('T-asia'),'europa':lee('T-europa')}
for c in NU:
    x=FO.get(P[c]['hero']) or {};h=x.get('h') or x.get('f')
    if h:
        pon('H-'+c,{'f':h});im=Image.open(io.BytesIO(base64.b64decode(h.split(',')[1]))).convert('RGB')
    else:im=Image.new('RGB',(800,600),'#8a94a0')
    w,a=im.size
    if w*3>a*4:k=a*4//3;im=im.crop(((w-k)//2,0,(w+k)//2,a))
    else:k=w*3//4;y=int((a-k)*(.06 if a>w else .35));im=im.crop((0,y,w,y+k))
    MI['asia' if P[c]['asia'] else 'europa'][c]={'f':jpg(im.resize((480,360),Image.LANCZOS),74),'d':P[c]['dia']}
pon('T-asia',MI['asia']);pon('T-europa',MI['europa'])
# ---------- banderas ----------
s=git('index.html').decode();O=re.search(r"\n  O:'([A-Z ]+)'",s)[1].split();TO=O+NU;h2=Image.new('RGB',(1440,-(-len(TO)//12)*90),'white');BD={}
ESP={'SC':'gb-sct','WA':'gb-wls','SY':'sc'} # se dibuja toda la hoja desde las mismas fuentes, para no comprimir dos veces
for i,c in enumerate(TO):
    if c=='XT':
        v=open(B+'/node_modules/circle-flags/flags/au-tas.svg').read();v=re.sub('<mask.*?</mask>','',v).replace('<g mask="url(#a)">','<g>')
        im=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=v.encode(),output_width=120,output_height=120))).convert('RGBA');z=Image.new('RGBA',(120,120),'white');z.alpha_composite(im);z=z.crop((0,15,120,105)).convert('RGB')
    else:
        im=Image.open(io.BytesIO(cairosvg.svg2png(url=f'{B}/node_modules/flag-icons/flags/4x3/{ESP.get(c,c.lower())}.svg',output_width=360,output_height=270))).convert('RGBA');z=Image.new('RGBA',im.size,'white');z.alpha_composite(im);z=z.convert('RGB').resize((120,90),Image.LANCZOS)
    BD[c]=z;h2.paste(z,(i%12*120,i//12*90))
h2.save(D+'/banderas.webp',quality=88,method=6)
import numpy as np
v0=np.asarray(Image.open(io.BytesIO(git('data/banderas.webp'))).convert('RGB'),int);v1=np.asarray(Image.open(D+'/banderas.webp').convert('RGB'),int)[:v0.shape[0]].copy();nx=len(O)%12;v1[-90:,nx*120:]=v0[-90:,nx*120:];print('banderas, diferencia con las de antes:',np.abs(v0-v1).max(),v0.shape)
# ---------- paletas (mismas reglas que las demás) ----------
src=open('/mnt/project-files/atlas/apple/temas/paleta.py',encoding='utf-8').read() if os.path.exists('/mnt/project-files/atlas/apple/temas/paleta.py') else ''
PA=os.path.join(AQ,'paleta.json')
if src:
    pre=src[:src.index('out={};mal=[]')].replace("O=json.load(open(A+'/../ayuda/banderas-orden.json'));",'').replace("im=Image.open(sys.argv[1]+'/banderas.webp').convert('RGB')",'im=None')
    cu=src[src.index('out={};mal=[]'):src.index("out['XI']=")]
    ns={'__file__':AQ+'/x'};exec(pre,ns);h3=Image.new('RGB',(1440,90));[h3.paste(BD[c],(i*120,0)) for i,c in enumerate(NU)];ns['O']=NU;ns['im']=h3;exec(cu,ns);json.dump(ns['out'],open(PA,'w'));print('contraste bajo:',ns['mal'])
PAL=json.load(open(PA))
# ---------- index.html ----------
def cam(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
jj=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
tot=1878+sum(len(JS[c]['places']) for c in NU);TOT=f'{tot:,}'.replace(',','.');ND=136+len(NU)
AS=[c for c in NU if P[c]['asia']];EU=[c for c in NU if not P[c]['asia']]
s=s.replace('136 destinos, 1.878 lugares',f'{ND} destinos, {TOT} lugares').replace('"136 destinos con mapa',f'"{ND} destinos con mapa').replace('de los 136 destinos',f'de los {ND} destinos').replace('por los 136 destinos',f'por los {ND} destinos').replace('leer los 136 países completos',f'leer los {ND} países completos')
m=re.search(r'const NOMS=(\{.*?\})[;,]',s);cam(m[1],m[1][:-1]+','+jj({c:[P[c]['en']] for c in NU})[1:])
cam("PH ID SG',europa:","PH ID SG "+' '.join(AS)+"',europa:");cam("EE BG MT GE',america:","EE BG MT GE "+' '.join(EU)+"',america:")
cam("OM AE FM MH PW'.split","OM AE FM MH PW "+' '.join(AS)+"'.split")
m=re.search(r'const MAN=(\[.*?\]);',s);cam(m[1],m[1][:-1]+','+jj([{'code':c,'name':P[c]['name'],'native':P[c]['native'],'reg':P[c]['reg'],'n':len(JS[c]['places'])} for c in NU])[1:])
cam('rates:Object.assign({USD:','rates:Object.assign({'+','.join(f'{k}:{v}' for k,v in TASA.items())+',USD:')
m=re.search(r'const FRASES=(\{.*?\});',s);cam(m[1],m[1][:-1]+','+jj({c:par(c,P[c]['frase']) for c in NU})[1:])
cam("O:'"+' '.join(O)+"'","O:'"+' '.join(O+NU)+"'")
m=re.search(r'\n  P:(\{"CZ":\["#.*?\]\]\})',s);cam(m[1],m[1][:-1]+','+jj({c:PAL[c] for c in NU})[1:])
cam("SG JO VU FM NU PW TV ZW',31:","SG JO VU FM NU PW TV ZW MO KZ KG TJ AZ',31:");cam("MK RS CY NZ UG',120:","MK RS CY NZ UG HK AD MD',120:")
cam("BB AW CW CL',\n","BB AW CW CL HK MO AD',\n");cam("BO PE EC'},\n","BO PE EC KZ KG TJ AZ MD'},\n")
cam("T:{no:'JP CN","T:{no:'HK MO MD JP CN")
cam("PY:'c'},\n  G:{","PY:'c',\n     HK:'b',MO:'t',KZ:'tkb',KG:'b',TJ:'ctk',AZ:'ckt',AD:'b',MD:'t'},\n  G:{HK:'hong-kong',")
FV='(visas, el 26-12-2026).';FN='(visas, el 26-12-2026; Hong Kong, Macao, Kazajistán, Kirguistán, Tayikistán, Azerbaiyán, Andorra y Moldavia, el 30-12-2026).'
cam('Con fuentes abiertas el 24-12-2026 '+FV,'Con fuentes abiertas el 24-12-2026 '+FN);IX=s
open(os.path.join(R,'index.html'),'w',encoding='utf-8').write(IX)
# ---------- inglés ----------
i=s.index('function MC(s){');mc=s[i:s.index('const MCH=')]
open('/tmp/mc.js','w').write("const fs=require('fs');"+mc+";const P=JSON.parse(fs.readFileSync(process.argv[2]));process.stdout.write(JSON.stringify(P.map(([a,b])=>[MC(a),b])))")
def MCj(Q):json.dump(Q,open('/tmp/q.json','w'));return json.loads(subprocess.check_output(['node','/tmp/mc.js','/tmp/q.json']))
LEN=lee('L-en');YL={a for a,_ in LEN}
# en todas partes: nombres de países, ciudades y recuerdos se ven también fuera del país
for c in NU:
    p=P[c]
    LE+=[[p['name'],p['en']],[p['capital'][0],{'Macao':'Macau','Astaná':'Astana','Biskek':'Bishkek','Dusambé':'Dushanbe','Bakú':'Baku','Andorra la Vieja':'Andorra la Vella','Chisináu':'Chișinău'}.get(p['capital'][0],p['capital'][0])]]
    LE+=[[x['city'],x['cityen']] for x in lugares(c)]+[[x['n'],x['en']] for x in lugares(c)]
    LE+=[[y.strip() for y in a.split('¦')] for a,_,_ in p['itin']]+[[y.strip() for y in a.split('¦')] for a in p['food']]
for a,b in list(LEN):
    if a.startswith('Con fuentes abiertas el 24-12-2026 '+FV):LE.append([a.replace(FV,FN),b.replace('24 Dec 2026','24 and 30 Dec 2026')])
LE+=[[f'Tu progreso por los {ND} destinos del Atlas, según lo que marcaste visitado en el diario.',f'Your progress through the {ND} Atlas destinations, based on what you marked as visited in the diary.']]
for a,b in list(MCj(LE)):
    if a not in YL and a!=b:YL.add(a);LEN.append([a,b])
pon('L-en',LEN)
# ---------- rankings: los países nuevos en «En otros países del Atlas» (sin puntaje, sin mover el top 30) ----------
import html as HT,unicodedata,urllib.parse
so=lambda x:unicodedata.normalize('NFD',x).encode('ascii','ignore').decode().lower()
RP=lee('D-rankings-en');YR={a for a,_ in RP}
for te,ti in(('ciudades','ciudad'),('playas','playa'),('desiertos','desierto')):
    K=lee('K-'+te);sec=next(x for x in K['secs'] if x[0]=='paises');h_=sec[2];i=h_.index('En otros países del Atlas');a=h_.index('<tr data-r=',i);z=h_.index('</tbody>',a);fil=re.findall(r'<tr data-r=.*?</tr>',h_[a:z],re.S);n0_=len(fil)
    assert ''.join(fil)==h_[a:z]
    for c in NU:
        q=[x for x in JS[c]['places'] if ti in x['tipos']]
        if not q:continue
        x=next((x for x in q if x['tipos'][0]==ti),q[0]);e=lambda t:HT.escape(t,True)
        rg='Asia' if P[c]['asia'] else 'Europa'
        fil.append(f'<tr data-r="{rg}"><td>{e(P[c]["name"])}</td><td data-l="Región">{rg}</td><td data-l="Lugar"><div class="links"><button type="button" data-r10="l|{c}|{x["id"]}">{e(x["n"])}</button></div></td><td data-l="Lugares de este tipo">{len(q)}</td><td data-l="Mapa"><a href="https://www.google.com/maps/search/?api=1&amp;query={urllib.parse.quote(x["q"])}" rel="noopener" target="_blank">Google Maps</a></td></tr>')
        l=next(l for l in lugares(c) if l['id']==x['id'])
        for a_,b_ in MCj([[P[c]['name'],P[c]['en']],[l['n'],l['en']]]):
            if a_ not in YR and a_!=b_:YR.add(a_);RP.append([a_,b_])
    fil.sort(key=lambda r:so(re.search('<td>(.*?)</td>',r)[1]));sec[2]=h_[:a]+''.join(fil)+h_[z:];pon('K-'+te,K);print(te,n0_,'->',len(fil))
pon('D-rankings-en',RP)
for k in PAR:
    d=lee('D-'+k+'-en');y={a for a,_ in d}|YL;q=[]
    for a,b in PAR[k]:
        for par_ in((a,b),):q.append(list(par_))
    for a,b in MCj(q):
        if a not in y and a!=b:y.add(a);d.append([a,b])
    pon('D-'+k+'-en',d);print(k,len(d))
print(ND,'destinos',TOT,'lugares; fotos',sum(len(JS[c]['photos']) for c in NU))
