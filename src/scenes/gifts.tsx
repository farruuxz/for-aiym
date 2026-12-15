import type { ReactNode } from 'react';
import { PeekCat } from '../components/cats/Duo';
import { MiniHeart } from '../components/cats/props';
import { Blossom, Daisy } from '../components/scenery';
import { config } from '../config';

/** Восемь иллюстраций для коробки с подарками. Поле каждой 220 × 170. */
const S = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const Svg = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 220 170" className="gift-art" aria-hidden>{children}</svg>;
const Star = ({ x, y, s = 1, c = '#ffd978', r = 0 }: { x: number; y: number; s?: number; c?: string; r?: number }) => (
  <path transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} d="M0 -10L3 -3.400L10 -3L4.600 1.600L6.400 8.600L0 4.800L-6.400 8.600L-4.600 1.600L-10 -3L-3 -3.400Z" fill={c} stroke="#d99a3e" strokeWidth={1.6} strokeLinejoin="round" />
);

export const GIFTS: { art: ReactNode; enter: string }[] = [
  // Твоя улыбка: солнышко, которому рисуют улыбку
  { enter: 'sunrise', art: (
    <Svg>
      <g className="g-rays" style={{ transformOrigin: '110px 84px' }}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M110 14V2" stroke="#ffc55c" strokeWidth={7} {...S} transform={`rotate(${i * 30} 110 84)`} />)}</g>
      <circle cx={110} cy={84} r={52} fill="#ffe08a" stroke="#eaa63c" strokeWidth={4.500} />
      <ellipse cx={90} cy={56} rx={15} ry={7} fill="#fff" opacity={0.6} transform="rotate(-24 90 56)" />
      <circle cx={91} cy={78} r={6} fill="#5a3327" /><circle cx={129} cy={78} r={6} fill="#5a3327" /><circle cx={93} cy={76} r={2} fill="#fff" /><circle cx={131} cy={76} r={2} fill="#fff" />
      <ellipse cx={78} cy={94} rx={9} ry={6} fill="#ff9d8a" opacity={0.75} /><ellipse cx={142} cy={94} rx={9} ry={6} fill="#ff9d8a" opacity={0.75} />
      <path className="g-draw" pathLength={100} d="M88 94Q110 124 132 94" fill="none" stroke="#5a3327" strokeWidth={5} {...S} />
      <path d="M22 152C40 132 62 138 72 148C88 128 126 130 138 148C152 136 182 136 198 152Z" fill="#fff" opacity={0.9} />
    </Svg>) },
  // Твой голос: птичка поёт на ветке
  { enter: 'swing', art: (
    <Svg>
      <path d="M8 138C60 128 130 132 214 116" stroke="#a9788a" strokeWidth={8} fill="none" {...S} /><Blossom x={36} y={134} s={0.85} /><Blossom x={184} y={120} s={0.95} r={30} c="#ffe6ee" /><Blossom x={164} y={132} s={0.6} r={10} />
      <g className="g-bird" style={{ transformOrigin: '98px 126px' }}>
        <path d="M58 104L30 112L40 94L28 84L60 86Z" fill="#a88df0" stroke="#6a4fb4" strokeWidth={4} {...S} />
        <path d="M54 92C54 62 78 46 102 46C128 46 142 66 140 90C138 116 118 128 94 128C70 128 54 114 54 92Z" fill="#cdbcff" stroke="#6a4fb4" strokeWidth={4.500} />
        <path d="M84 126C64 120 66 92 90 90C112 88 124 104 116 120C108 128 96 130 84 126Z" fill="#fff4f8" /><path d="M66 84C74 108 98 108 104 92C96 88 78 82 66 84Z" fill="#a88df0" stroke="#6a4fb4" strokeWidth={3.600} {...S} />
        <circle cx={116} cy={70} r={6} fill="#3a2342" /><circle cx={118} cy={68} r={2} fill="#fff" /><ellipse cx={106} cy={82} rx={7} ry={4.600} fill="#ff9db5" opacity={0.8} />
        <path d="M138 74L160 66L140 84Z" fill="#ffc55c" stroke="#c98a3c" strokeWidth={3.400} {...S} /><path className="g-beak" d="M139 84L156 88L138 90Z" fill="#f2a83e" stroke="#c98a3c" strokeWidth={3} {...S} style={{ transformOrigin: '139px 84px' }} />
        <path d="M88 128V136M102 128V135" stroke="#c98a3c" strokeWidth={4} {...S} />
      </g>
      {[[166, 52, 0], [186, 34, 0.5], [172, 18, 1]].map(([x, y, d]) => <g key={x} className="g-note" style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }}><path d={`M${x} ${y + 10}V${y - 8}Q${x + 9} ${y - 6} ${x + 9} ${y + 2}`} stroke="#e8486f" strokeWidth={3.600} fill="none" {...S} /><ellipse cx={x - 4} cy={y + 11} rx={5.400} ry={4.200} fill="#e8486f" /></g>)}
    </Svg>) },
  // Наши разговоры: стаканчики на верёвочке, которая складывается в сердце
  { enter: 'stretch', art: (
    <Svg>
      <path className="g-draw slow" pathLength={100} d="M48 112C76 118 92 112 110 96C92 80 78 62 88 46C96 34 108 40 110 52C112 40 124 34 132 46C142 62 128 80 110 96C128 112 144 118 172 112" fill="none" stroke="#e8486f" strokeWidth={3.600} {...S} />
      <g className="g-cup" style={{ transformOrigin: '34px 112px' }}><path d="M12 90L50 98V126L12 136Z" fill="#ffb4c6" stroke="#b8436a" strokeWidth={4.200} {...S} /><ellipse cx={12} cy={113} rx={8} ry={23} fill="#ffe3eb" stroke="#b8436a" strokeWidth={4.200} /><path d="M27 94V132" stroke="#ff8fae" strokeWidth={6} /></g>
      <g className="g-cup r" style={{ transformOrigin: '186px 112px' }}><path d="M208 90L170 98V126L208 136Z" fill="#cdbcff" stroke="#6a4fb4" strokeWidth={4.200} {...S} /><ellipse cx={208} cy={113} rx={8} ry={23} fill="#efe8ff" stroke="#6a4fb4" strokeWidth={4.200} /><path d="M193 94V132" stroke="#a88df0" strokeWidth={6} /></g>
      <g className="g-say"><path d="M18 34H62Q70 34 70 42V58Q70 66 62 66H36L24 78L26 66H18Q10 66 10 58V42Q10 34 18 34Z" fill="#fff" stroke="#e4a3b7" strokeWidth={3.600} {...S} /><circle cx={27} cy={50} r={4} fill="#ff9db8" /><circle cx={40} cy={50} r={4} fill="#ff9db8" /><circle cx={53} cy={50} r={4} fill="#ff9db8" /></g>
      <g className="g-say b"><path d="M158 22H202Q210 22 210 30V48Q210 56 202 56H194L196 68L182 56H158Q150 56 150 48V30Q150 22 158 22Z" fill="#fff" stroke="#b3a0e6" strokeWidth={3.600} {...S} /><MiniHeart x={180} y={37} s={0.72} /></g>
    </Svg>) },
  // Твои маленькие привычки: баночка со звёздочками на счастье
  { enter: 'drop', art: (
    <Svg>
      <path d="M72 46H148V58C166 66 170 78 170 92V136C170 150 160 158 146 158H74C60 158 50 150 50 136V92C50 78 54 66 72 58Z" fill="#eaf4ff" stroke="#8fa6d6" strokeWidth={4.600} {...S} opacity={0.92} />
      {[[70, 144, 1, 8, '#ffd978'], [92, 146, 1.05, -14, '#ff9db8'], [116, 145, 1, 20, '#cdbcff'], [140, 144, 1.05, -8, '#a9dcc0'], [152, 124, 0.95, 24, '#ffd978'], [128, 123, 1, 4, '#ff9db8'], [104, 125, 1.05, -22, '#ffb98f'], [80, 124, 0.95, 12, '#cdbcff'], [70, 104, 0.9, -20, '#a9dcc0'], [92, 104, 0.95, 18, '#ffd978'], [116, 103, 0.95, -6, '#ff9db8'], [140, 103, 0.9, 12, '#cdbcff']].map(([x, y, s, r, c], i) => <g key={i} className="g-fall" style={{ animationDelay: `${0.25 + i * 0.07}s` }}><Star x={x as number} y={y as number} s={s as number} r={r as number} c={c as string} /></g>)}
      <path d="M62 92C62 82 66 74 74 70" stroke="#fff" strokeWidth={6} fill="none" {...S} opacity={0.9} />
      <path d="M68 30H152Q158 30 158 36V46Q158 52 152 52H68Q62 52 62 46V36Q62 30 68 30Z" fill="#f3c795" stroke="#a3734f" strokeWidth={4.200} {...S} />
      <path d="M104 52C92 60 92 74 100 80M106 52C118 60 120 72 112 82" stroke="#e8486f" strokeWidth={3.600} fill="none" {...S} /><MiniHeart x={106} y={54} s={0.5} />
    </Svg>) },
  // То, как ты заставляла меня улыбаться
  { enter: 'flip', art: (
    <div className="gift-art g-boop"><PeekCat emotion="happy" /><svg viewBox="0 0 80 60" aria-hidden><path d="M80 34C62 22 44 20 30 22C20 22 12 22 8 26C4 31 10 35 20 34C28 34 34 34 38 36C36 44 44 52 56 54C66 55 74 54 80 52Z" fill="#fff3ea" stroke="#a06574" strokeWidth={4} {...S} /></svg></div>) },
  // Даже самые обычные моменты: из простой чашки поднимаются звёзды
  { enter: 'rise', art: (
    <Svg>
      <path className="g-galaxy" d="M96 88C72 70 104 58 88 40C76 26 92 12 112 8C150 2 176 26 150 46C130 62 142 74 122 88Z" fill="#7d66bd" opacity={0.92} />
      {[[104, 70, 0.5], [120, 54, 0.62], [106, 40, 0.5], [132, 30, 0.8], [112, 18, 0.5], [148, 36, 0.45], [94, 28, 0.4], [124, 74, 0.4]].map(([x, y, s], i) => <g key={i} className="g-tw" style={{ animationDelay: `${i * 0.28}s` }}><Star x={x} y={y} s={s} c="#fff1b8" /></g>)}
      <path d="M152 100C180 96 182 134 148 134" fill="none" stroke="#b8436a" strokeWidth={14} /><path d="M152 100C180 96 182 134 148 134" fill="none" stroke="#ffc3d3" strokeWidth={6} />
      <path d="M58 88H154C154 122 146 150 106 150C66 150 58 122 58 88Z" fill="#ffc3d3" stroke="#b8436a" strokeWidth={4.600} {...S} /><ellipse cx={106} cy={88} rx={48} ry={10} fill="#5f4a9c" stroke="#b8436a" strokeWidth={4.600} />
      <Daisy x={84} y={120} s={1.5} /><Daisy x={124} y={126} s={1.2} c="#fff1c9" m="#f79ab2" /><path d="M42 156H170" stroke="#e7a3b8" strokeWidth={9} {...S} />
    </Svg>) },
  // Мне нравится, что ты — это ты: зеркало
  { enter: 'spin', art: (
    <div className="gift-art g-mirror"><svg viewBox="-12 -14 244 188" aria-hidden><path d="M102 138H118L122 176H98Z" fill="#ffd978" stroke="#c98a3c" strokeWidth={4} {...S} /><ellipse cx={110} cy={78} rx={76} ry={72} fill="#ffe3a0" stroke="#c98a3c" strokeWidth={4.600} /><ellipse cx={110} cy={78} rx={62} ry={58} fill="#e6f0ff" stroke="#c98a3c" strokeWidth={3.600} /><path d="M66 60C72 42 84 34 98 30" stroke="#fff" strokeWidth={7} {...S} fill="none" /><MiniHeart x={110} y={6} s={0.95} /></svg><div className="g-mirror-cat"><PeekCat who="her" emotion="smile" /></div></div>) },
  // Ты действительно особенный для меня человек: луна с её именем
  { enter: 'moon', art: (
    <Svg>
      <path d="M0 0H220V170H0Z" fill="#4a3a80" rx={20} className="g-night" />
      {[[28, 32], [190, 26], [40, 128], [196, 118], [174, 150], [64, 18], [150, 14], [16, 80], [206, 72]].map(([x, y], i) => <circle key={i} className="g-tw" style={{ animationDelay: `${i * 0.23}s` }} cx={x} cy={y} r={i % 3 ? 1.8 : 2.8} fill="#fff" />)}
      <circle cx={110} cy={86} r={70} fill="#ffe9b3" opacity={0.18} /><circle cx={110} cy={86} r={56} fill="#ffe9b3" stroke="#f5c873" strokeWidth={3} /><g fill="#f3cf8c" opacity={0.6}><circle cx={84} cy={58} r={7} /><circle cx={142} cy={64} r={5} /><circle cx={136} cy={116} r={8} /><circle cx={82} cy={114} r={5} /></g>
      <text x={110} y={97} textAnchor="middle" className="g-name">{config.recipientName}</text>
      <path d="M26 152C40 136 60 142 68 150C84 134 110 140 120 152Z" fill="#fff" opacity={0.85} /><path d="M128 158C142 142 170 146 178 154C188 148 200 152 206 160H124Z" fill="#fff" opacity={0.7} />
    </Svg>) },
];
