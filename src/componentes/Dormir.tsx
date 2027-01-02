import { setLv } from '../nucleo/apariencia';
import { maps } from '../nucleo/enlaces';
import { D, LVN, S } from '../nucleo/estado';
import { MC } from '../nucleo/meses';
import { clp, usd } from '../nucleo/moneda';
import { Caja, useVista } from '../nucleo/vista';
import { DO, leerA, renderDormir } from '../pantallas/dormir';
import { PorConfirmar } from './Confirmar';
import { Chip, Enlace, Vacio } from './piezas';

const estrellas = (n: number | string) => (+n === 1 ? ' estrella' : ' estrellas');

function Filtro({ nombre, campo, opciones }: { nombre: string; campo: 'c' | 'o'; opciones: [string, string][] }) {
  return (
    <select
      className="pillsel"
      aria-label={nombre}
      defaultValue={DO[campo]}
      onChange={(e) => {
        DO[campo] = e.target.value;
        renderDormir();
      }}
    >
      {opciones.map(([v, n]) => (
        <option key={v} value={v}>
          {MC(n)}
        </option>
      ))}
    </select>
  );
}

function Alojamiento({ a }) {
  const q = leerA(a),
    detalles = [a.b && ['Baño', a.b], ['Comidas', a.m], a.s && ['Fuente', a.s]].filter((x) => x && x[1]);
  return (
    <article className="box hot">
      <div className="ht">
        <div>
          <h3>{MC(a.n)}</h3>
          <div className="m">{MC(a.z)}</div>
        </div>
        {q.n && (
          <div className="nota10" aria-label={`Nota ${q.n} de 10`}>
            <b>{q.n.includes(',') || q.n === '10' ? q.n : q.n + ',0'}</b>
            {q.o && <small>{q.o + ' opiniones'}</small>}
          </div>
        )}
      </div>
      <p>
        {MC(
          q.x
            ? q.t + (q.e ? ' de ' + q.e + estrellas(q.e) : '')
            : a.d
                .replace(/[;,]?\s*nota [\d,]+ \([\d.]+ opini[oó]n(es)?\)/, '')
                .replace(/(\d)★/g, (m, x) => x + estrellas(x)),
        )}
      </p>
      {a.nt && !a.z.toLowerCase().includes(a.nt.toLowerCase()) && <p className="nt">{MC(a.nt)}</p>}
      <div className="hp2">
        <strong>{clp(a.p)}</strong>
        <span>{usd(a.p) + ' la noche, 2 adultos'}</span>
      </div>
      <details>
        <summary>Baño, comidas y fuente</summary>
        <dl>{detalles.flatMap(([x, y]) => [<dt key={x}>{x}</dt>, <dd key={x + '-'}>{MC(y)}</dd>])}</dl>
      </details>
      <div className="links">
        <Enlace a={a.u} clase="btn sm">
          {/booking\.com/.test(a.u) ? 'Ver en Booking' : 'Ver fuente'}
        </Enlace>
        <Enlace a={maps(a.n + ' ' + a.z)} clase="btn ghost sm">
          Google Maps
        </Enlace>
      </div>
    </article>
  );
}

/* «Dormir»: alojamientos por tipo y nivel, con orden y filtro de ciudad */
export function Dormir() {
  useVista('dormir');
  const tipos = D ? D.meta.dorm : [],
    reglas = D?.reglas[S.dTipo],
    todos = D ? D.aloj.filter((a) => a.k === S.dTipo && a.lv === S.lv) : [],
    zonas = [...new Set<string>(todos.map((a) => a.z))],
    nota = (a) => parseFloat((leerA(a).n || '0').replace(',', '.')),
    lista = todos.filter((a) => !DO.c || a.z === DO.c).sort((a, b) => (DO.o === 'n' ? nota(b) - nota(a) : a.p - b.p));
  return (
    <section className="sec" id="s-dormir">
      <div className="filt">
        <Caja vista="dormir" className="chips" id="dormTipo" style={{ display: tipos.length > 1 ? undefined : 'none' }}>
          {tipos.map(([k, l]) => (
            <Chip
              key={k}
              activo={S.dTipo === k}
              alTocar={() => {
                S.dTipo = k;
                DO.c = '';
                renderDormir();
              }}
            >
              {MC(l)}
            </Chip>
          ))}
        </Caja>
        <Caja vista="dormir" className="chips" id="dormLv">
          {LVN.map((l, i) => (
            <Chip key={l} activo={S.lv === i} alTocar={() => setLv(i)}>
              {l}
            </Chip>
          ))}
        </Caja>
        <Caja vista="dormir" className="chips" id="dormF">
          {zonas.length > 2 && (
            <Filtro
              nombre="Ciudad"
              campo="c"
              opciones={[['', 'Todas las ciudades'], ...zonas.map((z) => [z, z] as [string, string])]}
            />
          )}
          {todos.length > 2 && (
            <Filtro
              nombre="Orden"
              campo="o"
              opciones={[
                ['p', 'Menor precio'],
                ['n', 'Mejor nota'],
              ]}
            />
          )}
        </Caja>
        <PorConfirmar id="cfDormir" tipo="alojamiento" />
      </div>
      <Caja vista="dormir" como="details" className="reglas" id="dormReglas">
        {reglas && (
          <>
            <summary>{MC(reglas.t.replace(/ \(rangos.*/, '') + ': cómo reservar y qué esperar')}</summary>
            <ul>
              {reglas.l.map((x, i) => (
                <li key={i}>{MC(x)}</li>
              ))}
            </ul>
          </>
        )}
      </Caja>
      <Caja vista="dormir" className="grid2" id="dormOut">
        {lista.length ? (
          lista.map((a, i) => <Alojamiento key={i} a={a} />)
        ) : (
          <Vacio>No hay alojamientos de este tipo en este nivel.</Vacio>
        )}
      </Caja>
    </section>
  );
}
