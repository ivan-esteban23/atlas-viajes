import { ACM6 } from '../animaciones/copiloto-7';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { mesesDe } from '../nucleo/meses';
import { AGE } from '../viaje/agenda';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R7 } from '../viaje/ayudas-ronda-7';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HRR } from '../viaje/horario-del-dia';
import { mas1 } from '../viaje/utiles';

/* 7. Antes de cada parada: consejos prácticos y época */
export const CNS = {
  k: 'r7-consejos',
  F: /^(Reserva|Cómo llegar|Entrada|Reglas|Horarios|Horarios y precios|Horario|Cierre|Tiempo|Equipo|Consejo|Permisos)$/,
  RE: /reserv|anticip|antelaci|temprano|madrug|amanecer|atardecer|evita|lleva|efectivo|cierr|cerrad|entrada|permiso|cubr|hombro|rodilla|zapat|calzado|fila|multitud|cuidado|ojo con|conviene|solo se|únicamente|unicamente|no se permite|prohib/i,
  de(x, q) {
    const d = q.D[x.c],
      H = HER.lee('hechos'),
      m = x.f ? +x.f.slice(5, 7) - 1 : -1,
      e = m < 0 ? null : (d.est || []).find((e) => mesesDe(e.m).includes(m));
    return {
      e,
      L: R7.lugares(x, q)
        .filter((p) => !p.mio && !H[x.c + '|' + p.id])
        .map((p) => {
          const F = (p.facts || []).filter((f) => CNS.F.test(f[0])),
            tip = !!p.note && CNS.RE.test(p.note),
            E = Object.values(p.est || {}),
            fuera = !!e && !!p.est && p.est[e.k] <= 1 && Math.max(...(E as any)) >= 2;
          return {
            p,
            F,
            tip,
            fuera,
            u: p.unc || [],
            pr:
              tip ||
              F.some(
                (f) => /^(Reserva|Reglas|Cierre|Equipo|Consejo|Permisos)$/.test(f[0]) && !/^no hace falta/i.test(f[1]),
              ),
            key: x.c + '|' + p.id + '|' + (x.f || x.j),
          };
        })
        .filter((o) => o.pr || o.fuera || o.u.length || o.p.note),
    };
  },
  pend(x, q, V) {
    return CNS.de(x, q).L.filter((o) => {
      if (!o.pr || V.ok[o.key]) return false;
      const t = x.f === FZ.hoy() && AGE.hora(x.c, o.p.id);
      return !t || HRR.min(t) > R5.ahora();
    });
  },
  aviso(X) {
    if (!X.Q || !X.q) return [];
    const n = R5.ahora(),
      hoy = FZ.hoy(),
      V = R5.lee(CNS.k);
    if (n < 7 * 60) return [];
    for (const f of n < 12 * 60 ? [hoy] : n >= 17 * 60 ? [mas1(hoy, 1)] : []) {
      const x = X.Q.find((y) => y.f === f),
        L = x ? CNS.pend(x, X.q, V) : [];
      if (L.length)
        return R7.av(
          'k',
          '💡',
          f === hoy ? 'Antes de salir hoy, revisa:' : 'Para mañana, revisa:',
          R7.mas(L, (o) => IDM.t(o.p.n)),
          () => CNS.abre(x.c, x.j),
          {
            b: [
              'Ya lo leí',
              () =>
                R7.marca(
                  CNS.k,
                  L.map((o) => o.key),
                  1,
                  null,
                  'Aviso silenciado',
                ),
            ],
          },
        );
    }
    return [];
  },
  abre(c0?, j0?) {
    let i = null;
    return R7.abre(
      'Antes de cada parada',
      'Los consejos, horarios y la época que traen las fichas de los lugares de tu día.',
      CNS.k,
      (P, pin, pon) => {
        if (i == null) {
          i = c0 ? P.Q.findIndex((x) => x.c === c0 && x.j === j0) : -1;
          if (i < 0) {
            i = R7.ini(P);
            if (!CNS.de(P.Q[i], P.q).L.length) {
              const j = P.Q.findIndex((x, n) => n > i && CNS.de(x, P.q).L.length);
              if (j >= 0) i = j;
            }
          }
        }
        const x = P.Q[i],
          V = R5.lee(CNS.k),
          { e, L } = CNS.de(x, P.q),
          T = [];
        pon(x.c, x.f);
        L.sort(
          (a, b) =>
            (!!V.ok[a.key] as any) - (!!V.ok[b.key] as any) || b.pr - a.pr || (b.fuera as any) - (a.fuera as any),
        );
        const C = L.map((o) => {
          const p = o.p,
            ok = !!V.ok[o.key],
            G = [
              o.pr ? R5.et('Consejo práctico') : null,
              o.fuera ? R5.et('Fuera de su mejor época', 'ojo') : null,
              o.u.length ? R5.et('Sin confirmar', 'ojo') : null,
            ].filter(Boolean);
          T.push(...G);
          return h(
            'div',
            { class: 'r5c' + (ok ? ' apagada' : '') },
            h('div', { class: 'r5h' }, h('b', null, p.n), ok ? R5.et('Leído', 'bien') : null),
            G.length ? h('div', { class: 'r7tag' }, ...G) : null,
            p.note ? h('p', null, p.note) : null,
            ...o.F.map(([a, b]) => h('p', { class: 'm' }, h('b', null, a), HER.nt('span', ': '), h('span', null, b))),
            ...o.u.map((u) => h('p', { class: 'm' }, u)),
            o.fuera && p.mejor ? h('p', { class: 'm' }, 'Mejor época: ' + p.mejor) : null,
            p.src && /^https:\/\//.test(p.src[1])
              ? h(
                  'p',
                  { class: 'nota2' },
                  h('span', null, 'Fuente:'),
                  HER.nt('span', ' '),
                  h('a', { class: 'lnk r7src', href: p.src[1], target: '_blank', rel: 'noopener' }, p.src[0]),
                )
              : null,
            h(
              'div',
              { class: 'links' },
              HER.btn(
                ok ? 'Quitar marca' : 'Ya lo leí',
                () => R7.marca(CNS.k, o.key, !ok, pin),
                ok ? 'ghost sm' : 'sm',
              ),
              HER.btn('Abrir ficha', () => R7.ficha(x.c, p.id), 'ghost sm'),
              R7.mapa(p),
            ),
          );
        });
        if (ACM6.nuevo('k', i)) ACM6.gira(T);
        return [
          R5.dias(P.Q, i, (v) => {
            i = v;
            pin();
          }),
          e && e.j && e.j[1]
            ? h(
                'div',
                { class: 'r6avi' },
                h('p', null, h('b', null, e.n), HER.nt('span', ' · '), h('span', null, e.j[1])),
              )
            : null,
          ...(C.length
            ? C
            : [
                R5.vacio(
                  '💡',
                  'No hay consejos para este día',
                  'Aquí aparecen los lugares del Atlas que pusiste en el día y aún no marcas como hechos.',
                ),
              ]),
        ];
      },
      {
        n: [
          R7.fuente(),
          FZ.nota(
            'Los horarios y las condiciones pueden cambiar: confírmalos antes de ir. Avisa en la mañana por lo de hoy y desde las 17:00 por lo de mañana, solo si hay un consejo práctico.',
          ),
        ],
      },
    );
  },
};
