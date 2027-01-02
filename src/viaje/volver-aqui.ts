import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { kmd } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { CER } from './cerca';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { VJ } from './preparar';

/* --- volver aquí: puntos marcados con la ubicación del teléfono. Quedan solo en este equipo --- */
export const VOL = {
  K: [
    ['hotel', '🏨', 'Mi hotel'],
    ['auto', '🚗', 'El auto'],
    ['punto', '🤝', 'Punto de encuentro'],
    ['otro', '📍', 'Otro lugar'],
  ],
  yo: null,
  lee() {
    const v = store.get('volver', []),
      n = (x, m) => typeof x === 'number' && isFinite(x) && Math.abs(x) <= m;
    return (Array.isArray(v) ? v : [])
      .filter((x) => x && typeof x.id === 'string' && n(x.la, 90) && n(x.lo, 180) && VOL.K.some((k) => k[0] === x.k))
      .slice(0, 20)
      .map((x) => ({
        id: x.id,
        k: x.k,
        la: x.la,
        lo: x.lo,
        pr: n(x.pr, 1e6) ? x.pr : 0,
        no: typeof x.no === 'string' ? x.no.slice(0, 160) : '',
        d: n(x.d, 1e14) ? x.d : 0,
      }));
  },
  donde: () =>
    new Promise((si, no) => {
      if (!navigator.geolocation || VJ.claude) {
        no({ t: 'Aquí no se puede usar tu ubicación. Ábrelo en la dirección web del Atlas.' });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (g) => si(g.coords),
        (e) =>
          no({
            t:
              e.code === 1
                ? 'No diste permiso para usar tu ubicación. Actívalo en los ajustes de este sitio.'
                : 'No se pudo saber dónde estás. Inténtalo otra vez.',
          }),
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
      );
    }),
  km: (k) =>
    k < 1 ? Math.round((k * 1000) / 5) * 5 + ' m' : k.toLocaleString(IDM.loc, { maximumFractionDigits: 1 }) + ' km',
  marca(al) {
    let k = 'hotel',
      P = null;
    const e = h('p', { class: 'nota2', role: 'status' }, 'Buscando dónde estás…'),
      no = h('input', {
        type: 'text',
        maxlength: '160',
        autocomplete: 'off',
        placeholder: 'Ej.: nivel 3, fila B; puerta azul',
      }),
      ok = h('button', { class: 'btn', type: 'submit', disabled: '' }, 'Guardar este punto'),
      re = HER.btn('Buscar otra vez', () => va(), 'ghost'),
      ch = h(
        'div',
        { class: 'chips', role: 'group', 'aria-label': 'Qué es' },
        ...VOL.K.map(([v, i, t]) =>
          h(
            'button',
            {
              class: 'chip',
              type: 'button',
              'aria-pressed': v === k,
              on: {
                click: (b) => {
                  k = v;
                  [...ch.children].forEach((x) => x.setAttribute('aria-pressed', x === b.currentTarget));
                },
              },
            },
            h('span', { 'data-nt': true, 'aria-hidden': 'true' }, i + ' '),
            h('span', null, t),
          ),
        ),
      ),
      va = async () => {
        e.textContent = 'Buscando dónde estás…';
        ok.disabled = true;
        re.hidden = true;
        try {
          P = await VOL.donde();
          ok.disabled = false;
          const m = Math.round(P.accuracy || 0);
          e.replaceChildren(
            h(
              'span',
              null,
              m > 100
                ? 'La ubicación es poco precisa. Sal a un lugar abierto y busca otra vez.'
                : 'Ubicación encontrada.',
            ),
            HER.nt('span', ' ± ' + m.toLocaleString(IDM.loc) + ' m'),
          );
          re.hidden = m <= 30;
        } catch (x) {
          e.textContent = x.t || 'No se pudo saber dónde estás. Inténtalo otra vez.';
          re.hidden = false;
        }
      },
      d = HAL.dia(
        'Marcar dónde estoy',
        h(
          'form',
          {
            class: 'plf',
            on: {
              submit: (x) => {
                x.preventDefault();
                if (!P) return;
                const L = VOL.lee();
                L.unshift({
                  id: 'p' + HER.id(),
                  k,
                  la: +P.latitude.toFixed(6),
                  lo: +P.longitude.toFixed(6),
                  pr: Math.round(P.accuracy || 0),
                  no: no.value.trim(),
                  d: Date.now(),
                });
                if (HER.graba('volver', L.slice(0, 20))) {
                  VOL.yo = null;
                  d.close();
                  al();
                  toast('Punto guardado');
                }
              },
            },
          },
          e,
          ch,
          h('label', { class: 'field' }, 'Nota (opcional)', no),
          h('p', { class: 'nota2' }, 'El punto queda solo en este equipo.'),
          h('div', { class: 'links' }, ok, re),
        ),
      );
    va();
  },
  fila(x, al) {
    const [, i, t] = VOL.K.find((k) => k[0] === x.k),
      km = VOL.yo ? kmd(VOL.yo, [x.la, x.lo]) : null;
    return h(
      'li',
      null,
      h('i', { 'aria-hidden': 'true' }, i),
      h(
        'div',
        null,
        h('b', null, t),
        x.no ? HER.nt('p', x.no) : null,
        HER.nt(
          'small',
          new Date(x.d).toLocaleString(IDM.loc, {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
          }),
        ),
      ),
      km == null
        ? null
        : h(
            'span',
            { class: 'cek' },
            h(
              'i',
              { 'aria-hidden': 'true', style: 'rotate:' + Math.round(CER.rumbo(VOL.yo, [x.la, x.lo])) + 'deg' },
              '↑',
            ),
            HER.nt('b', VOL.km(km)),
          ),
      h(
        'a',
        {
          class: 'btn sm',
          href: 'https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=' + x.la + ',' + x.lo,
          target: '_blank',
          rel: 'noopener',
        },
        'Cómo volver',
      ),
      h(
        'button',
        {
          class: 'qx',
          type: 'button',
          'aria-label': 'Borrar',
          title: 'Borrar',
          on: {
            click: () => {
              const L = VOL.lee();
              HER.graba(
                'volver',
                L.filter((y) => y.id !== x.id),
              );
              al();
              HER.deshacer('Punto borrado', () => {
                HER.graba('volver', L);
                al();
              });
            },
          },
        },
        '✕',
      ),
    );
  },
  caja() {
    const c = h('div', { class: 'box vol' }),
      pin = () => {
        const L = VOL.lee(),
          m = h('p', { class: 'nota2', role: 'status' }),
          bt = L.length
            ? HER.btn(
                '¿A cuánto estoy?',
                async () => {
                  bt.disabled = true;
                  m.textContent = 'Buscando dónde estás…';
                  try {
                    const g: any = await VOL.donde();
                    VOL.yo = [g.latitude, g.longitude];
                    pin();
                  } catch (x) {
                    m.textContent = x.t || 'No se pudo saber dónde estás. Inténtalo otra vez.';
                    bt.disabled = false;
                  }
                },
                'ghost sm',
              )
            : null;
        c.replaceChildren(
          h('h3', null, 'Volver aquí'),
          h('p', { class: 'm' }, 'Marca tu hotel, el auto o un punto de encuentro, y después te guía de vuelta.'),
          L.length ? h('ul', { class: 'vol1' }, ...L.map((x) => VOL.fila(x, pin))) : '',
          VOL.yo && L.length
            ? h(
                'p',
                { class: 'nota2' },
                'Distancias en línea recta. La flecha apunta como en un mapa, con el norte arriba.',
              )
            : '',
          h(
            'div',
            { class: 'links' },
            HER.btn('Marcar dónde estoy', () => VOL.marca(pin), 'sm'),
            bt,
          ),
          m,
        );
      };
    pin();
    return c;
  },
  abre() {
    HAL.dia('Volver aquí', VOL.caja()).classList.add('vod');
  },
};
