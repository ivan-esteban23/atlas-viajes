import { Caja, useVista } from '../nucleo/vista';
import { MC } from '../nucleo/meses';
import { datosBanda } from '../pantallas/banda';
import { openSheet } from '../pantallas/ficha';

/* Banda de color con foto que abre cada pestaña del país. Mostrarla u ocultarla es de pantallas/banda.ts */
export function Banda() {
  useVista('banda');
  const b = datosBanda;
  return (
    <Caja vista="banda" como="section" className="banda" id="banda" hidden>
      {b && (
        <>
          <div className="bt">
            <h2>{MC(b.titulo)}</h2>
            <p>{b.texto}</p>
            <dl>
              {b.cifras.map(([valor, que]) => (
                <div key={que}>
                  <dd>{MC(valor)}</dd>
                  <dt>{MC(que)}</dt>
                </div>
              ))}
            </dl>
          </div>
          {b.foto && (
            <button
              className="bf"
              style={{ backgroundImage: `url("${b.foto.f}")` }}
              aria-label={MC('Abrir ' + b.lugar.n)}
              onClick={() => openSheet(b.lugar.id)}
            >
              <span>{MC(b.lugar.n)}</span>
            </button>
          )}
        </>
      )}
    </Caja>
  );
}
