import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { mini } from '../nucleo/piezas';
import { PLAN, planCodes, savePlan } from '../nucleo/plan';
import { IT } from '../pantallas/mi-viaje';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { VIS } from './vistas';

/* ===== compartir el plan: texto y enlace con países, días y fecha. Nunca lleva notas, gastos ni reservas ===== */
export const COM: any = {
  async datos() {
    const q = await HER.datos();
    return { q, Q: HER.dias(q) };
  },
  enlace(q) {
    const u = new URL(VJ.claude ? VJ.web : location.origin + location.pathname);
    u.searchParams.set('plan', q.C.map((c) => c + IT.n(c, q.D[c])).join('.'));
    if (HER.esF(PLAN.ini)) u.searchParams.set('ini', PLAN.ini);
    u.hash = 'viaje';
    return u.href;
  },
  texto({ q, Q }) {
    const n = Q.length,
      o = [IDM.t('Mi viaje') + ' · ' + IDM.t(n + (n === 1 ? ' día' : ' días'))];
    q.C.forEach((c) => {
      const X = Q.filter((x) => x.c === c);
      if (!X.length) return;
      const F = X[0].f
          ? ' (' +
            HER.largo(X[0].f, { day: 'numeric', month: 'long' }) +
            (X.length > 1 ? ' – ' + HER.largo(X[X.length - 1].f, { day: 'numeric', month: 'long' }) : '') +
            ')'
          : '',
        s = [];
      X.forEach((x) => {
        const p = IT.dias(c, q.D[c])
            [x.j].map((id) => q.D[c].places.find((p) => p.id === id))
            .filter(Boolean),
          y = p.length
            ? p
                .slice(0, 3)
                .map((p) => IDM.t(p.n))
                .join(', ')
            : q.D[c].itin[x.j]
              ? IDM.t(q.D[c].itin[x.j].c)
              : '';
        if (y && s[s.length - 1] !== y) s.push(y);
      });
      o.push(
        '',
        '📍 ' + IDM.nom(c) + ' · ' + IDM.t(X.length + (X.length === 1 ? ' día' : ' días')) + F,
        ...s.slice(0, 12).map((x) => '  – ' + x),
      );
    });
    return o.join('\n');
  },
  async abre() {
    if (!planCodes().length) {
      toast('Primero agrega un país a tu plan');
      return;
    }
    let X;
    try {
      X = await COM.datos();
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const u = COM.enlace(X.q),
      t = COM.texto(X),
      a = h('textarea', { readonly: '', 'data-nt': true, rows: '9', 'aria-label': IDM.t('Texto para compartir') }),
      cp = (x, m) =>
        navigator.clipboard
          ? navigator.clipboard.writeText(x).then(
              () => toast(m),
              () => {
                a.select();
                toast('No se pudo copiar');
              },
            )
          : a.select();
    a.value = t + '\n\n' + u;
    HAL.dia(
      'Compartir tu plan',
      h(
        'p',
        { class: 'm' },
        'Quien abra el enlace verá los países, los días y la fecha, y podrá sumarlos a su propio plan. No incluye tus notas, gastos ni reservas.',
      ),
      h(
        'p',
        { class: 'nota2' },
        'Es una copia de este momento: no se actualiza sola si después cambias el viaje. No hay cuentas ni sincronización en vivo.',
      ),
      a,
      h(
        'div',
        { class: 'links' },
        navigator.share && !VJ.claude
          ? HER.btn('Compartir', () => navigator.share({ title: IDM.t('Mi viaje'), text: t, url: u }).catch(() => {}))
          : null,
        HER.btn('Copiar todo', () => cp(a.value, 'Copiado'), navigator.share && !VJ.claude ? 'ghost' : null),
        HER.btn('Copiar solo el enlace', () => cp(u, 'Enlace copiado'), 'ghost'),
      ),
    );
  },
  /* al abrir un enlace compartido se pregunta antes de tocar el plan */
  llega() {
    const p = new URLSearchParams(location.search),
      s = p.get('plan');
    if (!s) return;
    const L = s
        .split('.')
        .slice(0, 40)
        .map((x) => /^([A-Z]{2})(\d{1,3})$/.exec(x))
        .filter((x) => x && byCode[x[1]] && +x[2] <= 120)
        .map((x) => [x[1], +x[2]]),
      ini = HER.esF(p.get('ini')) ? p.get('ini') : '';
    p.delete('plan');
    p.delete('ini');
    history.replaceState(history.state, '', location.pathname + (p.size ? '?' + p : '') + location.hash);
    if (!L.length) return;
    const n = L.reduce((a, x) => (a as any) + (x[1] as any), 0);
    const d = HAL.dia(
      'Te compartieron un viaje',
      h(
        'ul',
        { class: 'llg' },
        ...L.map(([c, k], i) =>
          h(
            'li',
            { style: '--i:' + i },
            mini(c, h('div', { class: 'mfo' })),
            h('b', null, byCode[c].name),
            h('span', null, k + (k === 1 ? ' día' : ' días')),
          ),
        ),
      ),
      h(
        'p',
        { class: 'm' },
        h('span', null, 'En total ' + n + (n === 1 ? ' día' : ' días')),
        ini ? HER.nt('span', ' · ' + HER.largo(ini)) : null,
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn('Sumar a mi plan', () => {
          L.forEach(([c, k]) => {
            if (!PLAN.order.includes(c)) {
              PLAN.order.push(c);
              PLAN.days[c] = k;
            }
          });
          if (ini && !HER.esF(PLAN.ini)) PLAN.ini = ini;
          savePlan();
          d.close();
          VIS.abre('plan');
          toast('Agregado a Mi viaje');
        }),
        HER.btn('Ahora no', () => d.close(), 'ghost'),
      ),
    );
  },
};
