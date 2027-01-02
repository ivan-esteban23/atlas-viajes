import { h } from '../nucleo/dom';

/* ===== ficha de a poco: lo esencial arriba, el resto se abre al tocarlo ===== */
export const FIC = {
  clave: (t) => t.split(',')[0].trim(),
  arma(sh, abiertos) {
    const x = sh.querySelector('.ftx');
    if (!x) return;
    const caja = (t, n, ...c) => {
      const k = FIC.clave(t),
        d = h(
          'details',
          { class: 'pleg', 'data-c': k },
          h('summary', null, h('span', null, t), n ? h('small', null, n) : null),
          h('div', { class: 'plc' }, ...c),
        );
      d.open = abiertos.has(k);
      return d;
    };
    const w = x.querySelector('.warn');
    if (w) {
      const n = w.querySelectorAll('li').length,
        d = caja((n === 1 ? '1 dato' : n + ' datos') + ' sin confirmar', '', ...[...w.children].slice(1));
      d.classList.add('avi');
      d.dataset.c = 'avi';
      d.open = abiertos.has('avi');
      w.replaceWith(d);
    }
    const nota = [...x.children].find((e) => e.matches('p.mu') && e.textContent.startsWith('Distancias en'));
    [...x.children]
      .filter((e) => e.tagName === 'H3' && e.textContent !== 'Dónde queda')
      .forEach((t) => {
        const c = [];
        let e = t.nextElementSibling;
        while (e && e.tagName !== 'H3') {
          c.push(e);
          e = e.nextElementSibling;
        }
        const li = c.filter((y) => y.matches('.li')).length,
          kv = c.find((y) => y.matches('.kv')),
          n = kv ? kv.children.length : 0,
          m = t.textContent;
        c.forEach((y) => y.remove());
        if (/^Dormir/.test(m) && nota) c.push(nota.cloneNode(true));
        t.replaceWith(
          caja(m, li ? li + (li === 1 ? ' opción' : ' opciones') : n ? n + (n === 1 ? ' dato' : ' datos') : '', ...c),
        );
      });
  },
};
