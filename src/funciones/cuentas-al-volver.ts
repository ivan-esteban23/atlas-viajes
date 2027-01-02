import { ACM6 } from '../animaciones/copiloto-7';
import { CNS } from './antes-de-cada-parada';
import { PRY } from './en-cuanto-termino';
import { GDI } from './gasto-del-dia';
import { GRP } from './gastos-repetidos';
import { GCH } from './guardados-que-te-faltan';
import { HDC } from './hora-de-comer';
import { ICD } from './intercambiar-dos-dias';
import { NOC } from './noches-por-resolver';
import { PTR } from './proximo-traslado';
import { RIT } from './ritmo-de-tus-dias';
import { BNK } from './tus-bancos';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from '../viaje/a-mano';
import { ALB } from '../viaje/album';
import { AVI } from '../viaje/avisos';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { BUS } from '../viaje/buscar-reservar';
import { DIV } from '../viaje/dividir';
import { EFE } from '../viaje/efectivo';
import { FZ } from '../viaje/formularios';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';
import { HOY } from '../viaje/hoy';
import { NTF } from '../viaje/notificaciones';
import { PAG } from '../viaje/pagos-y-plazos';
import { RCP } from '../viaje/plata-por-devolver';
import { PLT } from '../viaje/platos';
import { VJ } from '../viaje/preparar';
import { PRE } from '../viaje/presupuesto';
import { REV } from '../viaje/revision';
import { TRS } from '../viaje/traslados';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';
import { VIS } from '../viaje/vistas';

/* 10. Cuentas al volver */
export const CVU = {
  k: 'r7-volver',
  de(q, Q) {
    const ini = Q[0].f,
      fin = Q[Q.length - 1].f,
      G = HER.lee('gastos'),
      A = PRE.arma(q, G),
      T = [],
      id = (s) => (fin + '|' + s).slice(0, 190),
      en = (f) => f >= mas1(ini, -30) && f <= mas1(fin, 60);
    PAG.lee()
      .L.filter((p) => p.k === 'pago' && !p.ok && en(p.f))
      .sort(PAG.ord)
      .forEach((p) =>
        T.push({
          id: id('p' + p.id),
          i: '💳',
          t: 'Pago pendiente',
          d: p.t + (p.p ? ' · ' + R7.$(p.p.k) : ''),
          go: () => R5.ir('pagos'),
        }),
      );
    RCP.lee()
      .filter((r) => !r.ya)
      .forEach((r) => {
        const g = GAS.arma(r.m, r.cur);
        T.push({
          id: id('r' + r.id),
          i: '💰',
          t: 'Plata por recuperar',
          d: r.t + ' · ' + (g ? R7.$(g.k) : GAS.plata(r.m, r.cur)),
          go: () => RCP.abre(),
        });
      });
    if ((G.gente || []).length > 1)
      DIV.cuentas(DIV.saldos(G).P).forEach(([a, b, v]) =>
        T.push({
          id: id('d' + a + '>' + b + '|' + Math.round(R7.clp(v) / 1000)),
          i: '🤝',
          t: 'Cuenta del grupo',
          d: DIV.nom(G, a) + ' → ' + DIV.nom(G, b) + ' · ' + R7.$(R7.clp(v)),
          go: () =>
            R5.ir('gastos', () => {
              DIV.ab = true;
            }),
        }),
      );
    EFE.saldos(EFE.lee(), G.L)
      .filter((s) => s.q > 0 && s.c !== 'CLP')
      .forEach((s) => {
        const g = GAS.arma(s.q, s.c);
        T.push({
          id: id('e' + s.c + '|' + Math.round(s.q)),
          i: '💵',
          t: 'Efectivo que sobró',
          d: GAS.plata(s.q, s.c) + (g ? ' ≈ ' + R7.$(g.k) : ''),
          go: () => R5.ir('efectivo'),
        });
      });
    const RG = GRP.lista().filter((g) => !R5.lee(GRP.k).ok[g.key]),
      rep = RG.length;
    if (rep)
      T.push({
        id: id(
          'g' +
            RG.map((g) => g.key)
              .sort()
              .join('·'),
        ),
        i: '👯',
        t: 'Gastos repetidos por revisar',
        d: String(rep),
        go: () => GRP.abre(),
      });
    if (G.L.length)
      T.push({
        id: id('banco'),
        i: '🏦',
        t: 'Comparar tus gastos con la cartola del banco',
        d: '',
        go: () => BNK.abre(),
      });
    const C = GAS.C.map((c) => [c, G.L.filter((e) => e.cat === c).reduce((a, e) => a + e.k, 0)])
      .filter((c) => c[1] > 0)
      .sort((a, b) => b[1] - a[1]);
    return {
      T,
      C,
      fin,
      g: G.L.reduce((a, e) => a + e.k, 0),
      b: R7.clp(A.b),
      dia: G.L.filter(GDI.F).reduce((a, e) => a + e.k, 0) / Q.length,
    };
  },
  aviso(X) {
    if (!X.Q || !X.q || !X.fin) return [];
    const n = FZ.entre(X.fin, FZ.hoy());
    if (n < 1 || n > 7) return [];
    const V = R5.lee(CVU.k),
      id = X.fin + '|calla';
    if (V.ok[id]) return [];
    const L = CVU.de(X.q, X.Q).T.filter((t) => !V.ok[t.id]);
    if (!L.length) return [];
    return R7.av('v', '🧮', 'Cuentas por cerrar del viaje:', String(L.length), () => CVU.abre(), {
      b: ['No avisar más', () => R7.marca(CVU.k, id, 1, null, 'Aviso silenciado')],
    });
  },
  abre() {
    let ult = '';
    return R7.abre(
      'Cuentas al volver',
      'Cuánto costó el viaje y lo que queda por cerrar al volver a casa.',
      CVU.k,
      (P, pin) => {
        const o = CVU.de(P.q, P.Q),
          V = R5.lee(CVU.k),
          antes = FZ.hoy() <= o.fin,
          id = o.fin + '|calla',
          n = o.T.filter((t) => !V.ok[t.id]).length;
        const F = o.T.map((t) => {
          const ok = !!V.ok[t.id],
            c = h('input', {
              type: 'checkbox',
              checked: ok ? '' : null,
              'aria-label': t.t,
              on: {
                change: () => {
                  ult = ok ? '' : t.id;
                  R7.marca(CVU.k, t.id, !ok, pin);
                },
              },
            }),
            e = h(
              'div',
              { class: 'fzi' + (ok ? ' he' : '') },
              c,
              h(
                'div',
                { on: { click: () => c.click() } },
                h('b', null, HER.nt('span', t.i + ' '), h('span', null, t.t)),
                t.d ? HER.nt('small', t.d) : null,
              ),
              HER.btn('Abrir', t.go, 'ghost sm'),
            );
          if (ult === t.id) ACM6.pliega(e);
          return e;
        });
        ult = '';
        return [
          antes
            ? h('div', { class: 'r6avi' }, h('p', null, 'Tu viaje aún no termina. Estas cifras son parciales.'))
            : null,
          o.g
            ? h(
                'div',
                { class: 'fzt' },
                h('small', null, 'Total gastado'),
                HER.nt('strong', R7.$(o.g)),
                o.b
                  ? h(
                      'span',
                      null,
                      h('span', null, o.g > o.b ? 'Sobre el presupuesto:' : 'Bajo el presupuesto:'),
                      HER.nt('b', ' ' + R7.$m(Math.abs(o.g - o.b))),
                    )
                  : null,
              )
            : R5.vacio(
                '🧮',
                'No anotaste gastos',
                'Si anotas tus gastos, aquí verás el balance del viaje.',
                HER.btn('Abrir gastos', () => R5.ir('gastos'), 'ghost sm'),
              ),
          o.g
            ? h(
                'div',
                { class: 'r6cif' },
                R7.cif('Presupuesto total', R7.$m(o.b)),
                R7.cif('Gasto diario promedio', R7.$m(o.dia)),
              )
            : null,
          R7.tit('Por cerrar'),
          o.T.length
            ? n
              ? R5.lin('Pendientes:', n + ' / ' + o.T.length)
              : h('p', null, 'Todo cerrado. Buen viaje.')
            : h('p', { class: 'm' }, 'No hay pagos, devoluciones ni cuentas pendientes.'),
          o.T.length ? h('div', { class: 'fzl' }, ...F) : null,
          o.C.length ? R7.tit('Por categoría') : null,
          o.C.length ? h('div', { class: 'dzr' }, ...o.C.map(([c, v]) => DZ.fila(c, R7.$(v)))) : null,
          !antes && (n || V.ok[id])
            ? h('div', { class: 'links' }, R7.calla(CVU.k, id, !!V.ok[id], pin, 'No avisar más'))
            : null,
        ];
      },
      {
        f: 1,
        n: [
          R6.fuente(
            'lo que anotaste en este equipo y tu presupuesto del Atlas, que parte de los costos estimados de cada país, revisados el 29 de diciembre de 2026.',
          ),
          R7.cambio(),
          FZ.nota(
            'Marcar una tarea solo la cierra en esta lista. El gasto diario promedio deja fuera vuelos y alojamiento. Avisa durante los siete días siguientes al viaje.',
          ),
        ],
      },
    );
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarCVU() {
  {
    const F = [
      ['hdc', HDC, '🍽️', 'Hora de comer'],
      ['pry', PRY, '📈', '¿En cuánto termino?'],
      ['grp', GRP, '👯', 'Gastos repetidos'],
      ['rit', RIT, '🥵', 'Ritmo de tus días'],
      ['ptr', PTR, '🧳', 'Próximo traslado'],
      ['noc', NOC, '🛏️', 'Noches por resolver'],
      ['cns', CNS, '💡', 'Antes de cada parada'],
      ['gch', GCH, '⭐', 'Guardados que te faltan'],
      ['cvu', CVU, '🧮', 'Cuentas al volver'],
    ];
    F.forEach(([k, o]) => {
      AVI.M.push(o);
      NTF.A[k as any] = () => (o as any).abre();
    });
    VJ.propias.push(...R7.K.map((k) => 'atlas-' + k));
    /* los tramos se calculan antes, porque los avisos se arman sin esperar */
    const vi = AVI.viaje;
    AVI.viaje = async () => {
      const X: any = await vi();
      if (X.q && X.fin && X.Q && X.Q[0] && FZ.hoy() <= X.fin && FZ.hoy() >= mas1(X.Q[0].f, -8))
        try {
          await PTR.carga(X.q);
        } catch (e) {}
      return X;
    };
    const ab = AVI.abre;
    AVI.abre = function (...a) {
      const r = ab.apply(AVI, a),
        D_ = [...document.querySelectorAll('dialog[open]')].pop(),
        z: any = D_ && D_.querySelector('.fzk');
      if (z && !z.dataset.r7) {
        z.dataset.r7 = 1;
        z.append(
          ...F.map(([, o, i, n]) =>
            h('button', { type: 'button', on: { click: () => (o as any).abre() } }, HER.nt('i', i), h('span', null, n)),
          ),
        );
      }
      return r;
    };
    const ag = NTF.agenda;
    NTF.agenda = async (a, b) => {
      const o = await ag(a, b),
        p = (g, k, t, i, n, x, f) => {
          if (t >= a && t <= b) o.push({ g, k: 'r7' + k + '|' + t, t, i, n, x: x || '', f, s: 0 });
        };
      try {
        const X: any = await AVI.viaje();
        if (X.Q && X.q && X.fin) {
          const d0 = mas1(HER.iso(new Date(a)), -1),
            d1 = mas1(HER.iso(new Date(b)), 2),
            C = R5.lee(HDC.k),
            R = R5.lee(RIT.k),
            N = R5.lee(CNS.k),
            S_ = R5.lee(GCH.k),
            T = R5.lee(PTR.k);
          X.Q.filter((x) => x.f >= d0 && x.f <= d1).forEach((x) => {
            HDC.de(x, X.q, C).forEach((c) => {
              if (!c.ya && !c.g && c.en.length && !C.ok[c.key])
                p(
                  'via',
                  'c' + c.id,
                  FZ.mom(x.f, MNO.hm(c.a - 60)),
                  '🍽️',
                  c.sin,
                  MNO.hm(c.a) + '–' + MNO.hm(c.b),
                  'hdc',
                );
            });
            const r = RIT.de(x, X.q, R);
            if (r.pe && !R.ok[r.key])
              p('via', 'r', FZ.mom(mas1(x.f, -1), '18:00'), '🥵', 'Mañana tienes un día pesado:', R5.du(r.m), 'rit');
            const k = CNS.pend(x, X.q, N);
            if (k.length)
              p(
                'man',
                'k',
                FZ.mom(x.f, '08:00'),
                '💡',
                'Antes de salir hoy, revisa:',
                R7.mas(k, (e) => IDM.t(e.p.n)),
                'cns',
              );
            const s = GCH.ultimos({ ...X, x }, S_);
            if (s.length)
              p(
                'man',
                's',
                FZ.mom(x.f, '09:00'),
                '⭐',
                'Último día cerca de un lugar guardado:',
                R7.mas(s, (e) => R7.nom(e.p)),
                'gch',
              );
          });
          if (PTR.T && PTR.s === PTR.firma(X.q))
            PTR.T.filter((t) => t.f >= d0 && t.f <= d1)
              .map(PTR.de)
              .filter((t) => PTR.pide(t, T))
              .forEach((t) =>
                p(
                  'via',
                  't' + t.key,
                  FZ.mom(mas1(t.f, -1), '12:00'),
                  '🧳',
                  'Mañana cambias de ciudad y no hay traslado anotado:',
                  PTR.ruta(t),
                  'ptr',
                ),
              );
          const n = NOC.faltan(X.q).find((x) => FZ.mom(mas1(x.f, -1), '12:00') >= a);
          if (n)
            p(
              'via',
              'n',
              FZ.mom(mas1(n.f, -1), '12:00'),
              '🛏️',
              'Mañana en la noche no tienes alojamiento anotado',
              IDM.nom(n.c),
              'noc',
            );
          const W = R5.lee(CVU.k),
            t = FZ.mom(mas1(X.fin, 1), '10:00');
          if (t >= a && t <= b && !W.ok[X.fin + '|calla']) {
            const L = CVU.de(X.q, X.Q).T.filter((e) => !W.ok[e.id]);
            if (L.length) p('pla', 'v', t, '🧮', 'Cuentas por cerrar del viaje:', String(L.length), 'cvu');
          }
        }
      } catch (e) {
        console.error(e);
      }
      return o.sort((x, y) => x.t - y.t);
    };
    /* accesos desde las vistas que esta ronda amplía */
    const AC = {
      presupuesto: [PRE, [['📈 ¿En cuánto termino?', PRY]]],
      gastos: [GAS, [['👯 Gastos repetidos', GRP]]],
      traslados: [TRS, [['🧳 Próximo traslado', PTR]]],
      revision: [
        REV,
        [
          ['🥵 Ritmo de tus días', RIT],
          ['🛏️ Noches por resolver', NOC],
          ['⭐ Guardados que te faltan', GCH],
        ],
      ],
      buscar: [BUS, [['🛏️ Noches por resolver', NOC]]],
      platos: [PLT, [['🍽️ Hora de comer', HDC]]],
      resumen: [ALB, [['🧮 Cuentas al volver', CVU]]],
      hoy: [
        HOY,
        [
          ['💡 Antes de cada parada', CNS],
          ['🔀 Intercambiar dos días', ICD],
        ],
      ],
    };
    Object.entries(AC).forEach(([v, [M, L]]) => {
      const pi = (M as any).pinta;
      (M as any).pinta = async function (b, q, ...r) {
        const out = await pi.call(this, b, q, ...r);
        try {
          if (VIS.v !== v || !b || !q || !q.C.length || b.querySelector('[data-r7]')) return;
          const x = v === 'hoy' ? HER.dias(q)[HOY.k] : null,
            z = h(
              'div',
              { class: 'links', 'data-r7': 1, style: 'margin:0 0 14px' },
              ...(L as any).map(([t, o]) => HER.btn(t, () => (x ? o.abre(x.c, x.j) : o.abre()), 'ghost sm')),
            ),
            c = b.querySelector('.cab');
          if (c) c.after(z);
          else b.append(z);
        } catch (e) {
          console.error(e);
        }
        return out;
      };
    });
  }
}
