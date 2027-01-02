import { MVI } from '../animaciones/ventanas';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { kmd } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { MNO } from './a-mano';
import { AGE } from './agenda';
import { CON } from './conversor';
import { HAL } from './encontrar-destino';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { HRR } from './horario-del-dia';
import { LUF } from './luz-para-fotos';
import { TRS } from './traslados';
import { VIS } from './vistas';

/* --- viaje en auto: bencina, horas al volante, pausas y a qué hora se llega --- */
export const AUT = {
  t: 0,
  h: '09:00',
  pe: '',
  li: '',
  lee() {
    const v = store.get('auto', {}),
      n = (x, d, a, b) => (typeof x === 'number' && x >= a && x <= b ? x : d);
    return { r: n(v && v.r, 12, 2, 60), p: v && v.p && typeof v.p === 'object' && !Array.isArray(v.p) ? v.p : {} };
  },
  cu: (q, c) => (q.D[c] && q.D[c].meta.cur[0]) || MON.c,
  async abre() {
    let q, T;
    try {
      q = await HER.datos();
      await Promise.all([TRS.lee(), MNO.lee()]);
      T = (await TRS.tramos(q))
        .map((t) => ({
          ...t,
          o: TRS.op(t.a, t.b).O.find((o) => o.k === 'auto'),
          d: kmd([t.a.lat, t.a.lng], [t.b.lat, t.b.lng]),
        }))
        .filter((t) => t.o);
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    if (AUT.t > T.length) AUT.t = 0;
    const V = AUT.lee(),
      out = h('div', { 'aria-live': 'polite' }),
      K = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '0' }),
      R = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: String(V.r).replace('.', ',') }),
      P = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '0' }),
      X = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '0' }),
      H_ = h('input', { type: 'time', value: AUT.h }),
      N = h('input', { type: 'number', min: '1', max: '9', value: Math.min(9, Math.max(1, PLAN.pers)) }),
      lp = h('span'),
      lx = h('span'),
      nom = (x) => (x.casa ? x.n : IDM.t(x.n)),
      act = () => T[AUT.t],
      c = () => {
        const t = act();
        return t ? (t.b.casa ? t.a.c : t.b.c) : q.C[0] || S.c;
      },
      pon = () => {
        const t = act(),
          u = AUT.cu(q, c()),
          v = AUT.lee().p[u];
        if (t) K.value = String(Math.round(t.d * 1.3));
        lp.textContent = ' (' + u + ')';
        lx.textContent = ' (' + u + ')';
        P.value = v ? String(v).replace('.', ',') : '';
        pin();
      },
      pin = () => {
        const t = act(),
          km = GAS.num(K.value) || 0,
          r = GAS.num(R.value) || 0,
          u = AUT.cu(q, c()),
          p = GAS.num(P.value) || 0,
          x = GAS.num(X.value) || 0,
          n = Math.max(1, Math.round(+N.value) || 1),
          L = r > 0 ? km / r : 0,
          tot = L * p + x;
        if (!(km > 0)) {
          out.replaceChildren(h('p', { class: 'm' }, 'Escribe los kilómetros para calcular.'));
          return;
        }
        /* horas al volante: el promedio estimado del tramo, llevado a los kilómetros escritos */
        const vel = t ? (t.d * 1.3) / ((t.o.h[0] + t.o.h[1]) / 2) : 75,
          m = Math.round((km / vel) * 12) * 5,
          pa = Math.max(0, Math.ceil(m / 120) - 1),
          fin = HRR.min(H_.value || '09:00') + m + pa * 15,
          ll = MNO.hm(fin % 1440);
        let no = '';
        if (t && t.b.lat != null) {
          try {
            const z = MNO.J[c()] ? LUF.zona(MNO.J[c()], t.b.lng) : null,
              s = z && LUF.dia(t.b.lat, t.b.lng, z, t.f || HER.iso(new Date())).p;
            if (s && fin > s) no = MNO.hm(s);
          } catch (e) {}
        }
        const cel = (a, b, s?) => h('div', null, h('small', null, a), HER.nt('b', b), s ? HER.nt('small', s) : null),
          dur = (x) => (x >= 60 ? Math.floor(x / 60) + ' h ' : '') + (x % 60 ? (x % 60) + ' min' : '');
        out.replaceChildren(
          MVI.camino(pa, m),
          h(
            'div',
            { class: 'aug' },
            cel('Al volante', dur(m).trim()),
            cel('Pausas', pa ? pa + ' × 15 min' : '0'),
            cel('Llegas cerca de las', ll, fin >= 1440 ? '+1' : ''),
            cel('Bencina', L.toLocaleString(IDM.loc, { maximumFractionDigits: 0 }) + ' L', p ? CON.fmt(L * p, u) : ''),
          ),
          tot
            ? h(
                'div',
                { class: 'aut' },
                h('small', null, 'Costo del viaje'),
                HER.nt('b', CON.fmt(tot, u)),
                u !== MON.c && CON.clp(u) ? HER.nt('span', '≈ ' + GAS.fmt(CON.pasa(tot, u, MON.c))) : null,
                n > 1
                  ? h('span', null, h('span', null, 'Cada persona'), HER.nt('span', ': ' + CON.fmt(tot / n, u)))
                  : null,
              )
            : h('p', { class: 'm' }, 'Pon el precio del litro para saber cuánto cuesta.'),
          no || fin >= 1440
            ? h(
                'p',
                { class: 'avi1 mal' },
                h('span', null, 'Llegarías de noche. Sal más temprano si no conoces el camino.'),
                no ? HER.nt('span', ' (🌇 ' + no + ')') : null,
              )
            : '',
          h(
            'div',
            { class: 'links' },
            t
              ? h(
                  'a',
                  {
                    class: 'btn',
                    href:
                      'https://www.google.com/maps/dir/?api=1&origin=' +
                      encodeURIComponent(t.a.lat + ',' + t.a.lng) +
                      '&destination=' +
                      encodeURIComponent(t.b.lat + ',' + t.b.lng) +
                      '&travelmode=driving',
                    target: '_blank',
                    rel: 'noopener',
                  },
                  'Abrir en Google Maps',
                )
              : null,
            tot
              ? HER.btn(
                  'Sumar a mis gastos',
                  (e) => {
                    const g = GAS.arma(tot, u);
                    if (!g) return;
                    const W = HER.lee('gastos'),
                      y = HER.iso(new Date());
                    W.L.push({
                      id: HER.id(),
                      f: y,
                      c: q.C.includes(c()) ? c() : '',
                      cat: 'Transporte',
                      t: IDM.t('Viaje en auto') + (t ? ': ' + nom(t.a) + ' → ' + nom(t.b) : ''),
                      ...g,
                    });
                    if (HER.graba('gastos', W)) {
                      e.currentTarget.disabled = true;
                      toast('Gasto agregado');
                      if (VIS.v !== 'plan') VIS.pinta();
                    }
                  },
                  'ghost',
                )
              : null,
          ),
        );
      },
      guarda = () => {
        const v = AUT.lee(),
          r = GAS.num(R.value),
          p = GAS.num(P.value),
          u = AUT.cu(q, c());
        if (r >= 2 && r <= 60) v.r = r;
        if (p > 0) v.p[u] = p;
        else delete v.p[u];
        HER.graba('auto', v);
        pin();
      },
      s = h(
        'select',
        {
          on: {
            change: (e) => {
              AUT.t = +e.target.value;
              if (!act()) K.value = '';
              pon();
            },
          },
        },
        ...T.map((t, i) =>
          h(
            'option',
            { value: i, 'data-nt': true },
            nom(t.a) + ' → ' + nom(t.b) + ' · ' + Math.round(t.d * 1.3) + ' km',
          ),
        ),
        h('option', { value: T.length }, 'Otro camino'),
      );
    s.value = AUT.t;
    [R, P].forEach((e) => e.addEventListener('input', guarda));
    [K, X, N].forEach((e) => e.addEventListener('input', pin));
    H_.addEventListener('input', () => {
      if (AGE.RE.test(H_.value)) {
        AUT.h = H_.value;
        pin();
      }
    });
    HAL.dia(
      'Viaje en auto',
      h('p', { class: 'm' }, 'Cuánto gastas en bencina, cuánto manejas y a qué hora llegas.'),
      h('label', { class: 'field' }, 'Camino', s),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, 'Kilómetros', K),
        h('label', { class: 'field' }, 'Hora de salida', H_),
        h('label', { class: 'field' }, 'Rendimiento (km por litro)', R),
        h('label', { class: 'field' }, h('span', null, h('span', null, 'Precio del litro'), lp), P),
        h('label', { class: 'field' }, h('span', null, h('span', null, 'Peajes y estacionamiento'), lx), X),
        h('label', { class: 'field' }, 'Personas', N),
      ),
      out,
      h(
        'p',
        { class: 'nota2' },
        'Los kilómetros y las horas son estimados: revísalos en Google Maps. Contamos una pausa de 15 minutos cada dos horas.',
      ),
    ).classList.add('aul');
    [lp, lx].forEach((e) => (e.dataset.nt = ''));
    pon();
  },
};
