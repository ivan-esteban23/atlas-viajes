import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { NUB } from './nube';
import { PAG } from './pagos-y-plazos';
import { PES } from './peso-maleta';
import { VJ } from './preparar';
import { QR } from './qr';
import { TRI } from './varios-viajes';

/* --- códigos QR: el wifi del alojamiento y tus datos de contacto. Quedan solo en este equipo --- */
export const QRU = {
  v: 'w',
  k: 0,
  lee() {
    const v = store.get('qr', null) || {},
      t = (x, n) => (typeof x === 'string' ? x.slice(0, n) : ''),
      y = v.y || {};
    return {
      w: (Array.isArray(v.w) ? v.w : [])
        .filter((x) => x && typeof x.r === 'string' && x.r)
        .slice(0, 20)
        .map((x) => ({ r: t(x.r, 64), c: t(x.c, 64), t: ['WPA', 'WEP', 'nopass'].includes(x.t) ? x.t : 'WPA' })),
      y: { n: t(y.n, 60), t: t(y.t, 40), e: t(y.e, 80) },
    };
  },
  esc: (s) => s.replace(/[\\;,:"]/g, '\\$&'),
  wifi: (x) => 'WIFI:T:' + x.t + ';S:' + QRU.esc(x.r) + ';' + (x.t === 'nopass' ? '' : 'P:' + QRU.esc(x.c) + ';') + ';',
  con(y) {
    const e = (s) => s.replace(/[\\;,]/g, '\\$&');
    return [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:;' + e(y.n) + ';;;',
      'FN:' + e(y.n),
      y.t && 'TEL;TYPE=CELL:' + y.t.replace(/[^\d+]/g, ''),
      y.e && 'EMAIL:' + e(y.e),
      'END:VCARD',
    ]
      .filter(Boolean)
      .join('\r\n');
  },
  dib(t, l) {
    const s = QR.svg(t);
    if (!s) return h('p', { class: 'm' }, 'Es demasiado largo para un código.');
    s.setAttribute('aria-label', IDM.t(l));
    return h('div', { class: 'qr' }, s);
  },
  abre() {
    const c = h('div'),
      I = (o, k, a) =>
        h('input', {
          type: 'text',
          autocomplete: 'off',
          autocapitalize: 'off',
          spellcheck: 'false',
          value: o[k] || null,
          ...a,
          on: {
            input: (e) => {
              o[k] = e.target.value;
              pi();
            },
          },
        });
    let pi = () => {},
      N = null;
    const wifi = () => {
        const V = QRU.lee();
        if (QRU.k >= V.w.length) QRU.k = 0;
        const x = N ? null : V.w[QRU.k];
        if (!x) {
          const o = (N = N || { r: '', c: '', t: 'WPA' }),
            er = h('div', { class: 'err', role: 'alert' }),
            s = h(
              'select',
              {
                on: {
                  change: (e) => {
                    o.t = e.target.value;
                    cl.hidden = o.t === 'nopass';
                  },
                },
              },
              h('option', { value: 'WPA' }, 'WPA (lo más común)'),
              h('option', { value: 'WEP' }, 'WEP (antiguo)'),
              h('option', { value: 'nopass' }, 'Sin clave'),
            ),
            cl = h('label', { class: 'field' }, 'Clave', I(o, 'c', { maxlength: '64' }));
          s.value = o.t;
          cl.hidden = o.t === 'nopass';
          pi = () => {};
          return h(
            'form',
            {
              class: 'plf',
              on: {
                submit: (e) => {
                  e.preventDefault();
                  if (!o.r.trim() || (o.t !== 'nopass' && !o.c)) {
                    er.textContent = 'Escribe el nombre de la red y su clave.';
                    return;
                  }
                  const W = QRU.lee();
                  W.w.unshift({ r: o.r.trim(), c: o.t === 'nopass' ? '' : o.c, t: o.t });
                  W.w = W.w.slice(0, 20);
                  if (HER.graba('qr', W)) {
                    N = null;
                    QRU.k = 0;
                    pin();
                  }
                },
              },
            },
            h(
              'p',
              { class: 'm' },
              'Escribe la clave una sola vez. Los demás apuntan la cámara al código y se conectan.',
            ),
            h('label', { class: 'field' }, 'Nombre de la red', I(o, 'r', { maxlength: '64' })),
            cl,
            h('label', { class: 'field' }, 'Seguridad', s),
            er,
            h(
              'div',
              { class: 'links' },
              h('button', { class: 'btn', type: 'submit' }, 'Crear código'),
              V.w.length
                ? HER.btn(
                    'Cancelar',
                    () => {
                      N = null;
                      pin();
                    },
                    'ghost',
                  )
                : null,
            ),
          );
        }
        return h(
          'div',
          null,
          h(
            'div',
            { class: 'chips' },
            ...V.w.map((y, i) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'data-nt': true,
                  'aria-pressed': i === QRU.k,
                  on: {
                    click: () => {
                      QRU.k = i;
                      pin();
                    },
                  },
                },
                y.r,
              ),
            ),
            h(
              'button',
              {
                class: 'chip',
                type: 'button',
                on: {
                  click: () => {
                    N = { r: '', c: '', t: 'WPA' };
                    pin();
                  },
                },
              },
              '+ Otra red',
            ),
          ),
          h(
            'div',
            { class: 'qru' },
            QRU.dib(QRU.wifi(x), 'Código QR del wifi'),
            HER.nt('b', x.r),
            x.c ? HER.nt('span', x.c) : null,
          ),
          h(
            'div',
            { class: 'links' },
            x.c
              ? HER.btn(
                  'Copiar la clave',
                  () =>
                    navigator.clipboard
                      ? navigator.clipboard.writeText(x.c).then(
                          () => toast('Copiado'),
                          () => toast('No se pudo copiar'),
                        )
                      : toast('No se pudo copiar'),
                  'ghost sm',
                )
              : null,
            HER.btn(
              'Borrar esta red',
              () => {
                const W = QRU.lee(),
                  A = JSON.stringify(W);
                W.w.splice(QRU.k, 1);
                HER.graba('qr', W);
                pin();
                HER.deshacer('Red borrada', () => {
                  HER.graba('qr', JSON.parse(A));
                  if (d.isConnected) pin();
                });
              },
              'ghost sm',
            ),
          ),
        );
      },
      con = () => {
        const y = QRU.lee().y,
          q = h('div', { class: 'qru' });
        if (!y.n) y.n = store.get('nombre', '') || '';
        let tm = 0;
        pi = () => {
          clearTimeout(tm);
          tm = setTimeout(() => {
            const W = QRU.lee();
            W.y = { n: y.n.trim(), t: y.t.trim(), e: y.e.trim() };
            HER.graba('qr', W);
          }, 400);
          q.replaceChildren(
            y.n.trim() && (y.t.trim() || y.e.trim())
              ? QRU.dib(QRU.con({ n: y.n.trim(), t: y.t.trim(), e: y.e.trim() }), 'Código QR de tu contacto')
              : h('p', { class: 'm' }, 'Escribe tu nombre y un teléfono o correo.'),
          );
        };
        const r = h(
          'div',
          null,
          h('p', { class: 'm' }, 'Para dar tu contacto a alguien que conociste: apunta su cámara y te guarda.'),
          h(
            'div',
            { class: 'plf' },
            h('label', { class: 'field' }, 'Tu nombre', I(y, 'n', { maxlength: '60' })),
            h(
              'label',
              { class: 'field' },
              'Teléfono, con código de país',
              I(y, 't', { type: 'tel', maxlength: '40', placeholder: '+56 9 …' }),
            ),
            h('label', { class: 'field' }, 'Correo (opcional)', I(y, 'e', { type: 'email', maxlength: '80' })),
          ),
          q,
        );
        pi();
        return r;
      },
      seg = h(
        'div',
        { class: 'gseg', role: 'group', 'aria-label': 'Qué código' },
        ...[
          ['w', 'Wifi'],
          ['c', 'Mi contacto'],
        ].map(([v, t]) =>
          h(
            'button',
            {
              type: 'button',
              'aria-pressed': QRU.v === v,
              on: {
                click: () => {
                  QRU.v = v;
                  N = null;
                  pin();
                },
              },
            },
            t,
          ),
        ),
      ),
      pin = () => {
        [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', QRU.v === 'wc'[i]));
        c.replaceChildren(QRU.v === 'w' ? wifi() : con());
      };
    const d = HAL.dia(
      'Códigos QR',
      seg,
      c,
      h('p', { class: 'nota2' }, 'Todo queda en este equipo. Quien vea el código puede leer lo que contiene.'),
    );
    pin();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarQRU() {
  /* --- conexión con lo que ya existe --- */
  (() => {
    TRI.K.push('pagos', 'peso');
    /* salud y claves: no salen de este equipo */
    VJ.propias.push('atlas-remedios', 'atlas-qr');
    const tx = (v, n) => (typeof v === 'string' ? v.slice(0, n) : ''),
      nu = (x) => typeof x === 'number' && isFinite(x),
      en = (x, a, b, d) => (nu(x) && x >= a && x <= b ? x : d),
      mo = (x) =>
        x && nu(x.m) && x.m >= 0 && nu(x.u) && x.u >= 0 && nu(x.k) && x.k >= 0 && /^[A-Z]{3}$/.test(x.cur)
          ? { m: x.m, cur: x.cur, u: x.u, k: x.k }
          : null,
      ob = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
      solo = (L) => {
        const y = new Set();
        return L.filter((x) => !y.has(x.id) && y.add(x.id));
      };
    (HER.sano as any).pagos = (v) => ({
      L: solo(
        (v && Array.isArray(v.L) ? v.L : [])
          .filter(
            (x) =>
              x &&
              typeof x.id === 'string' &&
              x.id &&
              PAG.K[x.k] &&
              typeof x.t === 'string' &&
              x.t.trim() &&
              HER.esF(x.f),
          )
          .slice(0, 500)
          .map((x) => ({
            id: x.id,
            k: x.k,
            t: tx(x.t, 80),
            f: x.f,
            p: mo(x.p),
            r: tx(x.r, 60),
            n: tx(x.n, 200),
            ok: x.ok ? 1 : 0,
          })),
      ),
    });
    HER.une['atlas-pagos'] = (a, b) => ({
      L: solo([...(HER.sano as any).pagos(a).L, ...(HER.sano as any).pagos(b).L]),
    });
    (HER.sano as any).peso = (v) => {
      v = ob(v);
      return {
        lm: en(v.lm, 1, 60, 8),
        lb: en(v.lb, 1, 60, 23),
        vm: en(v.vm, 0, 15e3, 1000),
        vb: en(v.vb, 0, 15e3, 3500),
        sb: v.sb === 0 ? 0 : 1,
        w: Object.fromEntries(
          Object.entries(ob(v.w))
            .filter(([, x]) => nu(x) && (x as any) >= (0 as any) && (x as any) <= (3e4 as any))
            .slice(0, 400),
        ),
        b: Object.fromEntries(
          Object.entries(ob(v.b))
            .filter(([, x]) => PES.B.some((y) => y[0] === x))
            .slice(0, 400),
        ),
      };
    };
    HER.une['atlas-peso'] = (a, b) => {
      const x = (HER.sano as any).peso(a),
        y = (HER.sano as any).peso(b);
      return a ? { ...x, w: { ...y.w, ...x.w }, b: { ...y.b, ...x.b } } : y;
    };
    const hy = HER.hay;
    HER.hay = () => hy() || PAG.lee().L.length;
    /* lo que una página anterior no conoce y borraría de la copia */
    const hay = (d) => d && ((d.pagos && (d.pagos.L || []).length) || (d.peso && Object.keys(d.peso).length));
    NUB.v5 = (e) => Object.values(e.vi || {}).some((x) => hay((x as any).d));
    const vc = NUB.vacio;
    NUB.vacio = (d) => vc(d) && !hay(d);
  })();
}
