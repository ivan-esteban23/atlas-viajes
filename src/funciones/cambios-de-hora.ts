import { JLG } from './plan-contra-el-jet-lag';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from '../viaje/a-mano';
import { AVI } from '../viaje/avisos';
import { CIE } from '../viaje/avisos-cerrado';
import { PSD } from '../viaje/datos-dia-a-dia';
import { VLO } from '../viaje/dia-del-vuelo';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { LLM } from '../viaje/llamar-a-casa';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* --- cambio de hora: los que vienen en el plan y el aviso al cruzar --- */
export const CDH = {
  mia: () => Intl.DateTimeFormat().resolvedOptions().timeZone,
  tr: (m) => (m > 0 ? '+' : '−') + (Math.abs(m) % 60 ? MNO.hm(Math.abs(m)) : Math.abs(m) / 60) + ' h',
  /* diferencia entre un día y el anterior, según la zona de cada país */
  del(Q) {
    if (!MNO.J) return [];
    const o = [];
    let a = MNO.J[DZ.casa()],
      n = DZ.casa();
    for (const x of Q) {
      const z = MNO.J[x.c];
      if (!z || !x.f) continue;
      const d = HER.fecha(x.f);
      d.setHours(12);
      const m = MNO.des(z.z, d) - MNO.des(a.z, d);
      if (m && n !== x.c) o.push({ f: x.f, a: n, b: x.c, m });
      a = z;
      n = x.c;
    }
    return o;
  },
  aviso(X) {
    const V = FZ.obj('zona'),
      z = CDH.mia(),
      o = [];
    if (!V.z) HER.graba('zona', { z });
    else if (V.z !== z) {
      let m = 0;
      try {
        m = MNO.des(z, new Date()) - MNO.des(V.z, new Date());
      } catch (e) {}
      if (!m) HER.graba('zona', { z });
      else
        o.push({
          k: 'zh',
          i: '🕐',
          u: 1,
          n: [
            h('span', null, 'Cambiaste de hora:'),
            HER.nt('b', ' ' + CDH.tr(m) + '. '),
            h('span', null, 'Revisa alarmas y remedios.'),
          ],
          b: [
            'Listo',
            () => {
              HER.graba('zona', { z: CDH.mia() });
              CIE.despues(500);
              AVI.re();
            },
          ],
          go: () => CDH.abre(),
        });
    }
    const mn = X.Q && CDH.del(X.Q).find((y) => y.f === mas1(FZ.hoy(), 1));
    if (mn)
      o.push({
        k: 'zm',
        i: '🕐',
        n: [h('span', null, 'Mañana cambias de hora:'), HER.nt('b', ' ' + CDH.tr(mn.m))],
        b: ['Abrir', () => CDH.abre()],
        go: () => CDH.abre(),
      });
    return o;
  },
  async abre() {
    if (!(await DZ.mapa())) return;
    const { Q } = await PSD.hoy().catch(() => ({ Q: [] })),
      L = CDH.del(Q),
      z = CDH.mia();
    DZ.dia(
      'Cambios de hora',
      h(
        'div',
        { class: 'dzr' },
        DZ.fila('Este equipo usa la hora de', z.split('/').pop().replace(/_/g, ' ')),
        DZ.fila('Ahora', VLO.hm(new Date())),
      ),
      h('h4', { class: 'fzq' }, 'En tu viaje'),
      h(
        'div',
        { class: 'fzl' },
        ...(L.length
          ? L.map((x) =>
              h(
                'div',
                { class: 'fzi' + (x.f < FZ.hoy() ? ' he' : '') },
                HER.nt('i', '🕐'),
                h('div', null, HER.nt('b', IDM.nom(x.a) + ' → ' + IDM.nom(x.b)), HER.nt('small', FZ.corta(x.f))),
                HER.nt('b', CDH.tr(x.m)),
              ),
            )
          : [
              h(
                'p',
                { class: 'm' },
                Q.length && Q[0].f ? 'Tu viaje no cambia de hora.' : 'Pon la fecha de partida para ver los cambios.',
              ),
            ]),
      ),
      h(
        'ul',
        { class: 'psl' },
        h('li', null, HER.nt('i', '📱'), h('span', null, 'Deja la hora automática activada en el teléfono.')),
        h(
          'li',
          null,
          HER.nt('i', '🔔'),
          h('span', null, 'Tus avisos del Atlas usan la hora de este equipo y se ajustan solos al cambiar.'),
        ),
        h(
          'li',
          null,
          HER.nt('i', '💊'),
          h('span', null, 'Si tomas remedios a una hora fija, pregunta a tu médico cómo correrla.'),
        ),
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn('Plan contra el jet lag', () => JLG.abre(), 'ghost'),
        HER.btn('Buena hora para llamar a casa', () => LLM.abre(), 'ghost'),
      ),
      FZ.nota('Usa la hora de la capital: en países con varias zonas puede cambiar.'),
    );
  },
};
