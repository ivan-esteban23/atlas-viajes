import { AMB } from '../animaciones/ambiente';
import { MAN } from '../datos/paises';
import { RNOM } from '../nucleo/apariencia';
import { getG } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { D, PL, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MCH, mesesDe } from '../nucleo/meses';
import { go } from '../nucleo/navegacion';
import { clean, norm } from '../nucleo/texto';
import { actualiza } from '../nucleo/vista';
import { renderExplore } from './explorar';

/* salud sin la parte que solo sirve con pasaporte chileno; la usa la guía de visas */
export const LLO = {
  salud(t, c) {
    const k = 'salud:' + c;
    if (IDM.x(k)) return [h('p', null, document.createTextNode(IDM.x(k)))];
    const d = h('div');
    d.innerHTML = MCH(clean(t.replace(/; Chile no figura/g, '')));
    return [d];
  },
};

/* cuando */
export const RCACHE = {},
  RSLUG = (r) =>
    ({
      Asia: 'asia',
      Norteamérica: 'norteamerica',
      Oceanía: 'oceania',
      África: 'africa',
      Centroamérica: 'centroamerica',
      Caribe: 'caribe',
      Sudamérica: 'sudamerica',
    })[r] || 'europa';

export function verEst(k) {
  S.est = S.estT = k;
  S.grupo = '';
  S.q = '';
  $('q').value = '';
  renderExplore();
  go('explorar');
}

/* consejos de «Antes de viajar» y guías de otras webs: los pinta componentes/Cuando.tsx */
type Parte = {
  titulo: string;
  abierto: boolean;
  html?: string;
  lista?: string[];
  /* ya está en el idioma de la página: no se toca */ traducida?: boolean;
};
export const antes: { titulo: string; oculto: boolean; falla: boolean; partes: Parte[]; guias: any[] } = {
  titulo: 'Antes de viajar',
  oculto: false,
  falla: false,
  partes: [],
  guias: [],
};

const ponAntes = (x: Partial<typeof antes>) => {
  Object.assign(antes, x);
  actualiza('antes');
};

/* consejos y guías de cada región (data/R-<región>.json) */
async function region(s) {
  if (!RCACHE[s]) {
    const r = await fetch('data/R-' + s + '.json');
    if (!r.ok) throw 0;
    RCACHE[s] = await r.json();
  }
  return RCACHE[s];
}

async function antesGeneral(s) {
  const c = S.c,
    t = IDM.x('tips:' + c);
  ponAntes(
    t
      ? {
          titulo: 'Antes de viajar a ' + D.meta.name,
          partes: [{ titulo: 'Consejos para la llegada', abierto: true, lista: t.split('¶'), traducida: true }],
        }
      : { oculto: true },
  );
  let G = D.req && D.guias;
  if (!G) {
    try {
      G = (await region(s)).guias;
    } catch (e) {
      G = [];
    }
  }
  if (S.c === c) ponAntes({ guias: G || [] });
}

export async function renderAntes() {
  const m = MAN.find((x) => x.code === S.c),
    s = RSLUG(m && m.reg),
    c0 = S.c;
  ponAntes({ titulo: 'Antes de viajar por ' + RNOM[s], oculto: false, falla: false, partes: [], guias: [] });
  if (IDM.l !== 'es') return antesGeneral(s);
  if (D.req) {
    ponAntes({
      titulo: 'Antes de viajar a ' + D.meta.name,
      partes: [{ titulo: D.req.t, abierto: true, lista: D.req.l }],
      guias: D.guias || [],
    });
    return;
  }
  let R;
  try {
    R = await region(s);
  } catch (e) {
    ponAntes({ falla: true });
    return;
  }
  if (S.c !== c0) return;
  /* primero lo que habla de este país, al final lo que habla de otro */
  const nm = norm(D.meta.name),
    mio = (t) => norm(t).includes(nm),
    otro = (t) => !mio(t) && MAN.some((x) => x.name.length > 3 && norm(t).includes(norm(x.name)));
  const A = R.antes.map(([t, b]) => [t, b, mio(t) ? 0 : otro(t) ? 2 : 1]).sort((a, b) => a[2] - b[2]);
  ponAntes({ partes: A.map(([titulo, html, o]) => ({ titulo, html, abierto: o === 0 })), guias: R.guias });
}

/* meses, estaciones y más visitados: los pinta componentes/Cuando.tsx */
export let renderCuando = function () {
  renderAntes();
  renderLlegada();
  const mes = Array(12).fill(null);
  D.est.forEach((e) => {
    const n = PL.filter((p) => p.est[e.k] >= 3).length;
    mesesDe(e.m).forEach((i) => (mes[i] = { n, e }));
  });
  AMB.mes = mes;
  actualiza('cuando');
};

/* guía del país abierto (data/G.json): la pinta componentes/Llegada.tsx */
export let guiaLlegada = null;

export let renderLlegada = async function () {
  const c0 = S.c;
  guiaLlegada = null;
  actualiza('llegada');
  const GG = await getG();
  if (S.c !== c0) return;
  if (GG[S.c]) {
    guiaLlegada = GG[S.c];
    actualiza('llegada');
  }
};

/* guía de llegada desde Chile */
export const LLN = [
  ['visa', 'Visa y entrada'],
  ['enchufe', 'Enchufe y voltaje'],
  ['sim', 'SIM y datos'],
  ['salud', 'Salud y vacunas'],
  ['seguro', 'Seguro de viaje'],
];

export const ponerRenderCuando = (v) => (renderCuando = v);

export const ponerRenderLlegada = (v) => (renderLlegada = v);
