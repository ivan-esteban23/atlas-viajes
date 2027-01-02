import { go } from '../nucleo/navegacion';
import { Secciones } from './Navegacion';

/* Barra de arriba: logo, secciones, país, nivel, idioma, lupa y modo */
export function Cabecera() {
  return (
    <header className="top">
      <div className="wrap">
        <a
          className="logo"
          href="#inicio"
          aria-label="Atlas de viajes: ir al inicio"
          onClick={(e) => {
            e.preventDefault();
            go('inicio');
          }}
        >
          <img className="lg" alt="" src="./icono.svg" />
          Atlas<small>DE VIAJES</small>
        </a>
        <Secciones />
        <div className="ctrl">
          <button className="pillsel" id="cBtn" aria-haspopup="dialog" aria-label="Buscar país o lugar">
            <span id="cBtxt"></span>
            <svg viewBox="0 0 24 24" className="ic" style={{ width: '15px', height: '15px' }} aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          <select id="cSel" hidden aria-hidden="true"></select>
          <select className="pillsel" id="lvSel" aria-label="Nivel de presupuesto">
            <option value="0">Low</option>
            <option value="1">Mid</option>
            <option value="2">Luxury</option>
          </select>
          <label className="idb">
            <span aria-hidden="true">ES</span>
            <select id="idSel" aria-label="Idioma / Language">
              <option value="es" lang="es">
                Español
              </option>
              <option value="en" lang="en">
                English
              </option>
            </select>
          </label>
          <button className="iconbtn" id="lupa" aria-label="Buscar en todo el Atlas" title="Buscar (/)">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
          </button>
          <button
            className="iconbtn"
            id="modo"
            aria-label="Cambiar entre modo claro y oscuro"
            title="Modo claro u oscuro"
            aria-pressed="false"
          ></button>
        </div>
      </div>
    </header>
  );
}
