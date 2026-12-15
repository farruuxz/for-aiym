import { AnimatePresence, m } from 'framer-motion';
import { Lock, Mail, MailOpen, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { config } from '../../config';
import { chapters, ui } from '../../content';
import { sound } from '../../lib/audio';
import { fx } from '../../lib/fx';
import { on, store, useStore } from '../../lib/store';
import { PeekCat } from '../cats/Duo';
import { MiniHeart } from '../cats/props';
import { HandText } from './HandText';

/** Фаза луны: от тонкого месяца (0) до полнолуния (1) */
export function MoonPhase({ k, size = 26, dim = false }: { k: number; size?: number; dim?: boolean }) {
  const r = 11, f = Math.max(0.08, Math.min(1, k));
  const tx = r * Math.abs(1 - 2 * f), sweep = f < 0.5 ? 0 : 1;
  return (
    <svg width={size} height={size} viewBox="-14 -14 28 28" aria-hidden>
      <circle r={r} fill={dim ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.28)'} />
      <path d={`M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${tx} ${r} 0 0 ${sweep} 0 ${-r}Z`} fill="#ffe3a0" stroke="#f5c05f" strokeWidth={1} opacity={dim ? 0.35 : 1} />
    </svg>
  );
}

export function Hud({ scene, go }: { scene: number; go: (i: number) => void }) {
  const muted = useStore((s) => s.muted);
  const notes = useStore((s) => s.notes);
  const reached = useStore((s) => s.reached);
  const [panel, setPanel] = useState<null | 'map' | 'notes'>(null);
  const [hint, setHint] = useState(true);

  useEffect(() => { const t = setTimeout(() => setHint(false), 9000); const h = () => setHint(false); window.addEventListener('pointerup', h, { once: true }); return () => { clearTimeout(t); window.removeEventListener('pointerup', h); }; }, []);

  return (
    <>
      <header className="hud">
        <button type="button" className="hud-btn" aria-label={`${ui.map}. ${ui.chapterOf(scene + 1)}`} onClick={() => { sound.chime(scene); setPanel('map'); }}>
          <m.span key={scene} initial={{ scale: 0.4, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.5 }} className="hud-moon">
            <MoonPhase k={(scene + 1) / 10} size={30} />
          </m.span>
        </button>
        <span className="hud-right">
          <AnimatePresence>
            {notes.length > 0 && (
              <m.button type="button" key="n" className="hud-btn" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 14 }} aria-label={ui.notesFound(notes.length)} onClick={() => { sound.paper(); setPanel('notes'); }}>
                <Mail size={20} strokeWidth={2.2} /><b className="hud-badge">{notes.length}</b>
              </m.button>
            )}
          </AnimatePresence>
          <span className="hud-sound">
            <AnimatePresence>
              {hint && !muted && <m.span className="hud-hint" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ delay: 1.4 }}>{ui.soundHint}</m.span>}
            </AnimatePresence>
            <button type="button" className="hud-btn" aria-label={muted ? ui.soundOn : ui.soundOff} aria-pressed={!muted} onClick={() => { sound.setMuted(!muted); if (muted) sound.chime(4); }}>
              {muted ? <VolumeX size={20} strokeWidth={2.2} /> : <Volume2 size={20} strokeWidth={2.2} />}
            </button>
          </span>
        </span>
      </header>

      <AnimatePresence>
        {panel && (
          <m.div className="sheet-bg" key="bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }} onClick={() => setPanel(null)}>
            <m.div className="sheet" role="dialog" aria-modal aria-label={panel === 'map' ? ui.map : ui.notes} initial={{ y: 60, scale: 0.94, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 40, opacity: 0, transition: { duration: 0.2 } }} transition={{ type: 'spring', stiffness: 260, damping: 24 }} onClick={(e) => e.stopPropagation()}>
              <button type="button" className="sheet-x" aria-label={ui.close} onClick={() => setPanel(null)}><X size={20} /></button>
              {panel === 'map' ? (
                <>
                  <h2 className="sheet-title">{ui.map}</h2>
                  <ol className="map">
                    {chapters.map((c, i) => {
                      const open = i <= reached;
                      return (
                        <li key={c}>
                          <button type="button" className={`map-row ${i === scene ? 'is-now' : ''}`} disabled={!open} aria-current={i === scene ? 'step' : undefined} onClick={() => { setPanel(null); if (i !== scene) { sound.chime(i); go(i); } }}>
                            <MoonPhase k={(i + 1) / 10} size={26} dim={!open} />
                            <span>{open ? c : ui.locked}</span>
                            {!open && <Lock size={13} aria-hidden />}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </>
              ) : <NotesAlbum notes={notes} />}
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}

function NotesAlbum({ notes }: { notes: number[] }) {
  return (
    <>
      <h2 className="sheet-title">{ui.notes}</h2>
      <ul className="album">
        {config.personalMessages.hiddenNotes.map((t, i) => {
          const has = notes.includes(i);
          return <li key={i} className={has ? 'has' : ''}>{has ? <MailOpen size={16} aria-hidden /> : <Mail size={16} aria-hidden />}<span>{has ? t : ui.noteHidden}</span></li>;
        })}
      </ul>
      {notes.length >= 5 && <p className="album-all">{ui.noteAll}</p>}
    </>
  );
}

/** Найденная записка, секрет луны и пасхалка открываются поверх сцены */
export function Secrets() {
  const [note, setNote] = useState<number | null>(null);
  const [moon, setMoon] = useState(false);
  const [egg, setEgg] = useState(false);
  const total = useStore((s) => s.notes.length);

  useEffect(() => {
    const a = on('note', (i) => {
      const had = store.get().notes;
      if (!had.includes(i)) store.set({ notes: [...had, i].sort() });
      sound.paper(); setTimeout(() => sound.heart(), 380); setNote(i);
    });
    const b = on('moon', () => { sound.rise(6); setMoon(true); });
    const c = on('egg', ({ x, y }) => { store.set({ egg: true }); sound.gift(); fx.heartShape(x, y, 60, 1.3); fx.hearts(x, y, 30, 1.3); setTimeout(() => { setEgg(true); sound.mew(); }, 650); });
    return () => { a(); b(); c(); };
  }, []);

  const card = { initial: { scale: 0.5, rotate: -8, opacity: 0 }, animate: { scale: 1, rotate: -1.5, opacity: 1 }, exit: { scale: 0.8, y: 40, opacity: 0, transition: { duration: 0.2 } }, transition: { type: 'spring' as const, stiffness: 240, damping: 18 } };

  return (
    <AnimatePresence>
      {note !== null && (
        <m.div key="note" className="sheet-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }} onClick={() => setNote(null)}>
          <m.div className="note-card" role="dialog" aria-modal aria-label={ui.noteFind} {...card}>
            <i className="note-tape" aria-hidden />
            <p className="note-text">{config.personalMessages.hiddenNotes[note]}</p>
            <p className="note-count">{total >= 5 ? ui.noteAll : ui.notesFound(total)}</p>
            <button type="button" className="note-ok" onClick={() => setNote(null)}>{ui.close}</button>
          </m.div>
        </m.div>
      )}
      {moon && (
        <m.div key="moon" className="sheet-bg night" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }} onClick={() => setMoon(false)}>
          <m.div className="moon-card" role="dialog" aria-modal aria-label={ui.moonTitle} initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.1, opacity: 0, transition: { duration: 0.25 } }} transition={{ type: 'spring', stiffness: 120, damping: 16 }}>
            <MoonFace />
            <div className="moon-lines">
              {config.personalMessages.moonSecret.map((t, i) => <HandText key={t} text={t} delay={0.5 + i * 1.25} step={0.13} />)}
            </div>
          </m.div>
        </m.div>
      )}
      {egg && (
        <m.div key="egg" className="sheet-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }} onClick={() => setEgg(false)}>
          <m.div className="egg-card" role="dialog" aria-modal aria-label={ui.egg} initial={{ scale: 0.4, y: 80, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.2 } }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
            <div className="egg-cat"><PeekCat who="her" emotion="love" /></div>
            <svg viewBox="0 0 220 120" className="egg-shell" aria-hidden>
              <path d="M8 22L34 44L58 18L84 46L110 16L136 46L162 18L186 44L212 22C216 86 168 116 110 116C52 116 4 86 8 22Z" fill="#ffd9e6" stroke="#c4587a" strokeWidth={5} strokeLinejoin="round" />
              <path d="M22 70Q44 56 66 70T110 70T154 70T198 70" fill="none" stroke="#a88df0" strokeWidth={6} strokeLinecap="round" />
              <MiniHeart x={62} y={92} s={0.6} /><MiniHeart x={110} y={94} s={0.7} /><MiniHeart x={158} y={92} s={0.6} />
            </svg>
            <p className="egg-text">{ui.egg}</p>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function MoonFace({ full }: { full?: boolean }) {
  return (
    <svg viewBox={full ? '8 8 184 184' : '0 0 200 200'} className="moon-face" aria-hidden>
      <defs><radialGradient id="mf" cx="40%" cy="34%" r="72%"><stop offset="0" stopColor="#fffbe9" /><stop offset="0.6" stopColor="#ffe9b3" /><stop offset="1" stopColor="#f6cb82" /></radialGradient></defs>
      <circle cx={100} cy={100} r={92} fill="url(#mf)" />
      <g fill="#f0c67e" opacity={0.45}><circle cx={52} cy={62} r={11} /><circle cx={146} cy={52} r={7} /><circle cx={160} cy={118} r={12} /><circle cx={44} cy={130} r={7} /><circle cx={108} cy={166} r={10} /></g>
      <g fill="none" stroke="#7a4a35" strokeWidth={5.500} strokeLinecap="round"><path d="M58 96Q70 108 82 96M118 96Q130 108 142 96" /><path d="M90 116Q100 126 110 116" /></g>
      <ellipse cx={56} cy={116} rx={13} ry={8} fill="#ff9db5" opacity={0.6} /><ellipse cx={144} cy={116} rx={13} ry={8} fill="#ff9db5" opacity={0.6} />
    </svg>
  );
}
