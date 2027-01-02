import { useState } from 'react';
import { MAN, byCode, regOf } from '../datos/paises';
import { WREG } from '../mapas/mapa-mundo';
import { RCOL, contOf } from '../nucleo/apariencia';
import { toast } from '../nucleo/aviso';
import { openCountry } from '../nucleo/datos-pais';
import { IDM } from '../nucleo/idiomas';
import { PLAN, favsOf, markSet, savePlan } from '../nucleo/plan';
import { Caja, useVista } from '../nucleo/vista';
import { WMAIN, paisElegido, renderMundo } from '../pantallas/mundo';

const CONTINENTES = [
  ['Asia y Medio Oriente', 'asia'],
  ['Europa', 'europa'],
  ['África', 'africa'],
  ['Norteamérica', 'norteamerica'],
  ['Centroamérica', 'centroamerica'],
  ['Caribe', 'caribe'],
  ['Sudamérica', 'sudamerica'],
  ['Oceanía', 'oceania'],
];

/* los países por continente; la foto y el precio de cada uno los pone pantallas/mundo.ts cuando se ven */
function Continentes() {
  const marcados = markSet();
  return CONTINENTES.map(([nombre, k]) => {
    const L = MAN.filter((m) => contOf(m.reg) === k).sort((a, b) => IDM.ord(a, b));
    return (
      L.length > 0 && (
        <section key={k} className="cont" data-r={k} style={{ ['--l' as any]: RCOL[k][0], ['--d' as any]: RCOL[k][1] }}>
          <div className="ch">
            <h3>{nombre}</h3>
            <span>{L.length + ' destinos'}</span>
          </div>
          <div className="cg">
            {L.map((m) => (
              <button
                key={m.code}
                data-c={m.code}
                className={marcados.has(m.code) ? 'plan1' : ''}
                onClick={() => openCountry(m.code, 'explorar')}
              >
                <b>{m.name}</b>
                <small>{m.n + ' lugares'}</small>
              </button>
            ))}
          </div>
        </section>
      )
    );
  });
}

function PaisElegido({ c }: { c: string }) {
  const m = byCode[c],
    guardados = favsOf(c).length,
    [enPlan, ponEnPlan] = useState(PLAN.order.includes(c));
  const agrega = () => {
    if (PLAN.order.includes(c)) return;
    PLAN.order.push(c);
    savePlan();
    ponEnPlan(true);
    renderMundo();
    toast('Agregado a Mi viaje');
  };
  return (
    <div className="box winfo">
      <div className="wf" />
      <div className="wt">
        <div className="m">{regOf(m)}</div>
        <h3>{m.name}</h3>
        <div className="m">
          {m.n + ' lugares' + (guardados ? ', ' + guardados + (guardados === 1 ? ' guardado' : ' guardados') : '')}
        </div>
        <div className="links">
          <button className="btn sm" onClick={() => openCountry(c, 'explorar')}>
            {'Abrir ' + m.name}
          </button>
          <button className="btn ghost sm" onClick={agrega}>
            {enPlan ? 'En tu plan' : 'Agregar a Mi viaje'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* «Mundo»: el globo y el mapa (mapas/) y la lista de países */
export function Mundo() {
  useVista('mundo-pais');
  return (
    <section className="sec" id="s-mundo">
      <div className="mh">
        <div>
          <h2>¿A dónde vamos?</h2>
          <p className="lead">
            Gira el globo y toca un país para volar hasta él, o elige una foto. Los puntos rojos ya están en tu plan.
          </p>
        </div>
        <button className="btn" id="mBuscar">
          Buscar en todo el Atlas
        </button>
      </div>
      <div className="wmw">
        <div className="wm" id="wm" />
        <div className="wr" id="wReg">
          {Object.keys(WREG).map((k) => (
            <button key={k} className="chip" data-r={k} onClick={() => WMAIN.region(k)}>
              {k}
            </button>
          ))}
        </div>
        <Caja vista="mundo-pais" id="wInfo">
          {paisElegido && <PaisElegido c={paisElegido} />}
        </Caja>
      </div>
      <Caja vista="mundo" id="wList">
        <Continentes />
      </Caja>
    </section>
  );
}
