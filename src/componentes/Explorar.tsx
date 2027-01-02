import { S, SN, PL } from '../nucleo/estado';
import { Caja, useVista } from '../nucleo/vista';
import { GRUPOS_ALL, ponEstacion, ponGrupo, visibles } from '../pantallas/explorar';
import { Chip, Tarjeta, Vacio } from './piezas';

/* «Explorar»: los lugares del país con sus filtros, en lista o en mapa */
export function Explorar() {
  useVista('explorar');
  const L = visibles;
  return (
    <section className="sec" id="s-explorar">
      <h2>Explorar</h2>
      <p className="lead">Toca un lugar para ver precios, horarios y enlaces. La estrella lo guarda en Mi viaje.</p>
      <div className="search">
        <svg viewBox="0 0 24 24" className="ic" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input id="q" type="search" placeholder="Buscar lugar, ciudad o tipo…" aria-label="Buscar" />
      </div>
      <Caja vista="explorar" className="chips" id="fGrupo" role="group" aria-label="Tipo">
        <Chip activo={!S.grupo} alTocar={() => ponGrupo('')}>
          Todo
        </Chip>
        {GRUPOS_ALL.filter((g) => PL?.some((p) => p.g === g)).map((g) => (
          <Chip key={g} activo={S.grupo === g} alTocar={() => ponGrupo(S.grupo === g ? '' : g)}>
            {g}
          </Chip>
        ))}
      </Caja>
      <Caja vista="explorar" className="chips" id="fEst" role="group" aria-label="Estación">
        <Chip activo={!S.est} alTocar={() => ponEstacion('')}>
          Cualquier estación
        </Chip>
        {Object.entries(SN).map(([k, l]) => (
          <Chip key={k} activo={S.est === k} alTocar={() => ponEstacion(S.est === k ? '' : k)}>
            {l}
          </Chip>
        ))}
      </Caja>
      <div className="vt" id="vt">
        <button className="chip" data-v="lista" aria-pressed="true">
          Lista
        </button>
        <button className="chip" data-v="mapa" aria-pressed="false">
          Mapa
        </button>
      </div>
      <Caja vista="explorar" className="count" id="count">
        {L.length + (L.length === 1 ? ' lugar' : ' lugares')}
      </Caja>
      <div className="split" id="split" data-v="lista">
        <Caja vista="explorar" className="cards" id="cards">
          {L.length ? (
            L.map((p, i) => (
              <Tarjeta key={p.id} p={p} grande={i % 5 === 0 || (i === L.length - 1 && (i % 5) % 2 === 1)} />
            ))
          ) : (
            <Vacio>Nada coincide. Quita algún filtro.</Vacio>
          )}
        </Caja>
        <div className="mapbox" id="mapBox" />
      </div>
    </section>
  );
}
