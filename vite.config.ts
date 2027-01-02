import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/* sitio/ lleva lo que se publica tal cual: datos, íconos y manifiesto. El resultado completo queda en dist/. */
export default defineConfig(({ command }) => ({
  base: './',
  publicDir: 'sitio',
  plugins: [react()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 0,
    cssMinify: false,
    chunkSizeWarningLimit: 3000,
    /* para probar rápido sin copiar los 289 MB de datos: SIN_DATOS=1 npx vite build */
    copyPublicDir: command === 'build' && !process.env.SIN_DATOS,
  },
}));
