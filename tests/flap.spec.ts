import { test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
// Замедляем анимацию и снимаем, как открываются оба конверта
test('конверты', async ({ page }, info) => {
  mkdirSync('screenshots', { recursive: true }); const P = info.project.name.replace(/\s+/g, '-');
  const slow = (k: number) => page.evaluate(async (t) => { const u = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /deps\/gsap\.js/.test(n))!; const g = await import(/* @vite-ignore */ u); (g.default ?? g.gsap).globalTimeline.timeScale(t); }, k);
  await page.goto('?q=1#9'); await page.locator('.s9-back').waitFor({ timeout: 40_000 }); await page.waitForTimeout(1800);
  await page.screenshot({ path: `screenshots/${P}-flap9-0.png` });
  await slow(0.12); await page.locator('.s9-back').click({ force: true });
  for (let i = 1; i <= 9; i++) { await page.waitForTimeout(1150); await page.screenshot({ path: `screenshots/${P}-flap9-${i}.png` }); }
  await page.goto('about:blank'); await page.goto('?q=1#1'); await page.getByRole('button', { name: 'Открыть письмо ♡' }).waitFor({ timeout: 40_000 }); await page.waitForTimeout(700);
  await slow(0.12); await page.locator('.btn-main').click({ force: true });
  await page.waitForTimeout(11500); for (let i = 1; i <= 9; i++) { await page.waitForTimeout(650); await page.screenshot({ path: `screenshots/${P}-flap1-${i}.png` }); }
});
