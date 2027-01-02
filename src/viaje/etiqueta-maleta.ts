import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { NS, h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { QRU } from './codigos-qr';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { QR } from './qr';
import { DZ } from './ventana';

/* --- etiqueta para la maleta: imagen para imprimir, con código QR de contacto --- */
export const ETQ = {
  C: ['#c62f45', '#1f5fa8', '#2f7d4f', '#d98a1b', '#5b3f8f'],
  lee() {
    const v = store.get('etiqueta', null) || {},
      t = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
    return { n: t(v.n, 40), t: t(v.t, 30), e: t(v.e, 60), c: ETQ.C.includes(v.c) ? v.c : ETQ.C[0] };
  },
  async img(o) {
    const W = 1400,
      H = 700,
      a = h('canvas');
    a.width = W;
    a.height = H;
    const x = a.getContext('2d'),
      ff = getComputedStyle(document.body).fontFamily,
      esc = (t, X, Y, z, w, an, co) => {
        do {
          x.font = `${w} ${z}px ${ff}`;
          z -= 3;
        } while (x.measureText(t).width > an && z > 20);
        x.fillStyle = co;
        x.fillText(t, X, Y);
      };
    x.fillStyle = '#fff';
    x.fillRect(0, 0, W, H);
    x.fillStyle = o.c;
    x.beginPath();
    x.roundRect(10, 10, W - 20, H - 20, 70);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.roundRect(210, 50, W - 260, H - 100, 44);
    x.fill();
    x.beginPath();
    x.arc(110, H / 2, 42, 0, 7);
    x.fill();
    x.strokeStyle = '#0003';
    x.lineWidth = 3;
    x.stroke();
    const an = o.t || o.e ? 640 : 1040;
    esc(IDM.t('Si me encuentras, avisa a mi dueño'), 270, 150, 38, 500, an, '#555');
    esc(o.n, 270, 275, 96, 700, an, '#111');
    if (o.t) esc(o.t, 270, 400, 62, 600, an, '#111');
    if (o.e) esc(o.e, 270, o.t ? 495 : 400, 46, 500, an, '#111');
    esc('Please contact me · 请联系我 · اتصل بي', 270, 600, 32, 500, an, '#555');
    if (o.t || o.e) {
      const s = QR.svg(QRU.con({ n: o.n, t: o.t, e: o.e }));
      if (s) {
        s.setAttribute('xmlns', NS);
        s.setAttribute('width', '380');
        s.setAttribute('height', '380');
        const i = new Image();
        i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
        try {
          await i.decode();
          x.drawImage(i, 930, 160, 380, 380);
        } catch (e) {}
      }
    }
    return new Promise((k) => a.toBlob(k, 'image/png'));
  },
  abre() {
    const o = ETQ.lee();
    let B = null,
      u = '',
      tk = 0,
      tm = 0;
    const im = h('img', { alt: IDM.t('Etiqueta para la maleta') }),
      ma = h('div', { class: 'dze' }, im),
      I = (k, ty, m, p) =>
        h('input', {
          type: ty,
          maxlength: String(m),
          autocomplete: 'off',
          placeholder: p,
          value: o[k] || null,
          on: {
            input: (e) => {
              o[k] = e.target.value.trim();
              clearTimeout(tm);
              tm = setTimeout(pin, 250);
            },
          },
        }),
      pin = async () => {
        const t = ++tk,
          b = await ETQ.img({ ...o, n: o.n || IDM.t('Tu nombre') });
        if (t !== tk || !b) return;
        B = b;
        if (u) URL.revokeObjectURL(u);
        im.src = u = URL.createObjectURL(b as any);
        HER.graba('etiqueta', o);
      },
      me = () => {
        if (!MOV.quieto())
          ma.animate(
            [{ rotate: '0deg' }, { rotate: '7deg' }, { rotate: '-5deg' }, { rotate: '3deg' }, { rotate: '0deg' }],
            { duration: 1500, easing: 'ease-in-out' },
          );
      },
      ch = h(
        'div',
        { class: 'dzk', role: 'group', 'aria-label': 'Color' },
        ...ETQ.C.map((c, i) =>
          h('button', {
            type: 'button',
            'aria-label': IDM.t('Color') + ' ' + (i + 1),
            'aria-pressed': c === o.c,
            style: 'background:' + c,
            on: {
              click: (e) => {
                o.c = c;
                [...ch.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
                pin();
                me();
              },
            },
          }),
        ),
      );
    const d = DZ.dia(
      'Etiqueta para la maleta',
      h('p', { class: 'm' }, 'Con tu contacto y un código QR, por si la maleta se pierde. Guárdala e imprímela.'),
      ma,
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, 'Nombre', I('n', 'text', 40, 'Ej.: Ana Soto')),
        h('label', { class: 'field' }, 'Teléfono con código de país', I('t', 'tel', 30, '+56 9 1234 5678')),
        h('label', { class: 'field' }, 'Correo (opcional)', I('e', 'email', 60, 'ana@correo.com')),
      ),
      ch,
      h(
        'div',
        { class: 'links' },
        HER.btn('Guardar imagen', async () => {
          if (!o.n) {
            toast('Escribe tu nombre');
            return;
          }
          clearTimeout(tm);
          await pin();
          if (!B) return;
          try {
            await VJ.bajar('etiqueta-maleta.png', B, 'image/png');
            toast('Imagen guardada');
          } catch (e) {
            toast('No se descargó. Inténtalo de nuevo o ábrelo desde la dirección web del Atlas.');
          }
        }),
      ),
      h(
        'p',
        { class: 'nota2' },
        'No pongas la dirección de tu casa: quien la lea sabría que estás de viaje. Estos datos quedan solo en este equipo.',
      ),
    );
    d.addEventListener('close', () => {
      clearTimeout(tm);
      tk++;
      if (u) URL.revokeObjectURL(u);
    });
    pin();
    setTimeout(me, 350);
  },
};
