/* ===== en el teléfono, un campo cuyo texto no cabe pasa a ocupar toda la fila ===== */
export const ANCHO: any = {
  M: matchMedia('(max-width:700px)'),
  mide(e) {
    const s = getComputedStyle(e),
      t = e.tagName === 'SELECT' ? (e.selectedOptions[0] || {}).text || '' : e.value || e.placeholder || '';
    if (!t) return false;
    const c = ANCHO.c || (ANCHO.c = document.createElement('canvas').getContext('2d'));
    c.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily;
    return (
      c.measureText(t).width >
      e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - (e.tagName === 'SELECT' ? 22 : 2)
    );
  },
  revisa() {
    ANCHO.r = 0;
    if (!ANCHO.M.matches) {
      document.querySelectorAll('.ancho1').forEach((f) => f.classList.remove('ancho1'));
      return;
    }
    const G = new Set();
    document
      .querySelectorAll(
        '.sec.on .field>select,.sec.on .field>input,dialog[open] .field>select,dialog[open] .field>input',
      )
      .forEach((e) => {
        const f = e.parentElement,
          g = f.parentElement;
        if (
          !g ||
          !e.clientWidth ||
          f.classList.contains('ancho1') ||
          (e === document.activeElement && e.tagName === 'INPUT') ||
          (e.tagName === 'INPUT' && !/^(text|search|email|tel|url)$/.test((e as any).type))
        )
          return;
        const s = getComputedStyle(g);
        if (
          s.display !== 'grid' ||
          s.gridTemplateColumns.split(' ').length < 2 ||
          g.classList.contains('dzp') ||
          f.offsetWidth > g.clientWidth * 0.7
        )
          return;
        if (ANCHO.mide(e)) {
          f.classList.add('ancho1');
          G.add(g);
        }
      });
    /* el campo que queda solo en su fila también se estira */
    G.forEach((g) => {
      const C = [...(g as any).children].filter((c) => c.offsetHeight);
      C.forEach((c, i) => {
        if (
          c.matches('.field') &&
          c.offsetWidth < (g as any).clientWidth * 0.7 &&
          !C.some(
            (o, j) =>
              j !== i && o.offsetTop < c.offsetTop + c.offsetHeight && c.offsetTop < o.offsetTop + o.offsetHeight,
          )
        )
          c.classList.add('ancho1');
      });
    });
  },
  pide() {
    if (!ANCHO.r && ANCHO.M.matches) ANCHO.r = requestAnimationFrame(ANCHO.revisa);
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarANCHO() {
  new MutationObserver(ANCHO.pide).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['hidden', 'open'],
  });
  ['change', 'toggle', 'click'].forEach((t) => document.addEventListener(t, ANCHO.pide, true));
  ANCHO.M.addEventListener('change', () => {
    ANCHO.revisa();
  });
  ANCHO.pide();
  /* en las listas para marcar, tocar el texto también marca la casilla */
  document.addEventListener('click', (e) => {
    const t = (e.target as any).closest && (e.target as any).closest('.fzi>div');
    if (!t || (e.target as any).closest('a,button,input,select,label,summary') || String(getSelection())) return;
    const c = t.parentElement.querySelector(':scope>input[type=checkbox]');
    if (c && !c.disabled) c.click();
  });
}
