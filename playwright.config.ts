import { defineConfig, devices } from '@playwright/test';

const phone = (width: number, height: number) => ({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: devices['Pixel 7'].userAgent });
const gl = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };

// SITE=https://farruuxz.github.io/for-aiym/ npx playwright test  — проверить уже опубликованный сайт
const site = process.env.SITE;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  // На серверах GitHub нет видеокарты, анимации идут медленнее, поэтому запас времени больше
  timeout: process.env.CI ? 600_000 : 240_000,
  expect: { timeout: process.env.CI ? 40_000 : 20_000 },
  fullyParallel: true,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { baseURL: site ?? 'http://localhost:4173/for-aiym/', locale: 'ru-RU', screenshot: 'only-on-failure' },
  webServer: site ? undefined : { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173/for-aiym/', reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: 'Android 360', use: { ...phone(360, 640), launchOptions: gl } },
    { name: 'Android 390', use: { ...phone(390, 760), launchOptions: gl } },
    { name: 'Android 430', use: { ...phone(430, 932), launchOptions: gl } },
    // Движок Safari. Запускается на GitHub, где можно скачать браузер: WEBKIT=1 npx playwright test
    ...(process.env.WEBKIT ? [{ name: 'iPhone', use: { ...devices['iPhone 13'] } }] : []),
  ],
});
