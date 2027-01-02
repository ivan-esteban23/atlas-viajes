import { ACM } from '../animaciones/copiloto-1';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { AVI } from '../viaje/avisos';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 5. Vigencia del pasaporte (atlas-pasaporte-ven) ===== */
export const PPV = {
  lee() {
    const v = FZ.obj('pasaporte-ven');
    return { f: HER.esF(v.f) ? v.f : '' };
  },
  gr(v) {
    return FZ.gr('pasaporte-ven', { f: HER.esF(v.f) ? v.f : '' });
  },
  meses(desde, hasta) {
    const a = HER.fecha(desde),
      b = HER.fecha(hasta);
    return (
      (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) + (b.getDate() - a.getDate()) / 30.4375
    );
  },
  eval(f, ref) {
    if (!HER.esF(f)) return null;
    const base = HER.esF(ref) ? ref : FZ.hoy();
    const m = PPV.meses(base, f);
    if (m < 0) return { est: 'mal', m, ico: '⛔', t: 'Pasaporte vencido', p: 'Debes renovarlo antes de viajar.' };
    if (m < 3)
      return {
        est: 'mal',
        m,
        ico: '🚨',
        t: 'Menos de 3 meses de vigencia',
        p: 'No cumple la regla de 3 meses de Schengen ni la de 6 meses que piden varios países.',
      };
    if (m < 6)
      return {
        est: 'ojo',
        m,
        ico: '⚠️',
        t: 'Entre 3 y 6 meses de vigencia',
        p: 'Puede servir para Schengen (3 meses), pero no para los países que piden 6 meses.',
      };
    return {
      est: 'bien',
      m,
      ico: '✅',
      t: 'Más de 6 meses de vigencia',
      p: 'Cumple la regla habitual de 6 meses y 3 meses respecto de la fecha revisada.',
    };
  },
  aviso(X) {
    const V = PPV.lee();
    if (!V.f) return [];
    let ref = (X && X.fin) || PLAN.ini || FZ.hoy();
    if (ref < FZ.hoy()) ref = FZ.hoy();
    const ev = PPV.eval(V.f, ref);
    if (!ev || ev.est === 'bien') return [];
    return [
      {
        k: 'ppv',
        i: '🛂',
        u: ev.est === 'mal',
        h: Date.now(),
        n: [h('span', null, 'Revisa la vigencia de tu pasaporte:'), HER.nt('span', ' '), h('b', null, ev.t)],
        b: ['Abrir', () => PPV.abre()],
        go: () => PPV.abre(),
      },
    ];
  },
  async abre() {
    const V = PPV.lee(),
      X: any = await AVI.viaje().catch(() => ({})),
      r0 = X.fin || PLAN.ini || FZ.hoy(),
      ref = r0 < FZ.hoy() ? FZ.hoy() : r0;
    const inp = FZ.fecha(V.f),
      box = h('div', { class: 'pst' }),
      btnG = h('button', { class: 'btn', type: 'submit' }, 'Guardar fecha');
    const pin = () => {
      const cur = PPV.lee(),
        ev = PPV.eval(cur.f, ref);
      if (!ev) {
        box.className = 'pst';
        box.replaceChildren(
          HER.nt('i', '🛂'),
          h(
            'div',
            null,
            h('b', null, 'Sin fecha guardada'),
            h('p', null, 'Guarda solo la fecha de vencimiento de tu pasaporte. Nunca pedimos ni guardamos el número.'),
          ),
        );
        return;
      }
      box.className = 'pst ' + ev.est;
      box.replaceChildren(
        HER.nt('i', ev.ico),
        h(
          'div',
          null,
          h('b', null, ev.t),
          h('p', null, ev.p),
          h(
            'p',
            null,
            h('span', null, 'Vence:'),
            HER.nt('span', ' ' + HER.largo(cur.f, { day: 'numeric', month: 'short', year: 'numeric' })),
          ),
          h(
            'p',
            null,
            h('span', null, 'Fecha revisada:'),
            HER.nt('span', ' ' + HER.largo(ref, { day: 'numeric', month: 'short', year: 'numeric' })),
          ),
        ),
      );
      ACM.semaforo(box, ev.est);
    };
    DZ.dia(
      'Vigencia del pasaporte',
      h(
        'p',
        { class: 'm' },
        'Comprueba si tu pasaporte cumple la regla de 6 meses o 3 meses para las fechas de tu viaje.',
      ),
      box,
      FZ.form(
        () => {
          if (!HER.esF(inp.value)) {
            toast('Elige una fecha de vencimiento válida');
            return;
          }
          if (PPV.gr({ f: inp.value })) {
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Fecha de vencimiento', inp),
        h(
          'div',
          { class: 'fzw links' },
          btnG,
          HER.btn(
            'Borrar fecha',
            () => {
              inp.value = '';
              PPV.gr({ f: '' });
              pin();
            },
            'ghost',
          ),
        ),
      ),
      h(
        'ul',
        { class: 'psl' },
        h(
          'li',
          null,
          HER.nt('i', '🌏'),
          h(
            'span',
            null,
            'Regla de 6 meses: la piden varios países de Asia y Medio Oriente, y China cuando necesitas visa.',
          ),
        ),
        h(
          'li',
          null,
          HER.nt('i', '🇨🇳'),
          h('span', null, 'China sin visa: el pasaporte debe durar al menos toda tu estadía.'),
        ),
        h(
          'li',
          null,
          HER.nt('i', '🇪🇺'),
          h('span', null, 'Regla de 3 meses: espacio Schengen exige 3 meses después de la salida prevista.'),
        ),
        h(
          'li',
          null,
          HER.nt('i', '🔒'),
          h(
            'span',
            null,
            'Privacidad: aquí solo se guarda la fecha de vencimiento en tu equipo, nunca tu número de pasaporte.',
          ),
        ),
      ),
      PSD.fuente('Centro de visas de China', 'https://www.visaforchina.cn/'),
      FZ.nota('Confirma siempre el requisito exacto con la embajada y tu aerolínea antes de volar.'),
    );
    pin();
  },
};
