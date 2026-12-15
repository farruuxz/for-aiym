import { useEffect, useRef, type CSSProperties } from 'react';
import { env, rnd } from '../../lib/env';
import { fx } from '../../lib/fx';
import { ParticleField } from '../../lib/particles';

/** Верхний слой частиц: сердечки, искры, след за пальцем */
export function FxLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const off = fx.mount(ref.current);
    const move = (e: PointerEvent) => { if (e.pressure > 0 || e.pointerType === 'mouse') fx.trail(e.clientX, e.clientY); };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); off(); };
  }, []);
  return <canvas ref={ref} className="fx-layer" aria-hidden />;
}

export type AmbientKind = 'petals' | 'fireflies' | 'dust' | 'snowhearts' | 'embers';

/** Спокойные частицы внутри сцены, позади персонажей */
export function Ambient({ kind, rate = 1, className = '', style }: { kind: AmbientKind; rate?: number; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const rateRef = useRef(rate);
  rateRef.current = rate;
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const f = new ParticleField(cv, 120);
    let acc = kind === 'petals' ? 3 : 8;
    const per = { petals: 1.9, fireflies: 4.2, dust: 6, snowhearts: 2, embers: 5 }[kind];
    const spawn = (early = false) => {
      switch (kind) {
        case 'petals': f.emit({ x: rnd(-40, f.w * 1.1), y: early ? rnd(f.h * 0.7) : -24, exact: true, kinds: ['petal', 'petal', 'petal2'], vx: [-34, -6], vy: [34, 74], size: [11, 23], life: [9, 15], spin: [0.2, 1.2], sway: [12, 34], flip: true, alpha: [0.75, 1] }); break;
        case 'fireflies': f.emit({ x: rnd(f.w), y: rnd(f.h * 0.35, f.h), exact: true, kinds: ['glowY'], vx: [-9, 9], vy: [-15, 5], size: [9, 22], life: [3, 6], sway: [8, 28], twinkle: true, add: true }); break;
        case 'dust': f.emit({ x: rnd(f.w), y: rnd(f.h), exact: true, kinds: ['glow', 'glowY', 'glowP'], vx: [-6, 6], vy: [-14, -3], size: [5, 14], life: [3, 7], sway: [4, 16], twinkle: true, alpha: [0.4, 0.9] }); break;
        case 'snowhearts': f.emit({ x: rnd(f.w), y: -20, exact: true, kinds: ['pink', 'milk', 'lilac'], vy: [26, 60], vx: [-8, 8], size: [9, 18], life: [10, 16], sway: [8, 24], spin: [0, 0.5], alpha: [0.5, 0.9] }); break;
        case 'embers': f.emit({ x: rnd(f.w), y: f.h + 8, exact: true, kinds: ['glowY', 'glow'], vy: [-46, -18], vx: [-8, 8], size: [4, 11], life: [4, 8], sway: [8, 20], twinkle: true, alpha: [0.5, 1], add: true }); break;
      }
    };
    for (let i = 0; i < acc * env.amount + 2; i++) spawn(true);
    acc = 0;
    const stop = f.emitter((dt) => { acc += dt * per * rateRef.current * env.amount; while (acc >= 1) { acc--; spawn(); } });
    return () => { stop(); f.destroy(); };
  }, [kind]);
  return <canvas ref={ref} className={`ambient ${className}`} style={style} aria-hidden />;
}
