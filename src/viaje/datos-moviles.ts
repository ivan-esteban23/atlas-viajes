import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { DY } from './ayudas-dia';
import { FZ } from './formularios';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { mas1 } from './utiles';
import { DZ } from './ventana';

/* --- ¿me alcanzan los datos?: el ritmo de uso contra los días del plan --- */
export const DAT = {
  lee() {
    const v = FZ.obj('datos-movil');
    return FZ.nu(v.g, 1e4) > 0 &&
      HER.esF(v.f) &&
      Number.isInteger(v.d) &&
      v.d > 0 &&
      v.d <= 365 &&
      FZ.nu(v.u, 1e4) != null &&
      HER.esF(v.uf)
      ? { g: v.g, f: v.f, d: v.d, u: v.u, uf: v.uf }
      : null;
  },
  /* k: '' sin lectura, bien, ojo (se acaban antes), fin (vencido), cero (agotados) */
  cuenta(V) {
    const hoy = FZ.hoy(),
      z = mas1(V.f, V.d - 1),
      r = FZ.entre(hoy, z) + 1,
      q = Math.max(0, V.g - V.u),
      e = FZ.entre(V.f, V.uf) + 1,
      o: any = { z, r, q, dia: r > 0 ? q / r : 0, k: '' };
    if (r <= 0) o.k = 'fin';
    else if (!q) o.k = 'cero';
    else if (V.u > 0 && e > 0) {
      const s = q / (V.u / e);
      o.a = mas1(V.uf, Math.floor(Math.min(s, 999) + 1e-9));
      o.k = o.a < z ? 'ojo' : 'bien';
    }
    return o;
  },
  aviso(X) {
    const V = DAT.lee();
    if (!V || V.f > FZ.hoy()) return [];
    const o: any = DAT.cuenta(V),
      A = (u, ...n) => [{ k: 'da', i: '📶', u, n, b: ['Revisar', () => DAT.abre()], go: () => DAT.abre() }];
    if (o.k === 'fin')
      return X.x && FZ.entre(o.z, FZ.hoy()) < 3 ? A(1, h('span', null, 'Tu plan de datos ya venció')) : [];
    if (o.k === 'cero') return A(1, h('span', null, 'Se acabaron tus datos'));
    if (o.r === 1 && X.fin && X.fin > FZ.hoy()) return A(1, h('span', null, 'Tu plan de datos vence hoy'));
    if (o.k === 'ojo')
      return A(0, h('span', null, 'A este ritmo, tus datos se acaban el'), HER.nt('b', ' ' + FZ.corta(o.a)));
    if (X.x && FZ.entre(V.uf, FZ.hoy()) >= 3) return A(0, h('span', null, 'Anota cuántos datos llevas usados'));
    return [];
  },
  abre() {
    const out = h('div', { 'aria-live': 'polite' }),
      V0 = DAT.lee(),
      g = DY.num(V0 ? V0.g : null),
      d = h('input', { type: 'number', inputmode: 'numeric', min: '1', max: '365', value: V0 ? V0.d : 15 }),
      f = FZ.fecha(V0 ? V0.f : FZ.hoy()),
      u = DY.num(V0 ? V0.u : null),
      gb = (x) => FZ.n(x, x < 1 ? 2 : 1) + ' GB',
      pin = () => {
        const V = DAT.lee();
        if (!V) {
          out.replaceChildren(
            h(
              'p',
              { class: 'm' },
              'Anota tu plan y cuánto llevas usado. Lo ves en los ajustes del teléfono o en la aplicación de tu eSIM.',
            ),
          );
          return;
        }
        const o: any = DAT.cuenta(V),
          p = Math.min(1, V.u / V.g),
          t = Math.min(1, Math.max(0, 1 - o.r / V.d));
        out.replaceChildren(
          h(
            'div',
            { class: 'fzt' + (o.k === 'bien' || !o.k ? '' : ' ojo') },
            h('small', null, 'Te quedan'),
            HER.nt('strong', gb(o.q)),
            h(
              'div',
              { class: 'fzb', 'aria-hidden': 'true' },
              h('i', { style: `width:${p * 100}%` }),
              h('u', { style: `left:${t * 100}%` }),
            ),
            h(
              'span',
              null,
              o.k === 'fin'
                ? 'El plan ya venció'
                : h('span', null, h('span', null, 'Vence el'), HER.nt('b', ' ' + FZ.corta(o.z))),
            ),
            o.r > 0 && o.q
              ? h('span', null, h('span', null, 'Puedes usar por día'), HER.nt('b', ' ' + gb(o.dia)))
              : null,
          ),
          o.k === 'ojo'
            ? h(
                'p',
                { class: 'avi1 mal' },
                h('span', null, 'A este ritmo, tus datos se acaban el'),
                HER.nt('b', ' ' + FZ.corta(o.a)),
              )
            : o.k === 'bien'
              ? h('p', { class: 'avi1' }, 'A este ritmo te alcanzan.')
              : o.k === 'cero'
                ? h('p', { class: 'avi1 mal' }, 'Se acabaron tus datos')
                : '',
        );
      };
    DZ.dia(
      '¿Me alcanzan los datos?',
      h('p', { class: 'm' }, 'Tu eSIM o plan de datos contra los días que faltan.'),
      out,
      FZ.form(
        () => {
          const G = GAS.num(g.value),
            D_ = Math.round(+d.value),
            U = u.value.trim() ? GAS.num(u.value) : 0;
          if (!(G > 0 && G <= 1e4)) {
            g.focus();
            toast('Escribe cuántos GB tiene tu plan');
            return;
          }
          if (!(D_ >= 1 && D_ <= 365)) {
            d.focus();
            return;
          }
          if (!HER.esF(f.value)) {
            f.focus();
            return;
          }
          if (!(U >= 0 && U <= 1e4)) {
            u.focus();
            return;
          }
          if (FZ.gr('datos-movil', { g: G, d: D_, f: f.value, u: U, uf: f.value > FZ.hoy() ? f.value : FZ.hoy() })) {
            pin();
            FZ.vuela(out);
          }
        },
        FZ.campo('GB del plan', g),
        FZ.campo('Días que dura', d),
        FZ.campo('Lo activé el', f),
        FZ.campo('GB usados hasta ahora', u),
        h('button', { class: 'btn', type: 'submit' }, 'Guardar'),
      ),
      FZ.nota('El Atlas no puede leer tu consumo: anótalo cada par de días.'),
    );
    pin();
  },
};
