import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Сайт живёт по адресу https://<логин>.github.io/for-aiym/,
// поэтому все пути к файлам начинаются с имени репозитория.
// Если переименуешь репозиторий, поменяй значение здесь или передай BASE_PATH при сборке.
const base = process.env.BASE_PATH ?? '/for-aiym/';
// Полный адрес нужен только для красивой картинки-превью в мессенджерах
const site = process.env.SITE_URL ?? `https://farruuxz.github.io${base}`;

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE__', site) }],
  build: {
    target: ['es2020', 'chrome90', 'safari15'],
    assetsInlineLimit: 6144,
    chunkSizeWarningLimit: 700,
  },
  server: { port: 5173, host: true },
  preview: { port: 4173 },
});
