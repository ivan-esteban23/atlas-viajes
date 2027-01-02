import { ACM } from '../animaciones/copiloto-1';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PLAN, planCodes } from '../nucleo/plan';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 3. Apps y pagos antes de aterrizar (atlas-apps-pais) ===== */
export const APP = {
  P: {
    CN: [
      ['cn-ali', 'Alipay con tarjeta internacional verificada', 1],
      ['cn-wc', 'WeChat Pay con tarjeta vinculada', 1],
      ['cn-amap', 'Amap (Gaode Map) para mapas y metro', 1],
      ['cn-esim', 'eSIM internacional o acceso sin bloqueo', 1],
      ['cn-didi', 'Didi para taxis y traslados', 0],
    ],
    KR: [
      ['kr-nav', 'Naver Map descargado', 1],
      ['kr-kak', 'KakaoMap o Kakao T para taxis', 1],
      ['kr-pap', 'Papago para traducir menús y carteles', 1],
      ['kr-tm', 'Tarjeta T-money o WOWPASS', 0],
    ],
    JP: [
      ['jp-vjw', 'Visit Japan Web con código QR listo', 1],
      ['jp-ic', 'Suica, Pasmo o ICOCA en billetera digital', 1],
      ['jp-nav', 'JapanTravel by NAVITIME', 0],
      ['jp-gm', 'Google Maps sin conexión', 0],
    ],
    VN: [
      ['vn-grab', 'Grab para traslados y comida', 1],
      ['vn-esim', 'eSIM o datos móviles activados', 1],
      ['vn-map', 'Mapa sin conexión de la ciudad', 0],
    ],
    GEN: [
      ['gn-map', 'Mapa sin conexión del destino', 1],
      ['gn-air', 'App de tu aerolínea instalada', 1],
      ['gn-card', 'Tarjeta sin comisión en el extranjero activa', 1],
      ['gn-esim', 'eSIM o roaming configurado', 1],
    ],
  },
  NOM: { CN: 'China', KR: 'Corea del Sur', JP: 'Japón', VN: 'Vietnam', GEN: 'Otros países' },
  lee() {
    const v = FZ.obj('apps-pais'),
      chk = v.chk && typeof v.chk === 'object' && !Array.isArray(v.chk) ? v.chk : {};
    const own = (Array.isArray(v.own) ? v.own : [])
      .filter((x) => x && typeof x.id === 'string' && typeof x.t === 'string' && x.t.trim() && typeof x.c === 'string')
      .slice(0, 40)
      .map((x) => ({ id: x.id, c: APP.P[x.c] ? x.c : 'GEN', t: FZ.tx(x.t.trim(), 70), es: x.es ? 1 : 0 }));
    return {
      chk: Object.fromEntries(
        Object.entries(chk)
          .filter(([, val]) => val)
          .map(([k]) => [k, 1]),
      ),
      own,
    };
  },
  gr(v) {
    return FZ.gr('apps-pais', v);
  },
  lista(c) {
    const k = APP.P[c] ? c : 'GEN',
      V = APP.lee();
    return APP.P[k]
      .map(([id, t, es]) => ({ id, t, es, own: 0, ok: !!V.chk[id] }))
      .concat(V.own.filter((x) => x.c === k).map((x) => ({ id: x.id, t: x.t, es: x.es, own: 1, ok: !!V.chk[x.id] })));
  },
  faltan() {
    return [...new Set(planCodes().map((c) => (APP.P[c] ? c : 'GEN')))].reduce(
      (n, c) => n + APP.lista(c).filter((x) => x.es && !x.ok).length,
      0,
    );
  },
  aviso() {
    if (!HER.esF(PLAN.ini)) return [];
    const d = FZ.entre(FZ.hoy(), PLAN.ini);
    if (d < 0 || d > 7) return [];
    const cs = planCodes().map((c) => (APP.P[c] ? c : 'GEN'));
    const uniq = [...new Set(cs.length ? cs : ['GEN'])];
    let faltan = 0;
    uniq.forEach((c) => {
      faltan += APP.lista(c).filter((x) => x.es && !x.ok).length;
    });
    if (!faltan) return [];
    return [
      {
        k: 'app-pre',
        i: '📲',
        u: d <= 2,
        h: Date.now(),
        n: [h('span', null, 'Te faltan apps o pagos esenciales antes de viajar'), HER.nt('b', ' (' + faltan + ')')],
        b: ['Ver lista', () => APP.abre()],
        go: () => APP.abre(),
      },
    ];
  },
  async abre() {
    const c0 = await DZ.primero().catch(() => 'CN');
    let cur = APP.P[c0] ? c0 : planCodes().find((c) => APP.P[c]) || 'CN';
    const sel = h(
      'select',
      {
        on: {
          change: () => {
            cur = sel.value;
            pin();
          },
        },
      },
      ...Object.entries(APP.NOM).map(([k, n]) => h('option', { value: k }, n)),
    );
    sel.value = cur;
    const bar = h('div', { class: 'ac-bar' }, h('i')),
      prog = h('b'),
      li = h('div', { class: 'fzl' }),
      inp = FZ.txt(70, 'Ej.: App de tren local, banco'),
      chkEs = h('input', { type: 'checkbox', checked: '' }),
      btnG = h('button', { class: 'btn', type: 'submit' }, 'Agregar ítem');
    const pin = () => {
      const L = APP.lista(cur),
        ok = L.filter((x) => x.ok).length,
        r = L.length ? ok / L.length : 1;
      prog.textContent = ok + ' / ' + L.length + ' (' + Math.round(r * 100) + ' %)';
      ACM.barra(bar, r, r === 1 ? 'bien' : r >= 0.5 ? '' : 'ojo');
      li.replaceChildren(
        ...L.map((x) => {
          const row = h('div', { class: 'fzi' + (x.ok ? ' he' : '') });
          const cb = h('input', {
            type: 'checkbox',
            checked: x.ok ? '' : null,
            on: {
              change: (e) => {
                const V = APP.lee();
                if (e.target.checked) V.chk[x.id] = 1;
                else delete V.chk[x.id];
                APP.gr(V);
                ACM.hecho(row, e.target.checked);
                pin();
              },
            },
          });
          row.append(
            cb,
            h(
              'div',
              null,
              x.own ? HER.nt('b', x.t) : h('b', null, x.t),
              x.es ? h('small', null, 'Esencial antes de aterrizar') : h('small', null, 'Recomendado'),
            ),
            x.own
              ? FZ.quita(() => {
                  ACM.borra(row, () => {
                    const V = APP.lee();
                    V.own = V.own.filter((y) => y.id !== x.id);
                    delete V.chk[x.id];
                    APP.gr(V);
                    pin();
                  });
                })
              : '',
          );
          return row;
        }),
      );
    };
    DZ.dia(
      'Apps y pagos antes de aterrizar',
      h(
        'p',
        { class: 'm' },
        'Configura pagos digitales, mapas y conexión antes de subir al avión, cuando todavía recibes SMS de tu banco.',
      ),
      FZ.campo('País', sel),
      h('div', { class: 'ac-card' }, h('div', { class: 'ac-meta' }, h('span', null, 'Avance del país'), prog), bar),
      li,
      FZ.form(
        () => {
          const t = inp.value.trim();
          if (!t) {
            inp.focus();
            toast('Escribe el nombre de la app o paso');
            return;
          }
          const V = APP.lee();
          V.own.push({ id: HER.id(), c: cur, t, es: chkEs.checked ? 1 : 0 });
          if (APP.gr(V)) {
            inp.value = '';
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.ancho('Agregar ítem propio', inp),
        h('label', { class: 'ac-chk fzw' }, chkEs, h('span', null, 'Marcar como esencial')),
        h('div', { class: 'fzw' }, btnG),
      ),
      FZ.nota('Si tu viaje parte en 7 días o menos, te avisaremos en Inicio mientras falten ítems esenciales.'),
    );
    pin();
  },
};
