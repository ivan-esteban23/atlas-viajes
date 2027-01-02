import { ph } from '../nucleo/datos-pais';
import { $ } from '../nucleo/dom';
import { D, LVN, PL, S } from '../nucleo/estado';
import { mejorEpoca } from '../nucleo/meses';
import { MON, clp, usd } from '../nucleo/moneda';
import { actualiza } from '../nucleo/vista';

/* banda de color con foto: abre cada pestaña del país */
export const BCAT = {
  ruta: /Cultura|Ciudad|Pueblo/,
  comer: /Mercado|Ciudad|Pueblo|Cultura/,
  dormir: /Onsen|Termas|Playa|Isla|Pueblo/,
  cuando: /Bosque|Naturaleza|Montaña|Parque/,
  costos: /Castillo|Museo|Cultura|Ciudad/,
};

export function fotosBanda() {
  const P = PL.filter((p) => ph(p) && p.photo !== D.meta.heroKey),
    used = new Set(),
    o = {};
  for (const t in BCAT) {
    let p;
    for (const w of BCAT[t].source.split('|')) {
      p = P.find((x) => !used.has(x.id) && x.cat.includes(w));
      if (p) break;
    }
    p = p || P.find((x) => !used.has(x.id)) || P[0] || PL.find(ph);
    if (p) used.add(p.id);
    o[t] = p;
  }
  return o;
}

/* lo que muestra la banda: lo pinta componentes/Banda.tsx */
export let datosBanda: null | { titulo: string; texto: string; cifras: [string, string][]; lugar: any; foto: any } =
  null;

export function renderBanda() {
  const b = $('banda'),
    t = S.tab;
  if (!BCAT[t] || !D) {
    b.hidden = true;
    return;
  }
  const n = D.itin.length,
    per = D.dia[S.lv],
    N = D.meta.name,
    k = (x) => clp(MON.mil(x));
  let T, L, F;
  if (t === 'ruta') {
    const c = new Set(D.itin.map((d) => d.c));
    T = n + ' días en ' + N;
    L = 'Un recorrido sugerido, día por día. Toca una foto para abrir el lugar.';
    F = [
      [String(n), 'días'],
      [String(c.size), c.size === 1 ? 'parada' : 'paradas'],
      [k(per * n), 'por persona, sin vuelos'],
    ];
  }
  if (t === 'comer') {
    T = 'Comer en ' + N;
    L = 'Restaurantes revisados en fuentes activas, sin llamar a los locales. Los precios son aproximados.';
    F = [
      [String(D.rest.length), 'restaurantes'],
      [String(D.food[2].length + D.food[3].length), 'platos para probar'],
      D.food[4].length ? [String(D.food[4].length), D.food[4].length === 1 ? 'mercado' : 'mercados y calles'] : null,
    ];
  }
  if (t === 'dormir') {
    const A = D.aloj.filter((a) => a.lv === S.lv),
      m = A.length ? Math.min(...A.map((a) => a.p)) : 0;
    T = 'Dormir en ' + N;
    L = 'Precio de una noche para 2 adultos, para las fechas y la fuente de cada ficha.';
    F = [[String(D.aloj.length), 'alojamientos'], A.length ? [k(m), 'desde, nivel ' + LVN[S.lv]] : null];
  }
  if (t === 'cuando') {
    const [m, s] = mejorEpoca();
    T = 'Cuándo ir a ' + N;
    L = 'El clima de cada estación, los papeles para entrar y lo que conviene saber antes de viajar.';
    F = [[m, s]];
  }
  if (t === 'costos') {
    T = 'Presupuesto para ' + N;
    L = 'Cambia los días, las personas o el tipo de cambio y el total se actualiza solo.';
    F = [
      [k(per), 'por persona al día'],
      [usd(per), 'nivel ' + LVN[S.lv]],
    ];
  }
  const p = fotosBanda()[t],
    f = p && ph(p);
  datosBanda = { titulo: T, texto: L, cifras: F.filter(Boolean), lugar: p, foto: f };
  b.hidden = false;
  actualiza('banda');
}
