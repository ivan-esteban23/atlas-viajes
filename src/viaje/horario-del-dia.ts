import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { kmd } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from './a-mano';
import { AGE } from './agenda';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { RSV } from './reservas';
import { VIS } from './vistas';

/* --- horario del día: pone las horas de los lugares según cuánto toma cada uno y la distancia entre ellos --- */
export const HRR = {
  o: { ini: '09:00', r: 1, com: 1, re: 0 },
  du: {},
  /* minutos de visita habituales por tipo de lugar */
  T: [
    [/safari|parque nacional/i, 240],
    [/isla|montaña|playa|esqu/i, 180],
    [/aventura|ciudad|desierto|parque marino/i, 180],
    [/naturaleza|bosque|pueblo|termas|onsen|museo|experiencia/i, 120],
    [/mercado|mirador|tienda|monumento|gastronom/i, 60],
  ],
  dura(c, p) {
    const k = HRR.du[c + '|' + p.id];
    if (k) return k;
    const t = HRR.T.find((x) => (x[0] as any).test(p.cat || ''));
    return Math.max(30, Math.round((((t ? t[1] : 90) as any) * HRR.o.r) / 15) * 15);
  },
  /* traslado estimado: a pie si es cerca; si no, por calle o carretera, con margen */
  via(a, b) {
    if (!a || !b || a.lat == null || b.lat == null) return 30;
    const k = kmd([a.lat, a.lng], [b.lat, b.lng]) * 1.3;
    return Math.max(
      5,
      Math.round((k < 1.6 ? (k / 4.5) * 60 : k < 25 ? 12 + (k / 22) * 60 : 20 + (k / 65) * 60) / 5) * 5,
    );
  },
  min: (s) => +s.slice(0, 2) * 60 + +s.slice(3),
  /* recorre la lista en orden y salta lo que ya tiene hora: actividades, reservas y lugares fijos */
  arma(c, d, j, f) {
    const L = AGE.lista(c, d, j),
      fijo = (x) => x.h && (x.a || !HRR.o.re),
      B = L.filter(fijo).map((x) => {
        const s = HRR.min(x.h);
        return { s, e: s + (x.p ? HRR.dura(c, x.p) : 60), p: x.p, x };
      });
    if (f)
      RSV.dia(f)
        .filter((r) => r.f === f && r.h && r.k !== 'hotel')
        .forEach((r) => {
          const s = HRR.min(r.h);
          B.push({
            s: Math.max(0, s - (r.k === 'vuelo' ? 180 : r.k === 'tren' ? 30 : 0)),
            e: s + (r.k === 'vuelo' ? 120 : 90),
            r,
          });
        });
    B.sort((a, b) => a.s - b.s);
    let t = HRR.min(HRR.o.ini),
      ya = !HRR.o.com || t >= 840,
      po = null;
    const o = [],
      no = [],
      c5 = (x) => Math.ceil(x / 15) * 15;
    const come = () => {
      for (let b; (b = B.find((b) => t < b.e && t + 60 > b.s));) t = b.e;
      o.push({ s: t, e: t + 60, com: 1 });
      t += 60;
      ya = true;
    };
    for (const x of L.filter((x) => x.p && !fijo(x))) {
      const D_ = HRR.dura(c, x.p);
      let s = 0,
        vi = 0;
      for (let i = 0; i < 60; i++) {
        B.forEach((b) => {
          if (b.e <= t && b.p && b.e > (po ? po.e : 0)) po = { ...b.p, e: b.e };
        });
        s = c5(t + (po ? HRR.via(po, x.p) : 0));
        if (s + D_ > 1320) break;
        /* si la mañana se va en el traslado, se come al llegar */ if (
          !ya &&
          (s >= 720 || (s >= 690 && s + D_ > 840))
        ) {
          if (t < 690 && po) {
            if (s > 960) {
              ya = true;
              continue;
            }
            vi = HRR.via(po, x.p);
            t = s;
            po = { ...x.p, e: s };
          }
          come();
          continue;
        }
        const b = B.find((b) => s < b.e && s + D_ + (b.p ? HRR.via(x.p, b.p) : 0) > b.s);
        if (!b) break;
        t = b.e;
      }
      if (s + D_ > 1320) {
        no.push(x.p);
        continue;
      }
      o.push({ s, e: s + D_, p: x.p, v: vi || (po ? HRR.via(po, x.p) : 0) });
      t = s + D_;
      po = { ...x.p, e: t };
    }
    if (!ya && t >= 720 && t <= 900 && o.length) come();
    return {
      o: [...o, ...B.map((b) => ({ ...b, fi: 1 }))].sort((a, b) => a.s - b.s),
      no,
      n: o.filter((x) => x.p).length,
    };
  },
  abre(c, d, j, f) {
    if (!IT.dias(c, d)[j].length) {
      toast('Primero pon lugares en ese día');
      return;
    }
    const out = h('div', { 'aria-live': 'polite' }),
      hm = MNO.hm,
      hay = AGE.lista(c, d, j).some((x) => x.p && x.h),
      pin = () => {
        const R = HRR.arma(c, d, j, f),
          X = [30, 45, 60, 90, 120, 150, 180, 240, 300, 360, 480];
        out.replaceChildren(
          h(
            'ol',
            { class: 'hrl' },
            ...R.o.map((x) => {
              const k = x.p ? HRR.dura(c, x.p) : 0,
                s =
                  x.p && !x.fi
                    ? h(
                        'select',
                        {
                          'aria-label': 'Cuánto tiempo',
                          on: {
                            change: (e) => {
                              HRR.du[c + '|' + x.p.id] = +e.target.value;
                              pin();
                            },
                          },
                        },
                        ...[...new Set([...X, k])]
                          .sort((a, b) => a - b)
                          .map((m) =>
                            h(
                              'option',
                              { value: m, 'data-nt': true },
                              (m >= 60 ? Math.floor(m / 60) + ' h' : '') +
                                (m % 60 ? (m >= 60 ? ' ' : '') + (m % 60) + ' min' : ''),
                            ),
                          ),
                      )
                    : null;
              if (s) s.value = k;
              return h(
                'li',
                { class: x.fi ? 'fi' : x.com ? 'co' : '' },
                HER.nt('b', hm(x.s)),
                h(
                  'div',
                  null,
                  x.com
                    ? h('span', null, 'Pausa para comer')
                    : x.p
                      ? h('strong', null, x.p.n)
                      : HER.nt('strong', x.r ? x.r.t : x.x.a.t),
                  x.fi
                    ? h('small', null, x.r ? 'Reserva' : 'Ya tenía hora')
                    : x.v
                      ? h('small', null, h('span', null, 'Traslado estimado:'), HER.nt('span', ' ' + x.v + ' min'))
                      : null,
                ),
                s || HER.nt('span', hm(x.e)),
              );
            }),
          ),
          R.no.length
            ? h(
                'p',
                { class: 'avi1 mal' },
                h('span', null, 'No caben en el día:'),
                ' ',
                ...R.no.flatMap((p, i) => [i ? ', ' : null, h('span', null, p.n)]),
              )
            : '',
          h(
            'div',
            { class: 'links' },
            R.n
              ? HER.btn('Usar este horario', () => {
                  const V = AGE.lee(),
                    A = JSON.stringify(V),
                    D0 = JSON.stringify(IT.dias(c, d)),
                    H = (V.hr[c] = V.hr[c] || {}),
                    ve = () => {
                      if (VIS.v === 'plan') IT.pinta();
                      else VIS.pinta();
                    };
                  if (HRR.o.re) R.no.forEach((p) => delete H[p.id]);
                  R.o.forEach((x) => {
                    if (x.p && !x.fi) H[x.p.id] = hm(x.s);
                  });
                  if (!AGE.graba(V)) return;
                  AGE.ordena(c, d, j);
                  dl.close();
                  ve();
                  HER.deshacer('Horario puesto', () => {
                    AGE.graba(JSON.parse(A));
                    IT.guarda(c, JSON.parse(D0));
                    ve();
                  });
                })
              : h('p', { class: 'm' }, 'Todos los lugares de este día ya tienen hora.'),
          ),
          h(
            'p',
            { class: 'nota2' },
            'Las duraciones y los traslados son aproximados. Revisa los horarios de apertura antes de ir.',
          ),
        );
      },
      seg = h(
        'div',
        { class: 'gseg', role: 'group', 'aria-label': 'Ritmo' },
        ...[
          [1.35, 'Con calma'],
          [1, 'Normal'],
          [0.75, 'Rápido'],
        ].map(([v, t]) =>
          h(
            'button',
            {
              type: 'button',
              'aria-pressed': HRR.o.r === v,
              on: {
                click: (e) => {
                  HRR.o.r = v as any;
                  [...seg.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
                  pin();
                },
              },
            },
            t,
          ),
        ),
      ),
      ch = (k, t) =>
        h(
          'label',
          { class: 'trc' },
          h('input', {
            type: 'checkbox',
            checked: HRR.o[k] ? '' : null,
            on: {
              change: (e) => {
                HRR.o[k] = e.target.checked ? 1 : 0;
                pin();
              },
            },
          }),
          h('span', null, t),
        );
    HRR.o.re = 0;
    const dl = HAL.dia(
      'Horario del día ' + (j + 1),
      h('p', { class: 'm' }, h('span', null, byCode[c].name), f ? HER.nt('span', ' · ' + HER.largo(f)) : null),
      h(
        'div',
        { class: 'ruf' },
        seg,
        h(
          'label',
          { class: 'field' },
          'Empezar a las',
          h('input', {
            type: 'time',
            value: HRR.o.ini,
            on: {
              change: (e) => {
                if (AGE.RE.test(e.target.value)) {
                  HRR.o.ini = e.target.value;
                  pin();
                }
              },
            },
          }),
        ),
        ch('com', 'Dejar una hora para comer'),
        hay ? ch('re', 'Cambiar también las horas que ya puse') : null,
      ),
      out,
    );
    pin();
  },
  /* desde el buscador de funciones: hoy, o el primer día con lugares sin hora */
  async busca() {
    let q;
    try {
      q = await HER.datos();
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const hoy = HER.iso(new Date()),
      Q = HER.dias(q).filter((x) => IT.dias(x.c, q.D[x.c])[x.j].length),
      x =
        Q.find((x) => x.f === hoy) ||
        Q.find((x) => (!x.f || x.f >= hoy) && IT.dias(x.c, q.D[x.c])[x.j].some((id) => !AGE.hora(x.c, id))) ||
        Q[0];
    if (!x) {
      toast('Primero pon lugares en los días de tu plan');
      return;
    }
    HRR.abre(x.c, q.D[x.c], x.j, x.f);
  },
};
