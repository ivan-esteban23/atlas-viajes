import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { VLO } from './dia-del-vuelo';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { NTF } from './notificaciones';
import { NUB } from './nube';
import { SIL } from './silencio';
import { GRB } from './utiles';
import { DZ } from './ventana';

/* ===== avisos con el Atlas cerrado: el Worker de la persona despierta al equipo a la hora justa =====
   A Cloudflare van la dirección de envío y las horas. Los textos quedan aquí, en una caché que lee sw.js. */
export const CIE: any = {
  CA: 'avisos-atlas',
  DIAS: 30,
  ESP: 9e4,
  PR: 'prueba-cerrado',
  est: '',
  lee() {
    const v = FZ.obj('cerrado');
    return {
      on: v.on === 1 ? 1 : 0,
      id: /^[a-f0-9]{32}$/.test(v.id) ? v.id : '',
      pub: typeof v.pub === 'string' ? v.pub : '',
      h: typeof v.h === 'string' ? v.h : '',
      t: FZ.nu(v.t, 1e14) || 0,
      re: v.re === 1 ? 1 : 0,
      pr: FZ.nu(v.pr, 1e14) || 0,
    };
  },
  pon(o) {
    return GRB('cerrado', { ...CIE.lee(), ...o });
  },
  on: () => !!CIE.lee().on && NUB.on(),
  puede: () => 'PushManager' in window && 'caches' in window && !NTF.falta(),
  /* --- lo que lee sw.js: la agenda con sus textos y qué avisos ya salieron --- */
  async caja(k, def) {
    try {
      const r = await (await caches.open(CIE.CA)).match('./' + k);
      return r ? await r.json() : def;
    } catch (e) {
      return def;
    }
  },
  async mete(k, v) {
    try {
      await (
        await caches.open(CIE.CA)
      ).put('./' + k, new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json' } }));
    } catch (e) {}
  },
  vistos: () => CIE.caja('vistos', {}),
  async anota(k) {
    const V = await CIE.vistos(),
      n = Date.now();
    V[k] = n;
    await CIE.mete(
      'vistos',
      Object.fromEntries(Object.entries(V).filter(([, t]) => (t as any) > ((n - 1728e5) as any))),
    );
  },
  async agenda() {
    const n = Date.now(),
      V = NTF.lee(),
      c = CIE.lee(),
      L = NTF.activa()
        ? (await NTF.agenda(n - 6e4, n + CIE.DIAS * 864e5)).filter((e) => !V.no.includes(e.g)).slice(0, 299)
        : [];
    if (c.pr > n - 6e4)
      L.push({ k: CIE.PR + '|' + c.pr, t: c.pr, i: '🔔', n: 'Así te llegarán los avisos', x: '', f: 'man' });
    return L.map((e) => ({
      k: e.k,
      t: Math.round(e.t),
      ti: e.i + ' ' + IDM.t(e.n),
      x: V.det ? e.x || '' : '',
      f: e.f,
    }));
  },
  /* --- envío: solo cuando cambian las horas, y una vez al día para renovar --- */
  async manda(m, body?) {
    const c = NUB.cfg(),
      K = await NUB.llaves(c.k),
      r = CIE.lee();
    let x;
    try {
      x = await fetch(c.u + '/avisos/' + (m === 'GET' ? 'llave' : r.id), {
        method: m,
        body,
        keepalive: true,
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(3e4),
        headers: { Authorization: 'Bearer ' + K.pase, ...(body ? { 'Content-Type': 'text/plain' } : {}) },
      });
    } catch (e) {
      throw NUB.falla('red');
    }
    if (x.ok) return x.json();
    throw NUB.falla({ 401: 'codigo', 404: 'viejo', 501: 'base', 429: 'limite' }[x.status] || 'serv');
  },
  async suscribe(pub) {
    const r = await navigator.serviceWorker.ready,
      ll = NUB.de64(pub.replace(/-/g, '+').replace(/_/g, '/'));
    let s = await r.pushManager.getSubscription();
    if (s && (!s.options.applicationServerKey || NUB.b64(s.options.applicationServerKey) !== NUB.b64(ll))) {
      await s.unsubscribe();
      s = null;
    }
    return s || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: ll });
  },
  sube(ya?) {
    if (!CIE.on()) return Promise.resolve();
    clearTimeout(CIE.re);
    CIE.fila = (CIE.fila || Promise.resolve())
      .then(async () => {
        if (!CIE.on()) return;
        const L = await CIE.agenda(),
          g = JSON.stringify([L, SIL.v(), IDM.l]);
        if (g !== CIE.ult) {
          await CIE.mete('agenda', {
            L,
            sil: SIL.v(),
            l: IDM.l,
            ti: IDM.t('Atlas de Viajes'),
            x: IDM.t('Abre el Atlas para ver tus avisos'),
          });
          CIE.ult = g;
        }
        const c = CIE.lee(),
          n = Date.now();
        if (Notification.permission !== 'granted') {
          CIE.est = 'permiso';
          return;
        }
        const s = await CIE.suscribe(c.pub),
          t = [...new Set(L.map((e) => e.t))].filter((x) => (x as any) > (n as any)),
          h = NUB.hex(
            await crypto.subtle.digest(
              'SHA-256',
              new TextEncoder().encode(JSON.stringify([NUB.cfg().u, NUB.cfg().k, s.endpoint, t])),
            ),
          ).slice(0, 24);
        if (!ya && n - c.t < 864e5 && c.h === h) return;
        const r = await CIE.manda('PUT', JSON.stringify({ ep: s.endpoint, t }));
        CIE.est = '';
        if (r.pub !== c.pub) {
          CIE.pon({ pub: r.pub, re: r.reloj ? 1 : 0 });
          await CIE.suscribe(r.pub);
          return CIE.despues(500);
        }
        CIE.pon({ h, t: n, re: r.reloj ? 1 : 0 });
      })
      .catch((e) => {
        CIE.est = e.c || 'envio';
        if (!e.c) console.error(e);
      });
    return CIE.fila;
  },
  despues(n?) {
    if (!CIE.lee().on) return;
    clearTimeout(CIE.re);
    CIE.re = setTimeout(() => CIE.sube(), n || 1500);
  },
  async activa() {
    if (Notification.permission !== 'granted' || !NTF.lee().on) {
      if ((await NTF.prende()) !== 'granted') throw NUB.falla('permiso');
    }
    const r = await CIE.manda('GET');
    let s;
    try {
      s = await CIE.suscribe(r.pub);
    } catch (e) {
      console.error(e);
      throw NUB.falla('envio');
    }
    const c = CIE.lee();
    CIE.pon({
      on: 1,
      id: c.id || NUB.hex(crypto.getRandomValues(new Uint8Array(16))),
      pub: r.pub,
      re: r.reloj ? 1 : 0,
      h: '',
      t: 0,
      pr: 0,
    });
    await CIE.sube(1);
    if (CIE.est) {
      const e = CIE.est;
      CIE.pon({ on: 0 });
      throw NUB.falla(e);
    }
    return s;
  },
  /* deja de avisar en este equipo; si no hay internet, la dirección deja de servir igual y el Worker la borra al primer intento */
  async apaga() {
    const c = CIE.lee();
    if (!c.id) return;
    clearTimeout(CIE.re);
    if (NUB.cfg()) await Promise.race([CIE.manda('DELETE').catch(() => {}), new Promise((r) => setTimeout(r, 4e3))]);
    try {
      const r = await navigator.serviceWorker.getRegistration(),
        s = r && (await r.pushManager.getSubscription());
      if (s) await s.unsubscribe();
    } catch (e) {}
    try {
      await caches.delete(CIE.CA);
    } catch (e) {}
    try {
      localStorage.removeItem('atlas-cerrado');
    } catch (e) {}
    CIE.est = '';
    CIE.ult = '';
  },
  get QUE() {
    return {
      ...NUB.QUE,
      viejo: 'Tu Worker todavía tiene el código anterior. Copia el código nuevo, pégalo y toca «Deploy».',
      permiso: 'Falta tu permiso para mostrar notificaciones en este equipo.',
      envio: 'Este navegador no pudo conectarse con su servicio de avisos. Prueba con Chrome, Edge o Safari.',
    };
  },
  guia(listo) {
    const en = (t) => HER.nt('b', t),
      er = h('div', { class: 'err', role: 'alert' }),
      c = NUB.cfg(),
      paso = (n, t, ...x) =>
        h(
          'li',
          null,
          h('span', { class: 'nun', 'aria-hidden': 'true' }, String(n)),
          h('div', null, h('h4', null, t), ...x),
        ),
      bt = HER.btn('Comprobar y activar', async () => {
        bt.disabled = true;
        er.textContent = '';
        try {
          await CIE.activa();
          listo();
        } catch (e) {
          er.textContent = CIE.QUE[e.c] || CIE.QUE.serv;
        }
        bt.disabled = false;
      });
    return [
      h(
        'ol',
        { class: 'nup' },
        paso(
          1,
          'Pega el código nuevo',
          h(
            'p',
            null,
            h('span', null, 'En Cloudflare, abre tu Worker'),
            ' ',
            en('atlas-datos'),
            ' → ',
            en('Edit code'),
            '. ',
            h('span', null, 'Borra todo lo que aparece, pega el código y toca'),
            ' ',
            en('Deploy'),
            '.',
          ),
          h(
            'div',
            { class: 'links' },
            HER.btn(
              'Copiar código para Cloudflare',
              async () => NUB.copia(await NUB.codigo(c.k), 'Código copiado: pégalo en Cloudflare'),
              'sm',
            ),
            h(
              'a',
              {
                class: 'btn ghost sm',
                href: 'https://dash.cloudflare.com/?to=/:account/workers-and-pages',
                target: '_blank',
                rel: 'noopener',
              },
              'Abrir Workers',
            ),
          ),
          h(
            'p',
            { class: 'nota2' },
            'Tu viaje guardado no se toca: el código nuevo hace lo mismo que el anterior y además avisa.',
          ),
        ),
        paso(
          2,
          'Ponle un reloj',
          h(
            'p',
            null,
            h('span', null, 'En ese Worker, abre'),
            ' ',
            en('Settings'),
            ' → ',
            en('Triggers'),
            ' → ',
            en('Cron Triggers'),
            '. ',
            h('span', null, 'Agrega uno con esta expresión, que significa «cada minuto»:'),
          ),
          h('div', { class: 'nuk' }, HER.nt('code', '* * * * *')),
          h(
            'div',
            { class: 'links' },
            HER.btn('Copiar', () => NUB.copia('* * * * *', 'Copiado'), 'ghost sm'),
          ),
        ),
        paso(3, 'Actívalo en este equipo', h('p', null, 'En tus otros equipos solo hará falta este paso.'), er, bt),
      ),
    ];
  },
  abre() {
    const c = h('div');
    let d, re;
    const er = h('div', { class: 'err', role: 'alert' }),
      pin = async () => {
        const m = NTF.falta() || (CIE.puede() ? '' : 'nav'),
          a = !m && CIE.on(),
          v = CIE.lee(),
          V = a && v.pr ? await CIE.vistos() : {},
          n = Date.now(),
          ll = V[CIE.PR + '|' + v.pr];
        const cab = (i, t, ...x) =>
          h(
            'div',
            { class: 'fzt ntc' + (a ? ' si' : '') },
            h('i', { 'aria-hidden': 'true', 'data-nt': true }, i),
            h('b', { role: 'status' }, t),
            ...x,
          );
        if (m)
          c.replaceChildren(
            cab(
              '🔕',
              'Apagados en este equipo',
              m === 'ios'
                ? h(
                    'p',
                    null,
                    'En iPhone y iPad, primero agrega el Atlas a la pantalla de inicio y ábrelo desde ese icono.',
                  )
                : h('p', null, NTF.POR[m]),
            ),
          );
        else if (!NUB.on())
          c.replaceChildren(
            cab(
              '🔕',
              'Apagados en este equipo',
              h('p', null, 'Usan tu propio Cloudflare. Primero activa «Computador y teléfono al día» en este equipo.'),
              h(
                'div',
                { class: 'links', style: 'justify-content:center' },
                HER.btn('Empezar', () => {
                  d.close();
                  NUB.guia();
                }),
                HER.btn(
                  'Ya tengo un código',
                  () => {
                    d.close();
                    NUB.entra();
                  },
                  'ghost',
                ),
              ),
            ),
          );
        else if (!a)
          c.replaceChildren(
            cab('🔕', 'Apagados en este equipo'),
            ...CIE.guia(() => {
              toast('Activados. Ahora haz la prueba');
              pin();
            }),
          );
        else
          c.replaceChildren(
            cab(
              '🔔',
              'Activados en este equipo',
              v.pr && ll
                ? h(
                    'p',
                    { class: 'cok' },
                    h('span', null, 'La prueba llegó a las'),
                    ' ',
                    HER.nt('b', VLO.hm(new Date(ll))),
                  )
                : v.pr && n - v.pr < 18e4
                  ? h(
                      'p',
                      null,
                      h('b', null, 'Ahora cierra el Atlas.'),
                      ' ',
                      h('span', null, 'El aviso llega en uno a tres minutos. Después vuelve aquí.'),
                    )
                  : v.pr
                    ? h(
                        'p',
                        null,
                        'La prueba no ha llegado. Revisa el reloj del paso 2: Cloudflare puede tardar hasta 15 minutos en ponerlo en marcha.',
                      )
                    : h('p', null, 'Falta comprobarlo: pide un aviso de prueba y cierra el Atlas.'),
              h(
                'div',
                { class: 'links', style: 'justify-content:center' },
                HER.btn(
                  v.pr ? 'Probar otra vez' : 'Probar con el Atlas cerrado',
                  async (e) => {
                    e.currentTarget.disabled = true;
                    CIE.pon({ pr: Date.now() + 6e4 });
                    await CIE.sube(1);
                    if (CIE.est) {
                      er.textContent = CIE.QUE[CIE.est] || CIE.QUE.serv;
                      CIE.pon({ pr: 0 });
                    }
                    pin();
                  },
                  v.pr ? 'ghost' : '',
                ),
                HER.btn(
                  'Apagar',
                  async (e) => {
                    e.currentTarget.disabled = true;
                    await CIE.apaga();
                    pin();
                  },
                  'ghost',
                ),
              ),
            ),
            er,
            CIE.est
              ? h('p', { class: 'avi1 mal' }, CIE.QUE[CIE.est] || CIE.QUE.serv)
              : v.re
                ? h('p', { class: 'nota2' }, 'El reloj de tu Worker está andando.')
                : h(
                    'p',
                    { class: 'avi1 mal' },
                    'El reloj de tu Worker todavía no responde. Si acabas de ponerlo, puede tardar hasta 15 minutos.',
                  ),
            h('details', { class: 'ced' }, h('summary', null, 'Pasos para Cloudflare'), CIE.guia(pin)[0]),
          );
      };
    d = DZ.dia(
      'Avisos con el Atlas cerrado',
      h('p', { class: 'm' }, 'Tu computador o tu teléfono te avisan aunque hayas cerrado el Atlas.'),
      c,
      h('h4', { class: 'fzq' }, 'Qué se guarda y dónde'),
      h(
        'ul',
        { class: 'cel' },
        h(
          'li',
          null,
          'En tu Cloudflare: la dirección de envío de este equipo, las horas de tus avisos y una llave de firma.',
        ),
        h('li', null, 'En este equipo: los textos. No salen de aquí.'),
        h(
          'li',
          null,
          'La señal pasa por el servicio de avisos de tu navegador (Google, Apple, Mozilla o Microsoft), sin contenido.',
        ),
        h('li', null, 'Cabe en el plan gratis de Cloudflare.'),
      ),
      FZ.nota(
        'Abre el Atlas al menos una vez al mes: las horas se preparan para los próximos 30 días. Si cambias algo en otro equipo, ábrelo también en este para que sus horas queden al día.',
      ),
      FZ.nota('El equipo necesita internet. En el computador, el navegador debe estar abierto o en segundo plano.'),
    );
    pin();
    re = setInterval(async () => {
      if (!c.isConnected) return clearInterval(re);
      const v = CIE.lee();
      if (!v.on || !v.pr || c.querySelector('.cok')) return;
      const V = await CIE.vistos(),
        l = V[CIE.PR + '|' + v.pr],
        p = Date.now() - v.pr;
      if (l || (p > 18e4 && p < 19e4)) pin();
    }, 5e3);
  },
  arma() {
    /* cualquier cambio guardado puede mover una hora */
    HER.graba = (k, v) => {
      const r = GRB(k, v);
      if (k !== 'avisados' && k !== 'cerrado') CIE.despues();
      return r;
    };
    const ol = NUB.olvida;
    NUB.olvida = async () => {
      await CIE.apaga();
      return ol();
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) CIE.sube();
    });
    setInterval(() => CIE.sube(), 6e4);
    setTimeout(() => CIE.sube(), 4e3);
  },
};
