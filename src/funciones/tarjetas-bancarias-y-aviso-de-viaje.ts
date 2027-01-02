import { ACM } from '../animaciones/copiloto-1';
import { ACM2 } from '../animaciones/copiloto-2';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 8. Tarjetas bancarias y aviso de viaje (atlas-tarjetas-banco) ===== */
export const TBK = {
  lee() {
    return FZ.lis('tarjetas-banco')
      .map((x) => ({
        id: x.id,
        a: FZ.tx(x.a, 60),
        u4: FZ.tx(x.u4, 4).replace(/[^0-9]/g, ''),
        rol: x.rol === 'r' ? 'r' : 'p',
        lim: FZ.tx(x.lim, 40),
        tel: FZ.tx(x.tel, 40),
        av: x.av ? 1 : 0,
      }))
      .filter((x) => x.a);
  },
  gr(L) {
    return FZ.gr('tarjetas-banco', L);
  },
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const pend = TBK.lee().filter((x) => !x.av);
    if (!pend.length || !HER.esF(PLAN.ini)) return [];
    const d = FZ.entre(FZ.hoy(), PLAN.ini);
    if (d >= 0 && d <= 10) {
      return [
        {
          k: 'tbk-av',
          i: '🏧',
          u: d <= 2,
          h: Date.now(),
          n: [h('span', null, 'Activa el aviso de viaje en tus tarjetas'), HER.nt('b', ' (' + pend.length + ')')],
          b: ['Revisar', () => TBK.abre()],
          go: () => TBK.abre(),
        },
      ];
    }
    return [];
  },
  abre() {
    const li = h('div'),
      ban = h('div');
    let nuevoId = '',
      selloId = '';
    const inpA = h('input', { type: 'text', maxlength: 60, placeholder: 'Ej. Crédito banco principal' }),
      inpU4 = h('input', { type: 'text', maxlength: 4, inputmode: 'numeric', placeholder: 'Ej. 4821 (opcional)' }),
      selRol = h(
        'select',
        null,
        h('option', { value: 'p' }, 'Tarjeta principal'),
        h('option', { value: 'r' }, 'Tarjeta de respaldo'),
      ),
      inpLim = h('input', { type: 'text', maxlength: 40, placeholder: 'Ej. US$2.000 diarios' }),
      inpTel = h('input', { type: 'tel', maxlength: 40, placeholder: 'Ej. Teléfono de bloqueo del banco' }),
      chkAv = h('input', { type: 'checkbox' }),
      btnG = HER.btn('Guardar tarjeta', null);
    btnG.type = 'submit';
    const pin = () => {
      const L = TBK.lee(),
        pend = L.filter((x) => !x.av).length;
      if (L.length) {
        ban.className = 'ac2-ban ' + (pend ? 'ojo' : 'bien');
        ban.hidden = false;
        ban.replaceChildren(
          h('b', null, pend ? 'Tarjetas sin aviso de viaje' : 'Todas tus tarjetas tienen aviso de viaje'),
          pend
            ? h('small', null, h('span', null, 'Faltan por avisar'), HER.nt('span', ' ' + pend))
            : h('small', null, 'Lleva tu tarjeta de respaldo separada de la principal.'),
        );
        ACM2.banner(ban, pend ? 'p' + pend : 'ok' + L.length);
      } else {
        ban.hidden = true;
        ban.replaceChildren();
      }
      ACM2.vacioLista(li, L.length > 0);
      li.replaceChildren(
        ...(L.length
          ? [
              h(
                'div',
                { class: 'fzl' },
                ...L.map((x) => {
                  const sello = x.av
                    ? h(
                        'span',
                        { class: 'ac2-sello' },
                        HER.nt('span', '✓ '),
                        h('span', null, 'Aviso de viaje activado'),
                      )
                    : null;
                  const row = h(
                    'div',
                    { class: 'fzi' },
                    h(
                      'div',
                      null,
                      h(
                        'div',
                        { class: 'ac-row' },
                        HER.nt('b', x.a + (x.u4 ? ' · •••• ' + x.u4 : '')),
                        h('span', { class: 'ac-tag' }, x.rol === 'r' ? 'Respaldo' : 'Principal'),
                        sello,
                      ),
                      x.lim ? h('small', null, h('span', null, 'Límite'), HER.nt('span', ' ' + x.lim)) : null,
                      x.tel ? h('small', null, h('span', null, 'Bloqueo'), HER.nt('span', ' ' + x.tel)) : null,
                    ),
                    h(
                      'div',
                      { class: 'ac-row' },
                      HER.btn(
                        x.av ? 'Quitar aviso' : 'Marcar avisada',
                        () => {
                          const A = TBK.lee(),
                            it = A.find((y) => y.id === x.id);
                          if (it) {
                            it.av = it.av ? 0 : 1;
                            if (it.av) selloId = x.id;
                            TBK.gr(A);
                            pin();
                          }
                        },
                        'ghost sm',
                      ),
                      HER.btn(
                        'Quitar',
                        () => {
                          ACM.borra(row, () => {
                            TBK.gr(TBK.lee().filter((y) => y.id !== x.id));
                            pin();
                          });
                        },
                        'ghost sm',
                      ),
                    ),
                  );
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
          : [h('p', { class: 'm' }, 'Todavía no registras tarjetas para tu viaje.')]),
      );
    };
    DZ.dia(
      'Tarjetas bancarias y aviso de viaje',
      h(
        'p',
        { class: 'm' },
        'Organiza qué tarjeta va de respaldo, el teléfono de bloqueo y si ya activaste el aviso de viaje.',
      ),
      ban,
      FZ.form(
        () => {
          const a = inpA.value.trim();
          if (!a) {
            inpA.focus();
            ACM2.sacude(inpA);
            toast('Escribe un alias para la tarjeta');
            return;
          }
          const id = HER.id(),
            L = TBK.lee();
          L.unshift({
            id,
            a,
            u4: inpU4.value.replace(/[^0-9]/g, '').slice(0, 4),
            rol: selRol.value === 'r' ? 'r' : 'p',
            lim: inpLim.value.trim(),
            tel: inpTel.value.trim(),
            av: chkAv.checked ? 1 : 0,
          });
          if (TBK.gr(L)) {
            nuevoId = id;
            inpA.value = '';
            inpU4.value = '';
            inpLim.value = '';
            inpTel.value = '';
            chkAv.checked = false;
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Alias de la tarjeta', inpA),
        FZ.campo('Últimos 4 dígitos (opcional)', inpU4),
        FZ.campo('Rol en el viaje', selRol),
        FZ.campo('Límite diario o mensual (opcional)', inpLim),
        FZ.campo('Teléfono de bloqueo del banco (opcional)', inpTel),
        h('label', { class: 'ac-chk' }, chkAv, h('span', null, 'Aviso de viaje activado')),
        h('div', { class: 'fzw' }, btnG),
      ),
      li,
      FZ.nota('Por seguridad nunca guardes aquí el número completo de tarjeta, clave ni código CVV.'),
    );
    pin();
  },
};
