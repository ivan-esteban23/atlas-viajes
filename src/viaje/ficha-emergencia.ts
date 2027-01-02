import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from './a-mano';
import { BAN } from './banderas';
import { EMB } from './embajadas';
import { HAL } from './encontrar-destino';
import { FRA } from './frases';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { PTE } from './tu-pasaporte';

/* ===== ficha de emergencia: números, embajada y tus datos, en una imagen. Los datos no salen de este navegador ===== */
export const SOS = {
  K: [
    ['nom', 'Nombre completo'],
    ['san', 'Grupo sanguíneo'],
    ['ale', 'Alergias'],
    ['rem', 'Enfermedades y remedios'],
    ['con', 'Contacto de emergencia'],
    ['ctel', 'Teléfono del contacto', 'tel'],
    ['seg', 'Seguro de viaje'],
    ['stel', 'Teléfono del seguro', 'tel'],
    ['pol', 'Número de póliza'],
  ],
  async datos(c) {
    const J = await MNO.lee(),
      o = J[c],
      [g, ...E] = o.e,
      N = [];
    if (g) N.push([E.some(Boolean) ? 'Número general' : 'Policía, ambulancia y bomberos', g]);
    E.forEach((n, i) => n && n !== g && N.push([MNO.TE[i][0], n]));
    const p = PTE.c(),
      q = PTE.L[p];
    let e = null;
    if (p === 'CL' && c !== 'CL' && c !== 'XI') {
      const X = EMB.de(await EMB.lee(), c),
        x = X.aqui[0] || X.cub[0] || X.n || X.hon[0];
      if (x)
        e = {
          t: EMB.T[x[2]],
          l: [
            x[1] + (x === X.n || x === X.cub[0] ? ', ' + IDM.t(EMB.pais(x)) : ''),
            x[3],
            [x[5] && IDM.t('Emergencias') + ' ' + x[5], x[4]].filter(Boolean).join('   ·   '),
          ],
          n: x === X.n ? 'Es el más cercano: confirma cuál te corresponde.' : '',
        };
    } else if (p !== c && q.t) e = { t: 'Emergencias en el extranjero', l: [q.t], n: '' };
    let f = null;
    try {
      const F = await FRA.lee(),
        t = F.P[c][0];
      if (!FRA.mio(t)) f = [14, 15].map((i) => [F.L[t][i][0], F.F[i]]);
    } catch (x) {}
    return { N, e, f };
  },
  async dibuja(c, R) {
    const V = HER.lee('sos'),
      W = 1080,
      a = document.createElement('canvas');
    a.width = W;
    const ff = getComputedStyle(document.body).fontFamily,
      M = 64;
    let x = a.getContext('2d');
    const parte = (t, z, w, an) => {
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
      return L;
    };
    let im = null;
    if (BAN.hay(c) >= 0) {
      im = new Image();
      im.src = 'data/banderas.webp';
      try {
        await im.decode();
      } catch (e) {
        im = null;
      }
    }
    /* dos pasadas: la primera mide el alto, la segunda dibuja */
    const pasa = (si) => {
      let y = 250;
      const T = (t, z, w, co, px?, an?, al?) => {
          for (const l of parte(t, z, w, an || W - 2 * M)) {
            y += z * 1.32;
            if (si) {
              x.fillStyle = co;
              x.textAlign = al || 'left';
              x.fillText(l, px || M, y);
            }
          }
        },
        sec = (t) => {
          y += 26;
          if (si) {
            x.fillStyle = '#e5e5ea';
            x.fillRect(M, y, W - 2 * M, 2);
          }
          y += 16;
          T(IDM.t(t), 28, 600, '#6e6e73');
        };
      if (si) {
        x.fillStyle = '#fff';
        x.fillRect(0, 0, W, a.height);
        x.fillStyle = '#b42318';
        x.fillRect(0, 0, W, 220);
        if (im) {
          const i = BAN.hay(c);
          x.drawImage(im, (i % 12) * 120, Math.floor(i / 12) * 90, 120, 90, M, 58, 140, 105);
        }
        const px = im ? M + 172 : M;
        x.textAlign = 'left';
        x.fillStyle = '#fff';
        x.font = `600 30px ${ff}`;
        x.fillText(IDM.t('Ficha de emergencia'), px, 92);
        let z = 70;
        do {
          x.font = `700 ${z}px ${ff}`;
          z -= 3;
        } while (x.measureText(IDM.nom(c)).width > W - px - M && z > 30);
        x.fillText(IDM.nom(c), px, 160);
      }
      if (R.N.length)
        R.N.forEach(([t, n]) => {
          const y0 = y;
          T(IDM.t(t), 34, 500, '#1d1d1f', M, 560);
          const y1 = y;
          if (si) {
            x.textAlign = 'right';
            x.fillStyle = '#b42318';
            x.font = `700 68px ${ff}`;
            x.fillText(n, W - M, y0 + 54);
          }
          y = Math.max(y1, y0 + 60) + 14;
        });
      else
        T(
          IDM.t('No encontramos un número confirmado para este destino. Pregúntalo en tu hotel al llegar.'),
          32,
          500,
          '#1d1d1f',
        );
      if (R.f) {
        sec('Para mostrar en el idioma local');
        R.f.forEach(([t, s]) => {
          T(t, 44, 700, '#1d1d1f');
          T(IDM.t(s), 26, 400, '#6e6e73');
          y += 8;
        });
      }
      if (R.e) {
        sec('Tu embajada');
        T(IDM.t(R.e.t), 36, 700, '#1d1d1f');
        R.e.l.filter(Boolean).forEach((l) => T(l, 31, 500, '#1d1d1f'));
        if (R.e.n) T(IDM.t(R.e.n), 26, 400, '#6e6e73');
      }
      const D = SOS.K.filter(([k]) => V[k]);
      if (D.length) {
        sec('Mis datos');
        D.forEach(([k, t]) => {
          const y0 = y;
          T(IDM.t(t), 28, 400, '#6e6e73', M, 330);
          const y1 = y;
          y = y0;
          T(V[k], 32, 600, '#1d1d1f', M + 350, W - 2 * M - 350);
          y = Math.max(y, y1) + 8;
        });
      }
      y += 22;
      T(IDM.t('Atlas de Viajes') + ' · ' + IDM.t('Confirma los números al llegar.'), 24, 400, '#6e6e73');
      return y + 50;
    };
    a.height = Math.ceil(pasa(0));
    x = a.getContext('2d');
    x.textBaseline = 'alphabetic';
    pasa(1);
    return new Promise((k) => a.toBlob(k, 'image/png'));
  },
  async abre(c) {
    let R;
    try {
      R = await SOS.datos(c);
    } catch (e) {
      toast('No se pudo cargar esta parte. Revisa tu conexión.');
      return;
    }
    let B = null,
      u = '',
      tk = 0,
      tm = 0;
    const im = h('img', { class: 'sosi', alt: 'Ficha de emergencia' }),
      co = HER.btn(
        'Compartir',
        () => B && navigator.share({ files: [new File([B], 'emergencia.png', { type: 'image/png' })] }).catch(() => {}),
        'ghost',
      );
    co.hidden = true;
    const ho = async () => {
        const t = ++tk;
        try {
          const b = await SOS.dibuja(c, R);
          if (t !== tk) return;
          B = b;
          if (u) URL.revokeObjectURL(u);
          im.src = u = URL.createObjectURL(b as any);
          co.hidden = !(
            navigator.canShare && navigator.canShare({ files: [new File([b as any], 'e.png', { type: 'image/png' })] })
          );
        } catch (e) {
          toast('No se pudo crear la imagen');
        }
      },
      V = HER.lee('sos'),
      d = HAL.dia(
        'Ficha de emergencia',
        h(
          'div',
          { class: 'sosg' },
          h(
            'div',
            null,
            h(
              'p',
              { class: 'm' },
              'Completa lo que quieras y guarda la imagen en tu teléfono: sirve sin internet. Tus datos quedan solo en este navegador.',
            ),
            h(
              'div',
              { class: 'sosf' },
              ...SOS.K.map(([k, t, ty]) =>
                h(
                  'label',
                  { class: 'field' },
                  t,
                  h('input', {
                    type: ty || 'text',
                    maxlength: '120',
                    autocomplete: 'off',
                    value: V[k] || '',
                    on: {
                      input: (e) => {
                        V[k] = e.target.value.trim();
                        HER.graba('sos', V);
                        clearTimeout(tm);
                        tm = setTimeout(ho, 350);
                      },
                    },
                  }),
                ),
              ),
            ),
            h('p', { class: 'nota2' }, 'Si haces un respaldo de Mi viaje, estos datos van dentro del archivo.'),
          ),
          h(
            'div',
            null,
            im,
            h(
              'div',
              { class: 'links', style: 'justify-content:center' },
              HER.btn('Guardar imagen', async () => {
                if (!B) return;
                try {
                  await VJ.bajar('emergencia-' + c + '.png', B, 'image/png');
                  toast('Imagen guardada');
                } catch (e) {
                  toast('No se descargó. Inténtalo de nuevo o ábrelo desde la dirección web del Atlas.');
                }
              }),
              co,
            ),
          ),
        ),
      );
    d.addEventListener('close', () => {
      clearTimeout(tm);
      if (u) URL.revokeObjectURL(u);
    });
    ho();
  },
};
