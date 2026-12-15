import { expect, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';

/** Собираем ошибки страницы, чтобы ни одна не потерялась */
export function watch(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`исключение: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`консоль: ${m.text()}`); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  return errors;
}

export const scene = (page: Page, n: number) => page.locator(`#stage[data-scene="${n}"]`);

export async function shot(page: Page, name: string, project: string) {
  mkdirSync('screenshots', { recursive: true });
  await page.screenshot({ path: `screenshots/${project.replace(/\s+/g, '-')}-${name}.png` });
}

/** Ничего не вылезает за края, нет горизонтальной прокрутки и английских надписей */
export async function checkLayout(page: Page, where: string) {
  const r = await page.evaluate(() => {
    const W = window.innerWidth, H = window.innerHeight, out: string[] = [];
    const doc = document.scrollingElement!;
    if (doc.scrollWidth > W + 1) out.push(`горизонтальная прокрутка ${doc.scrollWidth} > ${W}`);
    const seen = (e: Element) => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05; };
    document.querySelectorAll('#stage button, #stage a, #stage .hand, #stage h2').forEach((e) => {
      if (!seen(e) || e.closest('.s9-scroll, .s4-drift, .s7-drop, .rotate, [aria-hidden]')) return;
      if (e.matches('.s7-drop, .hidden-note, .s8-egg')) return;
      const b = e.getBoundingClientRect(); if (b.width < 2) return;
      if (b.left < -2 || b.right > W + 2 || b.top < -2 || b.bottom > H + 2) out.push(`за экраном: ${e.className || e.tagName} «${(e.textContent ?? '').slice(0, 24)}» ${[b.left, b.top, b.right, b.bottom].map(Math.round).join(',')}`);
    });
    const text = document.getElementById('stage')!.innerText + [...document.querySelectorAll('#stage [aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ');
    const latin = text.match(/[A-Za-z]{2,}/g); if (latin) out.push(`латиница: ${[...new Set(latin)].join(', ')}`);
    return out;
  });
  expect(r, where).toEqual([]);
}

export async function tapMain(page: Page) {
  const b = page.locator('.btn-main:visible').last();
  await b.waitFor({ state: 'visible', timeout: 45_000 });
  await page.waitForTimeout(750);
  await b.click({ force: true });
}

/** Сколько ждать, пока анимация доедет. На серверах GitHub без видеокарты всё медленнее */
export const patience = process.env.CI ? 15_000 : 4000;

/** Проверяем, что элемент действительно можно коснуться: сверху его ничто не закрывает */
export async function touchable(page: Page, selector: string) {
  await expect.poll(() => page.evaluate((s) => {
    const e = document.querySelector(s); if (!e) return `нет элемента ${s}`;
    const b = e.getBoundingClientRect(), top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    return top && (e === top || e.contains(top)) ? 'ok' : `${s} закрыт: ${top?.getAttribute('class') ?? top?.tagName}`;
  }, selector), { timeout: patience }).toBe('ok');
}
