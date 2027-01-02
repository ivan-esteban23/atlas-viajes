import { h } from '../nucleo/dom';

/* ===== otras diez funciones (dibujos, pizarra, sonidos, luz de noche, protector, agua, cabina, cargas, reto de fotos y precios) y cinco animaciones ===== */
export const DY = {
  /* mantiene la pantalla encendida mientras la ventana d esté abierta */
  pan(d) {
    let pa = null;
    if (navigator.wakeLock)
      navigator.wakeLock
        .request('screen')
        .then((x) => {
          if (d.isConnected) pa = x;
          else x.release();
        })
        .catch(() => {});
    d.addEventListener('close', () => {
      if (pa) pa.release().catch(() => {});
    });
    return () => {
      if (pa) {
        pa.release().catch(() => {});
        pa = null;
      }
    };
  },
  llena(cl, al, ...c) {
    const d = h('dialog', { class: cl, 'aria-label': al }, ...c);
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
    return d;
  },
  num: (v, p?) =>
    h('input', {
      type: 'text',
      inputmode: 'decimal',
      autocomplete: 'off',
      value: v == null ? null : String(v),
      placeholder: p || '0',
    }),
};
