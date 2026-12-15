import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { sound } from '../../lib/audio';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  kind?: 'main' | 'soft' | 'night' | 'text';
  /** Кошачьи ушки над кнопкой */
  ears?: boolean;
  icon?: ReactNode;
  quiet?: boolean;
}

/** Главная кнопка сайта: упругая, с кошачьими ушками. */
export function Button({ kind = 'main', ears = kind === 'main', icon, quiet, children, className = '', onClick, ...rest }: Props) {
  return (
    <button
      type="button"
      className={`btn btn-${kind} ${className}`}
      onClick={(e) => { if (!quiet) sound.tap(); onClick?.(e); }}
      {...rest}
    >
      {ears && (
        <>
          <svg className="btn-ear l" viewBox="0 0 40 34" aria-hidden><path d="M3 34C2 18 4 6 9 3C15 1 29 14 37 34Z" fill="#f2688c" /><path d="M11 30C10 20 10 13 12 12C15 11 22 19 27 30Z" fill="#ffc3d1" /></svg>
          <svg className="btn-ear r" viewBox="0 0 40 34" aria-hidden><path d="M3 34C2 18 4 6 9 3C15 1 29 14 37 34Z" fill="#f2688c" /><path d="M11 30C10 20 10 13 12 12C15 11 22 19 27 30Z" fill="#ffc3d1" /></svg>
        </>
      )}
      <span className="btn-face">{icon}<span>{children}</span></span>
    </button>
  );
}
