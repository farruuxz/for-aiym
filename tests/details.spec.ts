import { expect, test } from '@playwright/test';
import { checkLayout, patience, scene, shot, touchable, watch } from './helpers';

test('кнопка «Нет»: 40 попыток, ни разу не осталась за экраном и не закрыла текст', async ({ page }) => {
  const errors = watch(page);
  await page.goto('?q=2#3'); await page.locator('.s3-no-face').waitFor(); await page.waitForTimeout(2600);
  const text = () => page.evaluate(() => [...document.querySelectorAll('.s3-bubble')].at(-1)?.textContent ?? '');
  const width = async () => (await page.locator('.s3-yes .btn-face').boundingBox())!.width;
  // Что не так сейчас: кнопка вылезла, легла на «Да», на вопрос, на облачко или на «Пропустить»
  const wrong = () => page.evaluate(() => {
    const q = (s: string) => document.querySelector(s)?.getBoundingClientRect(); const n = q('.s3-no-face'), y = q('.s3-yes .btn-face');
    if (!n || !y) return ['кнопки нет на месте'];
    const hit = (a?: DOMRect, c?: DOMRect) => !!a && !!c && a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
    const bad = { out: n.left < 0 || n.right > innerWidth || n.top < 0 || n.bottom > innerHeight, onYes: hit(n, y), onQuestion: hit(n, q('.s3-q')), onBubble: hit(n, q('.s3-bubble')), onSkip: hit(n, q('.s3-skip')), yesOut: y.left < 0 || y.right > innerWidth, yesOnText: hit(y, q('.s3-bubble')) || hit(y, q('.s3-q')), yesOnSkip: hit(y, q('.s3-skip')) };
    return Object.entries(bad).filter(([, v]) => v).map(([k]) => k);
  });
  const seen = new Set<string>(); let last = '', yesBefore = 0;
  for (let i = 0; i < 40; i++) {
    const b = (await page.locator('.s3-no-face').boundingBox())!;
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(i % 4 === 3 ? 1250 : 720);
    if (i < 34) { await expect.poll(text, { message: `реакция ${i + 1} появилась`, timeout: patience }).not.toBe(last); last = await text(); seen.add(last); }
    await expect.poll(wrong, { message: `попытка ${i + 1}: ${await text()}`, timeout: patience }).toEqual([]);
    if (i === 0) yesBefore = await width(); if (i === 33) expect(await width()).toBeGreaterThan(yesBefore * 1.4);
  }
  expect(seen.size, 'все реакции разные').toBe(34);
  expect(errors).toEqual([]);
});

test('всё, чего можно коснуться, не закрыто другими слоями', async ({ page }) => {
  const list: [number, number, string[]][] = [
    [1, 10500, ['.s1-cat .cat', '.s1-note', '.btn-main']], [2, 1600, ['.s2-box']], [3, 2000, ['.s3-no', '.s3-yes', '.s3-skip', '.s3-cat .cat']],
    [4, 14500, ['.s4-hug', '.s4-note', '.s4-drift button', '.s4-btns .btn-main', '.s4-btns .btn-soft']], [5, 1800, ['.s5-box', '.s5-note']],
    [6, 3500, ['.s6-moon', '.s6-one', '.s6-star']], [7, 1200, ['.s7-cat .cat']], [8, 6500, ['.s8-egg', '.s8-note', '.s8-cat .cat']],
    [9, 6800, ['.s9-back']], [10, 2500, ['.s10-cats .cat']],
  ];
  for (const [n, ms, sels] of list) { await page.goto('about:blank'); await page.goto(`?q=1#${n}`); await page.waitForTimeout(ms); for (const s of sels) await touchable(page, s); await touchable(page, '.hud-btn'); }
});

test('сцену с кнопками можно пропустить', async ({ page }) => {
  await page.goto('?q=2#3'); await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Пропустить' }).click(); await expect(scene(page, 5)).toBeVisible({ timeout: 15_000 });
});

test('спрятанные записки, лунная карта и звук', async ({ page }, info) => {
  const errors = watch(page);
  const found: [number, string][] = [[1, '.s1-note'], [4, '.s4-note'], [5, '.s5-note'], [8, '.s8-note']];
  for (const [n, sel] of found) {
    await page.goto('about:blank'); await page.goto(`?q=2#${n}`); await page.waitForTimeout(1600);
    await page.locator(sel).click({ force: true }); await expect(page.locator('.note-card')).toBeVisible(); await page.waitForTimeout(450); await page.locator('.note-ok').click(); await expect(page.locator('.note-card')).toHaveCount(0);
  }
  await page.getByRole('button', { name: 'Найдено записок: 4 из 5' }).click(); await expect(page.locator('.album li.has')).toHaveCount(4); await page.waitForTimeout(500); await checkLayout(page, 'записки'); await page.getByRole('button', { name: 'Закрыть' }).click();
  await page.getByRole('button', { name: /^Главы/ }).click(); await page.waitForTimeout(500); await checkLayout(page, 'главы'); await shot(page, 'главы', info.project.name);
  await expect(page.locator('.map-row:disabled')).toHaveCount(2);
  await page.locator('.map-row').nth(1).click(); await expect(scene(page, 2)).toBeVisible({ timeout: 15_000 }); await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Выключить звук' }).click(); await expect(page.getByRole('button', { name: 'Включить звук' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('последняя сцена: одна кнопка, салют и сообщение для чата', async ({ page, context }, info) => {
  const errors = watch(page); if (info.project.name.startsWith('Android')) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('?q=2#10'); const yes = page.getByRole('button', { name: 'Давай поговорим ♡' }); await yes.waitFor({ timeout: 60_000 }); await page.waitForTimeout(900);
  await expect(page.locator('.s10-btns button')).toHaveCount(1); await expect(page.locator('.s10')).not.toContainText(/нужно время|не готова/);
  await checkLayout(page, 'вопрос'); await touchable(page, '.s10-btns .btn-main'); await shot(page, '10-вопрос', info.project.name);
  await yes.click({ force: true }); await expect(page.locator('[aria-label="Давай попробуем сделать всё лучше."]')).toBeVisible(); await page.waitForTimeout(7500); await checkLayout(page, 'ответ'); await shot(page, '10-ответ', info.project.name);
  const write = page.locator('.s10-after .btn-main'); await expect(write).toHaveText('Написать Фарруху'); await touchable(page, '.s10-after .btn-main');
  if ((await write.evaluate((e) => e.tagName)) === 'BUTTON') { await write.click({ force: true }); await expect(page.locator('.s10-toast')).toBeVisible(); }
  expect(errors).toEqual([]);
});

test('музыка начинает играть после первого касания', async ({ page }) => {
  await page.addInitScript(() => { const W = window as unknown as { tracks: HTMLAudioElement[] }; W.tracks = []; const A = window.Audio; window.Audio = function (src?: string) { const a = new A(src); W.tracks.push(a); return a; } as unknown as typeof Audio; });
  await page.goto('?q=1'); await page.waitForTimeout(1200);
  expect(await page.evaluate(() => (window as unknown as { tracks: HTMLAudioElement[] }).tracks.length)).toBe(0);
  await page.touchscreen.tap(60, 400);
  await expect.poll(() => page.evaluate(() => { const a = (window as unknown as { tracks: HTMLAudioElement[] }).tracks[0]; return a ? !a.paused && a.currentTime > 0.2 : false; }), { timeout: 15_000 }).toBe(true);
});

test('режим уменьшенного движения', async ({ page }) => {
  const errors = watch(page); await page.emulateMedia({ reducedMotion: 'reduce' });
  for (let n = 1; n <= 10; n++) { await page.goto('about:blank'); await page.goto(`#${n}`); await page.waitForTimeout(1700); await expect(scene(page, n)).toBeVisible(); await checkLayout(page, `сцена ${n} без движения`); }
  expect(errors).toEqual([]);
});
