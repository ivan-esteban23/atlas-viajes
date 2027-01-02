import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from './a-mano';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { REM } from './remedios';
import { REV } from './revision';

/* --- luz para fotos: hora dorada, hora azul y luna, calculadas en el equipo --- */
export const LUF = {
  /* altura del sol en grados en un instante (fórmulas de la NOAA) */
  alto(la, lo, t) {
    const r = Math.PI / 180,
      d = new Date(t),
      n = (t - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5,
      g = ((2 * Math.PI) / 365) * (n - 0.5),
      eq =
        229.18 *
        (0.000075 +
          0.001868 * Math.cos(g) -
          0.032077 * Math.sin(g) -
          0.014615 * Math.cos(2 * g) -
          0.040849 * Math.sin(2 * g)),
      de =
        0.006918 -
        0.399912 * Math.cos(g) +
        0.070257 * Math.sin(g) -
        0.006758 * Math.cos(2 * g) +
        0.000907 * Math.sin(2 * g) -
        0.002697 * Math.cos(3 * g) +
        0.00148 * Math.sin(3 * g),
      H = ((((t / 6e4) % 1440) + eq + 4 * lo) / 4 - 180) * r;
    return Math.asin(Math.sin(la * r) * Math.sin(de) + Math.cos(la * r) * Math.cos(de) * Math.cos(H)) / r;
  },
  /* en países con varias horas, la zona que mejor calza con la longitud del lugar */
  zona(o, lo) {
    if (!o.o || lo == null) return o.z;
    const t = new Date(),
      b = MNO.des(o.z, t) / 60 - o.lo / 15;
    return [[o.n, o.z], ...o.o]
      .map(([, z]) => {
        let e = Math.abs(MNO.des(z, t) / 60 - lo / 15 - b);
        return [z, Math.min(e, 24 - e)];
      })
      .sort((a, b) => a[1] - b[1])[0][0];
  },
  /* los tramos del día f en que el sol está entre a y b grados */
  dia(la, lo, z, f) {
    const i = REM.inst(z, f, '00:00').getTime(),
      A = [];
    for (let k = 0; k <= 1440; k += 2) A.push(LUF.alto(la, lo, i + k * 6e4));
    const tr = (a, b) => {
        const R = [];
        let s = -1;
        A.forEach((x, k) => {
          const y = x >= a && x < b;
          if (y && s < 0) s = k;
          if ((!y || k === A.length - 1) && s >= 0) {
            R.push([s * 2, k * 2, A[Math.min(k, A.length - 1)] > A[s]]);
            s = -1;
          }
        });
        return R;
      },
      cr = (v) => {
        let s = null,
          p = null;
        for (let k = 1; k < A.length; k++) {
          if (A[k - 1] < v && A[k] >= v && s == null) s = k * 2;
          if (A[k - 1] >= v && A[k] < v) p = k * 2;
        }
        return [s, p];
      };
    const [s, p] = cr(-0.833),
      o = tr(-0.833, 6),
      az = tr(-6, -0.833);
    return { s, p, max: Math.max(...A), o, az };
  },
  /* fase de la luna: 0 nueva, 0,5 llena */
  luna: (t) => ((((t - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1) + 1) % 1,
  F: [
    ['🌑', 'Luna nueva'],
    ['🌒', 'Luna creciente'],
    ['🌓', 'Cuarto creciente'],
    ['🌔', 'Casi llena'],
    ['🌕', 'Luna llena'],
    ['🌖', 'Empieza a menguar'],
    ['🌗', 'Cuarto menguante'],
    ['🌘', 'Luna menguante'],
  ],
  fase: (t) => LUF.F[Math.round(LUF.luna(t) * 8) % 8],
  sitio(x, q) {
    const d = q.D[x.c],
      o = MNO.J[x.c],
      p = IT.dias(x.c, d)
        [x.j].map((id) => d.places.find((y) => y.id === id))
        .find((p) => p.lat != null);
    return p
      ? { la: p.lat, lo: p.lng, z: LUF.zona(o, p.lng), n: p.city || p.n, mio: p.mio }
      : { la: o.la, lo: o.lo, z: o.z, n: o.n };
  },
  tabla(x, q) {
    const f = x.f || HER.iso(new Date()),
      s = LUF.sitio(x, q),
      R = LUF.dia(s.la, s.lo, s.z, f),
      hm = (m) => MNO.hm(m),
      t = REM.inst(s.z, f, '21:00').getTime(),
      [i, n] = LUF.fase(t),
      fi = (ic, a, L) =>
        L ? h('div', null, h('i', { 'aria-hidden': 'true' }, ic), h('span', null, a), HER.nt('b', L)) : null,
      ran = (x) => x && hm(x[0]) + ' – ' + hm(x[1]);
    /* la mañana es cuando el sol sube */
    const om = R.o.find((y) => y[0] < 720 && y[2]),
      ot = [...R.o].reverse().find((y) => !y[2]),
      am = R.az.find((y) => y[0] < 720 && y[2]),
      at = [...R.az].reverse().find((y) => !y[2]),
      pol = R.s == null && R.p == null;
    return h(
      'div',
      { class: 'luf' },
      h('p', { class: 'm' }, s.mio ? HER.nt('span', s.n) : h('span', null, s.n)),
      pol ? h('p', { class: 'm' }, R.max < 0 ? 'Ese día el sol no sale.' : 'Ese día el sol no se pone.') : null,
      h(
        'div',
        { class: 'lug1' },
        fi('🌄', 'Hora azul de la mañana', ran(am)),
        fi('🌅', 'Dorada de la mañana', ran(om)),
        fi('🌇', 'Dorada de la tarde', ran(ot)),
        fi('🌃', 'Hora azul de la tarde', ran(at)),
        h(
          'div',
          null,
          h('i', { 'aria-hidden': 'true' }, i),
          h('span', null, n),
          HER.nt('b', Math.round((1 - Math.cos(2 * Math.PI * LUF.luna(t))) * 50) + ' %'),
        ),
      ),
    );
  },
  caja(x, q) {
    if (!MNO.J || !MNO.J[x.c]) return null;
    try {
      return h(
        'div',
        { class: 'box' },
        h('h3', null, 'Luz para fotos'),
        LUF.tabla(x, q),
        h(
          'div',
          { class: 'links' },
          HER.btn('Ver todos los días', () => LUF.abre(), 'ghost sm'),
        ),
      );
    } catch (e) {
      return null;
    }
  },
  async abre() {
    let q;
    try {
      [q] = await Promise.all([HER.datos(), MNO.lee()]);
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const Q = HER.dias(q);
    if (!Q.length) {
      toast('Primero agrega un país a tu plan');
      return;
    }
    const hoy = HER.iso(new Date()),
      F = Q.filter((x) => x.f && x.f >= hoy),
      L = (F.length ? F : Q).slice(0, 60);
    HAL.dia(
      'Luz para fotos',
      h(
        'p',
        { class: 'm' },
        Q[0].f
          ? 'La hora dorada da luz suave y cálida; la azul, cielos intensos con las luces de la ciudad encendidas.'
          : 'Pon la fecha de partida para calcular cada día. Mientras tanto, se usa la fecha de hoy.',
      ),
      h(
        'div',
        { class: 'lul' },
        ...L.map((x, k) =>
          h(
            'details',
            { open: k ? null : '' },
            h(
              'summary',
              null,
              h('b', null, byCode[x.c].name + ' · Día ' + (x.j + 1)),
              x.f ? HER.nt('span', ' ' + REV.fecha(x.f)) : null,
            ),
            LUF.tabla(x, q),
          ),
        ),
      ),
      h(
        'p',
        { class: 'nota2' },
        'En la hora de allá. Son cálculos para un horizonte plano: con cerros o edificios, el sol se esconde antes.',
      ),
    ).classList.add('lud');
  },
};
