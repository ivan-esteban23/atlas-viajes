import { MVI } from '../animaciones/ventanas';
import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { planCodes } from '../nucleo/plan';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';

/* --- contactos del viaje: teléfonos a mano, solo en este equipo --- */
export const CTO = {
  K: [
    ['hotel', '🏨', 'Alojamiento'],
    ['guia', '🧭', 'Guía o tour'],
    ['chofer', '🚕', 'Chofer'],
    ['amigo', '👋', 'Amigo o familia'],
    ['seg', '🛟', 'Seguro o ayuda'],
    ['otro', '📇', 'Otro contacto'],
  ],
  lee() {
    const v = store.get('contactos', []),
      t = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
    return (Array.isArray(v) ? v : [])
      .filter((x) => x && typeof x.id === 'string' && typeof x.n === 'string' && x.n)
      .slice(0, 100)
      .map((x) => ({
        id: x.id,
        n: t(x.n, 80),
        t: t(x.t, 40),
        k: CTO.K.some((y) => y[0] === x.k) ? x.k : 'otro',
        no: t(x.no, 200),
        c: byCode[x.c] ? x.c : '',
      }));
  },
  tel: (t) => t.replace(/(?!^\+)\D/g, ''),
  async abre() {
    let q = { C: [] };
    try {
      q = { C: [...planCodes()] };
    } catch (e) {}
    let ed = null;
    const out = h('div'),
      n = h('input', { type: 'text', maxlength: '80', autocomplete: 'off', placeholder: 'Ej.: Recepción Hotel Sol' }),
      t = h('input', { type: 'tel', maxlength: '40', autocomplete: 'off', placeholder: '+81 3 1234 5678' }),
      no = h('input', {
        type: 'text',
        maxlength: '200',
        autocomplete: 'off',
        placeholder: 'Ej.: habla inglés, atiende hasta las 20',
      }),
      k = h('select', null, ...CTO.K.map((x) => h('option', { value: x[0] }, x[2]))),
      c = h(
        'select',
        null,
        h('option', { value: '' }, 'Ninguno en particular'),
        ...[
          ...new Set([
            ...q.C,
            ...CTO.lee()
              .map((x) => x.c)
              .filter(Boolean),
          ]),
        ].map((x) => h('option', { value: x }, byCode[x].name)),
      ),
      b = h('button', { class: 'btn', type: 'submit' }, 'Guardar contacto'),
      limpia = () => {
        ed = null;
        n.value = t.value = no.value = c.value = '';
        k.value = 'hotel';
        b.textContent = 'Guardar contacto';
      },
      pin = () =>
        MVI.flip(out, '.ctt>li', () => {
          const L = CTO.lee(),
            o = q.C;
          L.sort((a, b) => {
            const p = (x) => (x.c && o.includes(x.c) ? o.indexOf(x.c) : 99);
            return p(a) - p(b) || a.n.localeCompare(b.n);
          });
          out.replaceChildren(
            L.length
              ? h(
                  'ul',
                  { class: 'ctt' },
                  ...L.map((x) => {
                    const [, i, r] = CTO.K.find((y) => y[0] === x.k),
                      d = CTO.tel(x.t);
                    return h(
                      'li',
                      null,
                      h('i', { 'aria-hidden': 'true' }, i),
                      h(
                        'div',
                        null,
                        HER.nt('b', x.n),
                        h(
                          'small',
                          null,
                          h('span', null, r),
                          x.c ? h('span', null, ' · ', h('span', null, byCode[x.c].name)) : null,
                          x.t ? HER.nt('span', ' · ' + x.t) : null,
                        ),
                        x.no ? HER.nt('p', x.no) : null,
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
                              const A = CTO.lee();
                              HER.graba(
                                'contactos',
                                A.filter((y) => y.id !== x.id),
                              );
                              if (ed === x.id) limpia();
                              pin();
                              HER.deshacer('Contacto borrado', () => {
                                HER.graba('contactos', A);
                                if (out.isConnected) pin();
                              });
                            },
                          },
                        },
                        '×',
                      ),
                      h(
                        'div',
                        { class: 'links' },
                        d ? h('a', { class: 'btn sm', href: 'tel:' + d }, 'Llamar') : null,
                        /^\+\d{8,}/.test(d)
                          ? h(
                              'a',
                              {
                                class: 'btn ghost sm',
                                href: 'https://wa.me/' + d.slice(1),
                                target: '_blank',
                                rel: 'noopener',
                              },
                              'WhatsApp',
                            )
                          : null,
                        HER.btn(
                          'Editar',
                          () => {
                            ed = x.id;
                            n.value = x.n;
                            t.value = x.t;
                            no.value = x.no;
                            k.value = x.k;
                            c.value = x.c;
                            b.textContent = 'Guardar cambios';
                            n.focus();
                          },
                          'ghost sm',
                        ),
                      ),
                    );
                  }),
                )
              : h('p', { class: 'm' }, 'Todavía no hay contactos. Agrega el hotel, tu guía o quien te espera allá.'),
          );
        });
    HAL.dia(
      'Contactos del viaje',
      h('p', { class: 'm' }, 'Los teléfonos que vas a necesitar, para llamar o escribir con un toque.'),
      out,
      h(
        'form',
        {
          class: 'form',
          on: {
            submit: (e) => {
              e.preventDefault();
              const m = n.value.trim();
              if (!m) {
                n.focus();
                toast('Escribe un nombre');
                return;
              }
              const A = CTO.lee(),
                x = { id: ed || HER.id(), n: m, t: t.value.trim(), k: k.value, no: no.value.trim(), c: c.value },
                i = A.findIndex((y) => y.id === ed);
              if (i >= 0) A[i] = x;
              else if (A.length >= 100) return;
              else A.push(x);
              if (HER.graba('contactos', A)) {
                limpia();
                pin();
                toast('Contacto guardado');
              }
            },
          },
        },
        h('label', { class: 'field' }, 'Nombre', n),
        h('label', { class: 'field' }, 'Teléfono con código de país', t),
        h('label', { class: 'field' }, 'Qué es', k),
        h('label', { class: 'field' }, 'País', c),
        h('label', { class: 'field' }, 'Nota (opcional)', no),
        b,
      ),
      h(
        'p',
        { class: 'nota2' },
        'Quedan solo en este equipo: no van en el respaldo, la copia en la nube ni los enlaces para compartir.',
      ),
    ).classList.add('ctd');
    pin();
  },
};
