import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SceneProps } from '../App';
import { Cat } from '../components/cats/Cat';
import { MiniHeart, Props } from '../components/cats/props';
import type { Emotion } from '../components/cats/types';
import { Envelope } from '../components/Envelope';
import { Ambient } from '../components/fx/Layers';
import { Cloud, Daisy, Hill, Mailbox, Sakura, Tuft } from '../components/scenery';
import { Button } from '../components/ui/Button';
import { HandText, textTime } from '../components/ui/HandText';
import { HiddenNote } from '../components/ui/HiddenNote';
import { config } from '../config';
import { s1, ui } from '../content';
import { sound } from '../lib/audio';
import { env, wait } from '../lib/env';
import { centerOf, fx } from '../lib/fx';
import './s01.css';

/** Рассвет. Котик-почтальон прошёл весь путь до ящика с её именем. */
export default function S01Hello({ next }: SceneProps) {
  const [line, setLine] = useState(0);
  const [mood, setMood] = useState<Emotion>('calm');
  const [opening, setOpening] = useState(false);
  const [skip, setSkip] = useState(false);
  const cat = useRef<HTMLDivElement>(null);
  const big = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const moodT = useRef(0);

  // Котик прибегает вприпрыжку
  useLayoutEffect(() => {
    const el = cat.current!;
    if (env.reduced) { setLine(1); setMood('smile'); return; }
    const jump = (x: number, h: number, at: number) => {
      tl.to(el, { x, duration: 0.44, ease: 'none' }, at)
        .to(el, { y: -h, duration: 0.22, ease: 'power2.out' }, at).to(el, { y: 0, duration: 0.22, ease: 'power2.in' }, at + 0.22)
        .fromTo(el, { scaleX: 1.12, scaleY: 0.86 }, { scaleX: 1, scaleY: 1, duration: 0.2, ease: 'back.out(3)', immediateRender: false }, at + 0.44)
        .call(() => { sound.step(); }, undefined, at + 0.44);
    };
    const tl = gsap.timeline({ delay: 0.45 });
    gsap.set(el, { x: -env.w * 0.86, transformOrigin: '50% 96%' });
    jump(-env.w * 0.54, 62 * env.u, 0); jump(-env.w * 0.25, 70 * env.u, 0.52); jump(0, 84 * env.u, 1.04);
    tl.call(() => { setMood('smile'); setLine(1); }, undefined, 1.6);
    return () => { tl.kill(); };
  }, []);

  // Строки появляются одна за другой; касание ускоряет
  useEffect(() => {
    if (line === 0 || line >= 4) return;
    const texts = [s1.hello, ...s1.lines];
    const ms = skip ? 120 : textTime(texts[line - 1], line === 1 ? 'letters' : 'words', line === 1 ? 0.075 : 0.12) * 1000 + (line === 1 ? 350 : 450);
    const t = setTimeout(() => setLine((l) => l + 1), ms);
    return () => clearTimeout(t);
  }, [line, skip]);

  const pet = () => {
    if (opening) return;
    const c = centerOf(cat.current);
    sound.mew(); fx.hearts(c.x, c.y - c.h * 0.25, 7, 0.7); setMood('shy');
    clearTimeout(moodT.current); moodT.current = window.setTimeout(() => setMood('smile'), 1500);
  };

  const open = async () => {
    if (opening) return;
    setOpening(true); setMood('star');
    clearTimeout(moodT.current);
    sound.paper();
    const from = centerOf(cat.current);
    await wait(30);
    const el = big.current!;
    const to = { x: env.w / 2, y: env.h * 0.47 };
    const tl = gsap.timeline();
    const flap = el.querySelector('.env-flap'), letter = el.querySelector('.env-letter'), seal = el.querySelector('.env-seal');
    tl.fromTo(el, { x: from.x - to.x, y: from.y + from.h * 0.28 - to.y, scale: 0.3, rotate: -4, opacity: 1 }, { x: 0, y: 0, scale: 1, rotate: 0, duration: 0.85, ease: 'back.out(1.3)' })
      .to(el, { rotate: 2.4, duration: 0.07, repeat: 5, yoyo: true, ease: 'sine.inOut' }, '+=0.08')
      .call(() => { sound.seal(); fx.sparkles(to.x, to.y, 16, 60); })
      .to(seal, { scale: 1.5, opacity: 0, duration: 0.26, ease: 'power2.out' })
      .to(flap, { rotateX: 180, duration: 0.55, ease: 'power2.inOut' }, '-=0.12')
      .set(flap, { zIndex: -1, attr: { class: 'env-flap turned' } }, '-=0.275')
      .call(() => { sound.gift(); fx.heartShape(to.x, to.y - 40 * env.u, 46, 1); fx.hearts(to.x, to.y - 40 * env.u, 46, 1.35); }, undefined, '-=0.2')
      .to(letter, { yPercent: -62, duration: 0.7, ease: 'back.out(1.4)' }, '-=0.16')
      .call(() => fx.bubbles(40, 0.9), undefined, '-=0.35')
      .to(el, { scale: 1.09, duration: 0.45, ease: 'sine.inOut' }, '-=0.1');
    await tl.then();
    next({ cover: 'bloom', reveal: 'bloom', x: to.x, y: to.y - 60 * env.u });
  };

  return (
    <div ref={root} className="scene s1" onPointerDown={() => line > 1 && setSkip(true)}>
      <div className="s1-sun" />
      <Cloud className="absolute s1-c1 drift" /><Cloud v={1} className="absolute s1-c2 drift" /><Cloud v={2} className="absolute s1-c3 drift" bottom="#f3d5ee" />
      <svg className="absolute s1-far" viewBox="0 0 800 200" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path d="M-10 120C90 60 180 70 270 104C360 60 470 40 590 96C680 66 760 84 820 110V210H-10Z" fill="#e9c6e4" opacity={0.75} />
        <path d="M-10 160C110 110 240 120 340 146C470 104 640 116 820 158V210H-10Z" fill="#f0cfe0" />
      </svg>
      <Hill className="absolute s1-hill">
        {/* Дорожка, по которой он пришёл издалека */}
        <path d="M486 21C470 30 428 34 418 46C402 66 470 74 452 100C430 132 330 140 318 190C310 230 340 280 352 310H520C500 280 478 236 494 196C512 152 566 126 548 92C536 70 476 62 490 44C496 36 506 30 512 23Z" fill="#fbeedd" opacity={0.9} />
        <Tuft x={236} y={74} /><Tuft x={566} y={62} s={0.9} /><Tuft x={278} y={150} s={1.2} c="#74b086" /><Tuft x={604} y={142} s={1.3} c="#74b086" /><Tuft x={210} y={196} s={1.3} c="#74b086" />
        {[[250, 106, 1.5], [300, 84, 1.2], [584, 98, 1.4], [612, 188, 1.9], [226, 160, 1.8], [270, 214, 2], [560, 240, 2], [640, 120, 1.3]].map(([x, y, s], i) => <Daisy key={i} x={x} y={y} s={s} c={i % 3 ? '#fff' : '#ffd0dd'} />)}
      </Hill>
      <Sakura className="absolute s1-sakura" />
      <Ambient kind="petals" />

      <div className="absolute s1-ground">
        <Mailbox name={config.recipientName} className="s1-mail" flag={line > 1} />
        <div ref={cat} className="s1-cat">
          <Cat emotion={mood} pose={opening ? 'up' : 'holdW'} prop={opening ? null : Props.envelope} onTap={pet} label={ui.catLabel} />
        </div>
      </div>
      <HiddenNote i={0} className="s1-note" />

      <div className="scene-ui s1-ui">
        <div className="s1-text" aria-live="polite" style={{ opacity: opening ? 0 : 1 }}>
          {line >= 1 && <HandText as="h1" className="hand t-xl" mode="letters" text={s1.hello} step={0.075} />}
          {line >= 2 && <HandText className="hand t-md" text={s1.lines[0]} step={0.12} instant={skip} />}
          {line >= 3 && <HandText className="hand t-md" text={s1.lines[1]} step={0.12} instant={skip} />}
        </div>
        <div className="min-h-0 grow" />
        {line >= 4 && !opening && <Button className="pop-in" onClick={open}>{s1.button}</Button>}
      </div>

      {opening && (
        <div className="s1-big">
          <div className="s1-veil fade-in" />
          <Envelope ref={big} letter={<svg viewBox="0 0 264 176" className="s1-letter" aria-hidden><MiniHeart x={132} y={54} s={1.7} /><path d="M62 106H202M76 126H188M98 146H166" stroke="#f3b7c8" strokeWidth={5} strokeLinecap="round" /></svg>} seal={<svg viewBox="-22 -20 44 42" className="s1-seal"><MiniHeart s={1.05} fill="#f2456f" line="#b02c54" /></svg>} />
        </div>
      )}
    </div>
  );
}
