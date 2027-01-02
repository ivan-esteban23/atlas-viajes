import { useEffect, useState, type ReactNode } from 'react';
import { byCode } from '../datos/paises';
import { getG, kmd } from '../nucleo/datos-pais';
import { D, LVN, S } from '../nucleo/estado';
import { MC, mejorEpoca } from '../nucleo/meses';
import { MON, clp, usd } from '../nucleo/moneda';
import { IDM } from '../nucleo/idiomas';
import { clean } from '../nucleo/texto';
import { useVista } from '../nucleo/vista';
import { MNO } from '../viaje/a-mano';
import { PTE } from '../viaje/tu-pasaporte';
import { TRS } from '../viaje/traslados';

/* Visa para un pasaporte chileno y vuelo desde Santiago (estimado por distancia, como en Traslados) */
/* el resumen habla siempre de Chile, aunque el origen del resto del Atlas cambie con el idioma */
const SANTIAGO = [-33.39, -70.79];

type Llegada = { visa: null | { k: number; t: string }; vuelo: null | { km: number; h: number } };

async function leeLlegada(c: string): Promise<Llegada> {
  const [G] = await Promise.all([getG(), MNO.lee().catch(() => null), TRS.lee().catch(() => null)]);
  const v = (G[c] || {}).visa;
  const visa = PTE.c() === 'CL' && v && v.k != null ? { k: v.k as number, t: v.t as string } : null;
  let vuelo = null;
  const o = MNO.J && MNO.J[c];
  if (o && c !== 'CL' && TRS.J) {
    const r = TRS.op({ c: 'CL', lat: SANTIAGO[0], lng: SANTIAGO[1] }, { c, lat: o.la, lng: o.lo });
    const a = r.O.find((x) => x.k === 'avion');
    vuelo = a ? { km: Math.round(kmd(SANTIAGO, [o.la, o.lo]) / 100) * 100, h: Math.round(a.ho) } : null;
  }
  return { visa, vuelo };
}

/* primera frase del detalle de la visa, sin etiquetas */
const corto = (t: string) =>
  clean(t)
    .replace(/<[^>]+>/g, '')
    .split(/(?<=\.)\s/)[0]
    .replace(/\.$/, '');

const VISA = ['Sin visa', 'Permiso en línea o al llegar', 'Visa antes de viajar'];

/* Resumen de un vistazo, arriba de «Explorar»: mejor época, gasto por día, visa y vuelo desde Chile */
export function ResumenPais() {
  useVista('portada');
  const c = S.c,
    [ll, ponLl] = useState<{ c: string; d: Llegada } | null>(null);
  useEffect(() => {
    let vivo = true;
    leeLlegada(c)
      .then((d) => vivo && ponLl({ c, d }))
      .catch(() => {});
    return () => void (vivo = false);
  }, [c]);
  if (!D || !D.meta) return null;
  const [mejor, nota] = mejorEpoca(),
    per = D.dia[S.lv],
    d = ll && ll.c === c ? ll.d : null,
    esCasa = c === 'CL';
  const celdas: [string, ReactNode, ReactNode][] = [
    ['Mejor época', MC(mejor), MC(nota)],
    ['Gasto por día', clp(MON.mil(per)), usd(per) + ', nivel ' + LVN[S.lv]],
    [
      'Visa con pasaporte chileno',
      d?.visa ? VISA[d.visa.k] : d && 'Revísala en el sitio oficial',
      /* el detalle viene escrito en español: en inglés se deja solo la categoría */
      d?.visa && IDM.l === 'es' ? corto(d.visa.t) : '',
    ],
    [
      'Vuelo desde Santiago',
      esCasa ? 'Tu país' : d?.vuelo ? `≈ ${d.vuelo.h} h` : d && '—',
      d?.vuelo ? `${d.vuelo.km.toLocaleString('es-CL')} km, con escalas, estimado` : '',
    ],
  ];
  return (
    <dl className="rp" aria-label={`${byCode[c]?.name || ''}: resumen`}>
      {celdas.map(([que, valor, sub]) => (
        <div key={que}>
          <dt>{que}</dt>
          <dd>{valor || '…'}</dd>
          {sub ? <small>{sub}</small> : null}
        </div>
      ))}
    </dl>
  );
}
