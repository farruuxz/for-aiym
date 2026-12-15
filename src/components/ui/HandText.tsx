import { memo, useEffect, useMemo, type CSSProperties, type ElementType } from 'react';
import { env } from '../../lib/env';

interface Props {
  text: string;
  as?: ElementType;
  /** letters — буквы подпрыгивают, words — слова мягко проступают */
  mode?: 'letters' | 'words';
  delay?: number;
  /** Пауза между буквами или словами, секунды */
  step?: number;
  className?: string;
  style?: CSSProperties;
  /** Показать сразу */
  instant?: boolean;
  onDone?: () => void;
}

export const textTime = (text: string, mode: 'letters' | 'words', step: number) =>
  (mode === 'letters' ? [...text].length : text.split(' ').length) * step + 0.5;

/** Текст, который появляется по буквам или по словам. Читалкам экрана достаётся целая строка. */
export const HandText = memo(function HandText({ text, as: Tag = 'p', mode = 'words', delay = 0, step = mode === 'letters' ? 0.045 : 0.11, className = '', style, instant, onDone }: Props) {
  const words = useMemo(() => text.split(' '), [text]);
  const fast = instant || env.reduced;

  useEffect(() => {
    if (!onDone) return;
    const t = setTimeout(onDone, fast ? 250 : (delay + textTime(text, mode, step)) * 1000);
    return () => clearTimeout(t);
    // onDone намеренно не в зависимостях: строка завершается один раз
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, fast]);

  let i = 0;
  return (
    <Tag className={`ht ht-${mode} ${fast ? 'ht-now' : ''} ${className}`} style={style} aria-label={text}>
      {words.map((w, wi) => {
        const node = mode === 'letters' ? (
          <span key={wi} className="ht-w" aria-hidden>
            {[...w].map((ch, ci) => <span key={ci} className="ht-l" style={{ animationDelay: `${(delay + i++ * step).toFixed(3)}s` }}>{ch}</span>)}
          </span>
        ) : (
          <span key={wi} className="ht-w ht-l" aria-hidden style={{ animationDelay: `${(delay + i++ * step).toFixed(3)}s` }}>{w}</span>
        );
        return wi < words.length - 1 ? [node, ' '] : node;
      })}
    </Tag>
  );
});
