import { ACM5 } from '../animaciones/copiloto-6';
import { DES } from '../animaciones/deshacer';
import { MOV } from '../animaciones/movimiento';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { IT } from '../pantallas/mi-viaje';
import { AGE } from '../viaje/agenda';
import { ARM } from '../viaje/armar-viaje';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HOY } from '../viaje/hoy';
import { RUD } from '../viaje/ruta-del-dia';
import { TRI } from '../viaje/varios-viajes';
import { DZ } from '../viaje/ventana';

/* 1. Ordenar mi día: amplía «Ordenar por cercanía» (ARM) y el orden corto de «Ruta del día» (RUD) */
export const ODI: any = {
  k: 'r6-orden',
  /* lo del día: lugares en orden, con las horas en secuencia */
  base(c, d, j) {
    const H = HER.lee('hechos'),
      hr = AGE.lee().hr[c] || {},
      L = IT.dias(c, d)[j].map((id) => ({
        id,
        p: d.places.find((p) => p.id === id),
        h: hr[id] || '',
        he: !!H[c + '|' + id],
      })),
      K = L.map((x, i) => (x.h ? i : -1)).filter((i) => i >= 0),
      S_ = K.map((i) => L[i]).sort((a, b) => (a.h < b.h ? -1 : a.h > b.h ? 1 : 0));
    K.forEach((i, n) => (L[i] = S_[n]));
    return L;
  },
  km(L) {
    return RUD.largo(L.map((x) => x.p).filter((p) => p.lat != null));
  },
  /* busca el orden más corto. Cada lugar solo puede ir a un puesto de su grupo (g); sin grupo, queda fijo.
     Los puestos con hora conservan su hora y cada tramo entre planes fijos conserva su cantidad de paradas */
  busca(L) {
    const n = L.length,
      D_ = L.map((a) => L.map((b) => RUD.km(a.p, b.p) || 0)),
      con = L.map((x) => x.p.lat != null),
      lar = (A) => {
        let s = 0,
          u = -1;
        for (const i of A) {
          if (!con[i]) continue;
          if (u >= 0) s += D_[u][i];
          u = i;
        }
        return s;
      };
    let A = [...L.keys()],
      best = lar(A);
    const G = {};
    L.forEach((x, i) => {
      if (x.g) (G[x.g] = G[x.g] || []).push(i);
    });
    const M = Object.values(G).filter((g) => (g as any).length > 1);
    if (!M.length) return L;
    const ix = new Map(L.map((x, i) => [x.p, i]));
    if (M.length === 1 && (M[0] as any).length === n && n < 8)
      return ARM.ruta(L.map((x) => x.p)).L.map((p) => L[ix.get(p) as any]);
    if (M.length === 1 && (M[0] as any).length === n - 1 && !L[0].g && n <= 8) {
      const r = RUD.corto(L.map((x) => x.p));
      if (r) return r.P.map((p) => L[ix.get(p) as any]);
    }
    const fac = (m) => (m < 2 ? 1 : m * fac(m - 1));
    if ((M.reduce((s, g) => (s as any) * fac((g as any).length), 1) as any) <= (50000 as any)) {
      /* exacto: se llena puesto por puesto y se corta lo que ya es más largo */
      const B = [],
        lib = M.map((g) => (g as any).slice()),
        de = new Map();
      M.forEach((g, q) => (g as any).forEach((i) => de.set(i, q)));
      let R = A.slice();
      const va = (i, s, u) => {
        if (s >= best - 1e-9) return;
        if (i === n) {
          best = s;
          R = B.slice();
          return;
        }
        const pon = (v) => {
          B[i] = v;
          va(i + 1, s + (con[v] && u >= 0 ? D_[u][v] : 0), con[v] ? v : u);
        };
        if (!de.has(i)) return pon(i);
        const F = lib[de.get(i)];
        for (let z = 0; z < F.length; z++) {
          const v = F.splice(z, 1)[0];
          pon(v);
          F.splice(z, 0, v);
        }
      };
      va(0, 0, -1);
      A = R;
    } else {
      /* con muchos lugares: mejoras por intercambio y por inversión de tramos */
      for (let it = 0, mej = true; mej && it < 30; it++) {
        mej = false;
        for (const g of M)
          for (let a = 0; a < (g as any).length; a++)
            for (let b = a + 1; b < (g as any).length; b++) {
              const V = (g as any).map((i) => A[i]);
              for (const W of [
                V.map((v, z) => (z === a ? V[b] : z === b ? V[a] : v)),
                V.slice(0, a).concat(V.slice(a, b + 1).reverse(), V.slice(b + 1)),
              ]) {
                const B = A.slice();
                (g as any).forEach((i, z) => (B[i] = W[z]));
                const s = lar(B);
                if (s < best - 1e-9) {
                  best = s;
                  A = B;
                  mej = true;
                  break;
                }
              }
            }
      }
    }
    return A.map((i) => L[i]);
  },
  plan(c, d, j, lib, uno) {
    const L = ODI.base(c, d, j).map((x, i) => {
        const suelta = x.h && lib.has(x.id),
          fijo = x.p.lat == null || x.he || (x.h && !suelta) || (uno && i === 0);
        return { ...x, i, g: fijo ? '' : x.h ? 'h' : 'l' };
      }),
      N = ODI.busca(L).map((x, i) => ({ ...x, h: L[i].h, h0: x.h })),
      a = ODI.km(L),
      b = ODI.km(N),
      ok = a - b >= Math.max(0.05, a * 0.01);
    return { L, N: ok ? N : L, a, b: ok ? b : a, ok, mov: L.filter((x) => x.g).length };
  },
  /* cambia solo ese día; los demás quedan tal como estaban guardados */
  pon(c, d, j, ids, hrs) {
    if (Object.keys(hrs).length) {
      const V = AGE.lee();
      V.hr[c] = Object.assign(V.hr[c] || {}, hrs);
      if (!AGE.graba(V)) return false;
    }
    const raw = IT.crudo(c).map((x) => x.slice()),
      vis = new Set(IT.dias(c, d)[j]);
    while (raw.length <= j) raw.push([]);
    let n = 0;
    const visto = new Set();
    raw[j] = raw[j].map((id) => (vis.has(id) && !visto.has(id) && visto.add(id) ? ids[n++] : id));
    IT.guarda(c, raw);
    R5.refresca();
    return true;
  },
  firma: (c, d, j) =>
    TRI.lee().act +
    '#' +
    (PLAN.ini || '') +
    '#' +
    IT.dias(c, d)
      [j].map((id) => id + '@' + AGE.hora(c, id))
      .join(),
  /* el último cambio de cada día, para poder deshacerlo también después */
  previo(c, d, j) {
    const u = R5.lee(ODI.k).op[c + '|' + j];
    if (
      !u ||
      !Array.isArray(u.ids) ||
      u.f !== ODI.firma(c, d, j) ||
      u.ids.slice().sort().join() !== IT.dias(c, d)[j].slice().sort().join()
    )
      return null;
    const hrs = Object.fromEntries(
      Object.entries(u.hrs && typeof u.hrs === 'object' ? u.hrs : {}).filter(
        ([id, t]) => u.ids.includes(id) && AGE.RE.test(t as any),
      ),
    );
    return { ids: u.ids, hrs };
  },
  deshace(c, d, j) {
    const u = ODI.previo(c, d, j);
    if (!u) return false;
    if (!ODI.pon(c, d, j, u.ids, u.hrs)) return false;
    R5.op(ODI.k, c + '|' + j, null);
    return true;
  },
  aplica(c, d, j, R) {
    const antes = IT.dias(c, d)[j],
      hrs = {},
      vie = {};
    R.N.forEach((x) => {
      if (x.h !== x.h0) {
        hrs[x.id] = x.h;
        vie[x.id] = x.h0;
      }
    });
    if (
      !ODI.pon(
        c,
        d,
        j,
        R.N.map((x) => x.id),
        hrs,
      )
    )
      return false;
    R5.op(ODI.k, c + '|' + j, { ids: antes, hrs: vie, f: ODI.firma(c, d, j) });
    return true;
  },
  async abre(c0?, j0?) {
    let P;
    try {
      P = await PSD.hoy();
    } catch (e) {
      toast('No se pudo cargar. Revisa tu conexión.');
      return;
    }
    const t = 'Ordenar mi día',
      intro = h(
        'p',
        { class: 'm' },
        'Propone un orden sugerido para recorrer menos en línea recta. No es una ruta óptima. Los planes con hora fija se quedan donde están.',
      );
    if (!P.Q.length)
      return R6.dia(
        t,
        '',
        intro,
        R5.vacio(
          '🗺️',
          'Primero arma tu viaje',
          'Esta ayuda usa lo que ya guardaste en tu plan.',
          HER.btn('Ir al plan', () => R5.ir('plan')),
        ),
        R6.pie(),
      );
    const Q = P.Q.filter((x) => IT.dias(x.c, P.q.D[x.c])[x.j].length >= 2);
    if (!Q.length)
      return R6.dia(
        t,
        '',
        intro,
        R5.vacio(
          '🧭',
          'Faltan lugares en tus días',
          'Pon al menos dos lugares en un mismo día de tu plan.',
          HER.btn('Ir al plan', () => R5.ir('plan')),
        ),
        R6.pie(),
      );
    const hoy = FZ.hoy(),
      n = (x) => IT.dias(x.c, P.q.D[x.c])[x.j].length;
    let i = Q.findIndex((x) => x.c === c0 && x.j === j0);
    if (i < 0) i = Q.findIndex((x) => (!x.f || x.f >= hoy) && n(x) >= 3);
    if (i < 0) i = 0;
    let lib = new Set(),
      uno = false,
      ver = true;
    const out = h('div'),
      pin = (anim?) => {
        const x = Q[i],
          c = x.c,
          d = P.q.D[c],
          R = ODI.plan(c, d, x.j, lib, uno),
          prev = R.ok && ver,
          A = prev ? R.N : R.L,
          u = ODI.previo(c, d, x.j),
          pos = new Map(
            [...out.querySelectorAll('li[data-id]')].map((e) => [
              e.dataset.id,
              [e.getBoundingClientRect().top, +e.dataset.n],
            ]),
          );
        const pt = (y) => ({ id: y.id, lat: y.p.lat, lng: y.p.lng, num: A.indexOf(y) + 1, cl: y.g ? '' : 'fi' }),
          M = R6.esquema(A.map(pt), { antes: prev ? R.L.map(pt) : null });
        /* actividades y reservas con hora: se muestran en su lugar y no se mueven */
        const X = HOY.lista(x, P.q).filter((y) => !y.p && y.h),
          F = [];
        let e = 0;
        const ext = (y) =>
          h(
            'li',
            { class: 'ext' },
            h('i', { class: 'r6n fi', 'aria-hidden': 'true' }, '🔒'),
            h(
              'div',
              null,
              R5.nom(y),
              h('small', null, HER.nt('span', y.h), h('span', null, y.r ? 'Reserva fija' : 'Actividad fija')),
            ),
            h('span'),
          );
        A.forEach((y, k) => {
          if (y.h) while (e < X.length && X[e].h < y.h) F.push(ext(X[e++]));
          const puede = y.h && !y.he && y.p.lat != null,
            num = h('span', { 'data-nt': true }, document.createTextNode(String(k + 1)));
          F.push(
            h(
              'li',
              { 'data-id': y.id, 'data-n': k + 1 },
              h('i', { class: 'r6n' + (y.g ? '' : ' fi') }, num),
              h(
                'div',
                null,
                R5.lug(y.p),
                h(
                  'small',
                  null,
                  y.h ? HER.nt('span', y.h) : null,
                  y.he
                    ? h('span', null, 'Ya hecho')
                    : y.p.lat == null
                      ? h('span', null, 'Sin ubicación: no se mueve')
                      : y.h
                        ? h('span', null, y.g ? 'Hora flexible' : 'Hora fija')
                        : !y.g
                          ? h('span', null, 'Punto de partida')
                          : null,
                  prev && y.i !== k ? h('span', null, 'Antes era la ' + (y.i + 1)) : null,
                  R6.mapa(y.p.q || y.p.n),
                ),
              ),
              puede
                ? h(
                    'button',
                    {
                      type: 'button',
                      class: 'r6lock',
                      'aria-pressed': !lib.has(y.id),
                      'aria-label': 'Mantener fija esta hora',
                      title: 'Mantener fija esta hora',
                      on: {
                        click: () => {
                          lib.has(y.id) ? lib.delete(y.id) : lib.add(y.id);
                          ver = true;
                          pin(1);
                        },
                      },
                    },
                    lib.has(y.id) ? '🔓' : '🔒',
                  )
                : h('span'),
            ),
          );
        });
        while (e < X.length) F.push(ext(X[e++]));
        const cif = (a, b, cl?) => h('div', { class: cl || null }, h('span', null, a), HER.nt('b', b)),
          des = () => {
            if (ODI.deshace(c, d, x.j)) {
              DES.oculta();
              ver = false;
              pin(1);
            }
          },
          hayH = R.L.some((y) => y.h && !y.he),
          ch = h('input', {
            type: 'checkbox',
            checked: uno ? '' : null,
            on: {
              change: (ev) => {
                uno = ev.target.checked;
                ver = true;
                pin(1);
              },
            },
          });
        out.replaceChildren(
          ...[
            u
              ? h(
                  'div',
                  { class: 'r6avi', role: 'status' },
                  h('p', null, 'Aplicaste un orden nuevo a este día.'),
                  h('div', { class: 'links', style: 'margin:8px 0 0' }, HER.btn('Deshacer el cambio', des, 'ghost sm')),
                )
              : null,
            R.ok
              ? h(
                  'div',
                  { class: 'r6cif' },
                  cif('Ahora', RUD.fkm(R.a)),
                  cif('Con el orden nuevo', RUD.fkm(R.b)),
                  cif('Te ahorras', RUD.fkm(R.a - R.b), 'bien'),
                )
              : h(
                  'div',
                  { class: 'r6avi', role: 'status' },
                  h(
                    'p',
                    null,
                    R.mov < 2
                      ? 'No hay suficientes paradas libres para reordenar.'
                      : 'Este orden ya es de los más cortos.',
                  ),
                  h('p', null, h('span', null, 'Recorrido actual:'), HER.nt('b', ' ' + RUD.fkm(R.a))),
                ),
            R.ok
              ? h(
                  'div',
                  { class: 'r6cab' },
                  DZ.gr(
                    'Qué orden mirar',
                    [
                      [false, 'Orden actual'],
                      [true, 'Orden nuevo'],
                    ],
                    ver,
                    (v) => {
                      ver = v;
                      pin(1);
                    },
                  ),
                  HER.btn('Aplicar el orden nuevo', () => {
                    if (!ODI.aplica(c, d, x.j, R)) return;
                    lib = new Set();
                    pin(0);
                    const z = out.querySelector('.r6avi button');
                    if (z) z.focus({ preventScroll: true });
                  }),
                )
              : null,
            h(
              'div',
              { class: 'r6dos' },
              M ? M.e : h('div'),
              h(
                'div',
                null,
                h('ol', { class: 'r6lis' }, ...F),
                R.L[0].h || R.L[0].he
                  ? null
                  : h('label', { class: 'trc' }, ch, h('span', null, 'Empezar por la misma parada')),
                hayH
                  ? FZ.nota(
                      'Toca el candado de un lugar si su hora es flexible. Los lugares flexibles intercambian sus horas entre ellos.',
                    )
                  : null,
              ),
            ),
          ].filter(Boolean),
        );
        if (anim) {
          F.forEach((f, k) => {
            const a = pos.get(f.dataset.id);
            if (!a) return;
            ACM5.mueve(f, a[0] - f.getBoundingClientRect().top);
            ACM5.numero(f.querySelector('.r6n>span'), a[1], +f.dataset.n, k);
          });
          if (M) {
            ACM5.ruta(M.r);
            M.T.forEach(([p, tx], k) => {
              const a = pos.get(p.id);
              if (a && !MOV.quieto() && a[1] !== p.num)
                ACM5.an(
                  tx,
                  [{ opacity: 0 }, { opacity: 1 }],
                  { duration: 400, delay: 200 + k * 60, fill: 'backwards' },
                  'numero',
                );
            });
          }
        } else if (prev && M) {
          /* al abrir, primero se ve el orden actual y enseguida el cambio */
          if (!MOV.quieto() && anim === undefined) {
            ver = false;
            pin(0);
            clearTimeout(ODI.tm);
            ODI.tm = setTimeout(() => {
              if (dl.open && !ver && Q[i] === x) {
                ver = true;
                pin(1);
              }
            }, 700);
          }
        }
      };
    const sel = R5.dias(Q, i, (v) => {
      clearTimeout(ODI.tm);
      i = v;
      lib = new Set();
      ver = true;
      out.replaceChildren();
      pin();
    });
    out.addEventListener('click', () => clearTimeout(ODI.tm), true);
    const dl = R6.dia(
      t,
      '',
      intro,
      sel,
      out,
      FZ.nota(
        'Distancias en línea recta entre los puntos del Atlas. Cada tramo entre planes fijos conserva su cantidad de paradas. Revisa los horarios de apertura antes de ir.',
      ),
      R6.pie(() => Q[i].c),
    );
    dl.addEventListener('close', () => clearTimeout(ODI.tm));
    pin();
    return dl;
  },
};
