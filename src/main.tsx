import { createPortal, flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { arrancar } from './arranque';
import { exponer } from './para-pruebas';
import { NUB } from './viaje/nube';

/* Las secciones, las capas y los avisos son hijos directos de <body>: de eso dependen los estilos de impresión y
   el bloqueo del fondo al abrir una ficha. Por eso React pinta en <body> con un portal y no dentro de un <div>. */
const raiz = createRoot(document.createElement('div'));
flushSync(() => raiz.render(createPortal(<App />, document.body)));

/* index.html la necesita si llega un código para vincular con la página abierta */
window.NUB = NUB;
if (import.meta.env.VITE_PRUEBAS) exponer();

/* con la página ya armada se ponen en marcha los módulos, siempre en el mismo orden */
arrancar();
