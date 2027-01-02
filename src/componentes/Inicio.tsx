import { useEffect, useState } from 'react';
import { MAN, byCode } from '../datos/paises';
import { contOf } from '../nucleo/apariencia';
import { openCountry } from '../nucleo/datos-pais';
import { D, S } from '../nucleo/estado';
import { clp } from '../nucleo/moneda';
import { go } from '../nucleo/navegacion';
import { miniL } from '../nucleo/piezas';
import { PLAN } from '../nucleo/plan';
import { useVista } from '../nucleo/vista';
import { gpOpen } from '../pantallas/buscador';
import { Enlace, Icono } from './piezas';
import { Boton, Etiqueta } from './ui';

/* Destinos con que se abre la portada: se muestran los que existan */
const PARA_EMPEZAR = ['JP', 'IT', 'PE', 'NZ', 'MA', 'GR', 'TH', 'IS'];

/* Foto grande del país que está abierto; primero la liviana y, al llegar, la grande (data/H-XX.json) */
function useFondo() {
  const foto = D?.photos?.[D.meta.heroKey],
    [grande, ponGrande] = useState<{ c: string; f: string } | null>(null);
  useEffect(() => {
    const c = S.c;
    if (!D || (navigator as any).connection?.saveData) return;
    fetch('data/H-' + c + '.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.f && S.c === c && ponGrande({ c, f: j.f }))
      .catch(() => {});
  }, [S.c]);
  return { foto, url: grande && grande.c === S.c ? grande.f : foto?.f };
}

function Destinos() {
  const [fotos, ponFotos] = useState<Record<string, { f: string; d: number[] }>>({});
  const lista = PARA_EMPEZAR.map((c) => MAN.find((m) => m.code === c)).filter(Boolean);
  useEffect(() => {
    let vivo = true;
    [...new Set(lista.map((m) => contOf(m.reg)))].forEach((k) =>
      miniL(k).then((j) => vivo && ponFotos((a) => ({ ...a, ...j }))),
    );
    return () => void (vivo = false);
  }, []);
  return (
    <div className="ini-fila">
      {lista.map((m) => {
        const x = fotos[m.code];
        return (
          <button
            key={m.code}
            className="ui-foto ini-dest"
            style={x ? { backgroundImage: `url("${x.f}")` } : undefined}
            onClick={() => openCountry(m.code, 'explorar')}
          >
            <b>{m.name}</b>
            <small>{x ? clp(x.d[S.lv]) + ' al día' : m.n + ' lugares'}</small>
          </button>
        );
      })}
    </div>
  );
}

/* Portada: foto grande, buscador al centro y cuatro accesos */
export function Inicio() {
  useVista('portada');
  const { foto, url } = useFondo(),
    paises = MAN.length,
    lugares = MAN.reduce((a, m) => a + (m.n || 0), 0),
    enViaje = PLAN.order.length,
    accesos: [string, string, string, () => void][] = [
      ['explorar', 'Explorar', byCode[S.c]?.name || '', () => go('explorar')],
      [
        'viaje',
        'Mi viaje',
        enViaje ? `${enViaje} ${enViaje === 1 ? 'país' : 'países'}` : 'Arma tu plan',
        () => go('viaje'),
      ],
      ['rankings', 'Rankings', 'Islas, montañas, castillos…', () => go('rankings')],
      ['mundo', 'Mapa', 'Gira el globo', () => go('mundo')],
    ];
  return (
    <section className="sec" id="s-inicio">
      <div className="ini-hero" style={url ? { backgroundImage: `url("${url}")` } : undefined}>
        <div className="ini-txt">
          <Etiqueta>Atlas de viajes</Etiqueta>
          <h2>¿A dónde quieres ir?</h2>
          <p>{`${paises} destinos y ${lugares.toLocaleString('es-CL')} lugares con mapa, precios en pesos y un plan para tu viaje.`}</p>
          <button className="ini-busca" onClick={() => gpOpen()} aria-label="Buscar en todo el Atlas">
            <Icono de="buscar" />
            <span>Busca un país, una ciudad o un lugar</span>
            <kbd aria-hidden="true">/</kbd>
          </button>
        </div>
        <div className="ini-acc">
          {accesos.map(([k, t, sub, ir]) => (
            <button key={k} onClick={ir}>
              <Icono de={k} />
              <b>{t}</b>
              <small>{sub}</small>
            </button>
          ))}
        </div>
      </div>
      {foto?.f && (
        <div className="ini-cred">
          {`Foto: ${foto.a}, ${foto.l}, `}
          <Enlace a={foto.p} clase="">
            Wikimedia Commons
          </Enlace>
        </div>
      )}
      <div className="ini-cab">
        <h3>Destinos para empezar</h3>
        <Boton variante="suave" chico onClick={() => go('mundo')}>
          Ver todos
        </Boton>
      </div>
      <Destinos />
    </section>
  );
}
