import { useSyncExternalStore } from 'react';

interface State {
  muted: boolean;
  notes: number[];
  hugs: number;
  /** Самая дальняя открытая глава */
  reached: number;
  egg: boolean;
}

const KEY = 'for-aiym';
const initial: State = { muted: false, notes: [], hugs: 0, reached: 0, egg: false };

function read(): State {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...initial, ...(JSON.parse(raw) as Partial<State>) } : initial;
  } catch { return initial; }
}

let state = read();
const subs = new Set<() => void>();

export const store = {
  get: () => state,
  set(patch: Partial<State>) {
    state = { ...state, ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* частный режим: просто не запоминаем */ }
    subs.forEach((f) => f());
  },
  subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; },
};

export function useStore<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => pick(state));
}

// ---------- короткие события между сценами и общим слоем ----------
type Events = { note: number; moon: undefined; egg: { x: number; y: number }; toast: string };
const bus = new EventTarget();
export const emit = <K extends keyof Events>(type: K, detail: Events[K]) => bus.dispatchEvent(new CustomEvent(type, { detail }));
export const on = <K extends keyof Events>(type: K, fn: (d: Events[K]) => void) => {
  const h = (e: Event) => fn((e as CustomEvent).detail);
  bus.addEventListener(type, h);
  return () => bus.removeEventListener(type, h);
};
