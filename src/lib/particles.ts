import gsap from 'gsap';
import { env, pick, rnd } from './env';
import { sprite, type Sprite } from './sprites';

interface P {
  x: number; y: number; vx: number; vy: number; g: number; drag: number;
  rot: number; vr: number; flip: number; vf: number;
  size: number; life: number; max: number; sway: number; swayF: number; phase: number;
  img: HTMLCanvasElement; grow: number; alpha: number; twinkle: boolean; add: boolean;
}

type Range = number | [number, number];
const val = (r: Range) => (typeof r === 'number' ? r : rnd(r[0], r[1]));

export interface EmitOptions {
  x: number; y: number; n?: number;
  /** Разброс точки появления */
  area?: [number, number];
  kinds: readonly Sprite[];
  speed?: Range; angle?: Range;
  vx?: Range; vy?: Range;
  size?: Range; life?: Range;
  gravity?: Range; drag?: number; spin?: Range;
  sway?: Range; flip?: boolean; twinkle?: boolean; alpha?: Range; add?: boolean;
  /** Не уменьшать количество на слабых устройствах */
  exact?: boolean;
}

/** Поле частиц на одном canvas. Работает, только пока есть что рисовать. */
export class ParticleField {
  private ctx: CanvasRenderingContext2D;
  private parts: P[] = [];
  private pool: P[] = [];
  private emitters = new Set<(dt: number, t: number) => void>();
  private on = false;
  private dpr = 1;
  w = 0; h = 0;
  private offEnv: () => void;

  constructor(private canvas: HTMLCanvasElement, private cap = 620) {
    this.ctx = canvas.getContext('2d')!;
    this.resize();
    this.offEnv = env.onChange(() => this.resize());
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.w = r.width || env.w; this.h = r.height || env.h;
    this.dpr = env.dpr;
    const W = Math.round(this.w * this.dpr), H = Math.round(this.h * this.dpr);
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
  }

  get count() { return this.parts.length; }

  emit(o: EmitOptions) {
    const n = Math.max(1, Math.round((o.n ?? 1) * (o.exact ? 1 : env.amount)));
    const cap = this.cap * (env.reduced ? 0.4 : [0.45, 0.75, 1][env.tier]);
    for (let i = 0; i < n && this.parts.length < cap; i++) {
      const p = this.pool.pop() ?? ({} as P);
      const a = val(o.angle ?? [0, Math.PI * 2]), s = val(o.speed ?? 0);
      p.x = o.x + (o.area ? rnd(-0.5, 0.5) * o.area[0] : 0);
      p.y = o.y + (o.area ? rnd(-0.5, 0.5) * o.area[1] : 0);
      p.vx = Math.cos(a) * s + val(o.vx ?? 0);
      p.vy = Math.sin(a) * s + val(o.vy ?? 0);
      p.g = val(o.gravity ?? 0); p.drag = o.drag ?? 0;
      p.rot = o.spin ? rnd(Math.PI * 2) : rnd(-0.35, 0.35);
      p.vr = val(o.spin ?? 0) * (Math.random() < 0.5 ? -1 : 1);
      p.flip = rnd(Math.PI * 2); p.vf = o.flip ? rnd(1.6, 4.2) : 0;
      p.size = val(o.size ?? [12, 24]);
      p.life = 0; p.max = val(o.life ?? [1, 2]);
      p.sway = val(o.sway ?? 0); p.swayF = rnd(0.8, 1.9); p.phase = rnd(Math.PI * 2);
      p.img = sprite(pick(o.kinds)); p.grow = 0.16; p.alpha = val(o.alpha ?? 1); p.twinkle = !!o.twinkle; p.add = !!o.add;
      this.parts.push(p);
    }
    this.start();
  }

  /** Постоянный источник; возвращает функцию остановки */
  emitter(fn: (dt: number, t: number) => void) {
    this.emitters.add(fn); this.start();
    return () => { this.emitters.delete(fn); };
  }

  clear() { this.pool.push(...this.parts); this.parts.length = 0; this.emitters.clear(); }

  private start() { if (!this.on) { this.on = true; gsap.ticker.add(this.tick); } }
  private stop() { this.on = false; gsap.ticker.remove(this.tick); this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); }

  private tick = (time: number, deltaMs: number) => {
    const dt = Math.min(0.05, deltaMs / 1000);
    for (const e of this.emitters) e(dt, time);
    const { ctx, parts, dpr } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    let additive = false;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.life >= p.max || p.y > this.h + 90 || p.y < -160 || p.x < -140 || p.x > this.w + 140) {
        parts[i] = parts[parts.length - 1]; parts.pop(); this.pool.push(p); continue;
      }
      p.vy += p.g * dt;
      if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.flip += p.vf * dt;
      const k = p.life / p.max;
      let a = k > 0.68 ? 1 - (k - 0.68) / 0.32 : 1;
      const s0 = p.life < p.grow ? p.life / p.grow : 1;
      if (p.twinkle) a *= 0.45 + 0.55 * Math.sin(p.phase + p.life * 7);
      if (a <= 0.01) continue;
      const s = (p.size / 96) * (0.35 + 0.65 * s0) * dpr;
      const x = (p.x + (p.sway ? Math.sin(p.phase + p.life * p.swayF * 2) * p.sway : 0)) * dpr;
      const c = Math.cos(p.rot) * s, sn = Math.sin(p.rot) * s;
      const f = p.vf ? 0.3 + 0.7 * Math.abs(Math.cos(p.flip)) : 1;
      if (p.add !== additive) { additive = p.add; ctx.globalCompositeOperation = additive ? 'lighter' : 'source-over'; }
      ctx.globalAlpha = Math.max(0, Math.min(1, a * p.alpha));
      ctx.setTransform(c, sn, -sn * f, c * f, x, p.y * dpr);
      ctx.drawImage(p.img, -48, -48);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (!parts.length && !this.emitters.size) this.stop();
  };

  destroy() { this.offEnv(); this.emitters.clear(); this.parts.length = 0; gsap.ticker.remove(this.tick); this.on = false; }
}
