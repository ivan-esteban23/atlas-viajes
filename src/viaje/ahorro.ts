import { FJA } from '../animaciones/movimientos-sueltos';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { IT } from '../pantallas/mi-viaje';
import { SAL } from './cuenta-regresiva';
import { DIV } from './dividir';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { VIS } from './vistas';

/* ===== ahorro: cuánto juntar por mes para llegar a la fecha ===== */
export const AHO: any = {
  plan(q) {
    const p = Math.max(1, PLAN.pers);
    return q.C.length
      ? (q.C.reduce((a, c) => {
          const d = q.D[c];
          return a + (d.dia[S.lv] + (p === 1 ? d.solo[S.lv] : 0)) * IT.n(c, d) * p * MON.f;
        }, 0) +
          PLAN.fly * p * MON.f) *
          (1 + PLAN.imp / 100)
      : 0;
  },
  caja(q) {
    const V = HER.lee('ahorro'),
      pl = AHO.plan(q),
      me = V.meta ? GAS.val(V.meta) : pl,
      ll = GAS.suma(V.L),
      gr = () => {
        if (HER.graba('ahorro', V)) {
          AHO.ab = 1;
          VIS.pinta();
        }
      },
      fa = Math.max(0, me - ll),
      di = HER.esF(PLAN.ini) ? SAL.dif(HER.iso(new Date()), PLAN.ini) : 0,
      sem = di < 60,
      n = Math.max(1, sem ? di / 7 : di / 30.44),
      m = h('input', {
        type: 'text',
        inputmode: 'decimal',
        autocomplete: 'off',
        placeholder: me ? Math.round(me).toLocaleString(IDM.loc) : '0',
        value: V.meta ? String(Math.round(me)) : null,
        on: {
          change: (e) => {
            const x = GAS.num(e.target.value);
            V.meta = x > 0 ? GAS.arma(x, MON.c) : null;
            gr();
          },
        },
      }),
      a = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '0' });
    return h(
      'details',
      {
        class: 'box div aho',
        open: V.L.length || V.meta || AHO.ab ? '' : null,
        on: { toggle: (e) => (AHO.ab = e.target.open) },
      },
      h(
        'summary',
        null,
        h('h3', null, 'Ahorrar para el viaje'),
        h('span', { class: 'm' }, 'Cuánto te falta y cuánto juntar para llegar a la fecha.'),
      ),
      me
        ? h(
            'div',
            { class: 'tra0', style: 'margin:16px 0 4px' },
            FJA.frasco(ll / me),
            h(
              'div',
              null,
              h('b', null, fa ? 'Te faltan ' + GAS.fmt(fa) + ' de ' + GAS.fmt(me) : 'Ya juntaste todo'),
              h(
                'p',
                { class: 'm' },
                !fa
                  ? 'Buen viaje.'
                  : di > 0
                    ? (sem ? 'Junta ' + GAS.fmt(fa / n) + ' por semana' : 'Junta ' + GAS.fmt(fa / n) + ' al mes') +
                      ' hasta el día de partida.'
                    : 'Pon la fecha de partida para calcular cuánto juntar al mes.',
              ),
            ),
          )
        : null,
      h(
        'form',
        {
          class: 'form',
          on: {
            submit: (e) => {
              e.preventDefault();
              const x = GAS.num(a.value),
                g = x > 0 ? GAS.arma(x, MON.c) : null;
              if (!g) {
                a.focus();
                return;
              }
              V.L.push({ id: HER.id(), f: HER.iso(new Date()), ...g });
              AHO.fi = me && ll < me && ll + GAS.val(g) >= me;
              gr();
            },
          },
        },
        h('label', { class: 'field' }, 'Tu meta (' + MON.c + ')', m),
        h('label', { class: 'field' }, 'Hoy guardé (' + MON.c + ')', a),
        h('button', { class: 'btn', type: 'submit' }, 'Agregar'),
      ),
      V.meta
        ? null
        : pl
          ? h('p', { class: 'nota2' }, 'La meta es el total estimado de tu plan. Puedes escribir otra.')
          : null,
      V.L.length
        ? h(
            'div',
            { class: 'gli' },
            ...[...V.L]
              .reverse()
              .slice(0, 8)
              .map((x) =>
                h(
                  'div',
                  { class: 'gfi' },
                  h('div', null, HER.nt('b', HER.largo(x.f, { day: 'numeric', month: 'long', year: 'numeric' }))),
                  HER.nt('span', GAS.fmt(GAS.val(x))),
                  h(
                    'button',
                    {
                      class: 'qx',
                      type: 'button',
                      'aria-label': 'Borrar ahorro',
                      title: 'Borrar ahorro',
                      on: {
                        click: () => {
                          const o = JSON.stringify(V);
                          V.L = V.L.filter((y) => y.id !== x.id);
                          gr();
                          HER.deshacer('Ahorro borrado', () => {
                            HER.graba('ahorro', JSON.parse(o));
                            VIS.pinta();
                          });
                        },
                      },
                    },
                    '✕',
                  ),
                ),
              ),
          )
        : null,
    );
  },
  /* durante el viaje: cuánto se puede gastar por día en lo que queda */
  ritmo(q) {
    const Q = HER.dias(q),
      hoy = HER.iso(new Date()),
      V = HER.lee('gastos'),
      pre = V.pre ? GAS.val(V.pre) : AHO.plan(q);
    if (!Q.length || !Q[0].f || !pre) return null;
    const k = Q.filter((x) => x.f >= hoy).length,
      t = GAS.suma(V.L);
    if (!k || t >= pre) return null;
    return h(
      'div',
      { class: 'm' },
      k === 1 && Q.length > 1
        ? 'Te quedan ' + GAS.fmt(pre - t) + ' para el último día'
        : (k === Q.length ? 'Son ' : 'Te alcanza para ') +
            GAS.fmt((pre - t) / k) +
            ' por día en los ' +
            k +
            ' días que ' +
            (k === Q.length ? 'dura el viaje' : 'quedan'),
    );
  },
  async csv() {
    const V = HER.lee('gastos'),
      s = IDM.l === 'es' ? ';' : ',',
      c = (x) => {
        x = String(x == null ? '' : x);
        if (/^[=+\-@]/.test(x)) x = "'" + x;
        return /[";,\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x;
      },
      n = (x) => (IDM.l === 'es' ? String(x).replace('.', ',') : String(x)),
      T = ['Fecha', 'País', 'Categoría', 'Detalle (opcional)', 'Monto', 'Moneda']
        .map((x) => IDM.t(x))
        .concat(MON.c, ...(V.gente.length > 1 ? [IDM.t('Quién pagó')] : []));
    try {
      await VJ.bajar(
        'mis-gastos.csv',
        '\ufeff' +
          [
            T,
            ...[...V.L]
              .sort((a, b) => (a.f < b.f ? -1 : 1))
              .map((e) => [
                e.f,
                e.c ? IDM.nom(e.c) : '',
                IDM.t(e.cat),
                e.t,
                n(e.m),
                e.cur,
                n(Math.round(GAS.val(e) * 100) / 100),
                ...(V.gente.length > 1 ? [DIV.nom(V, e.pg)] : []),
              ]),
          ]
            .map((r) =>
              r.map((x, i) => (i === 4 || i === 6 ? (/[,;]/.test(x) && s === ',' ? '"' + x + '"' : x) : c(x))).join(s),
            )
            .join('\r\n'),
        'text/csv',
      );
    } catch (e) {
      toast('No se descargó. Inténtalo de nuevo o ábrelo desde la dirección web del Atlas.');
    }
  },
};
