import { memo, useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';
import gsap from 'gsap';
import { CatHead } from './Head';
import { FACES, PAL, type Emotion, type Face, type Palette, type Who } from './types';

export type Pose = 'sit' | 'hold' | 'holdW' | 'open' | 'up' | 'beg' | 'wave' | 'cover' | 'side';

const ARM: Record<Pose, [number, number]> = {
  sit: [0, 0], hold: [-13, 13], holdW: [4, -4], open: [104, -104], up: [152, -152], beg: [-66, 66], wave: [12, -146], cover: [-104, 104], side: [28, -28],
};

/** Лапка: у плеча контур не замкнут, поэтому она «вырастает» из тела. */
export function Arm({ p, len = 44, w = 13, w2 = 15, toes = true }: { p: Palette; len?: number; w?: number; w2?: number; toes?: boolean }) {
  const d = `M${-w} 0C${-w - 1} ${len * 0.4} ${-w2} ${len * 0.6} ${-w2} ${len - w2 * 0.4}C${-w2} ${len + w2 * 0.9} ${w2} ${len + w2 * 0.9} ${w2} ${len - w2 * 0.4}C${w2} ${len * 0.6} ${w + 1} ${len * 0.4} ${w} 0`;
  return (
    <>
      <path d={`${d}Q0 -9 ${-w} 0Z`} fill={p.base} />
      <path d={d} fill="none" stroke={p.line} strokeWidth={4.6} strokeLinecap="round" />
      {toes && <path d={`M-5 ${len + w2 * 0.42}v-7M5 ${len + w2 * 0.42}v-7`} stroke={p.line} strokeWidth={3} strokeLinecap="round" opacity={0.7} />}
    </>
  );
}

export function Sole({ p, x, y, r = 0, s = 1 }: { p: Palette; x: number; y: number; r?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <ellipse rx={25} ry={20} fill={p.base} stroke={p.line} strokeWidth={4.8} />
      <path d="M-10 6C-10 -3 10 -3 10 6C10 13 -10 13 -10 6Z" fill="#ff9fb6" />
      <circle cx={-12.5} cy={-5} r={3.9} fill="#ff9fb6" /><circle cx={0} cy={-9.5} r={4.2} fill="#ff9fb6" /><circle cx={12.5} cy={-5} r={3.9} fill="#ff9fb6" />
    </g>
  );
}

const tailD = (t: number, flick: number, dir = 1, bx = 204, by = 290) => {
  const a = Math.sin(t * 1.7) * 9 * flick;
  const b = Math.sin(t * 1.7 - 0.9) * 15 * flick;
  const c = Math.sin(t * 1.7 - 1.8) * 20 * flick;
  const X = (v: number) => bx + dir * v;
  return `M${bx} ${by}C${X(42)} ${by + 8} ${X(66 + a)} ${by - 18} ${X(58 + a)} ${by - 52}C${X(52 + a)} ${by - 78} ${X(44 + b)} ${by - 92} ${X(66 + c)} ${by - 106}`;
};

export function Tail({ p, dir = 1, flick = 1, x, y, width = 21 }: { p: Palette; dir?: 1 | -1; flick?: number; x?: number; y?: number; width?: number }) {
  const g = useRef<SVGGElement>(null);
  useEffect(() => {
    const paths = g.current ? Array.from(g.current.querySelectorAll('path')) : [];
    const seed = Math.random() * 10;
    const still = document.documentElement.dataset.motion === 'less';
    const tick = (time: number, _d?: number, frame = 0) => {
      if (frame % 2) return;
      const d = tailD(time + seed, flick, dir, x, y);
      for (const el of paths) el.setAttribute('d', d);
    };
    tick(0);
    if (still) return;
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [dir, flick, x, y]);
  return (
    <g ref={g} fill="none" strokeLinecap="round">
      <path stroke={p.line} strokeWidth={width + 9} />
      <path stroke={p.base} strokeWidth={width} />
      <path stroke={p.patch} strokeWidth={width} pathLength={100} strokeDasharray="30 100" strokeDashoffset={-72} />
    </g>
  );
}

export interface CatProps {
  who?: Who;
  emotion?: Emotion;
  face?: Face;
  pose?: Pose;
  /** Предмет в лапках (рисуется перед телом) */
  prop?: ReactNode;
  /** Предмет маленький: рисуется поверх лапок */
  propFront?: boolean;
  /** Предмет поверх головы: шапочка, очки */
  wear?: ReactNode;
  /** Предмет за спиной: плащ, рюкзак */
  back?: ReactNode;
  tail?: boolean;
  shadow?: boolean;
  look?: boolean;
  flick?: number;
  className?: string;
  style?: CSSProperties;
  onTap?: (e: React.MouseEvent) => void;
  label?: string;
}

/** Котик целиком. Рисуется в поле 300 × 330. */
export const Cat = memo(function Cat({
  who = 'him', emotion = 'calm', face, pose = 'sit', prop, propFront, wear, back, tail = true, shadow = true, look = true, flick = 1, className = '', style, onTap, label,
}: CatProps) {
  const p = PAL[who];
  const uid = `k${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const ref = useRef<SVGSVGElement>(null);
  const [la, ra] = ARM[pose];
  const plush = pose !== 'sit';
  const f = face ?? FACES[emotion];

  // Котик следит глазами за пальцем
  useEffect(() => {
    if (!look) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let box: DOMRect | null = null;
    let last = 0;
    const move = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const now = performance.now();
        if (!box || now - last > 400) { box = el.getBoundingClientRect(); last = now; }
        const dx = e.clientX - (box.left + box.width / 2);
        const dy = e.clientY - (box.top + box.height * 0.42);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 160);
        el.style.setProperty('--lx', `${((dx / d) * 5.5 * k).toFixed(2)}px`);
        el.style.setProperty('--ly', `${((dy / d) * 4.5 * k).toFixed(2)}px`);
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', move);
      cancelAnimationFrame(raf);
    };
  }, [look]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 300 330"
      className={`cat ${onTap ? 'cat-tap' : ''} ${className}`}
      style={style}
      role={onTap ? 'button' : 'img'}
      tabIndex={onTap ? 0 : undefined}
      aria-label={label ?? 'Котик'}
      onClick={onTap}
      onKeyDown={onTap ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(e as unknown as React.MouseEvent); } } : undefined}
    >
      <defs>
        <radialGradient id={`${uid}-b`} cx="46%" cy="26%" r="84%">
          <stop offset="0" stopColor={p.base} /><stop offset="0.55" stopColor={p.base} /><stop offset="1" stopColor={p.shade} />
        </radialGradient>
        <radialGradient id={`${uid}-s`}><stop offset="0" stopColor="#4b2748" stopOpacity="0.3" /><stop offset="0.6" stopColor="#4b2748" stopOpacity="0.14" /><stop offset="1" stopColor="#4b2748" stopOpacity="0" /></radialGradient>
      </defs>
      {shadow && <ellipse cx={152} cy={316} rx={104} ry={13} fill={`url(#${uid}-s)`} />}
      <g className="cat-breathe">
        {back}
        {tail && <Tail p={p} flick={flick} />}
        {plush ? (
          <g>
            <path d="M106 186C87 218 79 252 83 281C86 303 111 313 150 313C189 313 214 303 217 281C221 252 213 218 194 186Z" fill={`url(#${uid}-b)`} stroke={p.line} strokeWidth={5} />
            <ellipse cx={150} cy={268} rx={37} ry={35} fill="#fff" opacity={0.55} />
            <Sole p={p} x={110} y={303} r={-10} s={0.92} />
            <Sole p={p} x={190} y={303} r={10} s={0.92} />
          </g>
        ) : (
          <g>
            <path d="M106 186C90 216 72 246 72 282C72 306 100 313 150 313C200 313 228 306 228 282C228 246 210 216 194 186Z" fill={`url(#${uid}-b)`} stroke={p.line} strokeWidth={5} />
            <path d="M84 306C76 284 84 264 102 258M216 306C224 284 216 264 198 258" fill="none" stroke={p.line} strokeWidth={3.6} strokeLinecap="round" opacity={0.5} />
            <path d="M113 238C108 264 106 286 107 300C108 317 146 317 147 300L149 252L151 300C152 317 192 317 193 300C194 286 192 264 187 238Z" fill={p.base} />
            <path d="M113 240C108 264 106 286 107 300C108 317 146 317 147 300L149 258M187 240C192 264 194 286 193 300C192 317 152 317 151 300L149 258" fill="none" stroke={p.line} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M121 311v-7M132 311v-7M168 311v-7M179 311v-7" stroke={p.line} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
          </g>
        )}
        {who === 'him' ? <Scarf p={p} /> : <Moonlet />}
        <g className="cat-head">
          <CatHead who={who} face={f} id={uid} />
          {wear}
        </g>
        {prop && !propFront && <g className="cat-prop" transform="translate(12 34) scale(.92)">{prop}</g>}
        {plush && (
          <>
            <g className="cat-arm" style={{ transform: `translate(112px, 224px) rotate(${la}deg)` }}><g className={pose === 'open' ? 'cat-arm-wiggle' : undefined}><Arm p={p} /></g></g>
            <g className="cat-arm" style={{ transform: `translate(188px, 224px) rotate(${ra}deg)` }}><g className={pose === 'wave' ? 'cat-arm-wave' : pose === 'open' ? 'cat-arm-wiggle r' : undefined}><Arm p={p} /></g></g>
          </>
        )}
        {prop && propFront && <g className="cat-prop" transform="translate(12 36) scale(.92)">{prop}</g>}
      </g>
    </svg>
  );
});

export function Scarf({ p, flip }: { p: Palette; flip?: boolean }) {
  return (
    <g transform={flip ? 'translate(300 0) scale(-1 1)' : undefined} stroke="#7a5fc4" strokeWidth={4.2} strokeLinejoin="round">
      <path d="M176 214L204 208C210 226 214 244 213 262L187 267C187 248 183 230 176 214Z" fill={p.wear} />
      <path d="M184 236L210 231M187 252L213 247" stroke={p.wear2} strokeWidth={5.5} />
      <path d="M190 267V275M199 265.500V274M208 263.500V272" strokeWidth={3.6} strokeLinecap="round" />
      <path d="M88 193C112 218 188 218 212 193C217 201 218 209 213 217C188 240 112 240 87 217C82 209 83 201 88 193Z" fill={p.wear} />
      <path d="M112 222L107 209M133 229L130 215M167 229L170 215M188 222L193 209" stroke={p.wear2} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
}

/** Подвеска-полумесяц: «ай» — это луна */
export function Moonlet() {
  return (
    <g>
      <path d="M96 198C118 220 182 220 204 198" fill="none" stroke="#e86a8c" strokeWidth={6} strokeLinecap="round" />
      <path d="M154 214A12 12 0 1 0 161 232A9.500 9.500 0 1 1 154 214Z" fill="#ffd978" stroke="#c98a3c" strokeWidth={2.8} strokeLinejoin="round" />
    </g>
  );
}
