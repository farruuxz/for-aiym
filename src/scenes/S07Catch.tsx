import gsap from 'gsap';
import { AnimatePresence, m } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { SceneProps } from '../App';
import { Cat } from '../components/cats/Cat';
import { MiniHeart } from '../components/cats/props';
import type { Emotion } from '../components/cats/types';
import { Cloud } from '../components/scenery';
import { Button } from '../components/ui/Button';
import { HandText } from '../components/ui/HandText';
import { s7, ui } from '../content';
import { sound } from '../lib/audio';
import { env, rnd } from '../lib/env';
import { centerOf, fx } from '../lib/fx';
import './s07.css';

type Look = 'plain' | 'wings' | 'chute' | 'cloud' | 'bow';
interface Drop { id: number; x: number; y: number; v: number; amp: number; f: number; ph: number; size: number; look: Look; color: number; born: number }
const COLORS: [string, string][] = [['#ff8fae', '#c23b62'], ['#bba4f7', '#7a5fc4'], ['#ffad9c', '#cf6457'], ['#ff6f93', '#b02c54'], ['#ffd06e', '#c98a3c']];
const LOOKS: Look[] = ['plain', 'wings', 'chute', 'bow', 'cloud'];
const GOAL = s7.messages.length;

/** День. Сердечки падают с неба, проиграть невозможно. */
export default function S07Catch({ next }: SceneProps) {
  const [got, setGot] = useState(0);
  const [drops, setDrops] = useState<Drop[]>([]);
  const [msg, setMsg] = useState<{ id: number; t: string } | null>(null);
  const [mood, setMood] = useState<Emotion>('up');
  const [final, setFinal] = useState(false);
  const els = useRef(new Map<number, HTMLButtonElement>());
  const live = useRef<Drop[]>([]), ids = useRef(0), gotR = useRef(0), lastCatch = useRef(0), moodT = useRef(0), msgT = useRef(0);
  const jar = useRef<HTMLDivElement>(null);

  const spawn = useCallback((early = false) => {
    const n = ids.current++, W = Math.min(env.w, 620), x0 = (env.w - W) / 2;
    const lane = (n * 0.382 + rnd(-0.08, 0.08)) % 1; // золотое сечение: соседние сердечки не падают друг на друга
    const d: Drop = { id: n, x: x0 + 46 * env.u + lane * (W - 92 * env.u), y: early ? rnd(0.1, 0.4) * env.h : -70 * env.u, v: rnd(62, 96) * env.u, amp: rnd(12, 28) * env.u, f: rnd(0.8, 1.5), ph: rnd(6.28), size: rnd(62, 80) * env.u, look: LOOKS[n % 5], color: n % 9 === 6 ? 4 : n % 4, born: performance.now() };
    live.current = [...live.current, d]; setDrops(live.current);
  }, []);

  useEffect(() => {
    if (final) return;
    let acc = 0.4, first = true;
    lastCatch.current = performance.now();
    const tick = (time: number, ms: number) => {
      const dt = Math.min(0.05, ms / 1000);
      const idle = performance.now() - lastCatch.current > 7000, slow = env.reduced ? 0.55 : idle ? 0.62 : 1;
      acc -= dt;
      if (acc <= 0 && live.current.length < 7 && gotR.current < GOAL) { spawn(first); if (first) { first = false; acc = 0.35; } else acc = rnd(0.75, 1.15); }
      let gone = false;
      for (const d of live.current) {
        d.y += d.v * dt * slow;
        const el = els.current.get(d.id);
        if (el) { const s = Math.sin(d.ph + time * d.f * 1.7); el.style.transform = `translate3d(${(d.x + s * d.amp - d.size / 2).toFixed(1)}px,${(d.y - d.size / 2).toFixed(1)}px,0) rotate(${(s * (d.look === 'chute' ? 9 : 13)).toFixed(1)}deg)`; }
        if (d.y > env.h + 70 * env.u) gone = true;
      }
      if (gone) { live.current = live.current.filter((d) => d.y <= env.h + 70 * env.u); setDrops(live.current); }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [final, spawn]);
  useEffect(() => () => { clearTimeout(moodT.current); clearTimeout(msgT.current); }, []);

  const grab = (d: Drop, e: React.PointerEvent | React.KeyboardEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!live.current.some((q) => q.id === d.id) || gotR.current >= GOAL) return;
    const c = centerOf(els.current.get(d.id) ?? null);
    live.current = live.current.filter((q) => q.id !== d.id); setDrops(live.current);
    lastCatch.current = performance.now();
    const n = ++gotR.current; setGot(n);
    sound.heart(); sound.pop(n); setTimeout(() => sound.chime(n + 1), 130);
    fx.hearts(c.x, c.y, 16, 0.95); fx.sparkles(c.x, c.y, 12, 60);
    if (d.look === 'cloud') fx.petals(8);
    // Одно сердечко улетает в баночку
    const j = centerOf(jar.current); fly(c.x, c.y, j.x, j.y + j.h * 0.2, COLORS[d.color]);
    setMsg({ id: n, t: s7.messages[n - 1] }); clearTimeout(msgT.current); if (n < GOAL) msgT.current = window.setTimeout(() => setMsg(null), 3600);
    setMood(n % 2 ? 'happy' : 'star'); clearTimeout(moodT.current); moodT.current = window.setTimeout(() => setMood(n >= GOAL ? 'love' : 'up'), 1300);
    if (n >= GOAL) setTimeout(() => { live.current.forEach((q) => { const p = centerOf(els.current.get(q.id) ?? null); fx.hearts(p.x, p.y, 8, 0.8); }); live.current = []; setDrops([]); setMsg(null); setFinal(true); setMood('love'); sound.rise(9); sound.gift(); fx.bubbles(56, 1.5); setTimeout(() => { fx.heartShape(env.w / 2, env.h * 0.36, 60, 1.8); fx.rain(40, 1.6); }, 420); }, 2300);
  };

  return (
    <div className={`scene s7 ${final ? 'is-final' : ''}`}>
      <div className="s7-bow" />
      <Cloud className="absolute s7-c1 drift" bottom="#dcecff" /><Cloud v={1} className="absolute s7-c2 drift" bottom="#ffe0ec" /><Cloud v={2} className="absolute s7-c3 drift" bottom="#e6e2ff" /><Cloud v={1} className="absolute s7-c4 drift" bottom="#ffe4ee" />

      {!final && drops.map((d) => (
        <button
          key={d.id} type="button" className="s7-drop" aria-label="Поймать сердечко" ref={(el) => { if (el) els.current.set(d.id, el); else els.current.delete(d.id); }}
          style={{ width: d.size, height: d.size, transform: `translate3d(${d.x - d.size / 2}px,-200px,0)` }}
          onPointerDown={(e) => grab(d, e)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') grab(d, e); }}
        ><FaceHeart c={COLORS[d.color]} look={d.look} /></button>
      ))}

      <div className="absolute s7-ground">
        <Cloud v={0} className="s7-base" bottom="#ffd9e6" />
        <div ref={jar} className="s7-cat"><Cat who="her" emotion={mood} pose="holdW" prop={<Jar n={got} />} label={ui.catLabel} onTap={() => { const c = centerOf(jar.current); sound.mew(); fx.hearts(c.x, c.y - c.h * 0.2, 7, 0.7); setMood('shy'); clearTimeout(moodT.current); moodT.current = window.setTimeout(() => setMood(final ? 'love' : 'up'), 1300); }} /></div>
      </div>

      <div className="scene-ui s7-ui">
        {!final ? (
          <>
            <HandText as="h2" className="hand t-lg s7-title" mode="letters" text={s7.title} delay={0.3} />
            <div className="s7-msg" aria-live="polite">
              <AnimatePresence mode="popLayout">
                {msg ? <m.p key={msg.id} className="hand s7-bubble" initial={{ scale: 0.3, y: 50, rotate: -8, opacity: 0 }} animate={{ scale: 1, y: 0, rotate: msg.id % 2 ? -2 : 2, opacity: 1 }} exit={{ y: -36, opacity: 0, scale: 0.9 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }}>{msg.t}</m.p>
                  : got === 0 ? <m.p key="hint" className="s7-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.9 }}>{s7.hint}</m.p> : null}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <div className="s7-final">
            <m.button type="button" className="s7-giant" aria-label={s7.final} initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 8, delay: 0.25 }} onClick={(e) => { const c = centerOf(e.currentTarget); sound.heart(); fx.heartShape(c.x, c.y, 50, 1.7); fx.hearts(c.x, c.y, 34, 1.5); }}>
              <Giant /><HandText as="span" className="hand s7-giant-t" text={s7.final} delay={0.95} step={0.13} />
            </m.button>
            <ul className="s7-all">{s7.messages.map((t, i) => <m.li key={t} className="hand" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 1.7 + i * 0.13 }}>{t}</m.li>)}</ul>
          </div>
        )}
        <div className="min-h-0 grow" />
        {final && <Button className="pop-in" style={{ animationDelay: '2.9s' }} onClick={() => next({ cover: 'petals' })}>{s7.next}</Button>}
      </div>
    </div>
  );
}

/** Сердечко летит по дуге в баночку */
function fly(x0: number, y0: number, x1: number, y1: number, [c, l]: [string, string]) {
  if (env.reduced) return;
  const el = document.createElement('div');
  el.className = 's7-fly';
  el.innerHTML = `<svg viewBox="-20 -18 40 40"><path d="M0 -5C-3.4 -13 -16 -12.4 -16 -1.6C-16 7.6 -5.4 13 0 18.6C5.4 13 16 7.6 16 -1.6C16 -12.4 3.4 -13 0 -5Z" fill="${c}" stroke="${l}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  document.getElementById('stage')?.appendChild(el);
  const o = { t: 0 }, mx = (x0 + x1) / 2 + (x0 < x1 ? -70 : 70), my = Math.min(y0, y1) - 90;
  gsap.to(o, { t: 1, duration: 0.78, ease: 'power1.in', onUpdate: () => { const t = o.t, q = 1 - t; el.style.transform = `translate(${q * q * x0 + 2 * q * t * mx + t * t * x1}px,${q * q * y0 + 2 * q * t * my + t * t * y1}px) scale(${1 - t * 0.45}) rotate(${t * 320}deg)`; }, onComplete: () => { el.remove(); fx.sparkles(x1, y1, 8, 40); } });
}

function FaceHeart({ c, look }: { c: [string, string]; look: Look }): ReactNode {
  return (
    <svg viewBox="-34 -38 68 72" aria-hidden>
      {look === 'chute' && <g stroke={c[1]} strokeWidth={1.600}><path d="M-22 -22L-9 -6M22 -22L9 -6M0 -24V-8" fill="none" /><path d="M-26 -21C-24 -40 24 -40 26 -21C20 -26 14 -26 9 -21C4 -26 -4 -26 -9 -21C-14 -26 -20 -26 -26 -21Z" fill="#fff" strokeWidth={2.600} strokeLinejoin="round" /><path d="M-9 -21C-9 -30 -5 -35 0 -35.400C5 -35 9 -30 9 -21C4 -26 -4 -26 -9 -21Z" fill={c[0]} strokeWidth={2} /></g>}
      {look === 'wings' && <g fill="#fff" stroke="#d9b7d6" strokeWidth={2.200} strokeLinejoin="round"><path className="s7-wing l" d="M-13 2C-22 -14 -34 -12 -32 -4C-38 0 -32 8 -27 7C-26 13 -18 13 -13 8Z" /><path className="s7-wing r" d="M13 2C22 -14 34 -12 32 -4C38 0 32 8 27 7C26 13 18 13 13 8Z" /></g>}
      <g transform={`translate(0 ${look === 'chute' ? 7 : 1}) scale(${look === 'plain' || look === 'cloud' ? 1.32 : 1.18})`}>
        <path d="M0 -5C-3.400 -13 -16 -12.400 -16 -1.600C-16 7.600 -5.400 13 0 18.600C5.400 13 16 7.600 16 -1.600C16 -12.400 3.400 -13 0 -5Z" fill={c[0]} stroke={c[1]} strokeWidth={2.400} strokeLinejoin="round" />
        <ellipse cx={-9.500} cy={-6} rx={3.600} ry={2.300} fill="#fff" opacity={0.85} transform="rotate(-32 -9.500 -6)" />
        <circle cx={-5.200} cy={1.400} r={1.700} fill="#4a2035" /><circle cx={5.200} cy={1.400} r={1.700} fill="#4a2035" /><path d="M-2.400 4q1.200 1.700 2.400 0q1.200 1.700 2.400 0" stroke="#4a2035" strokeWidth={1.200} fill="none" strokeLinecap="round" />
        <ellipse cx={-8.800} cy={4.600} rx={2.200} ry={1.400} fill="#fff" opacity={0.5} /><ellipse cx={8.800} cy={4.600} rx={2.200} ry={1.400} fill="#fff" opacity={0.5} />
      </g>
      {look === 'bow' && <g transform="translate(10 -12) rotate(16)" stroke="#8a5a9c" strokeWidth={1.800} strokeLinejoin="round"><path d="M-1 0C-6 -8 -13 -7 -12 0C-12 6 -6 6 -1 1ZM1 0C6 -8 13 -7 12 0C12 6 6 6 1 1Z" fill="#efe6ff" /><circle r={2.800} fill="#d2c0ff" /></g>}
      {look === 'cloud' && <path d="M-25 26C-31 26 -31 16 -23 16C-22 8 -10 8 -8 14C-3 8 8 8 10 15C18 9 28 16 22 22C26 26 22 28 18 28H-20Z" fill="#fff" stroke="#d7c8ec" strokeWidth={2.200} strokeLinejoin="round" />}
    </svg>
  );
}

const SPOT: [number, number, number][] = [[-20, 30, -12], [4, 32, 8], [26, 29, 16], [-12, 12, 10], [13, 12, -10], [-24, -4, -16], [2, -7, 6]];
const Jar = ({ n }: { n: number }) => (
  <g transform="translate(150 242)">
    <path d="M-34 -38H34V-28C46 -22 48 -14 48 -4V32C48 42 42 48 32 48H-32C-42 48 -48 42 -48 32V-4C-48 -14 -46 -22 -34 -28Z" fill="#eef7ff" stroke="#8fa6d6" strokeWidth={4.200} strokeLinejoin="round" opacity={0.95} />
    {SPOT.slice(0, n).map(([x, y, r], i) => <g key={i} className="s7-in"><MiniHeart x={x} y={y} r={r} s={0.72} fill={COLORS[i % 5][0]} line={COLORS[i % 5][1]} /></g>)}
    <path d="M-38 0C-38 -8 -36 -14 -30 -17" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" /><path d="M-38 -48H38V-34H-38Z" fill="#ffc3d3" stroke="#b8436a" strokeWidth={4} strokeLinejoin="round" />
  </g>
);

const Giant = () => (
  <svg viewBox="0 0 300 270" aria-hidden>
    <defs><linearGradient id="gh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff9db8" /><stop offset="0.5" stopColor="#f2557c" /><stop offset="1" stopColor="#c42c5e" /></linearGradient><radialGradient id="gh2" cx="30%" cy="24%" r="60%"><stop offset="0" stopColor="#fff" stopOpacity="0.6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient><clipPath id="ghc"><path d="M150 258C60 196 12 144 12 88C12 38 48 12 84 12C114 12 138 30 150 56C162 30 186 12 216 12C252 12 288 38 288 88C288 144 240 196 150 258Z" /></clipPath></defs>
    <path d="M150 258C60 196 12 144 12 88C12 38 48 12 84 12C114 12 138 30 150 56C162 30 186 12 216 12C252 12 288 38 288 88C288 144 240 196 150 258Z" fill="url(#gh)" stroke="#fff" strokeWidth={6} />
    <g clipPath="url(#ghc)"><rect width={300} height={270} fill="url(#gh2)" /><path className="s7-shine" d="M-60 290L60 -20H110L-10 290Z" fill="#fff" opacity={0.28} /></g>
    <ellipse cx={66} cy={56} rx={27} ry={15} fill="#fff" opacity={0.75} transform="rotate(-34 66 56)" /><circle cx={37} cy={88} r={7} fill="#fff" opacity={0.6} />
  </svg>
);
