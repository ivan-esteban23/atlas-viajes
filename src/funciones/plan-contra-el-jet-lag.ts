import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { PLAN } from '../nucleo/plan';
import { MNO } from '../viaje/a-mano';
import { AGE } from '../viaje/agenda';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* --- plan contra el jet lag: sueño y luz, tres días antes y al llegar ---
   Criterio del Libro Amarillo de los CDC, edición 2026: correr el sueño 1 hora por día, 2 o 3 días antes; luz después del
   punto más bajo del cuerpo (unas 3 horas antes de despertar) para adelantarse, y antes para atrasarse; 1 h/día hacia el este, 1,5 al oeste */
export const JLG = {
  lee() {
    const v = FZ.obj('jetlag');
    return {
      on: v.on === 1 ? 1 : 0,
      c: byCode[v.c] ? v.c : '',
      f: HER.esF(v.f) ? v.f : '',
      s: AGE.RE.test(v.s) ? v.s : '23:00',
      w: AGE.RE.test(v.w) ? v.w : '07:00',
    };
  },
  m: (t) => {
    const [a, b] = t.split(':').map(Number);
    return a * 60 + b;
  },
  plan(c, f, s, w) {
    const o = MNO.J[c],
      a = MNO.J[DZ.casa()],
      d = HER.fecha(f);
    d.setHours(12);
    const re = (MNO.des(o.z, d) - MNO.des(a.z, d)) / 60;
    let z = ((((re + 12) % 24) + 24) % 24) - 12;
    if (z === -12) z = 12;
    const ab = Math.abs(z),
      L = [];
    if (ab < 3) return { z, re, L };
    const este = z > 0 && z <= 8,
      x = este ? z : z > 0 ? 24 - z : -z,
      sg = este ? -1 : 1,
      S0 = JLG.m(s),
      W0 = JLG.m(w),
      pre = Math.min(3, Math.floor(x)),
      R = este ? 1 : 1.5;
    for (let i = 1; i <= pre; i++)
      L.push({
        f: mas1(f, i - pre - 1),
        n: i - pre - 1,
        s: S0 + sg * 60 * i,
        w: W0 + sg * 60 * i,
        luz: este ? [W0 + sg * 60 * i, W0 + sg * 60 * i + 120] : [S0 + sg * 60 * i - 180, S0 + sg * 60 * i - 60],
        este,
      });
    /* al llegar: el punto más bajo del cuerpo, ya en hora local, se corre cada día hasta quedar 3 horas antes de despertar */
    const q0 = x - pre,
      N = Math.max(1, Math.min(10, Math.ceil(q0 / R)));
    for (let k = 0; k < N; k++) {
      const q = Math.max(0, q0 - R * k),
        b = este ? W0 - 180 + q * 60 : W0 - 180 - q * 60;
      L.push({ f: mas1(f, k + 1), n: k + 1, s: S0, w: W0, luz: este ? [b, b + 180] : [b - 180, b], este, ll: 1 });
    }
    return { z, re, este, L, N };
  },
  /* solo sirve la parte de la ventana en que la persona está despierta */
  luz(x) {
    const w = x.w,
      s = x.s <= x.w ? x.s + 1440 : x.s;
    let [a, b] = x.luz;
    while (b <= w) {
      a += 1440;
      b += 1440;
    }
    while (a >= s) {
      a -= 1440;
      b -= 1440;
    }
    a = Math.max(a, w);
    b = Math.min(b, s);
    return b - a >= 30 ? [a, b] : null;
  },
  fr(a) {
    const l = JLG.luz(a);
    return l
      ? h('span', null, h('span', null, 'Busca luz de'), HER.nt('b', ' ' + MNO.hm(l[0]) + '–' + MNO.hm(l[1])))
      : h('span', null, 'Luz normal; duerme bien a oscuras.');
  },
  aviso(X) {
    const V = JLG.lee();
    if (!V.on || !V.c || !V.f || !MNO.J) return [];
    const x = JLG.plan(V.c, V.f, V.s, V.w).L.find((y) => y.f === FZ.hoy());
    return x
      ? [
          {
            k: 'jl',
            i: '🌙',
            n: [
              h('span', null, 'Contra el jet lag: acuéstate a las'),
              HER.nt('b', ' ' + MNO.hm(x.s) + '. '),
              JLG.fr(x),
            ],
            b: ['Ver plan', () => JLG.abre()],
            go: () => JLG.abre(),
          },
        ]
      : [];
  },
  async abre() {
    const V = JLG.lee(),
      c0 = (V.on && V.c) || ((await PSD.hoy().catch(() => ({}))) as any).c;
    const f = FZ.fecha((V.on && V.f) || (HER.esF(PLAN.ini) ? PLAN.ini : mas1(FZ.hoy(), 4))),
      s = FZ.hora(V.s),
      w = FZ.hora(V.w);
    return PSD.ficha(
      'Plan contra el jet lag',
      'A qué hora dormir y cuándo buscar luz, desde tres días antes hasta que te adaptas.',
      async (c, re) => {
        f.onchange = s.onchange = w.onchange = re;
        const F = h(
          'div',
          { class: 'form' },
          FZ.campo('Día del vuelo', f),
          FZ.campo('Te acuestas a las', s),
          FZ.campo('Te levantas a las', w),
        );
        if (!HER.esF(f.value) || !AGE.RE.test(s.value) || !AGE.RE.test(w.value)) return [F];
        const P = JLG.plan(c, f.value, s.value, w.value),
          g = () => ({ on: 1, c, f: f.value, s: s.value, w: w.value }),
          on = ((v) => v.on && v.c === c && v.f === f.value && v.s === s.value && v.w === w.value)(JLG.lee()),
          di = Math.round(Math.abs(P.re) * 10) / 10;
        if (!P.L.length)
          return [F, PSD.tarj('👍', 'Casi no lo vas a notar', 'La diferencia es de menos de 3 horas.', 'bien')];
        return [
          F,
          h('div', { class: 'dzr' }, DZ.fila('Diferencia de hora', (P.re > 0 ? '+' : '−') + FZ.n(di, 1) + ' h')),
          h(
            'p',
            { class: 'avi1' },
            P.este
              ? 'Te conviene adelantar el sueño y buscar luz temprano.'
              : 'Te conviene atrasar el sueño y buscar luz al final del día.',
          ),
          h(
            'ol',
            { class: 'jlp' },
            ...P.L.map((x, i) => [
              x.ll && (!i || !P.L[i - 1].ll)
                ? h(
                    'li',
                    { class: 'av' },
                    HER.nt('i', '✈️'),
                    h(
                      'div',
                      null,
                      h('b', null, 'El vuelo'),
                      h('small', null, 'Pon el reloj en la hora de destino, toma agua y evita el alcohol.'),
                    ),
                  )
                : null,
              h(
                'li',
                null,
                HER.nt('i', x.ll ? '🌞' : '🌙'),
                h(
                  'div',
                  null,
                  h(
                    'b',
                    null,
                    x.ll
                      ? h('span', null, h('span', null, 'Allá, día'), HER.nt('span', ' ' + x.n))
                      : HER.nt('span', FZ.corta(x.f)),
                  ),
                  h(
                    'small',
                    null,
                    h('span', null, 'Duerme de'),
                    HER.nt('b', ' ' + MNO.hm(x.s) + '–' + MNO.hm(x.w)),
                    HER.nt('span', ' · '),
                    JLG.fr(x),
                  ),
                ),
              ),
            ])
              .flat()
              .filter(Boolean),
          ),
          h(
            'ul',
            { class: 'psl' },
            h('li', null, HER.nt('i', '😴'), h('span', null, 'Siestas de 20 a 30 minutos como máximo.')),
            h('li', null, HER.nt('i', '☕'), h('span', null, 'Sin café en las horas antes de acostarte.')),
            h(
              'li',
              null,
              HER.nt('i', '🗓️'),
              h('span', null, 'Si vas por dos o tres días, puede convenirte seguir con la hora de tu casa.'),
            ),
          ),
          h(
            'div',
            { class: 'links' },
            on
              ? HER.btn(
                  'Dejar de avisarme',
                  () => {
                    FZ.gr('jetlag', { ...JLG.lee(), on: 0 });
                    re();
                  },
                  'ghost',
                )
              : HER.btn('Avisarme cada día', () => {
                  if (FZ.gr('jetlag', g())) {
                    toast('Te aviso cada día en Inicio');
                    re();
                  }
                }),
            HER.btn(
              'Agregar al calendario',
              () =>
                FZ.ics(
                  'atlas-jet-lag.ics',
                  P.L.filter((x) => !x.ll).map((x) => [
                    new Date(FZ.mom(x.f, '00:00') + x.s * 6e4),
                    '🌙',
                    IDM.t('Hora de acostarte'),
                  ]),
                  IDM.t('Plan contra el jet lag'),
                ),
              'ghost',
            ),
          ),
        ];
      },
      [
        FZ.nota(
          'Es una guía general con las horas que pones tú. Si tomas remedios o tienes problemas de sueño, pregunta a tu médico.',
        ),
        PSD.fuente('CDC Yellow Book 2026', 'https://www.cdc.gov/yellow-book/hcp/travel-air-sea/jet-lag-disorder.html'),
      ],
      c0,
    );
  },
};
