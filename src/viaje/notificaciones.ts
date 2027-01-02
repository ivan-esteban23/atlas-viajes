import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { go } from '../nucleo/navegacion';
import { PLAN } from '../nucleo/plan';
import { AGE } from './agenda';
import { AVI } from './avisos';
import { CIE } from './avisos-cerrado';
import { CHK } from './check-in';
import { LOK } from './consigna';
import { VLO } from './dia-del-vuelo';
import { FZ } from './formularios';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { RET } from './hora-de-volver';
import { PAG } from './pagos-y-plazos';
import { RCP } from './plata-por-devolver';
import { VJ } from './preparar';
import { SPF } from './protector-solar';
import { RCD } from './recordatorios';
import { REM } from './remedios';
import { RSV } from './reservas';
import { SIL } from './silencio';
import { TMP } from './temporizadores';
import { mas1 } from './utiles';
import { DZ } from './ventana';
import { VIS } from './vistas';

/* ===== notificaciones del equipo: lo que tiene hora en Mi viaje, con el Atlas abierto o en segundo plano =====
   Nada sale del equipo: la página misma mira la hora y le pide al navegador que muestre el aviso. */
export const NTF = {
  G: [
    ['rec', '⏰', 'Recordatorios'],
    ['tmp', '⏲️', 'Temporizadores y hora de volver'],
    ['via', '✈️', 'Vuelos y reservas'],
    ['equ', '🧳', 'Equipaje en consigna'],
    ['rem', '💊', 'Remedios'],
    ['sol', '🧴', 'Protector solar'],
    ['pla', '💳', 'Pagos y plata por recuperar'],
    ['man', '🌤️', 'Resumen de la mañana'],
  ],
  /* qué se abre al tocar cada una */
  A: {
    rec: () => RCD.abre(),
    tmp: () => TMP.abre(),
    ret: () => RET.abre(),
    chk: () => CHK.abre(),
    via: () => VIS.abre('hoy'),
    vue: () => VIS.abre('vuelo'),
    equ: () => LOK.abre(),
    rem: () => VIS.abre('hoy'),
    sol: () => SPF.abre(),
    pag: () => VIS.abre('pagos'),
    pla: () => RCP.abre(),
    man: () => AVI.abre(),
  },
  M: 9e5,
  oc: false,
  POR: {
    web: 'Aquí no se pueden activar. Funcionan en la dirección web del Atlas.',
    nav: 'Este navegador no permite notificaciones. Prueba con Chrome, Edge o Safari.',
    bloq: 'Están bloqueadas en este navegador. Permítelas en los ajustes del sitio y vuelve aquí.',
  },
  lee() {
    const v = FZ.obj('notificaciones');
    return {
      on: v.on === 1 ? 1 : 0,
      no: (Array.isArray(v.no) ? v.no : []).filter((x) => NTF.G.some((g) => g[0] === x)),
      det: v.det === 0 ? 0 : 1,
      d: FZ.nu(v.d, 1e14) || 0,
    };
  },
  pon(o) {
    return HER.graba('notificaciones', { ...NTF.lee(), ...o });
  },
  ios: () =>
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  /* '' si se puede pedir; si no, por qué no */
  falta() {
    if (VJ.claude) return 'web';
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !isSecureContext)
      return NTF.ios() ? 'ios' : 'nav';
    return Notification.permission === 'denied' ? 'bloq' : '';
  },
  activa: () => !NTF.falta() && Notification.permission === 'granted' && !!NTF.lee().on,
  /* lo que tiene hora entre a y b: {g grupo, k clave, t momento, i, n texto propio de la página, x texto de la persona, f qué abre, s si ya suena solo} */
  async agenda(a, b) {
    const o = [],
      p = (g, k, t, i, n, x, f, s?) => {
        if (t >= a && t <= b) o.push({ g, k: k + '|' + t, t, i, n, x: x || '', f, s: s || 0 });
      },
      D = Array.from({ length: Math.min(40, FZ.entre(HER.iso(new Date(a)), HER.iso(new Date(b))) + 1) }, (_, i) =>
        mas1(HER.iso(new Date(a)), i),
      ),
      pr = (f) => {
        try {
          f();
        } catch (e) {
          console.error(e);
        }
      };
    pr(() =>
      RCD.lee().forEach((x) =>
        (x.r ? D.filter((f) => f >= x.f && f !== x.ya) : x.ya ? [] : [x.f]).forEach((f) =>
          p('rec', 'r' + x.id, FZ.mom(f, x.h), '⏰', 'Recordatorio', x.t, 'rec', 1),
        ),
      ),
    );
    pr(() =>
      TMP.lee().forEach((x) => p('tmp', 't' + x.id, x.f, x.i, 'Temporizador listo', x.p ? IDM.t(x.t) : x.t, 'tmp', 1)),
    );
    pr(() => {
      const v = RET.lee();
      if (v) p('tmp', 'v', RET.sale(v), '🏃', 'Es hora de volver', v.t, 'ret', 1);
    });
    pr(() =>
      LOK.lee().forEach((x) =>
        p('equ', 'k' + x.id, x.h - 36e5, '🧳', 'Retira tu equipaje en menos de una hora', x.t, 'equ', 1),
      ),
    );
    pr(() => {
      const V = CHK.lee();
      HER.lee('reservas').L.forEach((r) => {
        if (!r.h || !AGE.RE.test(r.h) || r.k === 'hotel') return;
        const t = FZ.mom(r.f, r.h);
        if (r.k === 'vuelo') {
          if (!V.ya[r.id]) p('via', 'c' + r.id, t - V.h * 36e5, '🎫', 'Ya puedes hacer el check-in', r.t, 'chk');
          const s = VLO.pasos(r.f, r.h, VLO.dato(r.id)).find((y) => y[1] === '🚕');
          if (s) p('via', 's' + r.id, +s[0], '🚕', 'Sal hacia el aeropuerto', r.t + ' · ' + r.h, 'vue');
        } else p('via', 'q' + r.id, t - 36e5, RSV.K[r.k][1], 'En una hora', r.t + ' · ' + r.h, 'via');
      });
    });
    /* el nombre del remedio no se muestra: el aviso puede verse con la pantalla bloqueada */
    pr(() => {
      const V = REM.lee();
      if (V.L.length)
        [mas1(D[0], -1), ...D, mas1(D[D.length - 1], 1)].forEach((f) =>
          V.L.forEach((x) =>
            x.h.forEach((y) => {
              if (!V.t[f + '|' + x.id + '|' + y])
                p('rem', 'm', +REM.inst(V.z || REM.mia(), f, y), '💊', 'Toca un remedio', '', 'rem');
            }),
          ),
        );
    });
    pr(() => {
      const t = SPF.t();
      if (t) p('sol', 's', t + SPF.D, '🧴', 'Toca ponerse protector solar otra vez', '', 'sol');
    });
    pr(() =>
      PAG.lee()
        .L.filter((x) => !x.ok)
        .forEach((x) =>
          [
            [-1, 'Vence mañana'],
            [0, 'Vence hoy'],
          ].forEach(([n, m]) => p('pla', 'p' + x.id, FZ.mom(mas1(x.f, n), '09:00'), '💳', m, x.t, 'pag')),
        ),
    );
    pr(() =>
      RCP.lee()
        .filter((x) => !x.ya)
        .forEach((x) =>
          [
            [-1, 'Mañana recupera'],
            [0, 'Recupera hoy'],
          ].forEach(([n, m]) =>
            p(
              'pla',
              'd' + x.id,
              FZ.mom(mas1(x.f, n), '09:00'),
              '💰',
              m,
              GAS.plata(x.m, x.cur) + ' · ' + (x.p ? IDM.t(x.t) : x.t),
              'pla',
            ),
          ),
        ),
    );
    const X = await AVI.viaje();
    if (X.fin)
      D.filter((f) => f >= PLAN.ini && f <= X.fin).forEach((f) =>
        p('man', 'j', FZ.mom(f, '08:00'), '🌤️', 'Buenos días. Mira tus avisos de hoy', '', 'man'),
      );
    const u = new Set();
    return o.filter((x) => !u.has(x.k) && u.add(x.k)).sort((x, y) => x.t - y.t);
  },
  async muestra(e) {
    const V = NTF.lee(),
      op = {
        body: V.det ? e.x : '',
        icon: 'icono-192.png',
        tag: 'atlas-' + e.k,
        lang: IDM.l,
        data: { f: e.f },
        silent: SIL.v() || (!!e.s && !document.hidden),
      },
      ti = e.i + ' ' + IDM.t(e.n);
    const r = await navigator.serviceWorker.getRegistration();
    if (r && r.active) {
      await r.showNotification(ti, op);
      return;
    }
    const n = new Notification(ti, op);
    n.onclick = () => {
      window.focus();
      n.close();
      NTF.va(e.f);
    };
  },
  va(f) {
    const x = Object.prototype.hasOwnProperty.call(NTF.A, f) && NTF.A[f];
    if (!x) return;
    document.querySelectorAll('dialog[open]').forEach((d) => (d as any).close());
    go('viaje');
    x();
  },
  /* cada aviso sale una vez; si el equipo durmió, hasta un cuarto de hora tarde */
  async late() {
    if (NTF.oc || !NTF.activa()) return;
    NTF.oc = true;
    try {
      const V = NTF.lee(),
        n = Date.now(),
        L = (await NTF.agenda(Math.max(V.d, n - NTF.M), n)).filter((e) => !V.no.includes(e.g));
      const re = CIE.on() && !CIE.est && navigator.onLine,
        X = re ? await CIE.vistos() : {};
      for (const e of L) {
        const W = FZ.obj('avisados');
        if (W[e.k] || X[e.k] || (re && n - e.t < CIE.ESP)) continue;
        const Z = Object.fromEntries(Object.entries(W).filter(([, t]) => (t as any) > ((n - 1728e5) as any)));
        Z[e.k] = n;
        if (!HER.graba('avisados', Z)) break;
        await NTF.muestra(e);
        if (re) await CIE.anota(e.k);
      }
    } catch (e) {
      console.error(e);
    } finally {
      NTF.oc = false;
    }
  },
  async prende() {
    let p = 'denied';
    try {
      p = await Notification.requestPermission();
    } catch (e) {}
    if (p === 'granted') {
      NTF.pon({ on: 1, d: Date.now() });
      toast('Notificaciones activadas');
      NTF.muestra({ i: '🔔', n: 'Así te llegarán los avisos', x: '', k: 'prueba', f: 'man' }).catch(() =>
        toast('No se pudo mostrar la notificación'),
      );
    }
    return p;
  },
  /* todo lo que viene, al calendario: ahí avisa aunque el Atlas esté cerrado. El identificador fijo evita repetidos al guardarlo otra vez */
  async calendario() {
    const n = Date.now(),
      V = NTF.lee(),
      L = (await NTF.agenda(n + 6e4, n + 30 * 864e5))
        .filter((e) => !V.no.includes(e.g) && e.g !== 'man' && e.g !== 'sol')
        .slice(0, 300);
    if (!L.length) {
      toast('No hay nada con hora por venir');
      return;
    }
    let i = 0;
    const T = VLO.ics(
      L.map((e) => [new Date(e.t), e.i, IDM.t(e.n) + (V.det && e.x ? ': ' + e.x : '')]),
      'Atlas de Viajes',
    )
      .replace(/UID:[^\r\n]*/g, () => 'UID:' + L[i++].k.replace(/[^\w-]/g, '-') + '@atlas-de-viajes')
      .replace(/TRIGGER:-PT15M/g, 'TRIGGER:PT0M');
    try {
      await VJ.bajar('atlas-avisos.ics', T, 'text/calendar');
    } catch (e) {
      toast('No se pudo guardar');
    }
  },
  abre() {
    const c = h('div'),
      pr = h('div', { class: 'fzl' }),
      sw = (i, n, v, fn) =>
        h(
          'label',
          { class: 'fzi nti' },
          HER.nt('i', i),
          h('div', null, h('b', null, n)),
          h('input', { type: 'checkbox', checked: v ? '' : null, on: { change: (e) => fn(e.target.checked) } }),
        ),
      prox = async () => {
        const V = NTF.lee(),
          n = Date.now(),
          L = (await NTF.agenda(n, n + 7 * 864e5)).filter((e) => !V.no.includes(e.g)).slice(0, 5);
        if (!pr.isConnected) return;
        pr.replaceChildren(
          ...(L.length
            ? L.map((e) => {
                const d = new Date(e.t),
                  f = HER.iso(d);
                return h(
                  'div',
                  { class: 'fzi' },
                  HER.nt('i', e.i),
                  h(
                    'div',
                    null,
                    h('b', null, e.n),
                    e.x && V.det ? HER.nt('small', e.x) : null,
                    HER.nt('small', (f === FZ.hoy() ? '' : FZ.corta(f) + ' · ') + VLO.hm(d)),
                  ),
                );
              })
            : [h('p', { class: 'm' }, 'Nada con hora en los próximos siete días.')]),
        );
      },
      T = NTF.POR,
      pin = () => {
        const m = NTF.falta(),
          on = NTF.activa(),
          V = NTF.lee();
        c.replaceChildren(
          h(
            'div',
            { class: 'fzt ntc' + (on ? ' si' : '') },
            h('i', { 'aria-hidden': 'true', 'data-nt': true }, on ? '🔔' : '🔕'),
            h('b', { role: 'status' }, on ? 'Activadas en este equipo' : 'Apagadas en este equipo'),
            m === 'ios'
              ? h(
                  'ol',
                  null,
                  h('li', null, 'Abre el Atlas en Safari y toca Compartir.'),
                  h('li', null, 'Elige «Agregar a inicio».'),
                  h('li', null, 'Abre el Atlas desde ese icono y vuelve aquí.'),
                )
              : m
                ? h('p', null, T[m])
                : null,
            m
              ? null
              : h(
                  'div',
                  { class: 'links', style: 'justify-content:center' },
                  on
                    ? HER.btn(
                        'Probar una ahora',
                        () =>
                          NTF.muestra({ i: '🔔', n: 'Así te llegarán los avisos', x: '', k: 'prueba', f: 'man' }).catch(
                            () => toast('No se pudo mostrar la notificación'),
                          ),
                        'ghost',
                      )
                    : HER.btn('Activar notificaciones', async (e) => {
                        e.currentTarget.disabled = true;
                        await NTF.prende();
                        pin();
                      }),
                  on
                    ? HER.btn(
                        'Apagar',
                        () => {
                          NTF.pon({ on: 0 });
                          pin();
                        },
                        'ghost',
                      )
                    : null,
                ),
          ),
          h('h4', { class: 'fzq' }, 'De qué te aviso'),
          h(
            'div',
            { class: 'fzl ntg' },
            ...NTF.G.map(([k, i, n]) =>
              sw(i, n, !V.no.includes(k), (s) => {
                const W = NTF.lee();
                NTF.pon({ no: s ? W.no.filter((x) => x !== k) : [...W.no, k] });
                prox();
              }),
            ),
            sw('👁️', 'Mostrar los detalles', V.det, (s) => {
              NTF.pon({ det: s ? 1 : 0 });
              prox();
            }),
          ),
          h('h4', { class: 'fzq' }, 'Lo próximo'),
          pr,
          h(
            'div',
            { class: 'links' },
            HER.btn('Guardar lo próximo en mi calendario', () => NTF.calendario(), 'ghost'),
          ),
          h('h4', { class: 'fzq' }, 'Con el Atlas cerrado'),
          h(
            'div',
            { class: 'links' },
            h(
              'p',
              { class: 'm', style: 'margin:0;flex:1 1 200px' },
              CIE.on() ? 'Activados en este equipo' : 'También pueden llegar si cierras el Atlas.',
            ),
            HER.btn(CIE.on() ? 'Abrir' : 'Cómo activarlos', () => CIE.abre(), 'ghost'),
          ),
          CIE.on()
            ? ''
            : FZ.nota(
                'Llegan mientras el Atlas está abierto, aunque uses otra pestaña u otro programa. En el teléfono pueden no llegar si sales del Atlas o apagas la pantalla. Para no depender de eso, guárdalo en tu calendario.',
              ),
          CIE.on()
            ? FZ.nota('Se activan por separado en cada equipo.')
            : FZ.nota('Se activan por separado en cada equipo y nada sale de él.'),
        );
        prox();
      };
    DZ.dia(
      'Notificaciones',
      h('p', { class: 'm' }, 'Que tu computador o tu teléfono te avisen lo que tiene hora en tu viaje.'),
      c,
    );
    pin();
  },
  arma() {
    setInterval(NTF.late, 15e3);
    document.addEventListener('visibilitychange', NTF.late);
    NTF.late();
    if ('serviceWorker' in navigator)
      navigator.serviceWorker.addEventListener('message', (e) => {
        if (e.data && e.data.atlas === 'aviso') NTF.va(e.data.f);
      });
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarNTF() {
  VJ.propias.push('atlas-notificaciones', 'atlas-avisados');
  NTF.arma();
}
