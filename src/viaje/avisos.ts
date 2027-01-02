import { HSA } from '../funciones/a-que-hora-salgo';
import { ACL } from '../funciones/aduana-y-regreso-a-chile';
import { BTR } from '../funciones/ahorro-de-bateria';
import { ULP } from '../funciones/antes-de-dejar-el-pais';
import { APP } from '../funciones/apps-y-pagos-antes-de-aterrizar';
import { PWB } from '../funciones/baterias-y-power-banks-en-vuelo';
import { CDH } from '../funciones/cambios-de-hora';
import { TKY } from '../funciones/cierra-este-dia';
import { CLN } from '../funciones/clima-de-manana';
import { CAC } from '../funciones/codigo-de-acceso';
import { ARD } from '../funciones/cosas-prestadas-y-arriendos';
import { ETL } from '../funciones/costumbres-y-etiqueta-local';
import { DSY } from '../funciones/desayuno-del-hotel';
import { GSV } from '../funciones/dias-sin-gastos-anotados';
import { EFS } from '../funciones/efectivo-que-sobra';
import { ETR } from '../funciones/encuentro-del-tour';
import { ENM } from '../funciones/envio-de-maletas-entre-hoteles';
import { HUE } from '../funciones/espera-con-maletas';
import { FPR } from '../funciones/feriados-del-pais';
import { GDI } from '../funciones/gasto-del-dia';
import { CHO } from '../funciones/horarios-que-chocan';
import { LLT } from '../funciones/llegada-tarde-al-hotel';
import { QPD } from '../funciones/lo-que-quedo-pendiente';
import { HCM } from '../funciones/manana-cambias-de-hotel';
import { EFA } from '../funciones/me-alcanza-el-efectivo';
import { MAR } from '../funciones/me-alcanzan-los-remedios';
import { PSS } from '../funciones/pases-y-abonos-por-horas-o-dias';
import { PRM } from '../funciones/permisos-electronicos-de-entrada';
import { PLB } from '../funciones/plan-b-para-dias-de-lluvia';
import { JLG } from '../funciones/plan-contra-el-jet-lag';
import { OSC } from '../funciones/planes-sin-luz-de-dia';
import { CPA } from '../funciones/que-cambia-en-el-proximo-pais';
import { RLV } from '../funciones/recoger-la-lavanderia';
import { VNT } from '../funciones/reservas-que-abren-con-fecha';
import { RFT } from '../funciones/respaldo-de-fotos-y-espacio';
import { SMT } from '../funciones/salida-de-metro-y-punto-de-encuentro';
import { SGR } from '../funciones/seguro-de-viaje-y-asistencia';
import { TBK } from '../funciones/tarjetas-bancarias-y-aviso-de-viaje';
import { TXF } from '../funciones/tax-free-y-devolucion-de-iva';
import { TRN } from '../funciones/trenes-de-alta-velocidad-y-anden';
import { UMB } from '../funciones/ultimo-metro-o-bus';
import { UPD } from '../funciones/ultimo-pedido';
import { PPV } from '../funciones/vigencia-del-pasaporte';
import { ATR } from '../funciones/voy-atrasado';
import { $, h } from '../nucleo/dom';
import { go, ponerGo } from '../nucleo/navegacion';
import { PLAN } from '../nucleo/plan';
import { CHK } from './check-in';
import { LOK } from './consigna';
import { DAT } from './datos-moviles';
import { DND } from './donde-lo-guarde';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { LAV } from './lavado';
import { LLV } from './llevo-todo';
import { NTF } from './notificaciones';
import { RCP } from './plata-por-devolver';
import { VJ } from './preparar';
import { RCD } from './recordatorios';
import { TTR } from './tarjeta-transporte';
import { DZ } from './ventana';
import { VIS } from './vistas';

/* --- avisos de hoy: junta lo que necesita atención y lo muestra solo --- */
export const AVI: any = {
  M: [],
  tk: 0,
  L: [],
  ult: '',
  /* x: el día del viaje que es hoy, si lo hay; fin: último día */
  async viaje() {
    if (!HER.esF(PLAN.ini)) return {};
    try {
      const Q = HER.dias(await HER.datos()),
        hoy = FZ.hoy();
      return { x: Q.find((y) => y.f === hoy), fin: Q.length ? Q[Q.length - 1].f : '' };
    } catch (e) {
      return {};
    }
  },
  async junta() {
    const X = await AVI.viaje(),
      L = [];
    AVI.M.forEach((m) => {
      try {
        L.push(...m.aviso(X));
      } catch (e) {
        console.error(e);
      }
    });
    return L.sort((a, b) => (b.u ? 1 : 0) - (a.u ? 1 : 0) || (a.h || 9e15) - (b.h || 9e15));
  },
  fila: (a) =>
    h(
      'div',
      { class: 'fza' + (a.u ? ' ur' : '') },
      h(
        'button',
        { type: 'button', class: 'fzo', on: { click: a.go } },
        HER.nt('i', a.i),
        h('span', null, ...a.n.map((x) => x.cloneNode(true))),
      ),
      HER.btn(a.b[0], a.b[1], 'ghost sm'),
    ),
  async re() {
    const k = ++AVI.tk,
      L = await AVI.junta();
    if (k !== AVI.tk) return;
    AVI.L = L;
    if (AVI.d) AVI.d();
    document
      .querySelectorAll('[data-k=viaje],[data-te=inicio]')
      .forEach((b) =>
        L.length ? b.setAttribute('data-av', L.length > 9 ? '9+' : (L.length as any)) : b.removeAttribute('data-av'),
      );
    const e = $('aviL');
    if (!e) return;
    const hoy = VIS.v === 'inicio',
      F = L.slice(0, hoy ? 6 : 1).map(AVI.fila),
      u = hoy + '|' + L.length + '|' + F.map((x) => x.className + x.textContent).join('|');
    if (u === AVI.ult) return;
    AVI.ult = u;
    e.hidden = !L.length;
    e.replaceChildren(
      ...(L.length
        ? [
            h(
              'div',
              { class: 'fzh' },
              h('h3', null, HER.nt('span', '🔔 '), h('span', null, 'Avisos de hoy'), HER.nt('span', ' · ' + L.length)),
              L.length > F.length ? HER.btn('Ver todos', () => AVI.abre(), 'ghost sm') : null,
            ),
            ...F,
          ]
        : []),
    );
  },
  abre() {
    const li = h('div'),
      pin = () =>
        li.replaceChildren(
          ...(AVI.L.length
            ? AVI.L.map(AVI.fila)
            : [
                h(
                  'div',
                  { class: 'fzv' },
                  HER.nt('i', '🌤️'),
                  h('b', null, 'Todo en orden por ahora'),
                  h('p', { class: 'm' }, 'Cuando algo necesite tu atención, aparecerá aquí y en Mi viaje.'),
                ),
              ]),
        ),
      A = [
        ['⏰', 'Recordatorios', RCD],
        ['🎫', 'Check-in del vuelo', CHK],
        ['🎒', '¿Llevo todo?', LLV],
        ['🧺', '¿Cuándo lavo la ropa?', LAV],
        ['🚇', 'Tarjeta de transporte', TTR],
        ['📶', '¿Me alcanzan los datos?', DAT],
        ['💰', 'Plata por recuperar', RCP],
        ['🧳', 'Equipaje en consigna', LOK],
        ['🔐', '¿Dónde lo guardé?', DND],
        ['🌃', 'Último metro o bus', UMB],
        ['💸', 'Gasto del día', GDI],
        ['🌦️', 'Clima de mañana', CLN],
        ['🎌', 'Feriados del país', FPR],
        ['🕐', 'Cambios de hora', CDH],
        ['😴', 'Plan contra el jet lag', JLG],
        ['🪫', 'Ahorro de batería', BTR],
        ['🧾', 'Tax-free y devolución de IVA', TXF],
        ['🛃', 'Aduana y regreso a Chile', ACL],
        ['📲', 'Apps y pagos antes de aterrizar', APP],
        ['🎟️', 'Reservas que abren con fecha', VNT],
        ['🛂', 'Vigencia del pasaporte', PPV],
        ['🔋', 'Baterías y power banks en vuelo', PWB],
        ['🙇', 'Costumbres y etiqueta local', ETL],
        ['🚪', 'Salida de metro y punto de encuentro', SMT],
        ['🪪', 'Permisos electrónicos de entrada', PRM],
        ['🚄', 'Trenes de alta velocidad y andén', TRN],
        ['📦', 'Envío de maletas entre hoteles', ENM],
        ['🔑', 'Cosas prestadas y arriendos', ARD],
        ['⌛', 'Pases y abonos por horas o días', PSS],
        ['🛡️', 'Seguro de viaje y asistencia', SGR],
        ['🏧', 'Tarjetas bancarias y aviso de viaje', TBK],
        ['☔', 'Plan B para días de lluvia', PLB],
        ['📸', 'Respaldo de fotos y espacio', RFT],
        ['🥐', 'Desayuno del hotel', DSY],
        ['🚪', 'Cierra este día', TKY],
        ['🪙', 'Efectivo que sobra', EFS],
        ['🍜', 'Último pedido', UPD],
        ['🌙', 'Llegada tarde al hotel', LLT],
        ['🧺', 'Recoger la lavandería', RLV],
        ['💊', '¿Me alcanzan los remedios?', MAR],
        ['🧳', 'Mañana cambias de hotel', HCM],
        ['🔢', 'Código de acceso', CAC],
        ['📍', 'Encuentro del tour', ETR],
        ['🚶', '¿A qué hora salgo?', HSA],
        ['⚠️', 'Horarios que chocan', CHO],
        ['↩️', 'Lo que quedó pendiente', QPD],
        ['🏃', 'Voy atrasado', ATR],
        ['🌇', 'Planes sin luz de día', OSC],
        ['🧳', 'Espera con maletas', HUE],
        ['🛂', 'Qué cambia en el próximo país', CPA],
        ['🛍️', 'Antes de dejar el país', ULP],
        ['🧾', 'Días sin gastos anotados', GSV],
        ['🏧', '¿Me alcanza el efectivo?', EFA],
      ],
      d = DZ.dia(
        'Avisos de hoy',
        li,
        h('h4', { class: 'fzq' }, 'De dónde salen'),
        h(
          'div',
          { class: 'ezo fzk' },
          ...A.map(([i, n, o]) =>
            h('button', { type: 'button', on: { click: () => (o as any).abre() } }, HER.nt('i', i), h('span', null, n)),
          ),
        ),
        FZ.nota('Se revisan solos cada vez que abres el Atlas.'),
        h(
          'div',
          { class: 'links' },
          HER.btn('Notificaciones', () => NTF.abre(), 'ghost'),
        ),
      );
    AVI.d = pin;
    d.addEventListener('close', () => {
      if (AVI.d === pin) AVI.d = null;
    });
    pin();
    AVI.ult = '';
    AVI.re();
  },
  arma() {
    $('vTabs').before(h('section', { id: 'aviL', class: 'box fzz', hidden: true, 'aria-label': 'Avisos de hoy' }));
    const ve = VIS.ver;
    VIS.ver = function (k) {
      ve(k);
      AVI.re();
    };
    const ir = go;
    ponerGo(function (k, n) {
      ir(k, n);
      if (k === 'viaje') AVI.re();
    });
    const t = () => {
      RCD.late();
      LOK.late();
      AVI.re();
    };
    setInterval(t, 2e4);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) t();
    });
    t();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarAVI() {
  AVI.M.push(RCD, LOK, CHK, DND, RCP, TTR, LAV, DAT, LLV);
  VJ.propias.push(
    'atlas-recordatorios',
    'atlas-checkin',
    'atlas-llevo',
    'atlas-lavado',
    'atlas-transporte',
    'atlas-datos-movil',
    'atlas-recuperar',
    'atlas-consigna',
    'atlas-guardado',
  );
  AVI.arma();
}
