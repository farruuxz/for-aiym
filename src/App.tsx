import { domAnimation, LazyMotion } from 'framer-motion';
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { PeekCat } from './components/cats/Duo';
import { curtain, CurtainLayer, type CurtainSpec } from './components/fx/Curtain';
import { FxLayer } from './components/fx/Layers';
import { Hud, Secrets } from './components/ui/Hud';
import { ui } from './content';
import { sound } from './lib/audio';
import { store } from './lib/store';

export interface SceneProps {
  /** Перейти к следующей главе */
  next: (spec?: CurtainSpec) => void;
  go: (i: number, spec?: CurtainSpec) => void;
}

type Loader = () => Promise<{ default: ComponentType<SceneProps> }>;
const loaders: Loader[] = [
  () => import('./scenes/S01Hello'),
  () => import('./scenes/S02Sorry'),
  () => import('./scenes/S03Buttons'),
  () => import('./scenes/S04Hug'),
  () => import('./scenes/S05Gifts'),
  () => import('./scenes/S06Sky'),
  () => import('./scenes/S07Catch'),
  () => import('./scenes/S08Garden'),
  () => import('./scenes/S09Letter'),
  () => import('./scenes/S10Story'),
];

/** Мобильный интернет бывает капризным: при сбое пробуем загрузить главу ещё раз */
const retry = (l: Loader, n = 3): ReturnType<Loader> => l().catch((e) => (n > 1 ? new Promise<void>((r) => setTimeout(r, 700)).then(() => retry(l, n - 1)) : Promise.reject(e)));
const scenes = loaders.map((l) => lazy(() => retry(l)));

const AMBIENT: (string | null)[] = ['breeze', 'rain', null, 'breeze', null, 'night', 'breeze', 'garden', 'candle', 'night'];
const fromHash = () => { const m = /^#(\d{1,2})$/.exec(location.hash); return m ? Math.max(0, Math.min(9, Number(m[1]) - 1)) : 0; };

export default function App() {
  const [scene, setScene] = useState(fromHash);
  const [run, setRun] = useState(0);
  const busy = useRef(false);
  const Scene = scenes[scene];

  const go = useCallback((i: number, spec?: CurtainSpec) => {
    if (busy.current || i < 0 || i > 9) return;
    busy.current = true;
    sound.whoosh();
    const dark = i === 5 || i === 8 || i === 9;
    void (async () => {
      try {
        await loaders[i]().catch(() => retry(loaders[i]));
        await curtain.play(spec ?? { cover: dark ? 'night' : 'clouds' }, () => { flushSync(() => { setScene(i); setRun((r) => r + 1); }); });
      } finally { busy.current = false; }
    })();
  }, []);

  useEffect(() => {
    if (store.get().reached < scene) store.set({ reached: scene });
    sound.setAmbient(AMBIENT[scene]);
    if (scene === 9) sound.warmFinale(); else sound.playMain();
    document.documentElement.dataset.night = [5, 8, 9].includes(scene) ? 'yes' : 'no';
  }, [scene]);

  // Пока читают первую сцену, остальные главы тихо подгружаются
  useEffect(() => {
    let stop = false;
    const t = setTimeout(async () => { for (const l of loaders) { if (stop) return; try { await l(); } catch { /* загрузится при переходе */ } } }, 1200);
    const h = () => { if (location.hash) go(fromHash()); };
    window.addEventListener('hashchange', h);
    return () => { stop = true; clearTimeout(t); window.removeEventListener('hashchange', h); };
  }, [go]);

  return (
    <LazyMotion features={domAnimation} strict>
    <div id="stage" data-scene={scene + 1}>
      <Suspense fallback={null}>
        <Scene key={run} next={(spec) => go(scene + 1, spec)} go={go} />
      </Suspense>
      <FxLayer />
      <Hud scene={scene} go={go} />
      <Secrets />
      <CurtainLayer />
      <div className="rotate"><PeekCat emotion="wink" /><span>{ui.rotate}</span></div>
    </div>
    </LazyMotion>
  );
}
