import { ACM } from '../animaciones/copiloto-1';
import { ACM2 } from '../animaciones/copiloto-2';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* ===== 3. Envío de maletas entre hoteles (atlas-envio-maletas) ===== */
export const ENM = {
  EST: ['Pendiente', 'Enviada', 'Recibida'],
  lee() {
    return FZ.lis('envio-maletas')
      .map((x) => ({
        id: x.id,
        o: FZ.tx(x.o, 70),
        d: FZ.tx(x.d, 70),
        fr: HER.esF(x.fr) ? x.fr : FZ.hoy(),
        fe: HER.esF(x.fe) ? x.fe : mas1(FZ.hoy(), 1),
        b: FZ.nu(x.b, 20) || 1,
        cod: FZ.tx(x.cod, 40),
        e: x.e === 1 || x.e === 2 ? x.e : 0,
      }))
      .filter((x) => x.o || x.d);
  },
  gr(L) {
    return FZ.gr('envio-maletas', L);
  },
  aviso() {
    const L = ENM.lee(),
      hoy = FZ.hoy(),
      out = [];
    L.forEach((x) => {
      if (x.e === 0 && x.fr === hoy)
        out.push({
          k: 'enm-r-' + x.id,
          i: '📦',
          u: true,
          h: Date.now(),
          n: [h('span', null, 'Hoy despachas maletas desde'), HER.nt('b', ' ' + (x.o || x.d))],
          b: ['Abrir', () => ENM.abre()],
          go: () => ENM.abre(),
        });
      if (x.e === 1 && x.fe === hoy)
        out.push({
          k: 'enm-e-' + x.id,
          i: '📦',
          u: false,
          h: Date.now(),
          n: [h('span', null, 'Hoy llegan tus maletas a'), HER.nt('b', ' ' + (x.d || x.o))],
          b: ['Revisar', () => ENM.abre()],
          go: () => ENM.abre(),
        });
    });
    return out;
  },
  abre() {
    const li = h('div');
    let nuevoId = '',
      selloId = '',
      etapaId = '',
      etapaDe = 0;
    const inpO = h('input', { type: 'text', maxlength: 70, placeholder: 'Ej. Hotel Shinjuku' }),
      inpD = h('input', { type: 'text', maxlength: 70, placeholder: 'Ej. Hotel Kioto' }),
      inpFR = h('input', { type: 'date', value: FZ.hoy() }),
      inpFE = h('input', { type: 'date', value: mas1(FZ.hoy(), 1) }),
      inpB = h('input', { type: 'number', min: 1, max: 20, value: '1' }),
      inpCod = h('input', { type: 'text', maxlength: 40, placeholder: 'Ej. Guía o código de seguimiento' }),
      btnG = HER.btn('Guardar envío', null);
    btnG.type = 'submit';
    const pin = () => {
      const L = ENM.lee();
      ACM2.vacioLista(li, L.length > 0);
      li.replaceChildren(
        ...(L.length
          ? [
              h(
                'div',
                { class: 'fzl' },
                ...L.map((x) => {
                  const stWrap = h('div', { class: 'ac2-steps' });
                  const sello =
                    x.e === 2
                      ? h('span', { class: 'ac2-sello' }, HER.nt('span', '✓ '), h('span', null, 'Recibida'))
                      : null;
                  ENM.EST.forEach((lbl, idx) => {
                    stWrap.append(
                      h(
                        'button',
                        {
                          type: 'button',
                          class: 'ac2-step' + (idx === 2 ? ' bien' : '') + (x.e === idx ? ' on' : ''),
                          on: {
                            click: () => {
                              if (x.e === idx) return;
                              const A = ENM.lee(),
                                it = A.find((y) => y.id === x.id);
                              if (it) {
                                etapaId = x.id;
                                etapaDe = x.e;
                                it.e = idx;
                                if (idx === 2) selloId = x.id;
                                ENM.gr(A);
                                pin();
                              }
                            },
                          },
                        },
                        lbl,
                      ),
                    );
                  });
                  stWrap.dataset.acStep = String(x.e);
                  const row = h(
                    'div',
                    { class: 'fzi' },
                    h(
                      'div',
                      null,
                      h('div', { class: 'ac-row' }, HER.nt('b', (x.o || '—') + ' → ' + (x.d || '—')), sello),
                      h(
                        'small',
                        null,
                        h('span', null, 'Despacho'),
                        HER.nt('span', ' ' + FZ.corta(x.fr) + ' · '),
                        h('span', null, 'Entrega'),
                        HER.nt('span', ' ' + FZ.corta(x.fe) + ' · 🧳 ' + x.b),
                      ),
                      x.cod ? h('small', null, h('span', null, 'Seguimiento'), HER.nt('span', ' ' + x.cod)) : null,
                      stWrap,
                    ),
                    HER.btn(
                      'Quitar',
                      () => {
                        ACM.borra(row, () => {
                          ENM.gr(ENM.lee().filter((y) => y.id !== x.id));
                          pin();
                        });
                      },
                      'ghost sm',
                    ),
                  );
                  if (etapaId === x.id) {
                    stWrap.dataset.acStep = String(etapaDe);
                    ACM2.etapa(stWrap, x.e);
                    etapaId = '';
                  }
                  if (sello && selloId === x.id) {
                    ACM2.sello(sello, true);
                    selloId = '';
                  }
                  if (nuevoId === x.id) {
                    ACM2.nuevaFila(row, x.id);
                    nuevoId = '';
                  }
                  return row;
                }),
              ),
            ]
          : [h('p', { class: 'm' }, 'No hay envíos de maletas registrados.')]),
      );
    };
    const guia = ACM.det(
      [HER.nt('span', '🚚 '), h('span', null, 'Referencia de envío sin equipaje (Japón)')],
      [
        h(
          'div',
          { class: 'ac-card' },
          HER.nt('b', 'Yamato Transport · Hands-Free Travel'),
          h(
            'small',
            null,
            'Puede llegar desde el día siguiente. Las sucursales de Yamato reciben hasta cerca de las 18:00 para entregar al otro día; cada hotel tiene su propio horario. No entregan en alojamientos particulares ni en tiendas de conveniencia.',
          ),
          h(
            'a',
            {
              class: 'ac2-lnk',
              href: 'https://www.global-yamato.com/en/hands-free-travel/',
              target: '_blank',
              rel: 'noopener',
            },
            h('span', null, 'Abrir sitio oficial'),
            HER.nt('span', ' ↗'),
          ),
        ),
      ],
      false,
    );
    DZ.dia(
      'Envío de maletas entre hoteles',
      h(
        'p',
        { class: 'm' },
        'Controla despacho, entrega estimada y código de seguimiento cuando envías equipaje por adelantado.',
      ),
      FZ.form(
        () => {
          const o = inpO.value.trim(),
            d = inpD.value.trim();
          if (!o && !d) {
            inpO.focus();
            ACM2.sacude(inpO);
            toast('Escribe al menos el hotel de origen o destino');
            return;
          }
          const id = HER.id(),
            L = ENM.lee();
          L.unshift({
            id,
            o,
            d,
            fr: HER.esF(inpFR.value) ? inpFR.value : FZ.hoy(),
            fe: HER.esF(inpFE.value) ? inpFE.value : mas1(FZ.hoy(), 1),
            b: Math.max(1, Math.min(20, Math.round(Number(inpB.value) || 1))),
            cod: inpCod.value.trim(),
            e: 0,
          });
          if (ENM.gr(L)) {
            nuevoId = id;
            inpO.value = '';
            inpD.value = '';
            inpCod.value = '';
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Hotel de origen', inpO),
        FZ.campo('Hotel de destino', inpD),
        FZ.campo('Fecha de despacho', inpFR),
        FZ.campo('Fecha estimada de entrega', inpFE),
        FZ.campo('Cantidad de maletas', inpB),
        FZ.campo('Código de seguimiento (opcional)', inpCod),
        h('div', { class: 'fzw' }, btnG),
      ),
      li,
      guia,
      FZ.nota(
        'Confirma en recepción del hotel la hora límite de retiro y si el hotel de destino acepta equipaje por adelantado (revisado el 28 de diciembre de 2026).',
      ),
    );
    pin();
  },
};
