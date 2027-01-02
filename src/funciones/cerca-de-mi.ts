import { kmd } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { CER } from '../viaje/cerca';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';
import { VOL } from '../viaje/volver-aqui';

/* --- cerca de mí: baños, farmacias, carga, cajeros y agua, de OpenStreetMap --- */
export const CMI: any = {
  U: 'https://overpass-api.de/api/interpreter',
  R: 1200,
  K: {
    bano: ['🚻', 'Baños públicos', '[amenity=toilets]', 'baños públicos'],
    farmacia: ['💊', 'Farmacias', '[amenity=pharmacy]', 'farmacia'],
    carga: ['🔌', 'Dónde cargar', '[amenity=device_charging_station]', 'cafe'],
    cajero: ['🏧', 'Cajeros', '[amenity=atm]', 'cajero automático'],
    agua: ['💧', 'Agua gratis', '[amenity=drinking_water]', 'fuente de agua potable'],
  },
  k: 'bano',
  p: null,
  async pide(k, p) {
    const a = [p[0].toFixed(3), p[1].toFixed(3)],
      q = `[out:json][timeout:20];nwr(around:${CMI.R},${a})${CMI.K[k][2]};out center tags 120;`,
      r = await fetch(CMI.U, {
        method: 'POST',
        body: 'data=' + encodeURIComponent(q),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(25e3),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
    if (!r.ok) throw 0;
    const j = await r.json();
    if (!Array.isArray(j.elements) || (j.remark && !j.elements.length)) throw 0;
    return j.elements
      .map((e) => {
        const c = e.center || e,
          t = e.tags || {};
        return { la: +c.lat, lo: +c.lon, t };
      })
      .filter((e) => isFinite(e.la) && isFinite(e.lo) && !/^(private|no)$/.test(e.t.access || ''))
      .map((e) => ({ ...e, km: kmd(p, [e.la, e.lo]), g: CER.rumbo(p, [e.la, e.lo]) }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 12);
  },
  det(k, t) {
    const o = [],
      s = (x) => String(x).slice(0, 80);
    if (k === 'bano') {
      o.push(
        t.fee === 'yes'
          ? h('span', null, 'Se paga')
          : t.fee === 'no'
            ? h('span', null, 'Gratis')
            : h('span', null, 'No se sabe si se paga'),
      );
      if (t.charge) o.push(HER.nt('span', s(t.charge)));
      if (t.access === 'customers') o.push(h('span', null, 'Solo clientes'));
      if (t.wheelchair === 'yes') o.push(h('span', null, 'Accesible en silla de ruedas'));
    }
    if (t.opening_hours)
      o.push(
        t.opening_hours === '24/7'
          ? h('span', null, 'Abierto las 24 horas')
          : HER.nt('span', '🕘 ' + s(t.opening_hours)),
      );
    else if (k === 'farmacia') o.push(h('span', null, 'Horario sin confirmar'));
    return o.flatMap((x, i) => (i ? [HER.nt('span', ' · '), x] : [x]));
  },
  gm(k) {
    const q = IDM.t(CMI.K[k][3]),
      p = CMI.p;
    return p
      ? 'https://www.google.com/maps/search/' +
          encodeURIComponent(q) +
          '/@' +
          p[0].toFixed(3) +
          ',' +
          p[1].toFixed(3) +
          ',16z'
      : maps(q);
  },
  abre(k0?) {
    let k = CMI.K[k0] ? k0 : CMI.k,
      T = 0;
    const out = h('div', { role: 'status' }),
      gm = h('a', { class: 'btn ghost', target: '_blank', rel: 'noopener' }, 'Buscar en Google Maps'),
      li = (L) =>
        L.length
          ? h(
              'ul',
              { class: 'cml' },
              ...L.map((e) =>
                h(
                  'li',
                  null,
                  HER.nt('i', CMI.K[k][0]),
                  h(
                    'div',
                    null,
                    e.t.name ? HER.nt('b', String(e.t.name).slice(0, 90)) : h('b', null, CMI.K[k][1]),
                    h('small', null, ...CMI.det(k, e.t)),
                  ),
                  h(
                    'span',
                    { class: 'cek' },
                    h('i', { 'aria-hidden': 'true', style: 'rotate:' + Math.round(e.g) + 'deg' }, '↑'),
                    HER.nt('b', VOL.km(e.km)),
                  ),
                  h(
                    'a',
                    {
                      class: 'btn sm ghost',
                      href:
                        'https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=' + e.la + ',' + e.lo,
                      target: '_blank',
                      rel: 'noopener',
                    },
                    'Abrir ruta',
                  ),
                ),
              ),
            )
          : h(
              'p',
              { class: 'm' },
              k === 'carga'
                ? 'No hay puntos de carga anotados cerca. Prueba en cafés, estaciones o bibliotecas.'
                : 'No hay ninguno anotado a menos de 1,2 km. Prueba en Google Maps.',
            ),
      va = async () => {
        const n = ++T;
        out.replaceChildren(h('p', { class: 'm' }, 'Buscando cerca de ti…'));
        try {
          if (!CMI.p || Date.now() - CMI.t > 12e4) {
            const g: any = await VOL.donde();
            CMI.p = [g.latitude, g.longitude];
            CMI.t = Date.now();
          }
          gm.href = CMI.gm(k);
          const L = await CMI.pide(k, CMI.p);
          if (n !== T) return;
          out.replaceChildren(li(L));
          CMI.si = 1;
        } catch (e) {
          if (n === T)
            out.replaceChildren(
              h(
                'p',
                { class: 'm' },
                e && typeof e.t === 'string'
                  ? e.t
                  : 'El mapa abierto no respondió. Inténtalo de nuevo o busca en Google Maps.',
              ),
            );
        }
      },
      pin = () => {
        CMI.k = k;
        gm.href = CMI.gm(k);
        [...ch.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === k));
        fa.hidden = k !== 'farmacia';
        if (CMI.si) va();
        else out.replaceChildren();
      },
      ch = h(
        'div',
        { class: 'chips', role: 'group', 'aria-label': 'Qué buscas' },
        ...Object.entries<any>(CMI.K).map(([c, [i, t]]) =>
          h(
            'button',
            {
              class: 'chip',
              type: 'button',
              'data-c': c,
              on: {
                click: () => {
                  k = c;
                  pin();
                },
              },
            },
            HER.nt('span', i + ' '),
            h('span', null, t),
          ),
        ),
      ),
      fa = h(
        'p',
        { class: 'avi1' },
        'Para saber cuál está de turno hoy, mira «Abierto ahora» en Google Maps o pregunta en tu hotel.',
      );
    DZ.dia(
      'Cerca de mí',
      h('p', { class: 'm' }, 'Lo que necesitas a pie, con la distancia y si se paga.'),
      ch,
      fa,
      h('div', { class: 'links' }, HER.btn('Buscar cerca de mí', va), gm),
      out,
      FZ.nota(
        'Al buscar, se envía tu ubicación aproximada (unos 100 metros) al servicio Overpass de OpenStreetMap. El Atlas no la guarda.',
      ),
      h(
        'p',
        { class: 'nota2' },
        '© ',
        h(
          'a',
          { class: 'lnk', href: 'https://www.openstreetmap.org/copyright', target: '_blank', rel: 'noopener' },
          'colaboradores de OpenStreetMap',
        ),
        '. ',
        h('span', null, 'Lo anotan voluntarios: puede faltar o haber cambiado.'),
      ),
    );
    pin();
  },
};
