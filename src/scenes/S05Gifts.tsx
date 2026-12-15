import gsap from 'gsap';
import { AnimatePresence, m, type TargetAndTransition } from 'framer-motion';
import { useRef, useState } from 'react';
import type { SceneProps } from '../App';
import { PeekCat } from '../components/cats/Duo';
import { MiniHeart } from '../components/cats/props';
import { Ambient } from '../components/fx/Layers';
import { Cloud } from '../components/scenery';
import { Button } from '../components/ui/Button';
import { HandText } from '../components/ui/HandText';
import { HiddenNote } from '../components/ui/HiddenNote';
import { config } from '../config';
import { s5, ui } from '../content';
import { sound } from '../lib/audio';
import { asset, env, wait } from '../lib/env';
import { centerOf, fx } from '../lib/fx';
import { GIFTS } from './gifts';
import './s05.css';

/** Каждый подарок вылетает по-своему */
const ENTER: Record<string, { from: TargetAndTransition; spring?: [number, number] }> = {
  sunrise: { from: { y: 220, scale: 0.2, opacity: 0 }, spring: [90, 13] },
  swing: { from: { y: 120, rotate: -70, scale: 0.4, opacity: 0 }, spring: [120, 8] },
  stretch: { from: { y: 160, scaleX: 0.05, scaleY: 1.2, opacity: 0 }, spring: [150, 11] },
  drop: { from: { y: -340, scale: 1, opacity: 0 }, spring: [170, 12] },
  flip: { from: { y: 140, rotateY: 270, scale: 0.4, opacity: 0 }, spring: [80, 13] },
  rise: { from: { y: 240, scale: 0.6, rotate: 8, opacity: 0 }, spring: [60, 11] },
  spin: { from: { y: 120, rotate: 400, scale: 0, opacity: 0 }, spring: [70, 13] },
  moon: { from: { y: 60, scale: 0, opacity: 0 }, spring: [55, 12] },
};

/** Волшебная коробка: каждое касание достаёт новый подарок */
export default function S05Gifts({ next }: SceneProps) {
  const [i, setI] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [seen, setSeen] = useState(0);
  const box = useRef<HTMLDivElement>(null), lid = useRef<SVGGElement>(null), beam = useRef<HTMLDivElement>(null);
  const total = s5.gifts.length, all = seen >= total;

  const open = async () => {
    if (busy) return;
    setBusy(true);
    const c = centerOf(box.current), n = (i + 1) % total;
    sound.tap();
    if (!env.reduced) {
      await gsap.timeline()
        .to(box.current, { scaleY: 0.9, scaleX: 1.06, duration: 0.13, ease: 'power2.out' })
        .to(box.current, { rotate: 4, duration: 0.06, yoyo: true, repeat: 5, scaleX: 1, scaleY: 1 })
        .to(box.current, { rotate: 0, duration: 0.05 }).then();
      gsap.timeline().to(lid.current, { y: -120, rotate: n % 2 ? 24 : -24, duration: 0.42, ease: 'back.out(1.8)' }).to(lid.current, { y: 0, rotate: 0, duration: 0.6, ease: 'bounce.out', delay: 0.9 });
      gsap.fromTo(beam.current, { opacity: 0, scaleY: 0.2 }, { opacity: 1, scaleY: 1, duration: 0.35, ease: 'power2.out', yoyo: true, repeat: 1, repeatDelay: 0.7 });
    }
    sound.gift(); fx.sparkles(c.x, c.y - c.h * 0.4, 22, 90); fx.hearts(c.x, c.y - c.h * 0.4, 16, 1.2);
    setI(n); setSeen((s) => Math.max(s, n + 1));
    if (n === 0) setTimeout(() => sound.chime(8), 500);
    if (n === 1) { for (let k = 0; k < 6; k++) setTimeout(() => sound.chime([4, 6, 7, 6, 8, 9][k]), 500 + k * 210); }
    if (n === 3) { for (let k = 0; k < 10; k++) setTimeout(() => sound.chime(11 - k), 420 + k * 70); }
    if (n === 7) { setTimeout(() => { sound.rise(8); fx.heartShape(env.w / 2, env.h * 0.36, 54, 1.4); }, 500); }
    await wait(env.reduced ? 200 : 620);
    setBusy(false);
  };

  const g = i >= 0 ? GIFTS[i] : null, E = g ? ENTER[g.enter] : null;
  return (
    <div className="scene s5">
      <div className="s5-glow" />
      <Cloud className="absolute s5-c1 drift" top="#fbf2ff" bottom="#d9c3f2" /><Cloud v={1} className="absolute s5-c2 drift" top="#fdf4ff" bottom="#cdb6ee" /><Cloud v={2} className="absolute s5-c3 drift" top="#fff" bottom="#e2cdf5" />
      <Ambient kind="dust" />
      <HiddenNote i={2} className="s5-note" />

      <div className="scene-ui">
        <HandText as="h2" className="hand t-lg s5-title" mode="letters" text={s5.title} delay={0.35} />
        <ol className="s5-dots" aria-label={`Открыто ${seen} из ${total}`}>{s5.gifts.map((t, k) => <li key={t} className={k < seen ? 'on' : ''}><svg viewBox="-20 -18 40 40" aria-hidden><MiniHeart fill={k < seen ? '#ff6f93' : 'rgba(255,255,255,.55)'} line={k < seen ? '#c23b62' : 'rgba(160,120,190,.55)'} /></svg></li>)}</ol>
        <div className="s5-card-slot" aria-live="polite">
          <AnimatePresence mode="popLayout">
            {g && E && (
              <m.figure
                key={i} className={`s5-card e-${g.enter}`} onClick={open}
                initial={env.reduced ? { opacity: 0 } : E.from}
                animate={{ x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotate: i % 2 ? 1.4 : -1.4, rotateY: 0, opacity: 1 }}
                exit={{ x: i % 2 ? 260 : -260, rotate: i % 2 ? 24 : -24, opacity: 0, transition: { duration: 0.32 } }}
                transition={{ type: 'spring', stiffness: E.spring?.[0] ?? 120, damping: E.spring?.[1] ?? 13, opacity: { duration: 0.2 } }}
              >
                {g.art}
                <figcaption className={`hand ${s5.gifts[i].length > 34 ? 'long' : ''}`}>{s5.gifts[i]}</figcaption>
              </m.figure>
            )}
          </AnimatePresence>
          {!g && <div className="s5-peek"><PeekCat emotion="up" /></div>}
        </div>

        <div className="s5-boxwrap">
          <div ref={beam} className="s5-beam" />
          <div ref={box} className="s5-box" role="button" tabIndex={0} aria-label={seen ? s5.again : s5.hint} onClick={open} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') void open(); }}>
            <GiftBox lid={lid} />
          </div>
        </div>
        <div className="s5-foot">
          {all ? <Button className="pop-in" onClick={() => next({ cover: 'night' })}>{s5.next}</Button> : <p key={seen ? 'a' : 'b'} className="s5-hint">{seen ? s5.again : s5.hint}</p>}
        </div>
      </div>

      {all && config.optionalPhotos.length > 0 && <Photos />}
    </div>
  );
}

function GiftBox({ lid }: { lid: React.RefObject<SVGGElement | null> }) {
  return (
    <svg viewBox="0 0 260 210" aria-hidden>
      <defs><linearGradient id="gb1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc1d2" /><stop offset="1" stopColor="#ff8fae" /></linearGradient><linearGradient id="gb2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffdbe5" /><stop offset="1" stopColor="#ffa9c0" /></linearGradient><radialGradient id="gbs"><stop offset="0" stopColor="#5a3a8a" stopOpacity="0.4" /><stop offset="1" stopColor="#5a3a8a" stopOpacity="0" /></radialGradient></defs>
      <ellipse cx={130} cy={196} rx={122} ry={13} fill="url(#gbs)" />
      <path d="M36 88H224L214 186Q213 196 203 196H57Q47 196 46 186Z" fill="url(#gb1)" stroke="#b8436a" strokeWidth={5} strokeLinejoin="round" />
      <path d="M38 88H222V100H38Z" fill="#7a2c58" opacity={0.28} />
      <path d="M112 88H148L146 196H114Z" fill="#b59cf3" stroke="#6a4fb4" strokeWidth={3.600} />
      {[[70, 124], [88, 162], [186, 122], [172, 164]].map(([x, y]) => <MiniHeart key={x} x={x} y={y} s={0.62} fill="#fff" line="rgba(232,72,111,.5)" />)}
      {/* мордочка коробки */}
      <g className="gb-face"><circle cx={84} cy={142} r={0} /><path d="M117 134q4 -6 8 0M135 134q4 -6 8 0" stroke="#3d2a70" strokeWidth={4} fill="none" strokeLinecap="round" /><path d="M124 145q3 4 6 0q3 4 6 0" stroke="#3d2a70" strokeWidth={3.600} fill="none" strokeLinecap="round" /></g>
      <g ref={lid} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
        <rect x={24} y={54} width={212} height={40} rx={11} fill="url(#gb2)" stroke="#b8436a" strokeWidth={5} /><rect x={110} y={54} width={40} height={40} fill="#c9b7fa" stroke="#6a4fb4" strokeWidth={3.600} /><path d="M36 64H100" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
        <path d="M126 54C104 8 54 2 56 30C58 52 104 54 126 54ZM134 54C156 8 206 2 204 30C202 52 156 54 134 54Z" fill="#b59cf3" stroke="#6a4fb4" strokeWidth={5} strokeLinejoin="round" /><path d="M74 24C86 22 102 34 112 46M186 24C174 22 158 34 148 46" stroke="#e2d8ff" strokeWidth={5} fill="none" strokeLinecap="round" /><rect x={115} y={36} width={30} height={24} rx={9} fill="#d9ccff" stroke="#6a4fb4" strokeWidth={4.600} />
      </g>
    </svg>
  );
}

function Photos() {
  return (
    <div className="s5-photos fade-in">
      {config.optionalPhotos.slice(0, 4).map((p, k) => <figure key={p.src} style={{ rotate: `${(k % 2 ? 1 : -1) * (4 + k)}deg` }}><img src={asset(p.src)} alt={p.caption ?? ui.notes} loading="lazy" />{p.caption && <figcaption className="hand">{p.caption}</figcaption>}</figure>)}
    </div>
  );
}
