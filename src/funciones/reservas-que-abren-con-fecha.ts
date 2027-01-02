import { ACM } from '../animaciones/copiloto-1';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { AGE } from '../viaje/agenda';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* ===== 4. Reservas que abren con fecha (atlas-ventanas) ===== */
export const VNT = {
  EJ: [
    ['Museo Ghibli', 'https://l-tike.com/st1/ghibli-en/'],
    ['Ciudad Prohibida', 'https://bookingticket.dpm.org.cn/'],
    ['Shibuya Sky', 'https://www.shibuya-scramble-square.com/sky/'],
    ['Shinkansen (SmartEX)', 'https://smart-ex.jp/en/'],
  ],
  lee() {
    return FZ.lis('ventanas')
      .filter((x) => typeof x.t === 'string' && x.t.trim() && HER.esF(x.f) && AGE.RE.test(x.h))
      .slice(0, 50)
      .map((x) => ({
        id: x.id,
        t: FZ.tx(x.t.trim(), 70),
        f: x.f,
        h: x.h,
        u: typeof x.u === 'string' && /^https?:\/\//i.test(x.u) ? x.u.slice(0, 220) : '',
        ok: x.ok ? 1 : 0,
      }))
      .sort((a, b) => FZ.mom(a.f, a.h) - FZ.mom(b.f, b.h));
  },
  gr(L) {
    return FZ.gr('ventanas', L);
  },
  falta(x) {
    const diff = FZ.mom(x.f, x.h) - Date.now();
    if (diff <= 0) return 'Ya abrió';
    const min = Math.round(diff / 6e4);
    if (min < 60) return 'En ' + min + ' min';
    const hs = Math.floor(min / 60);
    if (hs < 48) return 'En ' + hs + ' h';
    return 'Faltan ' + Math.ceil(hs / 24) + ' días';
  },
  aviso() {
    const now = Date.now();
    return VNT.lee()
      .filter((x) => !x.ok)
      .flatMap((x) => {
        const t = FZ.mom(x.f, x.h),
          d = t - now;
        if (d < -36e5 || d > 864e5) return [];
        return [
          {
            k: 'vnt' + x.id,
            i: '🎟️',
            u: d <= 36e5,
            h: t,
            n: [h('span', null, 'Abre reserva:'), HER.nt('b', ' ' + x.t + ' · ' + x.h)],
            b: [
              'Listo',
              () => {
                const L = VNT.lee(),
                  it = L.find((y) => y.id === x.id);
                if (it) {
                  it.ok = 1;
                  VNT.gr(L);
                }
              },
            ],
            go: () => VNT.abre(),
          },
        ];
      });
  },
  abre() {
    const li = h('div', { class: 'fzl' }),
      inpT = FZ.txt(70, 'Ej.: Museo Ghibli, Shibuya Sky'),
      inpF = FZ.fecha(mas1(FZ.hoy(), 7)),
      inpH = FZ.hora('09:00'),
      inpU = h('input', { type: 'url', maxlength: '220', placeholder: 'https://...' }),
      btnG = h('button', { class: 'btn', type: 'submit' }, 'Agendar apertura');
    const chips = h(
      'div',
      { class: 'chips' },
      ...VNT.EJ.map(([n, u]) =>
        h(
          'button',
          {
            type: 'button',
            class: 'chip',
            on: {
              click: () => {
                inpT.value = IDM.t(n);
                inpU.value = u;
                inpT.focus();
              },
            },
          },
          h('span', null, n),
        ),
      ),
    );
    const pin = () => {
      const L = VNT.lee();
      li.replaceChildren(
        ...(L.length
          ? L.map((x) => {
              const row = h('div', { class: 'fzi' + (x.ok ? ' he' : '') });
              const cb = h('input', {
                type: 'checkbox',
                checked: x.ok ? '' : null,
                'aria-label': 'Reservado',
                on: {
                  change: (e) => {
                    const M = VNT.lee(),
                      it = M.find((y) => y.id === x.id);
                    if (!it) return;
                    it.ok = e.target.checked ? 1 : 0;
                    VNT.gr(M);
                    ACM.hecho(row, it.ok);
                    pin();
                  },
                },
              });
              row.append(
                cb,
                HER.nt('i', '🎟️'),
                h(
                  'div',
                  null,
                  HER.nt('b', x.t),
                  HER.nt('small', FZ.corta(x.f) + ' · ' + x.h + ' · '),
                  h('small', null, VNT.falta(x)),
                ),
                x.u ? h('a', { class: 'btn ghost sm', href: x.u, target: '_blank', rel: 'noopener' }, 'Abrir') : '',
                FZ.quita(() => {
                  ACM.borra(row, () => {
                    const prev = VNT.lee();
                    VNT.gr(prev.filter((y) => y.id !== x.id));
                    pin();
                    HER.deshacer('Apertura borrada', () => {
                      VNT.gr(prev);
                      pin();
                    });
                  });
                }),
              );
              return row;
            })
          : [h('p', { class: 'm' }, 'Todavía no agendas aperturas de reservas.')]),
      );
    };
    DZ.dia(
      'Reservas que abren con fecha',
      h(
        'p',
        { class: 'm' },
        'Anota el día y la hora exacta (en tu hora local) en que abren entradas o trenes con cupos limitados.',
      ),
      chips,
      FZ.form(
        () => {
          const t = inpT.value.trim();
          if (!t) {
            inpT.focus();
            toast('Escribe el nombre de la reserva');
            return;
          }
          if (!HER.esF(inpF.value) || !AGE.RE.test(inpH.value)) {
            toast('Elige fecha y hora válidas');
            return;
          }
          const L = VNT.lee();
          L.push({ id: HER.id(), t, f: inpF.value, h: inpH.value, u: inpU.value.trim(), ok: 0 });
          if (VNT.gr(L)) {
            inpT.value = '';
            inpU.value = '';
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Entrada o tren', inpT),
        FZ.campo('Fecha de apertura', inpF),
        FZ.campo('Hora local', inpH),
        FZ.campo('Enlace oficial (opcional)', inpU),
        h('div', { class: 'fzw' }, btnG),
      ),
      li,
      FZ.nota('Te avisamos 24 h antes y 1 h antes de cada apertura en Avisos de hoy y Notificaciones.'),
    );
    pin();
  },
};
