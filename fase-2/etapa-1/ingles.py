#!/usr/bin/env python3
"""Etapa 1, inglés: textos que seguían en español. Se puede correr más de una vez."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parents[2] / 'sitio'
def lee(n): return json.loads((R/'data'/n).read_text(encoding='utf-8'))
def pone(n, d): (R/'data'/n).write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
def suma(n, pares):
    d = lee(n); i = {p[0]: k for k, p in enumerate(d)}; c = 0
    for a, b in pares:
        if a in i:
            if d[i[a]][1] != b: d[i[a]][1] = b; c += 1
        else: d.append([a, b]); c += 1
    pone(n, d); print(n, c)

RK = [
('puntos (13 premios + 7 de notas)', 'points (13 awards + 7 ratings)'),
('Grace Bay, Chalk Sound y cayos de agua clara. El precio es alto y hay que mirar el aviso de delito en Providenciales y Gran Turca.', 'Grace Bay, Chalk Sound and cays with clear water. Prices are high, and you should check the crime advice for Providenciales and Grand Turk.'),
('Primavera (septiembre a noviembre): Termina la temporada de huracanes: revisa el pronóstico.', 'Spring (September to November): The hurricane season is ending: check the forecast.'),
('Verano (diciembre a febrero): Diciembre a febrero: seco y con alisios. Buena época de playa.', 'Summer (December to February): December to February: dry, with trade winds. A good time for the beach.'),
('Otoño (marzo a mayo): Marzo a mayo: el mar suele estar calmado.', 'Autumn (March to May): March to May: the sea is usually calm.'),
('Invierno (junio a agosto): Junio a agosto: empieza la temporada de huracanes.', 'Winter (June to August): June to August: the hurricane season begins.'),
('Termina la temporada de huracanes: revisa el pronóstico.', 'The hurricane season is ending: check the forecast.'),
('Diciembre a febrero: seco y con alisios. Buena época de playa.', 'December to February: dry, with trade winds. A good time for the beach.'),
('Marzo a mayo: el mar suele estar calmado.', 'March to May: the sea is usually calm.'),
('Junio a agosto: empieza la temporada de huracanes.', 'June to August: the hurricane season begins.'),
('Veintiuna islas más, sin puesto. Las siete primeras estaban en el top 30 y conservan su ficha con presupuesto. Las otras catorce son recomendaciones del Atlas, sin puntaje.', 'Twenty-one more islands, unranked. The first seven used to be in the top 30 and keep their page with a budget. The other fourteen are Atlas recommendations, without a score.'),
('este ranking es propio del Atlas, no oficial. Las revistas no publican este puntaje ni usan estas notas. Compiten las islas de los 152 destinos del Atlas. Las que no tienen premios (como Córcega, Roatán o Rapa Nui) suman solo sus tres notas y por eso quedan abajo.', 'this ranking is the Atlas’s own, not official. The magazines do not publish this score or use these ratings. Islands from the Atlas’s 152 destinations compete. Those without awards (such as Corsica, Roatán or Rapa Nui) only add up their three ratings, which is why they rank low.'),
('Condé Nast 2025: nº 1 de su región; Condé Nast 2025: nº 1 del mundo', 'Condé Nast 2025: no. 1 in its region; Condé Nast 2025: no. 1 in the world'),
('21. Islas Turcas y Caicos', '21. Turks and Caicos Islands'),
('Islas Turcas y Caicos', 'Turks and Caicos Islands'),
('29. Rapa Nui (Isla de Pascua)', '29. Rapa Nui (Easter Island)'),
('Son los 152 destinos del Atlas. Las islas del top 30 aparecen con su puesto; las demás se eligen por conocimiento general, sin fuente citada ni puntaje. Los países sin mar o sin isla de viaje lo dicen.', 'These are the Atlas’s 152 destinations. Islands in the top 30 appear with their rank; the rest are chosen from general knowledge, with no cited source or score. Countries with no sea or no island to visit say so.'),
('Pueblo y senderos; ferry desde Central.', 'Village and trails; ferry from Central.'),
('Cerro, pueblo y playa de Hac Sa; unida a la península.', 'Hill, village and Hac Sa beach; joined to the peninsula.'),
('Sin mar y sin isla de viaje en la ficha.', 'No sea and no island to visit in this guide.'),
('Costa del Caspio, sin isla de viaje en la ficha.', 'Caspian coast, with no island to visit in this guide.'),
('Sin mar y sin isla.', 'No sea and no island.'),
('Sin isla de viaje.', 'No island to visit.'),
('Seven Mile Beach y Stingray City; de diciembre a abril.', 'Seven Mile Beach and Stingray City; December to April.'),
('Cayos e islotes; el parque marino se visita en barco.', 'Cays and islets; the marine park is visited by boat.'),
('Brimstone Hill y Frigate Bay; Nieves queda al lado.', 'Brimstone Hill and Frigate Bay; Nevis is next door.'),
('Isla de dunas y agua clara; de mayo a octubre.', 'Island of dunes and clear water; May to October.'),
('Border Force, lista abierta el 30-12-2026: Chile no necesita visa. Pasaporte de 6 meses. El oficial puede dar hasta 90 días.', 'Border Force, list opened on 30 Dec 2026: Chileans do not need a visa. Passport valid for 6 months. The officer may grant up to 90 days.'),
('Fiebre amarilla: sin exigencia. Malaria: sin riesgo. Dengue: usa repelente.', 'Yellow fever: not required. Malaria: no risk. Dengue: use repellent.'),
('Providenciales y Gran Turca: más delito grave, según el aviso británico vigente el 30-12-2026.', 'Providenciales and Grand Turk: more serious crime, according to the UK advice in force on 30 Dec 2026.'),
('Compiten los 152 destinos del Atlas. Pesa más el trekking con carpa que las cimas técnicas: las rutas donde se duerme en refugio o casa de té están en «También valen la pena». El Fuji va sin cima: camping en el lago Kawaguchi y caminata en Mitsutōge.', 'The Atlas’s 152 destinations compete. Trekking with a tent counts for more than technical summits: routes where you sleep in a hut or teahouse are in “Also worth it”. Fuji goes without the summit: camping at Lake Kawaguchi and a hike on Mitsutōge.'),
('Son los 152 destinos del Atlas. Cuando no hay montaña ni acampada razonable, lo dice. Los que no tienen puesto se eligen por conocimiento general. Cada enlace a Google Maps es una búsqueda por nombre, no un punto exacto.', 'These are the Atlas’s 152 destinations. Where there is no mountain or reasonable camping, it says so. Those without a rank are chosen from general knowledge. Each Google Maps link is a search by name, not an exact point.'),
('Caminata de día; no confirmé si se puede acampar.', 'Day hike; I couldn’t confirm whether camping is allowed.'),
('Cerros bajos; no hay trek con camping en la ficha.', 'Low hills; no trek with camping in this guide.'),
('Lagos de montaña; pregunta si el camping está permitido.', 'Mountain lakes; ask whether camping is allowed.'),
('Valle de montaña cerca de Biskek; confirma el camping.', 'Mountain valley near Bishkek; confirm the camping.'),
('Montaña alta; ve con operador y confirma el camping.', 'High mountains; go with an operator and confirm the camping.'),
('Pueblo de montaña; no confirmé acampada.', 'Mountain village; camping not confirmed.'),
('Cima del país; confirma refugio o camping.', 'The country’s highest peak; confirm the hut or camping.'),
('Sin montaña de trekking en la ficha.', 'No trekking mountain in this guide.'),
('Sin montaña; hay acantilados bajos en Mudjin Harbour.', 'No mountains; there are low cliffs at Mudjin Harbour.'),
('Sendero de día en Gran Caimán; no es trek con camping.', 'Day trail on Grand Cayman; not a trek with camping.'),
('Volcán activo: revisa el aviso antes de subir. No confirmé acampada.', 'Active volcano: check the notice before you climb. Camping not confirmed.'),
('Subida al cráter; no confirmé acampada.', 'Climb to the crater; camping not confirmed.'),
('Sin montaña de trekking.', 'No trekking mountain.'),
('Torres y senderos cortos; no es trek con camping.', 'Towers and short trails; not a trek with camping.'),
('Senderos de montaña; confirma si hay camping.', 'Mountain trails; confirm whether there is camping.'),
('Sin trek con camping confirmado en la ficha. Gorongosa tiene caminatas con guía.', 'No confirmed trek with camping in this guide. Gorongosa has guided walks.'),
('Chile en el Exterior', 'Chile Abroad (Chilean consulates)'),
('Entraron Maldivas, Dominica, Sri Lanka, Seychelles, Malta y Santa Lucía, porque sus países ya están en el Atlas. Vancouver, Jeju, Aruba, Fernando de Noronha, Lofoten y Mauricio pasaron a «También valen la pena» con su ficha completa. El 30-12-2026 entraron las Turcas y Caicos, con 20 puntos, porque ya tienen página. Isla Holbox salió del top 30 y conserva su ficha.', 'The Maldives, Dominica, Sri Lanka, Seychelles, Malta and Saint Lucia joined because their countries are now in the Atlas. Vancouver, Jeju, Aruba, Fernando de Noronha, Lofoten and Mauritius moved to “Also worth it” with their full page. On 30 Dec 2026 the Turks and Caicos joined, with 20 points, because they now have a page. Isla Holbox left the top 30 and keeps its page.'),
('Parques Nacionales Naturales de Colombia', 'National Natural Parks of Colombia'),
('· Islas Turcas y Caicos', '· Turks and Caicos Islands'),
('Playa larga de arena clara en Providenciales.', 'A long beach of pale sand on Providenciales.'),
('Laguna turquesa con islotes.', 'Turquoise lagoon with islets.'),
('Cayo Little Water', 'Little Water Cay'),
('Cayo de iguanas, frente a Providenciales.', 'Iguana cay, just off Providenciales.'),
('Herradura de playa y acantilados en Caicos del Medio.', 'Horseshoe of beach and cliffs on Middle Caicos.'),
('Sin visa para pasaporte chileno, según Border Force el 30-12-2026. El pasaporte debe durar 6 meses. El oficial puede dar hasta 90 días.', 'No visa for Chilean passports, according to Border Force on 30 Dec 2026. The passport must be valid for 6 months. The officer may grant up to 90 days.'),
('Fiebre amarilla: sin exigencia de certificado. Malaria: sin riesgo. Hay dengue: usa repelente.', 'Yellow fever: no certificate required. Malaria: no risk. Dengue occurs: use repellent.'),
('Aviso', 'Advice'),
('Delito', 'Crime'),
('El Reino Unido, con aviso vigente el 30-12-2026, dice que Providenciales y Gran Turca han tenido más delito grave que las otras islas.', 'The UK advice in force on 30 Dec 2026 says Providenciales and Grand Turk have had more serious crime than the other islands.'),
('Esta isla también aparece en la página del país: Islas Turcas y Caicos.', 'This island also appears on the country page: Turks and Caicos Islands.'),
('(ubicación aproximada)', '(approximate location)'),
('Día 2 · Ubud y arrozales', 'Day 2 · Ubud and rice fields'),
('Día 3 · Gran Buda y cascada', 'Day 3 · Big Buddha and waterfall'),
('Día 2 · Río subterráneo', 'Day 2 · Underground river'),
('Día 4 · Tour A de islas', 'Day 4 · Island tour A'),
('Día 4 · Gran Buda y playas', 'Day 4 · Big Buddha and beaches'),
('Día 3 · Islas del sur', 'Day 3 · Southern islands'),
('· Japón · 1333; torre actual de 1609', '· Japan · 1333; current keep from 1609'),
('1333; torre actual de 1609', '1333; current keep from 1609'),
('· Vuelo estimado: $2.309.798', '· Estimated flight from Santiago, Chile: CLP 2,309,798'),
]
L = [
('{x} (oficial)', '{0} (official)'),
('{t}, {x} por persona al día', '{0}, {1} per person per day'),
('{t}, guardado', '{0}, saved'),
('Foto: Autor desconocido, {x}', 'Photo: Unknown author, {0}'),
('Autor desconocido', 'Unknown author'),
('Foto: Autor desconocido · {x}', 'Photo: Unknown author · {0}'),
('Foto: Autor desconocido', 'Photo: Unknown author'),
('Airalo: eSIM de {N} (2026)', 'Airalo: {0} eSIM (2026)'),
('Euronews: medicina/seguro y EES (6 de octubre de 2025)', 'Euronews: medicines/insurance and EES (6 October 2025)'),
('Comidas incluidas no verificado', 'Meals included, not verified'),
('Estimado, no consultado', 'Estimated, not checked'),
('Gratis / reservas pagadas', 'Free / paid bookings'),
('Traslado gratis', 'Free transfer'),
('Puestos del Viktualienmarkt', 'Viktualienmarkt stalls'),
('Lago Louise', 'Lake Louise'),
('Frente al Nilo', 'Facing the Nile'),
('Cocina propia', 'Own kitchen'),
('Junto al aeropuerto', 'Next to the airport'),
('Terraza', 'Terrace'),
('Gimnasio', 'Gym'),
('Fuerte, Colombo', 'Fort, Colombo'),
('Palacios, Myeongdong, Hongdae', 'Palaces, Myeongdong, Hongdae'),
('Ocean Cliff Hotel Negril (solo adultos)', 'Ocean Cliff Hotel Negril (adults only)'),
('Boat noodles en Victory Monument', 'Boat noodles at Victory Monument'),
('Hotpot en Calle Jinli', 'Hotpot on Jinli Street'),
('Samgyeopsal de Hongdae', 'Hongdae samgyeopsal'),
('Marché des Enfants Rouges (puestos)', 'Marché des Enfants Rouges (stalls)'),
('Funafuti Lagoon Hotel (antes Vaiaku Lagi)', 'Funafuti Lagoon Hotel (formerly Vaiaku Lagi)'),
('BucketListly: 2,5 meses', 'BucketListly: 2.5 months'),
('Quito Trips: restaurantes', 'Quito Trips: restaurants'),
('Gobierno de Canadá: Cuba', 'Government of Canada: Cuba'),
('Cocina regional italiana, €€', 'Regional Italian cooking, €€'),
('Cocina campana, €€€', 'Campanian cooking, €€€'),
('Museo Ghibli', 'Ghibli Museum'),
('Ciudad Prohibida', 'Forbidden City'),
('Centro de visas de China', 'Chinese Visa Application Centre'),
('OACI, 27 de marzo de 2026', 'ICAO, 27 March 2026'),
('IATA, baterías de litio', 'IATA, lithium batteries'),
('CAAC China, sello 3C desde el 28 de junio de 2025', 'CAAC China, 3C mark since 28 June 2025'),
('CDC Yellow Book 2026, viajes a gran altura', 'CDC Yellow Book 2026, high-altitude travel'),
('NOAA, corrientes de resaca', 'NOAA, rip currents'),
('National Park Service, seguridad al caminar', 'National Park Service, hiking safety'),
('Aduanas de Chile', 'Chilean Customs'),
('Aduanas de Japón', 'Japan Customs'),
('Ministerio de Comercio de China', 'China’s Ministry of Commerce'),
('Unión Europea, Your Europe', 'European Union, Your Europe'),
('Fondo de pantalla con los datos del viaje', 'Wallpaper with your trip details'),
]
# textos de Rankings cuya traducción solo estaba en los archivos de cada continente: sin ese continente abierto salían en español
RK += [tuple(p) for p in json.loads((pathlib.Path(__file__).parent/'rankings-desde-continentes.json').read_text(encoding='utf-8'))]
suma('D-rankings-en.json', RK); suma('L-en.json', L)
# traducciones que repetían el español
for n, a, b in [('D-asia-en.json', 'Palacios, Myeongdong, Hongdae', 'Palaces, Myeongdong, Hongdae')]: suma(n, [(a, b)])
for f in sorted((R/'data').glob('D-*-en.json')):
    d = json.loads(f.read_text(encoding='utf-8')); c = 0
    for p in d:
        if isinstance(p[1], str) and p[1].startswith('Llegada, '): p[1] = 'Arrival, ' + p[1][9:]; c += 1
    if c: pone(f.name, d); print(f.name, 'Llegada', c)

p = R/'index.html'; s = p.read_text(encoding='utf-8')
def cambia(a, b, n=1):
    global s
    if s.count(b) >= n and s.count(a) == (n if a in b else 0): return
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
# el texto alternativo de las fotos también se traduce
cambia("AT=['aria-label','title','placeholder'],", "AT=['aria-label','title','placeholder','alt'],")
# listas de lugares con comas o con nombres sin traducción: se prueba primero el tramo más largo que exista tal cual
cambia("const a=x.split(', ').map(y=>trad(y));if(a.some(y=>y!=null))return x.split(', ').map((y,i)=>a[i]??y).join(', ')}return x}",
       "const q=x.split(', '),a=[];let hay=false;for(let i=0;i<q.length;){let j=Math.min(q.length,i+4),t=null;for(;j>i+1;j--){const k=q.slice(i,j).join(', ');if(X.has(k)){t=X.get(k);break}}if(t==null){j=i+1;t=trad(q[i])}if(t!=null)hay=true;a.push(t??q[i]);i=j}if(hay)return a.join(', ')}return x}")
# nombres de fuentes: antes quedaban fuera de la traducción
cambia("fuente:(n,u,l)=>h('p',{class:'nota2'},h('span',null,'Fuente:'),' ',h('a',{class:'lnk',href:u,target:'_blank',rel:'noopener','data-nt':true},n)", "fuente:(n,u,l)=>h('p',{class:'nota2'},h('span',null,'Fuente:'),' ',h('a',{class:'lnk',href:u,target:'_blank',rel:'noopener'},n)")
cambia("fuente:(n,u)=>h('p',{class:'nota2'},h('span',null,'Fuente:'),HER.nt('span',' '),h('a',{class:'lnk',href:u,target:'_blank',rel:'noopener','data-nt':true},n)", "fuente:(n,u)=>h('p',{class:'nota2'},h('span',null,'Fuente:'),HER.nt('span',' '),h('a',{class:'lnk',href:u,target:'_blank',rel:'noopener'},n)")
cambia("on:{click:()=>{inpT.value=n;inpU.value=u;inpT.focus()}}},HER.nt('span',n))", "on:{click:()=>{inpT.value=IDM.t(n);inpU.value=u;inpT.focus()}}},h('span',null,n))")
cambia("'aria-label':'Nombre del viaje','data-nt':true", "'aria-label':IDM.t('Nombre del viaje'),'data-nt':true")
cambia("'aria-label':'Texto para compartir'", "'aria-label':IDM.t('Texto para compartir')", 2)
cambia("'data-nt':true,'aria-label':'Mensaje'", "'data-nt':true,'aria-label':IDM.t('Mensaje')")
# créditos de fotos: autor con saltos de línea, autor desconocido y nombre del lugar
cambia("['Foto: '+f.a+', '+f.l+', '", "['Foto: '+f.a.replace(/\\s+/g,' ')+', '+f.l+', '")
cambia("h('div',{class:'cred'},'Foto: '+f.a+' · '", "h('div',{class:'cred'},'Foto: '+f.a.replace(/\\s+/g,' ')+' · '")
cambia("h('div',null,k+': '+f.a+' · '+rkLic(f.l)", "h('div',null,IDM.rt(k)+': '+(f.a==='Autor desconocido'?IDM.t(f.a):f.a)+' · '+rkLic(f.l)")
cambia("const m=h('img',{alt:n,decoding:'async',style:'opacity:0;transition:opacity .4s'}),b=h('div',{class:'ph'},m);rkPack", "const m=h('img',{alt:IDM.rt(n),decoding:'async',style:'opacity:0;transition:opacity .4s'}),b=h('div',{class:'ph'},m);rkPack")
p.write_text(s, encoding='utf-8')
