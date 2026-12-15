import { memo, useId, type CSSProperties, type ReactNode } from 'react';
import { Arm, Moonlet, Scarf, Sole, Tail } from './Cat';
import { CatHead } from './Head';
import { PAL, type Emotion, type Who } from './types';

const BODY = 'M106 186C87 218 79 252 83 281C86 303 111 313 150 313C189 313 214 303 217 281C221 252 213 218 194 186Z';

function Defs({ id }: { id: string }) {
  return (
    <defs>
      {(['him', 'her'] as Who[]).map((w) => (
        <radialGradient key={w} id={`${id}-${w}`} cx="46%" cy="26%" r="84%">
          <stop offset="0" stopColor={PAL[w].base} /><stop offset="0.55" stopColor={PAL[w].base} /><stop offset="1" stopColor={PAL[w].shade} />
        </radialGradient>
      ))}
      <radialGradient id={`${id}-sh`}><stop offset="0" stopColor="#4b2748" stopOpacity="0.32" /><stop offset="0.6" stopColor="#4b2748" stopOpacity="0.15" /><stop offset="1" stopColor="#4b2748" stopOpacity="0" /></radialGradient>
    </defs>
  );
}

export interface HugProps {
  him?: Emotion;
  her?: Emotion;
  className?: string;
  style?: CSSProperties;
  /** Плед и другие предметы поверх тел, под головами */
  cover?: ReactNode;
  shadow?: boolean;
  onTap?: () => void;
}

/** Два котика обнимаются. Поле 480 × 340. */
export const HugCats = memo(function HugCats({ him = 'happy', her = 'soft', className = '', style, cover, shadow = true, onTap }: HugProps) {
  const id = `h${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg viewBox="0 0 480 340" className={`cat ${onTap ? 'cat-tap' : ''} ${className}`} style={style} role="img" aria-label="Два котика обнимаются" onClick={onTap}>
      <Defs id={id} />
      {shadow && <ellipse cx={240} cy={322} rx={180} ry={14} fill={`url(#${id}-sh)`} />}
      <g className="hug-all">
        <g className="hug-him-body" transform="translate(16 0) rotate(5 150 312)">
          <Tail p={PAL.him} dir={-1} x={96} flick={0.8} />
          <path d={BODY} fill={`url(#${id}-him)`} stroke={PAL.him.line} strokeWidth={5} />
          <Sole p={PAL.him} x={106} y={303} r={-12} s={0.92} />
          <Sole p={PAL.him} x={186} y={305} r={6} s={0.86} />
          <Scarf p={PAL.him} flip />
        </g>
        <g className="hug-her-body" transform="translate(162 6) rotate(-6 150 312)">
          <Tail p={PAL.her} dir={1} flick={0.8} />
          <path d={BODY} fill={`url(#${id}-her)`} stroke={PAL.her.line} strokeWidth={5} />
          <Sole p={PAL.her} x={114} y={304} r={-6} s={0.86} />
          <Sole p={PAL.her} x={194} y={302} r={12} s={0.92} />
          <Moonlet />
        </g>
        {cover}
        <g className="hug-him-head"><g transform="translate(-3 -3) rotate(6 150 200)"><g className="cat-head"><CatHead who="him" emotion={him} /></g></g></g>
        <g className="hug-her-head"><g transform="translate(176 10) rotate(-7 150 200)"><g className="cat-head h2"><CatHead who="her" emotion={her} /></g></g></g>
        <g className="hug-her-arm"><g transform="translate(292 252) rotate(78)"><Arm p={PAL.her} len={84} w={12} w2={15} /></g></g>
        <g className="hug-him-arm"><g transform="translate(190 246) rotate(-84)"><Arm p={PAL.him} len={84} w={12} w2={15} /></g></g>
      </g>
    </svg>
  );
});

/** Котик бежит вправо. Поле 330 × 260. */
export const RunCat = memo(function RunCat({ who = 'him', emotion = 'smile', className = '', style }: { who?: Who; emotion?: Emotion; className?: string; style?: CSSProperties }) {
  const p = PAL[who];
  const id = `r${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const leg = (x: number, cls: string, far: boolean) => (
    <g transform={`translate(${x} 176)`}><g className={cls}>
      <g style={far ? { filter: 'brightness(.93)' } : undefined}><Arm p={p} len={46} w={14} w2={15} toes={!far} /></g>
    </g></g>
  );
  return (
    <svg viewBox="0 0 330 260" className={`cat cat-run ${className}`} style={style} role="img" aria-label="Котик бежит">
      <Defs id={id} />
      <ellipse className="run-shadow" cx={160} cy={244} rx={96} ry={10} fill={`url(#${id}-sh)`} />
      <g className="run-body">
        <g transform="translate(86 152) rotate(-58) scale(.86)"><Tail p={p} dir={-1} x={0} y={0} flick={1.5} /></g>
        {leg(112, 'leg leg-b', true)}
        {leg(206, 'leg leg-a', true)}
        <path d="M74 156C72 124 104 112 150 112C204 112 238 128 238 160C238 194 204 206 154 206C104 206 76 192 74 156Z" fill={`url(#${id}-${who})`} stroke={p.line} strokeWidth={5} />
        {leg(98, 'leg leg-a2', false)}
        {leg(196, 'leg leg-b2', false)}
        <path d="M86 168C88 188 112 199 150 200C186 201 214 196 226 182L222 160L92 152Z" fill={p.base} opacity={0.9} />
        {who === 'him' && (
          <g className="run-scarf" stroke="#7a5fc4" strokeWidth={4} strokeLinejoin="round">
            <path d="M184 122C160 108 142 122 116 104C108 98 102 94 92 94L90 118C106 124 112 128 124 132C148 142 162 134 184 148Z" fill={p.wear} />
            <path d="M158 115L152 138M132 112L124 131M110 101L103 121" stroke={p.wear2} strokeWidth={5.5} />
          </g>
        )}
        <g transform="translate(104 -6) scale(.8) rotate(5 150 130)"><g className="run-head"><CatHead who={who} emotion={emotion} /></g></g>
      </g>
    </svg>
  );
});

/** Два котика сидят спиной к нам, хвостики складываются в сердечко. Поле 440 × 424. */
export const BackCats = memo(function BackCats({ className = '', style, onTap }: { className?: string; style?: CSSProperties; onTap?: () => void }) {
  const id = `b${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const one = (who: Who, x: number, y: number, r: number, s: number) => {
    const p = PAL[who];
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M106 186C80 222 70 256 74 286C78 308 106 316 150 316C194 316 222 308 226 286C230 256 220 222 194 186Z" fill={`url(#${id}-${who})`} stroke={p.line} strokeWidth={5} />
        {who === 'him' && <path d="M112 232C96 240 84 262 84 284C104 284 122 262 112 232Z" fill={p.patch} opacity={0.8} />}
        {who === 'her' && <path d="M190 232C206 240 217 262 217 284C198 284 180 262 190 232Z" fill={p.patch} opacity={0.75} />}
        {who === 'him' ? <Scarf p={p} flip /> : <path d="M96 198C118 220 182 220 204 198" fill="none" stroke="#e86a8c" strokeWidth={6} strokeLinecap="round" />}
        <g transform={`rotate(${r} 150 200)`}><g className={`cat-head ${who === 'her' ? 'h2' : ''}`}><CatHead who={who} behind /></g></g>
      </g>
    );
  };
  // Хвостики: два симметричных изгиба, вместе рисуют сердце
  const tail = (d: string, who: Who) => {
    const p = PAL[who];
    return (
      <g fill="none" strokeLinecap="round">
        <path d={d} stroke={p.line} strokeWidth={23} /><path d={d} stroke={p.base} strokeWidth={14} />
        <path d={d} stroke={p.patch} strokeWidth={14} pathLength={100} strokeDasharray="36 100" strokeDashoffset={-66} />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 440 424" className={`cat ${onTap ? 'cat-tap' : ''} ${className}`} style={style} role="img" aria-label="Два котика сидят рядом под звёздами" onClick={onTap}>
      <Defs id={id} />
      <ellipse cx={220} cy={322} rx={190} ry={18} fill={`url(#${id}-sh)`} />
      {one('him', -8, 2, 8, 1)}
      {one('her', 146, 16, -9, 0.96)}
      <g className="heart-tails">
        {tail('M211 340C208 304 172 296 156 320C138 350 186 378 219 408', 'him')}
        {tail('M228 340C231 304 267 296 283 320C301 350 253 378 220 408', 'her')}
      </g>
    </svg>
  );
});

/** Один котик сидит спиной и смотрит в небо. Поле 300 × 330. */
export const BackCat = memo(function BackCat({ who = 'him', className = '', style }: { who?: Who; className?: string; style?: CSSProperties }) {
  const id = `o${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const p = PAL[who];
  return (
    <svg viewBox="0 0 300 330" className={`cat ${className}`} style={style} aria-hidden>
      <Defs id={id} />
      <ellipse cx={150} cy={316} rx={100} ry={12} fill={`url(#${id}-sh)`} />
      <Tail p={p} dir={who === 'him' ? -1 : 1} x={who === 'him' ? 92 : 208} flick={0.9} />
      <path d="M106 186C80 222 70 256 74 286C78 308 106 316 150 316C194 316 222 308 226 286C230 256 220 222 194 186Z" fill={`url(#${id}-${who})`} stroke={p.line} strokeWidth={5} />
      {who === 'him' ? <Scarf p={p} flip /> : <path d="M96 198C118 220 182 220 204 198" fill="none" stroke="#e86a8c" strokeWidth={6} strokeLinecap="round" />}
      <g transform="translate(0 -6)"><g className="cat-head"><CatHead who={who} behind /></g></g>
    </svg>
  );
});

/** Голова и лапки, выглядывающие из-за края. Поле 300 × 230. */
export const PeekCat = memo(function PeekCat({ who = 'him', emotion = 'calm', className = '', style }: { who?: Who; emotion?: Emotion; className?: string; style?: CSSProperties }) {
  const p = PAL[who];
  return (
    <svg viewBox="0 0 300 232" className={`cat ${className}`} style={style} role="img" aria-label="Котик выглядывает">
      <g className="cat-head"><CatHead who={who} emotion={emotion} /></g>
      {[92, 208].map((x) => (
        <g key={x} transform={`translate(${x} 212)`}>
          <path d="M-22 20C-25 -8 -14 -16 0 -16C14 -16 25 -8 22 20" fill={p.base} stroke={p.line} strokeWidth={4.8} strokeLinecap="round" />
          <path d="M-7 18v-9M7 18v-9" stroke={p.line} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        </g>
      ))}
    </svg>
  );
});
