#!/usr/bin/env python3
"""Etapa 1 de la Fase 2: deja una sola versión de la visa en cada destino.

Manda data/G.json (la ficha «Visa y entrada»). Las otras partes que hablan de visa
(«Antes de viajar» por región, los requisitos de cada país y «Días permitidos») se ajustan a ella.
Cada cambio exige encontrar el texto antiguo una sola vez. Se aplica una vez, sobre 6fd4330.
"""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'sitio'
HOY = '2026-12-31'
lee = lambda n: json.loads((R / 'data' / n).read_text())
gra = lambda n, d: (R / 'data' / n).write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
def cam(s, a, b, donde):
    assert s.count(a) == 1, (donde, s.count(a), a)
    return s.replace(a, b)

# ---------- 1. Ficha de visa ----------
g = lee('G.json'); G = g['paises']
F = lambda n, u: {'n': n, 'u': u, 'd': HOY, 'c': True}
CA4 = 'Sin visa hasta <b>90 días</b>, que se cuentan en conjunto en Guatemala, El Salvador, Honduras y Nicaragua (convenio CA-4).'
T = {  # código: (texto nuevo, k, ok); None = igual que antes
 'BZ': ('Sin visa. Belice solo la exige para quedarse más de 90 días, pero la entrada puede darse por <b>30 días</b>, que se amplían en su oficina de migración. El contador de días usa 30, el plazo más corto.', None, None),
 'KE': ('Requiere <b>eTA</b>: US$32,50 (≈ CLP 33.000), hasta 90 días; solicítala al menos 3 días antes. Piden reserva de hotel. Desde el 5 de octubre de 2026 también es obligatorio el seguro de salud de Kenia, que se compra junto con la eTA: unos US$48 por adulto y US$25 por menor.', None, None),
 'KZ': ('Sin visa hasta <b>30 días</b>. Desde el 1 de julio de 2027 será obligatoria la QazETA, una autorización en línea gratuita.', None, None),
 'LA': ('<b>eVisa o visa a la llegada</b>, 30 días. La eVisa solo sirve en ciertos aeropuertos y pasos; en la mayoría de los cruces terrestres piden visa normal. A la llegada cuesta unos US$35 en efectivo (EntryBrief, sin confirmar en el sitio oficial).', None, None),
 'LC': ('Sin visa. Los días los fija migración al entrar: Wikipedia y EntryBrief hablan de hasta <b>6 semanas</b>, pero no hay una fuente oficial que nombre a Chile. Confirma el plazo antes de viajar.', None, None),
 'DM': ('Sin visa hasta <b>21 días</b> según Wikipedia y Passport Index. La página oficial de Dominica no nombra a Chile en sus listas: confírmalo antes de comprar.', None, False),
 'AM': ('<b>eVisa o visa a la llegada</b>, de 21 o 120 días según la que elijas. Costo sin confirmar.', None, None),
 'GT': (CA4, None, None), 'HN': (CA4, None, None),
 'NI': (CA4 + ' Compras la tarjeta de turista al llegar.', None, None),
 'AE': ('Sin visa hasta <b>90 días dentro de 180</b>.', None, None),
 'BO': ('Sin visa hasta <b>90 días al año</b>; basta tu cédula de identidad. Al entrar pueden darte un plazo menor, que se amplía en Migración.', None, None),
 'TR': ('Sin visa hasta <b>90 días dentro de 180</b>. El pasaporte debe durar 60 días más que tu estadía permitida: 150 días desde la entrada si vas por 90.', None, None),
 'AL': ('Sin visa hasta <b>90 días dentro de 180</b>. Albania no es parte del espacio Schengen: sus días se cuentan aparte.', None, None),
 'BA': ('Sin visa hasta <b>90 días dentro de 180</b>. Debes registrarte en la policía local dentro de 24 horas.', None, None),
 'AZ': (None, 2, None), 'MZ': (None, 2, None), 'KN': (None, 1, None), 'SZ': (None, 0, False),
 'NC': ('Sin visa hasta <b>90 días dentro de 180</b>, según Wikipedia y Passport Index. Es territorio francés fuera del espacio Schengen. No encontré una fuente oficial que nombre a Chile: confírmalo en France-Visas antes de comprar.', 0, False),
 'RW': ('<b>eVisa o visa a la llegada</b>, 30 días; toman huellas. Cuesta unos US$50 (EntryBrief, sin confirmar en el sitio oficial).', None, None),
 'UG': ('<b>eVisa</b>: solicítala al menos 2 días hábiles antes (3 meses). Las aerolíneas pueden negar el embarque sin comprobante y migración puede pedir pasaje de salida. Cuesta US$50 por una entrada (EntryBrief, sin confirmar en el sitio oficial).', None, None),
 'ZM': ('<b>eVisa o visa a la llegada</b>, hasta 90 días. Hay visa conjunta con Zimbabue. Cuesta unos US$50 por 30 días y una entrada, o US$80 por 90 días (EntryBrief, sin confirmar en el sitio oficial).', None, None),
 'MG': ('<b>eVisa o visa a la llegada</b>, hasta 90 días. Por 30 días cuesta unos US$37 (EntryBrief) y por 61 a 90 días, US$59 (≈ CLP 59.800).', None, None),
 'JO': ('<b>eVisa o visa a la llegada</b>, 30 días; no disponible en el puente King Hussein/Allenby. Cuesta 40 JOD (unos US$56), y el Jordan Pass la incluye si te quedas 3 noches o más: confírmalo en jordanpass.jo.', None, None),
 'KH': ('<b>eVisa o visa a la llegada</b>, 30 días. Toman huellas al entrar y salir. La eVisa cuesta US$30 (airtraveler.club, sin confirmar en el sitio oficial).', None, None),
 'NA': ('<b>eVisa o visa a la llegada</b>, hasta 90 días. Costo: N$1.600 (≈ US$88) para no africanos (Wikiwand). No pude confirmar si Chile califica para la visa a la llegada: lo más seguro es pedir la eVisa antes.', None, None),
 'NZ': ('<b>NZeTA</b> en línea antes de viajar, para menos de 3 meses: NZD 17 en la app o NZD 23 en la web, más NZD 100 de tasa de visitante. Vale 2 años.', None, None),
 'XT': ('Es Australia: visa obligatoria (visitante, subclase 600), porque los pasaportes chilenos no pueden pedir la ETA. Costo: revisa la tarifa vigente en el sitio oficial.', None, None),
 'CY': ('Sin visa hasta <b>90 días dentro de 180</b>. Chipre aún no es Schengen, así que su conteo es aparte. Apunta a entrar el 1 de julio de 2027; falta la aprobación del Consejo de la Unión Europea.', None, None),
}
for c, (t, k, ok) in T.items():
    v = G[c]['visa']
    if t: v['t'] = t
    if k is not None: v['k'] = k
    if ok is not None: v['ok'] = ok
v = G['IN']['visa']
v['t'] = cam(v['t'], ' Costo: <b>sin confirmar</b> (tarifa por país + 3% bancario).', '', 'IN')
v = G['ID']['visa']
v['t'] = cam(v['t'], ' Costo: <b>sin confirmar</b> (Indonesia ha anunciado alzas).', '', 'ID')
v = G['TV']['visa']; assert '30 días' in v['t']
EB = lambda c: F('EntryBrief: entrada con pasaporte chileno (2026)', f'https://entrybrief.com/cl-passport/{c.lower()}/')
G['KE']['visa']['f'].insert(0, F('Visas News: seguro obligatorio de Kenia', 'https://visasnews.com/en/kenyas-mandatory-travel-insurance-what-visitors-need-to-know/'))
G['BZ']['visa']['f'].insert(0, F('Inmigración de Belice: quién necesita visa', 'https://immigration.gov.bz/visa/visa-who-qualify/'))
G['CY']['visa']['f'].insert(0, F('Cyprus Mail: Chipre y Schengen (9-12-2026)', 'https://cyprus-mail.com/2026/12/09/cyprus-targets-july-2027-for-full-schengen-membership'))
G['KR']['visa']['f'].insert(3, F('Legit: los 22 países exentos de K-ETA hasta 2027', 'https://www.legit.ng/world/1743043-south-korea-extends-k-eta-exemption-2027-22-countries/'))
# costos que ya estaban en el Atlas, con la fecha en que se leyeron
G['NZ']['visa']['f'].append({'n': 'Costo de la NZeTA y la tasa de visitante', 'u': 'https://www.airtraveler.club/intel/new-zealand-ivl-fee-2026-nzd-100-non-refundable-and-who-exempt/', 'd': '2026-12-23', 'c': True})
G['XT']['visa']['f'].insert(0, {'n': 'Embajada de Australia en Chile: preguntas frecuentes', 'u': 'https://chile.embassy.gov.au/sclecastellano/preguntas.html', 'd': '2026-12-26', 'c': True})

# segunda fuente en castellano para las fichas que solo tenían Wikipedia y Passport Index
SLUG = dict(x.split(':') for x in '''MA:marruecos KE:kenia ZA:sudafrica BW:botsuana RW:ruanda UG:uganda ZM:zambia TN:tunez SY:seychelles MG:madagascar CV:cabo-verde MU:mauricio
US:estados-unidos PR:puerto-rico CA:canada MX:mexico GT:guatemala BZ:belice HN:honduras NI:nicaragua PA:panama LC:santa-lucia CU:cuba BS:bahamas AR:argentina BO:bolivia CO:colombia BR:brasil UY:uruguay PY:paraguay
UZ:uzbekistan LA:laos TW:taiwan IN:india BT:butan LK:sri-lanka MV:maldivas MY:malasia KH:camboya JP:japon CN:china VN:vietnam TH:tailandia PH:filipinas ID:indonesia SG:singapur JO:jordania AE:emiratos-arabes-unidos
CZ:chequia SK:eslovaquia AM:armenia RO:rumania RU:rusia HU:hungria PL:polonia BG:bulgaria GE:georgia BA:bosnia-y-herzegovina MK:macedonia-del-norte RS:serbia CY:chipre ES:espana IT:italia PT:portugal GR:grecia TR:turquia HR:croacia AL:albania ME:montenegro SI:eslovenia MT:malta LU:luxemburgo DE:alemania FR:francia BE:belgica AT:austria CH:suiza LI:liechtenstein NL:paises-bajos NO:noruega FI:finlandia DK:dinamarca SE:suecia IS:islandia LV:letonia LT:lituania EE:estonia GB:reino-unido SC:reino-unido WA:reino-unido IE:irlanda NZ:nueva-zelanda FJ:fiyi FM:micronesia PW:palaos PG:papua-nueva-guinea'''.split())
n = 0
for c, s in SLUG.items():
    f = G[c]['visa']['f']; u = f'https://pasaporte.cl/requisitos/{s}/'
    if any('pasaporte.cl/requisitos' in x['u'] for x in f): continue
    i = next((i for i, x in enumerate(f) if 'ikipedia' in x['n']), len(f))
    f.insert(i, F('pasaporte.cl: ficha con fuente oficial, revisada en diciembre de 2026', u)); n += 1
for c in ('LA', 'RW', 'UG', 'ZM', 'LC', 'MG'): G[c]['visa']['f'].append({'n': 'EntryBrief: entrada con pasaporte chileno (2026)', 'u': f'https://entrybrief.com/cl-passport/{c.lower()}/', 'd': '2026-12-24', 'c': True})
gra('G.json', g); print('fichas con segunda fuente:', n)

# ---------- 2. Requisitos de cada país ----------
def req(c, i, a, b):
    d = lee(c + '.json'); L = d['req']['l']; L[i] = cam(L[i], a, b, c) if a else b; gra(c + '.json', d)
req('OM', 0, 'Sin visa hasta 30 días como turista.', 'Sin visa hasta 14 días, sin prórroga. Para más días se pide una eVisa.')
req('OM', 3, 'Fuente: entrybrief.com, revisada el 29 de noviembre de 2026.', 'Fuente: Ministerio de Relaciones Exteriores de Omán y Policía Real de Omán, revisadas el 26 de diciembre de 2026.')
req('TV', 0, 'Visa a la llegada, hasta 90 días.', 'Permiso a la llegada, hasta 30 días. Puede tener un costo: las fuentes no coinciden en cuánto.')
req('TV', 3, 'Fuente: Wikipedia (Visa requirements for Chilean citizens), consultada el 24-12-2026.', 'Fuentes: Misión de Tuvalu ante la ONU, consultada el 26-12-2026, y Wikipedia, que habla de 90 días.')
req('SB', 0, None, 'Por confirmar: Wikipedia y EntryBrief hablan de un permiso a la llegada (de 30 días a 3 meses), y otras fuentes de 2026 dicen que los chilenos necesitan visa antes de viajar. Escribe a inmigración antes de comprar pasajes.')
req('SB', 2, 'Fuente: Wikipedia (Visa requirements for Chilean citizens), consultada el 24-12-2026.', 'Fuentes: Inmigración de Islas Salomón (no publica la lista de países), Wikipedia y EntryBrief, consultadas en diciembre de 2026.')
req('LA', 0, 'no hay e-visa para chilenos según la fuente.', 'también puedes pedir la eVisa antes en laoevisa.gov.la.')
req('GL', 0, 'La lista de visas consultada indica que los chilenos entran sin visa; no pudo confirmar los días permitidos.', 'Entras sin visa hasta 90 días dentro de 180, igual que en Dinamarca, según la inmigración danesa.')
FRA = 'hasta 90 días dentro de 180, según el decreto francés para sus departamentos de ultramar.'
req('GP', 0, 'La lista de visas consultada indica sin visa hasta 3 meses para chilenos.', 'Entras sin visa ' + FRA)
req('GP', 3, 'Sin confirmar: reglas exactas de ingreso y de ETIAS.', 'Sin confirmar: reglas de ETIAS.')
req('MQ', 0, 'La lista consultada indica sin visa hasta 3 meses para chilenos.', 'Entras sin visa ' + FRA)
req('MQ', 3, 'Sin confirmar: reglas exactas de ingreso, que pueden cambiar; revisa', 'Las reglas pueden cambiar; revisa')
req('MY', 0, 'para estadías turísticas cortas', 'para estadías turísticas de hasta 30 días')
req('XT', 1, None, 'Los pasaportes chilenos no pueden pedir la ETA (601), según la Embajada de Australia en Chile.')
req('KZ', 0, 'hasta 30 días.', 'hasta 30 días. Desde el 1-7-2027 será obligatoria la QazETA, una autorización en línea gratuita.')
req('AE', 0, 'Sin visa hasta 90 días como turista.', 'Sin visa hasta 90 días dentro de 180 como turista.')
req('NC', 0, 'Sin visa: hasta 90 días dentro de un período de 180 días.', 'Sin visa: hasta 90 días dentro de un período de 180 días. Por confirmar en una fuente oficial.')

# ---------- 3. «Antes de viajar» por región ----------
def reg(r, i, *P):
    d = lee(f'R-{r}.json')
    for a, b in P: d['antes'][i][1] = cam(d['antes'][i][1], a, b, r)
    gra(f'R-{r}.json', d)
TABLA = 'vienen de una tabla de Wikipedia leída en diciembre de 2026.'
PAS = '<a href="https://pasaporte.cl/requisitos/" target="_blank" rel="noopener">pasaporte.cl (con fuentes oficiales)</a>'
LNK = '<div class="links">'
reg('africa', 1,
 ('visa electrónica o al llegar, hasta 90 días. No confirmé el precio para chilenos: míralo en el portal oficial.', 'visa electrónica antes de viajar, hasta 90 días. Incluye Zanzíbar. Confirma el precio en el portal oficial.'),
 ('unos US$32,50, al menos 3 días antes.', 'unos US$32,50, al menos 3 días antes. Desde el 5-10-2026 se suma el seguro de salud obligatorio de Kenia, unos US$48 por adulto.'),
 (LNK, LNK + '<a href="https://visasnews.com/en/kenyas-mandatory-travel-insurance-what-visitors-need-to-know/" target="_blank" rel="noopener">Seguro de Kenia</a>'))
reg('asia', 0,
 ('exento de K-ETA hasta el 31-12-2027; hay que llenar la e-Arrival Card. Desde 2028, revisar de nuevo.', 'sin visa hasta 90 días, pero con K-ETA pedida en línea antes de volar (KRW 10.000). La exención que Corea alargó hasta el 31-12-2027 es para 22 países y Chile no está entre ellos.'),
 ('>Fuente K-ETA</a>', '>Fuente K-ETA</a><a href="https://www.legit.ng/world/1743043-south-korea-extends-k-eta-exemption-2027-22-countries/" target="_blank" rel="noopener">Los 22 países exentos</a>'))
reg('asia', 5, (' No pude confirmar cuántos días de estadía se permiten: confírmalo en la ICA o en la embajada antes de comprar pasajes.', ' El plazo es de hasta 30 días; el oficial decide cuántos te da al entrar.'),
 (LNK, LNK + '<a href="https://pasaporte.cl/requisitos/singapur/" target="_blank" rel="noopener">Plazo de estadía</a>'))
reg('asia', 6,
 ('desde el 15-9-2026 la exención de 30 días aplica a 60 países; Chile no aparece en esa lista de 60, y otra fuente indica 90 días. Confírmalo en la embajada.', 'sin visa hasta 90 días, por un acuerdo entre Chile y Tailandia que no cambia con las reglas nuevas de 2026.'),
 (LNK, LNK + '<a href="https://pasaporte.cl/requisitos/tailandia/" target="_blank" rel="noopener">Acuerdo con Tailandia</a>'))
reg('caribe', 2,
 ('República Dominicana 90 días, Barbados 6 meses, Bahamas 3 meses y Jamaica 30 días.', 'República Dominicana 30 días (con prórroga pagada hasta 120), Bahamas 3 meses y Jamaica 90 días. En Barbados los días los fija migración al entrar.'),
 ('sin visa; su sitio oficial dice hasta 90 días.', 'sin visa, 30 días seguidos y 90 al año.'),
 ('US$40, pasaporte', 'US$40,62, pasaporte'),
 ('desde el 1-1-2027 el registro se hace en trip.aw y reemplaza la tarjeta ED.', 'desde el 15-12-2026 el registro se hace en trip.aw y reemplaza la tarjeta ED.'),
 ('Los días sin visa ' + TABLA, 'Revisado el 31-12-2026.'),
 (LNK, LNK + PAS))
reg('centroamerica', 1,
 ('Hasta 90 días en Guatemala, Belice, Nicaragua y Panamá, y 3 meses en Honduras y El Salvador.', 'Hasta 90 días en Panamá y 90 días en conjunto en Guatemala, El Salvador, Honduras y Nicaragua. En Belice la entrada puede darse por 30 días, que se amplían allá.'),
 ('una fuente dice 90 días y otra 180.', 'hasta 180 días; el oficial los fija al entrar.'),
 ('pueden contar como una sola estadía de 90 días.', 'cuentan como una sola estadía de 90 días.'),
 ('Los días sin visa ' + TABLA, 'Revisado el 31-12-2026.'),
 (LNK, LNK + PAS))
reg('oceania', 0,
 ('permiso de 90 días al llegar', 'permiso de hasta 60 días al llegar'),
 ('sin visa hasta 120 días.', 'permiso de hasta 30 días al llegar, sin visa previa. La visa de turista permite hasta 120.'),
 ('los requisitos de las islas vienen de una tabla de Wikipedia leída en diciembre de 2026.', 'los requisitos pueden cambiar. Revisado el 31-12-2026.'),
 (LNK, LNK + PAS))
reg('sudamerica', 1,
 ('180 días en Ecuador y hasta 183 en Perú.', '180 días al año en Ecuador y 90 en Perú, prorrogables por otros 90.'),
 ('Los días ' + TABLA, 'Revisado el 31-12-2026.'),
 (LNK, LNK + PAS))
reg('europa', 0,
 ('todos los destinos de esta página, menos Reino Unido (con Escocia y Gales), Irlanda, Turquía y Rusia. Sin visa', 'la mayoría de los destinos de Europa. No son parte: Reino Unido (con Escocia y Gales), Irlanda, Chipre, Albania, Bosnia y Herzegovina, Macedonia del Norte, Montenegro, Serbia, Moldavia, Georgia, Armenia, Azerbaiyán, Turquía, Rusia, Andorra, Islas Feroe y Groenlandia. En Mónaco y San Marino los días cuentan como Schengen. Sin visa'),
 ('<b>Irlanda y Turquía:</b> sin visa hasta 90 días. Cada una cuenta aparte de Schengen.</li>', '<b>Irlanda y Turquía:</b> sin visa hasta 90 días. Cada una cuenta aparte de Schengen.</li> <li><b>Chipre, Albania, Bosnia y Herzegovina, Macedonia del Norte, Montenegro, Serbia, Moldavia y Georgia:</b> sin visa hasta 90 días. Cada país cuenta aparte.</li> <li><b>Armenia:</b> visa electrónica o a la llegada. <b>Azerbaiyán:</b> visa electrónica antes de viajar.</li>'),
 ('ya funciona desde octubre de 2025: en la primera', 'está completo desde el 10-4-2026: en la primera'),
 ('Una fuente de diciembre de 2026 dice que casi seguro empezará en 2027; la fecha se anunciará con meses de anticipación.', 'La Comisión Europea apunta a abril–junio de 2027, sin fecha exacta.'),
 (LNK, LNK + PAS))

# ---------- 4. index.html ----------
p = R / 'index.html'; s = p.read_text()
s = cam(s, "LV MT NL NO PL PT RO SE SI SK XI'.split(' ')", "LV MT NL NO PL PT RO SE SI SK XI MC SM'.split(' ')", 'DIP.S')
s = cam(s, "30:'VC EG RW", "30:'BZ SZ VC EG RW", 'DIP 30')
s = cam(s, ' SV NI BZ PA GD', ' SV NI PA GD', 'DIP 90')
s = cam(s, " HK AD MD TC KN MC SM MZ'", " HK AD MD TC KN MZ NC'", 'DIP 90b')
s = cam(s, 'Cuesta 10.000 wones. Hay una exención temporal hasta el 31 de diciembre de 2027, pero las fuentes no coinciden en si incluye a Chile: compruébalo en el portal oficial antes de pagar o volar.', 'Cuesta 10.000 wones y vale 3 años. La exención temporal hasta el 31 de diciembre de 2027 es para 22 países y Chile no está entre ellos: pídela antes de volar.', 'PRM')
p.write_text(s)
l = lee('L-en.json')
def busca(o):
    if isinstance(o, list):
        for x in o:
            if isinstance(x, list) and len(x) == 2 and isinstance(x[0], str) and x[0].startswith('Cuesta 10.000 wones. Hay una exención'): return x
            r = busca(x) if isinstance(x, (list, dict)) else None
            if r: return r
    if isinstance(o, dict):
        for v in o.values():
            r = busca(v) if isinstance(v, (list, dict)) else None
            if r: return r
x = busca(l); assert x
x[0] = 'Cuesta 10.000 wones y vale 3 años. La exención temporal hasta el 31 de diciembre de 2027 es para 22 países y Chile no está entre ellos: pídela antes de volar.'
x[1] = 'It costs 10,000 won and is valid for 3 years. The temporary exemption until 31 December 2027 covers 22 countries, and Chile is not one of them: apply before you fly.'
gra('L-en.json', l)
