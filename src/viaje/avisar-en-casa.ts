import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from './a-mano';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { HOY } from './hoy';
import { VJ } from './preparar';
import { REV } from './revision';
import { mas1 } from './utiles';

/* --- avisar en casa: un mensaje con lo del día; nada sale de la página hasta que la persona lo envía --- */
export const AVC = {
  o: { lu: 1, al: 0, ho: 1 },
  k: null,
  R: [
    'Llegué bien. Después les cuento.',
    'Ya aterricé.',
    'Buenas noches, todo bien por acá.',
    'Voy en camino, sin señal por un rato.',
  ],
  texto(q, x, J) {
    const d = q.D[x.c],
      t = IDM.t,
      L = HOY.lista(x, q),
      o = J && J[x.c],
      P = IT.dias(x.c, d)
        [x.j].map((id) => d.places.find((p) => p.id === id))
        .filter(Boolean),
      ci = P[0] ? P[0].city : (d.itin[x.j] || {}).c || '',
      R = [],
      hoy = x.f === HER.iso(new Date());
    R.push(
      (hoy
        ? t('Hoy')
        : x.f
          ? HER.largo(x.f, { weekday: 'long', day: 'numeric', month: 'long' })
          : t('Día ' + (x.j + 1))) +
        ': ' +
        (ci ? t(ci) + ', ' : '') +
        IDM.nom(x.c),
    );
    if (AVC.o.lu)
      L.slice(0, 8).forEach((y) => {
        if (y.r && y.r.k === 'hotel') return;
        R.push('• ' + (y.h ? y.h + ' ' : '') + (y.r ? y.r.t : y.p ? t(y.p.n) : y.a.t));
      });
    if (AVC.o.al) {
      const n = HER.lee('reservas').L.find((r) => r.k === 'hotel' && x.f && r.f <= x.f && x.f < (r.f2 || mas1(r.f, 1)));
      if (n) R.push('🛏 ' + t('Duermo en') + ' ' + n.t);
    }
    if (AVC.o.ho && o)
      R.push(
        '🕐 ' +
          t('Hora de allá') +
          ': ' +
          MNO.hora(o.z, new Date()) +
          ' (' +
          t(MNO.dif(o.z, new Date())).replace(/\s+/g, ' ') +
          ')',
      );
    return R.join('\n');
  },
  async abre(k?) {
    let q,
      J = null;
    try {
      q = await HER.datos();
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const Q = HER.dias(q);
    if (!Q.length) {
      toast('Primero agrega un país a tu plan');
      return;
    }
    try {
      J = await MNO.lee();
    } catch (e) {}
    const hoy = HER.iso(new Date()),
      ya = Q.findIndex((x) => x.f === hoy);
    let i = k != null ? k : ya >= 0 ? ya : 0;
    const a = h('textarea', { rows: '8', maxlength: '1500', 'data-nt': true, 'aria-label': IDM.t('Mensaje') }),
      wa = h('a', { class: 'btn', target: '_blank', rel: 'noopener' }, 'WhatsApp'),
      ma = h('a', { class: 'btn ghost' }, 'Correo'),
      en = () => {
        const t = encodeURIComponent(a.value);
        wa.href = 'https://wa.me/?text=' + t;
        ma.href = 'mailto:?subject=' + encodeURIComponent(IDM.t('Mi viaje')) + '&body=' + t;
      },
      pin = () => {
        a.value = AVC.texto(q, Q[i], J);
        en();
      },
      s = h(
        'select',
        {
          'aria-label': 'Día',
          on: {
            change: (e) => {
              i = +e.target.value;
              pin();
            },
          },
        },
        ...Q.map((x, j) =>
          h(
            'option',
            { value: j, 'data-nt': true },
            (x.f ? REV.fecha(x.f) + ' · ' : '') + IDM.nom(x.c) + ' · ' + IDM.t('Día ' + (x.j + 1)),
          ),
        ),
      ),
      tog = (k, t) =>
        h(
          'label',
          { class: 'trc' },
          h('input', {
            type: 'checkbox',
            checked: AVC.o[k] ? '' : null,
            on: {
              change: (e) => {
                AVC.o[k] = e.target.checked ? 1 : 0;
                pin();
              },
            },
          }),
          h('span', null, t),
        );
    s.value = i;
    a.addEventListener('input', en);
    HAL.dia(
      'Avisar en casa',
      h('p', { class: 'm' }, 'Un mensaje listo para tu familia. Puedes cambiarlo antes de enviarlo.'),
      h('label', { class: 'field' }, 'Día', s),
      h('div', { class: 'ret' }, tog('lu', 'Planes del día'), tog('al', 'Dónde duermo'), tog('ho', 'Hora de allá')),
      a,
      h(
        'div',
        { class: 'chips avr' },
        ...AVC.R.map((t) =>
          h(
            'button',
            {
              class: 'chip',
              type: 'button',
              on: {
                click: () => {
                  a.value = IDM.t(t);
                  en();
                },
              },
            },
            t,
          ),
        ),
      ),
      h(
        'div',
        { class: 'links' },
        wa,
        navigator.share && !VJ.claude
          ? HER.btn('Compartir', () => navigator.share({ text: a.value }).catch(() => {}), 'ghost')
          : null,
        ma,
        HER.btn(
          'Copiar',
          () =>
            navigator.clipboard
              ? navigator.clipboard.writeText(a.value).then(
                  () => toast('Copiado'),
                  () => {
                    a.select();
                    toast('No se pudo copiar');
                  },
                )
              : a.select(),
          'ghost',
        ),
      ),
      h('p', { class: 'nota2' }, 'Tú eliges a quién se lo mandas. Dónde duermes solo aparece si lo marcas.'),
    );
    pin();
  },
  caja: (x, q) =>
    h(
      'div',
      { class: 'box avc' },
      h('h3', null, 'Avisar en casa'),
      h('p', { class: 'm' }, 'Un mensaje con lo de este día, listo para WhatsApp.'),
      h(
        'div',
        { class: 'links' },
        HER.btn('Preparar mensaje', () => AVC.abre(HOY.k), 'ghost sm'),
      ),
    ),
};
