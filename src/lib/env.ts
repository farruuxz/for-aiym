import gsap from 'gsap';

export type Tier = 0 | 1 | 2;

const params = new URLSearchParams(location.search);
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

function guessTier(): Tier {
  const forced = params.get('q');
  if (forced !== null) return Math.max(0, Math.min(2, Number(forced))) as Tier;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const apple = /iPhone|iPad|Macintosh/.test(nav.userAgent);
  const mem = nav.deviceMemory ?? (apple ? 8 : 4);
  const cores = nav.hardwareConcurrency ?? 4;
  if (mem <= 2 || cores <= 2) return 0;
  if (mem <= 4 && cores <= 8 && !apple) return 1;
  return 2;
}

const listeners = new Set<() => void>();

/** Сведения об устройстве: насколько щедро можно тратить частицы и пиксели. */
export const env = {
  reduced: mq.matches || params.get('motion') === 'less',
  tier: guessTier(),
  /** Множитель количества частиц */
  get amount() { return this.reduced ? 0.25 : [0.4, 0.7, 1][this.tier]; },
  get dpr() { return Math.min(window.devicePixelRatio || 1, [1.25, 1.75, 2][this.tier]); },
  w: 390,
  h: 760,
  /** Масштаб сцены: 1 соответствует экрану 390 × 760 */
  u: 1,
  onChange(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
};

export function initEnv() {
  const root = document.documentElement;
  root.dataset.motion = env.reduced ? 'less' : 'full';
  mq.addEventListener?.('change', (e) => { env.reduced = e.matches; root.dataset.motion = e.matches ? 'less' : 'full'; });

  const measure = () => {
    const w = root.clientWidth || window.innerWidth;
    const h = window.innerHeight;
    if (w === env.w && h === env.h && root.style.getPropertyValue('--u')) return;
    env.w = w; env.h = h;
    env.u = Math.max(0.66, Math.min(w / 390, h / 760, 1.45));
    root.style.setProperty('--u', `${env.u.toFixed(4)}px`);
    root.style.setProperty('--vh', `${h}px`);
    root.style.setProperty('--vw', `${w}px`);
    listeners.forEach((f) => f());
  };
  measure();
  window.addEventListener('resize', measure);
  window.visualViewport?.addEventListener('resize', measure);
  window.addEventListener('orientationchange', () => setTimeout(measure, 250));

  // Если телефон не успевает рисовать, убираем часть частиц
  if (params.get('q') === null) {
    let sum = 0, n = 0, calm = performance.now() + 3500;
    gsap.ticker.add((_t, dt) => {
      const now = performance.now();
      if (document.hidden || dt > 250) { sum = n = 0; calm = now + 1500; return; }
      if (now < calm) return;
      sum += dt; n++;
      if (n >= 60 || (sum > 1200 && n >= 10)) {
        if (sum / n > 23 && env.tier > 0) { env.tier = (env.tier - 1) as Tier; listeners.forEach((f) => f()); calm = now + 2200; }
        sum = n = 0;
      }
    });
  }
}

export const rnd = (a = 1, b?: number) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const asset = (path: string) => (/^(https?:|data:|blob:|\/)/.test(path) ? path : `${import.meta.env.BASE_URL}${path}`);
