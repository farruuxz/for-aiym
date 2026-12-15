import type { CSSProperties } from 'react';
import { ui } from '../../content';
import { centerOf, fx } from '../../lib/fx';
import { emit, useStore } from '../../lib/store';

/** Сложенная записка, спрятанная в сцене */
export function HiddenNote({ i, style, className = '' }: { i: number; style?: CSSProperties; className?: string }) {
  const found = useStore((s) => s.notes.includes(i));
  return (
    <button
      type="button" className={`hidden-note ${found ? 'is-found' : ''} ${className}`} style={style} aria-label={ui.noteFind}
      onClick={(e) => { e.stopPropagation(); const c = centerOf(e.currentTarget); fx.sparkles(c.x, c.y, 14, 40); emit('note', i); }}
    >
      <svg viewBox="0 0 44 36" aria-hidden>
        <path d="M4 8L38 3L41 28L7 33Z" fill="#fffaf0" stroke="#cfa27f" strokeWidth={2.4} strokeLinejoin="round" /><path d="M4 8L24 20L38 3" fill="#fff3df" stroke="#cfa27f" strokeWidth={2.4} strokeLinejoin="round" />
        <path d="M24 17C21.500 12 15 14 17 19C18.500 22.500 22 24 25 26.500C27 23.500 30 20.500 30 17C30 12.500 24.500 12.500 24 17Z" fill="#f2456f" />
      </svg>
    </button>
  );
}
