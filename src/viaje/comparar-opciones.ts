import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { MON } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { HAL } from './encontrar-destino';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { RSV } from './reservas';
import { paises } from './utiles';
import { VIS } from './vistas';

/* ===== cinco funciones más: comparar opciones, efectivo, volver aquí, fondo de pantalla y traducir ===== */

/* --- opciones: alternativas de hotel, vuelo o tour con su precio, para decidir. La elegida pasa a Reservas --- */
export const OPC = {
  f: null,
  lee: () => HER.lee('opciones'),
  graba(V, m, A) {
    if (!HER.graba('opciones', V)) return false;
    VIS.pinta();
    if (A)
      HER.deshacer(m, () => {
        HER.graba('opciones', JSON.parse(A));
        VIS.pinta();
      });
    return true;
  },
  noches: (x) =>
    x.k === 'hotel' && x.f && x.f2 > x.f ? Math.round(((HER.fecha(x.f2) as any) - (HER.fecha(x.f) as any)) / 864e5) : 0,
  /* solo direcciones web normales */
  url(s) {
    s = String(s || '').trim();
    if (!s) return '';
    try {
      const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s);
      return /^https?:$/.test(u.protocol) && /\./.test(u.hostname) ? u.href.slice(0, 600) : null;
    } catch (e) {
      return null;
    }
  },
  /* precio que se compara: por noche si es alojamiento con fechas; si no, el total */
  vale(x) {
    if (!x.p) return null;
    const n = OPC.noches(x);
    return GAS.val(x.p) / (n || 1);
  },
  elige(x) {
    const V = OPC.lee(),
      A = JSON.stringify(V);
    V.L.forEach((y) => {
      if (OPC.gru(y) === OPC.gru(x)) y.el = y.id === x.id ? 1 : 0;
    });
    if (!HER.graba('opciones', V)) return;
    HAL.dia(
      'Elegiste esta opción',
      HER.nt('p', x.t),
      h('p', { class: 'm' }, 'Cuando la reserves, anótala con su código para verla en tu calendario.'),
      h(
        'div',
        { class: 'links' },
        HER.btn('Pasar a Reservas', (e) => {
          e.target.closest('dialog').close();
          RSV.f = {
            k: x.k,
            t: x.t,
            f: x.f || (HER.esF(PLAN.ini) ? PLAN.ini : HER.iso(new Date())),
            h: '',
            f2: x.f2 || '',
            cod: '',
            nota: x.n.slice(0, 200),
            c: x.c,
          };
          VIS.ver('reservas');
        }),
        x.u ? h('a', { class: 'btn ghost', href: x.u, target: '_blank', rel: 'noopener' }, 'Abrir el enlace') : null,
        HER.btn(
          'Deshacer',
          (e) => {
            HER.graba('opciones', JSON.parse(A));
            e.target.closest('dialog').close();
            VIS.pinta();
          },
          'ghost',
        ),
      ),
    );
    VIS.pinta();
  },
  gru: (x) => x.k + '|' + norm(x.g),
  carta(x, min, me, pin) {
    const v = OPC.vale(x),
      n = OPC.noches(x),
      p = Math.max(1, PLAN.pers),
      da = (t, y) => h('div', null, h('small', null, t), HER.nt('b', y));
    return h(
      'article',
      { class: 'opc' + (x.el ? ' el' : ''), 'data-id': x.id },
      h(
        'div',
        { class: 'opt' },
        HER.nt('h4', x.t),
        x.el ? h('em', null, 'Elegida') : null,
        v != null && v === min ? h('em', { class: 'v' }, 'La más barata') : null,
        x.r && x.r === me ? h('em', null, 'La que más te gusta') : null,
      ),
      x.p
        ? h(
            'div',
            { class: 'opp' },
            HER.nt('strong', GAS.fmt(v)),
            h('span', null, n ? 'por noche' : 'en total'),
            v > min ? HER.nt('small', '+ ' + GAS.fmt(v - min)) : null,
          )
        : h('p', { class: 'm' }, 'Sin precio anotado'),
      x.p
        ? h(
            'div',
            { class: 'opd' },
            n ? da('Total', GAS.fmt(GAS.val(x.p))) : null,
            n ? da('Noches', String(n)) : null,
            p > 1 ? da('Cada persona', GAS.fmt(GAS.val(x.p) / p)) : null,
            x.p.cur !== MON.c ? da('Precio original', GAS.plata(x.p.m, x.p.cur)) : null,
          )
        : null,
      x.r
        ? h(
            'div',
            { class: 'opr', role: 'img', 'aria-label': 'Te gusta ' + x.r + ' de 5' },
            HER.nt('span', '★'.repeat(x.r) + '☆'.repeat(5 - x.r)),
          )
        : null,
      x.n ? HER.nt('p', x.n) : null,
      h(
        'div',
        { class: 'links' },
        x.el ? HER.btn('Pasar a Reservas', () => OPC.elige(x), 'sm') : HER.btn('Elegir', () => OPC.elige(x), 'sm'),
        x.u ? h('a', { class: 'btn ghost sm', href: x.u, target: '_blank', rel: 'noopener' }, 'Abrir el enlace') : null,
        h(
          'button',
          {
            class: 'qx',
            type: 'button',
            'aria-label': 'Editar',
            title: 'Editar',
            on: {
              click: () => {
                OPC.f = { ...x, m: x.p ? String(x.p.m) : '', cur: x.p ? x.p.cur : '' };
                pin();
                const e = $('opF');
                if (e) HER.borde(e);
              },
            },
          },
          '✎',
        ),
        h(
          'button',
          {
            class: 'qx',
            type: 'button',
            'aria-label': 'Borrar',
            title: 'Borrar',
            on: {
              click: () => {
                const V = OPC.lee(),
                  A = JSON.stringify(V);
                V.L = V.L.filter((y) => y.id !== x.id);
                OPC.graba(V, 'Opción borrada', A);
              },
            },
          },
          '✕',
        ),
      ),
    );
  },
  forma(V, q, pin) {
    const c0 = q.C[0] || S.c,
      F = (OPC.f = OPC.f || { k: 'hotel', g: '', t: '', c: c0, m: '', cur: '', f: '', f2: '', u: '', n: '', r: 0 }),
      I = (k, a) =>
        h('input', {
          type: 'text',
          autocomplete: 'off',
          value: F[k] || null,
          ...a,
          on: { input: (e) => (F[k] = e.target.value) },
        }),
      er = h('div', { class: 'err', role: 'alert' }),
      cu = h('select', { on: { change: (e) => (F.cur = e.target.value) } }),
      lo = q.D[F.c] && q.D[F.c].meta.cur[0],
      M = [...new Set([MON.c, lo, 'USD', 'EUR', F.cur].filter(Boolean))];
    cu.append(...M.map((x) => h('option', { value: x }, x)));
    cu.value = F.cur = F.cur || MON.c;
    const k = h(
      'select',
      {
        on: {
          change: (e) => {
            F.k = e.target.value;
            pin();
          },
        },
      },
      ...Object.entries(RSV.K).map(([v, x]) => h('option', { value: v }, x[0])),
    );
    k.value = F.k;
    const es = h(
      'div',
      { class: 'chips', role: 'group', 'aria-label': 'Cuánto te gusta' },
      ...[1, 2, 3, 4, 5].map((i) =>
        h(
          'button',
          {
            class: 'chip',
            type: 'button',
            'data-nt': true,
            'aria-pressed': F.r === i,
            'aria-label': i + ' / 5',
            on: {
              click: (e) => {
                F.r = F.r === i ? 0 : i;
                [...es.children].forEach((b, j) => b.setAttribute('aria-pressed', F.r === j + 1));
              },
            },
          },
          i + ' ★',
        ),
      ),
    );
    return h(
      'form',
      {
        class: 'box',
        id: 'opF',
        style: 'scroll-margin-top:90px',
        on: {
          submit: (e) => {
            e.preventDefault();
            if (!F.t.trim()) {
              er.textContent = 'Escribe el nombre de la opción.';
              return;
            }
            let p = null;
            if (String(F.m).trim()) {
              const n = GAS.num(F.m);
              p = n > 0 ? GAS.arma(n, cu.value) : null;
              if (!p) {
                er.textContent = 'Ese precio no se entiende. Escribe solo el número.';
                return;
              }
            }
            const u = OPC.url(F.u);
            if (u === null) {
              er.textContent = 'Ese enlace no se entiende. Cópialo completo desde el navegador.';
              return;
            }
            if (F.f && F.f2 && F.f2 < F.f) {
              er.textContent = 'La segunda fecha no puede ser anterior a la primera.';
              return;
            }
            const W = OPC.lee(),
              y = W.L.find((y) => y.id === F.id),
              o = {
                k: F.k,
                g: F.g.trim().slice(0, 60),
                t: F.t.trim().slice(0, 80),
                c: F.c,
                p,
                f: HER.esF(F.f) ? F.f : '',
                f2: HER.esF(F.f2) ? F.f2 : '',
                u,
                n: F.n.trim().slice(0, 300),
                r: F.r,
              };
            if (y) Object.assign(y, o);
            else W.L.push({ id: 'o' + HER.id(), el: 0, ...o });
            if (!HER.graba('opciones', W)) return;
            /* la siguiente opción suele ser del mismo grupo, con las mismas fechas */
            OPC.f = y ? null : { ...F, id: undefined, t: '', m: '', u: '', n: '', r: 0 };
            pin();
            toast(y ? 'Cambios guardados' : 'Opción agregada');
          },
        },
      },
      h('h3', null, F.id ? 'Editar opción' : 'Agregar una opción'),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, 'Tipo', k),
        h(
          'label',
          { class: 'field anc' },
          'Para qué (opcional)',
          I('g', { maxlength: '60', list: 'opD', placeholder: 'Ej.: hotel en Tokio' }),
        ),
        h(
          'label',
          { class: 'field anc' },
          'Nombre',
          I('t', { maxlength: '80', placeholder: 'Ej.: Hotel Sol, vuelo de la mañana' }),
        ),
        h('label', { class: 'field' }, 'Precio total', I('m', { inputmode: 'decimal', placeholder: '0' })),
        h('label', { class: 'field' }, 'Moneda', cu),
        h('label', { class: 'field' }, F.k === 'hotel' ? 'Ingreso' : 'Fecha', I('f', { type: 'date' })),
        h(
          'label',
          { class: 'field' },
          F.k === 'hotel' ? 'Salida' : 'Llegada o vuelta (opcional)',
          I('f2', { type: 'date' }),
        ),
        h(
          'label',
          { class: 'field' },
          'País',
          paises(q, F.c, 'País', (v) => {
            F.c = v;
            pin();
          }),
        ),
        h(
          'label',
          { class: 'field' },
          'Enlace (opcional)',
          I('u', { type: 'text', inputmode: 'url', maxlength: '600', placeholder: 'https://' }),
        ),
        h(
          'label',
          { class: 'field anc' },
          'Qué incluye (opcional)',
          I('n', { maxlength: '300', placeholder: 'Ej.: desayuno, cancelación gratis, maleta' }),
        ),
      ),
      h(
        'datalist',
        { id: 'opD' },
        ...[
          ...new Set(
            V.L.filter((x) => x.k === F.k)
              .map((x) => x.g)
              .filter(Boolean),
          ),
        ].map((x) => h('option', { value: x })),
      ),
      h('p', { class: 'nota2' }, 'Cuánto te gusta'),
      es,
      er,
      h(
        'div',
        { class: 'links' },
        h('button', { class: 'btn', type: 'submit' }, F.id ? 'Guardar cambios' : 'Agregar'),
        F.id
          ? HER.btn(
              'Cancelar',
              () => {
                OPC.f = null;
                pin();
              },
              'ghost',
            )
          : null,
      ),
    );
  },
  pinta(b, q) {
    const V = OPC.lee(),
      pin = () => OPC.pinta(b, q),
      G = new Map();
    V.L.forEach((x) => {
      const k = OPC.gru(x);
      G.has(k) ? G.get(k).push(x) : G.set(k, [x]);
    });
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Opciones'),
          h('p', { class: 'm' }, 'Anota los hoteles, vuelos o tours que estás mirando y compáralos antes de reservar.'),
        ),
      ),
      h(
        'div',
        { class: 'dosc' },
        h(
          'div',
          null,
          ...(G.size
            ? [...G.values()].map((L, i) => {
                const P = L.map(OPC.vale).filter((v) => v != null),
                  min = P.length > 1 ? Math.min(...P) : null,
                  me = L.length > 1 ? Math.max(...L.map((x) => x.r || 0)) : 0;
                return h(
                  'section',
                  { class: 'box', style: i ? 'margin-top:20px' : null },
                  h(
                    'h3',
                    null,
                    h('span', { 'aria-hidden': 'true', 'data-nt': true }, RSV.K[L[0].k][1] + ' '),
                    L[0].g ? HER.nt('span', L[0].g) : h('span', null, RSV.K[L[0].k][0]),
                  ),
                  L.length === 1
                    ? h('p', { class: 'm' }, 'Agrega otra opción con el mismo tipo y «Para qué» para compararlas.')
                    : null,
                  h(
                    'div',
                    { class: 'ops' },
                    ...L.sort((a, z) => (OPC.vale(a) ?? 1 / 0) - (OPC.vale(z) ?? 1 / 0)).map((x) =>
                      OPC.carta(x, min, me || null, pin),
                    ),
                  ),
                );
              })
            : [
                h(
                  'div',
                  { class: 'box' },
                  h(
                    'p',
                    { class: 'm', style: 'margin:0' },
                    'Agrega dos o más opciones y verás cuál sale más barata por noche y por persona.',
                  ),
                ),
              ]),
        ),
        OPC.forma(V, q, pin),
      ),
    );
  },
};
