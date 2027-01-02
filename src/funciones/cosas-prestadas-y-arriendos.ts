import { ACM } from '../animaciones/copiloto-1';
import { ACM2 } from '../animaciones/copiloto-2';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* ===== 4. Cosas prestadas y arriendos (atlas-arriendos) ===== */
export const ARD = {
  lee() {
    return FZ.lis('arriendos')
      .map((x) => ({
        id: x.id,
        t: FZ.tx(x.t, 80),
        l: FZ.tx(x.l, 70),
        f: HER.esF(x.f) ? x.f : FZ.hoy(),
        h: ACM2.esH(x.h) ? x.h : '',
        dep: FZ.tx(x.dep, 40),
        ok: x.ok ? 1 : 0,
      }))
      .filter((x) => x.t)
      .sort((a, b) => a.ok - b.ok || (a.f + a.h).localeCompare(b.f + b.h));
  },
  gr(L) {
    return FZ.gr('arriendos', L);
  },
  aviso() {
    const L = ARD.lee().filter((x) => !x.ok),
      hoy = FZ.hoy(),
      man = mas1(hoy, 1),
      out = [];
    L.forEach((x) => {
      if (x.f < hoy) {
        out.push({
          k: 'ard-' + x.id,
          i: '🔑',
          u: true,
          h: Date.now(),
          n: [h('span', null, 'Devolución atrasada'), HER.nt('b', ' · ' + x.t)],
          b: ['Revisar', () => ARD.abre()],
          go: () => ARD.abre(),
        });
      } else if (x.f === hoy) {
        out.push({
          k: 'ard-' + x.id,
          i: '🔑',
          u: true,
          h: x.h ? FZ.mom(x.f, x.h) : Date.now(),
          n: [h('span', null, 'Hoy debes devolver'), HER.nt('b', ' ' + x.t + (x.h ? ' · ' + x.h : ''))],
          b: ['Abrir', () => ARD.abre()],
          go: () => ARD.abre(),
        });
      } else if (x.f === man) {
        out.push({
          k: 'ard-' + x.id,
          i: '🔑',
          u: false,
          h: Date.now() + 864e5,
          n: [h('span', null, 'Mañana devuelves'), HER.nt('b', ' ' + x.t)],
          b: ['Revisar', () => ARD.abre()],
          go: () => ARD.abre(),
        });
      }
    });
    return out;
  },
  abre() {
    const li = h('div'),
      critBox = h('div');
    let nuevoId = '',
      selloId = '';
    const inpT = h('input', { type: 'text', maxlength: 80, placeholder: 'Ej. Pocket Wi-Fi, audioguía o bicicleta' }),
      inpL = h('input', { type: 'text', maxlength: 70, placeholder: 'Ej. Módulo aeropuerto o recepción hotel' }),
      inpF = h('input', { type: 'date', value: FZ.hoy() }),
      inpH = h('input', { type: 'time', value: '18:00' }),
      inpDep = h('input', { type: 'text', maxlength: 40, placeholder: 'Ej. US$50 o garantía en efectivo' }),
      btnG = HER.btn('Guardar préstamo o arriendo', null);
    btnG.type = 'submit';
    const pin = () => {
      const L = ARD.lee(),
        hoy = FZ.hoy(),
        urg = L.filter((x) => !x.ok && x.f <= hoy);
      if (urg.length) {
        critBox.className = 'ac2-ban mal';
        critBox.hidden = false;
        critBox.replaceChildren(
          h('b', null, 'Tienes devoluciones para hoy o atrasadas'),
          HER.nt('small', urg.map((x) => x.t).join(' · ')),
        );
        ACM2.respiro(critBox, true);
      } else {
        critBox.hidden = true;
        critBox.replaceChildren();
        ACM2.respiro(critBox, false);
      }
      ACM2.vacioLista(li, L.length > 0);
      li.replaceChildren(
        ...(L.length
          ? [
              h(
                'div',
                { class: 'fzl' },
                ...L.map((x) => {
                  const sello = x.ok
                    ? h('span', { class: 'ac2-sello' }, HER.nt('span', '✓ '), h('span', null, 'Devuelto'))
                    : null;
                  const row = h(
                    'div',
                    { class: 'fzi' + (x.ok ? ' he' : '') },
                    h(
                      'div',
                      null,
                      h('div', { class: 'ac-row' }, HER.nt('b', x.t), sello),
                      h(
                        'small',
                        null,
                        h('span', null, 'Devolver el'),
                        HER.nt('span', ' ' + FZ.corta(x.f) + (x.h ? ' · ' + x.h : '') + (x.l ? ' · ' + x.l : '')),
                      ),
                      x.dep ? h('small', null, h('span', null, 'Garantía'), HER.nt('span', ' ' + x.dep)) : null,
                    ),
                    h(
                      'div',
                      { class: 'ac-row' },
                      HER.btn(
                        x.ok ? 'Pendiente' : 'Marcar devuelto',
                        () => {
                          const A = ARD.lee(),
                            it = A.find((y) => y.id === x.id);
                          if (it) {
                            it.ok = it.ok ? 0 : 1;
                            if (it.ok) selloId = x.id;
                            ARD.gr(A);
                            pin();
                          }
                        },
                        'ghost sm',
                      ),
                      HER.btn(
                        'Quitar',
                        () => {
                          ACM.borra(row, () => {
                            ARD.gr(ARD.lee().filter((y) => y.id !== x.id));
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
          : [h('p', { class: 'm' }, 'No tienes préstamos ni arriendos pendientes.')]),
      );
    };
    DZ.dia(
      'Cosas prestadas y arriendos',
      h(
        'p',
        { class: 'm' },
        'Anota equipos arrendados, garantías y fecha límite de devolución para no perder depósitos.',
      ),
      critBox,
      FZ.form(
        () => {
          const t = inpT.value.trim();
          if (!t) {
            inpT.focus();
            ACM2.sacude(inpT);
            toast('Escribe qué debes devolver');
            return;
          }
          const id = HER.id(),
            L = ARD.lee();
          L.unshift({
            id,
            t,
            l: inpL.value.trim(),
            f: HER.esF(inpF.value) ? inpF.value : FZ.hoy(),
            h: ACM2.esH(inpH.value) ? inpH.value : '',
            dep: inpDep.value.trim(),
            ok: 0,
          });
          if (ARD.gr(L)) {
            nuevoId = id;
            inpT.value = '';
            inpL.value = '';
            inpDep.value = '';
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Objeto o equipo', inpT),
        FZ.campo('Lugar de devolución', inpL),
        FZ.campo('Fecha límite', inpF),
        FZ.campo('Hora límite (opcional)', inpH),
        FZ.campo('Garantía o depósito (opcional)', inpDep),
        h('div', { class: 'fzw' }, btnG),
      ),
      li,
      FZ.nota(
        'Ideal para routers de Wi-Fi portátil, audioguías, adaptadores prestados por el hotel o equipo deportivo.',
      ),
    );
    pin();
  },
};
