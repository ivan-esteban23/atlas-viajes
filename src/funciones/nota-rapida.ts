import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { nCorto } from '../nucleo/texto';
import { PSD } from '../viaje/datos-dia-a-dia';
import { DIA } from '../viaje/diario';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';
import { VIS } from '../viaje/vistas';

/* --- nota rápida del diario --- */
export const NRD = {
  forma(x, al) {
    const t = h('textarea', {
      rows: '3',
      maxlength: '2000',
      placeholder: 'Ej.: el ramen de la esquina, la lluvia, la señora del tren',
      'aria-label': 'Nota de hoy',
    });
    return h(
      'form',
      {
        class: 'nrd',
        on: {
          submit: (e) => {
            e.preventDefault();
            const s = t.value.trim();
            if (!s) {
              t.focus();
              return;
            }
            const L = HER.lee('diario');
            L.push({ id: HER.id(), c: x.c, f: x.f, t: s, ph: [] });
            if (!HER.graba('diario', L)) return;
            DIA.pon(x.c, true);
            t.value = '';
            toast('Guardado en tu diario');
            if (al) al();
          },
        },
      },
      t,
      h('div', { class: 'links' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar')),
    );
  },
  largo(c) {
    document.querySelectorAll('dialog[open]').forEach((d) => (d as any).close());
    VIS.ver('diario');
    if (!(DIA.b && (DIA.b.t.trim() || DIA.b.ph.length || DIA.b.au.length))) DIA.abre(c);
  },
  async abre() {
    const P = await PSD.hoy().catch(() => ({ c: S.c }));
    if (!(await DZ.mapa())) return;
    const x = { c: P.c, f: FZ.hoy() },
      li = h('div', { class: 'fzl' }),
      pin = () =>
        li.replaceChildren(
          ...HER.lee('diario')
            .filter((e) => e.f === x.f && e.t)
            .slice(-5)
            .reverse()
            .map((e) =>
              h(
                'div',
                { class: 'fzi' },
                HER.nt('i', '📔'),
                h('div', null, HER.nt('b', nCorto(e.t, 140)), HER.nt('small', IDM.nom(e.c))),
              ),
            ),
        ),
      s = DZ.paises(x.c, (c) => {
        x.c = c;
      });
    DZ.dia(
      'Nota rápida',
      h('p', { class: 'm' }, 'Una línea al día basta para acordarte de todo.'),
      FZ.campo('País', s),
      NRD.forma(x, pin),
      li,
      h(
        'div',
        { class: 'links' },
        HER.btn('Con foto o con voz', () => NRD.largo(x.c), 'ghost'),
      ),
      FZ.nota('Queda en tu Diario, en el país que elijas, que se marca como visitado.'),
    );
    pin();
  },
};
