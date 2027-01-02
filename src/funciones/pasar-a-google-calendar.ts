import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { SCL } from '../nucleo/moneda';
import { PLAN, planCodes } from '../nucleo/plan';
import { MNO } from '../viaje/a-mano';
import { AGE } from '../viaje/agenda';
import { CAL } from '../viaje/calendario';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { LUF } from '../viaje/luz-para-fotos';
import { RSV } from '../viaje/reservas';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';
import { VIS } from '../viaje/vistas';

/* --- 3. Pasar a Google Calendar (sin códigos de reserva, nº documento ni notas privadas) --- */
export const GCL = {
  _d(s) {
    return String(s || '').replace(/-/g, '');
  },
  _tm(f, h, addH) {
    const [y, m, d] = f.split('-').map(Number),
      [H, M] = h.split(':').map(Number);
    return new Date(Date.UTC(y, m - 1, d, H + (addH || 0), M)).toISOString().replace(/[-:]|\.\d+Z/g, '');
  },
  /* z: huso del lugar. Sin huso conocido no se inventa: Google usa el del calendario de la persona */
  url({ text, f, f2, h: hr, z, loc, details }) {
    if (!HER.esF(f)) return '';
    const q = [
      ['action', 'TEMPLATE'],
      ['text', text || 'Viaje'],
    ];
    if (hr && AGE.RE.test(hr)) q.push(['dates', GCL._tm(f, hr, 0) + '/' + GCL._tm(f, hr, 1)]);
    else q.push(['dates', GCL._d(f) + '/' + GCL._d(mas1(HER.esF(f2) && f2 > f ? f2 : f, 1))]);
    if (z) q.push(['ctz', z]);
    if (details) q.push(['details', details]);
    if (loc) q.push(['location', loc]);
    return (
      'https://calendar.google.com/calendar/render?' + q.map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&')
    );
  },
  /* f arma el enlace; se vuelve a armar al tocar, por si los husos se cargaron después */
  btn(f, cls?) {
    if (!MNO.J) MNO.lee().catch(() => {});
    const u = f();
    if (!u) return null;
    return h(
      'a',
      {
        class: cls || 'btn ghost sm',
        href: u,
        target: '_blank',
        rel: 'noopener',
        on: {
          click: (e) => {
            const v = f();
            if (v) e.currentTarget.href = v;
          },
        },
      },
      'Google Calendar',
    );
  },
  zona: (x, q) => {
    try {
      return MNO.J ? LUF.sitio(x, q).z : '';
    } catch (e) {
      return '';
    }
  },
  deDia(x, q) {
    if (!x || !HER.esF(x.f)) return '';
    const d = q.D[x.c],
      L = AGE.lista(x.c, d, x.j),
      s = d.itin[x.j];
    const noms = L.map((y) => (y.p ? IDM.t(y.p.n) : (y as any).a.t));
    const text =
      IDM.nom(x.c) +
      ' · ' +
      IDM.t('Día ' + (x.j + 1)) +
      (noms.length ? ': ' + noms.slice(0, 3).join(', ') : s ? ': ' + IDM.t(s.c) : '');
    const details = noms.length
      ? L.map((y, i) => (y.h ? y.h + ' ' : '') + noms[i]).join('\n')
      : s
        ? IDM.t(s.t)
        : IDM.t('Día libre.');
    return GCL.url({ text, f: x.f, loc: IDM.nom(x.c), details } as any);
  },
  /* de dónde sale un vuelo de esa fecha según el plan: el primer día, de casa; después, del país donde se durmió */
  sale(f) {
    if (!HER.esF(PLAN.ini) || !HER.esF(f)) return '';
    if (f <= PLAN.ini) return SCL.c;
    let a = PLAN.ini,
      u = '';
    for (const c of planCodes()) {
      const n = PLAN.days[c];
      if (n == null) return '';
      if (n > 0) u = c;
      a = mas1(a, n);
      if (f <= a) return u;
    }
    return u;
  },
  deReserva(r) {
    if (!r || !HER.esF(r.f)) return '';
    /* Nunca incluir código de reserva (r.cod), nº documento ni notas privadas (r.nota) */
    const tp = RSV.K[r.k] ? IDM.t(RSV.K[r.k][0]) : '',
      vu = r.k === 'vuelo',
      ho = r.k === 'hotel',
      con = r.h && AGE.RE.test(r.h);
    const text = (tp ? tp + ': ' : '') + r.t,
      loc = !vu && r.c && byCode[r.c] ? IDM.nom(r.c) : '';
    const o = MNO.J && MNO.J[vu ? GCL.sale(r.f) : r.c],
      casa = vu && HER.esF(PLAN.ini) && r.f <= PLAN.ini,
      z =
        !con || ho || !o
          ? ''
          : casa
            ? IDM.l === 'en'
              ? ''
              : LUF.zona(o, SCL[1])
            : o.o
              ? ''
              : o.z; /* con varios husos en el país no se adivina */
    const varios = !vu && HER.esF(r.f2) && r.f2 > r.f;
    const details = IDM.t('Reserva de viaje') + (con ? ' · ' + r.h + ' ' + IDM.t('(hora del lugar)') : '');
    return GCL.url({ text, f: r.f, f2: vu ? '' : r.f2, h: con && !ho && !varios ? r.h : '', z, loc, details });
  },
  deActividad(x, y, q) {
    if (!x || !HER.esF(x.f) || !y) return '';
    const text = y.p ? IDM.t(y.p.n) : y.a.t,
      o = MNO.J && MNO.J[x.c];
    const loc = y.p ? IDM.t(y.p.city) + ', ' + IDM.nom(x.c) : IDM.nom(x.c);
    const z = y.p && y.p.lng != null && o ? LUF.zona(o, y.p.lng) : GCL.zona(x, q);
    return GCL.url({
      text,
      f: x.f,
      h: y.h || '',
      z,
      loc,
      details: IDM.nom(x.c) + ' · ' + IDM.t('Día ' + (x.j + 1)),
    } as any);
  },
  async abre() {
    let q;
    try {
      q = await HER.datos();
      await MNO.lee().catch(() => {});
    } catch (e) {
      toast('No se pudo cargar tu viaje');
      return;
    }
    const Q = HER.dias(q),
      R = HER.lee('reservas')
        .L.filter((r) => HER.esF(r.f))
        .sort(RSV.ord);
    const body = h('div');
    const nota = h(
      'p',
      { class: 'm' },
      'Abre cualquier día, reserva o actividad en Google Calendar sin exportar códigos de reserva ni notas privadas. Google Calendar solo permite importar archivos .ics desde un computador.',
    );
    body.append(
      nota,
      h(
        'p',
        { class: 'r3-note' },
        'Se abre un evento listo para guardar. Revisa la fecha y la hora antes de guardarlo, sobre todo en los vuelos.',
      ),
    );
    if (!Q.length && !R.length) {
      body.append(
        HER.vacio(
          'No hay eventos con fecha',
          'Agrega un país y la fecha de partida, o anota una reserva con fecha.',
          HER.btn('Ir al plan', () => VIS.ver('plan')),
        ),
      );
    } else {
      if (Q.length && !Q[0].f) {
        body.append(
          h(
            'div',
            { class: 'r3-item' },
            h('p', { class: 'm' }, 'Pon la fecha de partida para crear los enlaces de cada día.'),
            CAL.campo(),
          ),
        );
      }
      if (Q.length && Q[0].f) {
        body.append(h('h4', { style: 'margin:14px 0 6px' }, 'Días de tu ruta'));
        Q.forEach((x) => {
          const d = q.D[x.c],
            L = AGE.lista(x.c, d, x.j).filter((y) => y.h);
          const row = h(
            'div',
            { class: 'r3-item' },
            h(
              'div',
              { class: 'r3-row' },
              h(
                'div',
                null,
                HER.nt('b', FZ.corta(x.f)),
                ' ',
                HER.nt('span', IDM.nom(x.c) + ' · ' + IDM.t('Día ' + (x.j + 1))),
              ),
              GCL.btn(() => GCL.deDia(x, q)),
            ),
          );
          if (L.length) {
            const acts = h(
              'div',
              { class: 'r3-chips' },
              ...L.map((y) =>
                h(
                  'a',
                  { class: 'r3-chip', href: GCL.deActividad(x, y, q), target: '_blank', rel: 'noopener' },
                  HER.nt('b', y.h),
                  ' ',
                  HER.nt('span', y.p ? IDM.t(y.p.n) : (y as any).a.t),
                ),
              ),
            );
            row.append(acts);
          }
          body.append(row);
        });
      }
      if (R.length) {
        body.append(h('h4', { style: 'margin:14px 0 6px' }, 'Reservas'));
        R.forEach((r) => {
          body.append(
            h(
              'div',
              { class: 'r3-item' },
              h(
                'div',
                { class: 'r3-row' },
                h('div', null, HER.nt('b', r.t), ' ', HER.nt('small', FZ.corta(r.f) + (r.h ? ' · ' + r.h : ''))),
                GCL.btn(() => GCL.deReserva(r)),
              ),
            ),
          );
        });
      }
    }
    DZ.dia('Pasar a Google Calendar', body);
  },
};
