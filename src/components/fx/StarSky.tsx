import gsap from 'gsap';
import { useEffect, useRef, type MutableRefObject } from 'react';
import { env, rnd } from '../../lib/env';
import { sprite } from '../../lib/sprites';

export interface SkyApi { meteor: (x?: number, y?: number) => void; parX: number; parY: number }

/** Звёздное небо: млечный путь, мерцающие звёзды в трёх слоях, метеоры и параллакс. */
export function StarSky({ api, density = 1, milky = true, meteors = true }: { api?: MutableRefObject<SkyApi>; density?: number; milky?: boolean; meteors?: boolean }) {
  const back = useRef<HTMLCanvasElement>(null), front = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const A = back.current!, B = front.current!, cb = A.getContext('2d')!, cf = B.getContext('2d')!;
    let k = 1, W = 0, H = 0;
    type S = { x: number; y: number; r: number; z: number; p: number; f: number; c: number };
    let stars: S[] = [];
    const tints = ['#ffffff', '#ffe9c9', '#e2dcff', '#ffdcea'];
    const build = () => {
      k = env.dpr; W = env.w + 60; H = env.h + 60;
      for (const c of [A, B]) { c.width = Math.round(W * k); c.height = Math.round(H * k); c.style.width = `${W}px`; c.style.height = `${H}px`; }
      cb.setTransform(k, 0, 0, k, 0, 0); cb.clearRect(0, 0, W, H);
      if (milky) {
        const L = Math.hypot(W, H);
        cb.save(); cb.translate(W * 0.52, H * 0.4); cb.rotate(-0.95);
        for (let i = 0; i < 26; i++) {
          const x = rnd(-L * 0.6, L * 0.6), y = rnd(-1, 1) * L * 0.07, r = rnd(50, 150);
          const g = cb.createRadialGradient(x, y, 0, x, y, r); const col = ['176,140,255', '255,170,214', '140,160,255'][i % 3];
          g.addColorStop(0, `rgba(${col},.12)`); g.addColorStop(1, `rgba(${col},0)`); cb.fillStyle = g; cb.fillRect(x - r, y - r, r * 2, r * 2);
        }
        for (let i = 0; i < 620; i++) {
          const y = (Math.random() + Math.random() + Math.random() - 1.5) * L * 0.15;
          cb.globalAlpha = rnd(0.12, 0.62); cb.fillStyle = tints[i % 4]; cb.beginPath(); cb.arc(rnd(-L * 0.62, L * 0.62), y, rnd(0.3, 0.95), 0, 7); cb.fill();
        }
        cb.restore();
      }
      cb.globalAlpha = 1;
      const N = Math.round(((W * H) / 3300) * density * (0.55 + 0.45 * env.amount));
      stars = Array.from({ length: N }, (_, i) => ({ x: rnd(W), y: rnd(H) ** 1 * 0.95, r: i % 11 === 0 ? rnd(1.4, 2.2) : rnd(0.5, 1.25), z: [0.3, 0.6, 1][i % 3], p: rnd(6.28), f: rnd(0.5, 2.2), c: i % 4 }));
    };
    build(); const off = env.onChange(build);

    type M = { x: number; y: number; vx: number; vy: number; t: number; d: number };
    const ms: M[] = [];
    const meteor = (x?: number, y?: number) => {
      if (ms.length > 4) return;
      const a = rnd(0.45, 0.75), v = rnd(520, 780), right = (x ?? rnd(W)) < W * 0.3;
      ms.push({ x: (x ?? rnd(W * 0.35, W * 1.05)) + 30, y: (y ?? rnd(-20, H * 0.28)) + 30, vx: Math.cos(a) * v * (right ? 1 : -1), vy: Math.sin(a) * v, t: 0, d: rnd(0.75, 1.15) });
    };
    if (api) api.current.meteor = meteor;
    let nextM = 3.2, sx = 0, sy = 0;
    const tick = (time: number, ms0: number) => {
      const dt = Math.min(0.05, ms0 / 1000);
      const tx = api?.current.parX ?? 0, ty = api?.current.parY ?? 0;
      sx += (tx - sx) * Math.min(1, dt * 3.2); sy += (ty - sy) * Math.min(1, dt * 3.2);
      A.style.transform = `translate3d(${(-sx * 7).toFixed(2)}px,${(-sy * 5).toFixed(2)}px,0)`;
      cf.setTransform(k, 0, 0, k, 0, 0); cf.clearRect(0, 0, W, H);
      for (const s of stars) {
        const a = env.reduced ? 0.8 : 0.35 + 0.65 * Math.abs(Math.sin(s.p + time * s.f));
        cf.globalAlpha = a; cf.fillStyle = tints[s.c];
        const x = s.x - sx * 24 * s.z, y = s.y - sy * 18 * s.z;
        if (s.r > 1.4) { const q = s.r * 9 * (0.8 + a * 0.4); cf.drawImage(sprite(s.c === 1 ? 'glowY' : s.c === 3 ? 'glow' : 'glowP'), x - q / 2, y - q / 2, q, q); }
        else { cf.beginPath(); cf.arc(x, y, s.r, 0, 7); cf.fill(); }
      }
      if (meteors && !env.reduced) { nextM -= dt; if (nextM <= 0) { meteor(); nextM = rnd(2.6, 6.2); } }
      for (let i = ms.length - 1; i >= 0; i--) {
        const m = ms[i]; m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.t > m.d) { ms.splice(i, 1); continue; }
        const f = Math.sin((m.t / m.d) * Math.PI), l = 0.21 * f, x2 = m.x - m.vx * l, y2 = m.y - m.vy * l;
        const g = cf.createLinearGradient(m.x, m.y, x2, y2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.35, 'rgba(255,214,236,.5)'); g.addColorStop(1, 'rgba(200,170,255,0)');
        cf.globalAlpha = f; cf.strokeStyle = g; cf.lineWidth = 2.4; cf.lineCap = 'round'; cf.beginPath(); cf.moveTo(m.x, m.y); cf.lineTo(x2, y2); cf.stroke();
        cf.drawImage(sprite('glow'), m.x - 11, m.y - 11, 22, 22);
      }
      cf.globalAlpha = 1;
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); off(); };
  }, [api, density, milky, meteors]);
  return <><canvas ref={back} className="sky-cv" aria-hidden /><canvas ref={front} className="sky-cv" aria-hidden /></>;
}

/** Небо чуть поворачивается за пальцем, мышью или наклоном телефона */
export function useParallax(api: MutableRefObject<SkyApi>) {
  useEffect(() => {
    if (env.reduced) return;
    const move = (e: PointerEvent) => { api.current.parX = (e.clientX / env.w - 0.5) * 2; api.current.parY = (e.clientY / env.h - 0.5) * 2; document.documentElement.style.setProperty('--px', api.current.parX.toFixed(3)); document.documentElement.style.setProperty('--py', api.current.parY.toFixed(3)); };
    let b0: number | null = null;
    const tilt = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      b0 ??= e.beta;
      b0 += (e.beta - b0) * 0.01;
      api.current.parX = Math.max(-1, Math.min(1, e.gamma / 24)); api.current.parY = Math.max(-1, Math.min(1, (e.beta - b0) / 20));
      document.documentElement.style.setProperty('--px', api.current.parX.toFixed(3)); document.documentElement.style.setProperty('--py', api.current.parY.toFixed(3));
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('deviceorientation', tilt, { passive: true });
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('deviceorientation', tilt); document.documentElement.style.setProperty('--px', '0'); document.documentElement.style.setProperty('--py', '0'); };
  }, [api]);
}
