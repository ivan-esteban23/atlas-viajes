import { D } from '../nucleo/estado';
import { MC } from '../nucleo/meses';
import { Caja, useVista } from '../nucleo/vista';
import { Enlace } from './piezas';

/* Aviso de seguridad del país. Mostrarlo u ocultarlo es de pantallas/portada.ts */
export function Alerta() {
  useVista('portada');
  const a = D?.meta.alert;
  return (
    <Caja vista="portada" className="alertbox" id="alertBox" hidden>
      {a && (
        <>
          <h3>{MC('⚠ ' + a.t)}</h3>
          <ul>
            {a.l.map((x, i) => (
              <li key={i}>{MC(x)}</li>
            ))}
          </ul>
          {a.u && (
            <Enlace a={a.u[1]} clase="aof">
              {MC(a.u[0])}
            </Enlace>
          )}
        </>
      )}
    </Caja>
  );
}
