import gsap from 'gsap';
import { clamp, env, pick, rnd } from './env';
import { heartPath } from './sprites';

/** Волшебный сад: цветы растут от касаний, а в финале складываются в сердце с именем. */

export type Kind = 'rose' | 'tulip' | 'daisy';
type Pal = [string, string, string]; // светлый, основной, контур
const PALS: Record<Kind, Pal[]> = {
  rose: [['#ff9db5', '#f0446f', '#a82350'], ['#ffd3de', '#ff8fae', '#c24a73'], ['#ffc2ab', '#ff7f6e', '#c04a44'], ['#fff3f5', '#ffdbe4', '#d490a6']],
  tulip: [['#ffc3d6', '#ff7ba2', '#bf3f6c'], ['#fff0b8', '#ffd05e', '#cf9432'], ['#dccfff', '#a98df0', '#6f54bd'], ['#ffb9a6', '#f4604f', '#b03a34']],
  daisy: [['#ffffff', '#fdf1f6', '#cfa9bd'], ['#ffe0ea', '#ffc0d3', '#cf7896'], ['#f1eaff', '#d8caff', '#9b84d6']],
};
const KINDS: Kind[] = ['rose', 'tulip', 'daisy'];
const back = (t: number) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Бутон радиусом 1 (в единицах r) с раскрытием t */
function bloom(c: CanvasRenderingContext2D, kind: Kind, pal: Pal, r: number, t: number) {
  const [a, b, l] = pal;
  c.lineJoin = 'round'; c.lineWidth = r * 0.075; c.strokeStyle = l;
  if (kind === 'rose') {
    const rings: [number, number, number][] = [[1, 5, 0], [0.76, 5, 0.6], [0.54, 4, 0.2], [0.33, 3, 0.9]];
    rings.forEach(([q, n, off], i) => {
      const s = back(seg(t, i * 0.13, 0.58 + i * 0.13)); if (s <= 0.02) return;
      for (let k = 0; k < n; k++) {
        c.save(); c.rotate((k / n) * Math.PI * 2 + off); c.scale(s, s);
        const g = c.createLinearGradient(0, -r * q, 0, 0); g.addColorStop(0, a); g.addColorStop(0.75, b); g.addColorStop(1, l);
        c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * q * 0.85, -r * q * 0.3, -r * q * 0.66, -r * q * 1.02, 0, -r * q); c.bezierCurveTo(r * q * 0.66, -r * q * 1.02, r * q * 0.85, -r * q * 0.3, 0, 0);
        c.fill(); c.globalAlpha *= 0.65; c.stroke(); c.restore();
      }
    });
    if (t > 0.6) { c.globalAlpha *= seg(t, 0.6, 0.9); c.lineWidth = r * 0.07; c.beginPath(); for (let i = 0; i < 26; i++) { const q = i / 25, an = q * 8.2, d = r * 0.21 * q; c.lineTo(Math.cos(an) * d, Math.sin(an) * d); } c.stroke(); }
  } else if (kind === 'tulip') {
    const s = back(seg(t, 0, 0.7)), o = seg(t, 0.25, 1); if (s <= 0.02) return;
    c.scale(s, s);
    const petal = (ang: number, w: number, h: number, fill: string | CanvasGradient) => { c.save(); c.translate(0, r * 0.72); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * w, -r * 0.1, -r * w * 1.02, -r * h * 0.72, 0, -r * h); c.bezierCurveTo(r * w * 1.02, -r * h * 0.72, r * w, -r * 0.1, 0, 0); c.fillStyle = fill; c.fill(); c.stroke(); c.restore(); };
    const g = c.createLinearGradient(0, -r, 0, r * 0.8); g.addColorStop(0, a); g.addColorStop(0.7, b); g.addColorStop(1, l);
    petal(-0.1 - o * 0.4, 0.6, 1.62, b); petal(0.1 + o * 0.4, 0.6, 1.62, b); petal(-0.05 - o * 0.2, 0.62, 1.72, g); petal(0.05 + o * 0.2, 0.62, 1.72, g); petal(0, 0.62, 1.5, g);
    c.globalAlpha *= 0.5; c.strokeStyle = '#fff'; c.lineWidth = r * 0.08; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * 0.2, r * 0.2); c.quadraticCurveTo(-r * 0.3, -r * 0.2, -r * 0.12, -r * 0.46); c.stroke();
  } else {
    const n = 13;
    for (let layer = 0; layer < 2; layer++) for (let k = 0; k < n; k++) {
      const s = back(seg(t, 0.1 + (k / n) * 0.25 + layer * 0.08, 0.65 + (k / n) * 0.25 + layer * 0.08)); if (s <= 0.02) continue;
      c.save(); c.rotate(((k + layer * 0.5) / n) * Math.PI * 2); c.scale(1, s); c.beginPath(); c.ellipse(0, -r * 0.66, r * 0.165, r * 0.4, 0, 0, 7); c.fillStyle = layer ? a : b; c.fill(); c.lineWidth = r * 0.04; c.globalAlpha *= 0.55; c.stroke(); c.restore();
    }
    const s = back(seg(t, 0, 0.5)); c.scale(s, s); const g = c.createRadialGradient(-r * 0.1, -r * 0.12, 0, 0, 0, r * 0.36); g.addColorStop(0, '#fff0a8'); g.addColorStop(1, '#f7b23e');
    c.fillStyle = g; c.strokeStyle = '#c98a3c'; c.lineWidth = r * 0.05; c.beginPath(); c.arc(0, 0, r * 0.32, 0, 7); c.fill(); c.stroke();
  }
}

const SP = 72;
const cache = new Map<string, HTMLCanvasElement>();
function bloomSprite(kind: Kind, p: number) {
  const key = kind + p; let cv = cache.get(key);
  if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = SP * 2.6; const c = cv.getContext('2d')!; c.translate(SP * 1.3, SP * 1.3); bloom(c, kind, PALS[kind][p], SP, 1); cache.set(key, cv); }
  return cv;
}
let leafCv: HTMLCanvasElement | null = null;
function leaf() {
  if (leafCv) return leafCv;
  leafCv = document.createElement('canvas'); leafCv.width = 96; leafCv.height = 44; const c = leafCv.getContext('2d')!;
  const g = c.createLinearGradient(0, 0, 96, 0); g.addColorStop(0, '#4f9a72'); g.addColorStop(1, '#9adba4'); c.fillStyle = g; c.strokeStyle = '#3c7a5c'; c.lineWidth = 3; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(3, 24); c.bezierCurveTo(24, 0, 66, -2, 93, 15); c.bezierCurveTo(72, 40, 28, 48, 3, 24); c.fill(); c.stroke(); c.globalAlpha = 0.5; c.beginPath(); c.moveTo(8, 24); c.quadraticCurveTo(46, 14, 82, 17); c.stroke();
  return leafCv;
}
const WING: [string, string][] = [['#ffd3e2', '#ff8fb4'], ['#e2d6ff', '#a88df0'], ['#fff0c2', '#ffc55c'], ['#cfeaff', '#7db8f2']];
const wings = new Map<number, HTMLCanvasElement>();
function wing(i: number) {
  let cv = wings.get(i);
  if (!cv) {
    cv = document.createElement('canvas'); cv.width = 60; cv.height = 90; const c = cv.getContext('2d')!; const [a, b] = WING[i];
    const g = c.createRadialGradient(6, 46, 2, 22, 40, 56); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.strokeStyle = 'rgba(110,60,110,.75)'; c.lineWidth = 2.6; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(2, 46); c.bezierCurveTo(8, 12, 40, -4, 54, 14); c.bezierCurveTo(62, 32, 34, 48, 2, 48); c.fill(); c.stroke(); c.beginPath(); c.moveTo(2, 48); c.bezierCurveTo(30, 48, 50, 60, 42, 78); c.bezierCurveTo(30, 92, 8, 74, 2, 50); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(40, 20, 4.4, 0, 7); c.arc(30, 70, 3.4, 0, 7); c.fill(); wings.set(i, cv);
  }
  return cv;
}

interface Flower { kind: Kind; pal: number; x: number; y: number; len: number; s: number; lean: number; t: number; ph: number; hx: number; hy: number; rot: number; popped: boolean }
interface Fly { x: number; y: number; vx: number; vy: number; tx: number; ty: number; c: number; s: number; ph: number; life: number; home: boolean }
interface Gather { kind: Kind; pal: number; fx: number; fy: number; fr: number; tx: number; ty: number; r: number; d: number; rot: number; ph: number }

export class Garden {
  private c: CanvasRenderingContext2D;
  private k = 1; private W = 0; private H = 0;
  flowers: Flower[] = [];
  private flies: Fly[] = [];
  private gather: Gather[] = [];
  private gT = -1;
  private off: () => void;
  private nameCv: HTMLCanvasElement | null = null;
  center = { x: 0, y: 0, s: 0 };
  onBloom?: (x: number, y: number, n: number) => void;

  constructor(private cv: HTMLCanvasElement, private name: string, private horizon: number) {
    this.c = cv.getContext('2d')!; this.size(); this.off = env.onChange(() => this.size()); gsap.ticker.add(this.tick);
  }
  destroy() { gsap.ticker.remove(this.tick); this.off(); }
  private size() { this.k = Math.min(env.dpr, 1.75); this.W = env.w; this.H = env.h; this.cv.width = Math.round(this.W * this.k); this.cv.height = Math.round(this.H * this.k); if (this.gT >= 0) this.compose(); }

  plant(x: number, y: number, quick = false) {
    const u = env.u, top = this.H * this.horizon + 34 * u, max = env.tier === 0 ? 30 : 56;
    if (this.flowers.length >= max) this.flowers.sort((a, b) => b.t - a.t).shift();
    const base = clamp(y + rnd(46, 78) * u, top, this.H - 126 * u), depth = clamp((base - top) / (this.H - 126 * u - top), 0, 1);
    const kind = KINDS[(this.flowers.length + Math.floor(rnd(2))) % 3];
    const f: Flower = { kind, pal: Math.floor(rnd(PALS[kind].length)), x: clamp(x, 20, this.W - 20), y: base, len: rnd(72, 118) * u * (0.62 + depth * 0.55), s: (0.6 + depth * 0.58) * rnd(0.92, 1.12), lean: rnd(-0.22, 0.22), t: quick ? -rnd(0.9) : 0, ph: rnd(6.28), hx: 0, hy: 0, rot: rnd(-0.2, 0.2), popped: false };
    this.flowers.push(f); this.flowers.sort((a, b) => a.y - b.y);
    return f;
  }
  /** Коснулись уже выросшего цветка? */
  hit(x: number, y: number) { for (let i = this.flowers.length - 1; i >= 0; i--) { const f = this.flowers[i]; if (f.t > 1 && Math.hypot(f.hx - x, f.hy - y) < 30 * f.s * env.u) return f; } return null; }
  butterfly(x: number, y: number, n = 1) {
    for (let i = 0; i < n && this.flies.length < (env.tier === 0 ? 5 : 12); i++) this.flies.push({ x, y, vx: rnd(-40, 40), vy: rnd(-70, -30), tx: rnd(this.W), ty: rnd(this.H * 0.2, this.H * 0.6), c: Math.floor(rnd(4)), s: rnd(0.27, 0.4) * env.u, ph: rnd(6), life: 0, home: false });
  }

  /** Точки большого сердца и имени внутри него */
  private compose() {
    const { W, H } = this, u = env.u, S = Math.min(W * 0.43, 172 * u), cx = W / 2, cy = H * 0.43;
    this.center = { x: cx, y: cy, s: S };
    const p = new Path2D(); heartPath(p, 0, 0, S);
    // равномерно обходим контур сердца
    const pts: [number, number][] = [], P = (t: number): [number, number] => { const s3 = Math.sin(t) ** 3; return [16 * s3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; };
    const N = 600; let L = 0, prev = P(0); const acc = [0]; for (let i = 1; i <= N; i++) { const q = P((i / N) * Math.PI * 2); L += Math.hypot(q[0] - prev[0], q[1] - prev[1]); acc.push(L); prev = q; }
    const m = env.tier === 0 ? 26 : 34; let j = 0; for (let i = 0; i < m; i++) { const want = (i / m) * L; while (acc[j] < want) j++; pts.push(P((j / N) * Math.PI * 2)); }
    const k = S / 16.6, old = this.gather, g: Gather[] = [];
    const from = this.flowers.filter((f) => f.t > 0.9);
    pts.forEach(([x, y], i) => {
      const f = from[i % Math.max(1, from.length)], kind = KINDS[i % 3];
      g.push({ kind: f && i < from.length ? f.kind : kind, pal: f && i < from.length ? f.pal : i % PALS[kind].length, fx: f ? f.hx : rnd(W), fy: f ? f.hy : H + 30, fr: f ? 24 * f.s * u : 10, tx: cx + x * k * 1.0, ty: cy + y * k * 0.98, r: rnd(19, 23.5) * u * (S / (172 * u)), d: 0.1 + (i / m) * 1.25, rot: rnd(-0.3, 0.3), ph: rnd(6) });
    });
    // имя: белые цветочки, вышитые по розовым буквам
    const t = document.createElement('canvas'); t.width = Math.ceil(S * 1.5); t.height = Math.ceil(S * 0.9); const c = t.getContext('2d', { willReadFrequently: true })!;
    c.font = '700 100px Hand, cursive'; const fs = Math.min(S * 0.68, (100 * S * 1.26) / c.measureText(this.name).width);
    c.font = `700 ${fs}px Hand, cursive`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(this.name, t.width / 2, t.height * 0.52);
    const d = c.getImageData(0, 0, t.width, t.height).data, st = Math.max(6.4, S * 0.058), letters: [number, number][] = [];
    const ink = (x: number, y: number) => d[(Math.round(y) * t.width + Math.round(x)) * 4 + 3] > 130;
    for (let y = st / 2, row = 0; y < t.height - 2; y += st * 0.86, row++) for (let x = st / 2 + (row % 2 ? st / 2 : 0); x < t.width - 2; x += st) if (ink(x, y) && (ink(x - 1.5, y) || ink(x + 1.5, y))) letters.push([x - t.width / 2, y - t.height * 0.52]);
    // цветочков немного, чтобы буквы оставались хорошо видны
    const few: [number, number][] = [];
    for (const q of letters.sort(() => Math.random() - 0.5)) if (few.every((w) => Math.hypot(w[0] - q[0], w[1] - q[1]) > S * 0.135)) few.push(q);
    few.sort((q, w) => q[0] - w[0]);
    few.forEach(([x, y], i) => g.push({ kind: 'daisy', pal: i % 5 === 0 ? 1 : 0, fx: cx + rnd(-1, 1) * W * 0.6, fy: H * rnd(0.6, 1.05), fr: 3, tx: cx + x, ty: cy + y, r: S * 0.04, d: 1.2 + (i / few.length) * 1.3, rot: rnd(6), ph: rnd(6) }));
    // светлая подложка под именем, чтобы оно читалось на любом экране
    const nc = document.createElement('canvas'); nc.width = t.width * 2; nc.height = t.height * 2; const n = nc.getContext('2d')!; n.scale(2, 2); n.font = c.font; n.textAlign = 'center'; n.textBaseline = 'middle'; n.lineJoin = 'round'; n.strokeStyle = 'rgba(255,255,255,.95)'; n.lineWidth = S * 0.07; n.strokeText(this.name, t.width / 2, t.height * 0.52); n.fillStyle = '#ee4f7c'; n.strokeStyle = '#ee4f7c'; n.lineWidth = S * 0.018; n.strokeText(this.name, t.width / 2, t.height * 0.52); n.fillText(this.name, t.width / 2, t.height * 0.52); this.nameCv = nc;
    this.gather = g; if (old.length) this.gT = 99;
  }
  toHeart() { if (this.gT >= 0) return; this.compose(); this.gT = 0; this.butterfly(this.center.x, this.center.y, Math.max(0, 5 - this.flies.length)); }

  private tick = (time: number, ms: number) => {
    const dt = Math.min(0.05, ms / 1000), { c, W, H, k } = this, u = env.u;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
    const fade = this.gT >= 0 ? clamp(1 - this.gT / 0.9, 0.0, 1) : 1;
    if (this.gT >= 0) this.gT += dt;
    if (fade > 0) for (const f of this.flowers) {
      f.t += env.reduced ? dt * 6 : dt; if (f.t < 0) continue;
      const g = smooth(seg(f.t, 0, 0.62)), o = seg(f.t, 0.42, 1.3), sway = env.reduced ? 0 : Math.sin(time * 1.15 + f.ph) * 0.035 * g;
      const ang = f.lean + sway, hx = f.x + Math.sin(ang) * f.len, hy = f.y - Math.cos(ang) * f.len, mx = f.x + Math.sin(ang * 0.2) * f.len * 0.55, my = f.y - f.len * 0.55;
      const at = (q: number): [number, number] => [(1 - q) ** 2 * f.x + 2 * (1 - q) * q * mx + q * q * hx, (1 - q) ** 2 * f.y + 2 * (1 - q) * q * my + q * q * hy];
      const [ex, ey] = at(g); f.hx = ex; f.hy = ey;
      c.globalAlpha = fade; c.strokeStyle = '#3f8a62'; c.lineWidth = 4.6 * f.s * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(f.x, f.y);
      if (g >= 1) c.quadraticCurveTo(mx, my, hx, hy); else for (let i = 1; i <= 8; i++) { const [a, b] = at((g * i) / 8); c.lineTo(a, b); }
      c.stroke();
      for (const [q, dir] of [[0.3, -1], [0.48, 1]] as const) { const s = back(seg(f.t, 0.1 + q * 0.7, 0.55 + q * 0.7)); if (s <= 0.02 || g < q) continue; const [lx, ly] = at(q), z = 0.36 * f.s * u * s; c.save(); c.translate(lx, ly); c.scale(dir * z, z); c.rotate(-0.55 - sway * 2); c.drawImage(leaf(), 0, -24); c.restore(); }
      if (o > 0) { c.save(); c.translate(ex, ey); c.rotate(ang * 0.8 + f.rot); const r = 24 * f.s * u; if (o < 1) bloom(c, f.kind, PALS[f.kind][f.pal], r, o); else { const z = (r / SP) * (1 + (env.reduced ? 0 : Math.sin(time * 1.7 + f.ph) * 0.018)); c.scale(z, z); c.drawImage(bloomSprite(f.kind, f.pal), -SP * 1.3, -SP * 1.3); } c.restore(); }
      if (!f.popped && f.t > 0.75) { f.popped = true; this.onBloom?.(ex, ey, this.flowers.length); }
    }
    if (this.gT >= 0) {
      const { x: cx, y: cy, s: S } = this.center, beat = env.reduced || this.gT < 3 ? 1 : 1 + 0.018 * Math.max(0, Math.sin(time * 3.4)) ** 3;
      c.save(); c.translate(cx, cy); c.scale(beat, beat); c.translate(-cx, -cy);
      const ga = seg(this.gT, 0.7, 2); if (ga > 0) { c.globalAlpha = ga * 0.5; const g = c.createRadialGradient(cx, cy, 0, cx, cy, S * 1.4); g.addColorStop(0, 'rgba(255,236,242,.95)'); g.addColorStop(0.55, 'rgba(255,190,212,.5)'); g.addColorStop(1, 'rgba(255,170,200,0)'); c.fillStyle = g; c.fillRect(cx - S * 1.5, cy - S * 1.5, S * 3, S * 3); }
      const na = seg(this.gT, 1.9, 3.1); if (na > 0 && this.nameCv) { c.globalAlpha = na; const w = this.nameCv.width / 2, h = this.nameCv.height / 2; c.drawImage(this.nameCv, cx - w / 2, cy - h * 0.52, w, h); }
      for (const q of this.gather) {
        const t = env.reduced ? 1 : seg(this.gT, q.d, q.d + 1.15); if (t <= 0 && q.fr < 8) continue;
        const e = 1 - (1 - t) ** 3, arc = Math.sin(e * Math.PI) * -46 * u, x = q.fx + (q.tx - q.fx) * e + Math.sin(e * Math.PI) * 26 * u * Math.sin(q.ph), y = q.fy + (q.ty - q.fy) * e + arc, r = q.fr + (q.r - q.fr) * back(e), sw = t >= 1 && !env.reduced ? Math.sin(time * 1.4 + q.ph) * 0.05 : 0;
        const z = Math.max(0.01, r) / SP; c.globalAlpha = Math.min(1, t * 4 + (q.fr > 8 ? 1 : 0)); c.save(); c.translate(x, y); c.rotate(q.rot + sw + (1 - e) * 3); c.scale(z, z); c.drawImage(bloomSprite(q.kind, q.pal), -SP * 1.3, -SP * 1.3); c.restore();
      }
      c.restore();
    }
    c.globalAlpha = 1;
    for (let i = this.flies.length - 1; i >= 0; i--) {
      const b = this.flies[i]; b.life += dt;
      const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1;
      if (d < 36) { if (b.life > 13 && this.gT < 0) { b.tx = b.x < W / 2 ? -80 : W + 80; b.ty = rnd(H * 0.5); } else if (this.gT >= 0) { const a = rnd(6.28), R = this.center.s * rnd(1, 1.25); b.tx = clamp(this.center.x + Math.cos(a) * R, 10, W - 10); b.ty = this.center.y + Math.sin(a) * R * 0.9; } else { const f = this.flowers.length && Math.random() < 0.5 ? pick(this.flowers) : null; b.tx = f ? f.hx : rnd(20, W - 20); b.ty = f ? f.hy - 16 : rnd(H * 0.2, H * 0.75); } }
      b.vx += (dx / d) * 150 * u * dt; b.vy += (dy / d) * 130 * u * dt + Math.sin(time * 7 + b.ph) * 30 * dt; const v = Math.hypot(b.vx, b.vy), mv = 74 * u; if (v > mv) { b.vx *= mv / v; b.vy *= mv / v; }
      b.x += b.vx * dt; b.y += b.vy * dt + Math.sin(time * 5 + b.ph) * 14 * dt;
      if (b.x < -60 || b.x > W + 60) { this.flies.splice(i, 1); continue; }
      const flap = env.reduced ? 0.8 : 0.25 + 0.75 * Math.abs(Math.sin(time * 9 + b.ph)), w = wing(b.c), gr = Math.min(1, b.life * 2.5) * b.s;
      c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx) * 0.25 + (b.vx < 0 ? -0.2 : 0.2)); for (const s of [1, -1]) { c.save(); c.scale(s * flap * gr, gr); c.drawImage(w, 0, -46); c.restore(); } c.fillStyle = '#6a4a6e'; c.beginPath(); c.ellipse(0, 0, 2.4 * gr * 1.6, 15 * gr, 0, 0, 7); c.fill(); c.restore();
    }
  };
}
