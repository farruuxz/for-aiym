import gsap from 'gsap';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { SceneProps } from '../App';
import { Envelope } from '../components/Envelope';
import { Ambient } from '../components/fx/Layers';
import { Button } from '../components/ui/Button';
import { HiddenNote } from '../components/ui/HiddenNote';
import { s9 } from '../content';
import { sound } from '../lib/audio';
import { env, wait } from '../lib/env';
import { centerOf, fx } from '../lib/fx';
import './s09.css';

type Stage = 'front' | 'back' | 'opening' | 'read';

/** Ночь, свеча и письмо, написанное от руки. */
export default function S09Letter({ next }: SceneProps) {
  const [stage, setStage] = useState<Stage>('front');
  const [moved, setMoved] = useState(false);
  const flip = useRef<HTMLDivElement>(null), e3 = useRef<HTMLDivElement>(null), sheet = useRef<HTMLDivElement>(null);
  const turning = useRef(false);

  const turn = useCallback(async () => {
    if (turning.current) return;
    turning.current = true;
    sound.paper();
    if (env.reduced) { setStage('back'); return; }
    await gsap.to(flip.current, { scaleX: 0, skewY: 7, y: -16 * env.u, duration: 0.34, ease: 'power2.in' }).then();
    setStage('back');
    gsap.fromTo(flip.current, { scaleX: 0, skewY: -7 }, { scaleX: 1, skewY: 0, y: 0, duration: 0.6, ease: 'back.out(1.5)' });
  }, []);
  useEffect(() => { const t = setTimeout(turn, 4200); return () => clearTimeout(t); }, [turn]);

  const open = async () => {
    if (stage !== 'back') return;
    setStage('opening');
    const el = e3.current!, u = env.u, q = (s: string) => el.querySelector(s);
    const c = centerOf(q('.env-seal')); sound.seal(); fx.sparkles(c.x, c.y, 10, 46);
    const tl = gsap.timeline();
    tl.to(el, { scale: 0.975, duration: 0.07, yoyo: true, repeat: 1 })
      .to(q('.seal-l'), { x: -15, y: 34, rotate: -38, opacity: 0, duration: 0.6, ease: 'power2.in' }, 0.12)
      .to(q('.seal-r'), { x: 17, y: 40, rotate: 34, opacity: 0, duration: 0.66, ease: 'power2.in' }, 0.12)
      .call(() => sound.paper(), undefined, 0.5)
      .to(q('.env-flap'), { rotateX: 180, duration: 0.85, ease: 'power2.inOut' }, 0.5)
      .set(q('.env-flap'), { zIndex: -1, attr: { class: 'env-flap turned' } }, 0.925)
      .to(q('.env-letter'), { yPercent: -70, duration: 0.95, ease: 'power3.out' }, 1.15)
      .call(() => { sound.paper(); sound.rise(5); fx.sparkles(env.w / 2, env.h * 0.34, 22, 180); }, undefined, 1.2)
      .to(el, { y: env.h * 0.62, rotate: -5, duration: 0.8, ease: 'power2.in' }, 1.95);
    await tl.then();
    setStage('read');
    await wait(20);
    if (!env.reduced) gsap.fromTo(sheet.current, { y: env.h * 0.5, scale: 0.72, rotate: -3, opacity: 0 }, { y: 0, scale: 1, rotate: 0, opacity: 1, duration: 0.95, ease: 'power3.out' });
    void u;
  };

  return (
    <div className="scene s9" data-stage={stage}>
      <div className="s9-light" />
      <Desk />
      <Ambient kind="embers" rate={0.8} />

      {stage !== 'read' && (
        <div className="s9-center">
          <div ref={flip} className="s9-flip">
            {stage === 'front' ? <Address onClick={turn} /> : (
              <div className="s9-back" role="button" tabIndex={0} aria-label={s9.hint} onClick={open} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') void open(); }}>
                <Envelope ref={e3} skin="real" letter={<i className="s9-lines" />} seal={<Seal />} />
              </div>
            )}
          </div>
          {stage === 'back' && <p className="s9-hint fade-in">{s9.hint}</p>}
        </div>
      )}

      {stage === 'read' && (
        <div className="s9-scroll" onScroll={(e) => { if (!moved && e.currentTarget.scrollTop > 60) setMoved(true); }}>
          <div ref={sheet} className="s9-paper"><Letter onNext={() => next({ cover: 'night' })} /></div>
        </div>
      )}
      {stage === 'read' && !moved && <p className="s9-more">{s9.scroll}</p>}
    </div>
  );
}

// ---------- письмо ----------
let queueEnd = 0;
/** Абзац «пишется» чернилами, когда до него долистали */
function Ink({ text, className = '', as: Tag = 'p', speed = 0.075, children }: { text: string; className?: string; as?: 'p' | 'h2'; speed?: number; children?: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [delay, setDelay] = useState<number | null>(env.reduced ? 0 : null);
  const words = useMemo(() => text.split(' '), [text]);
  useEffect(() => {
    if (env.reduced || !ref.current) return;
    let iv = 0, t = 0;
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      const now = performance.now() / 1000, start = Math.min(Math.max(now + 0.05, queueEnd), now + 1.4);
      queueEnd = start + words.length * speed + 0.28;
      setDelay(start - now);
      t = window.setTimeout(() => { let k = 0; iv = window.setInterval(() => { sound.pencil(); if (++k >= words.length) clearInterval(iv); }, speed * 1000); }, (start - now) * 1000);
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    io.observe(ref.current);
    return () => { io.disconnect(); clearInterval(iv); clearTimeout(t); };
  }, [words, speed]);
  return (
    <Tag ref={ref} className={`ink ${delay !== null ? 'on' : ''} ${className}`} aria-label={text}>
      {children}
      {words.map((w, i) => <span key={i} aria-hidden style={delay !== null ? { transitionDelay: `${(delay + i * speed).toFixed(3)}s` } : undefined}>{w}{i < words.length - 1 ? ' ' : ''}</span>)}
    </Tag>
  );
}

function Letter({ onNext }: { onNext: () => void }) {
  useEffect(() => { queueEnd = performance.now() / 1000 + 0.75; }, []);
  const doodles: Record<number, ReactNode> = {
    1: <Doodle side="r" w={76} box="0 0 80 64"><path d="M14 30C12 16 24 8 40 8C56 8 68 16 66 30C64 46 52 52 40 52C28 52 16 46 14 30Z" /><path d="M16 22L14 4L28 11M64 22L66 4L52 11" /><path d="M26 30q4 -5 8 0M46 30q4 -5 8 0M34 38q3 4 6 0q3 4 6 0" /><path d="M4 30H12M5 37L12 35M76 30H68M75 37L68 35" /></Doodle>,
    4: <Doodle side="l" w={62} box="0 0 70 66"><path d="M8 16H44V34C44 48 34 54 26 54C18 54 8 48 8 34Z" /><path d="M44 22C58 20 58 40 43 40" /><path d="M2 60H52" /><path d="M18 10C14 5 22 4 18 -1M30 10C26 5 34 4 30 -1" transform="translate(0 2)" /></Doodle>,
    6: <Doodle side="r" w={66} box="0 0 70 70"><path d="M44 6C24 8 12 24 16 42C20 58 38 66 54 58C40 56 30 46 30 32C30 20 36 10 44 6Z" /><path d="M56 14V24M51 19H61M62 36V42M59 39H65" /></Doodle>,
    8: <Doodle side="l" w={58} box="0 0 60 74"><path d="M30 70C30 50 30 44 30 30" /><path d="M30 44C14 44 8 34 8 24C22 22 30 32 30 44ZM30 36C30 22 40 14 52 14C54 28 44 36 30 36Z" /><path d="M14 70H48" /></Doodle>,
    10: <Doodle side="r" w={60} box="0 0 60 56"><path d="M30 50C10 36 4 26 4 16C4 6 12 2 18 2C24 2 28 6 30 12C32 6 36 2 42 2C48 2 56 6 56 16C56 26 50 36 30 50Z" /><path d="M14 10C10 12 9 16 10 20" /></Doodle>,
  };
  return (
    <article className="s9-text">
      <Ink as="h2" className="hello" text={s9.greeting} speed={0.2} />
      {s9.paragraphs.map((t, i) => <Ink key={i} text={t}>{doodles[i]}</Ink>)}
      <div className="s9-end">
        <Ink className="close" text={s9.closing} speed={0.2} />
        <Ink className="sign" text={s9.signature} speed={0.32} />
      </div>
      <HiddenNote i={4} className="s9-note" />
      <div className="s9-btn"><Button onClick={onNext}>{s9.next}</Button></div>
    </article>
  );
}

/** Рисунок ручкой на полях */
function Doodle({ side, w, box, children }: { side: 'l' | 'r'; w: number; box: string; children: ReactNode }) {
  return <svg className={`doodle ${side}`} viewBox={box} style={{ width: `calc(${w} * var(--u))` }} aria-hidden>{children}</svg>;
}

// ---------- конверт ----------
function Address({ onClick }: { onClick: () => void }) {
  return (
    <div className="s9-address" role="button" tabIndex={0} aria-label="Перевернуть конверт" onClick={onClick} onKeyDown={(e) => { if (e.key === 'Enter') onClick(); }}>
      <div className="s9-stripes" />
      <dl>{s9.address.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <svg className="s9-stamp" viewBox="0 0 92 108" aria-hidden>
        <defs><mask id="perf"><rect width={92} height={108} fill="#fff" />{Array.from({ length: 9 }, (_, i) => <g key={i}><circle cx={i * 11.5} cy={0} r={3.600} /><circle cx={i * 11.5} cy={108} r={3.600} /></g>)}{Array.from({ length: 10 }, (_, i) => <g key={i}><circle cx={0} cy={i * 12} r={3.600} /><circle cx={92} cy={i * 12} r={3.600} /></g>)}</mask></defs>
        <g mask="url(#perf)"><rect width={92} height={108} fill="#fffaf2" /><rect x={9} y={9} width={74} height={90} fill="#4a3a86" /><circle cx={46} cy={44} r={24} fill="#ffe6a8" /><g fill="#f0c67e" opacity={0.7}><circle cx={36} cy={34} r={3.500} /><circle cx={58} cy={52} r={3} /></g><path d="M24 99C22 80 30 72 34 68L32 56L41 62H51L60 56L58 68C62 72 70 80 68 99Z" fill="#2a1c58" /><path d="M68 92C80 90 78 76 72 72" stroke="#2a1c58" strokeWidth={5} fill="none" strokeLinecap="round" />{[[18, 20], [76, 22], [72, 60], [17, 58]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={1.500} fill="#fff" />)}</g>
      </svg>
      <svg className="s9-mark" viewBox="0 0 150 96" aria-hidden><defs><path id="ring" d="M48 48m-31 0a31 31 0 1 1 62 0a31 31 0 1 1 -62 0" /></defs><g fill="none" stroke="#6d4a78" strokeWidth={2} opacity={0.72}><circle cx={48} cy={48} r={42} /><circle cx={48} cy={48} r={24} /><path d="M92 30q9 -7 18 0t18 0t18 0M94 42q9 -7 18 0t18 0t18 0M94 54q9 -7 18 0t18 0t18 0M92 66q9 -7 18 0t18 0t18 0" /></g><text className="s9-ring" fill="#6d4a78" opacity={0.85}><textPath href="#ring" startOffset="2%">{s9.stamp}</textPath></text><path d="M48 60C38 53 36 48 36 44C36 38 42 37 45 39C47 40 48 42 48 43C48 42 49 40 51 39C54 37 60 38 60 44C60 48 58 53 48 60Z" fill="#6d4a78" opacity={0.75} /></svg>
    </div>
  );
}

function Seal() {
  const body = (
    <>
      <path d="M50 3C62 1 72 8 81 14C92 21 97 34 97 48C98 62 92 74 83 83C73 93 62 98 49 97C35 98 24 92 15 83C5 73 2 61 3 48C2 35 8 23 17 15C26 6 38 4 50 3Z" fill="url(#wax)" />
      <path d="M50 12C71 12 88 28 88 49C88 71 71 88 50 88C29 88 12 71 12 49C12 28 29 12 50 12Z" fill="#b01f48" /><path d="M50 14C70 14 86 29 86 49C86 52 86 54 85 57C82 38 68 24 50 24C32 24 18 38 15 57C14 54 14 52 14 49C14 29 30 14 50 14Z" fill="#7e1030" opacity={0.55} />
      <path d="M50 75C31 62 24 53 24 42C24 31 33 26 40 27C45 28 49 31 50 36C51 31 55 28 60 27C67 26 76 31 76 42C76 53 69 62 50 75Z" fill="#d9436a" /><path d="M50 71C34 59 28 52 28 43C28 36 33 31 39 31" fill="none" stroke="#f58aa4" strokeWidth={3} strokeLinecap="round" opacity={0.9} />
      <path d="M22 16C14 22 9 31 8 40M30 10L34 8.500" stroke="#f7a3b6" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.8} />
    </>
  );
  return (
    <div className="s9-seal">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden><defs><radialGradient id="wax" cx="38%" cy="30%" r="76%"><stop offset="0" stopColor="#f0587c" /><stop offset="0.55" stopColor="#c72a54" /><stop offset="1" stopColor="#86143a" /></radialGradient></defs></svg>
      <svg className="seal-l" viewBox="0 0 100 100" aria-hidden><clipPath id="sl"><path d="M-5 -5H52L46 18L56 34L45 52L55 70L48 105H-5Z" /></clipPath><g clipPath="url(#sl)">{body}</g></svg>
      <svg className="seal-r" viewBox="0 0 100 100" aria-hidden><clipPath id="sr"><path d="M105 -5H52L46 18L56 34L45 52L55 70L48 105H105Z" /></clipPath><g clipPath="url(#sr)">{body}</g></svg>
    </div>
  );
}

const Desk = () => (
  <>
    <svg className="s9-candle" viewBox="0 0 200 200" aria-hidden>
      <defs><radialGradient id="cw"><stop offset="0" stopColor="#fffbe8" /><stop offset="0.4" stopColor="#ffeac2" /><stop offset="1" stopColor="#f3cfa4" /></radialGradient><radialGradient id="cg"><stop offset="0" stopColor="#fff" /><stop offset="0.25" stopColor="#ffe9a8" stopOpacity="0.95" /><stop offset="1" stopColor="#ffb45e" stopOpacity="0" /></radialGradient></defs>
      <ellipse cx={92} cy={112} rx={86} ry={84} fill="#120818" opacity={0.45} /><circle cx={100} cy={100} r={78} fill="#e9d9d6" /><circle cx={100} cy={100} r={78} fill="none" stroke="#b79a9c" strokeWidth={3} /><circle cx={100} cy={100} r={68} fill="#cdb2b0" /><circle cx={100} cy={102} r={65} fill="url(#cw)" /><ellipse cx={100} cy={102} rx={36} ry={34} fill="#fff3cf" opacity={0.85} />
      <g className="s9-flame"><circle cx={100} cy={94} r={50} fill="url(#cg)" /><path d="M100 62C114 80 115 92 108 101C104 106 96 106 92 101C85 92 88 80 100 62Z" fill="#fff6d0" /><path d="M100 76C107 87 107 94 103 99C101 101 98 101 96 99C93 94 94 87 100 76Z" fill="#ffc861" /></g>
    </svg>
    <svg className="s9-sprig" viewBox="0 0 220 120" aria-hidden><path d="M8 96C60 84 130 62 206 18" stroke="#6f8f6c" strokeWidth={4} fill="none" strokeLinecap="round" /><path d="M40 89C30 74 40 64 50 68C52 78 48 86 40 89ZM66 81C72 94 86 94 92 84C84 76 74 76 66 81Z" fill="#7fa07a" />{[[104, 68], [118, 62], [131, 55], [144, 49], [157, 42], [169, 36], [181, 30], [193, 24]].map(([x, y], i) => <g key={x} fill={i % 2 ? '#b59cf3' : '#9c82e0'}><ellipse cx={x - 3} cy={y - 7} rx={5.500} ry={8} transform={`rotate(-34 ${x - 3} ${y - 7})`} /><ellipse cx={x + 4} cy={y + 6} rx={5.500} ry={8} transform={`rotate(-20 ${x + 4} ${y + 6})`} /></g>)}<ellipse cx={206} cy={16} rx={6} ry={9} fill="#cbb8ff" transform="rotate(58 206 16)" /></svg>
    <svg className="s9-petals" viewBox="0 0 200 120" aria-hidden>{[[30, 40, 20], [84, 86, 130], [150, 30, 70], [172, 92, 200]].map(([x, y, r], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${r})`} d="M0 12C-12 6 -12 -8 -4 -13L0 -9L4 -13C12 -8 12 6 0 12Z" fill={i % 2 ? '#e98aa6' : '#f3b0c2'} opacity={0.85} />)}</svg>
  </>
);
