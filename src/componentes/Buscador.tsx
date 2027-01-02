import { useState } from 'react';
import { MAN, REGS, byCode, regOf } from '../datos/paises';
import { RCOL, contOf } from '../nucleo/apariencia';
import { openCountry } from '../nucleo/datos-pais';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MC } from '../nucleo/meses';
import { TABS, go } from '../nucleo/navegacion';
import { Caja, useVista } from '../nucleo/vista';
import { MAXG, busqueda, gpClose, type Resultado } from '../pantallas/buscador';
import { Bandera, Chip } from './piezas';

const yCierra = (f: () => void) => () => {
  gpClose();
  f();
};

/* sin nada escrito: las secciones y todos los países por región */
function Inicio() {
  return (
    <>
      <p className="m" style={{ color: 'var(--mut)', margin: '10px 4px' }}>
        Busca países, lugares, restaurantes, hoteles, platos, rankings, la guía de llegada o lo que falta confirmar. O
        ve directo a una sección:
      </p>
      <div className="chips" style={{ margin: '8px 4px 14px' }}>
        {TABS.map((t) => (
          <button key={t[0]} className="chip" onClick={yCierra(() => go(t[0]))}>
            {t[1]}
          </button>
        ))}
      </div>
      {REGS.map((r) => (
        <div key={r} className="rl">
          <h3>
            <span className="regd" style={{ ['--l' as any]: RCOL[contOf(r)][0], ['--d' as any]: RCOL[contOf(r)][1] }} />
            {r}
          </h3>
          <div className="chips">
            {MAN.filter((m) => regOf(m) === r)
              .sort((a, b) => IDM.ord(a, b))
              .map((m) => (
                <Chip key={m.code} activo={m.code === S.c} alTocar={yCierra(() => openCountry(m.code))}>
                  <span className="bfn">
                    <Bandera pais={m.code} />
                    <span>{byCode[m.code].name}</span>
                  </span>
                </Chip>
              ))}
          </div>
        </div>
      ))}
    </>
  );
}

function Fila({ r }: { r: Resultado }) {
  return (
    <button className="gpi" onClick={yCierra(r.ir)}>
      <b className={r.clase} data-nt={r.traducido ? '' : undefined}>
        {r.pais && <Bandera pais={r.pais} />}
        {r.traducido ? r.n : MC(r.n)}
      </b>
      <small>{MC(r.d)}</small>
    </button>
  );
}

function Grupo({ titulo, lista, fila }: (typeof busqueda)['grupos'][number]) {
  const [todos, ponTodos] = useState(false);
  return (
    <>
      <h3>{`${titulo} · ${lista.length}`}</h3>
      <div>
        {(todos ? lista : lista.slice(0, MAXG)).map((x, i) => (
          <Fila key={i} r={fila(x)} />
        ))}
        {lista.length > MAXG && !todos && (
          <button className="btn ghost sm" style={{ margin: '6px 4px' }} onClick={() => ponTodos(true)}>
            {'Ver los ' + lista.length}
          </button>
        )}
      </div>
    </>
  );
}

/* Buscador de todo el Atlas */
export function Buscador() {
  useVista('buscador');
  return (
    <div className="gp" id="gp" hidden role="dialog" aria-modal="true" aria-label="Buscar en el Atlas">
      <div className="gpin">
        <div className="gph">
          <input
            id="gpq"
            type="search"
            placeholder="Buscar lugar, restaurante, hotel, ranking…"
            aria-label="Buscar en todo el Atlas"
            autoComplete="off"
          />
          <button className="iconbtn" id="gpx" aria-label="Cerrar">
            ×
          </button>
        </div>
        <Caja vista="buscador" className="gpr" id="gpr">
          {busqueda.inicio && <Inicio />}
          {busqueda.aviso && (
            <div className="empty" style={{ marginTop: '14px' }}>
              {busqueda.aviso}
            </div>
          )}
          {busqueda.grupos.map((g) => (
            <Grupo key={g.titulo} {...g} />
          ))}
        </Caja>
      </div>
    </div>
  );
}
