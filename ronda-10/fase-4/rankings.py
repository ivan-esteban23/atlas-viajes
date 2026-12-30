#!/usr/bin/env python3
"""Actualiza islas y montañas después de armar la Fase 4.
Turcas y Caicos ya tenían 20 puntos y entran al top 30 porque ahora tienen página.
Holbox sale del top 30 y conserva su ficha en «También valen la pena».
No recalcula puntajes: usa ronda-10/fase-2/puntajes-islas.json."""
import json, os, re, html, urllib.parse

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'sitio', 'data')
lee = lambda n: json.load(open(os.path.join(R, n + '.json'), encoding='utf-8'))
pon = lambda n, d: open(os.path.join(R, n + '.json'), 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
e = lambda t: html.escape(t, True)
clp = lambda u, fx: '$' + f'{round(u * fx):,}'.replace(',', '.')
mapa = lambda q: 'https://www.google.com/maps/search/?api=1&amp;query=' + urllib.parse.quote(q)

K = lee('K-islas')
S = {s[0]: s for s in K['secs']}
fx = K['fx']
PUN = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'fase-2', 'puntajes-islas.json'), encoding='utf-8'))
aw, ac, va, pr, tags, tot, _, nom = PUN['turks']
assert tot == 20 and aw == 13

dots_txt = [
    ('2', 'Pri', 'Primavera (sep–nov)', 'Termina la temporada de huracanes: revisa el pronóstico.'),
    ('3', 'Ver', 'Verano (dic–feb)', 'Diciembre a febrero: seco y con alisios. Buena época de playa.'),
    ('3', 'Oto', 'Otoño (mar–may)', 'Marzo a mayo: el mar suele estar calmado.'),
    ('1', 'Inv', 'Invierno (jun–ago)', 'Junio a agosto: empieza la temporada de huracanes.'),
]
dots = '<div aria-label="Mejor época por estación" class="dots">' + ''.join(
    f'<span class="dot s{n}" title="{e(tit)}: {e(txt)}">{ab}</span>' for n, ab, tit, txt in dots_txt) + '</div>'
mid = clp(320, fx)
vuelo = clp(1100, fx)
card = (
    f'<div class="card" data-e="2331" data-id="turks" data-r="Caribe"><span aria-hidden="true" class="num">21</span>'
    f'<h3>Islas Turcas y Caicos</h3><div class="mut">Islas Turcas y Caicos · Caribe</div>'
    f'<div class="sc"><b>20</b><span class="mut">puntos (13 premios + 7 de notas)</span></div>'
    f'<p>Grace Bay, Chalk Sound y cayos de agua clara. El precio es alto y hay que mirar el aviso de delito en Providenciales y Gran Turca.</p>'
    + ''.join(f'<span class="tag">{e(t)}</span>' for t in tags) + dots
    + f'<p class="mut">Por persona al día (Mid): <b>{mid}</b> · Vuelo estimado: {vuelo}</p>'
    + '<div class="links"><button data-det="1">Ver detalle</button></div></div>'
)

rank = S['ranking'][2]
assert 'data-id="turks"' not in rank
# Holbox sale; Turcas entran entre Malta (21) y Azores (19)
m = re.search(r'<div class="card" data-e="[^"]+" data-id="holbox".*?</div></div></div>', rank)
assert m, 'no está Holbox'
holbox = m.group(0)
rank = rank[:m.start()] + rank[m.end():]
# renumerar del 21 al 29 (Azores era 21)
def renum(h):
    def uno(mo):
        n = int(mo.group(1))
        return f'class="num">{n + 1}<' if n >= 21 else mo.group(0)
    return re.sub(r'class="num">(\d+)<', uno, h)
rank = renum(rank)
i = rank.find('data-id="azores"')
assert i > 0
rank = rank[:rank.rfind('<div class="card"', 0, i)] + card + rank[rank.rfind('<div class="card"', 0, i):]
S['ranking'][2] = rank

# ficha
lug = [
    ('Grace Bay', 'Playa larga de arena clara en Providenciales.', 'Grace Bay Beach Providenciales'),
    ('Chalk Sound', 'Laguna turquesa con islotes, al sur de Providenciales.', 'Chalk Sound Providenciales'),
    ('Cayos Tobago no', '', ''),
]
lug = [
    ('Grace Bay', 'Playa larga de arena clara en Providenciales.', 'Grace Bay Beach Providenciales'),
    ('Chalk Sound', 'Laguna turquesa con islotes.', 'Chalk Sound Providenciales'),
    ('Cayo Little Water', 'Cayo de iguanas, frente a Providenciales.', 'Little Water Cay'),
    ('Mudjin Harbour', 'Herradura de playa y acantilados en Caicos del Medio.', 'Mudjin Harbour Middle Caicos'),
]
det = (
    '<div><div class="card"><span aria-hidden="true" class="num">21</span><h3>Islas Turcas y Caicos <span class="mut">· Islas Turcas y Caicos</span></h3>'
    '<p>Grace Bay, Chalk Sound y cayos de agua clara. El precio es alto y hay que mirar el aviso de delito en Providenciales y Gran Turca.</p>'
    + ''.join(f'<span class="tag">{e(t)}</span>' for t in tags)
    + '<p><b>Mejor época:</b> De diciembre a abril; evita agosto a octubre por huracanes.</p>'
    + f'<div class="links"><a href="{mapa("Islas Turcas y Caicos")}" rel="noopener" target="_blank">Ver en Google Maps</a></div></div><div class="grid">'
    + ''.join(f'<div class="card"><h3>{e(n)}</h3><p>{e(p)}</p><div class="links"><a href="{mapa(q)}" rel="noopener" target="_blank">Google Maps</a></div></div>' for n, p, q in lug)
    + '</div><div class="grid"><div class="card"><span class="tag">Fuente oficial</span><h3>Entrada</h3><p>Sin visa para pasaporte chileno, según Border Force el 30-12-2026. El pasaporte debe durar 6 meses. El oficial puede dar hasta 90 días.</p></div>'
    + '<div class="card"><span class="tag">Fuente oficial</span><h3>Salud</h3><p>Fiebre amarilla: sin exigencia de certificado. Malaria: sin riesgo. Hay dengue: usa repelente.</p></div>'
    + '<div class="card"><span class="tag">Aviso</span><h3>Delito</h3><p>El Reino Unido, con aviso vigente el 30-12-2026, dice que Providenciales y Gran Turca han tenido más delito grave que las otras islas.</p></div></div>'
    + '<p class="mut">Esta isla también aparece en la página del país: Islas Turcas y Caicos.</p></div>'
)
K['det']['turks'] = det
K['det']['holbox'] = K['det']['holbox'].replace('class="num">30<', 'class="num">–<', 1)

# Holbox pasa a «También valen la pena», con su tarjeta
hv = re.search(r'<div class="card" data-e="([^"]+)" data-id="holbox"', holbox)
# la tarjeta del ranking ya no está; reconstruir desde la ficha no hace falta: usar la tarjeta guardada
mas = S['mas'][2]
assert 'data-id="holbox"' not in mas
# quitar el número de puesto de la tarjeta que salió
hol_mas = re.sub(r'<span aria-hidden="true" class="num">30</span>', '', holbox, count=1)
hol_mas = hol_mas.replace('<div class="links"><button data-det="1">Ver detalle</button></div>', '<div class="links"><button data-det="1">Ver detalle</button></div>')
mas = mas.replace(
    'Veinte islas más, sin puesto. Las seis primeras estaban en el top 30 y conservan su ficha con presupuesto. Las otras catorce son recomendaciones del Atlas, sin puntaje.',
    'Veintiuna islas más, sin puesto. Las siete primeras estaban en el top 30 y conservan su ficha con presupuesto. Las otras catorce son recomendaciones del Atlas, sin puntaje.')
mas = mas.replace('<div class="grid">', '<div class="grid">' + hol_mas, 1)
S['mas'][2] = mas

def filas_renum(h, etiqueta):
    # sacar Holbox antes de renumerar
    h2, n = re.subn(r'<tr><td>30\. Isla Holbox</td>.*?</tr>', '', h, count=1)
    assert n == 1, etiqueta
    def uno(mo):
        k = int(mo.group(1))
        return f'<tr><td>{k + 1}. ' if k >= 21 else mo.group(0)
    return re.sub(r'<tr><td>(\d+)\. ', uno, h2)

# criterio: tabla de puntajes usa <tr><td>N</td>
crit = S['criterio'][2]
crit = crit.replace('Compiten las islas de los 136 destinos del Atlas.', 'Compiten las islas de los 152 destinos del Atlas.')
crit = crit.replace(
    'Las Turcas y Caicos, con 20 puntos, siguen fuera porque aún no tienen página.',
    'El 30-12-2026 entraron las Turcas y Caicos, con 20 puntos, porque ya tienen página. Isla Holbox salió del top 30 y conserva su ficha.')
crit, n_h = re.subn(r'<tr><td>30</td><td data-l="Isla">Isla Holbox</td>.*?</tr>', '', crit, count=1)
assert n_h == 1
crit = re.sub(r'<tr><td>(\d+)</td><td data-l="Isla">', lambda mo: f'<tr><td>{int(mo.group(1)) + 1}</td><td data-l="Isla">' if int(mo.group(1)) >= 21 else mo.group(0), crit)
fila = f'<tr><td>21</td><td data-l="Isla">Islas Turcas y Caicos</td><td data-l="Premios">13</td><td data-l="Acceso">3</td><td data-l="Variedad">3</td><td data-l="Precio">1</td><td data-l="Total"><b>20</b></td><td data-l="Dónde aparece">{"; ".join(tags)}</td></tr>'
i = crit.find('<td data-l="Isla">Azores')
assert i > 0
crit = crit[:crit.rfind('<tr>', 0, i)] + fila + crit[crit.rfind('<tr>', 0, i):]
S['criterio'][2] = crit

est = filas_renum(S['estaciones'][2], 'estaciones')
fila_e = '<tr><td>21. Islas Turcas y Caicos</td>' + ''.join(
    f'<td data-l="{tit}"><span class="tag s{n}">{"La mejor" if n == "3" else "Buena" if n == "2" else "Con reservas"}</span><br/>{txt}</td>'
    for n, ab, tit, txt in dots_txt) + '</tr>'
i = est.find('21. Azores')
# after renum Azores is 22
i = est.find('Azores')
est = est[:est.rfind('<tr>', 0, i)] + fila_e + est[est.rfind('<tr>', 0, i):]
S['estaciones'][2] = est

pre = filas_renum(S['presupuesto'][2], 'presupuesto')
fila_p = (
    f'<tr><td>21. Islas Turcas y Caicos</td><td data-l="Low">{clp(150, fx)}</td><td data-l="Mid">{clp(320, fx)}</td>'
    f'<td data-l="Luxury">{clp(900, fx)}</td><td data-l="Vuelo">{clp(1100, fx)}</td></tr>')
i = pre.find('Azores')
pre = pre[:pre.rfind('<tr>', 0, i)] + fila_p + pre[pre.rfind('<tr>', 0, i):]
S['presupuesto'][2] = pre

ant = filas_renum(S['antes'][2], 'antes')
fila_a = (
    '<tr><td>21. Islas Turcas y Caicos</td><td data-l="Entrada (verificación)"><b>Oficial.</b> Border Force, lista abierta el 30-12-2026: Chile no necesita visa. Pasaporte de 6 meses. El oficial puede dar hasta 90 días.</td>'
    '<td data-l="Salud: vacunas y alerta">Fiebre amarilla: sin exigencia. Malaria: sin riesgo. Dengue: usa repelente.<br/><span class="mut">Providenciales y Gran Turca: más delito grave, según el aviso británico vigente el 30-12-2026.</span></td></tr>')
i = ant.find('Azores')
ant = ant[:ant.rfind('<tr>', 0, i)] + fila_a + ant[ant.rfind('<tr>', 0, i):]
S['antes'][2] = ant

# presupuesto guardado
for b in K['bud']:
    if b[0] == 'holbox':
        b[1] = 'Isla Holbox'
    elif b[0] == 'turks':
        b[1] = '21. Islas Turcas y Caicos'
    elif re.match(r'\d+\. ', b[1]):
        n = int(b[1].split('.', 1)[0])
        if n >= 21:
            b[1] = f'{n + 1}. ' + b[1].split('. ', 1)[1]

# por país
pai = S['paises'][2]
pai = pai.replace('Son los 136 destinos del Atlas.', 'Son los 152 destinos del Atlas.')
# actualizar la fila de Turcas si ya está en la tabla principal
pai = re.sub(
    r'<tr data-r="Caribe"><td>Islas Turcas y Caicos</td>.*?</tr>',
    '<tr data-r="Caribe"><td>Islas Turcas y Caicos</td><td data-l="Región">Caribe</td><td data-l="Mejor isla">Islas Turcas y Caicos</td><td data-l="Puesto">Nº 21</td><td data-l="Nota">Ya está en el top 30.</td><td data-l="Mapa"><a href="' + mapa('Islas Turcas y Caicos') + '" rel="noopener" target="_blank">Google Maps</a></td></tr>',
    pai, count=1)

def fila_pais(reg, pais, isla, nota, q):
    mp = '–' if not q else f'<a href="{mapa(q)}" rel="noopener" target="_blank">Google Maps</a>'
    isl = e(isla) if isla else '–'
    return f'<tr data-r="{reg}"><td>{e(pais)}</td><td data-l="Región">{reg}</td><td data-l="Mejor isla">{isl}</td><td data-l="Puesto">–</td><td data-l="Nota">{e(nota)}</td><td data-l="Mapa">{mp}</td></tr>'

nuevas = [
    fila_pais('Asia', 'Hong Kong', 'Isla Lamma', 'Pueblo y senderos; ferry desde Central.', 'Lamma Island Hong Kong'),
    fila_pais('Asia', 'Macao', 'Coloane', 'Cerro, pueblo y playa de Hac Sa; unida a la península.', 'Coloane Macao'),
    fila_pais('Asia', 'Kazajistán', '', 'Sin mar y sin isla de viaje en la ficha.', ''),
    fila_pais('Asia', 'Kirguistán', '', 'Sin mar y sin isla de viaje en la ficha.', ''),
    fila_pais('Asia', 'Tayikistán', '', 'Sin mar y sin isla de viaje en la ficha.', ''),
    fila_pais('Asia', 'Azerbaiyán', '', 'Costa del Caspio, sin isla de viaje en la ficha.', ''),
    fila_pais('Europa', 'Andorra', '', 'Sin mar y sin isla.', ''),
    fila_pais('Europa', 'Moldavia', '', 'Sin mar y sin isla.', ''),
    fila_pais('Europa', 'Mónaco', '', 'Sin isla de viaje.', ''),
    fila_pais('Europa', 'San Marino', '', 'Sin mar y sin isla.', ''),
    fila_pais('Caribe', 'Islas Caimán', 'Gran Caimán', 'Seven Mile Beach y Stingray City; de diciembre a abril.', 'Grand Cayman'),
    fila_pais('Caribe', 'San Vicente y las Granadinas', 'Cayos Tobago', 'Cayos e islotes; el parque marino se visita en barco.', 'Tobago Cays'),
    fila_pais('Caribe', 'San Cristóbal y Nieves', 'San Cristóbal', 'Brimstone Hill y Frigate Bay; Nieves queda al lado.', 'Saint Kitts'),
    fila_pais('África', 'Esuatini', '', 'Sin mar y sin isla.', ''),
    fila_pais('África', 'Mozambique', 'Bazaruto', 'Isla de dunas y agua clara; de mayo a octubre.', 'Bazaruto Island'),
]
# insertar antes de «Aún sin página»
corte = pai.find('<h3>Aún sin página en el Atlas</h3>')
assert corte > 0
# cerrar la tabla principal: el bloque nuevo va antes del cierre de esa tabla
cierre = pai.rfind('</tbody></table>', 0, corte)
assert cierre > 0
pai = pai[:cierre] + ''.join(nuevas) + pai[cierre:]
# ya no queda isla con puntaje y sin página
pai = pai[:pai.find('<h3>Aún sin página en el Atlas</h3>')]
S['paises'][2] = pai
pon('K-islas', K)

# montañas: solo la tabla por país y el texto de 136
M = lee('K-montanas')
mp = {s[0]: s for s in M['secs']}
t = mp['paises'][2].replace('Son los 136 destinos del Atlas.', 'Son los 152 destinos del Atlas.')
c = mp['criterio'][2].replace('Compiten los 136 destinos del Atlas.', 'Compiten los 152 destinos del Atlas.')
mp['criterio'][2] = c

def fila_m(reg, pais, trek, nota, q):
    mp_ = '–' if not q else f'<a href="{mapa(q)}" rel="noopener" target="_blank">Google Maps</a>'
    return f'<tr data-r="{reg}"><td>{e(pais)}</td><td data-l="Región">{reg}</td><td data-l="Mejor trek con camping">{e(trek) if trek else "–"}</td><td data-l="Puesto">–</td><td data-l="Nota">{e(nota)}</td><td data-l="Mapa">{mp_}</td></tr>'

mont = [
    fila_m('Asia', 'Hong Kong', "Dragon's Back", 'Caminata de día; no confirmé si se puede acampar.', "Dragon's Back Hong Kong"),
    fila_m('Asia', 'Macao', '', 'Cerros bajos; no hay trek con camping en la ficha.', ''),
    fila_m('Asia', 'Kazajistán', 'Lagos Kolsai', 'Lagos de montaña; pregunta si el camping está permitido.', 'Kolsai Lakes Kazakhstan'),
    fila_m('Asia', 'Kirguistán', 'Parque nacional Ala Archa', 'Valle de montaña cerca de Biskek; confirma el camping.', 'Ala Archa Kyrgyzstan'),
    fila_m('Asia', 'Tayikistán', 'Lagos Alauddin, montes Fann', 'Montaña alta; ve con operador y confirma el camping.', 'Alauddin Lakes Tajikistan'),
    fila_m('Asia', 'Azerbaiyán', 'Khinalug', 'Pueblo de montaña; no confirmé acampada.', 'Khinalug Azerbaijan'),
    fila_m('Europa', 'Andorra', 'Coma Pedrosa', 'Cima del país; confirma refugio o camping.', 'Coma Pedrosa Andorra'),
    fila_m('Europa', 'Moldavia', '', 'Sin montaña de trekking en la ficha.', ''),
    fila_m('Caribe', 'Islas Turcas y Caicos', '', 'Sin montaña; hay acantilados bajos en Mudjin Harbour.', ''),
    fila_m('Caribe', 'Islas Caimán', 'Mastic Trail', 'Sendero de día en Gran Caimán; no es trek con camping.', 'Mastic Trail Grand Cayman'),
    fila_m('Caribe', 'San Vicente y las Granadinas', 'La Soufrière', 'Volcán activo: revisa el aviso antes de subir. No confirmé acampada.', 'La Soufriere Saint Vincent'),
    fila_m('Caribe', 'San Cristóbal y Nieves', 'Monte Liamuiga', 'Subida al cráter; no confirmé acampada.', 'Mount Liamuiga Saint Kitts'),
    fila_m('Europa', 'Mónaco', '', 'Sin montaña de trekking.', ''),
    fila_m('Europa', 'San Marino', 'Monte Titano', 'Torres y senderos cortos; no es trek con camping.', 'Monte Titano San Marino'),
    fila_m('África', 'Esuatini', 'Reserva Malolotja', 'Senderos de montaña; confirma si hay camping.', 'Malolotja Nature Reserve'),
    fila_m('África', 'Mozambique', '', 'Sin trek con camping confirmado en la ficha. Gorongosa tiene caminatas con guía.', ''),
]
cierre = t.rfind('</tbody></table>')
assert cierre > 0
mp['paises'][2] = t[:cierre] + ''.join(mont) + t[cierre:]
pon('K-montanas', M)

# inglés de los textos nuevos
RP = lee('D-rankings-en')
ya = {a for a, _ in RP}
pares = [
    ['Islas Turcas y Caicos', 'Turks and Caicos Islands'],
    ['Grace Bay, Chalk Sound y cayos de agua clara. El precio es alto y hay que mirar el aviso de delito en Providenciales y Gran Turca.', 'Grace Bay, Chalk Sound and clear-water cays. Prices are high, and you should read the crime notice for Providenciales and Grand Turk.'],
    ['puntos (13 premios + 7 de notas)', 'points (13 awards + 7 from ratings)'],
    ['Termina la temporada de huracanes: revisa el pronóstico.', 'Hurricane season is ending: check the forecast.'],
    ['Diciembre a febrero: seco y con alisios. Buena época de playa.', 'December to February: dry, with trade winds. A good beach season.'],
    ['Marzo a mayo: el mar suele estar calmado.', 'March to May: the sea is usually calm.'],
    ['Junio a agosto: empieza la temporada de huracanes.', 'June to August: hurricane season begins.'],
    ['Compiten las islas de los 152 destinos del Atlas.', 'Islands from the Atlas’s 152 destinations compete.'],
    ['El 30-12-2026 entraron las Turcas y Caicos, con 20 puntos, porque ya tienen página. Isla Holbox salió del top 30 y conserva su ficha.', 'On 30-12-2026 Turks and Caicos came in, with 20 points, because they now have a page. Holbox left the top 30 and keeps its details.'],
    ['Veintiuna islas más, sin puesto. Las siete primeras estaban en el top 30 y conservan su ficha con presupuesto. Las otras catorce son recomendaciones del Atlas, sin puntaje.', 'Twenty-one more islands, with no position. The first seven used to be in the top 30 and keep their full details with a budget. The other fourteen are Atlas recommendations, with no score.'],
    ['Son los 152 destinos del Atlas.', 'These are the Atlas’s 152 destinations.'],
    ['Compiten los 152 destinos del Atlas.', 'The Atlas’s 152 destinations compete.'],
    ['De diciembre a abril; evita agosto a octubre por huracanes.', 'December to April; avoid August to October because of hurricanes.'],
    ['Esta isla también aparece en la página del país: Islas Turcas y Caicos.', 'This island also appears on the country page: Turks and Caicos Islands.'],
]
for a, b in pares:
    if a not in ya:
        RP.append([a, b]); ya.add(a)
pon('D-rankings-en', RP)
print('rankings al día')
