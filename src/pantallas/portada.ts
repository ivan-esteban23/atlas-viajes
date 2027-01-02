import { ACMF } from '../animaciones/planificador';
import { FRASES } from '../datos/frases';
import { regCol } from '../nucleo/apariencia';
import { $, h } from '../nucleo/dom';
import { D, LVN, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { mejorEpoca } from '../nucleo/meses';
import { MON, clp, usd } from '../nucleo/moneda';
import { norm } from '../nucleo/texto';
import { actualiza } from '../nucleo/vista';

/* hero */
export function renderAlert() {
  $('estLead').textContent =
    IDM.l !== 'es' && D.meta.estTxt
      ? IDM.norte(S.c)
        ? 'Las estaciones van al revés que en Chile.'
        : 'Las estaciones van igual que en Chile.'
      : D.meta.estTxt
        ? 'Estaciones: ' + D.meta.estTxt + '.'
        : D.meta.south
          ? 'Las estaciones van igual que en Chile.'
          : 'Las estaciones van al revés que en Chile.';
  $('alertBox').hidden = !D.meta.alert;
}

/* portada grande (data/H-XX.json): primero se ve la foto liviana y se cambia al llegar la grande */
export const HB: any = {};

export async function portada(c) {
  if (((navigator as any).connection || {}).saveData || SIN_H.includes(c)) return;
  try {
    if (!HB[c]) {
      const r = await fetch('data/H-' + c + '.json');
      if (!r.ok) return;
      const f = (await r.json()).f,
        i = new Image();
      i.src = f;
      await i.decode();
      for (const k in HB) delete HB[k];
      HB[c] = f;
      HB.v = i.naturalHeight > i.naturalWidth;
    }
    if (S.c === c) {
      $('hero').style.backgroundImage = `url("${HB[c]}")`;
      $('hero').style.backgroundPosition = HB.v ? '50% 6%' : '';
    } /* las verticales muestran la parte de arriba */
  } catch (e) {}
}

export const SIN_H = ['BB', 'BZ', 'XI'];

/* el original en Commons no es más grande */
/* mejor época, gasto por día y días sugeridos: lo pinta componentes/Portada.tsx */
export let cifrasPortada: [string, string, string][] = [];

export let renderHero = function () {
  renderAlert();
  regCol();
  const M = D.meta,
    p = D.photos[M.heroKey],
    N = IDM.nom(S.c),
    w = Math.max(...N.split(' ').map(IDM.largo), 4),
    multi = N.includes(' ');
  $('hName').textContent = N.replace(/・/g, '・​');
  $('hName').style.setProperty(
    '--hs',
    `min(${Math.round((multi ? 150 : 172) / w)}vw,${multi ? 118 : w > 9 ? 150 : 200}px,${multi && N.length > 16 ? 11 : 18}svh)`,
  );
  if (IDM.largo(N) > N.length)
    $('hName').style.setProperty(
      '--hs',
      `min(${Math.round(172 / w)}vw,${Math.min(200, Math.round(860 / N.length))}px,18svh)`,
    );
  const nt = (M.native || '').split(' · ')[0],
    cjk = /^[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]{2,4}$/.test(nt),
    nv = $('hNat');
  nv.className = 'nat' + (cjk ? '' : ' l');
  nv.style.display = nt && norm(nt) !== norm(N) ? '' : 'none';
  nv.replaceChildren(...(cjk ? [...nt].map((c) => h('i', null, c)) : [nt]));
  $('hP').textContent = IDM.t(FRASES[S.c] || M.heroP);
  $('hRuta').textContent = 'Ver itinerario';
  $('hero').style.backgroundPosition = '';
  $('hero').style.backgroundImage = p && p.f ? `url("${p.f}")` : '';
  if (p && p.f) portada(S.c);
  if (typeof ACMF !== 'undefined') ACMF.parallax();
  const [e1, e2] = mejorEpoca(),
    per = D.dia[S.lv],
    cs = [...new Set(D.itin.map((d) => d.c.split(' / ')[0]))];
  const ruta: any = cs.length > 1 ? 'De ' + cs[0] + ' a ' + cs[cs.length - 1] : cs[0] || '';
  cifrasPortada = [
    ['Mejor época', e1, e2],
    ['Gasto por día', clp(MON.mil(per)), usd(per) + ', nivel ' + LVN[S.lv]],
    ['Días sugeridos', D.itin.length + ' días', ruta.length < 44 ? ruta : ''],
  ];
  actualiza('portada');
};

export const ponerRenderHero = (v) => (renderHero = v);
