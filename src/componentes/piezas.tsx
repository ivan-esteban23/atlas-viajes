import type { ReactNode } from 'react';
import { ICO } from '../datos/iconos';
import { ph } from '../nucleo/datos-pais';
import { D, S } from '../nucleo/estado';
import { MC, MCH, epoca } from '../nucleo/meses';
import { toggleFav } from '../nucleo/plan';
import { KANJI } from '../nucleo/texto';
import { openSheet } from '../pantallas/ficha';
import { BAN } from '../viaje/banderas';

/* Piezas que se repiten en varias pantallas. Un texto con datos va en un solo nodo (una plantilla, no varios
   trozos seguidos): así lo reconoce el traductor al inglés. MC() escribe completos los meses abreviados. */

export function Icono({ de }: { de: string }) {
  return (
    <svg viewBox="0 0 24 24" className="ic" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICO[de] || '' }} />
  );
}

/* bandera de un país; todas vienen en una sola imagen (data/banderas.webp) */
export function Bandera({ pais }: { pais: string }) {
  const i = BAN.hay(pais);
  return i < 0 ? null : (
    <i
      className="ban"
      aria-hidden="true"
      style={{ backgroundPosition: `${BAN.p(i % 12, 12)}% ${BAN.p(Math.floor(i / 12), 13)}%` }}
    />
  );
}

export function Chip({ activo, alTocar, children }: { activo: boolean; alTocar: () => void; children: ReactNode }) {
  return (
    <button className="chip" aria-pressed={activo} onClick={alTocar}>
      {children}
    </button>
  );
}

/* enlace a otra web; siempre se abre en otra pestaña */
export function Enlace({ a, clase = 'lnk', children }: { a: string; clase?: string; children: ReactNode }) {
  return (
    <a className={clase || undefined} href={a} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

export function Vacio({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

/* texto con etiquetas que viene armado en los datos del Atlas */
export function Html({ de, clase }: { de: string; clase?: string }) {
  return <div className={clase} dangerouslySetInnerHTML={{ __html: MCH(de) }} />;
}

export function Acordeon({ titulo, abierto, children }: { titulo: string; abierto?: boolean; children: ReactNode }) {
  return (
    <details className="box ac" open={!!abierto}>
      <summary>
        <h3>{MC(titulo)}</h3>
      </summary>
      {children}
    </details>
  );
}

/* barra apilada con la parte de cada gasto */
export function Barra({ partes }: { partes: [string, number][] }) {
  const t = partes.reduce((a, r) => a + r[1], 0) || 1;
  return (
    <div className="apil" aria-hidden="true">
      {partes
        .filter((r) => r[1] > 0)
        .map((r, i) => (
          <i key={i} style={{ width: (r[1] / t) * 100 + '%' }} />
        ))}
    </div>
  );
}

function Estrella({ p }) {
  return (
    <button
      className="star"
      aria-pressed={S.favs.has(p.id)}
      aria-label={MC(`Guardar ${p.n} en Mi viaje`)}
      onClick={(e) => {
        const b = e.currentTarget;
        e.stopPropagation();
        toggleFav(p.id);
        /* el mapa también marca esta estrella, por eso se escribe en el botón */
        b.setAttribute('aria-pressed', String(S.favs.has(p.id)));
      }}
    >
      ★
    </button>
  );
}

const ARTICULO = /^(Isla|Lago|Valle|Parque|Castillo|Puente|Cala)\s+(de |del |de la )?/i;

/* tarjeta de un lugar en Explorar */
export function Tarjeta({ p, grande }: { p: any; grande?: boolean }) {
  const f = ph(p);
  return (
    <article className={grande ? 'card gr' : 'card'} data-id={p.id}>
      <div className={'ph ' + (f ? '' : 'k')} style={f ? { backgroundImage: `url("${f.f}")` } : undefined}>
        {!f && (
          <span className="kj">
            {D.meta.reg === 'Asia' || !D.meta.reg ? KANJI[p.cat] || '旅' : p.n.replace(ARTICULO, '')[0]}
          </span>
        )}
        <span className="tag">{MC(p.cat)}</span>
        <Estrella p={p} />
      </div>
      <button className="cb" onClick={() => openSheet(p.id)}>
        <h3>{MC(p.n)}</h3>
        <div className="m">{MC(p.city)}</div>
        <p>{MC(p.note || '')}</p>
        {p.unc.length > 0 && <span className="unc">Sin confirmar</span>}
        <div className="ep">{epoca(p)}</div>
      </button>
    </article>
  );
}
