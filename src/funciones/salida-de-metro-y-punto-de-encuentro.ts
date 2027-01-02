import { ACM } from '../animaciones/copiloto-1';
import { ACL } from './aduana-y-regreso-a-chile';
import { APP } from './apps-y-pagos-antes-de-aterrizar';
import { PWB } from './baterias-y-power-banks-en-vuelo';
import { ETL } from './costumbres-y-etiqueta-local';
import { VNT } from './reservas-que-abren-con-fecha';
import { TXF } from './tax-free-y-devolucion-de-iva';
import { PPV } from './vigencia-del-pasaporte';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { AGE } from '../viaje/agenda';
import { AVI } from '../viaje/avisos';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { NTF } from '../viaje/notificaciones';
import { VJ } from '../viaje/preparar';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* ===== 10. Salida de metro y punto de encuentro (atlas-salida-metro) ===== */
export const SMT = {
  lee() {
    return FZ.lis('salida-metro')
      .filter((x) => typeof x.e === 'string' && x.e.trim() && typeof x.s === 'string' && x.s.trim())
      .slice(0, 40)
      .map((x) => ({
        id: x.id,
        e: FZ.tx(x.e.trim(), 60),
        s: FZ.tx(x.s.trim(), 24),
        p: FZ.tx(x.p || '', 40),
        r: FZ.tx(x.r || '', 80),
        f: HER.esF(x.f) ? x.f : FZ.hoy(),
        h: AGE.RE.test(x.h) ? x.h : '',
        ok: x.ok ? 1 : 0,
      }));
  },
  gr(L) {
    return FZ.gr('salida-metro', L);
  },
  aviso() {
    const now = Date.now(),
      hoy = FZ.hoy();
    return SMT.lee()
      .filter((x) => !x.ok && x.h && x.f === hoy)
      .flatMap((x) => {
        const t = FZ.mom(x.f, x.h),
          d = t - now;
        if (d < -18e5 || d > 36e5) return [];
        return [
          {
            k: 'smt' + x.id,
            i: '🚪',
            u: d <= 9e5,
            h: t,
            n: [h('span', null, 'Punto de encuentro:'), HER.nt('b', ' ' + x.e + ' · ' + x.s + ' (' + x.h + ')')],
            b: [
              'Llegué',
              () => {
                const L = SMT.lee(),
                  it = L.find((y) => y.id === x.id);
                if (it) {
                  it.ok = 1;
                  SMT.gr(L);
                }
              },
            ],
            go: () => SMT.abre(),
          },
        ];
      });
  },
  abre() {
    const li = h('div', { class: 'fzl' }),
      inpE = FZ.txt(60, 'Ej.: Estación Shibuya, Qianmen'),
      inpS = FZ.txt(24, 'Ej.: Salida B3'),
      inpP = FZ.txt(40, 'Ej.: Puerta Hachiko, andén 2'),
      inpR = FZ.txt(80, 'Ej.: Frente al café de la esquina'),
      inpF = FZ.fecha(FZ.hoy()),
      inpH = FZ.hora(''),
      btnG = h('button', { class: 'btn', type: 'submit' }, 'Guardar encuentro');
    const pin = () => {
      const L = SMT.lee();
      li.replaceChildren(
        ...(L.length
          ? L.map((x) => {
              const row = h('div', { class: 'fzi' + (x.ok ? ' he' : '') });
              const q = encodeURIComponent(x.e + ' ' + x.s + (x.p ? ' ' + x.p : ''));
              const cb = h('input', {
                type: 'checkbox',
                checked: x.ok ? '' : null,
                'aria-label': 'Completado',
                on: {
                  change: (e) => {
                    const M = SMT.lee(),
                      it = M.find((y) => y.id === x.id);
                    if (!it) return;
                    it.ok = e.target.checked ? 1 : 0;
                    SMT.gr(M);
                    ACM.hecho(row, it.ok);
                    pin();
                  },
                },
              });
              row.append(
                cb,
                HER.nt('i', '🚪'),
                h(
                  'div',
                  null,
                  HER.nt('b', x.e + ' · ' + x.s),
                  x.p || x.r ? HER.nt('small', [x.p, x.r].filter(Boolean).join(' · ')) : null,
                  x.h ? HER.nt('small', FZ.corta(x.f) + ' · ' + x.h) : null,
                ),
                h(
                  'a',
                  {
                    class: 'btn ghost sm',
                    href: 'https://www.google.com/maps/search/?api=1&query=' + q,
                    target: '_blank',
                    rel: 'noopener',
                  },
                  'Mapa',
                ),
                FZ.quita(() => {
                  ACM.borra(row, () => {
                    const prev = SMT.lee();
                    SMT.gr(prev.filter((y) => y.id !== x.id));
                    pin();
                    HER.deshacer('Punto borrado', () => {
                      SMT.gr(prev);
                      pin();
                    });
                  });
                }),
              );
              return row;
            })
          : [h('p', { class: 'm' }, 'Todavía no guardas ninguna salida de metro o punto de encuentro.')]),
      );
    };
    DZ.dia(
      'Salida de metro y punto de encuentro',
      h(
        'p',
        { class: 'm' },
        'Guarda la estación, la salida exacta, la puerta y la hora para encontrarte sin perderte.',
      ),
      FZ.form(
        () => {
          const e = inpE.value.trim(),
            s = inpS.value.trim();
          if (!e) {
            inpE.focus();
            toast('Escribe el nombre de la estación');
            return;
          }
          if (!s) {
            inpS.focus();
            toast('Escribe la salida exacta');
            return;
          }
          const L = SMT.lee();
          L.unshift({
            id: HER.id(),
            e,
            s,
            p: inpP.value.trim(),
            r: inpR.value.trim(),
            f: HER.esF(inpF.value) ? inpF.value : FZ.hoy(),
            h: AGE.RE.test(inpH.value) ? inpH.value : '',
            ok: 0,
          });
          if (SMT.gr(L)) {
            inpE.value = inpS.value = inpP.value = inpR.value = '';
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Estación de metro', inpE),
        FZ.campo('Salida exacta', inpS),
        FZ.campo('Puerta o andén (opcional)', inpP),
        FZ.campo('Referencia (opcional)', inpR),
        FZ.campo('Fecha', inpF),
        FZ.campo('Hora (opcional)', inpH),
        h('div', { class: 'fzw' }, btnG),
      ),
      li,
      FZ.nota('Si pones hora de encuentro, te avisamos 15 minutos antes.'),
    );
    pin();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarSMT() {
  /* ===== enganches: AVI, NTF.agenda, VJ.propias y deslizamiento de pestañas ===== */
  AVI.M.push(TXF, ACL, APP, VNT, PPV, PWB, ETL, SMT);
  Object.assign(NTF.A, {
    txf: () => TXF.abre(),
    acl: () => ACL.abre(),
    app: () => APP.abre(),
    vnt: () => VNT.abre(),
    smt: () => SMT.abre(),
  });
  {
    const ag0 = NTF.agenda;
    NTF.agenda = async (a, b) => {
      const o = await ag0(a, b),
        X = await AVI.viaje(),
        p = (g, k, t, i, n, x, f) => {
          if (t >= a && t <= b) o.push({ g, k: k + '|' + t, t, i, n, x: x || '', f, s: 0 });
        };
      /* 1. Tax-free: 24 h antes y día del regreso si hay boletas pendientes */
      try {
        const P = TXF.lee().filter((x) => !x.ok);
        if (P.length && X.fin) {
          p(
            'pla',
            'txf1',
            FZ.mom(mas1(X.fin, -1), '09:00'),
            '🧾',
            'Tienes boletas tax-free por cobrar',
            '🧾 ' + P.length,
            'txf',
          );
          p('pla', 'txf0', FZ.mom(X.fin, '08:00'), '🧾', 'Cobra tu tax-free en el aeropuerto', '🧾 ' + P.length, 'txf');
        }
      } catch (e) {}
      /* 2. Aduana Chile: día previo al regreso */
      try {
        const V = ACL.lee();
        if (X.fin && (DZ.casa() === 'CL' || V.obs || V.df || V.alc || V.tab || Object.keys(V.sag).length))
          p('via', 'acl', FZ.mom(mas1(X.fin, -1), '18:00'), '🛃', 'Revisa tu franquicia de Aduana y SAG', '', 'acl');
      } catch (e) {}
      /* 3. Apps antes de aterrizar: 7 y 2 días antes */
      try {
        if (HER.esF(PLAN.ini) && APP.faltan()) {
          [7, 2].forEach((d) =>
            p(
              'via',
              'app' + d,
              FZ.mom(mas1(PLAN.ini, -d), '10:00'),
              '📲',
              'Revisa tus apps y pagos antes de volar',
              '',
              'app',
            ),
          );
        }
      } catch (e) {}
      /* 4. Ventanas de reserva: 24 h y 1 h antes */
      try {
        VNT.lee()
          .filter((x) => !x.ok)
          .forEach((x) => {
            const t = FZ.mom(x.f, x.h);
            p('via', 'vnt24' + x.id, t - 864e5, '🎟️', 'Mañana abre reserva', x.t + ' · ' + x.h, 'vnt');
            p('via', 'vnt1' + x.id, t - 36e5, '🎟️', 'En una hora abre reserva', x.t + ' · ' + x.h, 'vnt');
          });
      } catch (e) {}
      /* 10. Salida de metro: 15 min antes */
      try {
        SMT.lee()
          .filter((x) => !x.ok && x.h)
          .forEach((x) => {
            const t = FZ.mom(x.f, x.h);
            p('tmp', 'smt' + x.id, t - 9e5, '🚪', 'Encuentro en 15 minutos', x.e + ' · ' + x.s, 'smt');
          });
      } catch (e) {}
      return o.sort((x, y) => x.t - y.t);
    };
  }
  VJ.propias.push(
    'atlas-taxfree',
    'atlas-aduana-cl',
    'atlas-apps-pais',
    'atlas-ventanas',
    'atlas-pasaporte-ven',
    'atlas-powerbanks',
    'atlas-tallas',
    'atlas-unidades',
    'atlas-etiqueta-local',
    'atlas-salida-metro',
  );
}
