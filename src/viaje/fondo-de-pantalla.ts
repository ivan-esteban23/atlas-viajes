import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { favsOf } from '../nucleo/plan';
import { MNO } from './a-mano';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { RSV } from './reservas';
import { mas1 } from './utiles';

/* --- fondo de pantalla: una imagen para la pantalla bloqueada, dibujada en el equipo --- */
export const FON = {
  o: { vu: 1, ho: 1, em: 1, co: 0, cn: 0, fo: 1 },
  c: null,
  async datos(c, q) {
    const hoy = HER.iso(new Date()),
      R = HER.lee('reservas').L,
      Q = HER.dias(q).filter((x) => x.c === c),
      a = Q[0] && Q[0].f,
      z = Q.length && Q[Q.length - 1].f,
      vi = R.filter((x) => (x.f2 || x.f) >= hoy).sort(RSV.ord),
      B = [],
      fe = (f) => HER.largo(f, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''),
      cod = (x) => (FON.o.co && x.cod ? x.cod : '');
    if (FON.o.vu) {
      const v = vi
        .filter((x) => x.k === 'vuelo' && (x.c === c || !x.c || !a || (x.f >= mas1(a, -2) && x.f <= mas1(z, 2))))
        .slice(0, 2);
      v.forEach((x) => B.push(['✈️', IDM.t('Vuelo'), x.t, [fe(x.f) + (x.h ? ' · ' + x.h : ''), cod(x)]]));
    }
    if (FON.o.ho)
      vi.filter((x) => x.k === 'hotel' && (x.c === c || !x.c))
        .slice(0, 2)
        .forEach((x) =>
          B.push(['🛏️', IDM.t('Alojamiento'), x.t, [fe(x.f) + (x.f2 ? ' – ' + fe(x.f2) : ''), x.nota, cod(x)]]),
        );
    if (FON.o.em)
      try {
        const o = (await MNO.lee())[c],
          [g, ...E] = o.e,
          L = [
            ...(g ? [[E.some(Boolean) ? 'Número general' : 'Policía, ambulancia y bomberos', g]] : []),
            ...E.map((n, i) => (n && n !== g ? [MNO.TE[i][0], n] : null)).filter(Boolean),
          ];
        if (L.length) B.push(['🆘', IDM.t('Emergencias'), L.map((x) => IDM.t(x[0]) + ' ' + x[1]).join('  ·  '), []]);
      } catch (e) {}
    const s = HER.lee('sos');
    if (FON.o.cn && (s.con || s.ctel))
      B.push(['📞', IDM.t('Contacto de emergencia'), [s.con, s.ctel].filter(Boolean).join('  ·  '), []]);
    const d = q.D[c] || (await getData(c)),
      fa = favsOf(c),
      p = [...d.places]
        .sort((x, y) => fa.includes(y.id) - fa.includes(x.id))
        .find((x) => x.photo && d.photos[x.photo] && /^data:image/.test(d.photos[x.photo].f || ''));
    return { B, ft: p ? d.photos[p.photo] : null, fe: a ? fe(a) + (z && z !== a ? ' – ' + fe(z) : '') : '' };
  },
  async dibuja(c, R) {
    const W = 1080,
      H = 2340,
      M = 64,
      a = h('canvas');
    a.width = W;
    a.height = H;
    const x = a.getContext('2d'),
      ff = getComputedStyle(document.body).fontFamily,
      cs = getComputedStyle(document.documentElement),
      r = (X, Y, w, z, k) => {
        x.beginPath();
        x.moveTo(X + k, Y);
        x.arcTo(X + w, Y, X + w, Y + z, k);
        x.arcTo(X + w, Y + z, X, Y + z, k);
        x.arcTo(X, Y + z, X, Y, k);
        x.arcTo(X, Y, X + w, Y, k);
        x.closePath();
      };
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#14213d');
    g.addColorStop(1, '#0a0f1c');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    let cre = '';
    if (FON.o.fo && R.ft) {
      const i = new Image();
      i.src = R.ft.f;
      try {
        await i.decode();
        const k = Math.max(W / i.naturalWidth, H / i.naturalHeight),
          w = W / k,
          z = H / k;
        x.imageSmoothingQuality = 'high';
        x.drawImage(i, (i.naturalWidth - w) / 2, (i.naturalHeight - z) / 2, w, z, 0, 0, W, H);
        const s = x.createLinearGradient(0, 0, 0, H);
        s.addColorStop(0, 'rgba(0,0,0,.42)');
        s.addColorStop(0.3, 'rgba(0,0,0,.12)');
        s.addColorStop(0.55, 'rgba(0,0,0,.45)');
        s.addColorStop(1, 'rgba(0,0,0,.8)');
        x.fillStyle = s;
        x.fillRect(0, 0, W, H);
        cre = [R.ft.a, R.ft.l].filter(Boolean).join(' · ');
      } catch (e) {}
    }
    /* renglones: por palabras o, en los idiomas sin espacios, por letra */
    const parte = (t, z, w, an, mx) => {
      x.font = `${w} ${z}px ${ff}`;
      const U =
          String(t)
            .replace(/\s+/g, ' ')
            .trim()
            .match(/[\u0e00-\u0e7f\u3040-\u30ff\u3400-\u9fff]\s?|[^\s\u0e00-\u0e7f\u3040-\u30ff\u3400-\u9fff]+\s?/g) ||
          [],
        L = [];
      let l = '';
      for (const u of U) {
        if (l && x.measureText(l + u).width > an) {
          L.push(l.trim());
          l = u;
        } else l += u;
      }
      if (l) L.push(l.trim());
      if (L.length > mx) {
        L.length = mx;
        L[mx - 1] = L[mx - 1].replace(/.{2}$/, '') + '…';
      }
      return L;
    };
    /* cada tarjeta se mide antes, y todo se apoya abajo: arriba queda libre para la hora */
    const T = R.B.map(([i, t, n, D_]) => {
      const N = parte(n, 42, 700, W - 2 * M - 172, 2),
        E = D_.filter(Boolean).flatMap((s) => parte(s, 32, 500, W - 2 * M - 172, 1));
      return { i, t, N, E, h: 44 + 36 + N.length * 52 + E.length * 42 + 30 };
    });
    let y = H - 330 - (cre ? 34 : 0);
    while (T.length > 1 && T.reduce((s, k) => s + k.h + 20, 0) > y - 900) T.pop();
    const al = T.reduce((s, k) => s + k.h + 20, 0);
    let Y = y - al;
    x.textBaseline = 'alphabetic';
    x.fillStyle = '#fff';
    let z = 92;
    do {
      x.font = `700 ${z}px ${ff}`;
      z -= 4;
    } while (x.measureText(IDM.nom(c)).width > W - 2 * M && z > 36);
    x.shadowColor = 'rgba(0,0,0,.45)';
    x.shadowBlur = 18;
    x.fillText(IDM.nom(c), M, Y - (R.fe ? 78 : 34));
    if (R.fe) {
      x.font = `500 38px ${ff}`;
      x.fillText(R.fe, M, Y - 26);
    }
    x.shadowBlur = 0;
    for (const k of T) {
      r(M, Y, W - 2 * M, k.h, 40);
      x.fillStyle = 'rgba(12,14,20,.66)';
      x.fill();
      x.font = `52px ${ff}`;
      x.fillStyle = '#fff';
      x.fillText(k.i, M + 36, Y + 92);
      let p = Y + 44;
      const X = M + 132;
      x.font = `500 28px ${ff}`;
      x.fillStyle = 'rgba(255,255,255,.78)';
      p += 24;
      x.fillText(k.t, X, p);
      x.fillStyle = '#fff';
      x.font = `700 42px ${ff}`;
      for (const l of k.N) {
        p += 52;
        x.fillText(l, X, p);
      }
      x.font = `500 32px ${ff}`;
      x.fillStyle = 'rgba(255,255,255,.88)';
      for (const l of k.E) {
        p += 42;
        x.fillText(l, X, p);
      }
      Y += k.h + 20;
    }
    if (cre) {
      x.font = `400 22px ${ff}`;
      x.fillStyle = 'rgba(255,255,255,.7)';
      x.fillText(parte(IDM.t('Foto') + ': ' + cre, 22, 400, W - 2 * M, 1)[0], M, Y + 24);
    }
    return new Promise((k) => a.toBlob(k, 'image/jpeg', 0.9));
  },
  async abre() {
    let q;
    try {
      q = await HER.datos();
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    if (!q.C.length) {
      toast('Primero agrega un país a tu plan');
      return;
    }
    const hoy = HER.iso(new Date()),
      x0 = HER.dias(q).find((x) => x.f === hoy);
    let c = x0 ? x0.c : q.C.includes(FON.c) ? FON.c : q.C[0],
      B = null,
      u = '',
      tk = 0;
    const im = h('img', { class: 'foni', alt: 'Fondo de pantalla con los datos del viaje' }),
      co = HER.btn(
        'Compartir',
        () => B && navigator.share({ files: [new File([B], 'fondo.jpg', { type: 'image/jpeg' })] }).catch(() => {}),
        'ghost',
      ),
      av = h('p', { class: 'nota2', role: 'status' });
    co.hidden = true;
    const pin = async () => {
        const t = ++tk;
        FON.c = c;
        try {
          const R = await FON.datos(c, q),
            b = await FON.dibuja(c, R);
          if (t !== tk) return;
          B = b;
          if (u) URL.revokeObjectURL(u);
          im.src = u = URL.createObjectURL(b as any);
          av.textContent = R.B.length ? '' : 'Aún no hay datos para este país. Anota tus vuelos y hoteles en Reservas.';
          co.hidden = !(
            navigator.canShare && navigator.canShare({ files: [new File([b as any], 'f.jpg', { type: 'image/jpeg' })] })
          );
        } catch (e) {
          toast('No se pudo crear la imagen');
        }
      },
      s = h(
        'select',
        {
          'aria-label': 'País',
          on: {
            change: (e) => {
              c = e.target.value;
              pin();
            },
          },
        },
        ...q.C.map((y) => h('option', { value: y, 'data-nt': true }, IDM.nom(y))),
      ),
      tog = (k, t) =>
        h(
          'label',
          { class: 'trc' },
          h('input', {
            type: 'checkbox',
            checked: FON.o[k] ? '' : null,
            on: {
              change: (e) => {
                FON.o[k] = e.target.checked ? 1 : 0;
                pin();
              },
            },
          }),
          h('span', null, t),
        );
    s.value = c;
    const d = HAL.dia(
      'Fondo de pantalla',
      h(
        'div',
        { class: 'fong' },
        h(
          'div',
          null,
          h(
            'p',
            { class: 'm' },
            'Lo esencial a la vista sin desbloquear el teléfono. Arriba queda espacio para la hora.',
          ),
          h('label', { class: 'field' }, 'País', s),
          h(
            'div',
            { class: 'fono' },
            tog('vu', 'Próximos vuelos'),
            tog('ho', 'Alojamiento'),
            tog('em', 'Números de emergencia'),
            tog('fo', 'Foto del país'),
            tog('cn', 'Contacto de emergencia'),
            tog('co', 'Códigos de reserva'),
          ),
          h(
            'p',
            { class: 'nota2' },
            'Cualquiera que tome tu teléfono puede leerlo. Los códigos y tu contacto solo salen si los marcas.',
          ),
          av,
          h(
            'div',
            { class: 'links' },
            HER.btn('Guardar imagen', async () => {
              if (!B) return;
              try {
                await VJ.bajar('fondo-' + c + '.jpg', B, 'image/jpeg');
                toast('Imagen guardada');
              } catch (e) {
                toast('No se descargó. Inténtalo de nuevo o ábrelo desde la dirección web del Atlas.');
              }
            }),
            co,
          ),
          h('p', { class: 'nota2' }, 'Después, elígela como fondo en los ajustes de tu teléfono.'),
        ),
        im,
      ),
    );
    d.classList.add('fond');
    d.addEventListener('close', () => {
      tk++;
      if (u) URL.revokeObjectURL(u);
    });
    pin();
  },
};
