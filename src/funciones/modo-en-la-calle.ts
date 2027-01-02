import { ACM5 } from '../animaciones/copiloto-6';
import { VHT } from './volver-al-hotel';
import { toast } from '../nucleo/aviso';
import { h, sv } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HOY } from '../viaje/hoy';
import { HTA } from '../viaje/menu-herramientas';
import { QHA } from '../viaje/que-hacemos-ahora';
import { REM } from '../viaje/remedios';
import { RUD } from '../viaje/ruta-del-dia';

/* 4. Modo en la calle: amplía «Lo que sigue» de Hoy con una pantalla grande */
export const CLL = {
  k: 'r6-calle',
  /* la hora del destino, igual que en Hoy */
  mom(c, f, t) {
    const o = MNO.J && MNO.J[c];
    try {
      if (o && o.z) return +REM.inst(o.z, f, t);
    } catch (e) {}
    return FZ.mom(f, t);
  },
  lista(x, q) {
    const H = HER.lee('hechos');
    return HOY.lista(x, q).map((y) => ({ ...y, x, he: !!H[y.id], t: y.h && x.f ? CLL.mom(x.c, x.f, y.h) : 0 }));
  },
  /* mismo criterio que «Lo que sigue»: primero lo que tiene hora por venir, después lo que no tiene hora */
  sig(L, ahora) {
    const T = L.filter((y) => y.t && y.t >= ahora - 6e4 && !y.he).sort((a, b) => a.t - b.t)[0];
    return T || L.find((y) => !y.h && !y.he && !(y.r && y.r.k === 'hotel')) || L.find((y) => !y.h && !y.he) || null;
  },
  busca(P, ahora) {
    const hoy = FZ.hoy();
    if (!P.Q[0].f) {
      for (const x of P.Q) {
        const L = CLL.lista(x, P.q),
          y = L.find((z) => !z.he);
        if (y) return { L, y };
      }
      return null;
    }
    for (const x of P.Q) {
      if (x.f < hoy) continue;
      const L = CLL.lista(x, P.q),
        y =
          x.f === hoy ? CLL.sig(L, ahora) : L.find((z) => !z.he && !(z.r && z.r.k === 'hotel')) || L.find((z) => !z.he);
      if (y) return { L, y };
    }
    return null;
  },
  clave: (y) => (y.r ? 'r|' + y.r.id : y.id),
  dir(y) {
    const c = (y.r && y.r.c) || y.x.c,
      pa = IDM.nom(c),
      mia = FZ.tx(R5.lee(CLL.k).op[CLL.clave(y)], 200).trim(),
      f = y.p && (y.p.facts || []).find((z) => z[0] === 'Dirección');
    const base = y.p
      ? y.p.mio
        ? RUD.t(y.p)
        : RUD.t({ ...y.p, pa: c === 'XI' ? ' ' : IDM.es[c] || ' ' })
      : y.r && y.r.k !== 'vuelo'
        ? y.r.t + ', ' + pa
        : '';
    if (mia) return { et: 'Dirección', t: mia, q: mia.replace(/\s*\n\s*/g, ', '), mia };
    if (f) return { et: 'Dirección', t: IDM.t(f[1]), q: base };
    if (y.r && y.r.nota) return { et: 'Nota de tu reserva', t: y.r.nota, q: base };
    const ci = y.p && y.p.city ? R6.ciu(y.p.city, y.p.mio, c) : '';
    return {
      et: 'Zona (sin dirección exacta)',
      t: [ci, pa].filter((v, i, A) => v && A.indexOf(v) === i).join(', '),
      q: base,
      zona: 1,
    };
  },
  async abre(c0?, j0?) {
    let P;
    try {
      P = await PSD.hoy();
      await MNO.lee().catch(() => null);
    } catch (e) {
      toast('No se pudo cargar. Revisa tu conexión.');
      return;
    }
    const t = 'Modo en la calle';
    if (!P.Q.length)
      return R6.dia(
        t,
        '',
        R5.vacio(
          '🗺️',
          'Primero arma tu viaje',
          'Esta ayuda usa lo que ya guardaste en tu plan.',
          HER.btn('Ir al plan', () => R5.ir('plan')),
        ),
        R6.pie(),
      );
    let L = [],
      i = 0,
      auto = true,
      edita = false,
      tick = null;
    const out = h('div'),
      x0 = P.Q.find((x) => x.c === c0 && x.j === j0);
    const elige = () => {
      const ahora = Date.now();
      if (x0 && x0.f !== FZ.hoy()) {
        L = CLL.lista(x0, P.q);
        i = Math.max(
          0,
          L.findIndex((y) => !y.he),
        );
        return;
      }
      const r = CLL.busca(P, ahora);
      if (r) {
        L = r.L;
        i = L.indexOf(r.y);
      } else {
        L = [];
        i = 0;
      }
    };
    const pasa = (n) => {
      edita = false;
      i += n;
      const y = L[i];
      elige();
      auto = !!L[i] && L[i].id === y.id && L[i].x.j === y.x.j && L[i].x.c === y.x.c;
      if (!auto) {
        L = CLL.lista(y.x, P.q);
        i = Math.max(
          0,
          L.findIndex((z) => z.id === y.id),
        );
      }
      pin();
    };
    const pin = () => {
      tick = null;
      const y = L[i];
      if (!y) {
        out.replaceChildren(
          R5.vacio(
            '🌿',
            'No te quedan planes pendientes',
            'Agrega lugares u horas a tus días y aquí verás el próximo en grande.',
            HER.btn('¿Qué hacemos ahora?', () => {
              dl.close();
              QHA.abre();
            }),
            HER.btn('Ir al plan', () => R5.ir('plan'), 'ghost'),
          ),
        );
        return;
      }
      const x = y.x,
        d = P.q.D[x.c],
        D_ = CLL.dir(y),
        nom = R5.txt(y),
        hoy = x.f === FZ.hoy(),
        ar = sv('circle', { class: 'v', cx: 100, cy: 100, r: 88, pathLength: 100, 'stroke-dasharray': 100 }),
        et = h('small'),
        nu = HER.nt('strong', ''),
        su = h('span'),
        ring = h(
          'div',
          { class: 'r6ring', role: 'timer' },
          sv(
            'svg',
            { viewBox: '0 0 200 200', 'aria-hidden': 'true' },
            sv('circle', { class: 'f', cx: 100, cy: 100, r: 88 }),
            ar,
          ),
          h('div', null, et, nu, su),
        );
      const pon = (e, s) => {
        s = IDM.t(s);
        if (e.textContent !== s) e.textContent = s;
      };
      /* el anillo está lleno a tres horas o más; en otros días, a siete días */
      const prev = L.filter((z) => z.t && z.t < y.t).sort((a, b) => b.t - a.t)[0];
      const mide = () => {
        const ahora = Date.now();
        let f = 0,
          a = '',
          b = '',
          s = '',
          ojo = false;
        if (!y.h) {
          a = 'Sin hora';
          b = '—';
          s = 'A tu ritmo';
        } else if (!x.f) {
          a = 'Hora del plan';
          b = y.h;
          s = 'Falta la fecha';
        } else {
          const ms = y.t - ahora,
            m = Math.ceil(ms / 6e4);
          if (m <= 0) {
            a = 'Ya es la hora';
            b = y.h;
            s = m < -1 ? '' : 'Ahora';
          } else if (m < 1440) {
            const ven = prev ? Math.max(30, Math.min(180, (y.t - prev.t) / 6e4)) : 180;
            f = Math.min(1, ms / 6e4 / ven);
            a = 'Falta';
            b = R5.du(m);
            s = y.h;
            ojo = m <= 15;
          } else {
            const n = Math.max(1, FZ.entre(FZ.hoy(), x.f));
            f = Math.min(1, ms / 864e5 / 7);
            a = 'Faltan';
            b = String(n);
            s = n === 1 ? 'día' : 'días';
          }
        }
        pon(et, a);
        if (nu.textContent !== b) nu.textContent = b;
        pon(su, s);
        ring.classList.toggle('lg', b.length > 6);
        ring.classList.toggle('ojo', ojo);
        ar.style.strokeDashoffset = String(100 - f * 100);
        ar.style.opacity = f > 0 ? 1 : 0;
        return f;
      };
      const f0 = mide();
      tick = mide;
      /* esquema: este lugar y los demás del día que quedan cerca */
      let M = null,
        aprox = false;
      const con = L.filter((z) => z.p && z.p.lat != null),
        ref = y.p && y.p.lat != null ? y.p : con[0] && con[0].p;
      if (ref) {
        aprox = !y.p || y.p.lat == null;
        const C = con.filter((z) => RUD.km(ref, z.p) < 40),
          ids = new Set(C.map((z) => z.p.id));
        M = R6.esquema(
          C.map((z) => ({
            id: z.p.id,
            lat: z.p.lat,
            lng: z.p.lng,
            num: con.indexOf(z) + 1,
            gr: z === y,
            cl: z === y ? '' : 'ot',
          })),
          {
            alto: 320,
            min: 0.02,
            cerca: d.places.filter((p) => p.lat != null && !ids.has(p.id)),
            t: 'Mapa del próximo plan',
          },
        );
      }
      const km = prev && prev.p && y.p ? RUD.km(prev.p, y.p) : null,
        modo = km != null && km <= 2 ? 'walking' : 'transit';
      const ta = h('textarea', { rows: '2', maxlength: '200', placeholder: 'Calle, número y ciudad' });
      ta.value = D_.mia || '';
      const fo = h(
        'form',
        {
          class: 'r6ed',
          hidden: '',
          on: {
            submit: (e) => {
              e.preventDefault();
              const v = ta.value.trim();
              R5.op(CLL.k, CLL.clave(y), v || null);
              edita = false;
              pin();
            },
          },
        },
        FZ.campo('Dirección', ta),
        h(
          'div',
          { class: 'links' },
          h('button', { class: 'btn sm', type: 'submit' }, 'Guardar'),
          HER.btn(
            'Cancelar',
            () => {
              edita = false;
              fo.hidden = true;
            },
            'ghost sm',
          ),
        ),
      );
      const cu = R5.cuando(x.f || '1900-01-01');
      out.replaceChildren(
        h(
          'div',
          { class: 'r6calle' },
          ring,
          h(
            'div',
            { class: 'r6info' },
            h(
              'div',
              { class: 'r6et' },
              h('span', null, y.he ? 'Ya hecho' : auto ? 'Próximo plan' : 'Plan del día'),
              cu ? h('span', null, cu) : null,
              x.f && !hoy ? HER.nt('span', FZ.corta(x.f)) : null,
              !x.f ? h('span', null, 'Día ' + (x.j + 1)) : null,
              y.h ? HER.nt('span', y.h) : null,
            ),
            R5.nom(y, 'div'),
            h('p', { class: 'r6dir' }, h('small', null, D_.et), HER.nt('span', D_.t)),
            h(
              'div',
              { class: 'links' },
              D_.q
                ? h('a', { class: 'btn', href: VHT.dir(D_.q, modo), target: '_blank', rel: 'noopener' }, 'Cómo llegar')
                : null,
              D_.q
                ? h('a', { class: 'btn ghost', href: maps(D_.q), target: '_blank', rel: 'noopener' }, 'Google Maps')
                : null,
              HER.btn('Mostrar al taxista', () => HTA.muestra((y.r && y.r.c) || x.c, nom + '\n' + D_.t), 'ghost'),
            ),
          ),
        ),
        h(
          'div',
          { class: 'r6nav' },
          h(
            'div',
            { class: 'links' },
            HER.btn(
              D_.mia ? 'Cambiar dirección' : 'Anotar dirección',
              () => {
                edita = true;
                fo.hidden = false;
                ta.focus();
              },
              'ghost sm',
            ),
            auto
              ? null
              : HER.btn(
                  'Volver al próximo',
                  () => {
                    auto = true;
                    elige();
                    pin();
                  },
                  'ghost sm',
                ),
          ),
          h(
            'div',
            { class: 'links r6pas' },
            h(
              'button',
              { class: 'btn ghost sm', type: 'button', disabled: i ? null : '', on: { click: () => pasa(-1) } },
              '← Anterior',
            ),
            HER.nt('b', i + 1 + ' / ' + L.length),
            h(
              'button',
              {
                class: 'btn ghost sm',
                type: 'button',
                disabled: i < L.length - 1 ? null : '',
                on: { click: () => pasa(1) },
              },
              'Siguiente →',
            ),
          ),
        ),
        fo,
        M
          ? h(
              'div',
              { class: 'r6cm' },
              M.e,
              FZ.nota(
                aprox
                  ? 'Este plan no tiene punto propio: el esquema muestra los otros lugares del día.'
                  : 'Esquema del día. Los puntos chicos son otros lugares del Atlas.',
              ),
            )
          : FZ.nota('Este plan no tiene un punto en el mapa del Atlas.'),
        !x.f
          ? h(
              'div',
              { class: 'links' },
              HER.btn('Poner la fecha', () => R5.ir('calendario'), 'ghost sm'),
            )
          : '',
      );
      out.querySelector('.r6info>div:nth-child(2)').className = 'r6tit';
      const cm = out.querySelector('.r6cm');
      if (cm) {
        const g = h('div', { class: 'r6cg' }),
          iz = h('div');
        g.append(iz, cm);
        while (out.firstChild) iz.append(out.firstChild);
        out.append(g);
      }
      if (f0 > 0) ACM5.anillo(ar, f0);
    };
    elige();
    const dl = R6.dia(
      t,
      'r6big',
      out,
      FZ.nota(
        'El tiempo se cuenta con la hora del destino. Las direcciones que anotas aquí quedan solo en este equipo.',
      ),
      R6.pie(() => (L[i] ? L[i].x.c : P.c)),
    );
    pin();
    const late = () => {
      if (!dl.open) return;
      if (auto && !edita && !(x0 && x0.f !== FZ.hoy())) {
        const r = CLL.busca(P, Date.now()),
          y = L[i];
        if ((r ? r.y.id + r.y.x.f : '') !== (y ? y.id + y.x.f : '')) {
          elige();
          pin();
          return;
        }
      }
      if (tick) tick();
    };
    const iv = setInterval(late, 5000);
    document.addEventListener('visibilitychange', late);
    dl.addEventListener('close', () => {
      clearInterval(iv);
      document.removeEventListener('visibilitychange', late);
    });
    return dl;
  },
};
