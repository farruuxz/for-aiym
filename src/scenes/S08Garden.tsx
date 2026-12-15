import { useEffect, useRef, useState } from 'react';
import type { SceneProps } from '../App';
import { Cat } from '../components/cats/Cat';
import type { Emotion } from '../components/cats/types';
import { Ambient } from '../components/fx/Layers';
import { Tuft } from '../components/scenery';
import { Button } from '../components/ui/Button';
import { HandText } from '../components/ui/HandText';
import { HiddenNote } from '../components/ui/HiddenNote';
import { config } from '../config';
import { s8, ui } from '../content';
import { sound } from '../lib/audio';
import { env } from '../lib/env';
import { centerOf, fx } from '../lib/fx';
import { Garden } from '../lib/garden';
import { emit, useStore } from '../lib/store';
import './s08.css';

/** Сумерки. Сад, который вырастает от её касаний. */
export default function S08Garden({ next }: SceneProps) {
  const cv = useRef<HTMLCanvasElement>(null), g = useRef<Garden | null>(null), cat = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [line, setLine] = useState(0);
  const [late, setLate] = useState(false);
  const [done, setDone] = useState<0 | 1 | 2>(0);
  const [mood, setMood] = useState<Emotion>('smile');
  const egg = useStore((s) => s.egg);
  const moodT = useRef(0), nR = useRef(0);

  useEffect(() => {
    const garden = new Garden(cv.current!, config.recipientName, 0.56); g.current = garden;
    garden.onBloom = (x, y, k) => { sound.grow(k); fx.sparkles(x, y, 7, 34); if (k % 4 === 0) { garden.butterfly(x, y, 1); sound.flutter(); } };
    // несколько цветов уже растут, чтобы сад не был пустым
    const start = setTimeout(() => { [[0.1, 0.6], [0.9, 0.58], [0.36, 0.585]].forEach(([x, y]) => garden.plant(env.w * x, env.h * y, true)); }, 500);
    const a = setTimeout(() => setLine(1), 700), b = setTimeout(() => setLine(2), 5200), c = setTimeout(() => setLate(true), 24000);
    return () => { garden.destroy(); g.current = null; [start, a, b, c].forEach(clearTimeout); clearTimeout(moodT.current); };
  }, []);

  const tap = (e: React.PointerEvent) => {
    if (done || !g.current) return;
    const { clientX: x, clientY: y } = e, hit = g.current.hit(x, y);
    if (hit) { g.current.butterfly(hit.hx, hit.hy, 2); sound.flutter(); sound.chime(7); fx.flowers(hit.hx, hit.hy, 8); return; }
    g.current.plant(x, y); sound.pop(n % 7); nR.current++; setN(nR.current);
    setMood(nR.current % 3 === 0 ? 'star' : 'happy'); clearTimeout(moodT.current); moodT.current = window.setTimeout(() => setMood('smile'), 1200);
  };
  const gather = () => {
    if (!g.current) return;
    setDone(1); setMood('love'); sound.rise(9); g.current.toHeart(); fx.petals(50);
    setTimeout(() => { const c = g.current?.center; if (c) { sound.gift(); fx.heartShape(c.x, c.y, 60, 1.9); fx.sparkles(c.x, c.y, 40, c.s * 1.6); } setDone(2); }, env.reduced ? 300 : 3500);
  };
  const canGather = (n >= 6 || late) && line >= 2 && !done;

  return (
    <div className={`scene s8 ${done ? 'is-done' : ''}`} onPointerDown={tap}>
      <div className="s8-sun" />
      <svg className="absolute s8-back" viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path d="M-10 120C100 60 190 70 290 108C400 44 520 40 630 100C700 74 770 86 820 110V270H-10Z" fill="#7d7bb8" opacity={0.7} /><path d="M-10 166C120 112 260 122 360 150C500 104 660 118 820 166V270H-10Z" fill="#5f7fa0" opacity={0.85} />
        <g fill="#54708f">{[[60, 140, 1], [104, 134, 0.8], [700, 138, 1.05], [742, 146, 0.8], [646, 134, 0.7]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><rect x={-4} y={-4} width={8} height={26} rx={3} /><circle cy={-26} r={24} /><circle cx={-16} cy={-14} r={16} /><circle cx={16} cy={-14} r={16} /></g>)}</g>
      </svg>
      <div className="absolute s8-ground" />
      <Ambient kind="petals" rate={0.45} />
      <Ambient kind="fireflies" rate={1.1} />
      <canvas ref={cv} className="ambient" aria-hidden />
      <svg className="absolute s8-grass" viewBox="0 0 800 120" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path d="M-10 60C140 34 260 48 400 50C540 52 680 36 820 60V130H-10Z" fill="#2c5a55" />{Array.from({ length: 26 }, (_, i) => <Tuft key={i} x={12 + i * 31} y={58 + ((i * 7) % 5) * 2} s={1 + ((i * 3) % 4) * 0.18} c={i % 2 ? '#3f7a68' : '#357064'} />)}
      </svg>

      <div ref={cat} className="s8-cat" onPointerDown={(e) => e.stopPropagation()}>
        <Cat emotion={mood} pose="holdW" prop={<Can />} label={ui.catLabel} onTap={() => { const c = centerOf(cat.current); sound.purr(1.1); fx.hearts(c.x, c.y - c.h * 0.2, 7, 0.7); setMood('shy'); clearTimeout(moodT.current); moodT.current = window.setTimeout(() => setMood('smile'), 1400); }} />
      </div>
      <HiddenNote i={3} className="s8-note" />
      <button type="button" className={`s8-egg ${egg ? 'was' : ''}`} aria-label="Что-то блестит в траве" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { const c = centerOf(e.currentTarget); emit('egg', { x: c.x, y: c.y }); }}>
        <svg viewBox="0 0 60 72" aria-hidden><path d="M30 4C46 4 56 28 56 44C56 60 45 69 30 69C15 69 4 60 4 44C4 28 14 4 30 4Z" fill="#ffd9e6" stroke="#c4587a" strokeWidth={3.600} /><path d="M6 36Q12 28 18 36T30 36T42 36T54 36" fill="none" stroke="#a88df0" strokeWidth={4.500} strokeLinecap="round" /><path d="M30 46C27.500 41 21 43 23 48C24.500 51.500 28 53 31 55.500C33 52.500 36 49.500 36 46C36 41.500 30.500 41.500 30 46Z" fill="#f2456f" /><ellipse cx={20} cy={22} rx={4} ry={7} fill="#fff" opacity={0.8} transform="rotate(24 20 22)" /></svg>
      </button>
      <svg className="absolute s8-tufts" viewBox="0 0 90 40" aria-hidden><Tuft x={16} y={38} s={1.5} c="#3f7a68" /><Tuft x={40} y={40} s={1.7} c="#357064" /><Tuft x={66} y={38} s={1.5} c="#3f7a68" /></svg>

      <div className="scene-ui s8-ui">
        {!done && <div className="s8-text" aria-live="polite">
          {line >= 1 && <HandText className="hand t-md" text={s8.lines[0]} step={0.13} />}
          {line >= 2 && <HandText className="hand t-md" text={s8.lines[1]} step={0.13} />}
        </div>}
        <div className="min-h-0 grow" />
        {line >= 2 && n === 0 && !done && <p className="s8-hint fade-in">{s8.hint}</p>}
        {canGather && <Button className="pop-in" onPointerDown={(e) => e.stopPropagation()} onClick={gather}>{s8.gather}</Button>}
        {done === 2 && <Button className="pop-in" onPointerDown={(e) => e.stopPropagation()} onClick={() => next({ cover: 'night' })}>{s8.next}</Button>}
      </div>
    </div>
  );
}

const Can = () => (
  <g transform="translate(150 246)" strokeLinejoin="round" strokeLinecap="round">
    <path d="M30 4L62 -24L70 -16L36 26" fill="#8fd0c4" stroke="#3f7f78" strokeWidth={4} /><path d="M56 -30L76 -10" stroke="#3f7f78" strokeWidth={8} /><path d="M-34 -14C-60 -20 -62 26 -34 26" fill="none" stroke="#3f7f78" strokeWidth={8} />
    <path d="M-36 -22H36L32 34Q31 40 24 40H-24Q-31 40 -32 34Z" fill="#a9e0d5" stroke="#3f7f78" strokeWidth={4} /><ellipse cy={-22} rx={36} ry={8} fill="#5fa79c" stroke="#3f7f78" strokeWidth={4} />
    <path d="M0 4C-3 -3 -13 -2 -12 6C-11 13 -4 16 0 21C4 16 11 13 12 6C13 -2 3 -3 0 4Z" fill="#fff" />
  </g>
);
