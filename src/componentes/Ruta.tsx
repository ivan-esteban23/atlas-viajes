import { ph } from '../nucleo/datos-pais';
import { setLv } from '../nucleo/apariencia';
import { maps } from '../nucleo/enlaces';
import { D, LVN, S } from '../nucleo/estado';
import { MC } from '../nucleo/meses';
import { clp, usd } from '../nucleo/moneda';
import { Caja, useVista } from '../nucleo/vista';
import { openSheet } from '../pantallas/ficha';
import { ciudades, fotosRuta } from '../pantallas/ruta';
import { Enlace, Icono } from './piezas';

/* los tres niveles de gasto, con lo que incluye cada uno */
function Niveles() {
  return (
    <div className="nv3" role="group" aria-label="Nivel de presupuesto">
      {LVN.map((l, i) => (
        <button key={l} aria-pressed={S.lv === i} onClick={() => setLv(i)}>
          <span className="nl">{l}</span>
          <strong>{clp(D.dia[i])}</strong>
          <small>{'por persona al día, ' + usd(D.dia[i])}</small>
          <span className="nd">
            <Icono de="dormir" />
            {MC(D.hotel[i])}
          </span>
          <span className="nd">
            <Icono de="comer" />
            {MC(D.comer[i])}
          </span>
        </button>
      ))}
    </div>
  );
}

function Dia({ j, foto }: { j: number; foto: any }) {
  const d = D.itin[j];
  return (
    <article className={'day' + (foto ? ' f' : '')}>
      <div className="n" aria-hidden="true">
        {String(j + 1)}
      </div>
      <div className="b">
        <p>{MC(d.t)}</p>
        <div className="pl">
          {d.q.map((s, i) => (
            <Enlace key={i} a={maps(s)} clase="">
              {MC((D.places.find((p) => p.q === s) || { n: s }).n)}
            </Enlace>
          ))}
        </div>
      </div>
      {foto && (
        <button
          className="dph"
          aria-label={MC('Abrir ' + foto.n)}
          style={{ backgroundImage: `url("${ph(foto).f}")` }}
          onClick={() => openSheet(foto.id)}
        >
          <span>{MC(foto.n)}</span>
        </button>
      )}
    </article>
  );
}

/* «Ruta»: el itinerario sugerido, agrupado por parada */
export function Ruta() {
  useVista('ruta');
  const n = D?.itin.length,
    per = D?.dia[S.lv],
    paradas = D ? ciudades() : [],
    fotos = D ? fotosRuta() : [];
  return (
    <section className="sec" id="s-ruta">
      <Caja vista="ruta" id="rutaRes">
        {D && (
          <>
            <Niveles />
            <p className="nota">
              {`En pareja, los ${n} días suman ${clp(per * n * 2)} entre los dos. Viajando solo, ${clp((per + D.solo[S.lv]) * n)}. No incluye vuelos largos. Son estimaciones.`}
            </p>
            {paradas.length > 1 && (
              <div className="tira" aria-label="Paradas de la ruta">
                {paradas.map((g, i) => (
                  <button
                    key={i}
                    style={{ flexGrow: g.d.length }}
                    onClick={() =>
                      document.getElementById('par' + i).scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                  >
                    <b>{MC(g.c)}</b>
                    <small>{g.d.length + (g.d.length === 1 ? ' día' : ' días')}</small>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </Caja>
      <div className="mapbox mruta" id="rutaMapa" />
      <Caja vista="ruta" className="tl" id="tl">
        {paradas.map((g, i) => (
          <section key={i} className="par" id={'par' + i}>
            <div className="pt">
              <h3>{MC(g.c)}</h3>
              <p>{g.d.length === 1 ? `Día ${g.d[0] + 1}` : `Días ${g.d[0] + 1} a ${g.d[g.d.length - 1] + 1}`}</p>
            </div>
            <div className="pd">
              {g.d.map((j) => (
                <Dia key={j} j={j} foto={fotos[j]} />
              ))}
            </div>
          </section>
        ))}
      </Caja>
    </section>
  );
}
