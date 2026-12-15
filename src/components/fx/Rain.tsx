import gsap from 'gsap';
import { useEffect, useRef, type MutableRefObject } from 'react';
import { env, rnd } from '../../lib/env';

export interface RainState {
  /** Сила дождя от 0 до 1 */
  power: number;
  /** Зонтик: капли разбиваются о его купол */
  shield: { x: number; y: number; w: number } | null;
  /** Высота земли, доля экрана */
  ground: number;
}

/** Мягкий дождь с брызгами. Меняется на лету через state. */
export function Rain({ state }: { state: MutableRefObject<RainState> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!; const c = cv.getContext('2d')!;
    let k = 1;
    const size = () => { k = Math.min(1.5, env.dpr); cv.width = Math.round(env.w * k); cv.height = Math.round(env.h * k); };
    size(); const off = env.onChange(size);
    const N = Math.round(150 * env.amount) + 20;
    const drops = Array.from({ length: N }, (_, i) => ({ x: rnd(-0.1, 1.15), y: rnd(-1, 1), z: 0.35 + (i / N) * 0.65 }));
    const rings: { x: number; y: number; t: number; z: number; top: boolean }[] = [];
    const SL = 0.16; // наклон
    const tick = (_t: number, ms: number) => {
      const dt = Math.min(0.05, ms / 1000), { power, shield, ground } = state.current, W = env.w, H = env.h;
      c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); c.lineCap = 'round';
      const live = Math.floor(N * power);
      for (let i = 0; i < N; i++) {
        const d = drops[i], v = (620 + 520 * d.z) * (0.72 + 0.28 * power);
        d.y += (v * dt) / H; d.x -= (v * dt * SL) / W;
        const px = d.x * W, py = d.y * H, floor = H * (ground + (d.z - 0.35) * 0.2);
        let hit = py >= floor, top = false;
        if (shield && d.z > 0.5) { const u = (px - shield.x) / (shield.w / 2); if (Math.abs(u) < 1 && py > shield.y - Math.sqrt(1 - u * u) * shield.w * 0.3 && py < shield.y + 40) { hit = true; top = true; } }
        if (hit) {
          if (i < live && rings.length < 46 && Math.random() < (top ? 0.8 : 0.5)) rings.push({ x: px, y: top ? py : floor, t: 0, z: d.z, top });
          d.y = -rnd(0.02, 0.5); d.x = rnd(0, 1.2); continue;
        }
        if (i >= live || py < -40) continue;
        const len = 11 + 17 * d.z;
        c.globalAlpha = 0.16 + 0.36 * d.z; c.strokeStyle = '#f2ecff'; c.lineWidth = 0.8 + 1.1 * d.z;
        c.beginPath(); c.moveTo(px, py); c.lineTo(px + len * SL, py - len); c.stroke();
      }
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]; r.t += dt * 2.5;
        if (r.t >= 1) { rings.splice(i, 1); continue; }
        c.globalAlpha = (1 - r.t) * 0.6; c.strokeStyle = '#fff'; c.lineWidth = 1.3;
        if (r.top) { for (const s of [-1, 1]) { c.beginPath(); c.arc(r.x + s * 9 * r.t, r.y - 11 * r.t + 17 * r.t * r.t, 1.5, 0, 7); c.fillStyle = '#fff'; c.fill(); } }
        else { c.beginPath(); c.ellipse(r.x, r.y, 3 + 15 * r.t * r.z, 1 + 4.5 * r.t * r.z, 0, 0, 7); c.stroke(); }
      }
      c.globalAlpha = 1;
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); off(); };
  }, [state]);
  return <canvas ref={ref} className="ambient" aria-hidden />;
}
