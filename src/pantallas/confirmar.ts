import { byCode } from '../datos/paises';
import { getG } from '../nucleo/datos-pais';
import { $ } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { go } from '../nucleo/navegacion';
import { plain } from '../nucleo/texto';
import { actualiza } from '../nucleo/vista';
import { gpOpen } from './buscador';
import { LLN } from './cuando';

/* por confirmar: lo pinta componentes/Confirmar.tsx, agrupado por país y de a partes */
export const porConfirmar = { todos: [], vistos: [], limite: 60 };

export async function renderConf() {
  const P = porConfirmar;
  P.todos = await pendItems();
  P.vistos = P.todos.filter((i) => (!CF.t || i.t === CF.t) && (!CF.c || i.c === CF.c) && (!CF.s || i.s === CF.s));
  actualiza('confirmar');
  $('cfC').value = CF.c;
}

export function filtraConf(x: Partial<typeof CF>) {
  Object.assign(CF, x);
  porConfirmar.limite = 60;
  renderConf();
}

export function masConf() {
  porConfirmar.limite += 100;
  renderConf();
}

/* contadores de la portada, Comer, Dormir y el pie; vacíos mientras se cuentan */
export let pendientes = null;

export async function cfBadge() {
  const c = S.c;
  pendientes = null;
  actualiza('pendientes');
  const L = await pendItems();
  if (S.c === c) {
    pendientes = L;
    actualiza('pendientes');
  }
}

/* por confirmar: se arma solo desde G.json (guía) y C.json (generado por build_confirmar.py) */
export let CJ = null;

export const CF = { t: '', c: '', s: '' };

export const CTY = [
  ['visa', 'Visa'],
  ['enchufe', 'Enchufe'],
  ['sim', 'eSIM'],
  ['salud', 'Salud'],
  ['seguro', 'Seguro'],
  ['restaurante', 'Restaurantes'],
  ['alojamiento', 'Alojamientos'],
  ['lugar', 'Lugares'],
  ['ubic', 'Ubicación'],
];

export async function getC() {
  try {
    if (CJ === null) {
      const r = await fetch('data/C.json');
      CJ = r.ok ? await r.json() : {};
    }
  } catch (e) {
    CJ = {};
  }
  return CJ;
}

export async function pendItems() {
  const G = await getG(),
    C = await getC(),
    out = [];
  for (const c of Object.keys(byCode)) {
    const g = G[c] || {};
    for (const [k, l] of LLN) {
      const s = g[k];
      if (!s || !s.t) {
        if (G[c])
          out.push({ c, t: k, s: 'sin', n: l, why: 'Sin dato: no hay una fuente leída para este país.', ln: [] });
        continue;
      }
      if (s.ok === false)
        out.push({
          c,
          t: k,
          s: 'conf',
          n: l,
          why:
            k === 'sim' && IDM.l !== 'es' && /precio referencial/.test(s.t)
              ? 'Precio referencial: puede haber cambiado. Revisa el detalle en la guía del país.'
              : plain(s.t)
                  .replace(/ +([,.;:])(?=\s|$)/g, '$1')
                  .slice(0, 260),
          ln: [...(s.f || []).filter((f) => f.c !== false), ...(s.rev || [])]
            .filter((f) => f.u && /^https:/.test(f.u))
            .slice(0, 4),
        });
    }
    const x = C[c];
    if (!x) continue;
    (x.r || []).forEach((i) =>
      out.push({ c, t: 'restaurante', s: 'conf', n: i[0] + (i[1] ? ' · ' + i[1] : ''), why: i[2], ln: [] }),
    );
    (x.a || []).forEach((i) =>
      out.push({ c, t: 'alojamiento', s: 'conf', n: i[0] + (i[1] ? ' · ' + i[1] : ''), why: i[2], ln: [] }),
    );
    (x.l || []).forEach((i) => out.push({ c, t: 'lugar', s: 'conf', n: i[0], why: i[1], ln: [] }));
    if (x.x)
      out.push({
        c,
        t: 'ubic',
        s: 'conf',
        n: x.x + (x.x === 1 ? ' lugar' : ' lugares'),
        why: 'Ubicación aproximada o punto representativo de un área o ruta: el pin y la ruta de Maps pueden quedar lejos del sitio exacto. Confírmalo en Google Maps antes de ir.',
        ln: [],
      });
  }
  return out;
}

export function openConf(c, t) {
  CF.c = c || '';
  CF.t = t || '';
  CF.s = '';
  porConfirmar.limite = 60;
  go('confirmar');
}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarOpenConf() {
  $('hExp').onclick = (e) => {
    e.preventDefault();
    $('s-explorar').scrollIntoView({ block: 'start' });
  };
  $('mBuscar').onclick = gpOpen;
}
