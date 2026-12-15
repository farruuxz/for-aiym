// Снимает картинку-превью и значки. Нужен запущенный npm run dev и установленный Playwright.
//   node scripts/cover.mjs http://localhost:5173/for-aiym/
import { chromium } from '@playwright/test';

const url = process.argv[2] ?? 'http://localhost:5173/for-aiym/';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(`${url}?cover`); await p.waitForTimeout(1800);
await p.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 });
for (const s of [64, 180]) {
  const q = await b.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: s / 512 });
  await q.goto(`${url}?icon`); await q.waitForTimeout(1000);
  await q.screenshot({ path: `public/icon-${s}.png` });
}
await b.close();
