import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { MVI } from '../animaciones/ventanas';
import { byCode } from '../datos/paises';
import { GLO } from '../mapas/globo';
import { toast } from '../nucleo/aviso';
import { getData, getG, kmd, openCountry } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MES } from '../nucleo/meses';
import { MON, SCL, clp } from '../nucleo/moneda';
import { mini } from '../nucleo/piezas';
import { PLAN, savePlan } from '../nucleo/plan';
import { renderMundo } from '../pantallas/mundo';
import { MNO } from './a-mano';
import { FRA } from './frases';
import { HER } from './herramientas';

/* ===== encuentra tu destino: por mes, tipo de lugar y gasto; con comparación y sorpresa ===== */
export const HAL: any = {
  T: [
    ['pl', 'Playa e islas'],
    ['mo', 'Montaña y aventura'],
    ['na', 'Naturaleza'],
    ['sa', 'Safari'],
    ['cu', 'Cultura'],
    ['ci', 'Ciudades'],
    ['te', 'Termas'],
  ],
  f: { m: new Date().getMonth(), t: null, u: 300, n: 8 },
  cmp: [],
  est(o, m) {
    return 'IIPPPVVVOOOI'[(m + (o.h ? 6 : 0)) % 12];
  },
  tot: (o) => Object.values(o.t).reduce((a, b) => (a as any) + (b as any), 0) || 1,
  busca() {
    const { m, t, u } = HAL.f;
    return Object.entries(MNO.J)
      .filter(([c, o]) => byCode[c] && (o as any).d[S.lv] <= u && (!t || ((o as any).t[t] || 0) >= 2))
      .map(([c, o]) => {
        const s = (o as any).s[HAL.est(o, m)];
        return {
          c,
          o,
          s,
          p:
            s * 2 +
            (t
              ? Math.min(1, (((o as any).t[t] || 0) / (HAL.tot(o) as any)) * 1.6) * 1.6 +
                Math.min(6, (o as any).t[t] || 0) * 0.08
              : 0) -
            ((o as any).d[S.lv] / u) * 0.35,
        };
      })
      .sort((a, b) => b.p - a.p);
  },
  epo: (s) => (s >= 2.6 ? 'Época ideal' : s >= 2.1 ? 'Buena época' : 'No es su mejor época'),
  fichas(L) {
    const g = $('hal2');
    if (!g) return;
    const n = HAL.f.n;
    g.replaceChildren(
      ...L.slice(0, n).map((x, i) =>
        h(
          'article',
          { class: 'hac', style: '--i:' + (i % 8) },
          h(
            'button',
            { type: 'button', class: 'haf', on: { click: () => openCountry(x.c, 'explorar') } },
            mini(x.c, h('div', { class: 'mfo' })),
            h('b', null, byCode[x.c].name),
            h('small', null, clp(MON.mil(x.o.d[S.lv])) + ' al día'),
            h('span', { class: 'epo1' + (x.s >= 2.6 ? ' si' : x.s >= 2.1 ? '' : ' no') }, HAL.epo(x.s)),
          ),
          h(
            'button',
            {
              class: 'cmpb',
              type: 'button',
              'aria-pressed': HAL.cmp.includes(x.c),
              on: {
                click: (e) => {
                  const y = HAL.cmp.includes(x.c);
                  if (!y && HAL.cmp.length === 3) {
                    toast('Puedes comparar hasta tres destinos');
                    return;
                  }
                  HAL.cmp = y ? HAL.cmp.filter((c) => c !== x.c) : HAL.cmp.concat(x.c);
                  e.currentTarget.setAttribute('aria-pressed', !y);
                  HAL.barra();
                },
              },
            },
            'Comparar',
          ),
        ),
      ),
    );
    if (!L.length)
      g.append(h('p', { class: 'nota2' }, 'Ningún destino cumple todo eso. Sube el gasto o cambia el tipo de lugar.'));
    if (!MOV.quieto())
      [...g.children].slice(HAL.vis || 0).forEach((e, i) =>
        e.animate(
          [
            { opacity: 0, transform: 'translateY(18px) scale(.97)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 420, delay: Math.min(i, 8) * 45, easing: MOV.curva, fill: 'backwards' },
        ),
      );
    HAL.vis = 0;
    $('halN').textContent = L.length === 1 ? '1 destino' : L.length + ' destinos';
    $('halM').hidden = L.length <= n;
  },
  barra() {
    const b = $('halC');
    if (b) {
      b.disabled = HAL.cmp.length < 2;
      b.textContent = HAL.cmp.length < 2 ? 'Comparar: elige dos o tres' : 'Comparar ' + HAL.cmp.length + ' destinos';
    }
  },
  re() {
    HAL.f.n = 8;
    HAL.vis = 0;
    HAL.fichas(HAL.busca());
  },
  async arma() {
    if ($('hal')) return HAL.J1 && HAL.fichas(HAL.busca());
    const s = h('section', { class: 'hal', id: 'hal' });
    document.querySelector('.wmw').after(s);
    try {
      await MNO.lee();
    } catch (e) {
      s.remove();
      return;
    }
    HAL.J1 = 1;
    const me = h(
      'select',
      {
        on: {
          change: (e) => {
            HAL.f.m = +e.target.value;
            HAL.re();
          },
        },
      },
      ...MES.map((m, i) => h('option', { value: i }, m[0].toUpperCase() + m.slice(1))),
    );
    me.value = HAL.f.m;
    const ou = h('b'),
      pon = () => (ou.textContent = HAL.f.u >= 300 ? 'Sin límite' : clp(MON.mil(HAL.f.u))),
      ra = h('input', {
        type: 'range',
        min: '30',
        max: '300',
        step: '10',
        value: '300',
        'aria-label': 'Gasto máximo por día',
        on: {
          input: (e) => {
            HAL.f.u = +e.target.value;
            if (HAL.f.u >= 300) HAL.f.u = 1e4;
            pon();
            e.target.style.setProperty('--v', (e.target.value - 30) / 270);
            clearTimeout(HAL.tm);
            HAL.tm = setTimeout(HAL.re, 140);
          },
        },
      });
    HAL.f.u = 1e4;
    pon();
    ra.style.setProperty('--v', 1);
    const ch = h(
      'div',
      { class: 'chips', role: 'group', 'aria-label': 'Tipo de lugar' },
      ...[[null, 'De todo'], ...HAL.T].map(([k, t]) =>
        h(
          'button',
          {
            class: 'chip',
            type: 'button',
            'aria-pressed': k === HAL.f.t,
            on: {
              click: (e) => {
                HAL.f.t = k;
                [...ch.children].forEach((x) => x.setAttribute('aria-pressed', x === e.currentTarget));
                HAL.re();
              },
            },
          },
          t,
        ),
      ),
    );
    s.append(
      h(
        'div',
        { class: 'mh' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Encuentra tu destino'),
          h(
            'p',
            { class: 'm' },
            'Elige cuándo viajas, qué te gusta y cuánto quieres gastar por día, sin contar vuelos.',
          ),
        ),
        h('button', { class: 'btn', type: 'button', on: { click: () => HAL.azar() } }, '🎲 Sorpréndeme'),
      ),
      h(
        'div',
        { class: 'box hal1' },
        h('label', { class: 'field' }, 'Mes del viaje', me),
        h('label', { class: 'field' }, h('span', null, h('span', null, 'Gasto máximo por día'), ' ', ou), ra),
        ch,
      ),
      h(
        'div',
        { class: 'halb' },
        h('span', { class: 'm', id: 'halN', role: 'status' }),
        h('button', { class: 'btn ghost sm', type: 'button', id: 'halC', on: { click: () => HAL.compara() } }),
      ),
      h('div', { class: 'hag', id: 'hal2' }),
      h(
        'div',
        { class: 'links', style: 'justify-content:center' },
        h(
          'button',
          {
            class: 'btn ghost',
            type: 'button',
            id: 'halM',
            on: {
              click: () => {
                HAL.vis = HAL.f.n;
                HAL.f.n += 12;
                HAL.fichas(HAL.busca());
              },
            },
          },
          'Ver más destinos',
        ),
      ),
    );
    HAL.barra();
    HAL.fichas(HAL.busca());
  },
  dia(t, ...x) {
    const d = h(
      'dialog',
      { class: 'dlg', 'aria-label': t },
      h(
        'div',
        { class: 'dlh' },
        h('h3', null, t),
        h('button', { class: 'qx', type: 'button', 'aria-label': 'Cerrar', on: { click: () => d.close() } }, '✕'),
      ),
      ...x,
    );
    d.addEventListener('close', () => MVI.sale(d));
    d.addEventListener('click', (e) => e.target === d && d.close());
    document.body.append(d);
    d.showModal();
    MVI.entra(d);
    return d;
  },
  /* ruleta de fotos: pasa rápido, frena y se queda con uno de los que cumplen */
  async azar() {
    const L = HAL.busca().slice(0, 36);
    if (!L.length) {
      toast('Ningún destino cumple todo eso');
      return;
    }
    const R = Array.from({ length: L.length > 4 ? 22 : 14 }, (_, i) => L[Math.floor(Math.random() * L.length)]);
    for (let i = 1; i < R.length; i++) if (R[i].c === R[i - 1].c) R[i] = L[(L.indexOf(R[i]) + 1) % L.length];
    const g = R[R.length - 3],
      tr = h(
        'div',
        { class: 'rut' },
        ...R.map((x) =>
          h('div', { 'data-c': x.c }, mini(x.c, h('div', { class: 'mfo' })), h('b', null, byCode[x.c].name)),
        ),
      ),
      pie = h('div', { class: 'rup' });
    const d = HAL.dia('Sorpréndeme', h('div', { class: 'ruv' }, tr), pie),
      W = tr.firstChild.offsetWidth + 12,
      X = -(R.length - 3) * W + (tr.parentNode.clientWidth - W + 12) / 2,
      fin = () => {
        tr.style.transform = `translateX(${X}px)`;
        tr.children[R.length - 3].classList.add('gana');
        pie.replaceChildren(
          h('h3', null, byCode[g.c].name),
          h('p', { class: 'm' }, HAL.epo(g.s) + ' · ' + clp(MON.mil((g.o as any).d[S.lv])) + ' al día'),
          h(
            'div',
            { class: 'links' },
            HER.btn('Abrir ' + byCode[g.c].name, () => {
              d.close();
              if (GLO.G && !$('glo').hidden) {
                HER.borde($('glo'));
                GLO.elige(g.c);
              } else openCountry(g.c, 'explorar');
            }),
            HER.btn(
              'Agregar a Mi viaje',
              () => {
                if (!PLAN.order.includes(g.c)) {
                  PLAN.order.push(g.c);
                  savePlan();
                  renderMundo();
                }
                toast('Agregado a Mi viaje');
              },
              'ghost',
            ),
            HER.btn(
              'Otra vez',
              () => {
                d.close();
                HAL.azar();
              },
              'ghost',
            ),
          ),
        );
        if (!MOV.quieto()) {
          pie.animate(
            [
              { opacity: 0, transform: 'translateY(12px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 380, easing: MOV.curva },
          );
          ANI.fiesta(tr.children[R.length - 3], 22);
        }
      };
    if (MOV.quieto()) {
      fin();
      return;
    }
    const a = tr.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${X}px)` }], {
      duration: 3300,
      easing: 'cubic-bezier(.12,.72,.08,1)',
      fill: 'forwards',
    });
    a.onfinish = () => {
      if (!d.isConnected) return;
      fin();
      a.cancel();
    };
  },
  async compara() {
    const C = [...HAL.cmp];
    let D_, J, G;
    try {
      [D_, J, G] = [await Promise.all(C.map(getData)), await FRA.lee(), await getG()];
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const t = new Date(),
      o = C.map((c) => MNO.J[c]),
      f = (n, g, mx?) => {
        const v = o.map((_, i) => g(i));
        let k = -1;
        if (mx) {
          const w = v.map((x) => x[1]),
            b = Math[mx](...w);
          if (w.filter((x) => x === b).length === 1) k = w.indexOf(b);
        }
        return h(
          'tr',
          null,
          h('th', { scope: 'row' }, n),
          ...v.map((x, i) => h('td', { class: i === k ? 'mej' : null }, Array.isArray(x) ? x[0] : x)),
        );
      },
      ti = (x) =>
        Object.entries(x.t)
          .sort((a, b) => (b[1] as any) - (a[1] as any))
          .slice(0, 2)
          .map(([k]) => (HAL.T.find((y) => y[0] === k) || [])[1])
          .filter(Boolean),
      li = (L) => h('span', null, ...L.flatMap((x, i) => [i ? ', ' : '', h('span', null, x)])),
      km = (c) => Math.round(kmd(SCL, [o[C.indexOf(c)].la, o[C.indexOf(c)].lo]) / 100) * 100;
    HAL.dia(
      'Comparar destinos',
      h(
        'div',
        { class: 'cmw', tabindex: '0' },
        h(
          'table',
          { class: 'cmt' },
          h(
            'thead',
            null,
            h(
              'tr',
              null,
              h('td'),
              ...C.map((c) =>
                h('th', { scope: 'col' }, mini(c, h('div', { class: 'mfo' })), h('span', null, byCode[c].name)),
              ),
            ),
          ),
          h(
            'tbody',
            null,
            f('Gasto por día', (i) => [clp(MON.mil(D_[i].dia[S.lv])), D_[i].dia[S.lv]], 'min'),
            f(
              'Época del año',
              (i) => {
                const s = o[i].s[HAL.est(o[i], HAL.f.m)];
                return [HAL.epo(s), s >= 2.6 ? 3 : s >= 2.1 ? 2 : 1];
              },
              'max',
            ),
            f('Días sugeridos', (i) => D_[i].itin.length + (D_[i].itin.length === 1 ? ' día' : ' días')),
            f('Lugares en el Atlas', (i) => [HER.nt('span', String(byCode[C[i]].n)), byCode[C[i]].n], 'max'),
            f('Lo suyo', (i) => li(ti(o[i]))),
            f(
              'Distancia desde tu ciudad',
              (i) => [HER.nt('span', km(C[i]).toLocaleString(IDM.loc) + ' km'), km(C[i])],
              'min',
            ),
            f('Hora', (i) => MNO.dif(o[i].z, t)),
            f('Idiomas', (i) => li(J.P[C[i]].slice(0, 3).map(FRA.nom))),
            f('Enchufe', (i) => {
              const e = ((G[C[i]] || {}).enchufe || {}).t || '',
                m = /[Tt]ipo ([A-Z](?:\/[A-Z])*)/.exec(e);
              return HER.nt('span', m ? m[1] : '—');
            }),
          ),
        ),
      ),
      h(
        'div',
        { class: 'links' },
        ...C.map((c) =>
          HER.btn(
            'Abrir ' + byCode[c].name,
            () => {
              (document.querySelector('.dlg[open]') as any).close();
              openCountry(c, 'explorar');
            },
            'ghost sm',
          ),
        ),
      ),
    );
  },
};
