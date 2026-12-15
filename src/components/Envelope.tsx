import { forwardRef, type ReactNode } from 'react';

/**
 * Конверт из слоёв: задняя стенка, письмо, передний карман, клапан, печать.
 * Анимацией управляет сцена через классы .env-flap, .env-letter, .env-seal.
 */
export const Envelope = forwardRef<HTMLDivElement, { skin?: 'sweet' | 'real'; letter?: ReactNode; front?: ReactNode; seal?: ReactNode; className?: string }>(function Envelope({ skin = 'sweet', letter, front, seal, className = '' }, ref) {
  return (
    <div ref={ref} className={`env env-${skin} ${className}`}>
      <div className="env-back" />
      <div className="env-letter">{letter}</div>
      <svg className="env-front" viewBox="0 0 300 210" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={`ef-${skin}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--ef1)" /><stop offset="1" stopColor="var(--ef2)" /></linearGradient>
          <linearGradient id={`es-${skin}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="var(--es1)" /><stop offset="1" stopColor="var(--es2)" /></linearGradient>
        </defs>
        <path d="M0 14L138 122Q150 131 162 122L300 14V196Q300 210 286 210H14Q0 210 0 196Z" fill={`url(#es-${skin})`} />
        <path d="M4 206L132 106Q150 92 168 106L296 206Q292 210 286 210H14Q8 210 4 206Z" fill={`url(#ef-${skin})`} stroke="var(--eline)" strokeWidth={1.6} />
      </svg>
      {front}
      <div className="env-flap">
        <svg viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden className="env-flap-out">
          <defs><linearGradient id={`fl-${skin}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--fl1)" /><stop offset="1" stopColor="var(--fl2)" /></linearGradient></defs>
          <path d="M14 0H286Q300 0 300 12Q300 18 294 23L166 138Q150 151 134 138L6 23Q0 18 0 12Q0 0 14 0Z" fill={`url(#fl-${skin})`} stroke="var(--eline)" strokeWidth={1.6} />
        </svg>
        <svg viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden className="env-flap-in">
          <path d="M14 0H286Q300 0 300 12Q300 18 294 23L166 138Q150 151 134 138L6 23Q0 18 0 12Q0 0 14 0Z" fill="var(--liner)" stroke="var(--eline)" strokeWidth={1.6} />
        </svg>
      </div>
      <div className="env-seal">{seal}</div>
    </div>
  );
});
