import { expect, test } from '@playwright/test';
import { checkLayout, scene, shot, tapMain, watch } from './helpers';

test('весь путь от письма до последней главы', async ({ page }, info) => {
  const errors = watch(page), P = info.project.name;
  await page.goto('?q=2');

  await test.step('1. Только для Айым', async () => {
    await expect(scene(page, 1)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Привет, Айым...' })).toBeVisible();
    await page.locator('.s1-cat .cat').click({ force: true });
    await page.getByRole('button', { name: 'Открыть письмо ♡' }).waitFor({ timeout: 25_000 });
    await page.waitForTimeout(900);
    await checkLayout(page, 'сцена 1'); await shot(page, '01', P);
    await tapMain(page);
  });

  await test.step('2. Прости меня', async () => {
    await expect(scene(page, 2)).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText('Айым, я знаю, что между нами не всё было идеально.').or(page.locator('[aria-label^="Айым, я знаю"]')).first()).toBeVisible();
    await page.waitForTimeout(1500); await page.locator('.s2-box').click({ force: true });
    await expect(page.locator('.s2-umbrella')).toBeVisible({ timeout: 2500 });
    await page.getByRole('button', { name: 'Читать дальше' }).waitFor({ timeout: 45_000 });
    await page.waitForTimeout(3200);
    await checkLayout(page, 'сцена 2'); await shot(page, '02', P);
    await tapMain(page);
  });

  await test.step('3. Убегающая кнопка', async () => {
    await expect(scene(page, 3)).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole('button', { name: 'Пропустить' })).toBeVisible();
    await page.waitForTimeout(2200);
    for (let i = 0; i < 3; i++) { const b = (await page.locator('.s3-no-face').boundingBox())!; await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(800); }
    await expect(page.locator('.s3-bubble')).toHaveText('Ну посмотри на эти глазки!');
    await checkLayout(page, 'сцена 3'); await shot(page, '03', P);
    await page.locator('.s3-yes').click({ force: true });
  });

  await test.step('4. Самое большое объятие', async () => {
    await expect(scene(page, 4)).toBeVisible({ timeout: 20_000 });
    const more = page.getByRole('button', { name: 'Ещё обнимашки ♡' });
    await more.waitFor({ timeout: 45_000 }); await page.waitForTimeout(900);
    for (let i = 0; i < 9; i++) { await more.click({ force: true }); await page.waitForTimeout(650); }
    await expect(page.locator('.s4-row')).toContainText('Обнимашек для тебя: 10');
    await checkLayout(page, 'сцена 4'); await shot(page, '04', P);
    await page.getByRole('button', { name: 'Дальше' }).click({ force: true });
  });

  await test.step('5. Почему именно ты?', async () => {
    await expect(scene(page, 5)).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1800);
    const all = ['Твоя улыбка', 'Твой голос', 'Наши разговоры', 'Твои маленькие привычки', 'То, как ты заставляла меня улыбаться', 'Даже самые обычные моменты с тобой были особенными', 'Мне нравится, что ты — это ты', 'Айым, ты действительно особенный для меня человек'];
    for (const t of all) {
      await page.locator('.s5-box').click({ force: true });
      await expect(page.locator('.s5-card figcaption', { hasText: t })).toBeVisible(); await page.waitForTimeout(1150);
      await checkLayout(page, `подарок «${t}»`);
    }
    await shot(page, '05', P); await tapMain(page);
  });

  await test.step('6. Под одним небом', async () => {
    await expect(scene(page, 6)).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(3500);
    await page.locator('.s6-con').first().click({ force: true }); await expect(page.locator('.s6-con.on')).toHaveCount(1);
    await expect(page.locator('.s6-toast')).toBeVisible();
    await page.locator('.s6-moon').click({ force: true }); await expect(page.locator('.moon-card')).toBeVisible(); await page.waitForTimeout(5200); await shot(page, '06-луна', P);
    await page.locator('.sheet-bg.night').click({ position: { x: 20, y: 120 } }); await expect(page.locator('.moon-card')).toBeHidden();
    await page.getByRole('button', { name: 'Дальше' }).waitFor({ timeout: 60_000 }); await page.waitForTimeout(1500);
    await checkLayout(page, 'сцена 6'); await shot(page, '06', P); await tapMain(page);
  });

  await test.step('7. Поймай моё сердечко', async () => {
    await expect(scene(page, 7)).toBeVisible({ timeout: 20_000 });
    for (let i = 0; i < 90 && (await page.locator('.s7-in').count()) < 7; i++) {
      const p = await page.evaluate(() => { const top = document.querySelector('.s7-cat')!.getBoundingClientRect().top; const r = [...document.querySelectorAll('.s7-drop')].map((e) => e.getBoundingClientRect()).filter((q) => q.top > 30 && q.bottom < top + 30 && q.left > 0 && q.right < innerWidth).sort((a, b) => b.top - a.top)[0]; return r ? [r.left + r.width / 2, r.top + r.height / 2 + 4] : null; });
      if (p) await page.touchscreen.tap(p[0], p[1]); await page.waitForTimeout(420);
    }
    await expect(page.locator('.s7-in')).toHaveCount(7);
    await page.getByRole('button', { name: 'Дальше' }).waitFor({ timeout: 30_000 }); await page.waitForTimeout(3000);
    await expect(page.locator('.s7-all li')).toHaveCount(7);
    await checkLayout(page, 'сцена 7'); await shot(page, '07', P); await tapMain(page);
  });

  await test.step('8. Цветы для Айым', async () => {
    await expect(scene(page, 8)).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(6800); const v = page.viewportSize()!;
    for (const [x, y] of [[0.2, 0.62], [0.5, 0.6], [0.32, 0.72], [0.6, 0.66], [0.46, 0.74], [0.75, 0.6], [0.14, 0.72], [0.4, 0.64]]) { await page.touchscreen.tap(v.width * x, v.height * y); await page.waitForTimeout(230); }
    await page.locator('.s8-egg').click({ force: true }); await expect(page.locator('.egg-card')).toContainText('Айым, ты нашла моё сердечко!'); await page.waitForTimeout(900); await shot(page, '08-пасхалка', P);
    await page.locator('.sheet-bg').click({ position: { x: 20, y: 60 } }); await expect(page.locator('.egg-card')).toBeHidden();
    await page.getByRole('button', { name: 'Собрать букет' }).waitFor(); await checkLayout(page, 'сцена 8'); await tapMain(page);
    await page.getByRole('button', { name: 'Дальше' }).waitFor({ timeout: 20_000 }); await page.waitForTimeout(1600); await shot(page, '08', P); await tapMain(page);
  });

  await test.step('9. Письмо от Фарруха', async () => {
    await expect(scene(page, 9)).toBeVisible({ timeout: 20_000 });
    await page.locator('.s9-back').waitFor({ timeout: 15_000 }); await page.waitForTimeout(1200); await checkLayout(page, 'конверт'); await shot(page, '09-конверт', P);
    await page.locator('.s9-back').click({ force: true });
    await page.locator('.s9-paper').waitFor({ timeout: 15_000 }); await page.waitForTimeout(4000); await shot(page, '09', P);
    const box = page.locator('.s9-scroll'); for (let y = 0; y < 3000; y += 420) { await box.evaluate((e, t) => e.scrollTo(0, t), y); await page.waitForTimeout(900); }
    for (const t of ['Моя дорогая Айым,', 'Доверие нужно заслуживать поступками.', 'Я скучаю по тебе, Айым.', 'Твой Фаррух ♡']) await expect(page.locator(`.ink[aria-label*="${t}"]`)).toHaveCount(1);
    await page.waitForTimeout(2600); await shot(page, '09-конец', P);
    await page.locator('.s9-note').click({ force: true }); await expect(page.locator('.note-card')).toBeVisible(); await page.waitForTimeout(500); await page.locator('.note-ok').click(); await expect(page.locator('.note-card')).toBeHidden();
    await tapMain(page);
  });

  await test.step('10. Наша история', async () => {
    await expect(scene(page, 10)).toBeVisible({ timeout: 20_000 });
    const yes = page.getByRole('button', { name: 'Давай поговорим ♡' });
    await yes.waitFor({ timeout: 60_000 }); await page.waitForTimeout(900); await checkLayout(page, 'сцена 10'); await shot(page, '10', P);
    await page.getByRole('button', { name: 'Мне нужно время' }).click({ force: true }); await expect(page.locator('.s10-ans')).toContainText(''); await expect(page.locator('[aria-label="Возьми столько времени, сколько тебе нужно."]')).toBeVisible();
    await page.waitForTimeout(6800); await checkLayout(page, 'ответ «время»'); await shot(page, '10-время', P);
    await page.getByRole('button', { name: 'Вернуться к вопросу' }).click({ force: true }); await yes.waitFor(); await page.waitForTimeout(900);
    await page.getByRole('button', { name: 'Я пока не готова' }).click({ force: true }); await expect(page.locator('[aria-label="Ты ничего мне не должна."]')).toBeVisible();
    await page.waitForTimeout(6800); await checkLayout(page, 'ответ «не готова»'); await shot(page, '10-не-готова', P);
    await page.getByRole('button', { name: 'Вернуться к вопросу' }).click({ force: true }); await yes.waitFor(); await page.waitForTimeout(900);
    await yes.click({ force: true }); await expect(page.locator('[aria-label="Спасибо, Айым ♡"]')).toBeVisible(); await page.waitForTimeout(1400); await shot(page, '10-салют', P); await page.waitForTimeout(6000);
    await checkLayout(page, 'ответ «да»'); await shot(page, '10-да', P);
    await expect(page.locator('.s10-after').getByText('Написать Фарруху')).toBeVisible();
  });

  expect(errors).toEqual([]);
});
