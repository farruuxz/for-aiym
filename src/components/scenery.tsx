import { memo, useId, type CSSProperties, type ReactNode } from 'react';

const uidOf = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '');

/** Пухлое облако. Поле 260 × 130. */
export const Cloud = memo(function Cloud({ top = '#ffffff', bottom = '#ffdfe9', className = '', style, v = 0 }: { top?: string; bottom?: string; className?: string; style?: CSSProperties; v?: 0 | 1 | 2 }) {
  const id = `cl${uidOf(useId())}`;
  const shapes = [
    [[58, 84, 36], [104, 58, 48], [156, 66, 42], [202, 88, 32]],
    [[48, 90, 28], [86, 72, 36], [132, 52, 46], [180, 74, 38], [214, 94, 24]],
    [[66, 88, 34], [118, 66, 44], [168, 86, 36]],
  ][v];
  const x0 = shapes[0][0] - shapes[0][2] + 8, x1 = shapes[shapes.length - 1][0] + shapes[shapes.length - 1][2] - 8;
  return (
    <svg viewBox="0 0 260 130" className={`cloud ${className}`} style={style} aria-hidden>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="122"><stop offset="0.1" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient>
      </defs>
      <g fill={`url(#${id})`}>
        {shapes.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
        <rect x={x0} y={84} width={x1 - x0} height={36} rx={18} />
      </g>
      <g fill="#fff" opacity={0.6}><ellipse cx={shapes[1][0] - 12} cy={shapes[1][1] - 22} rx={16} ry={8} transform={`rotate(-24 ${shapes[1][0] - 12} ${shapes[1][1] - 22})`} /></g>
    </svg>
  );
});

const PET = 'M0 1C-9 -4 -12 -17 -4.500 -23L0 -19.500L4.500 -23C12 -17 9 -4 0 1Z';
export const Blossom = ({ x, y, s = 1, r = 0, c = '#ffd3df', c2 = '#f7a0b9' }: { x: number; y: number; s?: number; r?: number; c?: string; c2?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((a) => <path key={a} d={PET} fill={c} transform={`rotate(${a})`} stroke={c2} strokeWidth={0.9} />)}
    <circle r={4.6} fill={c2} /><g stroke="#e8708f" strokeWidth={1} strokeLinecap="round"><path d="M0 0L0 -9M0 0L8.500 -3M0 0L5 7M0 0L-5 7M0 0L-8.500 -3" /></g><circle r={1.8} fill="#ffe3a0" />
  </g>
);

/** Ветка сакуры в углу. Поле 360 × 250, растёт из правого верхнего угла. */
export const Sakura = memo(function Sakura({ className = '', style }: { className?: string; style?: CSSProperties }) {
  const big: [number, number, number, number][] = [[246, 58, 1.15, 10], [206, 84, 1, 40], [276, 92, 1.05, -20], [160, 92, 0.95, 5], [122, 74, 0.8, 60], [186, 46, 0.82, -12], [314, 66, 1.2, 24], [232, 132, 0.92, 18], [262, 168, 0.78, -30], [98, 104, 0.66, 22], [322, 122, 0.9, 50], [148, 124, 0.62, -15], [292, 34, 0.95, 70], [212, 170, 0.6, 33]];
  return (
    <svg viewBox="0 0 360 250" className={`sakura ${className}`} style={style} aria-hidden>
      <g fill="none" stroke="#a9788a" strokeLinecap="round">
        <path d="M372 12C326 44 284 60 238 72C190 84 150 84 104 98" strokeWidth={9} /><path d="M268 64C262 100 246 132 220 176" strokeWidth={6} /><path d="M214 78C206 62 196 50 178 38" strokeWidth={4.500} /><path d="M330 38C332 70 330 96 326 128" strokeWidth={5} /><path d="M166 88C160 104 152 116 142 130" strokeWidth={3.500} />
      </g>
      <g fill="#ff9db8" stroke="#d9708f" strokeWidth={1}>
        {[[84, 100], [128, 138], [206, 188], [170, 30], [328, 146], [250, 184]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={4.6} ry={6.4} transform={`rotate(${x} ${x} ${y})`} />)}
      </g>
      {big.map(([x, y, s, r], i) => <Blossom key={i} x={x} y={y} s={s} r={r} c={i % 3 === 0 ? '#ffe6ee' : i % 3 === 1 ? '#ffd0dd' : '#ffc1d2'} />)}
    </svg>
  );
});

/** Травяной холм во всю ширину */
export const Hill = memo(function Hill({ a = '#cfe8c9', b = '#9fcfae', className = '', style, children }: { a?: string; b?: string; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const id = `hl${uidOf(useId())}`;
  return (
    <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMin slice" className={`hill ${className}`} style={style} aria-hidden>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <path d="M-20 92C120 34 270 18 400 18C530 18 680 34 820 92V320H-20Z" fill={`url(#${id})`} />
      {children}
    </svg>
  );
});

export const Tuft = ({ x, y, s = 1, c = '#7fb98f' }: { x: number; y: number; s?: number; c?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-7 0C-9 -8 -12 -12 -15 -14M0 0C0 -10 -1 -15 -3 -20M7 0C8 -8 11 -12 15 -14" stroke={c} strokeWidth={3.4} strokeLinecap="round" fill="none" />
);
export const Daisy = ({ x, y, s = 1, c = '#fff', m = '#ffd06e' }: { x: number; y: number; s?: number; c?: string; m?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cy={-5.4} rx={3.1} ry={5} fill={c} transform={`rotate(${a})`} />)}<circle r={3.4} fill={m} />
  </g>
);

/** Почтовый ящик с её именем. Поле 130 × 200. */
export const Mailbox = memo(function Mailbox({ name, className = '', style, flag }: { name: string; className?: string; style?: CSSProperties; flag?: boolean }) {
  return (
    <svg viewBox="0 0 130 200" className={className} style={style} aria-hidden>
      <path d="M58 104h14v92h-14z" fill="#e9c7a6" stroke="#a3734f" strokeWidth={4} strokeLinejoin="round" />
      <path d="M16 106V56C16 30 34 14 58 14H76C100 14 114 32 114 56V106Z" fill="#ff9db8" stroke="#b8486c" strokeWidth={5} strokeLinejoin="round" />
      <path d="M16 106V56C16 30 34 14 54 14C74 14 90 30 90 56V106Z" fill="#ffc3d3" stroke="#b8486c" strokeWidth={5} strokeLinejoin="round" />
      <rect x={28} y={52} width={50} height={9} rx={4.5} fill="#b8486c" opacity={0.85} />
      <g style={{ transformOrigin: '106px 66px', transform: flag ? 'rotate(0deg)' : 'rotate(78deg)', transition: 'transform .6s cubic-bezier(.3,1.8,.5,1)' }}><path d="M106 68V22H126V38H106" fill="#a88df0" stroke="#6a4fb4" strokeWidth={4} strokeLinejoin="round" /></g>
      <text x={53} y={87} textAnchor="middle" className="mailbox-name">{name}</text>
    </svg>
  );
});
