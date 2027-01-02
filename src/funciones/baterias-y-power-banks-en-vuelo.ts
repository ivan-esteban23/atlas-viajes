import { ACM } from '../animaciones/copiloto-1';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { planCodes } from '../nucleo/plan';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 6. Baterías y power banks en vuelo (atlas-powerbanks) ===== */
export const PWB = {
  lee() {
    return FZ.lis('powerbanks')
      .filter((x) => typeof x.t === 'string' && x.t.trim() && FZ.nu(x.mah, 5e5) != null && x.mah > 0)
      .slice(0, 30)
      .map((x) => {
        const mah = FZ.nu(x.mah, 5e5) || 0,
          v = FZ.nu(x.v, 30) || 3.7,
          wh = +((mah * v) / 1000).toFixed(1);
        return { id: x.id, t: FZ.tx(x.t.trim(), 60), mah, v, wh, leg: x.leg === 0 ? 0 : 1, c3: x.c3 ? 1 : 0 };
      });
  },
  gr(L) {
    return FZ.gr('powerbanks', L);
  },
  est(wh, leg, c3, cn) {
    if (wh > 160) return { k: 'mal', t: 'Prohibido en vuelo (>160 Wh)' };
    if (!leg) return { k: 'mal', t: 'Sin Wh legible: pueden retenerlo' };
    if (cn && !c3) return { k: 'mal', t: 'Falta sello 3C para vuelo interno en China' };
    if (wh > 100) return { k: 'ojo', t: 'Requiere aprobación de aerolínea (100–160 Wh)' };
    return { k: 'bien', t: 'Permitido solo en cabina (≤100 Wh)' };
  },
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const cn = planCodes().includes('CN'),
      L = PWB.lee();
    const mal = L.filter((x) => PWB.est(x.wh, x.leg, x.c3, cn).k !== 'bien');
    if (!mal.length) return [];
    const grave = mal.some((x) => PWB.est(x.wh, x.leg, x.c3, cn).k === 'mal');
    return [
      {
        k: 'pwb',
        i: '🔋',
        u: grave,
        h: Date.now(),
        n: [h('span', null, 'Revisa tus power banks antes de volar'), HER.nt('b', ' (' + mal.length + ')')],
        b: ['Revisar', () => PWB.abre()],
        go: () => PWB.abre(),
      },
    ];
  },
  abre() {
    const cn = planCodes().includes('CN');
    const inpT = FZ.txt(60, 'Ej.: Power bank Anker 20000'),
      inpM = h('input', { type: 'number', min: '100', max: '500000', step: '100', value: '20000' }),
      inpV = h('input', { type: 'number', min: '1', max: '30', step: '0.1', value: '3.7' }),
      chkLeg = h('input', { type: 'checkbox', checked: '' }),
      chkC3 = h('input', { type: 'checkbox' }),
      btnG = h('button', { class: 'btn', type: 'submit' }, 'Guardar equipo'),
      box = h('div', { class: 'pst' }),
      bar = h('div', { class: 'ac-bar' }, h('i')),
      li = h('div', { class: 'fzl' }),
      mas = h(
        'div',
        { class: 'pst ojo', hidden: true },
        HER.nt('i', '⚠️'),
        h(
          'div',
          null,
          h('b', null, 'Tienes más de dos guardados'),
          h('p', null, 'Repártelos: el máximo es dos por persona.'),
        ),
      );
    const calc = () => {
      const mah = parseFloat(inpM.value) || 0,
        v = parseFloat(inpV.value) || 3.7,
        wh = +((mah * v) / 1000).toFixed(1),
        e = PWB.est(wh, chkLeg.checked, chkC3.checked, cn);
      box.className = 'pst ' + e.k;
      box.replaceChildren(
        HER.nt('i', e.k === 'bien' ? '🔋' : e.k === 'ojo' ? '⚠️' : '⛔'),
        h('div', null, HER.nt('b', FZ.n(wh, 1) + ' Wh'), h('p', null, e.t)),
      );
      ACM.semaforo(box, e.k);
      ACM.barra(bar, Math.min(1, wh / 160), e.k);
    };
    [inpM, inpV, chkLeg, chkC3].forEach((el) => el.addEventListener('input', calc));
    const pin = () => {
      const L = PWB.lee();
      mas.hidden = L.length < 3;
      li.replaceChildren(
        ...(L.length
          ? L.map((x) => {
              const e = PWB.est(x.wh, x.leg, x.c3, cn),
                row = h('div', { class: 'fzi' });
              row.append(
                HER.nt('i', '🔋'),
                h(
                  'div',
                  null,
                  HER.nt('b', x.t + ' · ' + FZ.n(x.wh, 1) + ' Wh'),
                  h('small', null, e.t),
                  HER.nt('small', x.mah + ' mAh · ' + x.v + ' V' + (x.c3 ? ' · 3C' : '')),
                ),
                FZ.quita(() => {
                  ACM.borra(row, () => {
                    const prev = PWB.lee();
                    PWB.gr(prev.filter((y) => y.id !== x.id));
                    pin();
                    HER.deshacer('Equipo borrado', () => {
                      PWB.gr(prev);
                      pin();
                    });
                  });
                }),
              );
              return row;
            })
          : [h('p', { class: 'm' }, 'Todavía no guardas ningún power bank o batería.')]),
      );
    };
    DZ.dia(
      'Baterías y power banks en vuelo',
      h(
        'p',
        { class: 'm' },
        'Calcula los vatios-hora (Wh) y revisa las reglas IATA y el sello 3C de vuelos domésticos en China.',
      ),
      box,
      bar,
      FZ.form(
        () => {
          const t = inpT.value.trim(),
            mah = parseFloat(inpM.value),
            v = parseFloat(inpV.value) || 3.7;
          if (!t) {
            inpT.focus();
            toast('Escribe el nombre del equipo');
            return;
          }
          if (!(mah > 0 && isFinite(mah))) {
            inpM.focus();
            toast('Escribe los mAh');
            return;
          }
          const L = PWB.lee();
          L.unshift({
            id: HER.id(),
            t,
            mah,
            v,
            wh: +((mah * v) / 1000).toFixed(1),
            leg: chkLeg.checked ? 1 : 0,
            c3: chkC3.checked ? 1 : 0,
          });
          if (PWB.gr(L)) {
            inpT.value = '';
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Equipo', inpT),
        FZ.campo('Capacidad (mAh)', inpM),
        FZ.campo('Voltaje (V, suele ser 3,7)', inpV),
        h('label', { class: 'ac-chk fzw' }, chkLeg, h('span', null, 'La etiqueta de Wh o mAh está legible')),
        h(
          'label',
          { class: 'ac-chk fzw' },
          chkC3,
          h('span', null, 'Tiene sello 3C visible (obligatorio en vuelos internos en China)'),
        ),
        h('div', { class: 'fzw' }, btnG),
      ),
      mas,
      li,
      FZ.nota(
        'Desde el 27 de marzo de 2026: máximo dos power banks por persona, siempre en cabina, y no se pueden recargar durante el vuelo. Tu aerolínea puede ser más estricta.',
      ),
      PSD.fuente('OACI, 27 de marzo de 2026', 'https://www.icao.int/'),
      PSD.fuente('IATA, baterías de litio', 'https://www.iata.org/en/programs/cargo/dgr/lithium-batteries/'),
      PSD.fuente('CAAC China, sello 3C desde el 28 de junio de 2025', 'https://www.caac.gov.cn/'),
    );
    calc();
    pin();
  },
};
