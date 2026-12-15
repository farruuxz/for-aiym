import { env, rnd } from './env';
import { ParticleField } from './particles';
import type { Sprite } from './sprites';

const HEARTS: Sprite[] = ['rose', 'pink', 'coral', 'lilac', 'milk'];
const PETALS: Sprite[] = ['petal', 'petal', 'petal2', 'petalL'];

/** Общий слой частиц поверх всех сцен. */
class Fx {
  field: ParticleField | null = null;
  private trailAt = 0;

  mount(canvas: HTMLCanvasElement) { this.field = new ParticleField(canvas, 640); return () => { this.field?.destroy(); this.field = null; }; }

  hearts(x: number, y: number, n = 14, power = 1) {
    this.field?.emit({ x, y, n, kinds: HEARTS, speed: [60 * power, 330 * power], angle: [-Math.PI, 0.15], size: [13, 30], life: [1.1, 2.3], gravity: [160, 320], drag: 1.5, spin: [0, 2.4], sway: [0, 7] });
  }
  /** Сердечки вылетают во все стороны, рисуя сердце */
  heartShape(x: number, y: number, n = 46, scale = 1) {
    if (!this.field) return;
    const m = Math.round(n * Math.max(0.6, env.amount));
    for (let i = 0; i < m; i++) {
      const t = (i / m) * Math.PI * 2;
      const hx = 16 * Math.sin(t) ** 3, hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      this.field.emit({ x, y, n: 1, exact: true, kinds: i % 3 ? ['rose', 'pink'] : ['spark'], vx: hx * 22 * scale, vy: hy * 22 * scale, size: i % 3 ? [13, 20] : [14, 24], life: [1.2, 1.7], drag: 2.3, gravity: 40 });
    }
  }
  sparkles(x: number, y: number, n = 12, r = 60) {
    this.field?.emit({ x, y, n, area: [r, r], kinds: ['spark', 'sparkY'], speed: [10, 90], size: [10, 30], life: [0.5, 1.3], drag: 2, twinkle: true });
  }
  petals(n = 40) {
    this.field?.emit({ x: env.w / 2, y: -50, n, area: [env.w * 1.25, 160], kinds: PETALS, vx: [-30, 45], vy: [60, 150], size: [13, 27], life: [5, 9], spin: [0.3, 1.8], sway: [10, 32], flip: true });
  }
  /** Ливень из сердечек сверху */
  rain(n = 120, spread = 2.2) {
    const f = this.field; if (!f) return;
    let left = Math.round(n * env.amount), acc = 0;
    const rate = left / spread;
    const stop = f.emitter((dt) => {
      acc += dt * rate;
      while (acc >= 1 && left > 0) { acc--; left--; f.emit({ x: rnd(env.w), y: -30, n: 1, exact: true, kinds: HEARTS, vy: [130, 290], vx: [-20, 20], size: [14, 38], life: [4, 6], spin: [0, 1.5], sway: [4, 22] }); }
      if (left <= 0) stop();
    });
  }
  /** Сердечки поднимаются снизу, как пузырьки */
  bubbles(n = 60, spread = 1.6) {
    const f = this.field; if (!f) return;
    let left = Math.round(n * env.amount), acc = 0;
    const rate = left / spread;
    const stop = f.emitter((dt) => {
      acc += dt * rate;
      while (acc >= 1 && left > 0) { acc--; left--; f.emit({ x: rnd(env.w), y: env.h + 30, n: 1, exact: true, kinds: HEARTS, vy: [-340, -170], vx: [-14, 14], size: [14, 40], life: [2.6, 4.4], sway: [6, 24], drag: 0.12 }); }
      if (left <= 0) stop();
    });
  }
  firework(x: number, y: number) {
    const f = this.field; if (!f) return;
    const heart = Math.random() < 0.5;
    if (heart) this.heartShape(x, y, 40, 0.95);
    else {
      const kinds: Sprite[] = Math.random() < 0.5 ? ['glowY', 'sparkY'] : ['glow', 'glowP'];
      f.emit({ x, y, n: 54, kinds, speed: [90, 330], size: [8, 20], life: [0.9, 1.9], drag: 1.9, gravity: 70, add: true });
    }
    f.emit({ x, y, n: 1, exact: true, kinds: ['glow'], size: 170, life: 0.4, add: true });
  }
  flowers(x: number, y: number, n = 14) {
    this.field?.emit({ x, y, n, kinds: ['flower', 'flowerL', 'petal'], speed: [80, 330], angle: [-Math.PI, 0], size: [16, 32], life: [1.6, 2.8], gravity: 240, drag: 1.1, spin: [0.5, 3] });
  }
  notes(x: number, y: number, n = 3) {
    this.field?.emit({ x, y, n, area: [40, 10], kinds: ['note'], vy: [-90, -45], vx: [-25, 25], size: [20, 30], life: [1.3, 2], sway: [5, 13], exact: true });
  }
  paws(x: number, y: number, n = 8) {
    this.field?.emit({ x, y, n, kinds: ['paw', 'pink'], speed: [60, 260], size: [16, 28], life: [0.9, 1.6], gravity: 190, drag: 1.4, spin: [0, 2] });
  }
  trail(x: number, y: number) {
    const now = performance.now();
    if (now - this.trailAt < (env.tier === 2 ? 26 : 48) || env.reduced) return;
    this.trailAt = now;
    this.field?.emit({ x, y, n: 1, exact: true, area: [12, 12], kinds: Math.random() < 0.28 ? ['pink', 'lilac'] : ['spark', 'sparkY'], speed: [4, 34], size: [8, 18], life: [0.45, 0.95], gravity: 46, twinkle: false });
  }
}

export const fx = new Fx();

/** Центр элемента на экране */
export const centerOf = (el: Element | null) => {
  if (!el) return { x: env.w / 2, y: env.h / 2, w: 0, h: 0 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
};
