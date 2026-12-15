import gsap from 'gsap';
import { AnimatePresence, m } from 'framer-motion';
import { RotateCcw, Send, Undo2 } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SceneProps } from '../App';
import { BackCats, HugCats } from '../components/cats/Duo';
import { MiniHeart } from '../components/cats/props';
import type { Emotion } from '../components/cats/types';
import { HeartField, type HeartApi } from '../components/fx/HeartField';
import { StarSky, useParallax, type SkyApi } from '../components/fx/StarSky';
import { Blossom, Daisy } from '../components/scenery';
import { Button } from '../components/ui/Button';
import { HandText, textTime } from '../components/ui/HandText';
import { MoonFace } from '../components/ui/Hud';
import { config } from '../config';
import { s10, ui } from '../content';
import { sound } from '../lib/audio';
import { env, pick, rnd } from '../lib/env';
import { centerOf, fx } from '../lib/fx';
import { emit, store, useStore } from '../lib/store';
import './s10.css';

type Answer = null | 'yes' | 'time' | 'no';

/** Полнолуние. Последняя глава, которую можно дописать вдвоём. */
export default function S10Story({ go }: SceneProps) {
  const [names, setNames] = useState(false);
  const [line, setLine] = useState(-1);
  const [ask, setAsk] = useState(false);
  const [answer, setAnswer] = useState<Answer>(null);
  const [toast, setToast] = useState('');
  const [faces, setFaces] = useState<[Emotion, Emotion]>(['love', 'love']);
  const hugs = useStore((s) => s.hugs);
  const heart = useRef<HeartApi>({ gather: 0, burst: 0, beat: 0, glow: 1, x: env.w / 2, y: env.h * 0.3, s: 140 });
  const sky = useRef<SkyApi>({ meteor: () => {}, parX: 0, parY: 0 });
  const slot = useRef<HTMLDivElement>(null), cats = useRef<HTMLDivElement>(null), timers = useRef<number[]>([]), toastT = useRef(0);
  useParallax(sky);

  // Сердце из частиц всегда стоит ровно за именами
  const aim = useCallback(() => {
    const r = slot.current?.getBoundingClientRect(); if (!r) return;
    Object.assign(heart.current, { x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.min(r.width / 1.9, r.height / 1.72) });
  }, []);
  useLayoutEffect(() => { aim(); return env.onChange(aim); }, [aim]);
  // Когда меняется ответ, место под сердце плавно меняет размер, а частицы идут следом
  useEffect(() => { const t = gsap.to({}, { duration: 1.5, onUpdate: aim, onComplete: aim }); return () => { t.kill(); }; }, [answer, aim]);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const calm = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => {
    const h = heart.current;
    const tl = gsap.timeline().to(h, { gather: 1, duration: env.reduced ? 0.1 : 3.9, ease: 'power1.inOut', delay: 0.9 }).to(h, { beat: 1, duration: 1.2 });
    later(() => sound.rise(9), 2600);
    later(() => { setNames(true); sound.chime(7); }, env.reduced ? 500 : 4100);
    later(() => setLine(0), env.reduced ? 900 : 5600);
    return () => { tl.kill(); gsap.killTweensOf(h); calm(); clearTimeout(toastT.current); };
  }, []);
  useEffect(() => {
    if (line < 0) return;
    if (line === 3) { const t = setTimeout(() => setAsk(true), textTime(s10.lines[3], 'words', 0.2) * 1000 + 500); return () => clearTimeout(t); }
    const t = setTimeout(() => setLine((l) => l + 1), Math.max(2500, textTime(s10.lines[line], 'words', 0.2) * 1000 + 1900));
    return () => clearTimeout(t);
  }, [line]);

  const yes = () => {
    setAnswer('yes'); setFaces(['love', 'love']); store.set({ hugs: hugs + 1 });
    sound.playFinale(); sound.gift(); sound.rise(9);
    const h = heart.current; gsap.killTweensOf(h, 'burst,gather,beat,glow');
    if (env.reduced) { fx.hearts(h.x, h.y, 40, 1.4); return; }
    h.gather = 1; h.glow = 1;
    gsap.timeline().to(h, { burst: 1, duration: 1.5, ease: 'power1.out' }).set(h, { gather: 0, burst: 0, glow: 0 }).to(h, { gather: 1, glow: 1, beat: 1.6, duration: 3.4, ease: 'power1.inOut' });
    fx.heartShape(h.x, h.y, 70, 2.1); fx.hearts(h.x, h.y, 150, 2.1); fx.rain(190, 4.5); fx.petals(70);
    const boom = (n: number) => { if (n <= 0) return; fx.firework(rnd(env.w * 0.12, env.w * 0.88), rnd(env.h * 0.1, env.h * 0.46)); sound.firework(); later(() => boom(n - 1), rnd(380, 760)); };
    later(() => boom(13), 350); later(() => { fx.flowers(env.w * 0.2, env.h * 0.8, 24); fx.flowers(env.w * 0.8, env.h * 0.8, 24); fx.bubbles(70, 2); }, 900);
    const spark = () => { later(() => { fx.firework(rnd(env.w * 0.1, env.w * 0.9), rnd(env.h * 0.08, env.h * 0.36)); if (Math.random() < 0.5) sound.firework(); fx.bubbles(10, 1); spark(); }, rnd(2600, 4600)); };
    later(spark, 10500);
  };
  const quiet = (a: 'time' | 'no') => {
    setAnswer(a); sound.chime(2);
    const h = heart.current; gsap.killTweensOf(h, 'burst,gather,beat,glow');
    // «Нужно время» — сердце спокойно светит и ждёт; «не готова» — тихо рассыпается на звёзды
    if (a === 'time') gsap.to(h, { beat: 0.35, glow: 0.62, duration: 3 }); else gsap.to(h, { gather: 0, beat: 0, glow: 0.6, duration: 6, ease: 'sine.inOut' });
  };
  const back = () => {
    calm(); setAnswer(null); sound.playMain(); setLine(3); setAsk(true); setNames(true);
    const h = heart.current; gsap.killTweensOf(h, 'burst,gather,beat,glow'); gsap.to(h, { gather: 1, burst: 0, beat: 1, glow: 1, duration: 2.4, ease: 'power1.inOut' });
  };
  const hug = () => {
    const c = centerOf(cats.current); store.set({ hugs: store.get().hugs + 1 }); sound.purr(1.1); sound.heart();
    fx.hearts(c.x, c.y, 26, 1.3); fx.heartShape(c.x, c.y, 30, 1.1); setFaces(pick([['happy', 'happy'], ['squeeze', 'squeeze'], ['soft', 'kiss'], ['love', 'soft'], ['star', 'happy']] as [Emotion, Emotion][]));
    gsap.fromTo(cats.current, { scaleX: 1.07, scaleY: 0.93 }, { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'elastic.out(1.2,.4)', transformOrigin: '50% 100%' });
  };
  const say = (t: string) => { setToast(t); clearTimeout(toastT.current); toastT.current = window.setTimeout(() => setToast(''), 5200); };
  const copy = async () => {
    sound.sparkle(6);
    try { await navigator.clipboard.writeText(s10.copyText); say(s10.copied); }
    catch {
      const t = document.createElement('textarea'); t.value = s10.copyText; t.style.cssText = 'position:fixed;opacity:0;font-size:16px'; document.body.append(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch { /* не во всех браузерах */ } t.remove(); say(ok ? s10.copied : s10.copyFail);
    }
  };

  const lines = answer === 'yes' ? s10.yesLines : answer === 'time' ? s10.timeLines : s10.noLines;
  return (
    <div className="scene s10" data-answer={answer ?? 'none'}>
      <StarSky api={sky} density={0.85} />
      <button type="button" className="s10-moon" aria-label={ui.moonTitle} onClick={(e) => { fx.sparkles(e.clientX, e.clientY, 26, 130); emit('moon', undefined); }}><MoonFace full /></button>
      <HeartField api={heart} />
      <svg className="s10-hill" viewBox="0 0 800 260" preserveAspectRatio="xMidYMin slice" aria-hidden>
        <path d="M-20 78C120 26 270 12 400 12C530 12 680 26 820 78V280H-20Z" fill="#22164d" /><path d="M-20 79C120 27 270 13 400 13C530 13 680 27 820 79" stroke="#a58be0" strokeWidth={3} fill="none" opacity={0.7} />
        {answer === 'yes' && Array.from({ length: 18 }, (_, i) => { const x = 222 + i * 21 + (i % 2) * 6, y = 24 + ((x - 400) / 400) ** 2 * 58 + (i % 3) * 9; return <g key={i} className="s10-fl" style={{ animationDelay: `${0.5 + i * 0.07}s`, transformOrigin: `${x}px ${y + 20}px` }}><path d={`M${x} ${y + 24}V${y}`} stroke="#5fa37c" strokeWidth={3} />{i % 3 === 0 ? <Blossom x={x} y={y} s={0.55} r={i * 24} /> : i % 3 === 1 ? <Daisy x={x} y={y} s={1.15} /> : <path d={`M${x - 7} ${y - 9}L${x - 3} ${y - 4}L${x} ${y - 11}L${x + 3} ${y - 4}L${x + 7} ${y - 9}C${x + 8} ${y + 4} ${x + 4} ${y + 7} ${x} ${y + 7}C${x - 4} ${y + 7} ${x - 8} ${y + 4} ${x - 7} ${y - 9}Z`} fill={i % 2 ? '#ff8fae' : '#ffd06e'} />}</g>; })}
      </svg>

      <div className="scene-ui s10-ui">
        <div ref={slot} className="s10-heart">
          {names && (
            <m.p className="s10-names hand" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.5, ease: 'easeOut' }} aria-label={`${s10.names[0]} и ${s10.names[1]}`}>
              <span>{s10.names[0]}</span><svg viewBox="-20 -18 40 40" aria-hidden><MiniHeart fill="#ff7ba2" line="#ffd3e2" /></svg><span>{s10.names[1]}</span>
            </m.p>
          )}
          {names && config.optionalDates.length > 0 && <ul className="s10-dates">{config.optionalDates.slice(0, 2).map((d) => <li key={d.date}>{d.date} <i>{d.label}</i></li>)}</ul>}
        </div>

        <div className="s10-words" aria-live="polite">
          <AnimatePresence mode="wait">
            {answer === null ? (line >= 0 && <m.div key={`q${line}`} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45 }}><HandText as={line === 3 ? 'h2' : 'p'} className={`hand ${line === 0 ? 't-xl' : line === 3 ? 'big' : 'mid'}`} text={s10.lines[line]} step={0.2} /></m.div>)
              : <m.div key={answer} className="s10-ans" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>{lines.map((t, i) => <HandText key={t} className={`hand ${i === 0 ? 'big' : 'mid'}`} text={t} step={0.12} delay={(answer === 'yes' ? 0.9 : 0.5) + i * 1.35} />)}</m.div>}
          </AnimatePresence>
        </div>

        <div ref={cats} className="s10-cats">
          <AnimatePresence mode="popLayout" initial={false}>
            {answer === 'yes' ? <m.div key="h" initial={{ scale: 0.3, rotate: -14 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 170, damping: 10, delay: 0.25 }}><HugCats him={faces[0]} her={faces[1]} onTap={hug} /></m.div>
              : <m.div key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.35 }}><BackCats onTap={() => { const c = centerOf(cats.current); sound.purr(1.2); fx.hearts(c.x, c.y - c.h * 0.3, 10, 0.8); }} /></m.div>}
          </AnimatePresence>
        </div>

        <div className="s10-btns">
          {answer === null && ask && (
            <>
              <Button className="pop-in" onClick={yes}>{s10.yes}</Button>
              <div className="s10-two"><Button kind="night" className="pop-in" style={{ animationDelay: '.18s' }} onClick={() => quiet('time')}>{s10.time}</Button><Button kind="night" className="pop-in" style={{ animationDelay: '.3s' }} onClick={() => quiet('no')}>{s10.no}</Button></div>
            </>
          )}
          {answer === 'yes' && (
            <div className="s10-after fade-in" style={{ animationDelay: '4.6s' }}>
              {config.contactUrl ? (
                <a className="btn btn-main" href={config.contactUrl} target="_blank" rel="noopener noreferrer" onClick={() => sound.sparkle(6)}><span className="btn-face"><Send size={19} aria-hidden /><span>{s10.write}</span></span></a>
              ) : <Button ears={false} quiet icon={<Send size={19} aria-hidden />} onClick={copy}>{s10.write}</Button>}
              <div className="s10-row"><span className="t-sm">{ui.hugs(hugs)}</span><button type="button" onClick={() => { sound.tap(); go(0); }}><RotateCcw size={14} aria-hidden />{s10.again}</button></div>
            </div>
          )}
          {(answer === 'time' || answer === 'no') && (
            <div className="s10-after fade-in" style={{ animationDelay: '5.4s' }}>
              <p className="s10-note">{answer === 'time' ? s10.privacyTime : s10.privacy}</p>
              <div className="s10-row"><button type="button" onClick={() => { sound.tap(); back(); }}><Undo2 size={14} aria-hidden />{s10.back}</button><button type="button" onClick={() => { sound.tap(); go(0); }}><RotateCcw size={14} aria-hidden />{s10.again}</button></div>
            </div>
          )}
        </div>
      </div>
      <AnimatePresence>{toast && <m.p key={toast} role="status" className="s10-toast" initial={{ y: 30, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }}>{toast}</m.p>}</AnimatePresence>
    </div>
  );
}
