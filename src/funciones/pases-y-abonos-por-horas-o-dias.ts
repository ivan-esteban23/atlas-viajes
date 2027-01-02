import { ACM } from '../animaciones/copiloto-1';
import { ACM2 } from '../animaciones/copiloto-2';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* ===== 6. Pases y abonos por horas o días (atlas-pases) ===== */
export const PSS = {
  lee() {
    return FZ.lis('pases')
      .map((x) => ({
        id: x.id,
        t: FZ.tx(x.t, 80),
        f: HER.esF(x.f) ? x.f : FZ.hoy(),
        h: ACM2.esH(x.h) ? x.h : '09:00',
        d: FZ.nu(x.d, 365) || 24,
        u: x.u === 'd' || x.u === 'c' ? x.u : 'h',
        ok: x.ok ? 1 : 0,
      }))
      .filter((x) => x.t);
  },
  gr(L) {
    return FZ.gr('pases', L);
  },
  /* h: horas exactas; d: días de 24 horas; c: días del calendario, hasta las 23:59 del último */
  fin: (x) =>
    x.u === 'c' ? FZ.mom(mas1(x.f, x.d - 1), '23:59') : FZ.mom(x.f, x.h) + (x.u === 'd' ? x.d * 864e5 : x.d * 36e5),
  aviso() {
    const L = PSS.lee().filter((x) => !x.ok),
      now = Date.now(),
      out = [];
    L.forEach((x) => {
      const fin = PSS.fin(x),
        rem = fin - now;
      if (rem > 0 && rem <= 216e5) {
        const hrs = Math.max(1, Math.ceil(rem / 36e5));
        out.push({
          k: 'pss-' + x.id,
          i: '⌛',
          u: rem <= 72e5,
          h: fin,
          n: [h('span', null, 'Tu pase vence pronto'), HER.nt('b', ' · ' + x.t + ' (' + hrs + ' h)')],
          b: ['Abrir', () => PSS.abre()],
          go: () => PSS.abre(),
        });
      }
    });
    return out;
  },
  abre() {
    const li = h('div'),
      res = h('div', { class: 'ac-grid' });
    let nuevoId = '',
      hechoId = '';
    const cAct = h('b', { class: 'ac2-num' }, '0'),
      cProx = h('b', { class: 'ac2-num' }, '—');
    res.append(
      h('div', { class: 'ac-card' }, h('small', null, 'Pases activos'), cAct),
      h('div', { class: 'ac-card' }, h('small', null, 'Próximo vencimiento'), cProx),
    );
    const inpT = h('input', {
        type: 'text',
        maxlength: 80,
        placeholder: 'Ej. Metro 72 horas o pase de tren de 7 días',
      }),
      inpF = h('input', { type: 'date', value: FZ.hoy() }),
      inpH = h('input', { type: 'time', value: '09:00' }),
      inpD = h('input', { type: 'number', min: 1, max: 365, value: '72' }),
      selU = h(
        'select',
        null,
        h('option', { value: 'h' }, 'Horas'),
        h('option', { value: 'c' }, 'Días del calendario'),
        h('option', { value: 'd' }, 'Días de 24 horas'),
      ),
      btnG = HER.btn('Guardar pase', null);
    btnG.type = 'submit';
    const pin = () => {
      const L = PSS.lee(),
        now = Date.now();
      const activos = L.filter((x) => !x.ok && PSS.fin(x) > now).sort((a, b) => PSS.fin(a) - PSS.fin(b));
      cAct.textContent = String(activos.length);
      ACM2.cifra(cAct, activos.length);
      if (activos.length) {
        const remH = Math.max(0, Math.ceil((PSS.fin(activos[0]) - now) / 36e5));
        const txt = remH >= 48 ? Math.ceil(remH / 24) + ' d' : remH + ' h';
        cProx.textContent = txt;
        ACM2.cifra(cProx, txt);
        ACM2.respiro(cProx.parentElement, remH <= 3);
      } else {
        cProx.textContent = '—';
        ACM2.cifra(cProx, '—');
        ACM2.respiro(cProx.parentElement, false);
      }
      ACM2.vacioLista(li, L.length > 0);
      li.replaceChildren(
        ...(L.length
          ? [
              h(
                'div',
                { class: 'fzl' },
                ...L.map((x) => {
                  const fin = PSS.fin(x),
                    rem = fin - now,
                    ven = rem <= 0,
                    remH = Math.max(0, Math.ceil(rem / 36e5));
                  const finIso = HER.iso(new Date(fin)),
                    finH = new Date(fin).toTimeString().slice(0, 5);
                  const tag = x.ok
                    ? h('span', { class: 'ac-tag' }, 'Cerrado')
                    : ven
                      ? h('span', { class: 'ac-tag mal' }, 'Vencido')
                      : h(
                          'span',
                          { class: 'ac-tag ' + (rem <= 108e5 ? 'ojo' : 'bien') },
                          HER.nt('span', remH >= 48 ? Math.ceil(remH / 24) + ' d' : remH + ' h'),
                        );
                  const row = h(
                    'div',
                    { class: 'fzi' + (x.ok ? ' he' : '') },
                    h(
                      'div',
                      null,
                      h('div', { class: 'ac-row' }, HER.nt('b', x.t), tag),
                      h(
                        'small',
                        null,
                        h('span', null, 'Vence el'),
                        HER.nt('span', ' ' + FZ.corta(finIso) + ' · ' + finH),
                      ),
                    ),
                    h(
                      'div',
                      { class: 'ac-row' },
                      HER.btn(
                        x.ok ? 'Reactivar' : 'Listo',
                        () => {
                          const A = PSS.lee(),
                            it = A.find((y) => y.id === x.id);
                          if (it) {
                            it.ok = it.ok ? 0 : 1;
                            hechoId = x.id;
                            PSS.gr(A);
                            pin();
                          }
                        },
                        'ghost sm',
                      ),
                      HER.btn(
                        'Quitar',
                        () => {
                          ACM.borra(row, () => {
                            PSS.gr(PSS.lee().filter((y) => y.id !== x.id));
                            pin();
                          });
                        },
                        'ghost sm',
                      ),
                    ),
                  );
                  if (hechoId === x.id) {
                    ACM.hecho(row, !!x.ok);
                    hechoId = '';
                  }
                  if (nuevoId === x.id) {
                    ACM2.nuevaFila(row, x.id);
                    nuevoId = '';
                  }
                  return row;
                }),
              ),
            ]
          : [h('p', { class: 'm' }, 'Todavía no registras pases ni abonos.')]),
      );
    };
    DZ.dia(
      'Pases y abonos por horas o días',
      h('p', { class: 'm' }, 'Calcula la hora exacta de vencimiento de tus pases de metro, tren o museos.'),
      res,
      FZ.form(
        () => {
          const t = inpT.value.trim(),
            d = Number(inpD.value);
          if (!t) {
            inpT.focus();
            ACM2.sacude(inpT);
            toast('Escribe el nombre del pase');
            return;
          }
          if (!(d > 0 && d <= 365)) {
            inpD.focus();
            ACM2.sacude(inpD);
            toast('Escribe una duración válida');
            return;
          }
          const id = HER.id(),
            L = PSS.lee();
          L.unshift({
            id,
            t,
            f: HER.esF(inpF.value) ? inpF.value : FZ.hoy(),
            h: ACM2.esH(inpH.value) ? inpH.value : '09:00',
            d: Math.round(d),
            u: ['c', 'd'].includes(selU.value) ? selU.value : 'h',
            ok: 0,
          });
          if (PSS.gr(L)) {
            nuevoId = id;
            inpT.value = '';
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Nombre del pase', inpT),
        FZ.campo('Fecha de activación', inpF),
        FZ.campo('Hora de activación', inpH),
        FZ.campo('Duración', inpD),
        FZ.campo('Unidad', selU),
        h('div', { class: 'fzw' }, btnG),
      ),
      li,
      FZ.nota(
        'Los pases por días del calendario vencen al terminar el último día, aunque los actives tarde. Los pases por horas vencen a la hora exacta. Revisa cuál es el tuyo con el operador.',
      ),
    );
    pin();
  },
};
