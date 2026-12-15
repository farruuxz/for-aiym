import gsap from 'gsap';
import { AnimatePresence, m } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SceneProps } from '../App';
import { HugCats, PeekCat, RunCat } from '../components/cats/Duo';
import { MiniHeart } from '../components/cats/props';
import type { Emotion } from '../components/cats/types';
import { Ambient } from '../components/fx/Layers';
import { Cloud, Daisy, Hill, Tuft } from '../components/scenery';
import { Button } from '../components/ui/Button';
import { HandText } from '../components/ui/HandText';
import { HiddenNote } from '../components/ui/HiddenNote';
import { s4, ui } from '../content';
import { sound } from '../lib/audio';
import { env, pick, rnd } from '../lib/env';
import { centerOf, fx } from '../lib/fx';
import { store, useStore } from '../lib/store';
import './s04.css';

type Phase = 'run' | 'hug';
const FACES: [Emotion, Emotion][] = [['squeeze', 'squeeze'], ['happy', 'happy'], ['love', 'love'], ['soft', 'soft'], ['soft', 'happy'], ['star', 'star'], ['happy', 'love'], ['love', 'kiss']];

/** Закат. Два котика наконец-то встретились. */
export default function S04Hug({ next }: SceneProps) {
  const [phase, setPhase] = useState<Phase>('run');
  const [kind, setKind] = useState(-1);
  const [n, setN] = useState(0);
  const [line, setLine] = useState(0);
  const [faces, setFaces] = useState<[Emotion, Emotion]>(['happy', 'love']);
  const hugs = useStore((s) => s.hugs);
  const a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null), hug = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const steps = useRef(0);

  const boom = useCallback((big: boolean) => {
    const c = centerOf(hug.current);
    const x = c.w ? c.x : env.w / 2, y = c.w ? c.y : env.h * 0.6;
    fx.heartShape(x, y, 60, big ? 1.7 : 1.25); fx.hearts(x, y, big ? 130 : 46, big ? 2 : 1.4);
    if (big) { fx.rain(170, 2.6); fx.bubbles(60, 1.4); fx.petals(46); sound.rise(8); sound.gift(); } else sound.heart();
  }, []);

  /** Бегут навстречу и прыгают в объятия */
  const meet = useCallback((fast = false) => {
    setPhase('run');
    tl.current?.kill(); clearInterval(steps.current);
    const L = a.current!, R = b.current!, off = env.w / 2 + 150 * env.u, gap = 74 * env.u;
    const finish = () => {
      setPhase('hug'); clearInterval(steps.current);
      requestAnimationFrame(() => { boom(true); gsap.fromTo(hug.current, { scaleX: 1.2, scaleY: 0.78 }, { scaleX: 1, scaleY: 1, duration: 1.1, ease: 'elastic.out(1.15,.38)', transformOrigin: '50% 96%' }); });
    };
    if (env.reduced) { finish(); return; }
    let i = 0; steps.current = window.setInterval(() => sound.step(i++), 170);
    const run = fast ? 0.85 : 1.75;
    tl.current = gsap.timeline({ onComplete: finish })
      .fromTo(L, { x: -off, y: 0, rotate: 0 }, { x: -gap, duration: run, ease: 'power1.in' }, 0)
      .fromTo(R, { x: off, y: 0, rotate: 0 }, { x: gap, duration: run, ease: 'power1.in' }, 0)
      .to([L, R], { y: -46 * env.u, duration: 0.2, ease: 'power2.out', yoyo: true, repeat: 1 }, run - 0.32);
  }, [boom]);

  useEffect(() => { const t = setTimeout(() => meet(), 550); return () => { clearTimeout(t); tl.current?.kill(); clearInterval(steps.current); }; }, [meet]);
  useEffect(() => {
    if (phase !== 'hug' || line > 3) return;
    const t = setTimeout(() => setLine((l) => Math.min(4, l + 1)), [350, 1700, 3200, 2700][line] ?? 0);
    return () => clearTimeout(t);
  }, [phase, line]);
  useEffect(() => { if (store.get().hugs === 0) store.set({ hugs: 1 }); }, []);

  const again = () => {
    const k = n % 8;
    setN(n + 1); setKind(k); store.set({ hugs: store.get().hugs + 1 }); setFaces(FACES[k]);
    const el = hug.current!, c = centerOf(el), u = env.u;
    tl.current?.kill();
    if (k === 2) { meet(true); return; }
    setPhase('hug');
    gsap.set(el, { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 96%' });
    boom(false);
    if (env.reduced) return;
    const t = gsap.timeline(); tl.current = t;
    switch (k) {
      case 0: t.to(el, { scaleX: 0.88, scaleY: 1.07, duration: 0.16, ease: 'power2.out', yoyo: true, repeat: 5 }).to(el, { scaleX: 1, scaleY: 1, duration: 0.5, ease: 'elastic.out(1.2,.4)' }); sound.purr(1.2); break;
      case 1: {
        const o = { r: 0 };
        t.to(el, { y: -64 * u, duration: 0.5, ease: 'power2.out' }, 0).to(o, { r: Math.PI * 4, duration: 1.6, ease: 'power1.inOut', onUpdate: () => { gsap.set(el, { scaleX: Math.cos(o.r) }); } }, 0).to(el, { y: 0, duration: 0.5, ease: 'bounce.out' }, 1.25);
        sound.sparkle(9); fx.sparkles(c.x, c.y, 30, c.w); break;
      }
      case 3: sound.purr(2.4); t.to(el, { rotate: 1.6, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: 3 }); break;
      case 4: sound.purr(2.2); fx.notes(c.x, c.y - c.h * 0.5, 6); t.to(el, { rotate: 4.5, x: 9 * u, duration: 0.42, ease: 'sine.inOut' }).to(el, { rotate: -4.5, x: -9 * u, duration: 0.84, ease: 'sine.inOut', yoyo: true, repeat: 3 }).to(el, { rotate: 0, x: 0, duration: 0.42, ease: 'sine.inOut' }); break;
      case 5: sound.sparkle(10); t.to(el, { y: -84 * u, rotate: -5, duration: 1.5, ease: 'sine.inOut' }).to(el, { rotate: 5, x: 14 * u, duration: 1.2, ease: 'sine.inOut' }).to(el, { y: 0, x: 0, rotate: 0, duration: 1.5, ease: 'sine.inOut' }); break;
      case 6: sound.mew(); setTimeout(() => sound.mew(), 330); setTimeout(() => sound.purr(1.6), 500); t.to(el, { scaleX: 1.06, scaleY: 0.93, duration: 0.14, yoyo: true, repeat: 5 }); break;
      case 7: sound.kiss(); t.to(el, { scale: 1.08, duration: 0.3, ease: 'back.out(3)', yoyo: true, repeat: 1 }); fx.heartShape(c.x, c.y - c.h * 0.2, 30, 0.8); break;
    }
  };

  const pet = () => { const c = centerOf(hug.current); sound.purr(1.2); fx.hearts(c.x, c.y - c.h * 0.2, 12, 0.9); setFaces(['shy', 'shy']); setTimeout(() => setFaces(['happy', 'soft']), 1400); };

  return (
    <div className="scene s4">
      <div className="s4-sun" />
      <Cloud className="absolute s4-c1 drift" top="#fff3ec" bottom="#ffc4c4" /><Cloud v={1} className="absolute s4-c2 drift" top="#ffeee6" bottom="#f9b7c6" /><Cloud v={2} className="absolute s4-c3 drift" top="#fff" bottom="#ffd0cb" />
      <Hill className="absolute s4-hill2" a="#f3b6c8" b="#d992c0" />
      <Hill className="absolute s4-hill" a="#fbd0cb" b="#e59abb">
        <Tuft x={222} y={92} c="#d9829f" /><Tuft x={586} y={86} c="#d9829f" s={1.1} /><Tuft x={262} y={206} c="#cc7299" s={1.3} /><Tuft x={560} y={214} c="#cc7299" s={1.3} />
        {[[248, 118, 1.5], [302, 70, 1.1], [556, 76, 1.2], [598, 146, 1.7], [226, 176, 1.8], [328, 244, 1.8], [520, 250, 1.8], [420, 236, 1.5]].map(([x, y, s], i) => <Daisy key={i} x={x} y={y} s={s} c={i % 2 ? '#fff' : '#fff1c9'} m={i % 2 ? '#ffd06e' : '#f79ab2'} />)}
      </Hill>
      <Ambient kind="petals" rate={0.7} />
      <HiddenNote i={1} className="s4-note" />
      <Drifters />

      <div className="absolute s4-spot">
        <div ref={a} className="s4-run" style={{ visibility: phase === 'run' ? 'visible' : 'hidden' }}><RunCat emotion="smile" /></div>
        <div ref={b} className="s4-run" style={{ visibility: phase === 'run' ? 'visible' : 'hidden' }}><div style={{ transform: 'scaleX(-1)' }}><RunCat who="her" emotion="happy" /></div></div>
        <div className="s4-hugbox" style={{ visibility: phase === 'hug' ? 'visible' : 'hidden' }}>
          <AnimatePresence>{kind === 6 && <Pile key={n} />}</AnimatePresence>
          <div ref={hug} className="s4-hug" onClick={pet}>
            {kind === 5 && <Balloons key={n} />}
            <HugCats him={faces[0]} her={faces[1]} cover={kind === 3 ? <Blanket /> : undefined} />
            {kind === 7 && <svg key={n} className="s4-kiss" viewBox="-30 -26 60 60" aria-hidden><MiniHeart s={1.4} /></svg>}
          </div>
        </div>
      </div>

      <div className="scene-ui">
        <div className={`s4-text ${kind === 5 ? (n % 2 ? 'dim-a' : 'dim-b') : ''}`} aria-live="polite">
          {line >= 1 && <HandText as="h2" className="hand t-lg" mode="letters" text={s4.lines[0]} />}
          {line >= 2 && <HandText className="hand t-md" text={s4.lines[1]} step={0.13} />}
          {line >= 3 && <HandText className="hand t-md" text={s4.lines[2]} step={0.13} />}
        </div>
        <div className="min-h-0 grow" />
        {kind >= 0 && <p key={n} className="s4-chip pop-in">{s4.names[kind]}</p>}
        {line >= 4 && (
          <div className="s4-btns">
            <Button className="pop-in" quiet onClick={again}>{s4.more}</Button>
            <div className="s4-row"><span className="t-sm" aria-live="polite">{ui.hugs(hugs)}</span><Button kind="soft" className="pop-in" style={{ animationDelay: '.2s' }} onClick={() => next({ cover: 'night', reveal: 'fade', color: '#5d4a94', color2: '#8f78c4' })}>{s4.next}</Button></div>
          </div>
        )}
      </div>
    </div>
  );
}

const Blanket = () => (
  <g className="s4-blanket">
    <path d="M78 246C118 214 178 214 238 222C300 214 366 214 408 248C428 276 432 300 428 320C410 330 396 318 378 326C356 334 342 320 322 328C300 336 284 322 262 329C240 336 222 322 200 329C178 336 162 321 140 328C118 334 104 320 86 326C70 330 58 322 54 314C54 292 60 268 78 246Z" fill="#c9b7fa" stroke="#6a4fb4" strokeWidth={5} strokeLinejoin="round" />
    <g stroke="#e6dcff" strokeWidth={5} fill="none" opacity={0.8}><path d="M70 278C160 250 320 250 424 282M62 302C160 276 320 276 428 306M136 222C122 250 116 290 122 322M204 220C196 250 192 290 196 326M278 220C286 250 290 290 286 326M344 222C358 250 364 290 360 322" /></g>
    <MiniHeart x={166} y={268} s={0.7} /><MiniHeart x={242} y={290} s={0.7} fill="#fff" line="#a88df0" /><MiniHeart x={318} y={266} s={0.7} />
  </g>
);

const Balloons = () => (
  <svg className="s4-balloons" viewBox="0 0 220 200" aria-hidden>
    <path d="M60 84Q90 130 108 198M110 74Q112 130 110 198M162 88Q130 134 112 198" stroke="#a3607c" strokeWidth={2.5} fill="none" />
    {[[60, 46, '#ff8fae'], [110, 34, '#a88df0'], [162, 50, '#ffd06e']].map(([x, y, c]) => <g key={x as number} transform={`translate(${x} ${y})`}><path d="M0 -32C20 -32 30 -16 28 4C26 22 12 36 0 40C-12 36 -26 22 -28 4C-30 -16 -20 -32 0 -32Z" fill={c as string} stroke="#8a5a74" strokeWidth={3.4} /><ellipse cx={-11} cy={-12} rx={5} ry={9} fill="#fff" opacity={0.65} transform="rotate(20 -11 -12)" /></g>)}
  </svg>
);

/** Кошачья куча: отовсюду выглядывают котики, которые тоже хотят обниматься */
function Pile() {
  const spots = [[-4, 18, -14], [74, 20, 14], [8, 46, -8], [66, 48, 10], [-14, 62, -20], [86, 64, 22], [22, 4, -6], [52, 2, 8], [-2, -10, -10], [74, -8, 12]].slice(0, env.tier === 0 ? 6 : 10);
  return (
    <m.div className="s4-pile" exit={{ opacity: 0 }}>
      {spots.map(([x, y, r], i) => (
        <m.div key={i} style={{ left: `${x}%`, bottom: `${y}%` }} initial={{ scale: 0, rotate: r * 3 }} animate={{ scale: 1, rotate: r }} transition={{ type: 'spring', stiffness: 240, damping: 12, delay: i * 0.07 }}>
          <PeekCat who={i % 2 ? 'her' : 'him'} emotion={pick(['happy', 'soft', 'smile', 'love', 'wink', 'star'] as const)} />
        </m.div>
      ))}
    </m.div>
  );
}

/** Плавающие сердечки: от касания их становится больше */
function Drifters() {
  type H = { id: number; x: number; y: number; s: number; c: string; d: number };
  const ids = useRef(10);
  const [list, setList] = useState<H[]>(() => [[3, 47, 1], [85, 44, 1.15], [8, 60, 0.75], [88, 57, 0.8]].map(([x, y, s], i) => ({ id: i, x, y, s, c: ['#ff6f93', '#a88df0', '#ff9db8', '#ffb3a6'][i], d: rnd(3, 6) })));
  const split = (h: H, e: React.MouseEvent) => {
    sound.pop(Math.floor(rnd(6))); fx.hearts(e.clientX, e.clientY, 9, 0.8);
    setList((l) => {
      const kids = [-1, 0, 1].map((k) => ({ id: ids.current++, x: Math.max(3, Math.min(90, h.x + k * 11 + rnd(-4, 4))), y: Math.max(43, Math.min(72, h.y + rnd(-9, 9))), s: Math.max(0.5, h.s * 0.82), c: pick(['#ff6f93', '#a88df0', '#ff9db8', '#ffb3a6', '#ffd06e']), d: rnd(3, 6) }));
      return [...l.filter((q) => q.id !== h.id), ...kids].slice(-18);
    });
  };
  return (
    <div className="s4-drift">
      {list.map((h) => (
        <button key={h.id} type="button" aria-label="Сердечко" style={{ left: `${h.x}%`, top: `${h.y}%`, animationDuration: `${h.d}s` }} onClick={(e) => split(h, e)}>
          <svg viewBox="-20 -18 40 40" style={{ width: `calc(${34 * h.s} * var(--u))` }} aria-hidden><MiniHeart fill={h.c} line="rgba(150,50,90,.55)" /></svg>
        </button>
      ))}
    </div>
  );
}
