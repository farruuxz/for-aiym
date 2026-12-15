import type { ReactNode } from 'react';

/** Предметы для котиков. Координаты — в поле котика 300 × 330: лапки сходятся около (150, 256). */

const L = { strokeWidth: 4.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const HEART = 'M0 -5C-3.4 -13 -16 -12.4 -16 -1.6C-16 7.6 -5.4 13 0 18.6C5.4 13 16 7.6 16 -1.6C16 -12.4 3.4 -13 0 -5Z';

export function MiniHeart({ x = 0, y = 0, s = 1, r = 0, fill = '#ff6f93', line = '#c23b62' }: { x?: number; y?: number; s?: number; r?: number; fill?: string; line?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d={HEART} fill={fill} stroke={line} strokeWidth={3.4 / Math.sqrt(s)} strokeLinejoin="round" />
      <ellipse cx={-8} cy={-5.500} rx={3.800} ry={2.500} fill="#fff" opacity={0.9} transform="rotate(-32 -8 -5.5)" />
    </g>
  );
}

const Flower = ({ x, y, c, m = '#ffd978', s = 1 }: { x: number; y: number; c: string; m?: string; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-11} rx={8.5} ry={11} fill={c} stroke="#b8486c" strokeWidth={2.6} transform={`rotate(${a})`} />)}
    <circle r={6.5} fill={m} stroke="#c98a3c" strokeWidth={2.4} />
  </g>
);

export const Props = {
  envelope: (
    <g transform="translate(150 246) rotate(-3)">
      <rect x={-62} y={-42} width={124} height={84} rx={12} fill="#ffb4c6" stroke="#c4587a" {...L} />
      <path d="M-58 36L-14 -2M58 36L14 -2" stroke="#e98ba6" {...L} strokeWidth={3.4} />
      <path d="M-60 -36C-30 2 -14 10 0 10C14 10 30 2 60 -36C54 -42 50 -42 46 -42L-46 -42C-50 -42 -54 -42 -60 -36Z" fill="#ffc9d6" stroke="#c4587a" {...L} />
      <MiniHeart x={0} y={6} s={1.15} fill="#f2456f" line="#a92850" />
    </g>
  ),
  heart: <g className="prop-beat" style={{ transformOrigin: '150px 250px' }}><MiniHeart x={150} y={242} s={1.5} /></g>,
  bouquet: (
    <g transform="translate(150 236)">
      <path d="M-40 -14L40 -14L14 52L-14 52Z" fill="#fff1d9" stroke="#b98a62" {...L} />
      <path d="M-40 -14C-24 -2 -12 -10 0 0C12 -10 24 -2 40 -14" fill="none" stroke="#e2c096" {...L} strokeWidth={3} />
      <path d="M-24 -24C-32 -40 -22 -50 -14 -44M26 -22C36 -36 28 -50 18 -44" stroke="#7dae85" {...L} fill="none" />
      <Flower x={-25} y={-24} c="#ff9db8" /><Flower x={25} y={-25} c="#cdb8ff" /><Flower x={0} y={-38} c="#fff" /><Flower x={1} y={-13} c="#ff7698" s={0.9} />
      <path d="M-18 36C-34 28 -36 48 -18 42C-10 40 8 40 18 42C36 48 34 28 18 36C8 40 -8 40 -18 36Z" fill="#ff7698" stroke="#b8436a" {...L} strokeWidth={3.4} />
    </g>
  ),
  parcel: (
    <g transform="translate(150 244)">
      <rect x={-52} y={-38} width={104} height={80} rx={8} fill="#f1c99b" stroke="#a0703f" {...L} />
      <path d="M-52 -14H52" stroke="#d9a871" {...L} strokeWidth={3} /><rect x={-11} y={-38} width={22} height={80} fill="#ffe3bd" stroke="#d9a871" strokeWidth={2.6} />
      <MiniHeart x={30} y={18} s={0.82} /><path d="M-40 14h18M-40 24h12" stroke="#a0703f" {...L} strokeWidth={3.4} />
    </g>
  ),
  choco: (
    <g transform="translate(150 238) rotate(8)">
      <path d="M-30 -50L-12 -46L-4 -52L8 -46L18 -51L30 -46V4H-30Z" fill="#8b5a44" stroke="#5c3527" {...L} />
      <path d="M-28 -26H28M-28 -6H28M0 -46V4" stroke="#6c4231" {...L} strokeWidth={3.4} />
      <path d="M-34 0H34V52C34 56 32 58 28 58H-28C-32 58 -34 56 -34 52Z" fill="#ff8fae" stroke="#b8436a" {...L} /><path d="M-34 0L-22 8L-11 0L0 8L11 0L22 8L34 0" fill="#ffd7e1" stroke="#b8436a" {...L} strokeWidth={3} />
      <MiniHeart x={0} y={28} s={0.95} fill="#fff" line="#b8436a" />
    </g>
  ),
  cookie: (
    <g transform="translate(150 244)">
      <path d="M0 -36C22 -36 38 -20 38 2C38 24 22 40 0 40C-22 40 -38 24 -38 2C-38 -8 -34 -18 -28 -24C-22 -20 -16 -22 -16 -30C-10 -34 -6 -36 0 -36Z" fill="#eebd83" stroke="#a0703f" {...L} />
      {[[-12, -4], [10, -16], [16, 10], [-8, 20], [-24, 6], [4, 4]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={5.4} ry={4.6} fill="#7a4a35" />)}
    </g>
  ),
  cocoa: (
    <g transform="translate(150 242)">
      <path d="M34 -8C58 -10 58 24 32 22" fill="none" stroke="#b8436a" strokeWidth={13} /><path d="M34 -8C58 -10 58 24 32 22" fill="none" stroke="#ffb4c6" strokeWidth={5.5} />
      <path d="M-38 -24H38L33 34C32 42 24 44 0 44C-24 44 -32 42 -33 34Z" fill="#ffb4c6" stroke="#b8436a" {...L} />
      <ellipse cx={0} cy={-24} rx={38} ry={10} fill="#8b5a44" stroke="#b8436a" {...L} /><circle cx={-12} cy={-27} r={7} fill="#fff" stroke="#e2c6cf" strokeWidth={2} /><circle cx={6} cy={-24} r={7.500} fill="#fff" stroke="#e2c6cf" strokeWidth={2} />
      <MiniHeart x={0} y={10} s={0.95} fill="#fff" line="#e86a8c" />
      <path className="prop-steam" d="M-12 -44C-18 -52 -6 -56 -12 -66M10 -44C4 -52 16 -56 10 -66" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.85} />
    </g>
  ),
  pillow: (
    <g transform="translate(150 250) rotate(-4)">
      <path d="M-66 -36C-40 -30 40 -30 66 -36C74 -34 72 -24 68 -12C64 4 64 10 68 24C72 38 72 46 64 46C40 40 -40 40 -64 46C-72 46 -72 38 -68 24C-64 10 -64 4 -68 -12C-72 -24 -74 -34 -66 -36Z" fill="#d9ccff" stroke="#7a5fc4" {...L} />
      <MiniHeart x={-32} y={0} s={0.7} fill="#fff" line="#a88df0" /><MiniHeart x={32} y={6} s={0.7} fill="#fff" line="#a88df0" /><MiniHeart x={0} y={18} s={0.8} fill="#ff9db8" line="#c4587a" />
    </g>
  ),
  gift: (
    <g transform="translate(150 244)">
      <rect x={-44} y={-18} width={88} height={62} rx={7} fill="#ffd3de" stroke="#c4587a" {...L} /><rect x={-51} y={-36} width={102} height={24} rx={7} fill="#ffb4c6" stroke="#c4587a" {...L} />
      <rect x={-10} y={-36} width={20} height={80} fill="#a88df0" stroke="#7a5fc4" strokeWidth={3} />
      <path d="M-2 -38C-12 -60 -36 -62 -34 -46C-32 -36 -14 -34 -2 -38ZM2 -38C12 -60 36 -62 34 -46C32 -36 14 -34 2 -38Z" fill="#c9b7fa" stroke="#7a5fc4" {...L} />
    </g>
  ),
  map: (
    <g transform="translate(150 242) rotate(-3)">
      <path d="M-60 -34L-22 -42L20 -32L60 -40V32L20 42L-22 32L-60 40Z" fill="#fff6df" stroke="#b98a62" {...L} /><path d="M-22 -42V32M20 -32V42" stroke="#e8cfa4" strokeWidth={3} />
      <path d="M-42 16C-34 -14 -12 18 2 -4C14 -22 26 8 42 -14" fill="none" stroke="#e8486f" strokeWidth={4} strokeLinecap="round" strokeDasharray="2 9" />
      <circle cx={-42} cy={18} r={6} fill="#a88df0" stroke="#7a5fc4" strokeWidth={3} /><MiniHeart x={43} y={-20} s={0.75} />
    </g>
  ),
  board: (
    <g transform="translate(150 238)">
      <rect x={-58} y={-42} width={116} height={82} rx={9} fill="#57806b" stroke="#a0703f" strokeWidth={8} />
      <MiniHeart x={-33} y={-4} s={0.72} fill="#fff" line="#dfeee6" /><path d="M-14 0h12M-8 -6v12M22 -4h12M22 4h12" stroke="#fff" strokeWidth={4} strokeLinecap="round" /><MiniHeart x={9} y={-4} s={0.72} fill="#fff" line="#dfeee6" />
      <path d="M41 -4C41 -9 49 -9 49 -4C49 0 41 4 40 8H50" stroke="#ffd978" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(-2 -2)" />
      <path d="M-40 24h30M0 24h18" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" opacity={0.5} />
    </g>
  ),
  forecast: (
    <g transform="translate(150 240)">
      <rect x={-60} y={-44} width={120} height={84} rx={10} fill="#cfe6ff" stroke="#7a8fc4" {...L} />
      <circle cx={-26} cy={-12} r={15} fill="#ffd978" stroke="#e0a648" strokeWidth={3.4} /><path d="M-31 -13q2 -4 4 0M-25 -13q2 -4 4 0M-29 -8q3 4 6 0" stroke="#9a6420" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M10 6C0 6 -2 -8 8 -10C10 -22 30 -22 32 -10C44 -10 44 6 34 6Z" fill="#fff" stroke="#9db2dd" strokeWidth={3.400} strokeLinejoin="round" />
      <MiniHeart x={10} y={18} s={0.42} /><MiniHeart x={23} y={24} s={0.42} /><MiniHeart x={36} y={17} s={0.42} />
    </g>
  ),
  hourglass: (
    <g transform="translate(150 240)">
      <path d="M-28 -40C-28 -14 -8 -8 -8 0C-8 8 -28 14 -28 40H28C28 14 8 8 8 0C8 -8 28 -14 28 -40Z" fill="#f4ecff" stroke="#7a5fc4" {...L} />
      <path d="M-20 -22C-14 -12 -5 -8 -4 -2H4C5 -8 14 -12 20 -22Z" fill="#ff9db8" /><path d="M-23 36C-20 20 -8 18 0 14C8 18 20 20 23 36Z" fill="#ff9db8" /><path d="M0 0V14" stroke="#ff9db8" strokeWidth={4} strokeDasharray="3 4" />
      <rect x={-38} y={-50} width={76} height={13} rx={6} fill="#c9b7fa" stroke="#7a5fc4" {...L} /><rect x={-38} y={37} width={76} height={13} rx={6} fill="#c9b7fa" stroke="#7a5fc4" {...L} />
    </g>
  ),
} satisfies Record<string, ReactNode>;

export const Wear = {
  rose: (
    <g transform="translate(150 182) rotate(-6)">
      <path d="M-62 6C-30 0 20 2 52 -2" stroke="#5f9c6c" strokeWidth={7} strokeLinecap="round" fill="none" /><path d="M14 0C20 -16 34 -14 34 -4C28 4 20 4 14 0ZM-10 3C-16 18 -30 16 -30 6C-24 -2 -16 -2 -10 3Z" fill="#8fc79a" stroke="#4e8a5c" {...L} strokeWidth={3} />
      <g transform="translate(-66 4)"><path d="M0 -24C18 -24 26 -10 24 4C22 18 12 24 0 24C-12 24 -22 18 -24 4C-26 -10 -18 -24 0 -24Z" fill="#f2456f" stroke="#a92850" {...L} /><path d="M-14 -8C-6 -20 12 -18 14 -4C15 8 0 14 -6 4C-10 -4 2 -10 6 -3M-22 4C-14 16 6 20 20 8" stroke="#a92850" {...L} strokeWidth={3.2} fill="none" /></g>
    </g>
  ),
  cap: (
    <g transform="translate(150 60) rotate(-4)">
      <path d="M-56 2C-60 -34 -34 -48 0 -48C34 -48 60 -34 56 2C30 12 -30 12 -56 2Z" fill="#a88df0" stroke="#6a4fb4" {...L} strokeWidth={5} />
      <path d="M-60 2C-30 14 30 14 60 2C64 10 62 16 56 18C24 28 -24 28 -56 18C-62 16 -64 10 -60 2Z" fill="#7a5fc4" stroke="#6a4fb4" {...L} strokeWidth={5} />
      <MiniHeart x={0} y={-20} s={1} fill="#ffd978" line="#c98a3c" />
    </g>
  ),
  glasses: (
    <g fill="rgba(255,255,255,.28)" stroke="#5a3f4d" strokeWidth={5}>
      <circle cx={103} cy={143} r={29} /><circle cx={197} cy={143} r={29} /><path d="M132 140Q150 130 168 140M74 138L52 130M226 138L248 130" fill="none" strokeLinecap="round" />
    </g>
  ),
  shades: null as ReactNode,
  helmet: (
    <g>
      <ellipse cx={150} cy={124} rx={138} ry={122} fill="rgba(190,214,255,.2)" stroke="#b9a9ee" strokeWidth={6} /><path d="M46 74C62 42 92 24 118 18" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.85} /><path d="M36 100L40 92" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.85} />
      <path d="M78 222C110 240 190 240 222 222L226 240C190 260 110 260 74 240Z" fill="#e8e0ff" stroke="#9a86d8" strokeWidth={5} strokeLinejoin="round" />
    </g>
  ),
  bowtie: (
    <g transform="translate(150 222)">
      <path d="M-4 0L-34 -16C-40 -10 -40 12 -34 18ZM4 0L34 -16C40 -10 40 12 34 18Z" fill="#ff7698" stroke="#b8436a" {...L} /><rect x={-9} y={-9} width={18} height={19} rx={6} fill="#ffa9bf" stroke="#b8436a" {...L} />
    </g>
  ),
} satisfies Record<string, ReactNode>;

export const Back = {
  cape: (
    <path className="prop-cape" d="M98 198C60 222 34 270 26 312C52 300 74 314 98 304C120 314 180 314 202 304C226 314 248 300 274 312C266 270 240 222 202 198Z" fill="#f2557c" stroke="#a92850" strokeWidth={5} strokeLinejoin="round" style={{ transformOrigin: '150px 200px' }} />
  ),
  pack: (
    <g><rect x={60} y={212} width={180} height={84} rx={30} fill="#ffcf8a" stroke="#b07a35" strokeWidth={5} /><rect x={54} y={206} width={192} height={24} rx={12} fill="#8fc79a" stroke="#4e8a5c" strokeWidth={4.5} /></g>
  ),
} satisfies Record<string, ReactNode>;
