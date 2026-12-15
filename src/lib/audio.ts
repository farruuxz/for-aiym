import { config } from '../config';
import { asset } from './env';
import { store } from './store';

/**
 * Музыка — обычный <audio> (своя фортепианная мелодия), а все звуки сцен
 * синтезируются на месте через Web Audio: ничего не скачивается, и каждый
 * звук попадает в тональность мелодии (ре-бемоль мажор).
 */

const midi = (m: number) => 440 * 2 ** ((m - 69) / 12);
/** Пентатоника: ре♭, ми♭, фа, ля♭, си♭ */
const SCALE = [73, 75, 77, 80, 82, 85, 87, 89, 92, 94, 97, 99].map(midi);
const r = (a: number, b: number) => a + Math.random() * (b - a);

class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private wet!: GainNode;
  private noiseBuf!: AudioBuffer;
  private music: HTMLAudioElement | null = null;
  private finale: HTMLAudioElement | null = null;
  private current: 'music' | 'finale' = 'music';
  private ambient: { stop: () => void; name: string } | null = null;
  private wanted: string | null = null;
  private last: Record<string, number> = {};
  unlocked = false;

  init() {
    this.listen();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this.el()?.pause(); void this.ctx?.suspend(); }
      else if (this.unlocked && !store.get().muted) { void this.ctx?.resume(); this.el()?.play().catch(() => {}); }
    });
    window.addEventListener('pagehide', () => this.el()?.pause());
  }
  /** Браузеры разрешают звук только после касания: ждём первое и, если не вышло, следующее */
  private listen() {
    const types = ['pointerup', 'touchend', 'click', 'keydown'] as const;
    const first = () => { for (const t of types) window.removeEventListener(t, first, true); this.unlock(); };
    for (const t of types) window.addEventListener(t, first, true);
  }

  private el() { return this.current === 'finale' ? this.finale : this.music; }

  private unlock() {
    if (this.unlocked) return;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    try {
      if (AC && !this.ctx) {
        const ctx = new AC();
        this.ctx = ctx;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16; comp.ratio.value = 5;
        this.out = ctx.createGain();
        this.out.gain.value = store.get().muted ? 0 : 0.85;
        this.out.connect(comp).connect(ctx.destination);
        // комната с мягким эхом
        const len = Math.floor(ctx.sampleRate * 1.7);
        const ir = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let c = 0; c < 2; c++) {
          const d = ir.getChannelData(c);
          let lp = 0;
          for (let i = 0; i < len; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.45; d[i] = lp * (1 - i / len) ** 3.2; }
        }
        const conv = ctx.createConvolver(); conv.buffer = ir;
        this.wet = ctx.createGain(); this.wet.gain.value = 0.5;
        this.wet.connect(conv).connect(this.out);
        this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const n = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
      }
      void this.ctx?.resume();
    } catch { /* без звуков тоже хорошо */ }
    if (!this.music) {
      const a = new Audio(asset(config.musicUrl || 'music/ay.mp3'));
      a.loop = true; a.preload = 'auto'; a.volume = 0;
      this.music = a;
    }
    this.unlocked = true;
    if (!store.get().muted) {
      this.music.play().then(() => this.fade(this.music!, 0.75, 2600)).catch(() => { this.unlocked = false; this.listen(); });
    }
    if (this.wanted) this.setAmbient(this.wanted);
  }

  private fade(a: HTMLAudioElement, to: number, ms: number, then?: () => void) {
    const from = a.volume, t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      try { a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); } catch { /* iOS сам управляет громкостью */ }
      if (k < 1) setTimeout(step, 40); else then?.();
    };
    step();
  }

  setMuted(m: boolean) {
    store.set({ muted: m });
    if (this.ctx) this.out.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.05);
    const a = this.el();
    if (!a) return;
    if (m) a.pause();
    else a.play().then(() => this.fade(a, 0.75, 700)).catch(() => {});
  }

  /** Праздничная версия мелодии для финала */
  playFinale() {
    if (this.current === 'finale') return;
    this.current = 'finale';
    if (!this.finale) { this.finale = new Audio(asset('music/ay-final.mp3')); this.finale.loop = true; }
    const old = this.music;
    if (old) this.fade(old, 0, 900, () => old.pause());
    if (!store.get().muted && this.unlocked) {
      this.finale.volume = 0;
      this.finale.currentTime = 0;
      this.finale.play().then(() => this.fade(this.finale!, 0.85, 900)).catch(() => {});
    }
  }
  playMain() {
    if (this.current === 'music') return;
    this.current = 'music';
    const old = this.finale;
    if (old) this.fade(old, 0, 900, () => old.pause());
    if (this.music && !store.get().muted && this.unlocked) this.music.play().then(() => this.fade(this.music!, 0.75, 1200)).catch(() => {});
  }
  warmFinale() { if (!this.finale) { this.finale = new Audio(asset('music/ay-final.mp3')); this.finale.loop = true; this.finale.preload = 'auto'; } }

  // ---------- кирпичики ----------
  private ready(name?: string, gap = 0) {
    if (!this.ctx || store.get().muted || this.ctx.state === 'closed') return false;
    if (name) {
      const now = performance.now();
      if (now - (this.last[name] ?? -1e9) < gap) return false;
      this.last[name] = now;
    }
    return true;
  }
  private tone(f: number, o: { t?: number; d?: number; g?: number; type?: OscillatorType; to?: number; a?: number; wet?: number; pan?: number } = {}) {
    const ctx = this.ctx!; const { t = 0, d = 0.3, g = 0.1, type = 'sine', to, a = 0.004, wet = 0, pan = 0 } = o;
    const t0 = ctx.currentTime + t;
    const osc = ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(f, t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + d);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(g, t0 + a);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    let node: AudioNode = gain;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; gain.connect(p); node = p; }
    osc.connect(gain); node.connect(this.out);
    if (wet) { const w = ctx.createGain(); w.gain.value = wet; node.connect(w).connect(this.wet); }
    osc.start(t0); osc.stop(t0 + d + 0.03);
  }
  private bell(f: number, t = 0, g = 0.08, d = 1.3, wet = 0.6, pan = 0) {
    for (const [m, k, dk] of [[1, 1, 1], [2, 0.28, 0.6], [3.01, 0.13, 0.36], [5.4, 0.05, 0.16]] as const) {
      if (f * m < 14000) this.tone(f * m, { t, g: g * k, d: d * dk, a: 0.003, wet, pan });
    }
  }
  private noise(o: { t?: number; d?: number; g?: number; type?: BiquadFilterType; f?: number; to?: number; q?: number; a?: number; wet?: number }) {
    const ctx = this.ctx!; const { t = 0, d = 0.2, g = 0.1, type = 'bandpass', f = 2000, to, q = 1, a = 0.01, wet = 0 } = o;
    const t0 = ctx.currentTime + t;
    const s = ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const flt = ctx.createBiquadFilter(); flt.type = type; flt.Q.value = q; flt.frequency.setValueAtTime(f, t0);
    if (to) flt.frequency.exponentialRampToValueAtTime(to, t0 + d);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0); gain.gain.exponentialRampToValueAtTime(g, t0 + a); gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    s.connect(flt).connect(gain).connect(this.out);
    if (wet) { const w = ctx.createGain(); w.gain.value = wet; gain.connect(w).connect(this.wet); }
    s.start(t0, Math.random() * 1.5); s.stop(t0 + d + 0.03);
  }

  // ---------- звуки ----------
  tap() { if (!this.ready('tap', 40)) return; this.tone(540, { to: 300, d: 0.09, g: 0.16 }); this.bell(SCALE[5], 0, 0.035, 0.5); }
  pop(k = 0) { if (!this.ready('pop', 35)) return; this.tone(330 + k * 40, { to: 900 + k * 60, d: 0.085, g: 0.15 }); }
  chime(i = 0) { if (!this.ready('chime', 45)) return; this.bell(SCALE[i % SCALE.length], 0, 0.1, 1.5); }
  heart() { if (!this.ready('heart', 70)) return; const i = Math.floor(r(2, 7)); this.bell(SCALE[i], 0, 0.085, 1.1); this.bell(SCALE[i + 2], 0.085, 0.085, 1.5); }
  sparkle(n = 6) { if (!this.ready('sparkle', 160)) return; for (let i = 0; i < n; i++) this.bell(SCALE[Math.floor(r(5, 12))] * 2, i * 0.055 + r(0, 0.03), 0.028, 0.9, 0.9, r(-0.7, 0.7)); }
  rise(n = 7) { if (!this.ready('rise', 160)) return; for (let i = 0; i < n; i++) this.bell(SCALE[i + 1], i * 0.075, 0.06 + i * 0.004, 1.3, 0.8, -0.4 + i * 0.12); }
  paper() { if (!this.ready('paper', 120)) return; for (let i = 0; i < 7; i++) this.noise({ t: i * 0.06 + r(0, 0.04), d: r(0.05, 0.13), g: r(0.08, 0.2), f: r(2200, 5200), to: r(3000, 7000), q: 0.8, a: 0.012 }); }
  seal() { if (!this.ready('seal', 120)) return; this.tone(170, { to: 62, d: 0.14, g: 0.3 }); this.noise({ d: 0.05, g: 0.16, type: 'highpass', f: 2600, a: 0.002 }); this.noise({ t: 0.055, d: 0.04, g: 0.09, type: 'highpass', f: 3600, a: 0.002 }); }
  whoosh() { if (!this.ready('whoosh', 70)) return; this.noise({ d: 0.32, g: 0.3, f: 480, to: 2400, q: 0.9, a: 0.1 }); }
  boing() { if (!this.ready('boing', 70)) return; this.tone(230, { to: 620, d: 0.16, g: 0.13, type: 'triangle' }); this.tone(620, { t: 0.11, to: 330, d: 0.2, g: 0.08, type: 'triangle' }); }
  mew() {
    if (!this.ready('mew', 260)) return;
    const ctx = this.ctx!, t = ctx.currentTime, k = r(0.94, 1.1);
    const o = ctx.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(620 * k, t); o.frequency.linearRampToValueAtTime(930 * k, t + 0.09); o.frequency.linearRampToValueAtTime(700 * k, t + 0.34);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(1900, t); f.frequency.linearRampToValueAtTime(1150, t + 0.32);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.045); g.gain.setValueAtTime(0.27, t + 0.16); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    o.connect(f).connect(g).connect(this.out); const w = ctx.createGain(); w.gain.value = 0.3; g.connect(w).connect(this.wet);
    o.start(t); o.stop(t + 0.4);
  }
  purr(d = 1.6) {
    if (!this.ready('purr', 600)) return;
    const ctx = this.ctx!, t = ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    const am = ctx.createGain(); am.gain.value = 0.5;
    const lfo = ctx.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 25; const lg = ctx.createGain(); lg.gain.value = 0.5; lfo.connect(lg).connect(am.gain);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.44, t + 0.25); g.gain.setValueAtTime(0.44, t + d - 0.4); g.gain.linearRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(am).connect(g).connect(this.out); s.start(t); lfo.start(t); s.stop(t + d); lfo.stop(t + d);
  }
  step(i = 0) { if (!this.ready('step', 60)) return; this.tone(i % 2 ? 210 : 180, { to: 90, d: 0.06, g: 0.09 }); this.noise({ d: 0.03, g: 0.02, f: 1800, a: 0.003 }); }
  grow(k = 0) { if (!this.ready('grow', 40)) return; this.tone(SCALE[k % 5] / 2, { to: SCALE[k % 5], d: 0.26, g: 0.07, type: 'triangle', wet: 0.3 }); this.bell(SCALE[(k % 7) + 3], 0.2, 0.065, 1.3); }
  flutter() { if (!this.ready('flutter', 200)) return; for (let i = 0; i < 9; i++) this.noise({ t: i * 0.052, d: 0.04, g: 0.1 * (1 - i / 11), f: 3400, q: 1.5, a: 0.008 }); }
  gift() { if (!this.ready('gift', 200)) return; this.noise({ d: 0.35, g: 0.07, f: 900, to: 4200, q: 0.7, a: 0.05 }); [0, 2, 3, 5, 7, 8].forEach((s, i) => this.bell(SCALE[s], 0.08 + i * 0.07, 0.07, 1.4, 0.8)); }
  meteor() { if (!this.ready('meteor', 260)) return; this.noise({ d: 0.9, g: 0.1, f: 6200, to: 1300, q: 2.2, a: 0.12, wet: 0.8 }); for (let i = 0; i < 5; i++) this.bell(SCALE[11 - i] * 2, 0.1 + i * 0.09, 0.02, 0.9, 1); }
  firework() { if (!this.ready('fw', 150)) return; this.tone(120, { to: 46, d: 0.32, g: 0.2 }); this.noise({ d: 0.5, g: 0.07, type: 'lowpass', f: 1500, to: 300, a: 0.004, wet: 0.5 }); for (let i = 0; i < 12; i++) this.noise({ t: 0.12 + r(0, 0.65), d: 0.025, g: r(0.01, 0.035), type: 'highpass', f: r(3000, 7000), a: 0.002 }); }
  pencil() { if (!this.ready('pencil', 60)) return; this.noise({ d: r(0.06, 0.11), g: r(0.022, 0.042), f: r(2600, 4200), q: 1.1, a: 0.02 }); }
  kiss() { if (!this.ready('kiss', 200)) return; this.tone(900, { to: 1900, d: 0.07, g: 0.1 }); this.noise({ d: 0.05, g: 0.06, f: 3200, a: 0.004 }); this.bell(SCALE[6], 0.07, 0.06, 1.2); }
  drop() { if (!this.ready('drop', 60)) return; this.tone(r(700, 1300), { to: r(1500, 2300), d: 0.06, g: 0.05, wet: 0.6 }); }

  // ---------- фон сцены: дождь, ночь, вечер, свеча ----------
  setAmbient(name: string | null) {
    this.wanted = name;
    if (this.ambient?.name === name) return;
    this.ambient?.stop(); this.ambient = null;
    if (!name || !this.ctx) return;
    const ctx = this.ctx;
    const g = ctx.createGain(); g.gain.value = 0.0001; g.connect(this.out);
    const nodes: AudioScheduledSourceNode[] = []; const timers: number[] = [];
    const bed = (type: BiquadFilterType, f: number, q: number, vol: number) => {
      const s = ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
      const flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.value = f; flt.Q.value = q;
      const v = ctx.createGain(); v.gain.value = vol; s.connect(flt).connect(v).connect(g); s.start(); nodes.push(s);
      return v;
    };
    let level = 1;
    if (name === 'rain') { bed('lowpass', 900, 0.4, 0.12); bed('bandpass', 4800, 0.5, 0.034); timers.push(window.setInterval(() => { if (Math.random() < 0.5) this.drop(); }, 420)); }
    if (name === 'night' || name === 'garden') {
      const wind = bed('lowpass', 320, 0.5, 0.08); const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09; const lg = ctx.createGain(); lg.gain.value = 0.04; lfo.connect(lg).connect(wind.gain); lfo.start(); nodes.push(lfo);
      timers.push(window.setInterval(() => { if (!this.ready() || Math.random() > (name === 'garden' ? 0.7 : 0.4)) return; const f = r(4100, 4600), p = r(-0.8, 0.8); for (let i = 0; i < 4; i++) this.tone(f, { t: i * 0.055, d: 0.04, g: 0.011, a: 0.01, pan: p }); }, 900));
    }
    if (name === 'candle') { bed('lowpass', 240, 0.4, 0.07); timers.push(window.setInterval(() => { if (this.ready() && Math.random() < 0.6) this.noise({ d: 0.022, g: r(0.02, 0.06), f: r(1500, 4200), a: 0.002 }); }, 260)); }
    if (name === 'breeze') { bed('bandpass', 620, 0.5, 0.035); level = 0.8; }
    g.gain.setTargetAtTime(level, ctx.currentTime, 0.9);
    this.ambient = {
      name,
      stop: () => { timers.forEach(clearInterval); g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.5); setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch { /* уже остановлен */ } }); g.disconnect(); }, 2400); },
    };
  }
}

export const sound = new Sound();
