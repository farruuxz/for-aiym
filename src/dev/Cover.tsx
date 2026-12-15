import { Cat } from '../components/cats/Cat';
import { CatHead } from '../components/cats/Head';
import { Props } from '../components/cats/props';
import { Cloud, Daisy, Hill, Mailbox, Sakura, Tuft } from '../components/scenery';
import { config } from '../config';
import '../scenes/s01.css';

/** Картинка-превью для мессенджеров и значки (снимаются скриптом scripts/cover.mjs) */
export function Cover() {
  return (
    <div className="s1" style={{ position: 'relative', width: 1200, height: 630, overflow: 'hidden', ['--u' as string]: '1.5px' }}>
      <div className="s1-sun" style={{ left: 860, bottom: 60, animation: 'none' }} />
      <Cloud className="absolute" style={{ width: 360, left: -70, top: 300 }} /><Cloud v={1} className="absolute" style={{ width: 420, right: -150, top: 190 }} /><Cloud v={2} className="absolute" style={{ width: 190, left: 470, top: 40, opacity: 0.8 }} />
      <svg className="absolute" style={{ left: 0, width: '100%', height: 260, bottom: 120 }} viewBox="0 0 800 200" preserveAspectRatio="none"><path d="M-10 120C90 60 180 70 270 104C360 60 470 40 590 96C680 66 760 84 820 110V210H-10Z" fill="#e9c6e4" opacity={0.75} /></svg>
      <Hill className="absolute" style={{ left: 0, width: '100%', height: 250, bottom: 0 }}><Tuft x={60} y={88} /><Tuft x={330} y={66} /><Tuft x={700} y={96} />{[[110, 110, 1.4], [220, 84, 1.2], [420, 92, 1.5], [740, 110, 1.4], [300, 130, 1.6]].map(([x, y, s], i) => <Daisy key={i} x={x} y={y} s={s} c={i % 2 ? '#fff' : '#ffd0dd'} />)}</Hill>
      <Sakura className="absolute" style={{ width: 470, right: -30, top: -20, animation: 'none' }} />
      <div className="absolute" style={{ width: 130, left: 1030, bottom: 70 }}><Mailbox name={config.recipientName} flag /></div>
      <div className="absolute" style={{ width: 420, left: 640, bottom: 24 }}><Cat emotion="smile" pose="holdW" prop={Props.envelope} look={false} /></div>
      <div className="absolute hand" style={{ left: 70, top: 158, whiteSpace: 'nowrap', color: '#a8335f', fontWeight: 660, fontSize: 90, lineHeight: 1.1 }}>Для {config.recipientName}&nbsp;♡</div>
      <div className="absolute hand" style={{ left: 76, top: 278, whiteSpace: 'nowrap', color: '#5b3a4c', fontSize: 43, lineHeight: 1.2 }}>Котик принёс тебе письмо</div>
    </div>
  );
}
export function Icon() {
  return (
    <div style={{ width: 512, height: 512, background: 'linear-gradient(#ffd0de,#ff9db8)', display: 'grid', placeItems: 'center' }}>
      <svg viewBox="24 8 252 212" width={470} height={420} className="cat"><CatHead who="him" emotion="calm" /></svg>
    </div>
  );
}
