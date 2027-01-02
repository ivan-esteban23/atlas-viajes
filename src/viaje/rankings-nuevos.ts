import { ACM9 } from '../animaciones/copiloto-10';
import { VID } from '../animaciones/escenas';
import { MOV } from '../animaciones/movimiento';
import { POD } from '../animaciones/podio';
import { POR } from '../animaciones/portada-pais';
import { BVU } from '../funciones/buscar-un-vuelo';
import { BNK } from '../funciones/tus-bancos';
import { store } from '../nucleo/almacen';
import { ponerRegCol, regCol } from '../nucleo/apariencia';
import { openCountry } from '../nucleo/datos-pais';
import { $, h, root } from '../nucleo/dom';
import { D, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MC } from '../nucleo/meses';
import { MON, clp } from '../nucleo/moneda';
import { go, navega } from '../nucleo/navegacion';
import { TABKW } from '../pantallas/buscador';
import { ponerRenderExplore, renderExplore } from '../pantallas/explorar';
import { closeSheet, openSheet, ponerCloseSheet, ponerOpenSheet } from '../pantallas/ficha';
import { ponerRenderMundo, renderMundo } from '../pantallas/mundo';
import {
  RK,
  RKT,
  ponerRkCalc,
  ponerRkDet,
  ponerRkPhoto,
  ponerRkRender,
  rkCalc,
  rkDet,
  rkLoad,
  rkOpen,
  rkPhoto,
  rkRender,
} from '../pantallas/rankings';
import { HER } from './herramientas';
import { R10T } from './lugares-por-tipo';
import { VJ } from './preparar';

/* enganches de los tres rankings nuevos */
export const R10K = {
  T: ['ciudades', 'playas', 'desiertos'],
  C: { ciudades: ['#4b4f8f', '#a9adf0'], playas: ['#0b6673', '#5cc7d3'], desiertos: ['#8c5006', '#e9a94f'] },
  X: {
    'FR|fr-r10-paris': ['ciudades', 'paris'],
    'GB|gb-r10-londres': ['ciudades', 'londres'],
    'US|us-r10-nuevayork': ['ciudades', 'nuevayork'],
    'JP|jp-r10-tokio': ['ciudades', 'tokio'],
    'CN|cn-r10-beijing': ['ciudades', 'beijing'],
    'AT|at-ho': ['ciudades', 'viena'],
    'ES|es-r10-barcelona': ['ciudades', 'barcelona'],
    'NL|nl-ca': ['ciudades', 'amsterdam'],
    'IT|it-r10-roma': ['ciudades', 'roma'],
    'TR|tr-r10-estambul': ['ciudades', 'estambul'],
    'GR|gr-r10-atenas': ['ciudades', 'atenas'],
    'ES|es-ma': ['ciudades', 'madrid'],
    'MX|mx-r10-cdmx': ['ciudades', 'cdmx'],
    'KR|kr-r10-seul': ['ciudades', 'seul'],
    'JP|jp-r10-kioto': ['ciudades', 'kioto'],
    'TH|th-r10-bangkok': ['ciudades', 'bangkok'],
    'CZ|cz-pr': ['ciudades', 'praga'],
    'SG|sg-r10-singapur': ['ciudades', 'singapur'],
    'PT|pt-r10-lisboa': ['ciudades', 'lisboa'],
    'AU|au-ope': ['ciudades', 'sidney'],
    'US|us-sfo': ['ciudades', 'sanfrancisco'],
    'PE|pe-r10-cusco': ['ciudades', 'cusco'],
    'BR|br-r10-rio': ['ciudades', 'rio'],
    'EG|eg-r10-elcairo': ['ciudades', 'elcairo'],
    'AR|ar-bue': ['ciudades', 'buenosaires'],
    'MA|ma-mar': ['ciudades', 'marrakech'],
    'CO|co-car': ['ciudades', 'cartagena'],
    'ZA|za-r10-cabo': ['ciudades', 'cabo'],
    'AE|ae-r10-dubai': ['ciudades', 'dubai'],
    'CL|cl-r10-santiago': ['ciudades', 'santiago'],
    'AU|au-whi': ['playas', 'whitehaven'],
    'XI|xi-sa': ['playas', 'goloritze'],
    'XT|xt-wine': ['playas', 'wineglass'],
    'AU|au-r10-turquoise': ['playas', 'turquoise'],
    'PF|pf-r10-matira': ['playas', 'matira'],
    'SY|sy-ans': ['playas', 'sourceargent'],
    'CK|ck-aitu': ['playas', 'onefoot'],
    'ZA|za-cab': ['playas', 'boulders'],
    'SY|sy-ans2': ['playas', 'lazio'],
    'MX|mx-r10-balandra': ['playas', 'balandra'],
    'BS|bs-pin': ['playas', 'pinksands'],
    'AW|aw-eag': ['playas', 'eagle'],
    'CW|cw-ken': ['playas', 'groteknip'],
    'CR|cr-r10-conchal': ['playas', 'conchal'],
    'PT|pt-r10-marinha': ['playas', 'marinha'],
    'MV|mv-dig': ['playas', 'dhigurah'],
    'DO|g-do-1': ['playas', 'aguias'],
    'PR|pr-fla': ['playas', 'flamenco'],
    'PH|ph-r10-entalula': ['playas', 'entalula'],
    'CO|co-tay': ['playas', 'cabosan'],
    'TR|tr-ol': ['playas', 'oludeniz'],
    'WS|ws-lal': ['playas', 'lalomanu'],
    'KE|ke-dia': ['playas', 'diani'],
    'GR|gr-le': ['playas', 'katsiki'],
    'GD|gd-gra': ['playas', 'grandanse'],
    'PH|ph-bo': ['playas', 'boracay'],
    'AU|au-r10-bondi': ['playas', 'bondi'],
    'TH|th-ra': ['playas', 'railay'],
    'JM|jm-sev': ['playas', 'negril'],
    'BR|br-r10-ipanema': ['playas', 'ipanema'],
    'AU|au-ulu': ['desiertos', 'uluru'],
    'CL|cl-lun': ['desiertos', 'atacama'],
    'JO|jo-rum': ['desiertos', 'wadirum'],
    'NA|na-sos': ['desiertos', 'sossusvlei'],
    'OM|om-whb': ['desiertos', 'wahiba'],
    'US|us-r10-deathvalley': ['desiertos', 'deathvalley'],
    'US|us-mon': ['desiertos', 'monument'],
    'US|g-us-1': ['desiertos', 'whitesands'],
    'MA|ma-mer': ['desiertos', 'ergchebbi'],
    'BO|bo-uyu': ['desiertos', 'uyuni'],
    'CN|cn-r10-dunhuang': ['desiertos', 'dunhuang'],
    'AE|g-ae-1': ['desiertos', 'liwa'],
    'PE|pe-par': ['desiertos', 'huacachina'],
    'ES|es-r10-tabernas': ['desiertos', 'tabernas'],
    'IN|in-lad': ['desiertos', 'ladakh'],
    'CO|g-co-2': ['desiertos', 'tatacoa'],
    'AR|g-ar-3': ['desiertos', 'talampaya'],
    'ES|es-r10-bardenas': ['desiertos', 'bardenas'],
    'IN|in-jsl': ['desiertos', 'thar'],
    'TN|tn-dou2': ['desiertos', 'douz'],
    'BW|bw-mak': ['desiertos', 'makgadikgadi'],
    'UZ|uz-yur': ['desiertos', 'kyzylkum'],
    'MN|mn-elk': ['desiertos', 'gobi'],
    'AU|g-au-5': ['desiertos', 'cooberpedy'],
    'AU|au-r10-simpson': ['desiertos', 'simpson'],
    'BR|br-r10-noronha': ['islas', 'noronha'],
    'PE|pe-r10-huayhuash': ['montanas', 'huayhuash'],
    'KE|ke-r10-montekenia': ['montanas', 'kenia'],
    'ZA|za-r10-drakensberg': ['montanas', 'drakensberg'],
    'JO|jo-dan': ['montanas', 'danapetra'],
    'MN|mn-alt': ['montanas', 'altai'],
    'GL|gl-kan': ['montanas', 'circulopolar'],
  } /*r10x*/,
  /* otros nombres para el buscador, también con la página en español */
  al: {
    Beijing: 'Pekín Peking',
    París: 'Paris',
    Londres: 'London',
    'Nueva York': 'New York',
    Tokio: 'Tokyo',
    Kioto: 'Kyoto',
    Roma: 'Rome',
    Viena: 'Vienna',
    Estambul: 'Istanbul',
    Atenas: 'Athens',
    Seúl: 'Seoul',
    Praga: 'Prague',
    Lisboa: 'Lisbon',
    Sídney: 'Sydney',
    Singapur: 'Singapore',
    'Ciudad de México': 'Mexico City CDMX',
    'El Cairo': 'Cairo',
    Cusco: 'Cuzco',
    'Río de Janeiro': 'Rio',
    'Ciudad del Cabo': 'Cape Town',
    Dubái: 'Dubai',
    Marrakech: 'Marrakesh',
    'Valle de la Muerte': 'Death Valley',
    'Desierto de Simpson': 'Simpson Desert',
    'Playa Matira': 'Matira Beach',
    'Playa Balandra': 'Balandra Beach',
    'Playa Entalula': 'Entalula Beach',
    'Salar de Uyuni': 'Uyuni Salt Flats',
    'Desierto de Gobi (Khongoryn Els)': 'Gobi Desert',
    'Arenas de Wahiba': 'Wahiba Sands',
    'Dunas de Mingsha (Dunhuang)': 'Mingsha Dunes Crescent Lake',
    'Playa de Ipanema': 'Ipanema Beach',
    Alejandría: 'Alexandria',
    'Templo de Filé': 'Philae Temple',
    'Monte Kenia': 'Mount Kenya',
    'Lago Naivasha': 'Lake Naivasha',
    'Lago Manyara': 'Lake Manyara',
    'Tsavo Este': 'Tsavo East',
    'Isla de los Museos': 'Museum Island Museumsinsel Pergamon',
    'Islas de Toronto': 'Toronto Islands',
    'Museo del Prado': 'Prado Museum',
    'Catedral de Sal de Zipaquirá': 'Salt Cathedral',
    'Islas del Rosario': 'Rosario Islands',
    'Montaña de la Mesa': 'Table Mountain',
    'Campo base del Everest': 'Everest Base Camp EBC',
    'Circuito del Annapurna': 'Annapurna Circuit',
    'Islas Feroe': 'Faroe Islands',
    Maldivas: 'Maldives',
    'Santa Lucía': 'Saint Lucia',
    'Monte Kinabalu': 'Mount Kinabalu',
    'Sendero del Círculo Polar Ártico': 'Arctic Circle Trail',
    'Islas del Titicaca: Uros y Taquile': 'Lake Titicaca',
  },
  es: (t) => R10K.T.includes(t),
  ir(t, s?, q?) {
    RK.t = t;
    RK.s = s || null;
    RK.r = RK.e = RK.m = '';
    RK.q = q || '';
    RK.g = false;
    store.set('rk-t', t);
    if (S.tab === 'rankings') {
      regCol();
      navega();
      rkOpen();
      scrollTo({ top: 0 });
    } else go('rankings');
  },
  /* montos guardados en dólares: se muestran en la moneda elegida */
  plata(x) {
    x.querySelectorAll('[data-usd]').forEach((e) => {
      e.textContent = clp(MON.mil(+e.dataset.usd));
    });
    if (IDM.l !== 'es') x.querySelectorAll('[data-es]').forEach((e) => e.remove());
    else x.querySelectorAll('[data-en]').forEach((e) => e.remove());
  },
  alt(x, n) {
    if (x && IDM.l !== 'es') {
      const i = x.querySelector('img');
      if (i && i.alt) i.alt = IDM.rt(MC(n));
    }
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarR10K() {
  document.addEventListener('click', (e) => {
    const b = (e.target as any).closest && (e.target as any).closest('[data-r10]');
    if (!b) return;
    e.preventDefault();
    const [a, c, id, q] = b.dataset.r10.split('|');
    if (a === 'r') {
      rkDet(c, id);
      return;
    }
    if ($('sheet').classList.contains('on')) closeSheet();
    if (a === 'l') R10T.lugar(c, id);
    else if (a === 'g') openCountry(c, 'cuando');
    else if (a === 'p') openCountry(c, 'explorar');
    else if (a === 's') R10K.ir(RK.t, c);
    else if (a === 'k') R10K.ir(c, id, q);
    else if (a === 't') R10T.abre(c);
  });
  {
    const rc = regCol;
    ponerRegCol(function () {
      rc();
      const c = S.tab === 'rankings' && R10K.C[RK.t];
      if (c) {
        root.style.setProperty('--rl', c[0]);
        root.style.setProperty('--rd', c[1]);
      }
    });
    const ph0 = rkPhoto;
    ponerRkPhoto(function (d, id, n) {
      const b = ph0(d, id, n);
      if (d && d.r10) R10K.alt(b, n);
      return b;
    });
    const ca = rkCalc;
    ponerRkCalc(function (d) {
      const b = ca(d);
      if (d.r10) {
        b.classList.add('r10calc');
        const s = b.querySelectorAll('.field');
        if (s[4]) s[4].remove();
      }
      return b;
    });
    const po = POD.arma;
    POD.arma = function (d) {
      if (!d.r10) return po(d);
      const q = VID.quieto;
      VID.quieto = () => true;
      try {
        po(d);
      } finally {
        VID.quieto = q;
      }
    };
    const rr = rkRender;
    let ult = '';
    ponerRkRender(function (d) {
      rr(d);
      const k = RK.t + '/' + RK.s,
        nuevo = k !== ult;
      ult = k;
      if (!d.r10) return;
      const o = $('rkOut'),
        t = RK.t,
        s = RK.s;
      R10K.plata(o);
      if (IDM.l !== 'es') {
        const N = d.bud.map((b) => b[1].replace(/^\d+\. /, ''));
        o.querySelectorAll('details.cred>div').forEach((e) => {
          const n = e.firstChild,
            k = n && n.nodeType === 3 && N.find((k) => n.nodeValue.startsWith(k + ': '));
          if (k) n.nodeValue = IDM.rt(k) + n.nodeValue.slice(k.length);
        });
      }
      const sub = o.querySelector('h3.sub');
      if (s === 'ranking') {
        const fr = ACM9.franja(t, false);
        if (fr && sub) {
          sub.after(fr);
          if (nuevo)
            VID.alVer(
              fr,
              () =>
                t === 'ciudades'
                  ? ACM9.horizonte(fr.querySelector('path'))
                  : ACM9.dunas([...fr.querySelectorAll('path')]),
              '0px',
            );
        }
        if (nuevo) {
          const P = POD.e ? [...POD.e.children].sort((a, b) => (a.className < b.className ? -1 : 1)) : [],
            G = [...o.querySelectorAll('.grid>.card .num')].slice(0, 6),
            an = POD.e || o.querySelector('.grid');
          VID.alVer(
            an,
            () => {
              ACM9.puestos([...P, ...G]);
              if (t === 'playas') {
                const f = (POD.e && POD.e.querySelector('.p1 .ph')) || o.querySelector('.grid>.card>.ph');
                if (f) {
                  const im = f.querySelector('img'),
                    go1 = () => f.isConnected && ACM9.ola(f);
                  if (im && im.getAttribute('src')) go1();
                  else if (im) im.addEventListener('load', go1, { once: true });
                }
              }
            },
            '0px',
          );
        }
      }
      if (s === 'presupuesto') {
        const c = o.querySelector('.calc');
        if (c)
          c.after(
            h(
              'div',
              { class: 'links' },
              HER.btn('🛫 Buscar un vuelo', () => BVU.abre(), 'ghost sm'),
              HER.btn('🏛️ Tus bancos', () => BNK.abre(), 'ghost sm'),
            ),
          );
      }
      const ch = $('rkT').querySelector('[aria-pressed=true]');
      if (ch && nuevo) {
        const r = $('rkT');
        r.scrollLeft = Math.max(0, ch.offsetLeft - r.offsetLeft - 20);
      }
    });
    const rd = rkDet;
    ponerRkDet(async function (t, id) {
      await rd(t, id);
      const d = RK.d[t];
      if (!d || !d.r10) return;
      const sh = $('sheet'),
        x = sh.querySelector('.rk');
      if (!x) return;
      R10K.plata(x);
      if (t === 'playas') {
        const f = sh.querySelector(':scope>.ph'),
          im = f && f.querySelector('img');
        if (im) {
          if (im.complete && im.naturalWidth) ACM9.ola(f);
          else im.addEventListener('load', () => f.isConnected && ACM9.ola(f), { once: true });
        }
      }
    });
    /* entradas en Mundo y Explorar */
    const mu = renderMundo;
    ponerRenderMundo(function () {
      mu();
      if (!$('r10m')) {
        const e = R10T.entrada('m');
        $('wList').before(e);
        const b = HER.btn('Viajar por tipo de lugar', () => R10T.elige(), 'ghost');
        b.id = 'r10B';
        const w = h('div', { class: 'r10acc' });
        $('mBuscar').before(w);
        w.append(b, $('mBuscar'));
      }
    });
    const pi = POR.pinta;
    POR.pinta = function () {
      pi.call(POR);
      $('gal').prepend(R10T.entrada('e'));
    };
    const re = renderExplore;
    ponerRenderExplore(function () {
      re();
      if (!$('r10L')) {
        const b = HER.btn('Viajar por tipo de lugar', () => R10T.elige(), 'ghost sm');
        b.id = 'r10L';
        ($('lugB') || $('count')).after(b);
      }
    });
    /* volver a la lista desde la ficha de un lugar */
    const os: any = openSheet;
    ponerOpenSheet(function (id, k) {
      const r = os.apply(this, arguments);
      Object.assign(openSheet, { w: os.w, step: os.step });
      const v = R10T.vuelta,
        c = $('sheet').querySelector('.ctl');
      if (v && c && v.c === S.c && v.id === id && !$('r10V')) {
        const T = R10T.T.find((x) => x[0] === R10T.f.k),
          b = h(
            'button',
            {
              type: 'button',
              class: 'irm',
              id: 'r10V',
              on: {
                click: () => {
                  closeSheet();
                  R10T.abre(R10T.f.k, 1);
                },
              },
            },
            h('span', null, '‹ Volver a la lista'),
            h('span', null, T[1]),
          );
        c.after(b);
      }
      const q = R10K.X[S.c + '|' + id];
      if (q && c && !$('r10X')) {
        const b = h(
          'button',
          {
            type: 'button',
            class: 'irm',
            id: 'r10X',
            on: {
              click: async () => {
                R10T.vuelta = null;
                closeSheet();
                if (S.tab !== 'rankings' || RK.t !== q[0]) {
                  R10K.ir(q[0]);
                  await rkLoad(q[0]).catch(() => 0);
                  await new Promise((r) => setTimeout(r, 350));
                }
                rkDet(q[0], q[1]);
              },
            },
          },
          h('span', null, 'Ver en el ranking'),
          h('span', null, RKT.find((a) => a[0] === q[0])[1]),
        );
        ($('r10V') || c).after(b);
      }
      return r;
    });
    const cs = closeSheet;
    ponerCloseSheet(function () {
      const r = cs.apply(this, arguments);
      if ($('sheet').querySelector('#r10V')) R10T.vuelta = null;
      return r;
    });
    const ar = VJ.archivos;
    VJ.archivos = () => [...new Set([...ar(), 'TIPOS', ...R10K.T.map((t) => 'K-' + t)])];
    TABKW.rankings += ' ciudades playas desiertos cities beaches deserts';
    if (typeof D !== 'undefined' && D) {
      if ($('gal').children.length && !$('r10e')) $('gal').prepend(R10T.entrada('e'));
      if (S.tab === 'mundo') renderMundo();
    }
  }
  /* ===== Mi viaje ordenado: un inicio que dice qué hacer ahora y todas las funciones repartidas en diez temas =====
   Cada función está en un solo tema. Las pestañas de antes siguen siendo las mismas vistas; ahora se muestran solo las del tema abierto. */
  /* ===== Ronda 10, fase 5: diez funciones. Ayudas en R10; animaciones en ACM9 ===== */
  Object.assign(ACM9, {
    /* 6. las tarjetas descartadas se apartan y quedan tres */
    calza(L, n) {
      const queda = () => L.slice(n).forEach((e) => e.remove());
      if (MOV.quieto() || !ACM9.una('calza' + L.length)) {
        queda();
        return;
      }
      L.forEach((e, i) => {
        if (i < n)
          ACM9.an(
            e,
            [
              { transform: 'translateY(10px)', opacity: 0.4 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 360, delay: 80 },
            'calza',
          );
        else
          ACM9.an(
            e,
            [
              { transform: 'none', opacity: 1 },
              { transform: 'translateX(' + (i % 2 ? 28 : -28) + 'px)', opacity: 0 },
            ],
            { duration: 420, delay: 40 },
            'calza',
          );
      });
      setTimeout(queda, 480);
    },
    /* 7. la ruta se dibuja parada por parada */
    ruta(p) {
      if (!p) return;
      p.style.strokeDasharray = '1';
      if (MOV.quieto() || !ACM9.una('ruta')) {
        p.style.strokeDashoffset = '0';
        return;
      }
      const a = ACM9.an(
        p,
        [
          { strokeDasharray: '1 1', strokeDashoffset: 1 },
          { strokeDasharray: '1 1', strokeDashoffset: 0 },
        ],
        { duration: 600, easing: 'ease-in-out' },
        'ruta',
      );
      const z = () => {
        p.style.strokeDashoffset = '0';
      };
      a.onfinish = a.oncancel = z;
    },
    /* 8. la marea sube en los meses buenos */
    marea(L) {
      if (MOV.quieto()) return;
      L.slice(0, 6).forEach((e, i) =>
        ACM9.an(
          e,
          [
            { transform: 'translateY(8px)', opacity: 0.35 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 320, delay: i * 40 },
          'marea',
        ),
      );
    },
    mareaMar(i) {
      if (!i) return;
      if (MOV.quieto() || !ACM9.una('mareaMar')) {
        i.style.transform = 'none';
        i.style.opacity = '1';
        return;
      }
      const a = ACM9.an(
        i,
        [
          { transform: 'scaleY(.2)', opacity: 0.4 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 520, easing: 'ease-out' },
        'marea',
      );
      const z = () => {
        i.style.transform = 'none';
        i.style.opacity = '1';
      };
      a.onfinish = a.oncancel = z;
    },
    /* 9. la bandera flamea una vez */
    bandera(i) {
      if (MOV.quieto() || !i || !ACM9.una('bandera')) return;
      ACM9.an(
        i,
        [
          { transform: 'skewX(0deg)' },
          { transform: 'skewX(-16deg)' },
          { transform: 'skewX(10deg)' },
          { transform: 'none' },
        ],
        { duration: 480 },
        'bandera',
      );
    },
    /* 10. el barco cruza de isla a isla */
    barco(el, pts) {
      if (!el || pts.length < 2) return;
      const fin = 'translate(' + (pts.at(-1)[0] - pts[0][0]) + 'px,' + (pts.at(-1)[1] - pts[0][1]) + 'px)';
      el.style.transformBox = 'fill-box';
      if (MOV.quieto() || !ACM9.una('barco' + pts.length)) {
        el.style.transform = fin;
        return;
      }
      const K = pts.map((p, i) => ({
        transform: 'translate(' + (p[0] - pts[0][0]) + 'px,' + (p[1] - pts[0][1]) + 'px)',
        offset: i / (pts.length - 1),
      }));
      const a = ACM9.an(el, K, { duration: 600, easing: 'ease-in-out' }, 'barco');
      const z = () => {
        el.style.transform = fin;
      };
      a.onfinish = a.oncancel = z;
    },
    /* 11. el perfil de la montaña se dibuja noche por noche */
    montana(p) {
      if (!p) return;
      p.style.strokeDasharray = '1';
      if (MOV.quieto() || !ACM9.una('montana')) {
        p.style.strokeDashoffset = '0';
        return;
      }
      const a = ACM9.an(
        p,
        [
          { strokeDasharray: '1 1', strokeDashoffset: 1 },
          { strokeDasharray: '1 1', strokeDashoffset: 0 },
        ],
        { duration: 600, easing: 'ease-in-out' },
        'montana',
      );
      const z = () => {
        p.style.strokeDashoffset = '0';
      };
      a.onfinish = a.oncancel = z;
    },
    /* 12. el sendero se completa con cada punto listo */
    sendero(p, f) {
      if (!p) return;
      p.style.strokeDasharray = '1';
      p.style.strokeDashoffset = String(1 - f);
      if (MOV.quieto()) return;
      ACM9.an(
        p,
        [{ strokeDashoffset: 1 }, { strokeDashoffset: 1 - f }],
        { duration: 480, easing: 'ease-out' },
        'sendero',
      );
    },
    /* 13. el día pasa a noche una sola vez */
    noche(box) {
      if (!box || box.dataset.ya) return;
      box.dataset.ya = 1;
      let capa = box.querySelector('.r5noche');
      if (!capa) {
        capa = h('i', { class: 'r5noche', 'aria-hidden': 'true' });
        box.append(capa);
      }
      if (MOV.quieto()) {
        capa.style.opacity = 1;
        return;
      }
      const a = ACM9.an(capa, [{ opacity: 0 }, { opacity: 1 }], { duration: 520 }, 'noche');
      const z = () => {
        capa.style.opacity = 1;
      };
      a.onfinish = a.oncancel = z;
    },
    /* 14. las estrellas aparecen de a una */
    estrellas(box) {
      if (!box) return;
      box.replaceChildren(
        ...Array.from({ length: 12 }, (_, i) =>
          h('i', { style: 'left:' + (8 + i * 7) + '%;top:' + (18 + ((i * 13) % 60)) + '%' }),
        ),
      );
      if (MOV.quieto() || !ACM9.una('estrellas')) return;
      [...box.children].forEach((e, i) =>
        ACM9.an(
          e,
          [
            { opacity: 0, transform: 'scale(.4)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 240, delay: i * 28 },
          'estrellas',
        ),
      );
    },
    /* 15. el sello cae en su casillero */
    sello(L) {
      if (MOV.quieto()) return;
      L.slice(0, 8).forEach((e, i) =>
        ACM9.an(
          e,
          [
            { transform: 'translateY(-16px) rotate(-8deg)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 340, delay: i * 36 },
          'sello',
        ),
      );
    },
  });
}
