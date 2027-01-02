import { MVO } from '../animaciones/cuarta-tanda';
import { MAN } from '../datos/paises';
import { S } from './estado';

export const toast: any = (m) => {
  const t = avisoAqui();
  t.textContent = m;
  t.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('on'), 1800);
  if (/^(Gasto agregado|Enlace copiado)$/.test(m)) MVO.aviso(m);
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarToast() {
  if (!MAN.some((m) => m.code === S.c)) S.c = 'JP';
}

/* el aviso vive en la ventana abierta: fuera de ella queda detrás y «Deshacer» no se puede tocar */
export function avisoAqui() {
  const t = ((avisoAqui as any).t = (avisoAqui as any).t || document.getElementById('toast')),
    D = [...document.querySelectorAll('dialog[open]')],
    d = D[D.length - 1] || document.body;
  if (t.parentNode !== d) {
    d.append(t);
    t.offsetWidth;
  }
  return t;
}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarAvisoAqui() {
  document.addEventListener(
    'close',
    (e) => {
      const t = (avisoAqui as any).t;
      if (t && e.target !== document.body && (e.target as any).contains(t)) document.body.append(t);
    },
    true,
  );
}
