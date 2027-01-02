import { byCode } from '../datos/paises';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { HER } from './herramientas';
import { PTE } from './tu-pasaporte';

/* ===== embajadas y consulados de Chile (data/EMB.json, sitio oficial) y enlaces oficiales para otros pasaportes ===== */
export const EMB: any = {
  lee: () =>
    EMB.p ||
    (EMB.p = fetch('data/EMB.json')
      .then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .catch((e) => {
        EMB.p = null;
        throw e;
      })),
  T: ['Embajada de Chile, sección consular', 'Consulado general de Chile', 'Consulado honorario de Chile'],
  X: { tt: 'Trinidad y Tobago', dz: 'Argelia', az: 'Azerbaiyán' },
  pais: (x) => EMB.X[x[0]] || (byCode[x[0]] || {}).name || x[0],
  tel: (t, k, c?) =>
    /^\+[\d\s().-]{7,}$/.test(t)
      ? h(
          'a',
          { class: 'btn sm' + (c || ' ghost'), href: 'tel:' + t.replace(/[^+\d]/g, '') },
          k,
          ' ',
          HER.nt('span', t),
        )
      : t
        ? h('span', { class: 'emt' }, k, ' ', HER.nt('b', t))
        : null,
  ficha(x, otro?) {
    const [, ci, k, di, t, e, m, w] = x;
    return h(
      'article',
      { class: 'emf' },
      h('b', null, HER.nt('span', ci), otro ? h('span', null, ', ', h('span', null, EMB.pais(x))) : null),
      h('small', null, EMB.T[k]),
      di ? HER.nt('p', di) : null,
      h(
        'div',
        { class: 'links' },
        EMB.tel(e, 'Emergencias', ''),
        EMB.tel(t, 'Llamar'),
        m ? h('a', { class: 'btn ghost sm', href: 'mailto:' + m }, 'Correo') : null,
        di
          ? h(
              'a',
              { class: 'btn ghost sm', href: maps(EMB.T[k] + ' ' + ci + ' ' + di), target: '_blank', rel: 'noopener' },
              'Cómo llegar',
            )
          : null,
        w
          ? h(
              'a',
              {
                class: 'btn ghost sm',
                href: 'https://' + w.replace(/^https?:\/\//, ''),
                target: '_blank',
                rel: 'noopener',
              },
              'Sitio',
            )
          : null,
      ),
    );
  },
  /* qué oficinas mostrar en un destino, de la más útil a la menos */
  de(J, c) {
    const p = J.P[c] || {},
      L = (a) => (a || []).map((i) => J.L[i]),
      o = L(p.o);
    return {
      aqui: o.filter((x) => x[2] < 2),
      hon: o.filter((x) => x[2] === 2),
      cub: L(p.c),
      n: p.n == null ? null : J.L[p.n],
    };
  },
  async lista(c) {
    const p = PTE.c(),
      q = PTE.L[p];
    if (p === c) return [h('p', { class: 'm' }, 'Es el país de tu pasaporte: ahí no necesitas embajada.')];
    if (p !== 'CL')
      return [
        p === 'XX'
          ? h(
              'p',
              { class: 'm' },
              'Busca «embajada» y tu país en el sitio de tu cancillería, y anota la dirección y el teléfono antes de viajar.',
            )
          : h(
              'p',
              { class: 'm' },
              'Estos son los sitios oficiales de tu país. Busca ahí la embajada en tu destino y anota la dirección antes de viajar.',
            ),
        h(
          'div',
          { class: 'links' },
          q.t ? EMB.tel(q.t, 'Emergencias en el extranjero', '') : null,
          q.e
            ? h('a', { class: 'btn ghost sm', href: q.e, target: '_blank', rel: 'noopener' }, 'Embajadas y consulados')
            : null,
          q.s
            ? h('a', { class: 'btn ghost sm', href: q.s, target: '_blank', rel: 'noopener' }, 'Consejos de viaje')
            : null,
        ),
      ];
    if (c === 'XI') return [h('p', { class: 'm' }, 'Depende de la isla: abre la ficha del país al que pertenece.')];
    let J;
    try {
      J = await EMB.lee();
    } catch (e) {
      return [h('p', { class: 'm' }, 'No se pudo cargar esta parte. Revisa tu conexión.')];
    }
    const E = EMB.de(J, c),
      V = E.aqui.slice(0, 2),
      R = E.aqui.slice(2).concat(E.hon),
      o = [];
    o.push(...V.map((x) => EMB.ficha(x)));
    if (!V.length && E.hon.length) {
      o.push(
        h(
          'p',
          { class: 'nota2' },
          'Aquí Chile solo tiene consulado honorario: orienta y ayuda, pero no hace todos los trámites.',
        ),
        ...E.hon.splice(0, 2).map((x) => EMB.ficha(x)),
      );
      R.splice(0, 2);
    }
    if (E.cub.length)
      o.push(
        h('p', { class: 'nota2' }, 'Este destino lo atiende un consulado que está en otro país:'),
        ...E.cub.map((x) => EMB.ficha(x, 1)),
      );
    if (E.n)
      o.push(
        h(
          'p',
          { class: 'nota2' },
          'No encontramos publicado qué consulado atiende este destino. El más cercano en línea recta es este: confirma cuál te corresponde.',
        ),
        EMB.ficha(E.n, 1),
      );
    if (R.length)
      o.push(
        h(
          'details',
          { class: 'emd' },
          h('summary', null, R.length === 1 ? 'Ver 1 oficina más' : 'Ver ' + R.length + ' oficinas más'),
          ...R.map((x) => EMB.ficha(x)),
        ),
      );
    o.push(
      h(
        'p',
        { class: 'nota2' },
        'Direcciones y teléfonos del sitio consular de Chile, copiados en diciembre de 2026. Confirma antes de ir. ',
        h('a', { class: 'lnk', href: PTE.L.CL.e, target: '_blank', rel: 'noopener' }, 'Lista oficial'),
        ' · ',
        h(
          'a',
          {
            class: 'lnk',
            href: 'https://www.consulado.gob.cl/emergencias-consulares',
            target: '_blank',
            rel: 'noopener',
          },
          'Qué hacer en una emergencia',
        ),
      ),
    );
    return o;
  },
  caja(c) {
    const l = h('div', { class: 'eml' }),
      b = h(
        'div',
        { class: 'box emb' },
        h(
          'div',
          { class: 'emh' },
          h('h3', null, 'Tu embajada'),
          PTE.sel(() => pon()),
        ),
        l,
      ),
      pon = async () => {
        const L = await EMB.lista(c);
        l.replaceChildren(...L);
      };
    pon();
    return b;
  },
};
