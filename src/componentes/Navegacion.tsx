import { BAR, TABS, go, masClose, masOpen } from '../nucleo/navegacion';
import { Caja } from '../nucleo/vista';
import { Icono } from './piezas';

const nombre = Object.fromEntries(TABS.map((t) => [t[0], t[1]]));

/* secciones en la barra de arriba (computador) */
export function Secciones() {
  return (
    <Caja vista="navegacion" como="nav" className="nav" id="nav" aria-label="Secciones">
      {TABS.filter(([k]) => k !== 'confirmar').map(([k, l]) => (
        <button key={k} data-k={k} onClick={() => go(k)}>
          {l}
        </button>
      ))}
    </Caja>
  );
}

const irYcerrar = (k: string) => () => {
  masClose();
  go(k);
};

/* teléfono: cuatro secciones y «Más» */
export function BarraInferior() {
  return (
    <Caja vista="navegacion" como="nav" className="bottom" id="bottom" aria-label="Secciones">
      {BAR.map((k) => (
        <button key={k} data-k={k} onClick={irYcerrar(k)}>
          <Icono de={k} />
          {nombre[k]}
        </button>
      ))}
      <button
        id="masB"
        aria-expanded="false"
        aria-controls="mas"
        onClick={() => (document.getElementById('mas').hidden ? masOpen() : masClose())}
      >
        <Icono de="mas" />
        Más
      </button>
    </Caja>
  );
}

export function MenuMas() {
  return (
    <Caja vista="navegacion" className="mas" id="mas" hidden>
      {TABS.filter(([k]) => !BAR.includes(k)).map(([k, l]) => (
        <button key={k} data-k={k} onClick={irYcerrar(k)}>
          <Icono de={k} />
          {l}
        </button>
      ))}
    </Caja>
  );
}
