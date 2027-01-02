import { MOV } from '../animaciones/movimiento';
import { MAN, byCode } from '../datos/paises';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { BAN } from './banderas';
import { FRA } from './frases';
import { HER } from './herramientas';
import { VIS } from './vistas';
import { VOZ } from './voz';

/* ===== lo que hace falta saber de cada país en el momento: data/MANO.json (hora, sol, emergencias y puntajes) ===== */
export const MNO: any = {
  c: null,
  lee: () =>
    MNO.p ||
    (MNO.p = fetch('data/MANO.json')
      .then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .then((j) => (MNO.J = j))
      .catch((e) => {
        MNO.p = null;
        throw e;
      })),
  /* minutos de diferencia con la hora universal en una zona, con horario de verano incluido */
  des(z, d) {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', {
        timeZone: z,
        hourCycle: 'h23',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
      })
        .formatToParts(d)
        .map((x) => [x.type, +x.value]),
    );
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(d / 6e4) * 6e4) / 6e4);
  },
  hora: (z, d) =>
    new Intl.DateTimeFormat(IDM.loc, { timeZone: z, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d),
  min(z, d) {
    const m = (((Math.floor(d / 6e4) + MNO.des(z, d)) % 1440) + 1440) % 1440;
    return m;
  },
  dif(z, d) {
    const m = MNO.des(z, d) + d.getTimezoneOffset();
    if (!m) return 'La misma hora que tú';
    const a = Math.abs(m),
      H = Math.floor(a / 60),
      r = a % 60;
    return (
      (H ? (H === 1 ? '1 hora' : H + ' horas') : '') +
      (r ? (H ? ' y ' : '') + r + ' minutos' : '') +
      (m > 0 ? ' más que tú' : ' menos que tú')
    );
  },
  /* salida y puesta del sol en minutos UTC (fórmula de la NOAA); null si ese día no sale o no se pone */
  sol(la, lo, d) {
    const r = Math.PI / 180,
      n = Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5),
      g = ((2 * Math.PI) / 365) * (n - 1 + (d.getUTCHours() - 12) / 24),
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
      q = Math.cos(90.833 * r) / (Math.cos(la * r) * Math.cos(de)) - Math.tan(la * r) * Math.tan(de);
    if (q > 1 || q < -1) return { noche: q > 1, dia: q < -1 };
    const H = Math.acos(q) / r;
    return { s: 720 - 4 * (lo + H) - eq, p: 720 - 4 * (lo - H) - eq };
  },
  hm(m) {
    m = ((Math.round(m) % 1440) + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  },
  /* luz del cielo: 0 noche, 1 día; en medio, amanecer o atardecer */
  luz(o, d) {
    const m = MNO.min(o.z, d),
      s = MNO.sol(o.la, o.lo, d),
      f = MNO.des(o.z, d);
    if (s.noche) return { m, k: 0 };
    if (s.dia) return { m, k: 1, d: 1 };
    const n = (x) => (((x + f) % 1440) + 1440) % 1440,
      a = n(s.s),
      b = n(s.p),
      q = (x) => {
        const e = (x + 1440 - a) % 1440,
          L = (b - a + 1440) % 1440;
        return e <= L
          ? Math.min(1, 0.35 + Math.min(e, L - e) / 50)
          : Math.max(0, 0.35 - Math.min(e - L, 1440 - e) / 50);
      };
    return { m, a, b, k: q(m) };
  },
  cielo(o) {
    const e = h('div', { class: 'cie' }),
      as = h('i', { class: 'cia', 'aria-hidden': 'true' }),
      ho = HER.nt('b'),
      d = h('span'),
      es = h('i', { class: 'cis', 'aria-hidden': 'true' });
    e.append(es, as, h('div', null, h('small', null, o.n), ho, d));
    let pr = 1;
    const p = () => {
        const t = new Date(),
          l = MNO.luz(o, t),
          L = l.a == null ? 720 : (l.b - l.a + 1440) % 1440,
          q = l.a == null ? 0 : (l.m + 1440 - l.a) % 1440,
          dia = l.a == null ? l.k > 0 : q <= L,
          x = l.a == null ? 0.5 : dia ? q / L : (q - L) / (1440 - L);
        ho.textContent = MNO.hora(o.z, t);
        d.textContent = MNO.dif(o.z, t);
        e.style.setProperty('--luz', l.k.toFixed(2));
        e.dataset.f = l.k < 0.2 ? 'noche' : l.k < 0.95 ? 'alba' : 'dia';
        as.textContent = '';
        as.className = 'cia' + (dia ? ' so' : '');
        const w = (y) => ({ left: 8 + 84 * y + '%', top: 50 - 36 * Math.sin(Math.PI * y) + '%' });
        Object.assign(as.style, w(x));
        if (pr && !MOV.quieto()) {
          const S = [];
          for (let i = 0; i <= 14; i++) S.push(w((x * i) / 14));
          as.animate(S, { duration: 1500, easing: MOV.curva });
        }
        pr = 0;
      },
      iv = setInterval(() => {
        if (!e.isConnected) clearInterval(iv);
        else p();
      }, 5000);
    p();
    return e;
  },
  /* 24 horas de allá y de aquí, una sobre otra: se ve a qué hora llamar a casa */
  franja(o) {
    const t = new Date(),
      dm = MNO.des(o.z, t) + t.getTimezoneOffset(),
      l = MNO.luz(o, t),
      ya = t.getHours(),
      luz = (m) => (l.a == null ? l.k > 0.5 : (m + 1440 - l.a) % 1440 <= (l.b - l.a + 1440) % 1440),
      C = Array.from({ length: 24 }, (_, i) => {
        const aq = i,
          al = (((i * 60 + dm) % 1440) + 1440) % 1440,
          H = Math.floor(al / 60),
          ok = aq >= 9 && aq <= 22 && H >= 9 && H <= 22;
        return h(
          'div',
          { class: (ok ? 'ok' : '') + (i === ya ? ' ah' : ''), style: '--i:' + i },
          HER.nt('b', String(aq)),
          h('i', { class: luz(al) ? 'd' : '' }),
          HER.nt('span', al % 60 ? MNO.hm(al) : String(H)),
        );
      }),
      n = C.filter((e) => e.classList.contains('ok')).length;
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Cuándo llamar a casa'),
      h(
        'p',
        { class: 'm' },
        n
          ? 'Marcadas, las horas en que aquí y allá se está despierto, de 9 a 22.'
          : 'Hoy no hay ninguna hora entre las 9 y las 22 que coincida en los dos lugares.',
      ),
      h(
        'div',
        { class: 'fra24', tabindex: '0', role: 'group', 'aria-label': 'Horas de aquí y de allá' },
        h('div', { class: 'ro' }, h('span', null, 'Aquí'), h('span', null, 'Allá')),
        h('div', { class: 'hs' }, ...C),
      ),
    );
  },
  TE: [
    ['Policía', '🚓'],
    ['Ambulancia', '🚑'],
    ['Bomberos', '🚒'],
  ],
  sos(o, c) {
    const [g, ...E] = o.e,
      B = (t, i, n, k) =>
        h(
          'a',
          { class: 'sosb' + (k ? ' g' : ''), href: 'tel:' + n },
          h('i', { 'aria-hidden': 'true' }, i),
          h('span', null, t),
          HER.nt('b', n),
        );
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Emergencias'),
      h(
        'div',
        { class: 'sos' },
        g ? B(E.some(Boolean) ? 'Número general' : 'Policía, ambulancia y bomberos', '🆘', g, 1) : null,
        ...E.map((n, i) => (n && n !== g ? (B as any)(...MNO.TE[i], n) : null)),
      ),
      !o.e.some(Boolean)
        ? h(
            'p',
            { class: 'nota2' },
            'No encontramos un número confirmado para este destino. Pregúntalo en tu hotel al llegar.',
          )
        : h(
            'p',
            { class: 'nota2' },
            h(
              'span',
              null,
              'En el teléfono, toca un número para llamar. Confírmalos al llegar, en tu hotel o con tu seguro.',
            ),
            ' ',
            h(
              'a',
              {
                class: 'lnk',
                href: 'https://en.wikipedia.org/wiki/List_of_emergency_telephone_numbers',
                target: '_blank',
                rel: 'noopener',
              },
              'Fuente: Wikipedia, diciembre de 2026',
            ),
          ),
      MNO.pide(c),
    );
  },
  /* las dos frases urgentes, con voz */
  pide(c) {
    const e = h('div', { class: 'urg' });
    FRA.lee()
      .then((J) => {
        const t = J.P[c][0],
          F = J.L[t];
        if (FRA.mio(t) || !VOZ.hay(t)) return;
        VOZ.lee(t).catch(() => {});
        e.replaceChildren(
          ...[15, 14, 12].map((i) => {
            const b = h(
              'button',
              { class: 'urb', type: 'button', 'data-i': i, on: { click: () => VOZ.di(t, i, b, F[i][0]) } },
              VOZ.onda(),
              h(
                'span',
                null,
                h('small', null, J.F[i]),
                h('b', { lang: t, dir: 'auto', 'data-nt': true }, h('span', { class: 'kar' }, F[i][0])),
              ),
            );
            return b;
          }),
        );
      })
      .catch(() => {});
    return e;
  },
  async pinta(b, q) {
    let J;
    try {
      J = await MNO.lee();
    } catch (e) {
      b.replaceChildren(HER.vacio('No se pudo cargar esta parte', 'Revisa tu conexión y vuelve a abrirla.'));
      return;
    }
    if (VIS.v !== 'mano') return;
    if (!byCode[MNO.c]) MNO.c = q.C[0] || S.c;
    IDM.pais(MNO.c);
    const c = MNO.c,
      o = J[c],
      t = new Date(),
      s = MNO.sol(o.la, o.lo, t),
      f = MNO.des(o.z, t),
      pon = (x) => {
        MNO.c = x;
        MNO.pinta(b, q);
      },
      P = q.C.includes(c) ? q.C : [c, ...q.C];
    const sel = h(
      'select',
      {
        class: 'pillsel',
        style: 'max-width:none;width:100%',
        'aria-label': 'Elegir otro país',
        on: { change: (e) => e.target.value && pon(e.target.value) },
      },
      h('option', { value: '' }, 'Elegir otro país…'),
      ...[...MAN]
        .sort((x, y) => IDM.ord(x, y))
        .map((m) => h('option', { value: m.code, 'data-nt': true }, IDM.nom(m.code))),
    );
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'A mano'),
          h('p', { class: 'm' }, 'La hora de allá, cuánta luz queda y a quién llamar si algo pasa.'),
        ),
        h('div', null, sel),
      ),
      h(
        'div',
        { class: 'chips' },
        ...P.map((x) =>
          h(
            'button',
            { class: 'chip', type: 'button', 'aria-pressed': x === c, on: { click: () => pon(x) } },
            BAN.n(x),
          ),
        ),
      ),
      h(
        'div',
        { class: 'man2' },
        h(
          'div',
          null,
          MNO.cielo(o),
          h(
            'div',
            { class: 'box' },
            h('h3', null, 'Luz de hoy'),
            s.noche || s.dia
              ? h(
                  'p',
                  { class: 'm' },
                  s.noche ? 'Hoy el sol no sale: es noche polar.' : 'Hoy el sol no se pone: hay luz toda la noche.',
                )
              : h(
                  'div',
                  { class: 'luz' },
                  h('div', null, h('span', null, 'Amanece'), HER.nt('b', MNO.hm(s.s + f))),
                  h('div', null, h('span', null, 'Anochece'), HER.nt('b', MNO.hm(s.p + f))),
                  h('div', null, h('span', null, 'Horas de luz'), HER.nt('b', MNO.hm(s.p - s.s))),
                ),
            o.o
              ? h(
                  'div',
                  { class: 'ohs' },
                  ...o.o.map(([n, z]) => h('div', null, h('span', null, n), HER.nt('b', MNO.hora(z, t)))),
                )
              : null,
          ),
        ),
        h('div', null, MNO.sos(o, c)),
      ),
      MNO.franja(o),
    );
    const H = b.querySelector('.hs'),
      A = H.querySelector('.ah');
    if (H.scrollWidth > H.clientWidth) H.scrollLeft = A.offsetLeft - H.offsetLeft - H.clientWidth / 2;
  },
};
