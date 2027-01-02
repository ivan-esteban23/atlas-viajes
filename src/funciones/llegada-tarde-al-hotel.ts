import { ACM3 } from '../animaciones/copiloto-3';
import { BVU } from './buscar-un-vuelo';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { AGE } from '../viaje/agenda';
import { R4 } from '../viaje/ayudas-ronda-4';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 5. Llegada tarde al hotel (atlas-llegada-tarde) */
export const LLT = {
  lee: () =>
    FZ.lis('llegada-tarde')
      .map((x) => ({
        id: x.id,
        n: FZ.tx(x.n, 80),
        f: HER.esF(x.f) ? x.f : '',
        h: AGE.RE.test(x.h) ? x.h : '',
        tel: FZ.tx(x.tel, 40),
        ll: x.ll ? 1 : 0,
        ok: x.ok ? 1 : 0,
      }))
      .filter((x) => x.n && x.f),
  gr: (L) => FZ.gr('llegada-tarde', L),
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const hoy = FZ.hoy(),
      out = [];
    LLT.lee()
      .filter((x) => !x.ok && x.f === hoy && !x.ll)
      .forEach((x) => {
        out.push({
          k: 'llt-' + x.id,
          i: '🌙',
          u: 1,
          n: [h('span', null, 'Si llegas tarde, llama al hotel:'), HER.nt('b', ' ' + x.n)],
          b: ['Abrir', () => LLT.abre()],
          go: () => LLT.abre(),
        });
      });
    return out;
  },
  abre() {
    const li = h('div'),
      err = h('div', { class: 'err', role: 'alert' });
    const inN = h('input', { type: 'text', maxlength: '80', placeholder: 'Ej.: Hotel cerca de la estación' }),
      inF = h('input', { type: 'date', value: FZ.hoy() }),
      inH = h('input', { type: 'time', value: '22:30' }),
      inT = h('input', { type: 'tel', maxlength: '40', placeholder: 'Teléfono del hotel, no el de la central' });
    const pinta = () => {
      const L = LLT.lee().sort((a, b) => a.ok - b.ok || a.f.localeCompare(b.f)),
        hoy = FZ.hoy();
      if (!L.length) {
        li.replaceChildren(
          h(
            'p',
            { class: 'm' },
            'Anota la llegada tarde. Pagar no siempre basta: el hotel puede soltar la pieza si no avisas.',
          ),
        );
        return;
      }
      li.replaceChildren(
        ...L.map((x) => {
          const urg = !x.ok && !x.ll && x.f === hoy;
          const bdg = h(
            'span',
            { class: 'r3-badge ' + (x.ok ? 'ok' : x.ll ? 'av' : urg ? 'ur' : 'av') },
            x.ok ? 'Ya llegué' : x.ll ? 'Ya llamé' : 'Falta llamar',
          );
          const row = h(
            'article',
            { class: 'r3-item' },
            h(
              'div',
              { class: 'r3-row' },
              h('div', null, HER.nt('b', x.n), HER.nt('small', ' · ' + FZ.corta(x.f) + (x.h ? ' · ' + x.h : ''))),
              bdg,
            ),
            x.tel ? h('p', { class: 'm' }, h('span', null, 'Teléfono:'), HER.nt('span', ' ' + x.tel)) : null,
            h(
              'div',
              { class: 'links' },
              R4.mapa(x.n),
              x.tel ? h('a', { class: 'btn ghost sm', href: 'tel:' + x.tel.replace(/[^\d+]/g, '') }, 'Llamar') : null,
              HER.btn(
                x.ll ? 'Quitar llamada' : 'Ya llamé',
                () => {
                  const A = LLT.lee();
                  const y = A.find((z) => z.id === x.id);
                  if (y) {
                    y.ll = y.ll ? 0 : 1;
                    LLT.gr(A);
                    pinta();
                  }
                },
                'ghost sm',
              ),
              HER.btn(
                x.ok ? 'Reabrir' : 'Ya llegué',
                () => {
                  const A = LLT.lee();
                  const y = A.find((z) => z.id === x.id);
                  if (y) {
                    y.ok = y.ok ? 0 : 1;
                    LLT.gr(A);
                    pinta();
                  }
                },
                'ghost sm',
              ),
              HER.btn(
                'Borrar',
                () => {
                  LLT.gr(LLT.lee().filter((z) => z.id !== x.id));
                  pinta();
                },
                'ghost sm',
              ),
            ),
          );
          if (urg) requestAnimationFrame(() => ACM3.plazo(bdg, x.id + '-' + hoy));
          return row;
        }),
      );
    };
    const form = h(
      'form',
      {
        class: 'form',
        on: {
          submit: (e) => {
            e.preventDefault();
            err.textContent = '';
            const n = inN.value.trim(),
              f = inF.value,
              hr = inH.value,
              tel = inT.value.trim();
            if (!n || !HER.esF(f)) {
              err.textContent = 'Escribe el hotel y el día de llegada.';
              return;
            }
            const A = LLT.lee();
            A.push({ id: 'll' + HER.id(), n, f, h: AGE.RE.test(hr) ? hr : '', tel, ll: 0, ok: 0 });
            if (LLT.gr(A)) {
              inN.value = '';
              inT.value = '';
              pinta();
              toast('Llegada guardada');
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Hotel', inN),
      h('label', { class: 'field' }, 'Día de llegada', inF),
      h('label', { class: 'field' }, 'Hora estimada (opcional)', inH),
      h('label', { class: 'field' }, 'Teléfono directo (opcional)', inT),
      err,
      h(
        'div',
        { class: 'links r3-acc' },
        h('button', { class: 'btn', type: 'submit' }, 'Guardar llegada'),
        HER.btn('🛫 Buscar un vuelo', () => BVU.abre(), 'ghost sm'),
      ),
    );
    pinta();
    DZ.dia(
      'Llegada tarde al hotel',
      h(
        'div',
        null,
        h(
          'p',
          { class: 'm' },
          'Llama al hotel, no solo a la central. Pide que anoten tu hora y confirma que habrá alguien para abrirte. Cada hotel pone su propio corte.',
        ),
        form,
        li,
        R4.src(
          '6-12-2026',
          'https://www.travelandleisure.com/can-hotels-give-away-your-room-12292550',
          'Travel + Leisure, llegada tarde',
        ),
        ...R4.jp(
          R4.src(
            'consultado 28-12-2026',
            'https://www.mlit.go.jp/kankocho/ryokan/list_en-2.html',
            'Agencia de Turismo de Japón: avisa si llegas tarde al ryokan',
          ),
        ),
      ),
    );
  },
};
