import { useRef } from 'react';
import { store } from '../nucleo/almacen';
import { setLv } from '../nucleo/apariencia';
import { D, LVN, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MC } from '../nucleo/meses';
import { MON, clp, usd } from '../nucleo/moneda';
import { Caja, useVista } from '../nucleo/vista';
import { calcCostos, cuentas } from '../pantallas/costos';
import { Barra } from './piezas';

/* número con decimales: vuelo, imprevistos y tipo de cambio */
function Campo({
  id,
  nombre,
  valor,
  alCambiar,
}: {
  id: string;
  nombre: string;
  valor: number;
  alCambiar: (v: number) => void;
}) {
  return (
    <label className="field">
      {nombre}
      <input
        id={id}
        type="number"
        min="0"
        step="any"
        inputMode="decimal"
        defaultValue={valor}
        onInput={(e) => {
          alCambiar(+e.currentTarget.value || 0);
          store.set('cost', S.cost);
          store.set('rates', S.rates);
          calcCostos();
        }}
      />
    </label>
  );
}

/* número entero con botones de menos y más: días y personas */
function Paso({
  id,
  nombre,
  valor,
  minimo,
  alCambiar,
}: {
  id: string;
  nombre: string;
  valor: number;
  minimo: number;
  alCambiar: (v: number) => void;
}) {
  const campo = useRef<HTMLInputElement>(null),
    actual = () => +campo.current.value || minimo;
  const pon = (n: number, escribiendo?: boolean) => {
    n = Math.max(minimo, Math.round(n));
    if (!escribiendo) campo.current.value = String(n);
    alCambiar(n);
    store.set('cost', S.cost);
    calcCostos();
  };
  return (
    <div className="field">
      <label htmlFor={id}>{nombre}</label>
      <div className="paso">
        <button type="button" aria-label={'Menos ' + nombre.toLowerCase()} onClick={() => pon(actual() - 1)}>
          −
        </button>
        <input
          ref={campo}
          id={id}
          type="number"
          min={String(minimo)}
          step="1"
          inputMode="numeric"
          defaultValue={valor}
          onInput={() => pon(actual(), true)}
        />
        <button type="button" aria-label={'Más ' + nombre.toLowerCase()} onClick={() => pon(actual() + 1)}>
          +
        </button>
      </div>
    </div>
  );
}

function Formulario() {
  const c = S.cost,
    local = D.meta.cur[0];
  return (
    <>
      <h3>Tu viaje</h3>
      <Paso id="cDias" nombre="Días" valor={c.dias} minimo={1} alCambiar={(v) => (c.dias = v)} />
      <Paso id="cPers" nombre="Personas" valor={c.pers} minimo={1} alCambiar={(v) => (c.pers = v)} />
      <Campo id="cVuelo" nombre="Vuelo por persona (US$)" valor={c.vuelo} alCambiar={(v) => (c.vuelo = v)} />
      <Campo id="cImp" nombre="Imprevistos (%)" valor={c.imp} alCambiar={(v) => (c.imp = v)} />
      <h3>Tipo de cambio</h3>
      <label className="field">
        Moneda
        <select id="cMon" className="monS" defaultValue={MON.c} onChange={(e) => MON.pon(e.target.value, e.target.id)}>
          {MON.T.map((t) => (
            <option key={t[0]} value={t[0]}>
              {t[0] + ' · ' + t[1]}
            </option>
          ))}
        </select>
      </label>
      {MON.c === 'CLP' ? (
        <>
          <Campo id="cUSD" nombre="Pesos por 1 USD" valor={S.rates.USD} alCambiar={(v) => (S.rates.USD = v)} />
          {local !== 'USD' && (
            <Campo
              id="cLoc"
              nombre={'Pesos por 1 ' + local}
              valor={S.rates[local]}
              alCambiar={(v) => (S.rates[local] = v)}
            />
          )}
        </>
      ) : (
        MON.c !== 'USD' && (
          <Campo
            id="cCam"
            nombre={MON.c + ' por 1 USD'}
            valor={MON.f}
            alCambiar={(v) => {
              MON.cam[MON.c] = v;
              store.set('cambio', MON.cam);
            }}
          />
        )
      )}
    </>
  );
}

/* total, detalle y comparación de niveles. La cifra grande (#cTot) la cuenta animaciones/contador.ts */
function Totales() {
  useVista('costos');
  const k = cuentas;
  const filas: [string, number][] = k
    ? [
        [
          `Gasto diario: ${S.cost.dias}${S.cost.dias === 1 ? ' día' : ' días'} por ${k.p}${k.p === 1 ? ' persona' : ' personas'}`,
          k.x.a,
        ],
        ['Vuelos', k.x.b],
        ['Imprevistos', k.x.i],
      ]
    : [];
  const local = D?.meta.cur,
    enLocal =
      k && local[0] !== 'USD' && local[0] !== MON.c
        ? ', o ' + local[1] + Math.round((k.x.t * S.rates.USD) / S.rates[local[0]]).toLocaleString(IDM.loc)
        : '',
    mayor = k ? Math.max(...k.niveles.map((z) => z.t)) || 1 : 1;
  return (
    <div>
      <div className="tot">
        <div className="m">Total estimado</div>
        <div className="big" id="cTot" />
        <Caja vista="costos" className="m" id="cUsd">
          {k && `${usd(k.x.t)}${enLocal}. Nivel ${LVN[S.lv]}${k.p > 1 ? `, ${clp(k.x.t / k.p)} por persona.` : '.'}`}
        </Caja>
        <Caja vista="costos" id="cBar">
          <Barra partes={filas} />
        </Caja>
        <Caja vista="costos" como="table" id="cTab">
          {filas.map(([que, valor], i) => (
            <tr key={que}>
              <td>
                <i className={'pt' + i} />
                {MC(que)}
              </td>
              <td>{clp(valor)}</td>
            </tr>
          ))}
        </Caja>
      </div>
      <Caja vista="costos" className="cnv" id="cNv" role="group" aria-label="Comparar niveles">
        {k?.niveles.map((z, i) => (
          <button key={i} aria-pressed={S.lv === i} onClick={() => setLv(i)}>
            <span>{LVN[i]}</span>
            <div className="bar">
              <i style={{ width: (z.t / mayor) * 100 + '%' }} />
            </div>
            <b>{clp(z.t)}</b>
          </button>
        ))}
      </Caja>
    </div>
  );
}

/* «Costos»: el formulario se arma al cambiar de país o de moneda; los totales, con cada cambio */
export function Costos() {
  return (
    <section className="sec" id="s-costos">
      <div className="cos">
        <Caja vista="costos-formulario" className="form" id="costForm">
          <Formulario />
        </Caja>
        <Totales />
      </div>
    </section>
  );
}
