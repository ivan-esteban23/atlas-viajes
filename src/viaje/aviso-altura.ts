import { MCL } from '../funciones/mi-coleccion';
import { SDP } from '../funciones/subir-de-a-poco';
import { h } from '../nucleo/dom';
import { AVI } from './avisos';
import { R10 } from './ayudas-ronda-10';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { R9L } from './llevar-a-otro-equipo';
import { VJ } from './preparar';
import { TRI } from './varios-viajes';

/* aviso único: altura que sube demasiado rápido */
export const R10A = {
  firma: (V) =>
    V.L.map((x) => x.n + ':' + x.a)
      .join('|')
      .slice(0, 2000),
  /* con el viaje terminado ya no avisa */
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const V = R10.lee(SDP.k),
      A = SDP.avisos(V.L);
    if (!A.length || R10.lee('r10-avisos').ok === R10A.firma(V)) return [];
    return [
      {
        k: 'r10alt',
        i: '⛰️',
        n: [h('span', null, 'La altura de tus noches sube rápido'), HER.nt('span', ': ' + A[0].n)],
        b: ['Abrir', () => SDP.abre()],
        go: () => SDP.abre(),
        u: 1,
      },
    ];
  },
  calla() {
    R10.gr('r10-avisos', { ok: R10A.firma(R10.lee(SDP.k)) });
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarR10A() {
  /* Llevar a otro equipo: suma los datos de esta fase y omite viajes borrados */
  {
    const arma = R9L.arma,
      une = R9L.une,
      abre = R9L.abre;
    R9L.arma = async function () {
      const j = await arma();
      const vi = new Set(TRI.lee().L.map((x) => x.id));
      R10.K.forEach((k) => {
        const v: any = R10.todo(k);
        if (v.T) v.T = Object.fromEntries(Object.entries(v.T).filter(([i]) => vi.has(i)));
        j.datos[k] = v;
      });
      j.atlas = 'r10';
      return j;
    };
    R9L.une = async function (j) {
      if (j && j.atlas === 'r10') {
        const r = await une({ ...j, atlas: 'r9' }),
          W = TRI.lee(),
          vi = new Set(W.L.map((x) => x.id)),
          D_ = R10.obj(j.datos);
        let n = 0,
          f = 0;
        const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b),
          tope = { 'r10-islas': 12, 'r10-altura': 30 };
        for (const k of R10.K) {
          if (D_[k] == null || k === 'r10-avisos') continue;
          const nada = R10.sano(k, {}),
            A: any = R10.todo(k),
            n0 = n;
          if (!R10.VIA.includes(k)) {
            const v = R10.sano(k, D_[k]);
            if (k === MCL.k) {
              [
                ['mas', 'menos'],
                ['menos', 'mas'],
              ].forEach(([a, b]) =>
                Object.keys(v[a]).forEach((id) => {
                  if (!A[a][id] && !A[b][id]) {
                    A[a][id] = 1;
                    n++;
                  }
                }),
              );
              if (n > n0 && !HER.graba(k, A)) throw new Error('espacio');
            } else if (igual(A, nada) && !igual(v, nada)) {
              if (!HER.graba(k, v)) throw new Error('espacio');
              n++;
            }
            continue;
          }
          /* lo de aquí manda: un viaje sin datos los recibe; en las listas se suma lo que falta */
          Object.entries(R10.viajes(k, D_[k]).T).forEach(([i, v]) => {
            if (igual(v, nada)) return;
            const t = vi.has(i) ? i : W.act,
              a = A.T[t];
            if (!a || igual(a, nada)) {
              A.T[t] = v;
              n++;
              return;
            }
            if (a.L) {
              const ya = new Set(a.L.map((x) => x.id));
              v.L.forEach((x) => {
                if (ya.has(x.id)) return;
                if (a.L.length >= tope[k]) {
                  f++;
                  return;
                }
                a.L.push(x);
                n++;
              });
            }
          });
          if (n > n0 && !HER.graba(k, A)) throw new Error('espacio');
        }
        AVI.re();
        return { n: r.n + n, f: r.f + f };
      }
      return une(j);
    };
    R9L.abre = function (pin) {
      const d = abre(pin);
      const p = d.querySelector('p.m');
      if (p)
        p.append(
          document.createTextNode(' '),
          h(
            'span',
            null,
            'También lleva lo de esta fase: viaje que calza, ciudad, playa, mar, islas, altura, caminata, desierto, estrellas y colección.',
          ),
        );
      return d;
    };
  }
  VJ.propias.push(...R10.K.map((k) => 'atlas-' + k));
  AVI.M.push(R10A);
}
