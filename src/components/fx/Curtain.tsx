import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { env } from '../../lib/env';
import { heartPath, sprite, type Sprite } from '../../lib/sprites';

export type CurtainKind = 'heart' | 'circle' | 'bloom' | 'clouds' | 'petals' | 'night' | 'fade';
export interface CurtainSpec { cover: CurtainKind; reveal?: CurtainKind; x?: number; y?: number; color?: string; color2?: string }

const DEF: Record<CurtainKind, [string, string]> = {
  heart: ['#ff9db8', '#ffd3de'], circle: ['#f0567d', '#ff8fac'], bloom: ['#fff4f7', '#ffd0de'], clouds: ['#fff4f8', '#ffdbe7'],
  petals: ['#ffe3ec', '#ffc9d8'], night: ['#241a45', '#4a3a7c'], fade: ['#fff0f4', '#fff0f4'],
};

/** Занавес между сценами: закрывает экран, даёт сменить сцену и открывает новую. */
class CurtainStage {
  canvas: HTMLCanvasElement | null = null;
  private ctx!: CanvasRenderingContext2D;
  private k = 1;
  private seeds = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random(), Math.random()]);
  busy = false;

  mount(c: HTMLCanvasElement) { this.canvas = c; this.ctx = c.getContext('2d')!; }

  async play(spec: CurtainSpec, swap: () => void | Promise<void>) {
    const c = this.canvas;
    if (!c) { await swap(); return; }
    this.busy = true;
    this.k = Math.min(1.5, env.dpr);
    c.width = Math.round(env.w * this.k); c.height = Math.round(env.h * this.k);
    c.style.display = 'block';
    const cover = env.reduced ? 'fade' : spec.cover, reveal = env.reduced ? 'fade' : spec.reveal ?? spec.cover;
    const col = spec.color ?? DEF[spec.cover][0], col2 = spec.color2 ?? DEF[spec.cover][1];
    const x = spec.x ?? env.w / 2, y = spec.y ?? env.h * 0.46;
    const run = (kind: CurtainKind, phase: 'in' | 'out', dur: number, ease: string) => new Promise<void>((done) => {
      const o = { p: 0 };
      // Занавес — только украшение: что бы ни случилось при рисовании, сцена должна открыться
      const draw = () => { try { this.draw(kind, phase, o.p, x, y, col, col2); } catch { /* пропускаем кадр */ } };
      gsap.to(o, { p: 1, duration: dur, ease, onUpdate: draw, onComplete: done });
      setTimeout(done, dur * 1000 + 2500);
    });
    const D: Record<CurtainKind, [number, number]> = { heart: [0.75, 1], circle: [0.62, 0.6], bloom: [0.8, 0.95], clouds: [1, 1.15], petals: [0.95, 1.05], night: [0.95, 1.1], fade: [0.3, 0.45] };
    try {
      await run(cover, 'in', D[cover][0], cover === 'heart' ? 'power2.in' : 'power2.inOut');
      this.solid(col, col2);
      await swap();
      await new Promise<void>((r) => { requestAnimationFrame(() => requestAnimationFrame(() => r())); setTimeout(r, 400); });
      await new Promise<void>((r) => setTimeout(r, 70));
      c.style.pointerEvents = 'none';
      await run(reveal, 'out', D[reveal][1], 'power2.inOut');
    } finally {
      c.style.display = 'none'; c.style.pointerEvents = '';
      this.busy = false;
    }
  }

  private bg(col: string, col2: string) {
    const g = this.ctx.createLinearGradient(0, 0, 0, env.h); g.addColorStop(0, col); g.addColorStop(1, col2); return g;
  }
  private solid(col: string, col2: string) {
    const c = this.ctx; c.setTransform(this.k, 0, 0, this.k, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = this.bg(col, col2); c.fillRect(0, 0, env.w, env.h);
  }

  private draw(kind: CurtainKind, phase: 'in' | 'out', p: number, x: number, y: number, col: string, col2: string) {
    const c = this.ctx, W = env.w, H = env.h, diag = Math.hypot(W, H);
    c.setTransform(this.k, 0, 0, this.k, 0, 0);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.clearRect(0, 0, W, H);
    const q = phase === 'in' ? p : 1 - p; // насколько экран закрыт
    switch (kind) {
      case 'fade': c.globalAlpha = q; c.fillStyle = this.bg(col, col2); c.fillRect(0, 0, W, H); break;
      case 'heart': {
        const s = diag * 1.35 * (1 - q) ** 1.7;
        c.fillStyle = this.bg(col, col2); c.fillRect(0, 0, W, H);
        if (s > 0.5) {
          c.globalCompositeOperation = 'destination-out'; c.beginPath(); heartPath(c, x, y, s); c.fill();
          c.globalCompositeOperation = 'source-over'; c.lineWidth = Math.min(16, s * 0.08); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineJoin = 'round'; c.beginPath(); heartPath(c, x, y, s); c.stroke();
        }
        break;
      }
      case 'circle': {
        if (phase === 'in') { c.fillStyle = this.bg(col, col2); c.beginPath(); c.arc(x, y, Math.max(0, p * diag * 1.02), 0, 7); c.fill(); }
        else { c.globalAlpha = q; c.fillStyle = this.bg(col, col2); c.fillRect(0, 0, W, H); }
        break;
      }
      case 'bloom': {
        const R = diag * 1.5 * (phase === 'in' ? p : 1) + 1;
        const g = c.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, '#fff'); g.addColorStop(0.45, col); g.addColorStop(0.78, col2); g.addColorStop(1, `${col2}00`);
        c.globalAlpha = phase === 'in' ? Math.min(1, p * 2.2) : q; c.fillStyle = phase === 'in' ? g : this.bg(col, col2); c.fillRect(0, 0, W, H);
        if (phase === 'in' && p > 0.6) { c.globalAlpha = (p - 0.6) / 0.4; c.fillStyle = this.bg(col, col2); c.fillRect(0, 0, W, H); }
        break;
      }
      case 'clouds': {
        c.globalAlpha = Math.max(0, (q - 0.55) / 0.45); c.fillStyle = this.bg(col, col2); c.fillRect(0, 0, W, H); c.globalAlpha = 1;
        const R = Math.max(W, H) * 0.2;
        for (let i = 0; i < 44; i++) {
          const [a, b, d, e] = this.seeds[i]; const side = i % 2 ? 1 : -1;
          const depth = a * 0.62, tx = side < 0 ? W * depth : W * (1 - depth), r0 = R * (0.62 + b * 0.75);
          const cx = tx + side * (1 - q) * (W * 0.75 + r0 * 1.6 + a * W * 0.4), cy = H * ((i / 44 + e * 0.1) % 1.04);
          c.fillStyle = i % 5 === 0 ? col2 : d > 0.5 ? '#ffffff' : col; c.beginPath(); c.arc(cx, cy, r0, 0, 7); c.fill();
        }
        break;
      }
      case 'petals': {
        const edge = phase === 'in' ? -0.35 + p * 1.7 : -0.35 + p * 1.7;
        const g = c.createLinearGradient(0, H * 0.25, W, H * 0.75);
        const a = Math.max(0, Math.min(1, edge - 0.3)), b = Math.max(0, Math.min(1, edge));
        if (phase === 'in') { g.addColorStop(0, col); if (a > 0) g.addColorStop(a, col2); g.addColorStop(Math.max(a, b), b >= 1 ? col2 : `${col2}00`); }
        else { g.addColorStop(0, `${col}00`); g.addColorStop(a, `${col}00`); g.addColorStop(Math.min(1, Math.max(a + 0.001, b)), a >= 1 ? `${col2}00` : col2); g.addColorStop(1, a >= 1 ? `${col2}00` : col2); }
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        const kinds: Sprite[] = ['petal', 'petal2', 'petalL'];
        for (let i = 0; i < 64; i++) {
          const [s1, s2, s3, s4] = this.seeds[i];
          const px = (edge - 0.1 + (s1 - 0.5) * 0.5) * W * 1.25 - W * 0.1, py = H * ((s2 + edge * 0.35 * (s3 + 0.3)) % 1.1) - 20;
          const rot = s4 * 6 + edge * 7 * (s3 - 0.4), z = 18 + s3 * 34;
          c.save(); c.translate(px, py); c.rotate(rot); c.scale(z / 96, (z / 96) * (0.45 + 0.55 * Math.abs(Math.cos(edge * 5 + s1 * 6)))); c.drawImage(sprite(kinds[i % 3]), -48, -48); c.restore();
        }
        break;
      }
      case 'night': {
        if (phase === 'in') {
          const e = p * 1.5; const g = c.createLinearGradient(0, 0, 0, H);
          const a = Math.min(1, Math.max(0, e - 0.5)), b = Math.min(1, e);
          g.addColorStop(0, col); g.addColorStop(a, col2); g.addColorStop(Math.max(a, b), b >= 1 && a >= 1 ? col2 : `${col2}00`);
          c.fillStyle = g; c.fillRect(0, 0, W, H);
          if (p > 0.75) { c.globalAlpha = (p - 0.75) * 4; c.fillStyle = this.bg(col, col2); c.fillRect(0, 0, W, H); }
        } else { c.globalAlpha = q; c.fillStyle = this.bg(col, col2); c.fillRect(0, 0, W, H); }
        c.fillStyle = '#fff';
        for (let i = 0; i < 60; i++) { const [s1, s2, s3] = this.seeds[i]; if (phase === 'in' && s2 > p * 1.4 - 0.3) continue; c.globalAlpha = q * (0.35 + 0.65 * s3); c.beginPath(); c.arc(s1 * W, s2 * H, 0.7 + s3 * 1.5, 0, 7); c.fill(); }
        break;
      }
    }
    c.globalAlpha = 1;
  }
}

export const curtain = new CurtainStage();

export function CurtainLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) curtain.mount(ref.current); }, []);
  return <canvas ref={ref} className="curtain" aria-hidden />;
}
