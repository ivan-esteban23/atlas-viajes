import { ACM9 } from '../animaciones/copiloto-10';
import { h, sv } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { MNO } from '../viaje/a-mano';
import { R10 } from '../viaje/ayudas-ronda-10';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 7. Preparar la caminata */
export const PCM = {
  k: 'r10-caminata',
  P: [
    ['km', 'Distancia'],
    ['de', 'Desnivel'],
    ['vu', 'Hora para dar la vuelta'],
    ['luz', 'Última luz'],
    ['pe', 'Permiso'],
    ['av', 'A quién avisaste'],
  ],
  async abre() {
    if (!(await DZ.mapa())) return;
    const V = R10.lee(PCM.k),
      hoy = FZ.hoy();
    if (!V.f) V.f = HER.esF(PLAN.ini) && PLAN.ini >= hoy ? PLAN.ini : hoy;
    if (!V.c) V.c = PLAN.order.find((x) => MNO.J[x]) || DZ.casa();
    const svg = h('div'),
      est = h('p', { class: 'm', role: 'status' }),
      km = h('input', {
        type: 'number',
        min: '0',
        max: '200',
        step: '0.1',
        value: V.km == null ? '' : V.km,
        'aria-label': 'Distancia en kilómetros',
      }),
      de = h('input', {
        type: 'number',
        min: '0',
        max: '8000',
        step: 'any',
        value: V.de == null ? '' : V.de,
        'aria-label': 'Desnivel en metros',
      }),
      vu = h('input', { type: 'time', value: V.vu || '', 'aria-label': 'Hora límite para dar la vuelta' }),
      luz = h('input', { type: 'time', value: V.luz || '', 'aria-label': 'Última luz' }),
      pe = h('input', { type: 'checkbox', checked: V.pe ? '' : null }),
      av = h('input', {
        type: 'text',
        maxlength: '60',
        value: V.av || '',
        'aria-label': 'A quién avisaste',
        placeholder: 'Ej.: recepción del hotel',
      }),
      /* la última luz se calcula sola, salvo que la persona la haya escrito */
      calc = () => {
        if (V.lm) return;
        const L = R10.luz(V.c, V.f);
        luz.value = V.luz = L || '';
      },
      fec = h('input', {
        type: 'date',
        value: V.f,
        on: {
          change: (e) => {
            if (HER.esF(e.target.value)) {
              V.f = e.target.value;
              calc();
              pin();
            }
          },
        },
      }),
      pais = DZ.paises(V.c, (v) => {
        V.c = v;
        calc();
        pin();
      }),
      listo = () => ({ km: V.km != null, de: V.de != null, vu: !!V.vu, luz: !!V.luz, pe: !!V.pe, av: !!V.av }),
      pin = () => {
        V.km = km.value === '' ? null : R10.nu(+km.value, 0, 200);
        V.de = de.value === '' ? null : R10.nu(+de.value, 0, 8000);
        V.vu = vu.value;
        V.luz = luz.value;
        V.pe = pe.checked ? 1 : 0;
        V.av = av.value.trim();
        R10.gr(PCM.k, V);
        const L = listo(),
          n = Object.values(L).filter(Boolean).length,
          W = 280,
          H = 70,
          d = 'M12 50 C 60 10, 110 60, 160 28 S 240 50, 268 22',
          path = sv('path', { d, pathLength: 1 });
        path.style.strokeDasharray = '1';
        path.style.strokeDashoffset = String(1 - n / 6);
        svg.replaceChildren(sv('svg', { class: 'r5svg', viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' }, path));
        ACM9.sendero(path, n / 6);
        est.replaceChildren(
          ...(n === 6
            ? [h('span', null, 'La caminata quedó anotada.')]
            : [HER.nt('span', String(n)), HER.nt('span', ' '), h('span', null, 'de 6 datos listos.')]),
        );
        if (V.vu && V.luz && V.vu > V.luz)
          est.replaceChildren(
            h('span', null, 'La hora de vuelta queda después de la última luz. Conviene adelantarla.'),
          );
      };
    luz.addEventListener('change', () => {
      V.lm = luz.value ? 1 : 0;
      if (!V.lm) calc();
    });
    [km, de, vu, luz, av].forEach((e) => e.addEventListener('change', pin));
    pe.addEventListener('change', pin);
    DZ.dia(
      'Preparar la caminata',
      R10.caja(
        h(
          'p',
          { class: 'm' },
          'Antes de salir: distancia, desnivel, hora para dar la vuelta, última luz, permiso y a quién avisaste.',
        ),
        h(
          'div',
          { class: 'form' },
          h('label', { class: 'field' }, 'País, para calcular la última luz', pais),
          h('label', { class: 'field' }, 'Fecha', fec),
          h('label', { class: 'field' }, 'Distancia, km', km),
          h('label', { class: 'field' }, 'Desnivel, metros', de),
          h('label', { class: 'field' }, 'Hora para dar la vuelta', vu),
          h('label', { class: 'field' }, 'Última luz', luz),
          h('label', { class: 'field' }, 'A quién avisaste', av),
          h('label', { class: 'trc' }, pe, h('span', null, 'Tengo el permiso, si hace falta')),
        ),
        svg,
        est,
        h(
          'p',
          { class: 'nota2' },
          'La última luz es la puesta de sol en la capital del país ese día, con horizonte plano; en un valle oscurece antes. Si escribes otra hora, se respeta. Suma el tiempo del regreso al elegir la hora para dar la vuelta.',
        ),
        R10.fuente('National Park Service, seguridad al caminar', 'https://www.nps.gov/articles/hiking-safety.htm'),
      ),
    ).classList.add('r5f5');
    calc();
    pin();
  },
};
