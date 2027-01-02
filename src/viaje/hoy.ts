import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { openPlace } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from './a-mano';
import { AGE } from './agenda';
import { AVC } from './avisar-en-casa';
import { CAL } from './calendario';
import { CRT } from './carta-para-despues';
import { CER } from './cerca';
import { CLI } from './clima';
import { DEJ } from './dejar-hotel';
import { EFE } from './efectivo';
import { FER } from './feriados';
import { FRA } from './frases';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { RET } from './hora-de-volver';
import { HRR } from './horario-del-dia';
import { LUF } from './luz-para-fotos';
import { HTA } from './menu-herramientas';
import { VOX } from './notas-de-voz';
import { PAG } from './pagos-y-plazos';
import { LLU } from './plan-lluvia';
import { MNN } from './preparar-manana';
import { SPF } from './protector-solar';
import { QHA } from './que-hacemos-ahora';
import { REM } from './remedios';
import { RSV } from './reservas';
import { RUD } from './ruta-del-dia';
import { TMP } from './temporizadores';
import { mas1 } from './utiles';
import { VIS } from './vistas';
import { VOL } from './volver-aqui';
import { VOZ } from './voz';

/* ===== hoy: todo lo de un día en una sola vista. Antes de partir se puede recorrer día por día ===== */
export const HOY: any = {
  k: null,
  lista(x, q) {
    const R = RSV.dia(x.f || '·').map((r) => ({
        r,
        h: r.f === x.f && r.k !== 'hotel' ? r.h : '',
        id: r.id + '|' + x.f,
      })),
      A = AGE.lista(x.c, q.D[x.c], x.j).map((y) => ({ ...y, id: y.p ? x.c + '|' + y.p.id : (y as any).a.id }));
    R.filter((r) => r.h).forEach((r) => {
      let k = -1;
      A.forEach((y, i) => {
        if (y.h && y.h <= r.h) k = i;
      });
      if (k < 0) {
        const f = A.findIndex((y) => y.h);
        k = f < 0 ? A.length - 1 : f - 1;
      }
      A.splice(k + 1, 0, r);
    });
    return R.filter((r) => !r.h).concat(A);
  },
  frase(x) {
    const e = h('div', { class: 'urg' });
    FRA.lee()
      .then((J) => {
        const t = J.P[x.c][0],
          i = [0, 1, 3, 11, 8, 2, 10, 9][x.j % 8],
          F = J.L[t][i];
        if (FRA.mio(t)) return;
        const v = VOZ.hay(t),
          b = h(
            'button',
            {
              class: 'urb',
              type: 'button',
              on: { click: () => (v ? VOZ.di(t, i, b, F[0]) : FRA.grande(F, t, J.F[i], i)) },
            },
            v ? VOZ.onda() : null,
            h(
              'span',
              null,
              h('small', null, J.F[i]),
              h('b', { lang: t, dir: 'auto', 'data-nt': true }, h('span', { class: 'kar' }, F[0])),
              F[1] ? h('span', { 'data-nt': true }, F[1]) : null,
            ),
          );
        e.replaceChildren(h('h4', { class: 'hoh' }, 'Frase del día'), b);
      })
      .catch(() => {});
    return e;
  },
  gasto(x, q) {
    const m = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '0' }),
      c = h('select', null, ...GAS.C.map((y) => h('option', { value: y }, y))),
      cu = q.D[x.c].meta.cur[0],
      hoy = x.f || HER.iso(new Date()),
      t = GAS.suma(HER.lee('gastos').L.filter((e) => e.f === hoy));
    c.value = 'Comida';
    return h(
      'form',
      {
        class: 'box',
        on: {
          submit: (e) => {
            e.preventDefault();
            const n = GAS.num(m.value),
              g = n > 0 ? GAS.arma(n, cu) : null;
            if (!g) {
              m.focus();
              toast('Escribe un monto mayor que cero.');
              return;
            }
            const V = HER.lee('gastos');
            V.L.push({ id: HER.id(), f: hoy, c: x.c, cat: c.value, t: '', ...g, ...(HOY.ef ? { ef: 1 } : {}) });
            if (HER.graba('gastos', V)) {
              toast('Gasto agregado');
              if (HOY.ef) EFE.avisa(cu);
              VIS.pinta();
            }
          },
        },
      },
      h('h3', null, 'Anotar un gasto'),
      h(
        'div',
        { class: 'fila2' },
        h('label', { class: 'field' }, h('span', null, h('span', null, 'Monto'), HER.nt('span', ' (' + cu + ')')), m),
        h('label', { class: 'field' }, 'Categoría', c),
        h('button', { class: 'btn', type: 'submit' }, 'Agregar'),
      ),
      EFE.casilla(HOY),
      t ? h('p', { class: 'nota2' }, 'Gastos de este día: ' + GAS.fmt(t)) : null,
    );
  },
  async pinta(b, q) {
    const Q = HER.dias(q);
    if (!Q.length) {
      b.replaceChildren(
        HER.vacio(
          'Aquí verás cada día de tu viaje',
          'Agrega un país a tu plan y tendrás sus horarios, reservas y gastos en una sola vista.',
          HER.btn('Ir al plan', () => VIS.ver('plan')),
        ),
      );
      return;
    }
    try {
      await Promise.all([MNO.lee(), FER.lee()]);
    } catch (e) {}
    if (VIS.v !== 'hoy') return;
    const hoy = HER.iso(new Date()),
      ya = Q.findIndex((x) => x.f === hoy);
    if (HOY.k == null || HOY.k >= Q.length) HOY.k = Math.max(0, ya);
    const k = HOY.k,
      x = Q[k],
      d = q.D[x.c],
      L = HOY.lista(x, q),
      H = HER.lee('hechos'),
      o = MNO.J && MNO.J[x.c],
      ah = k === ya ? (o ? MNO.hora(o.z, new Date()) : new Date().toTimeString().slice(0, 5)) : '',
      sig = ah ? L.find((y) => y.h && y.h >= ah && !H[y.id]) : null,
      fe = FER.J && FER.dia(x.c, x.f),
      an = ANI.anillo(),
      av = () => {
        const n = L.filter((y) => H[y.id]).length;
        an.pon(L.length ? n / L.length : 0);
        return L.length && n === L.length;
      },
      ir = (n) => {
        HOY.k = n;
        HOY.dir = n > k ? 1 : -1;
        HOY.pinta(b, q);
      },
      nom = (y) => (y.r ? HER.nt('b', y.r.t) : y.p ? h('b', null, y.p.n) : HER.nt('b', y.a.t)),
      fila = (y) => {
        const f = y.p && y.p.photo && d.photos[y.p.photo];
        return h(
          'li',
          { class: (H[y.id] ? 'he' : '') + (y === sig ? ' sig' : '') },
          h('input', {
            type: 'checkbox',
            'aria-label': 'Hecho',
            checked: H[y.id] ? '' : null,
            on: {
              change: (e) => {
                e.target.checked ? (H[y.id] = 1) : delete H[y.id];
                HER.graba('hechos', H);
                e.target.closest('li').classList.toggle('he', e.target.checked);
                if (av() && e.target.checked) ANI.fiesta(an.e);
              },
            },
          }),
          y.p
            ? h('button', {
                class: 'fo',
                type: 'button',
                'aria-label': 'Abrir ' + y.p.n,
                style: f && f.f ? `background-image:url("${f.f}")` : null,
                on: { click: () => openPlace(x.c, y.p.id) },
              })
            : h('i', { class: 'hoi', 'aria-hidden': 'true' }, y.r ? RSV.K[y.r.k][1] : '•'),
          h(
            'div',
            null,
            y === sig ? h('em', null, 'Lo que sigue') : null,
            nom(y),
            h(
              'small',
              null,
              y.h ? HER.nt('strong', y.h + ' ') : null,
              y.r
                ? h('span', null, y.r.k === 'hotel' ? (y.r.f2 === x.f ? 'Salida' : 'Ingreso') : RSV.K[y.r.k][0])
                : y.p
                  ? h('span', null, y.p.city)
                  : null,
              y.r && y.r.cod ? HER.nt('span', ' · ' + y.r.cod) : null,
            ),
          ),
          y.p ? h('a', { class: 'lnk', href: maps(y.p.q), target: '_blank', rel: 'noopener' }, 'Maps') : null,
        );
      },
      noche = HER.lee('reservas').L.find((r) => r.k === 'hotel' && x.f && r.f <= x.f && x.f < (r.f2 || mas1(r.f, 1))),
      z = Q[k + 1],
      Z = z ? HOY.lista(z, q) : [],
      s = d.itin[x.j];
    const izq = h(
        'div',
        { class: 'box hol' },
        h(
          'div',
          { class: 'tra0', style: 'margin-bottom:8px' },
          an.e,
          h(
            'div',
            null,
            h('b', null, byCode[x.c].name + ' · Día ' + (x.j + 1)),
            h(
              'p',
              { class: 'm' },
              L.length
                ? L.length === 1
                  ? '1 cosa para este día'
                  : L.length + ' cosas para este día'
                : 'Nada anotado todavía',
            ),
          ),
        ),
        CLI.linea(x, q),
        LLU.aviso(x, q),
        fe ? h('p', { class: 'avi1 mal' }, h('span', null, 'Este día es feriado:'), HER.nt('b', ' ' + fe.n)) : null,
        L.length
          ? h('ul', { class: 'hou' }, ...L.map(fila))
          : s
            ? h(
                'div',
                null,
                h('p', null, h('b', null, s.c)),
                h('p', null, s.t),
                h('p', { class: 'nota2' }, 'Es la ruta sugerida. Pon tus propios lugares en Organizar por días.'),
              )
            : h('p', null, 'Día libre.'),
        h(
          'div',
          { class: 'links' },
          IT.dias(x.c, d)[x.j].length ? HER.btn('Ruta del día', () => RUD.dia(x.c, d, x.j, x.f), 'sm') : null,
          HER.btn(
            'Organizar por días',
            () => {
              VIS.ver('plan');
              if (IT.data[x.c]) IT.abre(x.c);
            },
            'ghost sm',
          ),
          HER.btn('¿Y si llueve?', () => LLU.abre(x, q), 'ghost sm'),
          HER.btn('¿Qué hacemos ahora?', () => QHA.abre(), 'ghost sm'),
          IT.dias(x.c, d)[x.j].length ? HER.btn('Poner horas', () => HRR.abre(x.c, d, x.j, x.f), 'ghost sm') : null,
        ),
      ),
      der = h(
        'div',
        { class: 'hod' },
        DEJ.caja(x),
        h(
          'div',
          { class: 'box' },
          h('h3', null, 'Esta noche'),
          noche
            ? h(
                'div',
                null,
                HER.nt('b', noche.t),
                noche.nota ? HER.nt('p', noche.nota) : null,
                h(
                  'div',
                  { class: 'links' },
                  h(
                    'a',
                    {
                      class: 'btn ghost sm',
                      href: maps(noche.t + ' ' + IDM.nom(x.c)),
                      target: '_blank',
                      rel: 'noopener',
                    },
                    'Ver en Google Maps',
                  ),
                  HER.btn(
                    'Mostrar al taxista',
                    () => HTA.muestra(x.c, noche.t + (noche.nota ? '\n' + noche.nota : '')),
                    'ghost sm',
                  ),
                ),
              )
            : h(
                'div',
                null,
                h('p', { class: 'm' }, 'No hay alojamiento anotado para esta noche.'),
                h(
                  'div',
                  { class: 'links' },
                  HER.btn(
                    'Agregar reserva',
                    () => {
                      RSV.f = { k: 'hotel', t: '', f: x.f || hoy, h: '', f2: '', cod: '', nota: '', c: x.c };
                      VIS.ver('reservas');
                    },
                    'ghost sm',
                  ),
                ),
              ),
          HOY.frase(x),
        ),
        PAG.hoy(),
        k === ya || ya < 0 ? REM.caja() : null,
        HOY.gasto(x, q),
        VOX.hoy(x),
        LUF.caja(x, q),
        AVC.caja(x, q),
        RET.caja(),
        TMP.caja(),
        SPF.caja(),
        CRT.caja(),
        VOL.caja(),
        z
          ? h(
              'div',
              { class: 'box' },
              h('h3', null, 'Al día siguiente'),
              h(
                'div',
                { class: 'links' },
                HER.btn('Preparar mañana', () => MNN.abre(k + 1), 'sm'),
              ),
              h('p', null, h('span', null, byCode[z.c].name + ' · Día ' + (z.j + 1))),
              Z.length
                ? h(
                    'ul',
                    { class: 'fel' },
                    ...Z.slice(0, 4).map((y) =>
                      h(
                        'li',
                        null,
                        y.h ? HER.nt('b', y.h) : null,
                        h('span', { style: y.h ? null : 'grid-column:1/-1' }, nom(y)),
                      ),
                    ),
                  )
                : q.D[z.c].itin[z.j]
                  ? h('p', { class: 'm' }, q.D[z.c].itin[z.j].c)
                  : null,
            )
          : null,
      );
    const cu = h('div', { class: 'dosc' }, izq, der);
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, k === ya ? 'Hoy' : 'Día a día'),
          x.f
            ? HER.nt('p', HER.largo(x.f))
            : h('p', { class: 'm' }, 'Pon la fecha de partida para ver aquí el día que corresponde.'),
        ),
        x.f ? null : CAL.campo(),
      ),
      h(
        'div',
        { class: 'hon' },
        h(
          'button',
          { class: 'btn ghost sm', type: 'button', disabled: k ? null : '', on: { click: () => ir(k - 1) } },
          '← Anterior',
        ),
        HER.nt('b', k + 1 + ' / ' + Q.length),
        h(
          'button',
          {
            class: 'btn ghost sm',
            type: 'button',
            disabled: k < Q.length - 1 ? null : '',
            on: { click: () => ir(k + 1) },
          },
          'Siguiente →',
        ),
        ya >= 0 && k !== ya ? HER.btn('Volver a hoy', () => ir(ya), 'sm') : null,
      ),
      cu,
      CER.caja(x, q),
    );
    av();
    if (HOY.dir && !MOV.quieto())
      cu.animate(
        [
          { opacity: 0, transform: `translateX(${HOY.dir * 46}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 380, easing: MOV.curva },
      );
    HOY.dir = 0;
  },
};
