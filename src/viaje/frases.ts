import { MAN, byCode } from '../datos/paises';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { ALG } from './alergias';
import { BAN } from './banderas';
import { HER } from './herramientas';
import { TRD } from './traducir';
import { VIS } from './vistas';
import { VOZ } from './voz';

/* ===== frases útiles: data/FRASES.json. La voz sale de VOZ (grabaciones del sitio) y, si faltan, del equipo ===== */
export const FRA: any = {
  c: null,
  i: 0,
  G: [
    ['Para empezar', [0, 1, 2, 3, 4, 5]],
    ['Para entenderse', [6, 7, 13]],
    ['Comer y comprar', [8, 9, 10, 11]],
    ['Si lo necesitas', [12, 14, 15]],
  ],
  lee: () =>
    FRA.p ||
    (FRA.p = fetch('data/FRASES.json')
      .then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .catch((e) => {
        FRA.p = null;
        throw e;
      })),
  nom(t) {
    try {
      const n = new Intl.DisplayNames([IDM.loc], { type: 'language' }).of(t);
      return n[0].toUpperCase() + n.slice(1);
    } catch (e) {
      return t;
    }
  },
  mio: (t) => IDM.l === t,
  voz(t) {
    if (!('speechSynthesis' in window)) return null;
    const V = speechSynthesis.getVoices(),
      k = (x) => x.lang.replace('_', '-').toLowerCase(),
      a = t.toLowerCase(),
      b = a.split('-')[0],
      al = { nb: ['nb', 'no'], fil: ['fil', 'tl'], sr: ['sr'], bs: ['bs'] }[b] || [b];
    return V.find((x) => k(x) === a) || (a === 'zh-tw' ? null : V.find((x) => al.includes(k(x).split('-')[0]))) || null;
  },
  di(x, t) {
    const v = FRA.voz(t);
    if (!v) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(x.split(' / ')[0].replace(/ [♂♀]/g, ''));
    u.voice = v;
    u.lang = v.lang;
    u.rate = 0.85;
    speechSynthesis.speak(u);
  },
  grande(x, t, es, i) {
    VOZ.para();
    const oy = VOZ.hay(t)
        ? h(
            'button',
            {
              class: 'esc1',
              type: 'button',
              'aria-label': 'Escuchar',
              title: 'Escuchar',
              on: { click: () => VOZ.di(t, i, d, x[0]) },
            },
            VOZ.onda(),
          )
        : null,
      d = h(
        'dialog',
        { class: 'fgr', 'aria-label': 'Frase en grande' },
        h('p', { lang: t, dir: 'auto', 'data-nt': true }, h('span', { class: 'kar' }, x[0])),
        x[1] ? h('span', { 'data-nt': true }, x[1]) : null,
        h('small', null, es),
        oy,
        h(
          'div',
          { class: 'links' },
          h('button', { class: 'btn', type: 'button', on: { click: () => d.close() } }, 'Cerrar'),
        ),
      );
    d.addEventListener('close', () => {
      VOZ.para();
      d.remove();
    });
    d.addEventListener('click', (e) => e.target === d && d.close());
    document.body.append(d);
    d.showModal();
  },
  async pinta(b, q) {
    let J;
    try {
      J = await FRA.lee();
    } catch (e) {
      b.replaceChildren(
        HER.vacio(
          'No se pudieron cargar las frases',
          'Revisa tu conexión. Para tenerlas sin internet, guarda tus países en Plan, Usar sin internet.',
        ),
      );
      return;
    }
    if (VIS.v !== 'frases') return;
    if (!byCode[FRA.c]) FRA.c = q.C[0] || S.c;
    const c = FRA.c,
      L = J.P[c],
      H = J.H[c];
    if (FRA.i >= L.length) FRA.i = 0;
    const t = L[FRA.i],
      F = J.L[t],
      v = VOZ.hay(t),
      pon = (x) => {
        VOZ.para();
        FRA.c = x;
        FRA.i = 0;
        FRA.pinta(b, q);
      };
    if (v) VOZ.lee(t).catch(() => {});
    const s = h(
        'select',
        {
          class: 'pillsel',
          style: 'max-width:none;width:100%',
          'aria-label': 'Elegir otro país',
          on: { change: (e) => e.target.value && pon(e.target.value) },
        },
        h('option', { value: '' }, 'Elegir otro país…'),
        ...[...MAN]
          .sort((x, y) => IDM.ord(x, y))
          .map((m) => h('option', { value: m.code, 'data-nt': true }, IDM.nom(m.code))),
      ),
      P = q.C.includes(c) ? q.C : [c, ...q.C];
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Frases útiles'),
          h(
            'p',
            { class: 'm' },
            v
              ? 'Toca una frase para escucharla. Con ⤢ la muestras en grande a otra persona.'
              : 'Con ⤢ muestras la frase en grande a otra persona.',
          ),
        ),
        h('div', null, s),
      ),
      h(
        'div',
        { class: 'chips' },
        ...P.map((x) =>
          h(
            'button',
            { class: 'chip', type: 'button', 'aria-pressed': x === c, on: { click: () => pon(x) } },
            BAN.n(x),
          ),
        ),
      ),
      h(
        'div',
        { class: 'chips fle', role: 'group', 'aria-label': 'Idioma' },
        ...L.map((x, i) =>
          h(
            'button',
            {
              class: 'chip',
              'data-nt': true,
              type: 'button',
              'aria-pressed': i === FRA.i,
              on: {
                click: () => {
                  VOZ.para();
                  FRA.i = i;
                  FRA.pinta(b, q);
                },
              },
            },
            FRA.nom(x),
          ),
        ),
      ),
      H
        ? h(
            'p',
            { class: 'fsa' },
            h('span', null, 'Saludo en la lengua local'),
            HER.nt('span', ' (' + H[0] + '): '),
            HER.nt('b', H[1]),
            ' · ',
            h('span', null, '¡Gracias!'),
            HER.nt('span', ' '),
            HER.nt('b', H[2]),
          )
        : '',
      ALG.caja(c, t),
      TRD.caja(t),
      FRA.mio(t) ? HER.vacio('Aquí se habla tu idioma', 'No necesitas frases: te van a entender.') : VOZ.barra(t, F, b),
      FRA.mio(t)
        ? ''
        : h(
            'div',
            { class: 'fgg' },
            ...FRA.G.map(([g, I]) =>
              h(
                'div',
                { class: 'box' },
                h('h3', null, g),
                ...(I as any).map((i) =>
                  h(
                    'div',
                    { class: 'ffr' },
                    h(
                      'button',
                      {
                        type: 'button',
                        'data-i': i,
                        on: {
                          click: (e) => (v ? VOZ.di(t, i, e.currentTarget, F[i][0]) : FRA.grande(F[i], t, J.F[i], i)),
                        },
                      },
                      v ? VOZ.onda() : null,
                      h(
                        'span',
                        null,
                        h('small', null, J.F[i]),
                        h('b', { lang: t, dir: 'auto', 'data-nt': true }, h('span', { class: 'kar' }, F[i][0])),
                        F[i][1] ? h('span', { 'data-nt': true }, F[i][1]) : null,
                      ),
                    ),
                    h(
                      'button',
                      {
                        class: 'qx oye',
                        type: 'button',
                        'aria-label': 'Mostrar en grande',
                        title: 'Mostrar en grande',
                        on: { click: () => FRA.grande(F[i], t, J.F[i], i) },
                      },
                      '⤢',
                    ),
                  ),
                ),
              ),
            ),
          ),
      h(
        'p',
        { class: 'nota2', style: 'margin-top:18px' },
        'Son frases breves y la pronunciación escrita es aproximada. Las voces son sintéticas: sirven para darse a entender, y en algunos idiomas el acento es aproximado.',
      ),
    );
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarFRA() {
  if ('speechSynthesis' in window && speechSynthesis.addEventListener)
    speechSynthesis.addEventListener('voiceschanged', () => {
      if (
        VIS.v === 'frases' &&
        S.tab === 'viaje' &&
        !document.querySelector('dialog[open]') &&
        document.activeElement === document.body
      )
        VIS.pinta();
    });
}
