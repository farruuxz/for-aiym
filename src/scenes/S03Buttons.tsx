import gsap from 'gsap';
import { SkipForward } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { SceneProps } from '../App';
import { Cat, type CatProps } from '../components/cats/Cat';
import { Back, MiniHeart, Props, Wear } from '../components/cats/props';
import { HandText } from '../components/ui/HandText';
import { s3, ui, type Act } from '../content';
import { sound } from '../lib/audio';
import { clamp, env, pick, rnd } from '../lib/env';
import { centerOf, fx } from '../lib/fx';
import './s03.css';

type Move = 'dash' | 'hop' | 'roll' | 'shrink' | 'balloon' | 'peek' | 'ghost' | 'legs' | 'puff' | 'sleep';
type Body = 'bounce' | 'zoom' | 'shake' | 'float' | 'stretch' | 'tilt' | 'jelly' | 'fly' | 'glass';
interface React3 { cat: Partial<CatProps>; body: Body; no: Move }

/** Как котик и кнопка «Нет» отвечают на каждую попытку */
const ACTS: Record<Act, React3> = {
  plead: { cat: { emotion: 'plead', pose: 'beg' }, body: 'bounce', no: 'dash' },
  tiny: { cat: { emotion: 'plead', pose: 'hold', prop: Props.heart, propFront: true }, body: 'tilt', no: 'hop' },
  eyes: { cat: { emotion: 'mega', pose: 'beg' }, body: 'zoom', no: 'roll' },
  strong: { cat: { emotion: 'brave', pose: 'open' }, body: 'shake', no: 'legs' },
  ready: { cat: { emotion: 'happy', pose: 'open' }, body: 'bounce', no: 'hop' },
  hundred: { cat: { emotion: 'star', pose: 'up' }, body: 'bounce', no: 'puff' },
  glass: { cat: { emotion: 'squeeze', pose: 'cover' }, body: 'glass', no: 'shrink' },
  bouquet: { cat: { emotion: 'smile', pose: 'hold', prop: Props.bouquet, propFront: true }, body: 'bounce', no: 'balloon' },
  parcel: { cat: { emotion: 'smile', pose: 'holdW', prop: Props.parcel, wear: Wear.cap }, body: 'jelly', no: 'dash' },
  choco: { cat: { emotion: 'wink', pose: 'hold', prop: Props.choco, propFront: true }, body: 'tilt', no: 'legs' },
  soft: { cat: { emotion: 'shy', pose: 'side' }, body: 'jelly', no: 'roll' },
  seek: { cat: { emotion: 'side', pose: 'side' }, body: 'tilt', no: 'peek' },
  travel: { cat: { emotion: 'tired', pose: 'holdW', prop: Props.map, back: Back.pack }, body: 'shake', no: 'hop' },
  post: { cat: { emotion: 'brave', pose: 'wave', wear: Wear.cap }, body: 'bounce', no: 'dash' },
  mega: { cat: { emotion: 'mega', pose: 'beg' }, body: 'zoom', no: 'puff' },
  two: { cat: { emotion: 'happy', pose: 'wave' }, body: 'bounce', no: 'roll' },
  juggle: { cat: { emotion: 'happy', pose: 'up' }, body: 'bounce', no: 'balloon' },
  hero: { cat: { emotion: 'brave', pose: 'up', back: Back.cape }, body: 'fly', no: 'legs' },
  rose: { cat: { emotion: 'wink', pose: 'beg', wear: Wear.rose }, body: 'tilt', no: 'dash' },
  space: { cat: { emotion: 'star', pose: 'open', wear: Wear.helmet }, body: 'float', no: 'ghost' },
  tired: { cat: { emotion: 'tired', pose: 'open' }, body: 'shake', no: 'hop' },
  weather: { cat: { emotion: 'smile', pose: 'holdW', prop: Props.forecast }, body: 'jelly', no: 'balloon' },
  purr: { cat: { emotion: 'soft', pose: 'beg' }, body: 'jelly', no: 'roll' },
  cookie: { cat: { emotion: 'blep', pose: 'hold', prop: Props.cookie, propFront: true }, body: 'tilt', no: 'legs' },
  cocoa: { cat: { emotion: 'soft', pose: 'hold', prop: Props.cocoa, propFront: true }, body: 'bounce', no: 'shrink' },
  pillow: { cat: { emotion: 'soft', pose: 'holdW', prop: Props.pillow }, body: 'jelly', no: 'ghost' },
  bow: { cat: { emotion: 'star', pose: 'holdW', prop: Props.gift }, body: 'bounce', no: 'puff' },
  tiptoe: { cat: { emotion: 'up', pose: 'up' }, body: 'stretch', no: 'balloon' },
  count: { cat: { emotion: 'smile', pose: 'holdW', prop: Props.board, wear: Wear.glasses }, body: 'tilt', no: 'hop' },
  hush: { cat: { emotion: 'kiss', pose: 'beg' }, body: 'tilt', no: 'sleep' },
  science: { cat: { emotion: 'brave', pose: 'wave', wear: Wear.glasses }, body: 'bounce', no: 'dash' },
  groomed: { cat: { emotion: 'wink', pose: 'side', wear: Wear.bowtie }, body: 'tilt', no: 'roll' },
  shy: { cat: { emotion: 'shy', pose: 'beg' }, body: 'tilt', no: 'peek' },
  patient: { cat: { emotion: 'calm', pose: 'hold', prop: Props.hourglass, propFront: true }, body: 'float', no: 'legs' },
};
const OUCH = ['Ой!', 'Мимо!', 'Не-а!', 'Хи-хи', 'Упс', 'Догоняй'];

interface Box { l: number; t: number; r: number; b: number }
const hits = (a: Box, b: Box, m = 0) => a.l < b.r + m && a.r > b.l - m && a.t < b.b + m && a.b > b.t - m;

export default function S03Buttons({ next, go }: SceneProps) {
  const [n, setN] = useState(0);
  const [act, setAct] = useState<Act | null>(null);
  const [phrase, setPhrase] = useState('');
  const [move, setMove] = useState<Move | null>(null);
  const [label, setLabel] = useState(s3.no);
  const [agreed, setAgreed] = useState(false);
  const [poked, setPoked] = useState(false);
  const root = useRef<HTMLDivElement>(null), no = useRef<HTMLButtonElement>(null), noIn = useRef<HTMLSpanElement>(null);
  const yes = useRef<HTMLButtonElement>(null), cat = useRef<HTMLDivElement>(null);
  const count = useRef(0), last = useRef(0), pos = useRef({ x: 0, y: 0 }), order = useRef<number[]>([]), lab = useRef(0), pokeT = useRef(0);

  const yesScale = (k: number) => 1 + 1.12 * (1 - Math.exp(-k / 9));
  /** Где стоит «Да»: сначала слева, потом постепенно переезжает в центр */
  const yesPlace = useCallback((k: number) => {
    const W = Math.min(env.w, 560), s = yesScale(k);
    const t = clamp(k / 7, 0, 1);
    const half = ((yes.current?.offsetHeight ?? 58) * s) / 2;
    return { x: env.w / 2 - (1 - t) * Math.min(W * 0.2, 84 * env.u), y: Math.min(env.h - (132 + t * 4) * env.u, env.h - 60 - half), s };
  }, []);

  const layout = useCallback((first = false) => {
    const y = yesPlace(count.current);
    gsap.set(yes.current, { x: y.x, y: y.y, xPercent: -50, yPercent: -50, scale: y.s });
    if (first || count.current === 0) {
      const W = Math.min(env.w, 560), el = no.current!;
      pos.current = { x: env.w / 2 + Math.min(W * 0.22, 92 * env.u) - el.offsetWidth / 2, y: env.h - 132 * env.u - el.offsetHeight / 2 };
    } else {
      const el = no.current!;
      pos.current = { x: clamp(pos.current.x, 10, env.w - el.offsetWidth - 10), y: clamp(pos.current.y, 10, env.h - el.offsetHeight - 10) };
    }
    gsap.set(no.current, pos.current);
  }, [yesPlace]);

  useLayoutEffect(() => { layout(true); return env.onChange(() => layout()); }, [layout]);
  useEffect(() => () => { clearTimeout(lab.current); clearTimeout(pokeT.current); gsap.killTweensOf([no.current, noIn.current, yes.current]); }, []);

  /** Ищем свободное место: внутри экрана, не на тексте и не на кнопке «Да» */
  const place = (px: number, py: number, k: number, mv: Move) => {
    // Запас на более длинную надпись и наклон спящей кнопки
    const el = no.current!, w = Math.max(el.offsetWidth, (mv === 'sleep' ? 186 : 130) * env.u), h = el.offsetHeight + (mv === 'sleep' ? 26 : mv === 'legs' ? 18 : 0) * env.u, R = root.current!;
    const box = (sel: string, m = 8): Box | null => { const e = R.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left - m, t: r.top - m, r: r.right + m, b: r.bottom + m }; };
    const y = yesPlace(k), yw = (yes.current!.offsetWidth * y.s) / 2 + 12, yh = (yes.current!.offsetHeight * y.s) / 2 + 20;
    const bad = [box('.s3-top'), box('.s3-skip', 10), { l: y.x - yw, r: y.x + yw, t: y.y - yh, b: y.y + yh }].filter(Boolean) as Box[];
    const bub = box('.s3-bubble-slot', 6); if (bub) bad.push(bub);
    const face = box('.s3-cat', 0)!; const fh = face.b - face.t; face.b = face.t + fh * 0.62; face.l += 16; face.r -= 16;
    let best = { x: 14, y: env.h * 0.5, s: -1e9 };
    for (let i = 0; i < 90; i++) {
      const x = rnd(12, Math.max(13, env.w - w - 12)), yy = rnd(env.h * 0.3, env.h - h - 14);
      const b: Box = { l: x, t: yy, r: x + w, b: yy + h };
      if (bad.some((q) => hits(b, q))) continue;
      const d = Math.hypot(x + w / 2 - px, yy + h / 2 - py);
      const s = Math.min(d, 300) - (hits(b, face) ? 190 : 0) + rnd(50);
      if (s > best.s) best = { x, y: yy, s };
    }
    return best;
  };

  const run = (mv: Move, to: { x: number; y: number }) => {
    const el = no.current!, inner = noIn.current!, from = pos.current, dx = to.x - from.x, dir = dx >= 0 ? 1 : -1;
    gsap.killTweensOf(el); gsap.killTweensOf(inner);
    gsap.set(inner, { rotate: 0, scale: 1, opacity: 1, skewX: 0, y: 0 });
    el.style.zIndex = mv === 'peek' ? '3' : '12';
    pos.current = to;
    if (env.reduced) { gsap.to(el, { ...to, duration: 0.2 }); return; }
    switch (mv) {
      case 'dash': gsap.to(el, { ...to, duration: 0.3, ease: 'power3.out' }); gsap.fromTo(inner, { skewX: -26 * dir }, { skewX: 0, duration: 0.55, ease: 'elastic.out(1.2,.4)' }); sound.whoosh(); break;
      case 'hop': {
        const peak = Math.min(from.y, to.y) - 80 * env.u;
        gsap.to(el, { x: to.x, duration: 0.46, ease: 'none' });
        gsap.timeline().to(el, { y: peak, duration: 0.21, ease: 'power2.out' }).to(el, { y: to.y, duration: 0.25, ease: 'power2.in' }).fromTo(inner, { scaleX: 1.22, scaleY: 0.72 }, { scaleX: 1, scaleY: 1, duration: 0.45, ease: 'elastic.out(1.1,.4)' });
        sound.boing(); break;
      }
      case 'roll': gsap.to(el, { ...to, duration: 0.62, ease: 'power2.out' }); gsap.fromTo(inner, { rotate: 0 }, { rotate: 360 * dir, duration: 0.62, ease: 'power2.out' }); sound.whoosh(); break;
      case 'shrink': gsap.to(el, { ...to, duration: 0.34, ease: 'power3.out' }); gsap.to(inner, { scale: 0.66, duration: 0.3, ease: 'back.out(2)' }); sound.pop(5); break;
      case 'balloon': gsap.to(el, { ...to, duration: 1.1, ease: 'sine.inOut' }); gsap.to(inner, { rotate: 5, duration: 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut' }); sound.pop(3); break;
      case 'peek': gsap.to(el, { ...to, duration: 0.4, ease: 'power3.inOut' }); gsap.to(inner, { rotate: 9 * dir, duration: 0.5, delay: 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }); sound.whoosh(); break;
      case 'ghost': gsap.to(el, { ...to, duration: 0.9, ease: 'sine.inOut' }); gsap.to(inner, { opacity: 0.5, y: -7, duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut' }); sound.sparkle(4); break;
      case 'legs': gsap.to(el, { ...to, duration: 0.72, ease: 'power1.inOut' }); gsap.to(inner, { y: -6, rotate: 5 * dir, duration: 0.09, yoyo: true, repeat: 7 }); [0, 1, 2, 3, 4].forEach((i) => setTimeout(() => sound.step(i), i * 120)); break;
      case 'puff': {
        const c = centerOf(el); fx.sparkles(c.x, c.y, 16, 70);
        gsap.timeline().to(inner, { scale: 0, duration: 0.14, ease: 'power2.in' }).set(el, to).call(() => { const q = centerOf(el); fx.sparkles(q.x, q.y, 12, 60); }).to(inner, { scale: 1, duration: 0.4, ease: 'back.out(2.4)' });
        sound.pop(6); break;
      }
      case 'sleep': gsap.to(el, { ...to, duration: 0.5, ease: 'power2.out' }); gsap.to(inner, { rotate: -12, duration: 0.5, ease: 'power2.out' }); gsap.to(inner, { scale: 1.05, duration: 1.1, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 0.5 }); sound.chime(1); break;
    }
  };

  const dodge = (px: number, py: number) => {
    const now = performance.now();
    if (agreed || now - last.current < 150) return;
    last.current = now;
    const i = count.current++;
    const total = s3.reactions.length;
    let idx = i;
    if (i >= total) { if (!order.current.length) order.current = Array.from({ length: total }, (_, q) => q).sort(() => Math.random() - 0.5); idx = order.current.pop()!; }
    const [text, a] = s3.reactions[idx], A = ACTS[a];
    setN(i + 1); setAct(a); setPhrase(text); setMove(A.no); setPoked(false);
    setLabel(A.no === 'sleep' ? 'Нет... хр-р' : pick(OUCH)); clearTimeout(lab.current);
    if (A.no !== 'sleep') lab.current = window.setTimeout(() => setLabel(s3.no), 850);

    const y = yesPlace(i + 1);
    gsap.to(yes.current, { x: y.x, y: y.y, scale: y.s, duration: 0.7, ease: 'elastic.out(1.1,.5)' });

    let to: { x: number; y: number } = place(px, py, i + 1, A.no);
    if (A.no === 'peek' && cat.current) { // прячется за котиком
      const c = cat.current.getBoundingClientRect(), el = no.current!, right = px < env.w / 2;
      to = { x: clamp(right ? c.right - el.offsetWidth * 0.42 : c.left - el.offsetWidth * 0.58, 8, env.w - el.offsetWidth - 8), y: c.top + c.height * 0.5 };
    }
    run(A.no, to);

    const c = centerOf(cat.current);
    if (a === 'hundred') fx.hearts(c.x, c.y, 100, 1.7);
    else if (a === 'mega' || a === 'eyes') fx.sparkles(c.x, c.y, 34, c.w * 1.2);
    else if (a === 'purr') { sound.purr(1.7); fx.notes(c.x + c.w * 0.3, c.y - c.h * 0.3, 4); }
    else if (a === 'bouquet' || a === 'rose') fx.flowers(c.x, c.y, 16);
    else if (a === 'juggle' || a === 'two' || a === 'hero') { fx.heartShape(c.x, c.y, 34, 1); }
    else if (a === 'space') fx.sparkles(env.w / 2, env.h * 0.45, 40, env.w);
    else for (const side of [-1, 1]) fx.hearts(c.x + side * c.w * 0.44, c.y - c.h * 0.1, 3 + Math.min(9, i >> 1), 0.85);
    if (i % 3 === 0) sound.mew(); else sound.heart();
  };

  const agree = () => {
    if (agreed) return;
    setAgreed(true);
    const c = centerOf(yes.current);
    sound.rise(8); fx.heartShape(c.x, c.y, 54, 1.4); fx.hearts(c.x, c.y, 70, 1.7);
    gsap.to(yes.current, { scale: '+=0.18', duration: 0.2, yoyo: true, repeat: 3 });
    gsap.to(no.current, { scale: 0, rotate: 200, duration: 0.4, ease: 'back.in(2)' });
    setTimeout(() => next({ cover: 'circle', reveal: 'heart', x: c.x, y: c.y, color: '#ff8fae', color2: '#ffc1d2' }), 1050);
  };

  const pet = () => {
    if (agreed) return;
    setPoked(true); clearTimeout(pokeT.current); pokeT.current = window.setTimeout(() => setPoked(false), 1400);
    const c = centerOf(cat.current); sound.purr(1.1); fx.hearts(c.x, c.y - c.h * 0.2, 8, 0.7);
  };

  const A = act ? ACTS[act] : null;
  const catProps: Partial<CatProps> = agreed ? { emotion: 'love', pose: 'up' } : poked ? { ...A?.cat, emotion: 'shy' } : A?.cat ?? { emotion: 'calm', pose: 'beg' };

  return (
    <div ref={root} className="scene s3" data-act={agreed ? 'yes' : act ?? 'none'}>
      <div className="s3-rays" /><div className="s3-dots" /><div className="s3-space" />
      <div className="s3-top scene-ui">
        <HandText as="h2" className="hand t-lg s3-q" text={s3.question} step={0.09} delay={0.35} />
      </div>

      <div className="absolute s3-stage">
        {act === 'two' && !agreed && <div className="s3-her"><Cat who="her" emotion="happy" pose="wave" shadow={false} /></div>}
        <div className="s3-floor" />
        <div ref={cat} key={`${n}-${agreed}`} className={`s3-cat b-${agreed ? 'bounce' : A?.body ?? 'idle'}`}>
          <Cat {...catProps} onTap={pet} label={ui.catLabel} flick={1.1} />
          {act === 'juggle' && !agreed && <Orbit />}
          {(act === 'tired' || act === 'travel') && <i className="s3-sweat" />}
        </div>
        <div className="s3-bubble-slot" aria-live="polite">
          {phrase && !agreed && <p key={n} className="s3-bubble hand">{phrase}</p>}
        </div>
      </div>

      <button ref={yes} type="button" className="s3-yes" onClick={agree}><span className="btn btn-main"><svg className="btn-ear l" viewBox="0 0 40 34" aria-hidden><path d="M3 34C2 18 4 6 9 3C15 1 29 14 37 34Z" fill="#f2688c" /><path d="M11 30C10 20 10 13 12 12C15 11 22 19 27 30Z" fill="#ffc3d1" /></svg><svg className="btn-ear r" viewBox="0 0 40 34" aria-hidden><path d="M3 34C2 18 4 6 9 3C15 1 29 14 37 34Z" fill="#f2688c" /><path d="M11 30C10 20 10 13 12 12C15 11 22 19 27 30Z" fill="#ffc3d1" /></svg><span className="btn-face">{s3.yes}</span></span></button>

      <button
        ref={no} type="button" className="s3-no"
        onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); dodge(e.clientX, e.clientY); }}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') dodge(e.clientX, e.clientY); }}
        onClick={(e) => { e.preventDefault(); if (e.detail === 0) { const c = centerOf(no.current); dodge(c.x, c.y); } }}
      >
        <span ref={noIn} className="s3-no-in">
          {move === 'balloon' && <Balloon />}
          {move === 'legs' && <Legs />}
          {move === 'sleep' && <span className="s3-zz" aria-hidden><i>з</i><i>з</i><i>з</i></span>}
          <span className="s3-no-face">{label}</span>
        </span>
      </button>

      <button type="button" className="s3-skip" onClick={() => { sound.tap(); go(4, { cover: 'clouds' }); }}><SkipForward size={14} aria-hidden />{s3.skip}</button>
    </div>
  );
}

const Orbit = (): ReactNode => (
  <div className="s3-orbit" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <svg key={i} viewBox="-20 -18 40 40" style={{ animationDelay: `${-i * 0.36}s` }}><MiniHeart fill={['#ff6f93', '#a88df0', '#ffb3a6', '#ff9db8', '#ffd06e'][i]} line="#b8436a" /></svg>)}</div>
);
const Balloon = () => (
  <svg className="s3-balloon" viewBox="0 0 60 110" aria-hidden><path d="M30 66Q22 86 32 108" stroke="#a3607c" strokeWidth={2.4} fill="none" /><path d="M30 4C46 4 56 18 54 34C52 50 40 62 30 64C20 62 8 50 6 34C4 18 14 4 30 4Z" fill="#a88df0" stroke="#6a4fb4" strokeWidth={3.4} /><path d="M25 66L30 60L35 66Z" fill="#6a4fb4" /><ellipse cx={19} cy={22} rx={5} ry={8} fill="#fff" opacity={0.7} transform="rotate(18 19 22)" /></svg>
);
const Legs = () => (
  <svg className="s3-legs" viewBox="0 0 80 34" aria-hidden><g stroke="#a07a90" strokeWidth={6} strokeLinecap="round"><path className="leg" d="M28 2V24" style={{ transformOrigin: '28px 2px' }} /><path className="leg leg-b" d="M52 2V24" style={{ transformOrigin: '52px 2px' }} /></g></svg>
);
