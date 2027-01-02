import { store } from './almacen';
import { setModo } from './apariencia';
import { S } from './estado';
import { MC } from './meses';

export const $ = (i: string): any => document.getElementById(i);

export function h(t: string, a?: any, ...c: any[]): any {
  const e = document.createElement(t);
  if (a)
    for (const k in a) {
      const v = a[k];
      if (v == null || (v === false && !k.startsWith('aria-'))) continue;
      if (k === 'class') e.className = v;
      else if (k === 'on') for (const ev in v) e.addEventListener(ev, v[ev]);
      else if (k === 'style') e.style.cssText = v;
      else
        e.setAttribute(k, v === true && !k.startsWith('aria-') ? '' : k === 'aria-label' || k === 'title' ? MC(v) : v);
    }
  for (const x of c.flat()) if (x != null && x !== false) e.append(x.nodeType ? x : document.createTextNode(MC(x)));
  return e;
}

/* modo */
export const root = document.documentElement;

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarRoot() {
  if (store.get('modo', matchMedia('(prefers-color-scheme: light)').matches ? 'claro' : 'oscuro') === 'claro')
    root.dataset.modo = 'claro';
  $('modo').onclick = () => setModo(root.dataset.modo === 'claro' ? 'oscuro' : 'claro');
  /* nivel */
  $('lvSel').value = S.lv;
}

/* mapa (SVG propio, sin teselas externas) */
export const NS = 'http://www.w3.org/2000/svg';

export function sv(t: string, a?: any, ...c: any[]): any {
  const e = document.createElementNS(NS, t);
  for (const k in a) e.setAttribute(k, a[k]);
  c.flat().forEach((x) => x && e.append(x));
  return e;
}
