import { ACM } from '../animaciones/copiloto-1';
import { ACM2 } from '../animaciones/copiloto-2';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 2. Trenes de alta velocidad y andén (atlas-trenes) ===== */
export const TRN = {
  lee() {
    return FZ.lis('trenes')
      .map((x) => ({
        id: x.id,
        r: FZ.tx(x.r, 80),
        f: HER.esF(x.f) ? x.f : FZ.hoy(),
        h: ACM2.esH(x.h) ? x.h : '09:00',
        c: FZ.tx(x.c, 40),
        a: FZ.tx(x.a, 30),
        eg: x.eg ? 1 : 0,
        ok: x.ok ? 1 : 0,
      }))
      .filter((x) => x.r)
      .sort((a, b) => (a.f + a.h).localeCompare(b.f + b.h));
  },
  gr(L) {
    return FZ.gr('trenes', L);
  },
  aviso(X) {
    const L = TRN.lee().filter((x) => !x.ok),
      hoy = FZ.hoy(),
      now = Date.now(),
      out = [];
    L.forEach((x) => {
      if (x.f !== hoy) return;
      const t = FZ.mom(x.f, x.h),
        dif = t - now;
      if (dif > -18e5) {
        out.push({
          k: 'trn-' + x.id,
          i: '🚄',
          u: dif <= 72e5,
          h: t,
          n: [h('span', null, 'Tren hoy'), HER.nt('b', ' ' + x.r + ' · ' + x.h + (x.a ? ' · ' + x.a : ''))],
          b: ['Abrir', () => TRN.abre()],
          go: () => TRN.abre(),
        });
      }
    });
    return out;
  },
  abre() {
    const li = h('div'),
      critBox = h('div');
    let nuevoId = '',
      hechoId = '';
    const inpR = h('input', { type: 'text', maxlength: 80, placeholder: 'Ej. Tokio → Kioto (Nozomi 21)' }),
      inpF = h('input', { type: 'date', value: FZ.hoy() }),
      inpH = h('input', { type: 'time', value: '09:00' }),
      inpC = h('input', { type: 'text', maxlength: 40, placeholder: 'Ej. Coche 7 · Asiento 12E' }),
      inpA = h('input', { type: 'text', maxlength: 30, placeholder: 'Ej. Andén 14' }),
      chkE = h('input', { type: 'checkbox' }),
      btnG = HER.btn('Guardar tren', null);
    btnG.type = 'submit';
    const pin = () => {
      const L = TRN.lee(),
        now = Date.now();
      const prox = L.find((x) => !x.ok && FZ.mom(x.f, x.h) >= now - 18e5);
      if (prox) {
        const difMin = Math.round((FZ.mom(prox.f, prox.h) - now) / 6e4);
        const crit = difMin <= 120 && difMin >= -30;
        critBox.className = 'ac2-ban ' + (crit ? 'mal' : 'bien');
        critBox.hidden = false;
        critBox.replaceChildren(
          h(
            'b',
            null,
            difMin < 0
              ? 'La hora de salida ya pasó'
              : crit
                ? 'Salida próxima en menos de 2 horas'
                : 'Próximo tren agendado',
          ),
          HER.nt('small', prox.r + ' · ' + FZ.corta(prox.f) + ' · ' + prox.h + (prox.a ? ' · ' + prox.a : '')),
        );
        ACM2.respiro(critBox, crit);
      } else {
        critBox.hidden = true;
        critBox.replaceChildren();
      }
      ACM2.vacioLista(li, L.length > 0);
      li.replaceChildren(
        ...(L.length
          ? [
              h(
                'div',
                { class: 'fzl' },
                ...L.map((x) => {
                  const row = h(
                    'div',
                    { class: 'fzi' + (x.ok ? ' he' : '') },
                    h(
                      'div',
                      null,
                      HER.nt('b', x.r),
                      h(
                        'small',
                        null,
                        HER.nt(
                          'span',
                          FZ.corta(x.f) + ' · ' + x.h + (x.a ? ' · ' + x.a : '') + (x.c ? ' · ' + x.c : ''),
                        ),
                      ),
                      x.eg ? h('span', { class: 'ac-tag bien' }, 'Equipaje grande reservado') : null,
                    ),
                    h(
                      'div',
                      { class: 'ac-row' },
                      HER.btn(
                        x.ok ? 'Pendiente' : 'Listo',
                        () => {
                          const A = TRN.lee(),
                            it = A.find((y) => y.id === x.id);
                          if (it) {
                            it.ok = it.ok ? 0 : 1;
                            hechoId = x.id;
                            TRN.gr(A);
                            pin();
                          }
                        },
                        'ghost sm',
                      ),
                      HER.btn(
                        'Quitar',
                        () => {
                          ACM.borra(row, () => {
                            TRN.gr(TRN.lee().filter((y) => y.id !== x.id));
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
          : [h('p', { class: 'm' }, 'Aún no guardas trenes de alta velocidad.')]),
      );
    };
    const guias = ACM.det(
      [HER.nt('span', '🧳 '), h('span', null, 'Reglas útiles de equipaje y estaciones')],
      [
        h(
          'div',
          { class: 'ac-card', style: 'margin-bottom:8px' },
          HER.nt('b', 'Shinkansen (Tokaido / Sanyo / Kyushu)'),
          h(
            'small',
            null,
            'Si largo + ancho + alto suman más de 160 cm y hasta 250 cm, reserva un asiento con espacio para equipaje grande: no cuesta más. Sin esa reserva cobran 1.000 yenes. Más de 250 cm no se puede llevar.',
          ),
          h(
            'a',
            {
              class: 'ac2-lnk',
              href: 'https://www.westjr.co.jp/travel-information/en/train-usage-guide/luggage/',
              target: '_blank',
              rel: 'noopener',
            },
            h('span', null, 'Abrir sitio oficial'),
            HER.nt('span', ' ↗'),
          ),
        ),
        h(
          'div',
          { class: 'ac-card' },
          HER.nt('b', 'China Railway · 12306'),
          h(
            'small',
            null,
            'Los pasajes electrónicos se vinculan al pasaporte; llega con tiempo para control de seguridad y fila de pasaportes.',
          ),
          h(
            'a',
            { class: 'ac2-lnk', href: 'https://www.12306.cn/en/index.html', target: '_blank', rel: 'noopener' },
            h('span', null, 'Abrir sitio oficial'),
            HER.nt('span', ' ↗'),
          ),
        ),
      ],
      false,
    );
    DZ.dia(
      'Trenes de alta velocidad y andén',
      h('p', { class: 'm' }, 'Ten a mano ruta, coche, asiento, andén y si reservaste equipaje grande.'),
      critBox,
      FZ.form(
        () => {
          const r = inpR.value.trim();
          if (!r) {
            inpR.focus();
            ACM2.sacude(inpR);
            toast('Escribe la ruta o nombre del tren');
            return;
          }
          const id = HER.id(),
            L = TRN.lee();
          L.push({
            id,
            r,
            f: HER.esF(inpF.value) ? inpF.value : FZ.hoy(),
            h: ACM2.esH(inpH.value) ? inpH.value : '09:00',
            c: inpC.value.trim(),
            a: inpA.value.trim(),
            eg: chkE.checked ? 1 : 0,
            ok: 0,
          });
          if (TRN.gr(L)) {
            nuevoId = id;
            inpR.value = '';
            inpC.value = '';
            inpA.value = '';
            chkE.checked = false;
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Ruta y tren', inpR),
        FZ.campo('Fecha', inpF),
        FZ.campo('Hora de salida', inpH),
        FZ.campo('Coche y asiento (opcional)', inpC),
        FZ.campo('Andén o vía (opcional)', inpA),
        h('label', { class: 'ac-chk' }, chkE, h('span', null, 'Equipaje grande reservado')),
        h('div', { class: 'fzw' }, btnG),
      ),
      li,
      guias,
      FZ.nota(
        'Cada operador puede actualizar condiciones y andenes el mismo día; verifica la pantalla en la estación (revisado el 28 de diciembre de 2026).',
      ),
    );
    pin();
  },
};
