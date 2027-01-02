import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/* arma sw.js con la lista de archivos de esta versión, para abrir el Atlas sin internet */
const sinInternet = (): Plugin => ({
  name: 'atlas-sin-internet',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, paquete) {
    const lista = [
        './',
        ...Object.keys(paquete)
          .filter((f) => /\.(js|css)$/.test(f))
          .sort(),
      ],
      texto = readFileSync('servicio/sw.js', 'utf8'),
      version = createHash('sha256')
        .update(JSON.stringify(lista) + texto + readFileSync('index.html', 'utf8'))
        .digest('hex')
        .slice(0, 10),
      listo = texto.replace("LISTA=['./'],VERSION='desarrollo'", `LISTA=${JSON.stringify(lista)},VERSION='${version}'`);
    if (listo === texto) this.error('servicio/sw.js cambió y ya no se puede poner la lista de archivos');
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: listo });
  },
});

/* sitio/ lleva lo que se publica tal cual: datos, íconos y manifiesto. El resultado completo queda en dist/ */
export default defineConfig({
  base: './',
  publicDir: 'sitio',
  plugins: [react(), sinInternet()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 0,
    cssMinify: false,
    chunkSizeWarningLimit: 3000,
    /* SIN_DATOS=1 construye sin copiar los 289 MB de datos, para probar rápido */
    copyPublicDir: !process.env.SIN_DATOS,
  },
});
