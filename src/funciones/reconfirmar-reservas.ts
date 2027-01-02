import { ACM7 } from '../animaciones/copiloto-8';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { PLAN } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { R4 } from '../viaje/ayudas-ronda-4';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { BUS } from '../viaje/buscar-reservar';
import { CTO } from '../viaje/contactos';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HRR } from '../viaje/horario-del-dia';
import { PAG } from '../viaje/pagos-y-plazos';
import { RSV } from '../viaje/reservas';

/* 9. Reconfirmar reservas */
export const RCR = {
  k: 'r8-reconfirmar',
  D: [1, 2, 3, 7],
  Q: {
    hotel: 'Revisa fechas, huéspedes, hora de llegada y si ya está pagado.',
    tour: 'Revisa la hora, el punto de encuentro y qué incluye.',
    tren: 'Revisa la hora, la estación o terminal y el andén.',
    auto: 'Revisa la hora y el lugar de retiro, y qué documentos piden.',
    comida: 'Revisa la hora y la cantidad de personas.',
    otro: 'Revisa la fecha, la hora y el lugar.',
  },
  K: { hotel: 'hotel', tour: 'guia', tren: 'chofer', auto: 'chofer' },
  key: (r) => (r.id + '|' + r.f + '|' + r.h + '|' + R8.hu([r.t, r.f2, r.cod, r.k])).slice(-190),
  lista(V = R5.lee(RCR.k)) {
    const hoy = FZ.hoy(),
      n = R5.ahora();
    return HER.lee('reservas')
      .L.filter((r) => RCR.Q[r.k] && (r.f > hoy || (r.f === hoy && (!r.h || HRR.min(r.h) > n))))
      .sort(RSV.ord)
      .map((r) => {
        const key = RCR.key(r),
          ok = !!V.ok[key];
        return {
          r,
          key,
          ok,
          d: FZ.entre(hoy, r.f),
          cambio: !ok && Object.keys(V.ok).some((k) => k.startsWith(r.id + '|')),
        };
      });
  },
  /* un contacto con el mismo nombre; si no, el único de ese tipo en ese país */
  contacto(r) {
    const C = CTO.lee().filter((c) => c.t),
      a = norm(r.t),
      m = C.find((c) => {
        const b = norm(c.n);
        return b.length > 3 && a.length > 3 && (a.includes(b) || b.includes(a));
      });
    if (m) return m;
    const L = C.filter((c) => c.k === RCR.K[r.k] && r.c && c.c === r.c);
    return L.length === 1 && r.k !== 'hotel' ? L[0] : null;
  },
  msj(r, en) {
    const f = (s) =>
        HER.fecha(s).toLocaleDateString(en ? 'en-GB' : 'es-CL', { day: 'numeric', month: 'long', year: 'numeric' }),
      p = Math.max(1, PLAN.pers || 1);
    return en
      ? `Hello, I have a booking for ${r.t} on ${f(r.f)}${r.f2 && r.k === 'hotel' ? ' to ' + f(r.f2) : ''}${r.h ? ' at ' + r.h : ''} for ${p} ${p === 1 ? 'person' : 'people'}${r.cod ? ' (booking code ' + r.cod + ')' : ''}. Could you please confirm that everything is in order? Thank you.`
      : `Hola, tengo una reserva de ${r.t} para el ${f(r.f)}${r.f2 && r.k === 'hotel' ? ' hasta el ' + f(r.f2) : ''}${r.h ? ' a las ' + r.h : ''}, para ${p} ${p === 1 ? 'persona' : 'personas'}${r.cod ? ' (código ' + r.cod + ')' : ''}. ¿Me pueden confirmar que todo está en orden? Gracias.`;
  },
  aviso() {
    const V = R5.lee(RCR.k),
      lim = R5.num(V.op.d, RCR.D, 2),
      L = RCR.lista(V).filter((o) => !o.ok && o.d <= lim && (o.d > 0 || R5.ahora() < 12 * 60));
    if (!L.length) return [];
    const o = L[0];
    return R8.av(
      'c',
      '☑️',
      o.d === 0
        ? 'Reconfirma tu reserva de hoy:'
        : o.d === 1
          ? 'Reconfirma tu reserva de mañana:'
          : 'Reconfirma tu próxima reserva:',
      R7.mas(L, (e) => e.r.t),
      () => RCR.abre(),
      L.length > 1 ? {} : { b: ['Confirmada', () => R7.marca(RCR.k, o.key, 1)] },
    );
  },
  abre() {
    let ult = '',
      todo = 0;
    return R8.abre(
      'Reconfirmar reservas',
      'Revisa tus próximas reservas con tiempo para arreglar cualquier error antes de llegar.',
      RCR.k,
      (P, pin, pon) => {
        const V = R5.lee(RCR.k),
          lim = R5.num(V.op.d, RCR.D, 2),
          en = V.op.en === 1 || V.op.en === 0 ? V.op.en : IDM.l === 'en' ? 1 : 0,
          A = RCR.lista(V);
        if (!A.length)
          return [
            R5.vacio(
              '☑️',
              'No hay reservas por reconfirmar',
              'Aquí aparecen tus próximas reservas de alojamiento, tours, transporte y restaurantes.',
              HER.btn('Abrir reservas', () => R5.ir('reservas'), 'sm'),
            ),
          ];
        const C = A.filter((o) => o.d <= Math.max(lim, 7)),
          L = todo || !C.length ? A : C,
          pri = L.find((o) => !o.ok) || L[0],
          G = PAG.lee().L;
        if (pri.r.c) pon(pri.r.c, pri.r.f);
        const out = [
          h(
            'div',
            { class: 'form' },
            FZ.campo(
              'Avisarme con',
              R7.sel(
                [
                  [1, '1 día antes'],
                  [2, '2 días antes'],
                  [3, '3 días antes'],
                  [7, '7 días antes'],
                ],
                lim,
                (v) => R7.aj(RCR.k, 'd', v, pin),
              ),
            ),
            FZ.campo(
              'Idioma del mensaje',
              R7.sel(
                [
                  [0, 'Español'],
                  [1, 'Inglés'],
                ],
                en,
                (v) => R7.aj(RCR.k, 'en', v, pin),
              ),
            ),
          ),
          h(
            'div',
            { class: 'r6cif' },
            R7.cif('Confirmadas', A.filter((o) => o.ok).length, 'bien'),
            R7.cif('Por reconfirmar', A.filter((o) => !o.ok).length),
          ),
          ...L.slice(0, 30).map((o) => {
            const r = o.r,
              x = P.Q.find((y) => y.f === r.f),
              c = r.c || (x && x.c) || P.c,
              ct = RCR.contacto(r),
              tel = ct ? CTO.tel(ct.t) : '',
              pg = G.filter((g) => g.r === r.id && PAG.vivo(g)),
              m = RCR.msj(r, en),
              e = o.ok
                ? R5.et('✓ Confirmada', 'bien r8sello')
                : o.cambio
                  ? R5.et('Cambió: reconfírmala', 'ojo')
                  : o.d <= lim
                    ? R5.et('Toca reconfirmar', 'ojo')
                    : null;
            if (o.ok && ult === o.key) ACM7.sella(e);
            return h(
              'div',
              { class: 'r5c' },
              h('div', { class: 'r5h' }, HER.nt('b', RSV.K[r.k][1] + ' ' + r.t), e),
              h(
                'div',
                { class: 'r5l' },
                R5.cuando(r.f) ? h('span', null, R5.cuando(r.f)) : null,
                HER.nt('b', FZ.corta(r.f) + (r.h ? ' · ' + r.h : '') + (r.f2 ? ' → ' + FZ.corta(r.f2) : '')),
              ),
              o.ok ? null : h('p', { class: 'm' }, RCR.Q[r.k]),
              r.cod ? R5.lin('Código:', r.cod) : o.ok ? null : R5.lin('Esta reserva no tiene código anotado.'),
              ...pg.map((g) =>
                h(
                  'div',
                  { class: 'r5l' },
                  h('span', null, PAG.K[g.k][0]),
                  HER.nt('b', FZ.corta(g.f) + (g.p && g.p.k > 0 ? ' · ' + R7.$(g.p.k) : '')),
                ),
              ),
              ct && !o.ok ? R5.lin('Contacto:', ct.n + ' · ' + ct.t) : null,
              h(
                'div',
                { class: 'links' },
                HER.btn(
                  o.ok ? 'Quitar marca' : 'Ya la confirmé',
                  () => {
                    ult = o.ok ? '' : o.key;
                    R7.marca(RCR.k, o.key, !o.ok, pin);
                  },
                  o.ok ? 'ghost sm' : 'sm',
                ),
                o.ok ? null : HER.btn('Copiar mensaje', () => R8.copia(m), 'ghost sm'),
                tel && !o.ok ? h('a', { class: 'btn ghost sm', href: 'tel:' + tel }, 'Llamar') : null,
                !o.ok && /^\+\d{8,}/.test(tel)
                  ? BUS.ir('WhatsApp', 'https://wa.me/' + tel.slice(1) + '?text=' + encodeURIComponent(m), ' ghost')
                  : null,
                r.cod && !o.ok ? HER.btn('Copiar código', () => RSV.copia(r.cod), 'ghost sm') : null,
                R4.mapa(r.t + ', ' + IDM.nom(c)),
              ),
            );
          }),
          !todo && C.length && A.length > C.length
            ? h(
                'div',
                { class: 'links' },
                HER.btn(
                  'Mostrar también las siguientes',
                  () => {
                    todo = 1;
                    pin();
                  },
                  'ghost sm',
                ),
              )
            : null,
          h(
            'div',
            { class: 'links' },
            HER.btn('Contactos del viaje', () => CTO.abre(), 'ghost sm'),
          ),
        ];
        ult = '';
        return out;
      },
      {
        libre: 1,
        n: [
          R5.fuente(
            'HeyVacay: How to confirm your hotel reservation',
            'https://blog.heyvacay.co/blog/confirm-hotel-reservation',
          ),
          FZ.nota(
            'Es una recomendación general, no una exigencia. Confirma por el canal que indique tu reserva. Si cambias la fecha, la hora o el código, vuelve a quedar pendiente. Los vuelos se revisan en Check-in del vuelo.',
          ),
        ],
      },
    );
  },
};
