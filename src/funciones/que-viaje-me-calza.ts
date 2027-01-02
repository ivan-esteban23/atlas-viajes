import { ACM9 } from '../animaciones/copiloto-10';
import { byCode } from '../datos/paises';
import { openCountry } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MES } from '../nucleo/meses';
import { MON, clp } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { MNO } from '../viaje/a-mano';
import { R10 } from '../viaje/ayudas-ronda-10';
import { HAL } from '../viaje/encontrar-destino';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 1. ¿Qué viaje me calza? Preguntas cortas y tres destinos con el motivo */
export const QVC = {
  k: 'r10-calza',
  /* no se proponen: aviso oficial de no viajar o de evitar los viajes (30-12-2026, el mismo que muestra cada ficha) */
  NO: ['CU', 'RU', 'UG', 'AE', 'EG', 'JO', 'OM', 'TR'],
  dia: (o) => o.d[S.lv] + (PLAN.pers === 1 && o.u ? o.u[S.lv] || 0 : 0),
  puntua(V) {
    const J = MNO.J || {},
      dias = V.d || 7,
      usd = V.p ? V.p / MON.f : null,
      ca = DZ.casa(),
      L = [];
    Object.keys(J).forEach((c) => {
      if (!byCode[c] || c === ca || QVC.NO.includes(c) || !J[c] || !J[c].d) return;
      const o = J[c],
        m = V.m == null ? new Date().getMonth() : V.m,
        s = o.s[HAL.est(o, m)] || 0,
        mot = [];
      let p = s * 3 - Math.min(600, QVC.dia(o)) / 400;
      mot.push(s >= 2.6 ? 'Época ideal' : s >= 2.1 ? 'Buena época' : 'No es su mejor época');
      if (usd) {
        const tot = QVC.dia(o) * dias;
        if (tot <= usd) {
          p += 2;
          mot.push('Cabe en tu presupuesto');
        } else if (tot <= usd * 1.25) {
          p += 0.6;
          mot.push('Queda un poco sobre tu presupuesto');
        } else {
          p -= 2;
          mot.push('Pasa tu presupuesto');
        }
      }
      if (V.t === 'ci') {
        const n = o.t.ci || 0;
        p += n ? 1.4 + Math.min(n, 4) * 0.15 : -1.2;
        mot.push(n ? 'Tiene ciudades en el Atlas' : 'Pocos lugares de ciudad');
      }
      if (V.t === 'na') {
        const n = (o.t.na || 0) + (o.t.mo || 0) + (o.t.pl || 0);
        p += n >= 2 ? 1.5 : -1;
        mot.push(n >= 2 ? 'Tiene naturaleza, montaña o playa' : 'Poca naturaleza en sus fichas');
      }
      if (V.c === 'calor') {
        const la = Math.abs(o.la),
          e = HAL.est(o, m),
          cal = la < 15 || (la < 28 && e !== 'I') || (la < 48 && e === 'V');
        p += cal ? 1.2 : -1.4;
        mot.push(cal ? 'Mes de calor o zona cálida' : 'Mes más fresco');
      }
      if (V.c === 'frio') {
        const la = Math.abs(o.la),
          e = HAL.est(o, m),
          fri = (la > 28 && e === 'I') || (la > 45 && e !== 'V') || la > 60;
        p += fri ? 1.1 : -1.2;
        mot.push(fri ? 'Mes o latitud más fría' : 'No es un destino frío');
      }
      L.push({ c, o, p, mot, s });
    });
    return L.sort((a, b) => b.p - a.p);
  },
  async abre() {
    if (!(await DZ.mapa())) return;
    const V = R10.lee(QVC.k);
    if (V.mo !== MON.c) V.p = null;
    let tk = 0;
    const out = h('div', { class: 'r5l' }),
      mes = h(
        'select',
        { 'aria-label': 'Mes del viaje' },
        ...MES.map((m, i) => h('option', { value: i }, m[0].toUpperCase() + m.slice(1))),
      ),
      dias = h('input', { type: 'number', min: '1', max: '60', value: V.d || 7, 'aria-label': 'Días' }),
      pla = h('input', {
        type: 'number',
        min: '0',
        max: '999999999',
        step: 'any',
        inputmode: 'numeric',
        value: V.p || '',
      }),
      pin = () => {
        const y = ++tk,
          W = {
            mo: MON.c,
            m: +mes.value,
            d: Math.max(1, Math.min(60, +dias.value || 7)),
            p: Math.max(0, Math.min(1e9, +pla.value || 0)),
            t: V.t,
            c: V.c,
          };
        Object.assign(V, W);
        R10.gr(QVC.k, V);
        const L = QVC.puntua(V),
          top = L.slice(0, 3),
          resto = L.slice(3, 8),
          tar = (x) =>
            h(
              'article',
              { class: 'r5e', 'data-c': x.c },
              h('b', null, IDM.nom(x.c)),
              h('small', null, ...x.mot.flatMap((t, i) => [i ? HER.nt('span', ' · ') : null, h('span', null, t)])),
              h(
                'span',
                { class: 'r5plata' },
                HER.nt('span', clp(MON.mil(QVC.dia(x.o)))),
                HER.nt('span', ' '),
                h('span', null, 'al día'),
              ),
              h(
                'div',
                { class: 'links' },
                HER.btn('Abrir', () => openCountry(x.c, 'explorar'), 'ghost sm'),
              ),
            );
        const cards = [...top, ...resto].map(tar);
        out.replaceChildren(...cards);
        /* si la ficha trae un aviso de seguridad, se muestra */
        top.forEach((x, i) =>
          R10.pais(x.c, 1).then((d) => {
            const a = d && d.meta && d.meta.alert;
            if (a && y === tk)
              cards[i].insertBefore(
                h('small', { class: 'r5no' }, HER.nt('span', '⚠ '), h('span', null, a.t)),
                cards[i].querySelector('.r5plata'),
              );
          }),
        );
        ACM9.m.delete('calza' + cards.length);
        ACM9.calza(cards, top.length);
      };
    mes.value = V.m == null ? new Date().getMonth() : V.m;
    const tipo = R10.chips(
        'Ciudad o naturaleza',
        [
          ['', 'Da igual'],
          ['ci', 'Ciudad'],
          ['na', 'Naturaleza'],
        ],
        V.t,
        (k) => {
          V.t = k;
          pin();
        },
      ),
      clim = R10.chips(
        'Frío o calor',
        [
          ['', 'Da igual'],
          ['frio', 'Frío'],
          ['calor', 'Calor'],
        ],
        V.c,
        (k) => {
          V.c = k;
          pin();
        },
      );
    [mes, dias, pla].forEach((e) => e.addEventListener('change', pin));
    DZ.dia(
      '¿Qué viaje me calza?',
      R10.caja(
        h(
          'p',
          { class: 'm' },
          'Responde y te dejo tres destinos del Atlas, con el motivo. No es un sorteo: usa la época, el gasto y lo que pediste.',
        ),
        h(
          'div',
          { class: 'form' },
          h('label', { class: 'field' }, 'Mes', mes),
          h('label', { class: 'field' }, 'Días', dias),
          h(
            'label',
            { class: 'field' },
            h('span', null, h('span', null, 'Presupuesto por persona, sin vuelos'), HER.nt('span', ' (' + MON.c + ')')),
            pla,
          ),
        ),
        h('p', { class: 'm' }, 'Ciudad o naturaleza'),
        tipo,
        h('p', { class: 'm' }, 'Frío o calor'),
        clim,
        out,
        h(
          'p',
          { class: 'nota2' },
          'El gasto diario sale de las fichas del Atlas, en el nivel que tengas elegido. No se proponen Cuba, Rusia, Uganda, Egipto, Jordania, Omán, Emiratos Árabes ni Turquía, por los avisos oficiales de no viajar o de evitar los viajes.',
        ),
      ),
    ).classList.add('r5f5');
    pin();
  },
};
