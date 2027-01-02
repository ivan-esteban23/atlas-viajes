import type { ReactNode } from 'react';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MC } from '../nucleo/meses';
import { clean } from '../nucleo/texto';
import { Caja, useVista } from '../nucleo/vista';
import { openConf } from '../pantallas/confirmar';
import { LLN, guiaLlegada } from '../pantallas/cuando';
import { Enlace, Html, Icono } from './piezas';

const oficial = (f) => f.u && /^https:/.test(f.u);

function Ficha({
  tema,
  titulo,
  sello,
  fuentes,
  children,
}: {
  tema: string;
  titulo: string;
  sello?: ReactNode;
  fuentes?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="box lleg">
      <div className="lh">
        <Icono de={tema} />
        <h3>{titulo}</h3>
        {sello}
      </div>
      {children}
      {fuentes && (
        <details>
          <summary>Fuentes</summary>
          {fuentes}
        </details>
      )}
    </article>
  );
}

/* en español: la guía completa, hecha para el pasaporte chileno */
function Chilena({ k, titulo, s }) {
  const leidas = (s.f || []).filter((f) => oficial(f) && f.c !== false),
    revisar = (s.rev || []).filter(oficial);
  return (
    <Ficha
      tema={k}
      titulo={titulo}
      sello={
        s.ok === false && (
          <button className="ok0" title="Ver en «Por confirmar»" onClick={() => openConf(S.c, k)}>
            Sin confirmar
          </button>
        )
      }
      fuentes={
        leidas.length || revisar.length ? (
          <>
            {leidas.length > 0 && (
              <ul>
                {leidas.map((f, i) => (
                  <li key={i}>
                    <Enlace a={f.u}>{MC(f.n)}</Enlace>
                    {f.d && ` (${f.d.split('-').reverse().join('-')})`}
                  </li>
                ))}
              </ul>
            )}
            {revisar.length > 0 && (
              <>
                <p className="m">Para revisar, sin abrir:</p>
                <ul>
                  {revisar.map((f, i) => (
                    <li key={i}>
                      <Enlace a={f.u}>{MC(f.n)}</Enlace>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        ) : null
      }
    >
      <Html de={clean(s.t)} clase="lt" />
    </Ficha>
  );
}

function Enchufe({ t }: { t: string }) {
  const m = /^Tipo ([A-Z/]+)( · [^.]*)/.exec(t);
  return (
    <>
      {m && (
        <p>
          <b>{'Tipo ' + m[1]}</b>
          <span data-nt="">{MC(m[2])}</span>
        </p>
      )}
      <p>Revisa que tu cargador diga 100–240 V y lleva un adaptador si tu enchufe es distinto.</p>
    </>
  );
}

function Sim({ t }: { t: string }) {
  const L = [...t.matchAll(/(\d+ días ilimitado|[\d,]+ GB, \d+ días): ([^(]+?) \(≈/g)].map(
      (m) => m[1] + ': ' + m[2].replace(/(\d),(\d)$/, '$1.$20').replace(/(\d),(\d\d)$/, '$1.$2'),
    ),
    red = /Red: ([^.]+)\./.exec(t);
  return (
    <>
      {L.length > 0 && (
        <>
          <p>
            <b>eSIM, precio referencial</b>
          </p>
          <ul>
            {L.map((x) => (
              <li key={x}>{MC(x)}</li>
            ))}
          </ul>
          {red && <p>{MC('Red: ' + red[1])}</p>}
        </>
      )}
      <p>
        Con las apps Airalo o Saily compras el plan del país y se activa al llegar. Revisa antes que tu celular admita
        eSIM y esté liberado. Los precios cambian: confirma en la app.
      </p>
    </>
  );
}

function Salud({ t }: { t: string }) {
  const propio = IDM.x('salud:' + S.c);
  return propio ? <p>{propio}</p> : <Html de={clean(t.replace(/; Chile no figura/g, ''))} />;
}

/* en los otros idiomas: sirve con cualquier pasaporte */
function General({ k, titulo, s }) {
  const fuentes =
    k === 'visa'
      ? []
      : (s.f || [])
          .filter((f) => f.c !== false)
          .concat(s.rev || [])
          .filter(oficial);
  return (
    <Ficha
      tema={k}
      titulo={titulo}
      fuentes={
        fuentes.length ? (
          <ul>
            {fuentes.map((f, i) => (
              <li key={i}>
                <Enlace a={f.u}>
                  {MC(f.n.replace(/ de ([A-Z]{2}) \(/, (m, x) => ' de ' + (IDM.es[x] || x) + ' ('))}
                </Enlace>
                {f.d && ` (${f.d})`}
              </li>
            ))}
          </ul>
        ) : null
      }
    >
      <div className="lt lto">
        {k === 'visa' && (
          <p>
            Depende de tu pasaporte: confirma la visa y los formularios de entrada en el sitio oficial de inmigración o
            en la embajada del destino antes de comprar pasajes.
          </p>
        )}
        {k === 'enchufe' && <Enchufe t={s.t} />}
        {k === 'sim' && <Sim t={s.t} />}
        {k === 'salud' && <Salud t={s.t} />}
      </div>
    </Ficha>
  );
}

/* guía de llegada: visa, enchufe, SIM, salud y seguro */
export function Llegada() {
  useVista('llegada');
  const g = guiaLlegada,
    es = IDM.l === 'es',
    ver = g ? undefined : 'none';
  return (
    <>
      <h3 className="sub" id="llegT" style={{ display: ver }}>
        Al llegar desde Chile
      </h3>
      <p className="m" id="llegN" style={{ display: ver, color: 'var(--mut)' }}>
        Con fuentes abiertas el 24-12-2026 (visas, el 26-12-2026; Hong Kong, Macao, Kazajistán, Kirguistán, Tayikistán,
        Azerbaiyán, Andorra y Moldavia, el 30-12-2026; Turcas y Caicos, Caimán, San Vicente, San Cristóbal y Nieves,
        Mónaco, San Marino, Esuatini y Mozambique, el 30-12-2026). Lo que dice «Sin confirmar» tiene fuentes que
        difieren o le falta una oficial: confírmalo con la embajada o el consulado antes de viajar.
      </p>
      <Caja vista="llegada" id="llegOut">
        {g &&
          LLN.filter(([k]) => (es ? g[k] && g[k].t : k === 'visa' || (k !== 'seguro' && g[k] && g[k].t))).map(
            ([k, l]) =>
              es ? <Chilena key={k} k={k} titulo={l} s={g[k]} /> : <General key={k} k={k} titulo={l} s={g[k] || {}} />,
          )}
      </Caja>
    </>
  );
}
