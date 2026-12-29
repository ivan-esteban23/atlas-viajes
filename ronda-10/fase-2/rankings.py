#!/usr/bin/env python3
"""Rehace K-islas y K-montanas: top 30 con todos los países y sección «También valen la pena».
Parte de los archivos de la Fase 1 (git show 7faa48b), así que se puede repetir."""
import json,os,re,subprocess,io,base64,html as H
from urllib.parse import quote
import textos_rankings as T
from textos_rankings import t,P
AQ=os.path.dirname(os.path.abspath(__file__));R=os.path.join(AQ,'..','..','sitio');D=os.path.join(R,'data')
def viejo(n):return json.loads(subprocess.check_output(['git','-C',AQ,'show','7faa48b:sitio/data/'+n+'.json']))
def lee(n):return json.load(open(os.path.join(D,n+'.json'),encoding='utf-8'))
def pon(n,d):open(os.path.join(D,n+'.json'),'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
def p2(x):return t(*x)
def maps(q):return 'https://www.google.com/maps/search/?api=1&amp;query='+quote(q)
def lk(q,txt='Google Maps'):return f'<a href="{maps(q)}" rel="noopener" target="_blank">{txt}</a>'
def clp(u,fx):return '$'+f'{round(u*fx):,}'.replace(',','.')
def num(x):return str(x).replace('.0','').replace('.',',')
EST=[('Pri','Primavera (sep–nov)'),('Ver','Verano (dic–feb)'),('Oto','Otoño (mar–may)'),('Inv','Invierno (jun–ago)')]
NV={3:'La mejor',2:'Buena',1:'Con reservas',0:'Evitar'}
OLD=dict(map(tuple,viejo('D-rankings-en')));LEN=dict(map(tuple,lee('L-en')))
MAN={m['code']:m['name'] for m in json.loads(re.search(r'const MAN=(\[.*?\]);',open(os.path.join(R,'index.html'),encoding='utf-8').read()).group(1))}
def dots(e,tx=None):
    return '<div aria-label="Mejor época por estación" class="dots">'+''.join(f'<span class="dot s{e[i]}" title="{EST[i][1]}{": "+H.escape(tx[i]) if tx else ""}">{EST[i][0]}</span>' for i in range(4))+'</div>'
def tabla(sec,k):
    """filas de una tabla con '<td>N. Nombre</td>' o '<td>N</td>'"""
    return re.findall(r'<tr><td>(\d+)(?:\.|</td>).*?</tr>',sec,re.S)
def filas(sec):return re.findall(r'<tr><td>\d+(?:\. |</td>).*?</tr>',sec,re.S)
def cambia_filas(sec,nuevas):
    f=filas(sec);a=sec.index(f[0]);b=sec.index(f[-1])+len(f[-1]);return sec[:a]+''.join(nuevas)+sec[b:]
def reg_num(s,n):return re.sub(r'^<tr><td>\d+',f'<tr><td>{n}',s)
ED={}
def est_lugar(code,pid):
    """estaciones de un lugar, ordenadas como en Chile (sep–nov, dic–feb, mar–may, jun–ago)"""
    d=lee(code);pl=next(x for x in d['places'] if x['id']==pid);o={}
    for e in d['est']:o[e['m'].split(' a ')[0]]=pl['est'].get(e['k'],0)
    return ''.join(str(o[m]) for m in('septiembre','diciembre','marzo','junio'))
def foto(code,pid,W=640):
    from PIL import Image
    d=lee(code);f=d['photos'].get(next(z for z in d['places'] if z['id']==pid).get('photo') or pid)
    if not f:return None
    im=Image.open(io.BytesIO(base64.b64decode(f['f'].split(',',1)[1]))).convert('RGB')
    if im.width>W:im=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS)
    b=io.BytesIO();im.save(b,'JPEG',quality=78,optimize=True,progressive=True)
    return f,'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
F2={}   # fotos nuevas de rankings
def pon_foto(k,id,code,pid):
    if id=='huayna':return  # la foto de La Paz muestra el Illimani
    r=foto(code,pid)
    if not r:return
    k['photos'][id]={'a':r[0]['a'],'l':r[0]['l'],'p':r[0]['p'],'f':'data/F-rankings-mas.json'};F2[id]=r[1]
def nombre(es,en):
    if es!=en and OLD.get(es)!=en and LEN.get(es)!=en:t(es,en)
def pares_num(orden,nom):
    """«12. Creta» necesita su par en inglés cuando el nombre cambia"""
    for i,(id,n) in enumerate(orden):
        en=NOMEN.get(n) or OLD.get(n) or LEN.get(n) or n
        if en!=n:t(f'{i+1}. {n}',f'{i+1}. {en}')
NOMEN={}
def pares_viejos(bud):
    for id,n,*_ in bud:
        m=re.match(r'\d+\. (.*)',n)
        if m and OLD.get(n):NOMEN[m[1]]=re.sub(r'^\d+\. ','',OLD[n])
def paises(sec,k,rank,viejos,col):
    """puestos al día y filas de los países que faltaban"""
    def fila(m):
        r=m[0];q=re.search(r'data-l="Puesto">Nº (\d+)<',r)
        if not q:return r
        id=viejos[int(q[1])-1];n=rank.get(id)
        if n:return r.replace('Nº '+q[1],f'Nº {n}')
        return re.sub(r'data-l="Nota">[^<]*','data-l="Nota">'+t('Está en «También valen la pena».','Listed under “Also worth it”.'),r.replace('Nº '+q[1],'–'))
    sec=re.sub(r'<tr data-r=.*?</tr>',fila,sec,flags=re.S)
    f=re.findall(r'<tr data-r=.*?</tr>',sec,re.S);a=sec.index(f[0]);b=sec.index(f[-1])+len(f[-1])
    new=[]
    for c,reg,isl,ni,mo,nm in T.PAISES:
        lug,nota=(isl,ni) if k=='islas' else (mo,nm)
        if isinstance(nota,str):pu=f'Nº {rank[nota]}';nota='Ya está en el top 30.' if k=='islas' else 'En el top 30.'
        else:pu='–';nota=p2(nota)
        n='–'
        if lug:n=p2(lug)
        new.append(f'<tr data-r="{reg}"><td>{MAN[c]}</td><td data-l="Región">{reg}</td><td data-l="{col}">{n}</td><td data-l="Puesto">{pu}</td><td data-l="Nota">{nota}</td><td data-l="Mapa">{lk(n+" "+MAN[c]) if lug and c!="XI" else "–"}</td></tr>')
    ro=['Asia','Europa','Norteamérica','Oceanía','África','Centroamérica','Caribe','Sudamérica'];f+=new
    f.sort(key=lambda r:ro.index(re.search('data-r="(.*?)"',r)[1]))
    assert len(f)==len(MAN),(len(f),len(MAN))
    return sec[:a]+''.join(f)+sec[b:]
def corto_det(k,id,tag=''):
    """tarjeta de «También valen la pena» para una ficha que ya tenía detalle"""
    return re.sub(r'<div class="sc">.*?</div>','',re.sub(r'<span aria-hidden="true" class="num">\d+</span>','',k[id])).replace('<h3>',tag+'<h3>',1)
def nuevo_sec(k,titulo,html):
    i=next(i for i,s in enumerate(k['secs']) if s[0]=='criterio');k['secs'].insert(i,['mas',titulo,html])
TIT=t('También valen la pena','Also worth it')
VERF=t('Ver ficha','View details')

# ======================= ISLAS =======================
K=viejo('K-islas');S={s[0]:s for s in K['secs']};fx=K['fx'];pares_viejos(K['bud'])
import sys;sys.path.insert(0,'/mnt/project-files/scripts/islas')
PUN={'maldivas':(49.5,2,2,3),'dominica':(0,0,0,0)}
try:
    import calc;PUN={i['id']:(i['awp'],i['acc'],i['var'],i['val'],i['awt'],i['tot'],i['rk'].get('tl26',99),i['n']) for i in calc.ISL};json.dump(PUN,open(os.path.join(AQ,'puntajes-islas.json'),'w'),ensure_ascii=False)
except ImportError:PUN=json.load(open(os.path.join(AQ,'puntajes-islas.json')))
cards=dict((re.search('data-id="(.*?)"',c)[1],c) for c in re.split(r'(?=<div class="card" data-e=)',S['ranking'][2]) if 'data-id="' in c)
u=list(cards)[-1];assert cards[u].endswith('</div></div></div>');cards[u]=cards[u][:-6]
viejos=[b[0] for b in K['bud'] if re.match(r'\d+\. ',b[1])]
bud={b[0]:b for b in K['bud']}
ids=[i for i in viejos if i not in T.SALEN_ISLAS]+list(T.ISLAS_NUEVAS)
ids.sort(key=lambda i:(-PUN[i][5],PUN[i][6],PUN[i][7]));assert len(ids)==30
viejo_tot={i:PUN[i][5] for i in viejos};minimo=min(PUN[i][5] for i in ids);assert all(PUN[i][5]<=minimo for i in T.SALEN_ISLAS)
rank={i:n+1 for n,i in enumerate(ids)};nom={i:re.sub(r'^\d+\. ','',bud[i][1]) for i in bud}
def trozos(det):
    es=re.findall(r'<span class="tag s(\d)">[^<]*</span><h3>(?:Primavera|Verano|Otoño|Invierno)[^<]*</h3><p>(.*?)</p>',det)
    assert len(es)==4;return es
NF={x:{} for x in('criterio','estaciones','presupuesto','antes')}
for x in NF:
    for f in filas(S[x][2]):NF[x][viejos[int(re.match(r'<tr><td>(\d+)',f)[1])-1]]=f
for i,reg in T.ISLAS_NUEVAS.items():
    det=K['det'][i];es=trozos(det);aw,ac,va,pr,awt,tot,_,n=PUN[i];b=bud[i]
    pais=re.search(r'<h3>.*?<span class="mut">· (.*?)</span>',det)[1];desc=re.search(r'</h3><p>(.*?)</p>',det)[1]
    # una frase del texto hablaba del puesto
    cards[i]=f'<div class="card" data-e="{"".join(e for e,_ in es)}" data-id="{i}" data-r="{reg}"><span aria-hidden="true" class="num">0</span><h3>{n}</h3><div class="mut">{pais} · {reg}</div><div class="sc"><b>{num(tot)}</b><span class="mut">puntos ({num(aw)} premios + {ac+va+pr} tuyos)</span></div><p>{desc}</p>'+''.join(f'<span class="tag">{a}</span>' for a in awt)+dots([e for e,_ in es],[x for _,x in es])+f'<p class="mut">Por persona al día (Mid): <b>{clp(b[2][1],fx)}</b> · Vuelo estimado: {clp(b[3],fx)}</p><div class="links"><button data-det="1">Ver detalle</button></div></div>'
    NF['criterio'][i]=f'<tr><td>0</td><td data-l="Isla">{n}</td><td data-l="Premios">{num(aw)}</td><td data-l="Acceso">{ac}</td><td data-l="Variedad">{va}</td><td data-l="Precio">{pr}</td><td data-l="Total"><b>{num(tot)}</b></td><td data-l="Dónde aparece">{"; ".join(awt)}</td></tr>'
    NF['estaciones'][i]=f'<tr><td>0. {n}</td>'+''.join(f'<td data-l="{EST[j][1]}"><span class="tag s{e}">{NV[int(e)]}</span><br/>{x}</td>' for j,(e,x) in enumerate(es))+'</tr>'
    NF['presupuesto'][i]=f'<tr><td>0. {n}</td>'+''.join(f'<td data-l="{l}">{clp(v,fx)}</td>' for l,v in zip(('Low','Mid','Luxury'),b[2]))+f'<td data-l="Vuelo">{clp(b[3],fx)}</td></tr>'
    ve=re.search(r'<p><b>Estado de la verificación: (.*?)</b> (.*?)</p>',det);al=re.search(r'<p><b>Alerta:</b> (.*?)</p>',det)[1];vc=re.search(r'<p><b>Vacunas y certificados:</b> (.*?)</p>',det)[1]
    v2=re.sub(r' ?<a .*','',ve[2])
    NF['antes'][i]=f'<tr><td>0. {n}</td><td data-l="Entrada (verificación)"><b>{ve[1]}</b> {v2}</td><td data-l="Salud: vacunas y alerta">{vc}<br/><span class="mut">{al}</span></td></tr>'
    for a in('ALIAS',):pass
def ponnum(c,n):return re.sub(r'class="num">\d+<',f'class="num">{n}<',c)
for i in cards:
    m=re.search(r'puntos \(([\d,]+) premios \+ (\d+) tuyos\)',cards[i])
    cards[i]=cards[i].replace(m[0],t(f'puntos ({m[1]} premios + {m[2]} de notas)',f'points ({m[1].replace(",",".")} awards + {m[2]} from ratings)'))
S['ranking'][2]='<p class="mut">'+t('Puntaje = premios de lectores + notas de acceso, variedad y precio. Compite cualquier isla de los países del Atlas. El detalle está en «Criterio».','Score = readers’ awards + ratings for access, variety and price. Any island in the Atlas’s countries can compete. Details are under “Criteria”.')+'</p><div class="grid">'+''.join(ponnum(cards[i],rank[i]) for i in ids)+'</div>'
for x in NF:S[x][2]=cambia_filas(S[x][2],[reg_num(NF[x][i],rank[i]) for i in ids])
c=S['criterio'][2]
a=re.search(r'<div class="alert"><b>Importante:</b>.*?</div>',c,re.S)[0]
S['criterio'][2]=c.replace(a,'<div class="alert"><b>'+t('Importante:','Important:')+'</b> '+t('este ranking es propio del Atlas, no oficial. Las revistas no publican este puntaje ni usan estas notas. Compiten las islas de los 136 destinos del Atlas. Las que no tienen premios (como Córcega, Roatán o Rapa Nui) suman solo sus tres notas y por eso quedan abajo.','this ranking belongs to the Atlas and is not official. The magazines do not publish this score or use these ratings. Islands from the Atlas’s 136 destinations compete. Those without awards (such as Corsica, Roatán or Rapa Nui) only add up their three ratings, which is why they rank lower.')+'</div><div class="alert"><b>'+t('Revisión del 29-12-2026.','Review of 29-12-2026.')+'</b> '+t('Entraron Maldivas, Dominica, Sri Lanka, Seychelles, Malta y Santa Lucía, porque sus países ya están en el Atlas. Vancouver, Jeju, Aruba, Fernando de Noronha, Lofoten y Mauricio pasaron a «También valen la pena» con su ficha completa. Las Turcas y Caicos, con 20 puntos, siguen fuera porque aún no tienen página.','Maldives, Dominica, Sri Lanka, Seychelles, Malta and Saint Lucia came in because their countries are now in the Atlas. Vancouver, Jeju, Aruba, Fernando de Noronha, Lofoten and Mauritius moved to “Also worth it” with their full details. Turks and Caicos, with 20 points, stay out because they have no page yet.')+'</div>').replace('Parte 2: tus notas (hasta 15 puntos)',t('Parte 2: notas del Atlas (hasta 15 puntos)','Part 2: Atlas ratings (up to 15 points)'))
x=S['paises'];x[1]=t('Por país: la mejor isla de cada país del Atlas','By country: the best island in each country of the Atlas')
x[2]=x[2].replace(re.search(r'^<p class="mut">.*?</p>',x[2],re.S)[0],'<p class="mut">'+t('Son los 136 destinos del Atlas. Las islas del top 30 aparecen con su puesto; las demás se eligen por conocimiento general, sin fuente citada ni puntaje. Los países sin mar o sin isla de viaje lo dicen.','These are the Atlas’s 136 destinations. Islands in the top 30 show their position; the rest are chosen from general knowledge, with no cited source or score. Countries with no sea or no island to visit say so.')+'</p>')
ini,fuera=x[2].split('<h3>Fuera de tus páginas</h3>');ini=paises(ini,'islas',rank,viejos,'Mejor isla')
tr=re.search(r'<tr><td>Islas Turcas y Caicos.*?</tr>',fuera,re.S)[0];cab=re.search(r'<table><tbody><tr><th>.*?</tr>',fuera,re.S)[0]
x[2]=ini+'<h3>'+t('Aún sin página en el Atlas','Not in the Atlas yet')+'</h3><p class="mut">'+t('Tiene puntaje suficiente para el top 30, pero su país todavía no tiene página.','It scores enough for the top 30, but its country does not have a page yet.')+'</p><div class="scroll">'+cab+tr+'</tbody></table></div>'
def liviana(kk,id,n,code,reg,pid,ep,por,q,extra='',tag=''):
    """tarjeta sin puntaje, enlazada a la ficha del país"""
    if pid:
        pl=next(z for z in lee(code)['places'] if z['id']==pid)
        e=est_lugar(code,pid)
        if e=='2222':e='3331'
        bt=f'<button data-r10="l|{code}|{pid}">{VERF}</button>';pon_foto(kk,id,code,pid)
    else:e='1330';bt=f'<button data-r10="p|{code}">{t("Ver el país","View the country")}</button>'
    return f'<div class="card" data-e="{e}" data-id="{id}" data-r="{reg}">{tag}<h3>{n}</h3><div class="mut">{MAN[code]} · {reg}</div><p>{por}</p>{extra}{dots(e)}<p class="mut">Mejor época: {ep}</p><div class="links">{bt}{lk(q)}</div></div>'
def epoca(ep):
    m=dict(zip('ene feb mar abr may jun jul ago sep oct nov dic'.split(),'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()))
    return t('Mejor época: '+ep,'Best time: '+('all year' if ep=='todo el año' else re.sub('[a-z]{3}',lambda z:m[z[0]],ep)))
h_='<p class="mut">'+t('Veinte islas más, sin puesto. Las seis primeras estaban en el top 30 y conservan su ficha con presupuesto. Las otras catorce son recomendaciones del Atlas, sin puntaje.','Twenty more islands, with no position. The first six used to be in the top 30 and keep their full details with a budget. The other fourteen are Atlas recommendations, with no score.')+'</p><div class="grid">'
h_+=''.join(corto_det(cards,i) for i in T.SALEN_ISLAS)
for id,n,en,code,reg,pid,ep,por,pen,q in T.MAS_ISLAS:nombre(n,en);epoca(ep);h_+=liviana(K,id,n,code,reg,pid,ep,t(por,pen),q)
nuevo_sec(K,TIT,h_+'</div>')
nb=[]
for i in ids:nb.append([i,f'{rank[i]}. {nom[i]}']+bud[i][2:])
for i in T.SALEN_ISLAS+['turks']:nb.append([i,nom[i]]+bud[i][2:])
assert {b[0] for b in nb}=={b[0] for b in K['bud']};K['bud']=nb
for i in K['det']:K['det'][i]=re.sub(r'class="num">[\d–]+<',f'class="num">{rank.get(i,"–")}<',K['det'][i],count=1)
pares_num([(i,nom[i]) for i in ids],None)
for m in range(1,31):t(f'Nº {m}',f'No. {m}')
KI=K;RI=rank

# ======================= MONTAÑAS =======================
K=viejo('K-montanas');S={s[0]:s for s in K['secs']};pares_viejos(K['bud'])
bud={b[0]:b for b in K['bud']};viejos=[b[0] for b in K['bud'] if re.match(r'\d+\. ',b[1])];nom={i:re.sub(r'^\d+\. ','',bud[i][1]) for i in bud}
ran=S['ranking'][2];i0=ran.index('<div class="card" data-e=');fin=ran.index('</div>',ran.rindex('data-e=')) 
cc=[c for c in re.split(r'(?=<div class="card" data-e=)',ran[i0:]) if c];last=cc[-1];z=last.index('</div></div></div>')+12;cola=last[z:];cc[-1]=last[:z]
cards={re.search('data-id="(.*?)"',c)[1]:c for c in cc};assert list(cards)==viejos
NF={x:{} for x in('criterio','estaciones','presupuesto','antes')}
for x in NF:
    for f in filas(S[x][2]):NF[x][viejos[int(re.match(r'<tr><td>(\d+)',f)[1])-1]]=f
nota={i:[int(v) for v in re.findall(r'data-l="(?:Paisaje|Camping|Acceso|Facilidad|Precio)">(\d)',NF['criterio'][i])] for i in viejos}
SAL=['whitney','kenia','kili'];WK='https://en.wikipedia.org/wiki/Visa_requirements_for_Chilean_citizens'
def g3(n,x):return ''.join(f'<div class="card"><h3>{p2(a)}</h3><p>{p2(b)}</p></div>' for a,b in x)
for m in T.MONT_NUEVAS:
    i=m['id'];n=m['n'];nombre(n,m['en']);NOMEN[n]=m['en'];b=[i,n]+m['bud'];bud[i]=b;nom[i]=n;nota[i]=list(m['notas']);tot=sum(m['notas']);lo,fl=m['bud']
    es=[(e,p2(x)) for e,x in m['est']];tx=p2(m['txt']);ep=p2(m['epoca']);s=m['sal'];pa=m['pais'];q=n+' '+pa
    assert ''.join(str(e) for e,_ in es)==m['e']
    cards[i]=f'<div class="card" data-e="{m["e"]}" data-id="{i}" data-r="{m["reg"]}"><span aria-hidden="true" class="num">0</span><h3>{n}</h3><div class="mut">{pa} · {m["reg"]}</div><div class="sc"><b>{tot}</b><span class="mut">de 25 puntos</span></div><p>{tx}</p>'+''.join(f'<span class="tag">{p2(g)}</span>' for g in m['tags'])+dots(m['e'],[x for _,x in es])+f'<p class="mut">Por persona al día (Mid): <b>{clp(lo[1],fx)}</b> · Vuelo estimado: {clp(fl,fx)}</p><div class="links"><button data-det="1">Ver detalle</button>{lk("inicio de ruta "+q,"Inicio de ruta en Google Maps")}</div></div>'
    NF['criterio'][i]=f'<tr><td>0</td><td data-l="Recorrido">{n}</td>'+''.join(f'<td data-l="{l}">{v}</td>' for l,v in zip(('Paisaje','Camping','Acceso','Facilidad','Precio'),m['notas']))+f'<td data-l="Total"><b>{tot}</b></td></tr>'
    NF['estaciones'][i]=f'<tr><td>0. {n}</td>'+''.join(f'<td data-l="{EST[j][1]}"><span class="tag s{e}">{NV[e]}</span><br/>{x}</td>' for j,(e,x) in enumerate(es))+'</tr>'
    NF['presupuesto'][i]=f'<tr><td>0. {n}</td>'+''.join(f'<td data-l="{l}">{clp(v,fx)}</td>' for l,v in zip(('Low','Mid','Luxury'),lo))+f'<td data-l="Vuelo">{clp(fl,fx)}</td></tr>'
    vi=p2(m['visa']);vc=p2(s['vac']);al=p2((s['al'][0]+f' ({s["f"]})',s['al'][1]+' ('+('no visible date' if 'sin' in s['f'] else s['f'])+')'))
    conf=t('Confirma con el consulado antes de comprar.','Confirm with the consulate before buying.')
    vf=('Oficial.','Leído en la autoridad de inmigración danesa.','Read on the Danish immigration authority’s site.','https://www.nyidanmark.dk/en-GB/You-want-to-apply/Short-stay-visa','Nyidanmark','26-12-2026') if m['code']=='GL' else ('Sin verificar.','Leído en Wikipedia y Passport Index, que no son oficiales.','Read on Wikipedia and Passport Index, which are not official.',WK,'Wikipedia','14-12-2026')
    t(vf[1],vf[2])
    NF['antes'][i]=f'<tr><td>0. {n}</td><td data-l="Entrada (verificación)"><b>{vf[0]}</b> <span>{vi}</span> <span>{vf[1]}</span> <span>{conf}</span></td><td data-l="Salud: vacunas y alerta">{vc}<br/><span class="mut">{al}</span></td></tr>'
    ET=['Distancia','Desnivel','Altitud máxima','Días','Dificultad','Tipo']
    ver=''
    for k_,x,ur,fn,fe in m['ver']:
        ver+=f'<li><span class="tag {k_}">{"Confirmado" if k_=="ok" else "No confirmado"}</span> <span>{p2(x)}</span>'+(f' <a href="{ur}" rel="noopener" target="_blank">{fn}</a> ({fe})' if ur else '')+'</li>'
    niv=''.join(f'<div class="card"><h3>{l}</h3><div class="big">{clp(v,fx)}</div><p class="mut">'+t(f'US${v} al día. Vuelo ida y vuelta estimado desde Santiago: {clp(fl,fx)} (US${fl}).',f'US${v} a day. Estimated return flight from Santiago, Chile: US${fl}.')+'</p></div>' for l,v in zip(('Low','Mid','Luxury'),lo))
    lg=''.join(f'<div class="card"><h3>{p2(a)}</h3><p>{p2(d_)}</p><div class="links">{lk(a[0]+" "+pa)}</div></div>' for a,d_ in m['lug'])
    K['det'][i]=(f'<div><div class="card"><span aria-hidden="true" class="num">0</span><h3>{n} <span class="mut">· {pa}</span></h3><p>{tx}</p><p><b>Mejor época:</b> {ep}</p><p><b>Cierres:</b> {p2(m["cierre"])}</p><div class="links">{lk("inicio de ruta "+q,"Inicio de ruta en Google Maps")}{lk(q,"La zona en Google Maps")}</div></div>'
     '<div class="grid">'+''.join(f'<div class="card"><span class="mut">{l}</span><h3>{p2(v)}</h3></div>' for l,v in zip(ET,m['dat']))+'</div>'
     f'<div class="grid"><div class="card"><span class="tag">Camping</span><p>{p2(m["camp"])}</p><div class="links">{lk("camping "+q,"Campings y refugios en Google Maps")}</div></div><div class="card"><span class="tag">Acampada libre</span><h3>{p2(m["libre"])}</h3><p class="mut">{p2(m["precio"])}</p><p class="mut">{p2(m["reserva"])}</p></div></div>'
     f'<div class="card"><p>{p2(m["permiso"])}</p><p>{p2(m["guia"])}</p><div class="links"><a href="{m["oficial"][0]}" rel="noopener" target="_blank">{m["oficial"][1]}</a></div></div>'
     f'<div class="grid">{g3(0,m["riesgos"])}</div>'
     '<div class="card"><p class="mut">'+t('Revisado el 29-12-2026. «Confirmado» es lo leído en una fuente con su fecha; «No confirmado» es lo que falta verificar.','Reviewed on 29-12-2026. “Confirmed” is what was read in a dated source; “Not confirmed” still needs checking.')+f'</p><ul>{ver}</ul></div><div class="grid">{lg}</div>'
     +''.join(f'<div class="card day"><b>{t(f"Etapa {j+1}",f"Stage {j+1}")}</b><p>{p2(x)}</p></div>' for j,x in enumerate(m['dias']))+f'<div class="grid">{niv}</div>'
     '<div class="grid">'+''.join(f'<div class="card"><span class="tag s{e}">{NV[e]}</span><h3>{EST[j][1]}</h3><p>{x}</p></div>' for j,(e,x) in enumerate(es))+'</div>'
     f'<div class="card"><p>{vi}</p><p><b>{vf[0]}</b> <span>{vf[1]}</span> <a href="{vf[3]}" rel="noopener" target="_blank">{vf[4]}</a> ({vf[5]})</p><p class="mut">Confirma con el consulado o el sitio oficial antes de comprar pasajes.</p></div>'
     f'<div class="card"><p class="mut"><span>'+t('Fuente:','Source:')+f'</span> <a href="https://travel.gc.ca/destinations/{m["cc"]}" rel="noopener" target="_blank">Gobierno de Canadá, consejos de viaje</a></p><p><b>Alerta:</b> {al}</p><p><b>Vacunas y certificados:</b> {vc}</p><p><b>Brotes y riesgos vigentes:</b> {p2(s["br"])}</p><p><b>Agua:</b> '+t('Filtra, hierve o trata siempre el agua de ríos y arroyos.','Always filter, boil or treat water from rivers and streams.')+'</p></div>'
     f'<div class="links"><button data-r10="p|{m["code"]}">{t("Hoteles y restaurantes en la guía del país","Hotels and restaurants in the country guide")}</button></div></div>')
    pon_foto(K,i,*m['foto'])
def pj(n):  # orden alfabético sin acentos
    import unicodedata;return unicodedata.normalize('NFD',n).encode('ascii','ignore').decode().lower()
ids=[i for i in viejos if i not in SAL]+[m['id'] for m in T.MONT_NUEVAS]
# se respeta el orden anterior entre los que ya estaban; los nuevos entran por puntaje, paisaje y nombre
base=[i for i in viejos if i not in SAL]
for m in T.MONT_NUEVAS:
    kx=lambda i:(-sum(nota[i]),-nota[i][0],pj(nom[i]));p=next((j for j,i in enumerate(base) if kx(i)>kx(m['id'])),len(base));base.insert(p,m['id'])
ids=base;assert len(ids)==30 and [sum(nota[i]) for i in ids]==sorted([sum(nota[i]) for i in ids],reverse=True)
assert max(sum(nota[i]) for i in SAL)<=sum(nota[ids[-1]])
rank={i:n+1 for n,i in enumerate(ids)}
S['ranking'][2]=ran[:i0]+''.join(ponnum(cards[i],rank[i]) for i in ids)+cola
for x in NF:S[x][2]=cambia_filas(S[x][2],[reg_num(NF[x][i],rank[i]) for i in ids])
c=S['criterio'][2]
f=re.search(r'<p>Solo entran países de tus ocho páginas\..*?</p>',c,re.S)[0]
c=c.replace(f,'<p>'+t('Compiten los 136 destinos del Atlas. Pesa más el trekking con carpa que las cimas técnicas: las rutas donde se duerme en refugio o casa de té están en «También valen la pena». El Fuji va sin cima: camping en el lago Kawaguchi y caminata en Mitsutōge.','The Atlas’s 136 destinations compete. Trekking with a tent counts more than technical summits: routes where you sleep in huts or teahouses are under “Also worth it”. Fuji is without the summit: camping at Lake Kawaguchi and a hike on Mitsutōge.')+'</p><div class="alert"><b>'+t('Revisión del 29-12-2026.','Review of 29-12-2026.')+'</b> '+t('Entraron De Dana a Petra (Jordania), el Sendero del Círculo Polar Ártico (Groenlandia) y el Altái Tavan Bogd (Mongolia). El Monte Whitney, el Monte Kenia y el Kilimanjaro pasaron a «También valen la pena» con su ficha completa.','Dana to Petra (Jordan), the Arctic Circle Trail (Greenland) and Altai Tavan Bogd (Mongolia) came in. Mount Whitney, Mount Kenya and Kilimanjaro moved to “Also worth it” with their full details.')+'</div>')
b=re.search(r'<b>(Cuento como verificada[^<]*?): 12 de 30\. ([^<]*)</b>',c);nv='13 de 30';o=b[0][3:-4];ne=o.replace('12 de 30',nv);en=OLD.get(o)
assert en and '12' in en,en
t(ne,en.replace('12','13',1));c=c.replace(o,ne);S['criterio'][2]=c
x=S['paises'];x[1]=t('Por país: el mejor trek de cada país del Atlas','By country: the best trek in each country of the Atlas')
x[2]=x[2].replace(re.search(r'<p class="mut">.*?</p>',x[2],re.S)[0],'<p class="mut">'+t('Son los 136 destinos del Atlas. Cuando no hay montaña ni acampada razonable, lo dice. Los que no tienen puesto se eligen por conocimiento general. Cada enlace a Google Maps es una búsqueda por nombre, no un punto exacto.','These are the Atlas’s 136 destinations. When there is no mountain or reasonable camping, it says so. Those without a position are chosen from general knowledge. Each Google Maps link is a search by name, not an exact point.')+'</p>')
x[2]=paises(x[2].replace('En el top 30; también Whitney.',t('En el top 30; Whitney está en «También valen la pena».','In the top 30; Whitney is listed under “Also worth it”.')),'mont',rank,viejos,'Mejor trek con camping')
def dato(a):
    if a[0] and OLD.get(a[0]) is None and a[0].replace('.','').replace(',','')[:1].isdigit():t(a[0],a[0].replace('.','§').replace(',','.').replace('§',','))
    t(a[1],a[2]);return ''.join(f'<span class="tag">{v}</span>' for v in a[:2] if v)
TP={'t':('Subida técnica','Technical climb'),'r':('Trekking','Trekking'),'d':('Paseo de un día','Day hike')}
SUB={'t':('Piden guía, equipo y experiencia en roca, nieve o cables fijos.','They require a guide, gear and experience on rock, snow or fixed cables.'),'r':('Se hacen caminando, en dos o más días. En casi todas se duerme en refugio, casa de té u hotel.','You do them on foot, over two or more days. On most you sleep in a hut, teahouse or hotel.'),'d':('Se hacen en el día, sin equipo técnico.','You do them in a day, with no technical gear.')}
h_='<p class="mut">'+t('Veinte montañas más, sin puesto, separadas por lo que exigen. Whitney, Kenia y Kilimanjaro estaban en el top 30 y conservan su ficha. Las otras son recomendaciones del Atlas, sin puntaje.','Twenty more mountains, with no position, grouped by what they require. Whitney, Kenya and Kilimanjaro used to be in the top 30 and keep their full details. The others are Atlas recommendations, with no score.')+'</p>'
for k_ in 'trd':
    h_+=f'<h3>{p2(TP[k_])}</h3><p class="mut">{p2(SUB[k_])}</p><div class="grid">'
    if k_=='r':
        for i in SAL:h_+=corto_det(cards,i)
    for tp,id,n,en,code,reg,pid,ep,dt,por,pen,q in T.MAS_MONT:
        if tp==k_:nombre(n,en);epoca(ep);h_+=liviana(K,id,n,code,reg,pid,ep,t(por,pen),q,dato(dt))
    h_+='</div>'
nuevo_sec(K,TIT,h_)
K['bud']=[[i,f'{rank[i]}. {nom[i]}']+bud[i][2:] for i in ids]+[[i,nom[i]]+bud[i][2:] for i in bud if i not in rank]
for i in K['det']:K['det'][i]=re.sub(r'class="num">[\d–]+<',f'class="num">{rank.get(i,"–")}<',K['det'][i],count=1)
pares_num([(i,nom[i]) for i in ids],None)
for i in SAL+T.SALEN_ISLAS:pass
KM=K
pon('K-islas',KI);pon('K-montanas',KM);pon('F-rankings-mas',F2)
json.dump(P,open(os.path.join(AQ,'pares.json'),'w',encoding='utf-8'),ensure_ascii=False)
print('islas',[(n,i) for i,n in RI.items()]);print('montañas',[(n,i,sum(nota[i])) for i,n in rank.items()]);print('pares',len(P),'fotos',len(F2),sum(map(len,F2.values()))//1024,'KB')
