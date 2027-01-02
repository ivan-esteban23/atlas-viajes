import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { norm } from '../nucleo/texto';
import { BOL } from './boletas';
import { UNA } from './elegir-foto';
import { HAL } from './encontrar-destino';
import { FOT } from './fotos';
import { HER } from './herramientas';
import { paises } from './utiles';
import { VIS } from './vistas';

/* --- platos por probar: la lista del Atlas por país, con lo probado, nota y foto. Común a todos los viajes --- */
export const PLT: any = {
  c: null,
  v: 't',
  lee: () => HER.lee('platos'),
  id: (c, n) => c + '|' + norm(n).slice(0, 60),
  lista(c, d) {
    const F = d.food,
      L = [...F[2].map((x) => ({ n: x[0], d: x[1], z: '' })), ...F[3].map((x) => ({ n: x[1], d: x[2], z: x[0] }))],
      y = new Set(),
      M = new Map(PLT.lee().L.map((x) => [x.id, x]));
    return L.map((x) => ({ ...x, id: PLT.id(c, x.n) }))
      .filter((x) => !y.has(x.id) && y.add(x.id))
      .map((x) => ({ ...x, e: M.get(x.id) }))
      .concat(
        [...M.values()]
          .filter((x) => (x as any).c === c && (x as any).n)
          .map((x) => ({ id: (x as any).id, n: (x as any).n, d: '', z: '', mio: 1, e: x })),
      );
  },
  pon(c, x, f) {
    const V = PLT.lee();
    let e = V.L.find((y) => y.id === x.id);
    if (!e) {
      e = { id: x.id, c, n: x.mio ? x.n : '', e: 0, t: '', ph: null, f: '' };
      V.L.push(e);
    }
    f(e);
    if (!e.e && !e.t && !e.ph && !e.n) V.L = V.L.filter((y) => y !== e);
    return HER.graba('platos', V);
  },
  estado(c, x, k) {
    const a = x.e ? x.e.e : 0;
    PLT.pon(c, x, (e) => {
      e.e = a === k ? 0 : k;
      e.f = e.e === 2 ? e.f || HER.iso(new Date()) : '';
    });
    PLT.nue = k === 2 && a !== 2 ? x.id : null;
    VIS.pinta();
  },
  abre(c, x) {
    const E = x.e || {},
      B = { ph: E.ph || null, v: null },
      t = h('textarea', {
        maxlength: '1000',
        rows: '4',
        placeholder: 'Ej.: el mejor fue el del mercado, picante medio',
      }),
      f = h('input', { type: 'date', value: E.f || HER.iso(new Date()) }),
      er = h('div', { class: 'err', role: 'alert' });
    t.value = E.t || '';
    let oc = 0;
    const dl = HAL.dia(
      'Tu recuerdo de este plato',
      h('p', { class: 'plg' }, x.mio ? HER.nt('b', x.n) : h('b', null, x.n)),
      h(
        'form',
        {
          class: 'plf',
          on: {
            submit: async (e) => {
              e.preventDefault();
              if (oc) return;
              if (B.v) {
                oc = 1;
                const ok = await BOL.guarda(B.v);
                oc = 0;
                if (!ok) return;
              }
              if (
                PLT.pon(c, x, (e) => {
                  e.t = t.value.trim();
                  e.ph = B.v ? B.v[0] : B.ph;
                  e.e = 2;
                  e.f = HER.esF(f.value) ? f.value : HER.iso(new Date());
                })
              ) {
                dl.close();
                VIS.pinta();
                toast('Guardado en tus platos');
              }
            },
          },
        },
        h('label', { class: 'field' }, 'Nota', t),
        h('label', { class: 'field' }, 'Fecha', f),
        UNA.campo(B),
        er,
        h('div', { class: 'links' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar')),
      ),
    );
    return dl;
  },
  caja(c, x) {
    const E = x.e || {},
      e = E.e || 0,
      fo = E.ph
        ? h('button', {
            class: 'plo',
            type: 'button',
            'aria-label': 'Ver foto de ' + IDM.t(x.n),
            on: { click: () => FOT.ver([E.ph], 0) },
          })
        : null;
    if (fo)
      FOT.lee(E.ph).then((v) => {
        if (v) fo.style.backgroundImage = `url("${v}")`;
      });
    const b = (k, t, s) =>
      h(
        'button',
        { type: 'button', class: 'chip', 'aria-pressed': e === k, on: { click: () => PLT.estado(c, x, k) } },
        e === k ? s : t,
      );
    return h(
      'article',
      { class: 'box plq' + (e === 2 ? ' pr2' : ''), 'data-id': x.id },
      fo,
      h(
        'div',
        { class: 'plh' },
        x.mio ? HER.nt('h4', x.n) : h('h4', null, x.n),
        x.mio
          ? h(
              'button',
              {
                class: 'qx',
                type: 'button',
                'aria-label': 'Borrar plato',
                title: 'Borrar plato',
                on: {
                  click: () => {
                    const V = PLT.lee(),
                      a = JSON.stringify(V);
                    V.L = V.L.filter((y) => y.id !== x.id);
                    HER.graba('platos', V);
                    VIS.pinta();
                    HER.deshacer('Plato borrado', () => {
                      HER.graba('platos', JSON.parse(a));
                      VIS.pinta();
                    });
                  },
                },
              },
              '✕',
            )
          : null,
      ),
      x.z ? h('small', null, h('span', null, x.z)) : null,
      x.d ? h('p', null, x.d) : null,
      E.t ? HER.nt('blockquote', E.t) : null,
      E.f && e === 2
        ? h(
            'small',
            null,
            h('span', null, 'Probado el'),
            HER.nt('span', ' ' + HER.largo(E.f, { day: 'numeric', month: 'long', year: 'numeric' })),
          )
        : null,
      h('div', { class: 'chips' }, b(1, 'Quiero probar', '♥ Quiero probar'), b(2, 'Ya lo probé', '✓ Ya lo probé')),
      h(
        'div',
        { class: 'links' },
        HER.btn(E.t || E.ph ? 'Editar nota y foto' : 'Nota y foto', () => PLT.abre(c, x), 'ghost sm'),
        h(
          'a',
          {
            class: 'lnk',
            href: maps(IDM.t(x.n) + ' ' + (x.z ? IDM.t(x.z) + ' ' : '') + IDM.nom(c)),
            target: '_blank',
            rel: 'noopener',
          },
          'Dónde comerlo',
        ),
      ),
    );
  },
  async pinta(b, q) {
    const V = PLT.lee(),
      C = [...new Set([...q.C, ...V.L.map((x) => x.c)])];
    if (!PLT.c || !byCode[PLT.c]) PLT.c = C[0] || S.c;
    const c = PLT.c,
      d = q.D[c] || (await getData(c).catch(() => null));
    if (VIS.v !== 'platos' || PLT.c !== c) return;
    if (!d) {
      b.replaceChildren(HER.vacio('No se pudo cargar esta parte', 'Revisa tu conexión y vuelve a abrirla.'));
      return;
    }
    if (!C.includes(c)) C.push(c);
    const L = PLT.lista(c, d),
      n = L.filter((x) => x.e && x.e.e === 2).length,
      w = L.filter((x) => x.e && x.e.e === 1).length,
      M = L.filter((x) => PLT.v === 't' || (x.e ? x.e.e : 0) === (PLT.v === 'p' ? 2 : 1)),
      an = ANI.anillo(),
      tot = V.L.filter((x) => x.e === 2),
      i = h('input', {
        type: 'text',
        maxlength: '60',
        autocomplete: 'off',
        placeholder: 'Ej.: sopa de la abuela del hostal',
      });
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Platos por probar'),
          h('p', { class: 'm' }, 'Marca lo que quieres probar y guarda una nota y una foto de lo que ya comiste.'),
        ),
        h(
          'label',
          { class: 'field' },
          'País',
          paises(q, c, 'País', (v) => {
            PLT.c = v;
            PLT.v = 't';
            VIS.pinta();
          }),
        ),
      ),
      C.length > 1
        ? h(
            'div',
            { class: 'chips' },
            ...C.map((k) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'aria-pressed': k === c,
                  on: {
                    click: () => {
                      PLT.c = k;
                      PLT.v = 't';
                      VIS.pinta();
                    },
                  },
                },
                byCode[k].name,
              ),
            ),
          )
        : '',
      h(
        'div',
        { class: 'box tra0 plr' },
        an.e,
        h(
          'div',
          null,
          h('b', null, byCode[c].name),
          h(
            'p',
            { class: 'm' },
            h('span', null, n + ' de ' + L.length + ' probados'),
            w ? HER.nt('span', ' · ') : null,
            w ? h('span', null, w + ' por probar') : null,
          ),
          tot.length > n
            ? h(
                'p',
                { class: 'm' },
                'En total llevas ' + tot.length + ' platos en ' + new Set(tot.map((x) => x.c)).size + ' países',
              )
            : null,
        ),
      ),
      n || w
        ? h(
            'div',
            { class: 'chips' },
            ...[
              ['t', 'Todos'],
              ['q', 'Por probar'],
              ['p', 'Probados'],
            ].map(([k, t]) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'aria-pressed': PLT.v === k,
                  on: {
                    click: () => {
                      PLT.v = k;
                      VIS.pinta();
                    },
                  },
                },
                t,
              ),
            ),
          )
        : '',
      M.length
        ? h('div', { class: 'pls' }, ...M.map((x) => PLT.caja(c, x)))
        : h('p', { class: 'm' }, 'No hay platos en esta parte de la lista.'),
      h(
        'form',
        {
          class: 'box plm',
          on: {
            submit: (e) => {
              e.preventDefault();
              const t = i.value.trim();
              if (!t) {
                i.focus();
                return;
              }
              PLT.v = 't';
              PLT.pon(c, { id: 'p' + HER.id(), n: t, mio: 1 }, () => {});
              VIS.pinta();
            },
          },
        },
        h('h3', null, '¿Falta alguno?'),
        h(
          'div',
          { class: 'fila2' },
          h('label', { class: 'field' }, 'Nombre del plato', i),
          h('button', { class: 'btn', type: 'submit' }, 'Agregar'),
        ),
      ),
    );
    an.pon(L.length ? n / L.length : 0);
    if (PLT.nue) {
      const e = [...b.querySelectorAll('.plq')].find((e) => e.dataset.id === PLT.nue);
      PLT.nue = null;
      if (L.length && n === L.length) ANI.fiesta(an.e);
      if (e && !MOV.quieto())
        e.animate([{ scale: 0.96 }, { scale: 1.02 }, { scale: 1 }], { duration: 420, easing: MOV.res });
    }
  },
};
