import { MAN, byCode } from '../datos/paises';
import { openCountry } from '../nucleo/datos-pais';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MC } from '../nucleo/meses';
import { Caja, useVista } from '../nucleo/vista';
import { CF, CTY, filtraConf, masConf, openConf, pendientes, porConfirmar } from '../pantallas/confirmar';
import { LLN } from '../pantallas/cuando';
import { Chip, Enlace, Icono, Vacio } from './piezas';

const num = (n: number) => n.toLocaleString(IDM.loc),
  tema = Object.fromEntries(CTY),
  enGuia = (t) => LLN.some((x) => x[0] === t);

/* con mayúscula al empezar y, si el dato venía cortado, hasta la última palabra completa */
const recorta = (s) => {
  s = s[0] && !/^e(SIM|Visa)/.test(s) ? s[0].toUpperCase() + s.slice(1) : s;
  return s.length >= 259 ? s.slice(0, s.lastIndexOf(' ')) + '…' : s;
};

function Fila({ i }) {
  return (
    <article className="cfr">
      <div className="ck">
        {tema[i.t]}
        {i.s === 'sin' && <span>Sin dato</span>}
      </div>
      <div>
        <h4>{MC(i.n)}</h4>
        <p>{MC(recorta(i.why))}</p>
        {(i.ln.length > 0 || enGuia(i.t)) && (
          <div className="src">
            {i.ln.map((l, j) => (
              <Enlace key={j} a={l.u}>
                {MC(l.n.replace(/^(Airalo: eSIM de )([A-Z]{2})\b/, (_, a, b) => a + (byCode[b] ? byCode[b].name : b)))}
              </Enlace>
            ))}
            {enGuia(i.t) && (
              <button className="lnk" onClick={() => openCountry(i.c, 'cuando')}>
                Ver en la guía
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

/* «Por confirmar»: los datos sin fuente oficial, por tema, país y estado */
export function Confirmar() {
  useVista('confirmar');
  const { todos, vistos, limite } = porConfirmar,
    paises: { c: string; l: any[] }[] = [];
  vistos.slice(0, limite).forEach((i) => {
    const g = paises[paises.length - 1];
    if (g && g.c === i.c) g.l.push(i);
    else paises.push({ c: i.c, l: [i] });
  });
  const cuenta = (t) =>
    todos.filter((i) => (!t || i.t === t) && (!CF.c || i.c === CF.c) && (!CF.s || i.s === CF.s)).length;
  return (
    <section className="sec" id="s-confirmar">
      <h2>Por confirmar</h2>
      <p className="lead">
        Todo dato del Atlas que no es oficial, viene de una fuente secundaria, tiene fuentes que no coinciden o falta.
        Se arma solo desde los datos: cuando se corrige uno, sale de esta lista. <b>Nunca lo tomes como confirmado.</b>{' '}
        <Caja vista="confirmar" como="span" id="cfN">{`${num(vistos.length)} de ${num(todos.length)} datos`}</Caja>
      </p>
      <Caja vista="confirmar" id="cfSum">
        {[['', 'Todo'], ...CTY].map(([k, l]) => (
          <button key={k} className="cfk" aria-pressed={CF.t === k} onClick={() => filtraConf({ t: k })}>
            <b>{num(cuenta(k))}</b>
            {l}
          </button>
        ))}
      </Caja>
      <div className="filt">
        <Caja
          vista="confirmar"
          como="select"
          className="pillsel"
          id="cfC"
          aria-label="País"
          onChange={(e) => filtraConf({ c: e.target.value })}
        >
          <option value="">Todos los países</option>
          {MAN.slice()
            .sort((a, b) => IDM.ord(a, b))
            .map((m) => (
              <option key={m.code} value={m.code}>
                {m.name}
              </option>
            ))}
        </Caja>
        <Caja vista="confirmar" className="chips" id="cfS">
          {[
            ['', 'Todos'],
            ['conf', 'Sin confirmar'],
            ['sin', 'Sin dato'],
          ].map(([v, l]) => (
            <Chip key={v} activo={CF.s === v} alTocar={() => filtraConf({ s: v })}>
              {l}
            </Chip>
          ))}
        </Caja>
      </div>
      <Caja vista="confirmar" id="cfOut">
        {vistos.length ? (
          paises.map((g) => (
            <section key={g.c} className="cfg">
              <div className="cft">
                <h3>{byCode[g.c].name}</h3>
                <button className="lnk" onClick={() => openCountry(g.c, 'explorar')}>
                  Abrir país
                </button>
              </div>
              <div>
                {g.l.map((i, j) => (
                  <Fila key={j} i={i} />
                ))}
              </div>
            </section>
          ))
        ) : (
          <Vacio>Nada pendiente con estos filtros.</Vacio>
        )}
        {vistos.length > limite && (
          <button className="btn ghost" onClick={masConf}>
            {'Mostrar 100 más de ' + num(vistos.length - limite)}
          </button>
        )}
      </Caja>
    </section>
  );
}

/* contador de datos por confirmar del país: en la portada, en Comer y en Dormir */
export function PorConfirmar({ id, clase = 'cfmini', tipo = '' }: { id: string; clase?: string; tipo?: string }) {
  useVista('pendientes');
  const c = S.c,
    n = pendientes ? pendientes.filter((i) => i.c === c && (tipo ? i.t === tipo : i.t !== 'ubic')).length : 0;
  return (
    <Caja
      vista="pendientes"
      como="button"
      className={clase}
      id={id}
      type="button"
      hidden={!n}
      onClick={() => openConf(c, tipo)}
    >
      {n > 0 && (
        <>
          <Icono de="confirmar" />
          {n + ' por confirmar'}
        </>
      )}
    </Caja>
  );
}

/* enlace del pie: el total de todos los países */
export function VerPorConfirmar() {
  useVista('pendientes');
  return (
    <button className="lnk cfpie" id="cfPie" type="button" onClick={() => openConf('', '')}>
      {pendientes ? `Ver los ${num(pendientes.length)} datos por confirmar` : 'Ver los datos por confirmar'}
    </button>
  );
}
