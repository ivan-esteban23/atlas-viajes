import { VID } from '../animaciones/escenas';
import { VIA } from '../animaciones/mi-viaje';
import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { go } from '../nucleo/navegacion';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from './a-mano';
import { ALB } from './album';
import { BUS } from './buscar-reservar';
import { CAL } from './calendario';
import { CLI } from './clima';
import { OPC } from './comparar-opciones';
import { CPR } from './compras';
import { VLO } from './dia-del-vuelo';
import { DIA } from './diario';
import { DOC } from './documentos';
import { EFE } from './efectivo';
import { EQU } from './equipaje';
import { FRA } from './frases';
import { GAS } from './gastos';
import { GUI } from './guia-visas';
import { HER } from './herramientas';
import { HOY } from './hoy';
import { LOG } from './logros';
import { LUG } from './lugares-propios';
import { HTA } from './menu-herramientas';
import { PAG } from './pagos-y-plazos';
import { PLT } from './platos';
import { PRE } from './presupuesto';
import { RSV } from './reservas';
import { REV } from './revision';
import { TRA } from './tramites';
import { TRS } from './traslados';

/* ===== vistas de Mi viaje ===== */
export const VIS: any = {
  L: [
    ['plan', 'Plan'],
    ['hoy', 'Hoy'],
    ['revision', 'Revisión'],
    ['lugares', 'Tus lugares'],
    ['documentos', 'Documentos'],
    ['calendario', 'Calendario'],
    ['tramites', 'Antes de salir'],
    ['guia', 'Visas y salud'],
    ['traslados', 'Traslados'],
    ['buscar', 'Buscar y reservar'],
    ['opciones', 'Opciones'],
    ['reservas', 'Reservas'],
    ['pagos', 'Pagos y plazos'],
    ['vuelo', 'Día del vuelo'],
    ['clima', 'Clima'],
    ['equipaje', 'Equipaje'],
    ['gastos', 'Gastos'],
    ['efectivo', 'Efectivo'],
    ['presupuesto', 'Presupuesto'],
    ['compras', 'Compras'],
    ['platos', 'Platos'],
    ['frases', 'Frases'],
    ['mano', 'A mano'],
    ['herr', 'Herramientas'],
    ['diario', 'Diario'],
    ['resumen', 'Resumen'],
    ['logros', 'Logros'],
  ],
  v: 'plan',
  tok: 0,
  arma() {
    const s = $('s-viaje'),
      b = h(
        'div',
        { class: 'gseg vtabs', id: 'vTabs', role: 'group', 'aria-label': 'Partes de Mi viaje' },
        ...VIS.L.map(([k, t]) => h('button', { type: 'button', 'data-v': k, on: { click: () => VIS.ver(k) } }, t)),
      );
    const p = h('div', { class: 'vw', id: 'vw-plan' }, $('favOut'), $('favRk'), $('vjBox'));
    s.append(b, p, ...VIS.L.slice(1).map(([k]) => h('div', { class: 'vw', id: 'vw-' + k, hidden: true })));
    const v = store.get('viaje-vista', 'plan');
    if (VIS.L.some((x) => x[0] === v)) VIS.v = v;
    VIS.marca();
  },
  marca() {
    VIS.L.forEach(([k]) => ($('vw-' + k).hidden = k !== VIS.v));
    document
      .querySelectorAll('#vTabs button')
      .forEach((b) => b.setAttribute('aria-pressed', String((b as any).dataset.v === VIS.v)));
    VID.pildora($('vTabs'), 'vtabs');
  },
  ver(k) {
    if (VIA.corre) VIA.para();
    VIS.v = k;
    store.set('viaje-vista', k);
    VIS.marca();
    if (k === 'plan') IT.pinta();
    MOV.funde($('vw-' + k), 180);
    const b: any = document.querySelector('#vTabs [aria-pressed=true]'),
      t = $('vTabs');
    t.scrollLeft = b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2;
    VIS.pinta();
  },
  abre(k) {
    VIS.v = k;
    store.set('viaje-vista', k);
    VIS.marca();
    go('viaje');
  },
  async pinta() {
    const k = VIS.v,
      M = {
        pagos: PAG,
        opciones: OPC,
        efectivo: EFE,
        revision: REV,
        vuelo: VLO,
        logros: LOG,
        buscar: BUS,
        compras: CPR,
        platos: PLT,
        traslados: TRS,
        lugares: LUG,
        documentos: DOC,
        presupuesto: PRE,
        resumen: ALB,
        hoy: HOY,
        herr: HTA,
        guia: GUI,
        calendario: CAL,
        tramites: TRA,
        reservas: RSV,
        mano: MNO,
        clima: CLI,
        frases: FRA,
        equipaje: EQU,
        gastos: GAS,
        diario: DIA,
      }[k],
      t = ++VIS.tok;
    if (!M || S.tab !== 'viaje') return;
    let q;
    try {
      q = await HER.datos();
    } catch (e) {
      $('vw-' + k).replaceChildren(
        h('div', { class: 'empty' }, 'No se pudo cargar algún país. Revisa tu conexión y vuelve a abrir Mi viaje.'),
      );
      return;
    }
    if (t === VIS.tok && S.tab === 'viaje' && VIS.v === k) await M.pinta($('vw-' + k), q);
  },
};
