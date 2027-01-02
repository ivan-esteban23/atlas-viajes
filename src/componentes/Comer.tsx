import { maps } from '../nucleo/enlaces';
import { D, LVN, S } from '../nucleo/estado';
import { MC } from '../nucleo/meses';
import { Caja, useVista } from '../nucleo/vista';
import { renderComer } from '../pantallas/comer';
import { PorConfirmar } from './Confirmar';
import { Chip, Enlace, Vacio } from './piezas';

/* «Comer»: restaurantes por nivel, platos, especialidades y mercados de noche */
export function Comer() {
  useVista('comer');
  const restaurantes = D ? D.rest.filter((r) => r.lv === S.cLv) : [],
    [, , platos, ciudades, noche] = D ? D.food : [0, 0, [], [], []];
  return (
    <section className="sec" id="s-comer">
      <h3 className="sub" style={{ marginTop: '0' }}>
        Restaurantes
      </h3>
      <div className="filt">
        <Caja vista="comer" className="chips" id="comerLv">
          {LVN.map((l, i) => (
            <Chip
              key={l}
              activo={S.cLv === i}
              alTocar={() => {
                S.cLv = i;
                renderComer();
              }}
            >
              {l}
            </Chip>
          ))}
        </Caja>
        <PorConfirmar id="cfComer" tipo="restaurante" />
      </div>
      <Caja vista="comer" id="restOut">
        {restaurantes.length ? (
          restaurantes.map((r, i) => (
            <article key={i} className="box plato">
              <div className="pl1">
                <h3>{MC(r.n)}</h3>
                {r.p && <span className="pr">{MC(r.p.replace(/ por persona/, ''))}</span>}
              </div>
              <div className="m">{MC(r.z)}</div>
              <p>{MC(r.d)}</p>
              <Enlace a={maps(r.q)}>Google Maps</Enlace>
            </article>
          ))
        ) : (
          <Vacio>No hay restaurantes de este nivel.</Vacio>
        )}
      </Caja>
      <h3 className="sub">Qué probar</h3>
      <Caja vista="comer" id="platos" className={'platos' + (platos.some((x) => x[1]) ? '' : ' solo')}>
        {platos.map((x, i) => (
          <div key={i} className="box">
            <h3>{MC(x[0])}</h3>
            {x[1] && <p>{MC(x[1])}</p>}
          </div>
        ))}
      </Caja>
      <h3 className="sub" style={{ display: ciudades.length ? undefined : 'none' }}>
        La especialidad de cada ciudad
      </h3>
      <Caja vista="comer" id="porCiudad">
        {ciudades.map((x, i) => (
          <div key={i} className="box">
            <div className="cy">{MC(x[0])}</div>
            <div>
              <h3>{MC(x[1])}</h3>
              <p>{MC(x[2])}</p>
            </div>
            <Enlace a={maps(x[1] + ' ' + x[0])}>Google Maps</Enlace>
          </div>
        ))}
      </Caja>
      <div className="noche" id="nocheB" style={{ display: noche.length ? undefined : 'none' }}>
        <h3 className="sub">Mercados y calles de noche</h3>
        <Caja vista="comer" id="noche">
          {noche.map((x, i) => (
            <div key={i} className="box">
              <div className="m">{MC(x[1])}</div>
              <h3>{MC(x[0])}</h3>
              <p>{MC(x[2])}</p>
              <Enlace a={maps(x[0] + ' ' + x[1])}>Google Maps</Enlace>
            </div>
          ))}
        </Caja>
      </div>
    </section>
  );
}
