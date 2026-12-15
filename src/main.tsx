import { createRoot } from 'react-dom/client';
import App from './App';
import { config } from './config';
import { sound } from './lib/audio';
import { initEnv, wait } from './lib/env';
import './styles/index.css';

document.documentElement.lang = config.language;
document.title = `Для ${config.recipientName} ♡`;
initEnv();

const root = document.getElementById('root')!;

async function start() {
  // Страницы для разработки: ?gallery — все котики, ?cover и ?icon — картинки для ссылки
  if (import.meta.env.DEV) {
    const q = new URLSearchParams(location.search);
    if (q.has('gallery')) { const { default: Gallery } = await import('./dev/Gallery'); createRoot(root).render(<Gallery />); return; }
    if (q.has('cover') || q.has('icon')) { const { Cover, Icon } = await import('./dev/Cover'); createRoot(root).render(q.has('cover') ? <Cover /> : <Icon />); return; }
  }
  sound.init();
  // Ждём рукописный шрифт, чтобы первое «Привет» сразу было красивым, но не дольше полутора секунд
  if (document.fonts?.load) await Promise.race([Promise.all([document.fonts.load('600 40px Hand', 'Привет'), document.fonts.load('700 18px Round', 'Привет')]).catch(() => {}), wait(1500)]);
  createRoot(root).render(<App />);
}
void start();
