import { MOV } from '../animaciones/movimiento';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { DY } from './ayudas-dia';

/* --- lupa con la cámara: nada se guarda ni se envía --- */
export const LUP = {
  async abre() {
    let st = null,
      z = 2,
      luz = false,
      ce = 0;
    const vi = h('video', { muted: true, playsinline: true, autoplay: true, 'aria-label': 'Imagen de la cámara' }),
      cv = h('canvas', { hidden: true }),
      ms = h('p', { role: 'status' }, 'Pidiendo permiso para usar la cámara…'),
      ap = () => {
        vi.style.transform = cv.style.transform = `scale(${z})`;
      },
      ra = h('input', {
        type: 'range',
        min: '1',
        max: '6',
        step: '.1',
        value: '2',
        'aria-label': 'Aumento',
        on: {
          input: (e) => {
            z = +e.target.value;
            ap();
          },
        },
      }),
      bl = h(
        'button',
        {
          type: 'button',
          class: 'btn ghost',
          hidden: true,
          'aria-pressed': false,
          on: {
            click: () => {
              const t = st && st.getVideoTracks()[0];
              if (!t) return;
              luz = !luz;
              t.applyConstraints({ advanced: [{ torch: luz }] })
                .then(() => bl.setAttribute('aria-pressed', luz))
                .catch(() => {
                  luz = false;
                  toast('No se pudo encender la luz');
                });
            },
          },
        },
        'Luz',
      ),
      bq = h(
        'button',
        {
          type: 'button',
          class: 'btn ghost',
          disabled: true,
          on: {
            click: () => {
              if (cv.hidden) {
                if (!vi.videoWidth) return;
                cv.width = vi.videoWidth;
                cv.height = vi.videoHeight;
                cv.getContext('2d').drawImage(vi, 0, 0);
                cv.hidden = false;
                bq.textContent = 'Seguir';
                if (!MOV.quieto()) cv.animate([{ filter: 'brightness(3)' }, { filter: 'none' }], { duration: 320 });
              } else {
                cv.hidden = true;
                bq.textContent = 'Congelar';
              }
            },
          },
        },
        'Congelar',
      ),
      bc = h(
        'button',
        {
          type: 'button',
          class: 'btn ghost',
          'aria-pressed': false,
          on: {
            click: () => {
              const s = d.classList.toggle('con');
              bc.setAttribute('aria-pressed', s);
            },
          },
        },
        'Contraste',
      ),
      d = DY.llena(
        'ezf ezv',
        'Lupa',
        vi,
        cv,
        ms,
        h(
          'div',
          { class: 'ezb' },
          ra,
          h(
            'div',
            { class: 'links' },
            bq,
            bc,
            bl,
            h('button', { type: 'button', class: 'btn', on: { click: () => d.close() } }, 'Cerrar'),
          ),
        ),
      );
    vi.muted = true;
    ap();
    d.addEventListener('close', () => {
      ce = 1;
      if (st) st.getTracks().forEach((t) => t.stop());
    });
    try {
      if (!navigator.mediaDevices) throw 0;
      const s = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      if (ce) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      st = s;
      vi.srcObject = s;
      await vi.play().catch(() => {});
      ms.hidden = true;
      bq.disabled = false;
      const t = s.getVideoTracks()[0],
        C: any = t.getCapabilities ? t.getCapabilities() : {};
      if (C.torch) bl.hidden = false;
      DY.pan(d);
    } catch (e) {
      if (!ce) ms.textContent = 'No se pudo usar la cámara. Revisa el permiso en tu navegador.';
    }
  },
};
