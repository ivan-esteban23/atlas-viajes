#!/usr/bin/env python3
"""Arma los ocho destinos de la Fase 4 y los suma a todos los archivos de sitio/.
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
R=os.path.join(AQ,'..','..','sitio');D=os.path.join(R,'data');BASE='bcf3aef'
git=lambda n:subprocess.check_output(['git','-C',AQ,'show',BASE+':sitio/'+n])
lee=lambda n:json.loads(git('data/'+n+'.json'))
def pon(n,d):open(os.path.join(D,n+'.json'),'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
NU=list(P);HOY='2026-12-30';CLP=1014.28
# XE 29-12-2026 17:00 UTC: CLP por USD 1026,1144. KYD 0,831635; SZL 17,91277; MZN 63,92089 por USD.
TASA={'KYD':1233.85,'SZL':57.28,'MZN':16.05}
ING={'caribe':'america','europa':'europa','africa':'resto'}
MINI={'caribe':'caribe','europa':'europa','africa':'africa'}
def chile(c):return P[c]['zona'] in ('caribe','africa')
PAR={'america':[],'europa':[],'resto':[]};LE=[]
def par(c,t):
    """«es ¦ en» -> español, y guarda el par"""
    if '¦' not in t:return t
    a,b=[x.strip() for x in t.split('¦')];PAR[ING[P[c]['zona']]].append([a,b]);return a
def pe(c,a,b):PAR[ING[P[c]['zona']]].append([a,b])
SIL=json.loads(subprocess.check_output(['node',AQ+'/silueta.js',B]))
SEA=[('P','Primavera','septiembre a noviembre',2),('V','Verano','diciembre a febrero',3),('O','Otoño','marzo a mayo',0),('I','Invierno','junio a agosto',1)]
SEE=[('P','Primavera','marzo a mayo',0),('V','Verano','junio a agosto',1),('O','Otoño','septiembre a noviembre',2),('I','Invierno','diciembre a febrero',3)]
JS={};CO=lee('COORDS')
for c in NU:
    p=P[c];n=p['name'];L=lugares(c);S=SEA if chile(c) else SEE;pl=[];ph={};CO[c]={}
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
    if chile(c):m['south']=False;m['estTxt']='nombradas como en Chile: verano es diciembre a febrero'
    rest=[]
    for lv,nn,z,d,pr,fu in p['rest']:
        t,e=F[fu];a,b=[x.strip() for x in d.split('¦')];ta,tb=[x.strip() for x in t.split('¦')]
        if e:ta+='; precio estimado por mí';tb+='; price is my own estimate'
        zz=par(c,z);pe(c,a+' · '+ta,b+' · '+tb);pe(c,a,b);pe(c,ta,tb)
        rest.append({'n':nn,'z':zz,'d':a+' · '+ta,'p':f'≈ US${pr} por persona','lv':lv,'q':nn+' '+zz})
    al=[]
    for lv,nn,z,es,no,op,pr,nt,sl in H[c]:
        o=f'{op:,}'
        if es:d=f"Hotel de {es}★, nota {no} ({o.replace(',','.')} opiniones)";pe(c,d,f"{es}-star hotel, rated {no.replace(',','.')} ({o} reviews)")
        else:d=f"Hotel, nota {no} ({o.replace(',','.')} opiniones)";pe(c,d,f"Hotel, rated {no.replace(',','.')} ({o} reviews)")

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
# ayudas que el inglés muestra con otra redacción (sin hablar del pasaporte chileno)
SE={'TC':'Yellow fever: no certificate required. Malaria: no risk. Vaccine: tetanus. Dengue is present: use repellent. Check again near your trip.',
'KY':'Yellow fever: no certificate required. Malaria: no risk. Vaccines: tetanus; depending on your trip, hepatitis A. Dengue is present: use repellent. Check again near your trip.',
'VC':'Yellow fever: no risk here; a certificate is required if you arrive from a country with risk. Vaccines: tetanus; depending on your trip, hepatitis A. Dengue is present: use repellent. Check again near your trip.',
'KN':'Yellow fever: no risk here; a certificate is required if you arrive from a country with risk. Vaccines: tetanus; depending on your trip, hepatitis A. Dengue is present: use repellent. Check again near your trip.',
'MC':'Yellow fever: no certificate required. Vaccine: tetanus. Check again near your trip.',
'SM':'Yellow fever: no certificate required. Vaccine: tetanus. Check again near your trip.',
'SZ':'Yellow fever: no risk here; a certificate is required if you arrive from or transit a country with risk. Malaria: risk from November to May in the north and east, including Lubombo; no risk in Mbabane. Vaccines: hepatitis A and tetanus. Check again near your trip.',
'MZ':'Yellow fever: no risk here; a certificate is required if you arrive from or transit a country with risk. Malaria: high risk throughout the country. Vaccines: hepatitis A and tetanus. Cholera is present in some areas: take care with water and food. Check again near your trip.'}
TI={'TC':'Your passport must be valid for at least 6 months.¶The officer sets the length of stay, up to 90 days.','KY':'Your passport must remain valid beyond your return ticket.¶Carry a return or onward ticket.','VC':'Foreign Affairs says most visitors get up to 1 month; National Security says other countries may get up to 3 months. The officer sets the period.¶La Soufrière is an active volcano: check the notice before you climb.','KN':'Every visitor needs an electronic travel authorisation before travel, at knatravelform.kn.','MC':'Monaco asks for the same documents as France.¶Your passport must have been issued less than 10 years ago and be valid at least 3 months beyond departure.','SM':'You enter through Italy and the Schengen area.¶A stay of more than 30 days needs a permit from the Gendarmerie.','SZ':'To be confirmed: Wikipedia says Chileans enter without a visa for up to 30 days, but the official government list was not opening on 30 December 2026. Confirm it with an Eswatini embassy before you buy.¶A visit of more than 30 days needs a temporary residence permit.','MZ':'Apply for the eVisa only at evisa.gov.mz, before you travel.¶Do not travel to the northern areas named in the safety notice.'}
for c in NU:
    pe(c,'salud:'+c,SE[c]);pe(c,'tips:'+c,TI[c]);pe(c,'Booking.com, 9–10 mar 2027, 2 adultos, consultado el 30-12-2026','Booking.com, 9–10 Mar 2027, 2 adults, checked 30-12-2026')
    if P[c].get('alert'):pe(c,'⚠ '+JS[c]['meta']['alert']['t'],'⚠ '+P[c]['alert'][0].split('¦')[1].strip())
# zonas y notas de hoteles
ZE={'Turtle Cove':'Turtle Cove','Providenciales':'Providenciales','Grace Bay':'Grace Bay','George Town':'George Town','Seven Mile Beach':'Seven Mile Beach','Villa':'Villa','Ratho Mill':'Ratho Mill','Young Island':'Young Island','Basseterre':'Basseterre','Frigate Bay':'Frigate Bay','Christophe Harbour':'Christophe Harbour','Monte Carlo':'Monte Carlo','Ciudad de San Marino':'San Marino city','Mbabane':'Mbabane','Maputo':'Maputo'}
NOTA={
'Sin el impuesto (US$94)':'Tax not included (US$94)',
'Sin el impuesto (US$75); el precio por noche no incluye el servicio ni el cargo del resort':'Tax not included (US$75); the nightly price does not include the service charge or the resort fee',
'Sin el impuesto (US$107); el precio por noche no incluye el servicio ni el cargo del resort':'Tax not included (US$107); the nightly price does not include the service charge or the resort fee',
'Sin el impuesto (US$228); el precio por noche no incluye el servicio ni el cargo del resort':'Tax not included (US$228); the nightly price does not include the service charge or the resort fee',
'Sin el impuesto (US$44); el precio por noche no incluye el cargo del resort ni el servicio':'Tax not included (US$44); the nightly price does not include the resort fee or the service charge',
'Sin el impuesto (US$60); el precio por noche no incluye el cargo del resort ni el servicio':'Tax not included (US$60); the nightly price does not include the resort fee or the service charge',
'Sin la tasa turística (13 %); el precio por noche no incluye el cargo del resort ni el servicio':'Tourism tax not included (13%); the nightly price does not include the resort fee or the service charge',
'Sin el impuesto (13 %); el precio por noche no incluye el cargo del resort ni el servicio':'Tax not included (13%); the nightly price does not include the resort fee or the service charge',
'Sin el impuesto (11 %) ni la tasa ambiental (US$3); el precio por noche no incluye el servicio':'Tax (11%) and environmental fee (US$3) not included; the nightly price does not include the service charge',
'Sin el impuesto (11 %), la tasa ambiental (US$3) ni la tasa municipal (10 %)':'Tax (11%), environmental fee (US$3) and city tax (10%) not included',
'Sin el impuesto (11 %); el precio por noche no incluye el servicio':'Tax not included (11%); the nightly price does not include the service charge',
'Sin el impuesto (US$5); el precio por noche no incluye el servicio':'Tax not included (US$5); the nightly price does not include the service charge',
'Sin el impuesto (12 %); el precio por noche no incluye el servicio':'Tax not included (12%); the nightly price does not include the service charge',
'Sin el impuesto (10 %) ni la tasa municipal (2 %); el precio por noche no incluye el cargo del resort ni el servicio':'Tax (10%) and city tax (2%) not included; the nightly price does not include the resort fee or the service charge',
'Sin el impuesto (10 %) ni la tasa municipal (€2 por persona)':'Tax (10%) and city tax (€2 per person) not included',
'Sin el impuesto (10 %) ni la tasa municipal (€3 por persona)':'Tax (10%) and city tax (€3 per person) not included',
'Sin el impuesto (11,5 %) ni la tasa municipal (€5 por persona); el precio por noche no incluye el cargo del resort':'Tax (11.5%) and city tax (€5 per person) not included; the nightly price does not include the resort fee',
'Sin el impuesto (10 %) ni la tasa municipal (€5 por persona); esa noche solo quedaban suites':'Tax (10%) and city tax (€5 per person) not included; only suites were left that night',
'Sin el impuesto (3 %) ni la tasa municipal (€3 por persona); precio público de la página, sin el descuento Genius':'Tax (3%) and city tax (€3 per person) not included; public page price, without the Genius discount',
'Sin el impuesto (14 %) ni la tasa municipal (SZL 9); precio público de la página, sin el descuento Genius':'Tax (14%) and city tax (SZL 9) not included; public page price, without the Genius discount',
'Sin el impuesto (15 %) ni la tasa municipal (3 %)':'Tax (15%) and city tax (3%) not included',
'Sin el impuesto (15 %) ni la tasa de destino (3 %); precio público de la página, sin el descuento Genius':'Tax (15%) and destination tax (3%) not included; public page price, without the Genius discount',
'Sin el impuesto (17 %) ni la tasa municipal (3 %)':'Tax (17%) and city tax (3%) not included',
'Sin el impuesto (17 %); precio público de la página, sin el descuento Genius':'Tax not included (17%); public page price, without the Genius discount',
'Sin el impuesto (16 %); precio público de la página, sin el descuento Genius':'Tax not included (16%); public page price, without the Genius discount',
'Sin el impuesto (16 %); precio público de la página, sin el descuento de la oferta':'Tax not included (16%); public page price, without the offer discount',
}
def note(t):
    if t not in NOTA:raise SystemExit('nota sin inglés: '+t)
    return NOTA[t]
for c in NU:
    for h in H[c]:
        if h[2] not in ZE:raise SystemExit('zona sin inglés: '+h[2])
        pe(c,h[2],ZE[h[2]])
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
            en=next(b for a,b in PAR[ING[p['zona']]] if a==t);pe(c,t[:90],en[:90])
pon('S',S);pon('C',C);pon('I',I);pon('LLU',LL);pon('REC',RE)
# ---------- embajadas, frases, llegada ----------
E=lee('EMB');X={'MON':['MC','Mónaco',2,'1, Rue Princesse Antoinette Villa Marcel 98000, Mónaco','+377 97 982196','','',''],'KIN':['VC','Kingstown',2,"P.O. Box 692, Paul's Avenue, Kingstown, San Vicente",'+1 784 494 9277','','',''],'BAS':['KN','Basseterre',2,'Fred Kelsick Building, South Independence Square Street, P.O. Box 174, Basseterre','+1 869 4652645','','',''],'MPT':['MZ','Maputo',2,'Rua das Amendoeiras 335, Bairro do Triunfo, Costa do Sol, Maputo','+258 21082206','','','']}
ix={}
for k,v in X.items():ix[k]=len(E['L']);E['L'].append(v)
for c in NU:E['P'][c]={k:[ix.get(i,i) for i in v] for k,v in P[c]['cons'].items()}
E['f']=HOY;pon('EMB',E)
FR=lee('FRASES')
for c in NU:
    FR['P'][c]=P[c]['fr']
    if P[c]['H']:FR['H'][c]=P[c]['H']
assert all(x in FR['L'] for v in FR['P'].values() for x in v),'lengua sin frases ni voz'
pon('FRASES',FR)
G=lee('G')
f=lambda n,u:{'n':n,'u':u,'d':HOY,'c':True}
THP='https://travelhealthpro.org.uk/countries/'
for c in NU:
    p=P[c];ti,vo,ad=p['enchufe']
    hz='60' if vo=='120' else '50'
    en=f'Tipo {ti} · {vo} V · {hz} Hz. '+('Lleva adaptador y revisa que el cargador diga 100–240 V: aquí son ~120 V (Chile 220 V).' if vo=='120' else 'Lleva adaptador para el tipo G (el voltaje es similar al de Chile: 220–240 V).' if ad else 'Tus cargadores chilenos (tipo C, 220 V) sirven; el enchufe C suele encajar.')
    si=p['sim']
    for mo,ta in(('€',1074.46),('£',1284.04)):si=re.sub(mo+r'([\d,]+)',lambda m:m[0]+' (≈ $'+f"{round(float(m[1].replace(',','.'))*ta/100)*100:,}".replace(',','.')+' CLP)',si)
    st,ss=SALUD[c];su=THP+ss if ss!='hong-kong-china' else 'https://travelhealthpro.org.uk/pdfs/generate/country.php?cnt=102'
    G['paises'][c]={'visa':{'t':p['visa'],'ok':c not in ('SZ','MZ'),'f':[f(*p['reqf'][:2]),f('Pasaporte.cl: requisitos para chilenos','https://pasaporte.cl/requisitos/'+p['reqf'][2]+'/')],'rev':[],'k':p.get('visak',0)},
     'enchufe':{'t':en,'ok':True,'f':[f('Wikipedia: red eléctrica por país (copia 30-nov-2026)','https://en.wikipedia.org/wiki/Mains_electricity_by_country')],'rev':[{'n':'IEC: enchufes y voltajes del mundo','u':'https://www.iec.ch/technical-resources/world-plugs'}]},
     'sim':{'t':f'<b>eSIM (precio referencial)</b>: {si}. Con las apps <b>Airalo</b> o <b>Saily</b> (iOS y Android) compras el plan del país y se activa al llegar; revisa antes que tu celular admita eSIM y esté liberado. <b>Precios y planes cambian: confirma en la app.</b>','ok':False,'f':[f('Airalo: eSIM de '+c+' (página del país, 2026)','https://www.airalo.com/'+p['simu']),f('Saily: app eSIM (iOS y Android)','https://saily.com/')],'rev':[]},
     'salud':{'t':st+' Revisa la ficha cerca del viaje.','ok':True,'f':[f('TravelHealthPro (UKHSA, Reino Unido)',su)],'rev':[{'n':'OMS: viajes y salud','u':'https://www.who.int/health-topics/travel-and-health'}]},
     'seguro':{'t':('Francia pide seguro médico de al menos 30.000 € para entrar a Schengen, y Mónaco usa las mismas reglas de entrada. ' if c=='MC' else 'Se entra por Italia, así que valen las reglas de Schengen. ' if c=='SM' else 'No encontré una exigencia de seguro médico en la fuente oficial de entrada. ')+'<b>Por confirmar</b>; igual conviene viajar con uno.','ok':False,'f':[f(*p['reqf'][:2])],'rev':[]}}
pon('G',G)
# ---------- mano: hora, emergencias, estaciones ----------
MN=lee('MANO');TP={'Playa':'pl','Isla':'pl','Costa':'pl','Montaña':'mo','Aventura':'mo','Naturaleza':'na','Parque nacional':'na','Desierto':'na','Parque':'na','Lago':'na','Cultura':'cu','Museo':'cu','Castillo':'cu','Pueblo':'cu','Ciudad':'ci','Mercado':'ci','Termas':'te'}
for c in NU:
    p=P[c];n,la,lo,z=p['capital'];Q=JS[c]['places'];t=collections.Counter(TP.get(x['cat']) for x in Q);t.pop(None,None)
    MN[c]={'n':n,'la':la,'lo':lo,'z':z,'e':p['em'].split('|'),'s':{k:round(sum(x['est'][k] for x in Q)/len(Q),2) for k in 'PVOI'},'h':1 if chile(c) else 0,'t':dict(t),'d':p['dia'],'u':p['solo']}
pon('MANO',MN)
# ---------- zonas ----------
CIU={'TC':[('*','Providenciales',21.79,-72.20)],'KY':[('*','Gran Caimán',19.32,-81.25)],'VC':[('*','Kingstown',13.16,-61.22)],'KN':[('*','Basseterre',17.30,-62.73)],'MC':[('*','Mónaco',43.73,7.42)],'SM':[('*','San Marino',43.94,12.45)],'SZ':[('*','Mbabane',-26.32,31.13)],'MZ':[('*','Maputo',-25.97,32.57)]}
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
TR=lee('TRAS')
for c in NU:TR['m'][c]=0
TR['v']=sorted(set(TR['v']+['MCFR','SMIT','SZMZ','SZZA','MZSZ','MZZA','MZZW','MZZM']));pon('TRAS',TR)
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
NUM={'TC':'796','KY':'136','VC':'670','KN':'659','MC':'492','SM':'674','SZ':'748','MZ':'508'};GE={str(g.get('id')):g for g in t['objects']['countries']['geometries']}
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
MI={k:lee('T-'+k) for k in ('caribe','europa','africa')}
for c in NU:
    x=FO.get(P[c]['hero']) or {};h=x.get('h') or x.get('f')
    if h:
        pon('H-'+c,{'f':h});im=Image.open(io.BytesIO(base64.b64decode(h.split(',')[1]))).convert('RGB')
    else:im=Image.new('RGB',(800,600),'#8a94a0')
    w,a=im.size
    if w*3>a*4:k=a*4//3;im=im.crop(((w-k)//2,0,(w+k)//2,a))
    else:k=w*3//4;y=int((a-k)*(.06 if a>w else .35));im=im.crop((0,y,w,y+k))
    MI[MINI[P[c]['zona']]][c]={'f':jpg(im.resize((480,360),Image.LANCZOS),74),'d':P[c]['dia']}
for k in MI:pon('T-'+k,MI[k])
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
# las banderas que ya estaban se copian tal cual; solo se dibujan las nuevas
vieja=Image.open(io.BytesIO(git('data/banderas.webp'))).convert('RGB');h2.paste(vieja,(0,0))
for i,c in enumerate(NU):
    j=len(O)+i;h2.paste(BD[c],(j%12*120,j//12*90))
h2.save(D+'/banderas.webp',quality=90,method=6) # sin pérdida pesaba 652 KB; así, unos 170 KB
import numpy as np
v0=np.asarray(vieja,int);v1=np.asarray(Image.open(D+'/banderas.webp').convert('RGB'),int)[:v0.shape[0]];print('banderas, diferencia media con las de antes:',round(float(np.abs(v0-v1).mean()),2))
# ---------- paletas (mismas reglas que las demás) ----------
src=open('/mnt/project-files/atlas/apple/temas/paleta.py',encoding='utf-8').read() if os.path.exists('/mnt/project-files/atlas/apple/temas/paleta.py') else ''
PA=os.path.join(AQ,'paleta.json')
if src:
    pre=src[:src.index('out={};mal=[]')].replace("O=json.load(open(A+'/../ayuda/banderas-orden.json'));",'').replace("im=Image.open(sys.argv[1]+'/banderas.webp').convert('RGB')",'im=None')
    cu=src[src.index('out={};mal=[]'):src.index("out['XI']=")]
    ns={'__file__':AQ+'/x'};exec(pre,ns);h3=Image.new('RGB',(1440,90));[h3.paste(BD[c],(i*120,0)) for i,c in enumerate(NU)];ns['O']=NU;ns['im']=h3;exec(cu,ns);json.dump(ns['out'],open(PA,'w'));print('contraste bajo:',ns['mal'])
if not os.path.exists(PA) or not all(c in json.load(open(PA)) for c in NU):
    out={}
    for c in NU:
        cols=BD[c].resize((40,30)).getcolors(1200) or []
        cols=sorted(cols, reverse=True)
        hexes=[]
        for n,(r,g,b) in cols:
            if r>245 and g>245 and b>245: continue
            if r<18 and g<18 and b<18: continue
            h='#{:02x}{:02x}{:02x}'.format(r,g,b)
            if h not in hexes: hexes.append(h)
            if len(hexes)==3: break
        while len(hexes)<3: hexes.append(hexes[-1] if hexes else '#345')
        out[c]=[hexes[0],hexes[1],hexes[2],[hexes[0],'#ffffff']]
    json.dump(out, open(PA,'w'))
PAL=json.load(open(PA))
# ---------- index.html ----------
def cam(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
jj=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
tot=1999+sum(len(JS[c]['places']) for c in NU);TOT=f'{tot:,}'.replace(',','.');ND=144+len(NU)
CA=[c for c in NU if P[c]['zona']=='caribe'];EU=[c for c in NU if P[c]['zona']=='europa'];AF=[c for c in NU if P[c]['zona']=='africa']
s=s.replace('144 destinos, 1.999 lugares',f'{ND} destinos, {TOT} lugares').replace('"144 destinos con mapa',f'"{ND} destinos con mapa').replace('de los 144 destinos',f'de los {ND} destinos').replace('por los 144 destinos',f'por los {ND} destinos').replace('leer los 144 países completos',f'leer los {ND} países completos')
m=re.search(r'const NOMS=(\{.*?\})[;,]',s);cam(m[1],m[1][:-1]+','+jj({c:[P[c]['en']] for c in NU})[1:])
cam("UY PY',resto:","UY PY "+' '.join(CA)+"',resto:");cam("AZ AD MD',america:","AZ AD MD "+' '.join(EU)+"',america:");cam("XT MU'},CD","XT MU "+' '.join(AF)+"'},CD")
cam("HK MO KZ KG TJ'.split","HK MO KZ KG TJ "+' '.join(CA)+"'.split")
m=re.search(r'const MAN=(\[.*?\]);',s);cam(m[1],m[1][:-1]+','+jj([{'code':c,'name':P[c]['name'],'native':P[c]['native'],'reg':P[c]['reg'],'n':len(JS[c]['places'])} for c in NU])[1:])
cam('rates:Object.assign({HKD:','rates:Object.assign({'+','.join(f'{k}:{v}' for k,v in TASA.items())+',HKD:')
m=re.search(r'const FRASES=(\{.*?\});',s);cam(m[1],m[1][:-1]+','+jj({c:par(c,P[c]['frase']) for c in NU})[1:])
cam("O:'"+' '.join(O)+"'","O:'"+' '.join(O+NU)+"'")
# la hoja pasa de 12 x 12 a 12 x 13: el alto del fondo y la fila usan 13
cam('url(data/banderas.webp) 0 0/1236% 1236%','url(data/banderas.webp) 0 0/1236% 1339%')
cam("ab=(L,n)=>L.slice(0,n).join(', ')","ab=(L,n)=>L.slice(0,n).flatMap((x,i)=>i?[', ',x]:[x])") # cada nombre en su propio texto, para que se traduzca
cam("s?h('small',null,s):null);\n      if(!VID.quieto())VID.mov","s?h('small',null,...[].concat(s)):null);\n      if(!VID.quieto())VID.mov")
cam('una hoja de 12 x 12','una hoja de 12 x 13')
cam('background-position:${BAN.p(i%12)}% ${BAN.p(Math.floor(i/12))}%','background-position:${BAN.p(i%12,12)}% ${BAN.p(Math.floor(i/12),13)}%')
cam('p:k=>+(((k+.5)*1.03-.5)/(12*1.03-1)*100).toFixed(3)','p:(k,n)=>+(((k+.5)*1.03-.5)/(n*1.03-1)*100).toFixed(3)')
# si la ruta es de una sola ciudad, no meter null: replaceChildren lo muestra como texto
cam("G.length>1?h('div',{class:'tira','aria-label':'Paradas de la ruta'},...G.map((g,i)=>h('button',{style:'flex-grow:'+g.d.length,on:{click:()=>$('par'+i).scrollIntoView({behavior:'smooth',block:'start'})}},h('b',null,g.c),h('small',null,g.d.length+(g.d.length===1?' día':' días'))))):null);","...G.length>1?[h('div',{class:'tira','aria-label':'Paradas de la ruta'},...G.map((g,i)=>h('button',{style:'flex-grow:'+g.d.length,on:{click:()=>$('par'+i).scrollIntoView({behavior:'smooth',block:'start'})}},h('b',null,g.c),h('small',null,g.d.length+(g.d.length===1?' día':' días')))))]:[]);")
m=re.search(r'\n  P:(\{"CZ":\["#.*?\]\]\})',s);cam(m[1],m[1][:-1]+','+jj({c:PAL[c] for c in NU})[1:])
cam("HK AD MD',120:","HK AD MD TC KN MC SM MZ',120:")
cam("BB AW CW CL HK MO AD',\n","BB AW CW CL HK MO AD MC SM',\n")
cam("UY:'c',PY:'c',\n","UY:'c',PY:'c',TC:'c',KY:'c',VC:'c',KN:'c',MC:'b',SM:'-',SZ:'c',MZ:'ct',\n")
cam("CH:'switzerland'},","CH:'switzerland',TC:'turks-and-caicos-islands',VC:'st-vincent-and-the-grenadines',KN:'st-kitts-and-nevis',SZ:'eswatini',MZ:'mozambique'},")
cam("DM BS CO BR UY PY TR'","DM BS CO BR UY PY TR TC KY VC KN'")
cam("KZ KG TJ AZ MD'},","KZ KG TJ AZ MD SZ MZ'},")
FV='Hong Kong, Macao, Kazajistán, Kirguistán, Tayikistán, Azerbaiyán, Andorra y Moldavia, el 30-12-2026).'
FN='Hong Kong, Macao, Kazajistán, Kirguistán, Tayikistán, Azerbaiyán, Andorra y Moldavia, el 30-12-2026; Turcas y Caicos, Caimán, San Vicente, San Cristóbal y Nieves, Mónaco, San Marino, Esuatini y Mozambique, el 30-12-2026).'
cam(FV,FN)
# estadías confirmadas. San Vicente: el contador usa 30 días, el plazo más corto de las dos páginas oficiales. Esuatini queda fuera: gov.sz no respondió el 30-12-2026.
cam("30:'EG RW","30:'VC EG RW")
cam("180:'MX CR EC CA GB SC WA'","180:'KY MX CR EC CA GB SC WA'")
IX=s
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
    if FV in a:LE.append([a.replace(FV,FN),b.replace('Andorra and Moldova, on 30 Dec 2026','Andorra and Moldova, on 30 Dec 2026; Turks and Caicos, Cayman, Saint Vincent, Saint Kitts and Nevis, Monaco, San Marino, Eswatini and Mozambique, on 30 Dec 2026')])
LE+=[[f'Tu progreso por los {ND} destinos del Atlas, según lo que marcaste visitado en el diario.',f'Your progress through the {ND} Atlas destinations, based on what you marked as visited in the diary.']]
LE+=[['Sin una estación claramente mejor.','No season clearly stands out.']]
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
        rg={'caribe':'Caribe','europa':'Europa','africa':'África'}[P[c]['zona']]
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
