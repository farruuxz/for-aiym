import { memo, useEffect, useId, useRef } from 'react';
import { FACES, PAL, type Brows, type Ears, type Emotion, type Eyes, type Face, type Mouth, type Palette, type Who } from './types';

export const HEAD = 'M150 50C97 50 51 83 46 133C41 183 88 207 150 207C212 207 259 183 254 133C249 83 203 50 150 50Z';
const EAR_L = 'M55 118C45 80 41 43 56 28C68 16 101 40 124 66L126 116Z';
const EAR_IN = 'M68 92C61 68 60 49 67 43C75 38 94 51 110 64Z';
const HEART = 'M0 -5C-3.4 -13 -16 -12.4 -16 -1.6C-16 7.6 -5.4 13 0 18.6C5.4 13 16 7.6 16 -1.6C16 -12.4 3.4 -13 0 -5Z';
const STAR4 = 'M0 -9C1.1 -2.6 2.6 -1.1 9 0C2.6 1.1 1.1 2.6 0 9C-1.1 2.6 -2.6 1.1 -9 0C-2.6 -1.1 -1.1 -2.6 0 -9Z';

const EAR_ROT: Record<Ears, [number, number, number]> = {
  up: [0, 0, 0], perk: [4, 4, -3], down: [-17, -17, 5], droop: [-31, -31, 12], uneven: [-17, 3, 2], back: [-8, -8, 2],
};

function Ball({ p, rx, ry, id, hi = 1, star }: { p: Palette; rx: number; ry: number; id: string; hi?: number; star?: boolean }) {
  return (
    <>
      <ellipse rx={rx} ry={ry} fill={`url(#${id}-eye)`} />
      <ellipse cx={0} cy={ry * 0.5} rx={rx * 0.62} ry={ry * 0.34} fill={p.eyeC} opacity={0.55} />
      <g className="cat-shine">
        {star ? (
          <path d={STAR4} fill="#fff" transform={`translate(${rx * 0.16} ${-ry * 0.2}) scale(${rx / 13})`} />
        ) : (
          <ellipse cx={rx * 0.32} cy={-ry * 0.4} rx={rx * 0.36 * hi} ry={ry * 0.34 * hi} fill="#fff" />
        )}
        <circle cx={-rx * 0.4} cy={ry * 0.36} r={rx * 0.19} fill="#fff" opacity={0.92} />
        {rx > 16 && <circle cx={rx * 0.42} cy={ry * 0.46} r={rx * 0.1} fill="#fff" opacity={0.85} />}
      </g>
    </>
  );
}

function Eye({ kind, side, p, id, who }: { kind: Eyes; side: -1 | 1; p: Palette; id: string; who: Who }) {
  const st = { fill: 'none', stroke: p.eyeA, strokeWidth: 5.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const lash = who === 'her' && (
    <path d={side < 0 ? 'M-13 -9L-19 -13M-15 -3L-21.5 -4.5' : 'M13 -9L19 -13M15 -3L21.5 -4.5'} {...st} strokeWidth={3.4} />
  );
  switch (kind) {
    case 'open': return <g className="cat-blink">{lash}<Ball p={p} rx={15} ry={17.5} id={id} /></g>;
    case 'up': return <g className="cat-blink" transform="translate(0 -4)">{lash}<Ball p={p} rx={14} ry={16} id={id} star /></g>;
    case 'big': return <g className="cat-blink">{lash && <g transform={`translate(${side * 7} -5)`}>{lash}</g>}<Ball p={p} rx={20.5} ry={22.5} id={id} /></g>;
    case 'mega': return <g className="cat-blink">{lash && <g transform={`translate(${side * 13} -9)`}>{lash}</g>}<Ball p={p} rx={27} ry={29} id={id} hi={1.06} /></g>;
    case 'tear': return (
      <g className="cat-blink">
        {lash && <g transform={`translate(${side * 4} -3)`}>{lash}</g>}
        <Ball p={p} rx={17.5} ry={19.5} id={id} />
        <path d="M-15 11Q-7 20 0 16Q8 21 15 11Q10 21 0 21.5Q-10 21 -15 11Z" fill="#d7ecff" opacity={0.95} />
      </g>
    );
    case 'star': return <g>{lash}<Ball p={p} rx={17.5} ry={19.5} id={id} star /></g>;
    case 'heart': return <g className="cat-beat"><path d={HEART} fill="#ff5f87" transform="scale(1.28) translate(0 -2)" /><ellipse cx={-9} cy={-9} rx={4.6} ry={3} fill="#fff" opacity={0.85} transform="rotate(-30 -9 -9)" /></g>;
    case 'happy': return <path d="M-15 6Q0 -15 15 6" {...st} />;
    case 'closed': return <g><path d="M-15 -2Q0 13 15 -2" {...st} />{who === 'her' && <path d={side < 0 ? 'M-13 2L-18 7M-6 6L-8 12' : 'M13 2L18 7M6 6L8 12'} {...st} strokeWidth={3.2} />}</g>;
    case 'wink': return side < 0 ? <g>{lash}<Ball p={p} rx={13.5} ry={16} id={id} /></g> : <path d="M-14 5Q0 -13 14 5" {...st} />;
    case 'squeeze': return <path d={side < 0 ? 'M-11 -10L9 0L-11 10' : 'M11 -10L-9 0L11 10'} {...st} />;
    case 'shock': return <g><circle r={18} fill="#fff" stroke={p.line} strokeWidth={4} /><circle r={5.2} fill={p.eyeA} /></g>;
    case 'side': return <g className="cat-blink">{lash}<g transform="translate(5 1)"><Ball p={p} rx={12.5} ry={15} id={id} /></g></g>;
    case 'away': return <g transform="translate(-5 5)">{lash}<Ball p={p} rx={13} ry={14} id={id} /></g>;
    case 'half': return (
      <g>
        <clipPath id={`${id}-half${side < 0 ? 'l' : 'r'}`}><rect x={-20} y={-3} width={40} height={30} /></clipPath>
        <g clipPath={`url(#${id}-half${side < 0 ? 'l' : 'r'})`}><Ball p={p} rx={14} ry={16} id={id} hi={0.7} /></g>
        <path d="M-16 -3L16 -3" {...st} />
      </g>
    );
    case 'dizzy': return <path className="cat-dizzy" d="M0 0C3 -3 7 1 4 5C0 10 -8 7 -9 0C-10 -9 1 -14 8 -10C15 -6 16 5 11 11" {...st} strokeWidth={4} />;
  }
}

function MouthShape({ kind, p }: { kind: Mouth; p: Palette }) {
  const st = { fill: 'none', stroke: p.eyeA, strokeWidth: 4.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const W = 'M-14 0Q-13 8.5 -6.6 8.5Q0 8.5 0 1Q0 8.5 6.6 8.5Q13 8.5 14 0';
  switch (kind) {
    case 'w': return <path d={W} {...st} />;
    case 'smile': return <path d="M-15 -1Q-13 10 -6.6 9Q-1 8.5 0 2Q1 8.5 6.6 9Q13 10 15 -1" {...st} />;
    case 'open': return (
      <g>
        <path d="M-11 5.5C-10 22 -5 27 0 27C5 27 10 22 11 5.5Q5 9 0 4Q-5 9 -11 5.5Z" fill="#b63a58" stroke={p.eyeA} strokeWidth={3.8} strokeLinejoin="round" />
        <path d="M-6.5 20C-5 14.5 5 14.5 6.5 20C5 25 2.5 25.6 0 25.6C-2.5 25.6 -5 25 -6.5 20Z" fill="#ff9db1" />
        <path d={W} {...st} />
      </g>
    );
    case 'grin': return <path d="M-18 1Q0 24 18 1Q0 8 -18 1Z" fill="#fff" stroke={p.eyeA} strokeWidth={4} strokeLinejoin="round" />;
    case 'yell': return <g><path d="M0 2C13 2 15 12 13 22C11 31 -11 31 -13 22C-15 12 -13 2 0 2Z" fill="#b63a58" stroke={p.eyeA} strokeWidth={4} /><path d="M-8 24C-6 17 6 17 8 24C5 28 -5 28 -8 24Z" fill="#ff9db1" /></g>;
    case 'sad': return <path d="M-11 11Q0 -1 11 11" {...st} />;
    case 'wobble': return <path d="M-13 6Q-9.5 0.5 -6 5.5T1 5.5T7.5 5.5T13 5" {...st} />;
    case 'o': return <ellipse cy={8} rx={5.6} ry={7} fill="#b63a58" stroke={p.eyeA} strokeWidth={3.8} />;
    case 'blep': return <g><path d="M-1 7.5C-1 19 12 19 11.4 7Z" fill="#ff8ea8" stroke={p.eyeA} strokeWidth={3.4} strokeLinejoin="round" /><path d={W} {...st} /></g>;
    case 'kiss': return <path d="M-3 -1C6 -2 7 5 0 6C8 6 8 14 -3 13" {...st} />;
    case 'flat': return <path d="M-8 6L9 4" {...st} />;
    case 'tiny': return <path d="M-6 3Q-5.5 7.5 -3 7.5Q0 7.5 0 3.5Q0 7.5 3 7.5Q5.5 7.5 6 3" {...st} strokeWidth={3.8} />;
    case 'smirk': return <path d="M-13 3Q-12 9 -6 8.5Q0 8 0 1Q1 9 8 8.5Q15 8 17 -2" {...st} />;
  }
}

const BROW: Record<Brows, [string, string] | null> = {
  none: null,
  worried: ['M-15 4Q-4 -5 10 -9', 'M15 4Q4 -5 -10 -9'],
  soft: ['M-12 1Q-2 -5 9 -5', 'M12 1Q2 -5 -9 -5'],
  up: ['M-12 -2Q0 -10 12 -2', 'M12 -2Q0 -10 -12 -2'],
  angry: ['M-13 -6Q0 -3 12 4', 'M13 -6Q0 -3 -12 4'],
  one: ['M-12 1L10 1', 'M12 -7Q0 -13 -11 -5'],
};

export interface HeadProps {
  who: Who;
  emotion?: Emotion;
  face?: Face;
  /** Лицо не рисуется: голова видна со спины */
  behind?: boolean;
  accessory?: boolean;
  id?: string;
}

/** Голова котика. Координаты общие для всех поз: центр около (150, 130). */
export const CatHead = memo(function CatHead({ who, emotion = 'calm', face, behind, accessory = true, id }: HeadProps) {
  const auto = useId().replace(/[^a-zA-Z0-9]/g, '');
  const uid = id ?? `c${auto}`;
  const p = PAL[who];
  const f: Face = face ?? FACES[emotion];
  const [el, er, ey] = EAR_ROT[f.ears];
  const pop = useRef<SVGGElement>(null);
  const first = useRef(true);
  const key = `${f.eyes}-${f.mouth}-${f.brows}-${f.ears}`;

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    pop.current?.animate?.(
      [{ transform: 'scale(1,1)' }, { transform: 'scale(1.055,.93)' }, { transform: 'scale(.975,1.035)' }, { transform: 'scale(1,1)' }],
      { duration: 380, easing: 'cubic-bezier(.3,.7,.3,1)' },
    );
  }, [key]);

  const eyeY = f.eyes === 'mega' ? 141 : 143;
  const gap = f.eyes === 'mega' ? 49 : 47;
  const ear = (side: 'l' | 'r', rot: number) => (
    <g transform={side === 'r' ? 'translate(300 0) scale(-1 1)' : undefined}>
      <g className="cat-ear" style={{ transform: `translateY(${ey}px) rotate(${rot}deg)` }}>
        <g className={`cat-ear-tw ${side}`}>
          <path d={EAR_L} fill={(who === 'him') === (side === 'r') ? p.patch : p.base} stroke={p.line} strokeWidth={5} strokeLinejoin="round" />
          {!behind && <path d={EAR_IN} fill={p.inner} />}
        </g>
      </g>
    </g>
  );

  return (
    <g ref={pop} className="cat-pop">
      <defs>
        <radialGradient id={`${uid}-skin`} cx="46%" cy="30%" r="78%">
          <stop offset="0" stopColor={p.base} /><stop offset="0.62" stopColor={p.base} /><stop offset="1" stopColor={p.shade} />
        </radialGradient>
        <linearGradient id={`${uid}-eye`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.eyeA} /><stop offset="0.55" stopColor={p.eyeA} /><stop offset="1" stopColor={p.eyeB} />
        </linearGradient>
        <radialGradient id={`${uid}-bl`}><stop offset="0" stopColor="#ff7d9c" stopOpacity="0.85" /><stop offset="0.55" stopColor="#ff8fa9" stopOpacity="0.5" /><stop offset="1" stopColor="#ff9db5" stopOpacity="0" /></radialGradient>
        <clipPath id={`${uid}-hc`}><path d={HEAD} /></clipPath>
      </defs>
      {ear('l', el)}
      {ear('r', er)}
      <path d={HEAD} fill={`url(#${uid}-skin)`} stroke={p.line} strokeWidth={5} />
      <g clipPath={`url(#${uid}-hc)`}>
        {who === 'him' ? (
          <>
            <path d="M176 44C188 84 214 112 262 118L270 40Z" fill={p.patch} />
            <path d="M176 44C188 84 214 112 262 118" fill="none" stroke={p.patch2} strokeWidth={2} opacity={0.5} />
          </>
        ) : (
          <>
            <path d="M124 44C114 86 84 112 38 120L30 40Z" fill={p.patch} />
            <path d="M139 48L141 66M151 47L151 71M163 48L161 66" stroke={p.patch2} strokeWidth={6} strokeLinecap="round" />
          </>
        )}
        <ellipse cx={118} cy={72} rx={40} ry={13} fill="#fff" opacity={behind ? 0.2 : 0.4} transform="rotate(-14 118 72)" />
      </g>
      {!behind && (
        <>
          <g style={{ opacity: Math.min(1, f.blush) }} className="cat-blush">
            <ellipse cx={75} cy={169} rx={22} ry={14} fill={`url(#${uid}-bl)`} />
            <ellipse cx={225} cy={169} rx={22} ry={14} fill={`url(#${uid}-bl)`} />
          </g>
          {f.blush > 1.05 && (
            <path d="M66 172L70 164M74 173L78 165M82 172L86 164M214 172L218 164M222 173L226 165M230 172L234 164" stroke="#f2577d" strokeWidth={2.8} strokeLinecap="round" opacity={0.75} />
          )}
          <path d="M46 152L22 147M47 165L24 169M254 152L278 147M253 165L276 169" stroke={p.line} strokeWidth={2.6} strokeLinecap="round" opacity={0.55} />
          <g className="cat-look">
            <g transform={`translate(${150 - gap} ${eyeY})`}><g key={f.eyes} className="cat-eye-in"><Eye kind={f.eyes} side={-1} p={p} id={uid} who={who} /></g></g>
            <g transform={`translate(${150 + gap} ${eyeY})`}><g key={f.eyes} className="cat-eye-in"><Eye kind={f.eyes} side={1} p={p} id={uid} who={who} /></g></g>
          </g>
          {f.brows && BROW[f.brows] && (
            <g fill="none" stroke={p.eyeA} strokeWidth={4} strokeLinecap="round" opacity={0.85}>
              <path d={BROW[f.brows]![0]} transform={`translate(103 ${f.eyes === 'mega' ? 102 : f.eyes === 'big' ? 110 : 114})`} />
              <path d={BROW[f.brows]![1]} transform={`translate(197 ${f.eyes === 'mega' ? 102 : f.eyes === 'big' ? 110 : 114})`} />
            </g>
          )}
          <path d="M143 158Q150 154.5 157 158Q156 164.5 150 166.5Q144 164.5 143 158Z" fill="#f47d97" />
          <g transform="translate(150 167)"><g key={f.mouth} className="cat-mouth-in"><MouthShape kind={f.mouth} p={p} /></g></g>
        </>
      )}
      {who === 'her' && accessory && (
        <g transform="translate(214 62) rotate(18)" className="cat-bow">
          <path d="M-4 0C-16 -20 -38 -22 -38 -4C-38 16 -16 16 -4 4Z" fill={p.wear} stroke="#b8436a" strokeWidth={4.2} strokeLinejoin="round" />
          <path d="M4 0C16 -20 38 -22 38 -4C38 16 16 16 4 4Z" fill={p.wear} stroke="#b8436a" strokeWidth={4.2} strokeLinejoin="round" />
          <path d="M-30 -8C-26 -13 -20 -11 -15 -7M30 -8C26 -13 20 -11 15 -7" stroke={p.wear2} strokeWidth={4} strokeLinecap="round" fill="none" />
          <rect x={-9} y={-9} width={18} height={18} rx={7} fill={p.wear2} stroke="#b8436a" strokeWidth={4.2} />
        </g>
      )}
    </g>
  );
});
