import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SceneProps } from '../App';
import { PeekCat } from '../components/cats/Duo';
import { MiniHeart } from '../components/cats/props';
import type { Emotion } from '../components/cats/types';
import { Rain, type RainState } from '../components/fx/Rain';
import { Cloud } from '../components/scenery';
import { Button } from '../components/ui/Button';
import { HandText, textTime } from '../components/ui/HandText';
import { s2, ui } from '../content';
import { sound } from '../lib/audio';
import { env } from '../lib/env';
import { centerOf, fx } from '../lib/fx';
import './s02.css';

/** Дождь. Котик ждёт в коробке, пока Айым не укроет его зонтиком. */
export default function S02Sorry({ next }: SceneProps) {
  const [line, setLine] = useState(0);
  const [skip, setSkip] = useState(false);
  const [umbrella, setUmbrella] = useState(false);
  const [mood, setMood] = useState<Emotion>('sad');
  const [read, setRead] = useState(false);
  const rain = useRef<RainState>({ power: 1, shield: null, ground: 0.84 });
  const box = useRef<HTMLDivElement>(null);
  const um = useRef<SVGSVGElement>(null);
  const t = useRef(0);
  const done = line >= s2.lines.length;

  useEffect(() => { const id = setTimeout(() => setLine(1), 1500); return () => clearTimeout(id); }, []);
  useEffect(() => {
    if (line === 0 || done) return;
    const ms = skip ? 500 : textTime(s2.lines[line - 1], 'words', 0.17) * 1000 + 950;
    const id = setTimeout(() => { setSkip(false); setLine((l) => l + 1); }, ms);
    return () => clearTimeout(id);
  }, [line, skip, done]);

  // Чем больше сказано, тем тише дождь
  useEffect(() => { gsap.to(rain.current, { power: [1, 1, 0.9, 0.72, 0.5, 0.2][line] ?? 0.2, duration: 3.5 }); }, [line]);

  const cover = useCallback(() => {
    setUmbrella((was) => {
      if (was) return was;
      sound.pop(2); setTimeout(() => sound.chime(6), 120);
      setMood('star'); clearTimeout(t.current); t.current = window.setTimeout(() => setMood('plead'), 1700);
      return true;
    });
  }, []);

  useEffect(() => {
    if (!umbrella || !um.current) return;
    const set = () => { const c = centerOf(um.current); rain.current.shield = { x: c.x, y: c.y - c.h * 0.06, w: c.w * 0.98 }; };
    const id = setTimeout(() => { set(); const c = centerOf(um.current); fx.hearts(c.x, c.y, 10, 0.8); }, env.reduced ? 0 : 420);
    const off = env.onChange(set);
    return () => { clearTimeout(id); off(); };
  }, [umbrella]);

  useEffect(() => { if (done) { const id = setTimeout(() => setRead(true), 3600); return () => clearTimeout(id); } }, [done]);

  // Если котика так и не укрыли, зонтик раскроется сам
  useEffect(() => { if (line >= 5) { const id = setTimeout(cover, 2600); return () => clearTimeout(id); } }, [line, cover]);

  const pet = () => {
    const c = centerOf(box.current);
    if (!umbrella) { cover(); return; }
    sound.purr(1.5); fx.hearts(c.x, c.y - c.h * 0.3, 8, 0.7);
    setMood('soft'); clearTimeout(t.current); t.current = window.setTimeout(() => setMood('plead'), 1900);
  };

  return (
    <div className={`scene s2 ${done ? 'is-warm' : ''}`} onPointerDown={() => line > 0 && !done && setSkip(true)}>
      <div className="s2-warm" />
      <Cloud top="#a79bcb" bottom="#8a7eb4" className="absolute s2-c1 drift" /><Cloud v={1} top="#b5a8d4" bottom="#9488bb" className="absolute s2-c2 drift" /><Cloud v={2} top="#9d92c4" bottom="#8479ae" className="absolute s2-c3 drift" />
      <svg className="absolute s2-city" viewBox="0 0 800 220" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path d="M0 220V120H50V90L84 62L118 90V130H160V80H230V140H262V104L300 72L338 104V150H392V96H452V136H500V110L538 78L576 110V146H612V84H688V130H730V98L764 70L800 98V220Z" fill="#8f82b5" opacity={0.75} />
        {[[76, 100], [180, 96], [206, 96], [180, 120], [292, 116], [412, 112], [434, 112], [530, 122], [634, 100], [660, 100], [634, 122], [760, 112]].map(([x, y], i) => <rect key={i} x={x} y={y} width={11} height={13} rx={2} fill="#ffe0a0" opacity={i % 4 === 1 ? 0.35 : 0.85} />)}
      </svg>
      <div className="absolute s2-ground" />
      <svg className="absolute s2-lamp" viewBox="0 0 120 420" aria-hidden>
        <defs><radialGradient id="lampg"><stop offset="0" stopColor="#fff1c2" stopOpacity="0.95" /><stop offset="0.3" stopColor="#ffe2a0" stopOpacity="0.42" /><stop offset="1" stopColor="#ffdf9a" stopOpacity="0" /></radialGradient></defs>
        <circle className="s2-glow" cx={60} cy={56} r={150} fill="url(#lampg)" />
        <path d="M60 84V412M40 414H80" stroke="#54487a" strokeWidth={9} strokeLinecap="round" /><path d="M60 130C44 130 40 118 40 110M60 130C76 130 80 118 80 110" stroke="#54487a" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M42 36H78L72 82H48Z" fill="#fff0bf" stroke="#54487a" strokeWidth={6} strokeLinejoin="round" /><path d="M36 36L60 14L84 36Z" fill="#6a5c94" stroke="#54487a" strokeWidth={6} strokeLinejoin="round" />
      </svg>
      <Rain state={rain} />

      <div className="absolute s2-spot">
        <div ref={box} className="s2-box" role="button" tabIndex={0} aria-label={umbrella ? ui.catLabel : 'Укрыть котика зонтиком'} onClick={(e) => { e.stopPropagation(); pet(); }} onKeyDown={(e) => { if (e.key === 'Enter') pet(); }}>
          <svg className="s2-box-back" viewBox="0 0 320 190" aria-hidden><path d="M34 58H286V180H34Z" fill="#b98656" stroke="#8a5f3b" strokeWidth={5} strokeLinejoin="round" /></svg>
          {umbrella && (
            <svg ref={um} className="s2-umbrella" viewBox="0 0 320 200" aria-hidden>
              <path d="M160 92V250" stroke="#8a4a66" strokeWidth={7} fill="none" strokeLinecap="round" />
              <path d="M12 106C16 46 82 10 160 10C238 10 304 46 308 106C288 90 262 92 246 106C228 90 202 88 184 106C172 92 148 92 136 106C118 88 92 90 74 106C58 92 32 90 12 106Z" fill="#ff9db8" stroke="#b8436a" strokeWidth={5.5} strokeLinejoin="round" />
              <path d="M74 106C76 60 110 22 160 10C142 34 134 70 136 106C118 88 92 90 74 106ZM184 106C186 70 178 34 160 10C210 22 244 60 246 106C228 90 202 88 184 106Z" fill="#ffc3d3" opacity={0.8} />
              <path d="M160 10V0" stroke="#b8436a" strokeWidth={7} strokeLinecap="round" /><MiniHeart x={52} y={74} s={0.6} fill="#fff" line="#ff8fae" /><MiniHeart x={160} y={58} s={0.75} fill="#f2456f" /><MiniHeart x={268} y={74} s={0.6} fill="#fff" line="#ff8fae" />
            </svg>
          )}
          <div className="s2-cat"><PeekCat emotion={mood} />{!umbrella && <i className="s2-tear" />}</div>
          <svg className="s2-box-front" viewBox="0 0 320 190" aria-hidden>
            <path d="M30 66L4 104L34 120L36 72Z" fill="#dcae7c" stroke="#8a5f3b" strokeWidth={5} strokeLinejoin="round" /><path d="M290 66L316 104L286 120L284 72Z" fill="#cf9f6c" stroke="#8a5f3b" strokeWidth={5} strokeLinejoin="round" />
            <path d="M30 70H290L284 178Q283 186 274 186H46Q37 186 36 178Z" fill="#e8bd8c" stroke="#8a5f3b" strokeWidth={5} strokeLinejoin="round" /><path d="M36 152H284L283 178Q282 185 274 185H46Q37 185 36 178Z" fill="#d7a873" opacity={0.6} />
            <text x={160} y={134} textAnchor="middle" className="s2-sign" transform="rotate(-2 160 130)">прости...</text><MiniHeart x={160} y={158} s={0.68} fill="#e8486f" line="#b02c54" />
          </svg>
          {!umbrella && line >= 3 && <span className="s2-hint pop-in">Укрой котика зонтиком</span>}
        </div>
      </div>

      <div className="scene-ui">
        <div className={`s2-text hand t-md ${read ? 'all' : ''}`} aria-live="polite">
          {s2.lines.slice(0, line).map((t2, i) => <HandText key={t2} text={t2} step={0.17} instant={skip && i === line - 1} className={i === line - 1 ? 'now' : 'old'} />)}
        </div>
        <div className="min-h-0 grow" />
        {done && <Button className="pop-in s2-btn" onClick={() => next({ cover: 'clouds', color: '#fff1f5', color2: '#ffd9e4' })} style={{ animationDelay: '2.4s' }}>{s2.button}</Button>}
      </div>
    </div>
  );
}
