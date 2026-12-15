import gsap from 'gsap';
import { AnimatePresence, m } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SceneProps } from '../App';
import { BackCat } from '../components/cats/Duo';
import { MiniHeart } from '../components/cats/props';
import { StarSky, useParallax, type SkyApi } from '../components/fx/StarSky';
import { Button } from '../components/ui/Button';
import { HandText, textTime } from '../components/ui/HandText';
import { MoonFace } from '../components/ui/Hud';
import { config } from '../config';
import { s6, ui } from '../content';
import { sound } from '../lib/audio';
import { env } from '../lib/env';
import { fx } from '../lib/fx';
import { emit } from '../lib/store';
import './s06.css';

type Pt = [number, number];
const F: Pt = [64, 262], A: Pt = [326, 262];
const TOP = 'M64 262C58 206 98 176 138 178C168 180 186 200 195 224C204 200 222 180 252 178C292 176 332 206 326 262';
const LOW = 'M64 262C70 344 148 420 195 486C242 420 320 344 326 262';

const CONST: { pts: Pt[]; lines: [number, number][]; art: string; face?: string; label: Pt }[] = [
  { // котик
    pts: [[34, 70], [58, 92], [94, 92], [118, 70], [124, 118], [76, 146], [28, 118]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]],
    art: 'M34 70L58 92H94L118 70L124 118C120 138 98 146 76 146C54 146 32 138 28 118Z', face: 'M54 114q4 -5 8 0M90 114q4 -5 8 0M72 124q4 5 4 0q0 5 4 0', label: [76, 164],
  },
  { // тюльпан
    pts: [[54, 548], [50, 508], [52, 476], [30, 448], [32, 418], [52, 436], [74, 416], [76, 446]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 2]],
    art: 'M52 476C36 474 28 462 30 448L32 418L52 436L74 416L76 446C78 462 68 474 52 476Z', label: [60, 566],
  },
  { // письмо
    pts: [[306, 448], [368, 440], [372, 488], [310, 496], [340, 474]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 1]],
    art: 'M306 448L368 440L372 488L310 496Z', label: [336, 516],
  },
];
const SINGLE: Pt[] = [[160, 66], [196, 128], [236, 70], [262, 142], [16, 208], [374, 196], [120, 532], [262, 528], [14, 350], [376, 372], [214, 540]];

/** Ночь. Две звезды, одно небо и расстояние, которое исчезает. */
export default function S06Sky({ next }: SceneProps) {
  const [line, setLine] = useState(-1);
  const [lit, setLit] = useState<number[]>([]);
  const [used, setUsed] = useState<number[]>([]);
  const [toast, setToast] = useState<{ id: number; t: string } | null>(null);
  const [ready, setReady] = useState(false);
  const api = useRef<SkyApi>({ meteor: () => {}, parX: 0, parY: 0 });
  const runner = useRef<SVGGElement>(null), topP = useRef<SVGPathElement>(null), lowP = useRef<SVGPathElement>(null);
  const cIdx = useRef(Math.floor(Math.random() * s6.compliments.length)), tId = useRef(0), shown = useRef(0);
  useParallax(api);

  useEffect(() => { const t = setTimeout(() => setLine(0), 2100); return () => clearTimeout(t); }, []);
  const ms = useCallback((l: number) => Math.max(3400, textTime(s6.lines[l], 'words', 0.15) * 1000 + 2100 + (l === 1 ? 1500 : 0)), []);
  useEffect(() => {
    if (line < 0) return;
    shown.current = performance.now();
    if (line === 1) sound.rise(8);
    if (line === 3) { sound.sparkle(8); const t = setTimeout(() => setReady(true), 4200); return () => clearTimeout(t); }
    const t = setTimeout(() => setLine((l) => Math.min(3, l + 1)), ms(line));
    return () => clearTimeout(t);
  }, [line, ms]);

  // Огоньки бегут от звезды к звезде по сердцу
  useEffect(() => {
    if (line < 1 || env.reduced) return;
    const dots = runner.current ? Array.from(runner.current.children) as SVGGElement[] : [];
    const P = [topP.current!, lowP.current!, topP.current!, lowP.current!]; const len = P.map((p) => p.getTotalLength());
    const t0 = gsap.ticker.time + 2.6;
    const tick = (time: number) => {
      dots.forEach((d, i) => {
        const t = time - t0; if (t < 0) { d.style.opacity = '0'; return; }
        let k = (t * 0.17 + (i > 1 ? 0.5 : 0)) % 1; if (i % 2) k = 1 - k;
        const q = P[i].getPointAtLength(k * len[i]); d.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`); d.style.opacity = String(Math.sin(k * Math.PI));
      });
    };
    gsap.ticker.add(tick); return () => gsap.ticker.remove(tick);
  }, [line]);

  const toastT = useRef(0);
  const praise = (t?: string) => {
    const text = t ?? s6.compliments[cIdx.current++ % s6.compliments.length];
    setToast({ id: ++tId.current, t: text });
    clearTimeout(toastT.current); toastT.current = window.setTimeout(() => setToast(null), 3800);
  };
  useEffect(() => () => clearTimeout(toastT.current), []);

  const key = (fn: () => void) => ({ role: 'button', tabIndex: 0, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') fn(); } });
  const single = (i: number, e?: React.MouseEvent) => { e?.stopPropagation(); if (e) { fx.sparkles(e.clientX, e.clientY, 14, 50); fx.hearts(e.clientX, e.clientY, 5, 0.5); } sound.chime(3 + i); setUsed((u) => (u.includes(i) ? u : [...u, i])); praise(); };
  const connect = (i: number, e?: React.MouseEvent) => {
    e?.stopPropagation(); if (e) fx.sparkles(e.clientX, e.clientY, 18, 70);
    if (!lit.includes(i)) { setLit((l) => [...l, i]); CONST[i].lines.forEach((_, k) => setTimeout(() => sound.chime(k + 2), k * 170)); } else sound.chime(6 + i);
    praise();
  };

  return (
    <div className={`scene s6 ${line >= 3 ? 'is-near' : ''}`} onClick={(e) => { api.current.meteor(e.clientX, e.clientY - 20); sound.meteor(); if (line >= 0 && line < 3 && performance.now() - shown.current > 1900) setLine((l) => l + 1); }}>
      <StarSky api={api} />
      <div className="s6-horizon" />

      <div className="s6-stage">
        <button type="button" className="s6-moon" aria-label={ui.moonTitle} onClick={(e) => { e.stopPropagation(); fx.sparkles(e.clientX, e.clientY, 26, 110); emit('moon', undefined); }}><MoonFace full /></button>
        <svg viewBox="0 0 390 590" className="s6-map">
          {/* созвездия */}
          {CONST.map((c, i) => {
            const on = lit.includes(i);
            return (
              <g key={i} className={`s6-con ${on ? 'on' : ''}`} {...key(() => connect(i))} aria-label={s6.constellations[i]} onClick={(e) => connect(i, e)}>
                <path d={c.art} fill="#fff" className="s6-art" />{c.face && <path d={c.face} className="s6-face" />}
                {c.lines.map(([a, b], k) => <path key={k} className="s6-ln" pathLength={1} style={{ transitionDelay: `${k * 0.17}s` }} d={`M${c.pts[a][0]} ${c.pts[a][1]}L${c.pts[b][0]} ${c.pts[b][1]}`} />)}
                {c.pts.map(([x, y], k) => <g key={k} transform={`translate(${x} ${y})`}><circle r={21} fill="transparent" /><circle className="s6-halo" r={7} style={{ animationDelay: `${-k * 0.4}s` }} /><circle r={2.5} fill="#fff" /></g>)}
                <text x={c.label[0]} y={c.label[1]} textAnchor="middle" className="s6-clabel">{s6.constellations[i]}</text>
              </g>
            );
          })}
          {/* звёзды-комплименты */}
          {SINGLE.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`} className={`s6-one ${used.includes(i) ? 'used' : ''}`} {...key(() => single(i))} aria-label="Звезда с комплиментом" onClick={(e) => single(i, e)}>
              <circle r={23} fill="transparent" /><g className="s6-tw" style={{ animationDelay: `${-i * 0.47}s` }}><circle r={9} fill="#ffe3a0" opacity={0.2} /><path d="M0 -8.500C1 -2.400 2.400 -1 8.500 0C2.400 1 1 2.400 0 8.500C-1 2.400 -2.400 1 -8.500 0C-2.400 -1 -1 -2.400 0 -8.500Z" fill="#fff2cf" /></g>
            </g>
          ))}
          {/* сердце между звёздами */}
          <g className={`s6-heart ${line >= 1 ? 'on' : ''}`} fill="none" strokeLinecap="round">
            {[TOP, LOW].map((d, i) => <g key={i}><path d={d} pathLength={1} stroke="#ff9dc0" strokeWidth={16} opacity={0.12} /><path d={d} pathLength={1} stroke="#ffb3cf" strokeWidth={8} opacity={0.26} /><path ref={i ? lowP : topP} d={d} pathLength={1} stroke="#fff0f6" strokeWidth={2.600} /></g>)}
          </g>
          <g ref={runner}>{[0, 1, 2, 3].map((i) => <g key={i} style={{ opacity: 0 }}><circle r={11} fill="#ffd3e4" opacity={0.3} /><circle r={5.500} fill="#ffe9f2" opacity={0.6} /><circle r={2.600} fill="#fff" /></g>)}</g>
          {/* две главные звезды */}
          {[[F, config.senderName, 'Это я. Смотрю на то же небо.'], [A, config.recipientName, 'А это ты. Самая яркая.']].map(([p, name, t], i) => {
            const [x, y] = p as Pt;
            return (
              <g key={i} transform={`translate(${x} ${y})`} className="s6-star" style={{ animationDelay: `${0.5 + i * 0.75}s` }} {...key(() => praise(t as string))} aria-label={name as string} onClick={(e) => { e.stopPropagation(); sound.heart(); fx.sparkles(e.clientX, e.clientY, 22, 80); praise(t as string); }}>
                <circle r={32} fill="transparent" /><g className="s6-pulse"><circle r={27} fill={i ? '#ffc3d8' : '#cdbcff'} opacity={0.2} /><circle r={15} fill={i ? '#ffd3e2' : '#ded2ff'} opacity={0.36} /><path d="M0 -25C2.200 -6 6 -2.200 25 0C6 2.200 2.200 6 0 25C-2.200 6 -6 2.200 -25 0C-6 -2.200 -2.200 -6 0 -25Z" fill="#fff" /></g>
                <text x={i ? 9 : -11} y={50} textAnchor="middle" className="s6-name">{name as string}</text>
              </g>
            );
          })}
        </svg>
        <div className="s6-words" aria-live="polite">
          <AnimatePresence mode="wait">
            {line >= 0 && <m.div key={line} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}><HandText className="hand" text={s6.lines[line]} step={0.15} /></m.div>}
          </AnimatePresence>
        </div>
      </div>

      <div className="s6-sea" />
      <div className="s6-land l"><svg viewBox="0 0 300 240" aria-hidden><path d="M-600 240V120C-300 70 60 40 150 66C216 86 276 140 316 240Z" fill="#2a1c58" /><path d="M-600 122C-300 72 60 42 150 68C216 88 276 142 316 240" fill="none" stroke="#8d74cf" strokeWidth={3} opacity={0.6} /><Home x={26} y={50} /></svg><div className="s6-who"><BackCat who="him" /></div></div>
      <div className="s6-land r"><svg viewBox="0 0 300 240" aria-hidden><path d="M900 240V120C600 70 240 40 150 66C84 86 24 140 -16 240Z" fill="#33205f" /><path d="M900 122C600 72 240 42 150 68C84 88 24 142 -16 240" fill="none" stroke="#a37fd4" strokeWidth={3} opacity={0.6} /><Home x={232} y={50} c="#ffd0dd" /></svg><div className="s6-who"><BackCat who="her" /></div></div>
      <div className="s6-love" aria-hidden><svg viewBox="-20 -18 40 40"><MiniHeart /></svg></div>

      <div className="s6-toast-slot" aria-live="polite">
        <AnimatePresence mode="wait">
          {toast ? <m.p key={toast.id} className="s6-toast hand" initial={{ y: 24, scale: 0.7, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>{toast.t}</m.p>
            : line >= 1 && used.length + lit.length === 0 ? <m.p key="h" className="s6-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{s6.hint}</m.p> : null}
        </AnimatePresence>
      </div>
      <div className="s6-next">{ready && <Button className="pop-in" onClick={(e) => { e.stopPropagation(); next({ cover: 'clouds', color: '#ffe9f3', color2: '#cfe6ff' }); }}>{s6.next}</Button>}</div>
    </div>
  );
}

const Home = ({ x, y, c = '#ffe3a0' }: { x: number; y: number; c?: string }) => (
  <g transform={`translate(${x} ${y - 34})`}><path d="M2 40V16L22 0L42 16V40Z" fill="#1d1242" stroke="#8d74cf" strokeWidth={2.600} strokeLinejoin="round" /><rect x={14} y={18} width={16} height={14} rx={2.500} fill={c} /><path d="M22 18V32M14 25H30" stroke="#1d1242" strokeWidth={2} /></g>
);
