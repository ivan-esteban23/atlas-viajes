import { AMB } from '../animaciones/ambiente';
import { ph } from '../nucleo/datos-pais';
import { maps } from '../nucleo/enlaces';
import { D, PL } from '../nucleo/estado';
import { MC, MES } from '../nucleo/meses';
import { Caja, useVista } from '../nucleo/vista';
import { antes, verEst } from '../pantallas/cuando';
import { openSheet } from '../pantallas/ficha';
import { Llegada } from './Llegada';
import { Acordeon, Enlace, Html, Vacio } from './piezas';

/* un botón por mes, con la altura según cuántos lugares están en su mejor época */
function Meses() {
  const mx = Math.max(1, ...AMB.mes.map((x) => (x ? x.n : 0)));
  return AMB.mes.map((x, i) => {
    const parte = x ? x.n / mx : 0;
    return (
      <button
        key={i}
        className={x && x.n >= mx * 0.85 ? 'top' : ''}
        aria-label={`${MES[i]}: ${x ? x.n : 0} lugares en su mejor época`}
        onClick={() => AMB.pon(i)}
      >
        <b>{x ? String(x.n) : ''}</b>
        <i style={{ height: Math.round(parte * 110 + 6) + 'px', ['--p' as any]: Math.round(parte * 100) + '%' }} />
        <span>{MES[i]}</span>
      </button>
    );
  });
}

/* las cuatro estaciones, cada una con una foto distinta */
function Estaciones() {
  const usadas = new Set(),
    buenas = (p) => Object.values<number>(p.est).filter((v) => v >= 3).length;
  return D.est.map((s) => {
    const mejores = PL.filter((p) => p.est[s.k] >= 3).sort((a, b) => buenas(a) - buenas(b)),
      libre = (p) => ph(p) && !usadas.has(p.id),
      f = mejores.find(libre) || PL.find(libre);
    if (f) usadas.add(f.id);
    return (
      <article key={s.k} className="box est">
        {f && (
          <button
            className="ef"
            style={{ backgroundImage: `url("${ph(f).f}")` }}
            aria-label={MC('Abrir ' + f.n)}
            onClick={() => openSheet(f.id)}
          >
            <span>{MC(f.n)}</span>
          </button>
        )}
        <div className="eb">
          <h3>{MC(s.n)}</h3>
          <div className="m">{MC(s.m)}</div>
          <p>{MC(s.j[1])}</p>
          {mejores.length > 0 && (
            <button className="lnk" onClick={() => verEst(s.k)}>
              {mejores.length === 1
                ? 'Ver 1 lugar en su mejor época'
                : `Ver ${mejores.length} lugares en su mejor época`}
            </button>
          )}
        </div>
      </article>
    );
  });
}

function MasVisitados() {
  const r = D?.rank,
    num = (x) => parseFloat(String(x).replace(/\./g, '').replace(',', '.')) || 0,
    M = r ? Math.max(...r[3].map((x) => num(x[1]))) : 1,
    ver = r ? undefined : 'none';
  return (
    <>
      <h3 className="sub" id="rankT" style={{ display: ver }}>
        {r ? 'Los destinos más visitados' : ''}
      </h3>
      <Caja vista="cuando" como="p" className="m" id="rankN" style={{ color: 'var(--mut)', display: ver }}>
        {r && (
          <>
            {MC(r[1] + ' ')}
            <Enlace a={r[2]}>Fuente</Enlace>
          </>
        )}
      </Caja>
      <Caja vista="cuando" id="rankOut" style={{ display: ver }}>
        {r?.[3].map((x, i) => (
          <div key={i} className="box rb">
            <span className="rn">{String(i + 1)}</span>
            <div>
              <h3>{MC(x[0])}</h3>
              <p>{MC(x[2])}</p>
            </div>
            <div className="bar">
              <i style={{ width: Math.max(2, (num(x[1]) / M) * 100) + '%' }} />
            </div>
            <b>{MC(x[1])}</b>
            <Enlace a={maps(x[3] + ' Japan')}>Google Maps</Enlace>
          </div>
        ))}
      </Caja>
    </>
  );
}

/* consejos del país o de la región, y guías de otras webs */
function AntesDeViajar() {
  useVista('antes');
  return (
    <>
      <h3 className="sub" id="antesT" style={{ display: antes.oculto ? 'none' : undefined }}>
        {MC(antes.titulo)}
      </h3>
      <Caja vista="antes" className="grid2 antes" id="antesOut">
        {antes.falla && <Vacio>No se pudo cargar esta parte.</Vacio>}
        {antes.partes.map((x, i) => (
          <Acordeon key={i} titulo={x.titulo} abierto={x.abierto}>
            {x.html != null ? (
              <Html de={x.html} />
            ) : (
              <ul>
                {x.lista.map((t, j) =>
                  x.traducida ? (
                    <li key={j} data-nt="">
                      {t}
                    </li>
                  ) : (
                    <li key={j}>{MC(t)}</li>
                  ),
                )}
              </ul>
            )}
          </Acordeon>
        ))}
      </Caja>
    </>
  );
}

function Guias() {
  useVista('antes');
  return (
    <Caja vista="antes" id="guiaOut">
      {antes.guias.map(([titulo, tipo, precio, url, detalle], i) => (
        <Enlace key={i} a={url} clase="box gf">
          <div>
            <h3>{MC(titulo)}</h3>
            <p>{MC(detalle)}</p>
          </div>
          <div className="m">
            <b>{MC(precio)}</b>
            {tipo === precio ? null : MC(tipo)}
          </div>
        </Enlace>
      ))}
    </Caja>
  );
}

/* «Cuándo»: meses, estaciones, guía de llegada y consejos */
export function Cuando() {
  useVista('cuando');
  return (
    <section className="sec" id="s-cuando">
      <h3 className="sub" style={{ marginTop: '0' }}>
        Mes a mes
      </h3>
      <p className="m" style={{ color: 'var(--mut)' }}>
        Toca un mes para ver cómo es. El número indica cuántos lugares están en su mejor época. Es una recomendación
        editorial de temporada, no un pronóstico del tiempo. <span id="estLead" />
      </p>
      <Caja vista="cuando" className="anio" id="anio">
        <Meses />
      </Caja>
      <Caja vista="cuando" id="estOut">
        <Estaciones />
      </Caja>
      <Llegada />
      <AntesDeViajar />
      <MasVisitados />
      <h3 className="sub">Guías en otras webs</h3>
      <p className="m" style={{ color: 'var(--mut)' }}>
        Los precios de los planes pagados cambian; revísalos en cada sitio antes de comprar.
      </p>
      <Guias />
    </section>
  );
}
