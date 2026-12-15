import gsap from 'gsap';
import { useEffect, useRef, type MutableRefObject } from 'react';
import { env, rnd } from '../../lib/env';
import { sprite } from '../../lib/sprites';

export interface HeartApi {
  /** 0 — частицы кружат по небу, 1 — собраны в сердце */
  gather: number;
  /** 0..1: салют из сердца */
  burst: number;
  /** Сила сердцебиения */
  beat: number;
  glow: number;
  /** Центр и размер сердца в пикселях */
  x: number; y: number; s: number;
}

const VS = `
attribute vec4 a; attribute vec2 h;
uniform float t, g, b, beat, dpr, s, glow; uniform vec2 res, c; uniform vec3 touch;
varying vec3 col; varying float al;
void main(){
  float k = clamp(g * 1.7 - a.w * .7, 0., 1.); k = k * k * (3. - 2. * k);
  float an = a.x * 6.2832 + t * (.05 + .13 * a.y) * (a.z > .5 ? 1. : -1.), R = (.16 + a.z * .95) * max(res.x, res.y) * .72;
  vec2 free = res * .5 + vec2(cos(an), sin(an) * .8) * R + vec2(sin(t * .5 + a.y * 20.), cos(t * .4 + a.x * 20.)) * 16.;
  float pulse = 1. + beat * (.045 * pow(max(0., sin(t * 2.7)), 6.) + .022 * pow(max(0., sin(t * 2.7 - .75)), 6.));
  float w = 1.2 + 7. * pow(a.y, 5.);
  vec2 home = c + h * s * pulse + vec2(sin(t * (.7 + a.x * 1.6) + a.y * 6.28), cos(t * (.6 + a.z * 1.6) + a.x * 6.28)) * w;
  vec2 d = home - free; vec2 p = mix(free, home, k) + vec2(-d.y, d.x) * sin(k * 3.1416) * (.22 + .3 * a.x);
  if (b > 0.) { vec2 dir = normalize(h + vec2(a.x - .5, a.y - .5) * .7 + .0001); float e = 1. - pow(1. - b, 3.); p += dir * (120. + 560. * a.z) * e * s / 140. + vec2(0., 190. * b * b); }
  vec2 q = p - touch.xy; float l = length(q) + .001; p += q / l * touch.z * 62. * exp(-l * l / 5200.);
  gl_Position = vec4(p.x / res.x * 2. - 1., 1. - p.y / res.y * 2., 0., 1.);
  float tw = .62 + .38 * sin(t * (1.3 + 3.4 * a.y) + a.x * 40.);
  gl_PointSize = (2.6 + 10. * pow(a.z, 5.) + 2.2 * a.w) * dpr * (.75 + .35 * tw) * (s / 140. * .4 + .6);
  col = a.y < .34 ? vec3(1., .56, .73) : a.y < .6 ? vec3(1., .78, .87) : a.y < .8 ? vec3(.82, .72, 1.) : vec3(1., .87, .62);
  al = tw * mix(.42, 1., k) * (1. - b * .9) * glow;
}`;
const FS = `precision mediump float; varying vec3 col; varying float al;
void main(){ vec2 p = gl_PointCoord * 2. - 1.; float d = dot(p, p); if (d > 1.) discard; float core = exp(-d * 9.), halo = (1. - d) * (1. - d) * .42; float a = (core + halo) * al; gl_FragColor = vec4(mix(col, vec3(1.), core * .75) * a, a * .35); }`;

/** Случайные точки сердца: плотный контур и лёгкая дымка внутри */
function samples(n: number) {
  const P = (t: number) => [16 * Math.sin(t) ** 3 / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17];
  const N = 700, acc = [0]; let L = 0, prev = P(0);
  for (let i = 1; i <= N; i++) { const q = P((i / N) * Math.PI * 2); L += Math.hypot(q[0] - prev[0], q[1] - prev[1]); acc.push(L); prev = q; }
  const at = (v: number) => { let lo = 0, hi = N; const w = v * L; while (lo < hi) { const m = (lo + hi) >> 1; if (acc[m] < w) lo = m + 1; else hi = m; } return P((lo / N) * Math.PI * 2); };
  const out = new Float32Array(n * 2), g = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  for (let i = 0; i < n; i++) {
    const [x, y] = at(Math.random());
    if (i % 10 < 7) { out[i * 2] = x + g() * 0.05; out[i * 2 + 1] = y + g() * 0.05; }
    else { const k = Math.sqrt(rnd(0.12, 1)); out[i * 2] = x * k + g() * 0.03; out[i * 2 + 1] = (y + 0.1) * k - 0.1 + g() * 0.03; }
  }
  return out;
}

/** Тысячи светящихся частиц, которые собираются в сердце (WebGL, с запасным вариантом на Canvas 2D). */
export function HeartField({ api }: { api: MutableRefObject<HeartApi> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const touch = { x: -999, y: -999, z: 0 };
    const move = (e: PointerEvent) => { touch.x = e.clientX; touch.y = e.clientY; touch.z = Math.min(1, touch.z + 0.22); };
    window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('pointerdown', move, { passive: true });
    const n = env.reduced ? 1400 : [1500, 3200, 5200][env.tier];
    let stop: () => void;
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    const ok = gl && glRun(gl, cv, n, api, touch);
    if (ok) stop = ok;
    else {
      // canvas с занятым контекстом не переиспользовать: кладём новый рядом
      const c2 = document.createElement('canvas'); c2.className = cv.className; cv.after(c2);
      const off = flat(c2, Math.min(800, n), api); stop = () => { off(); c2.remove(); };
    }
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', move); stop(); };
  }, [api]);
  return <canvas ref={ref} className="ambient heart-field" aria-hidden />;
}

function glRun(gl: WebGLRenderingContext, cv: HTMLCanvasElement, n: number, api: MutableRefObject<HeartApi>, touch: { x: number; y: number; z: number }) {
  const mk = (type: number, src: string) => { const sh = gl.createShader(type)!; gl.shaderSource(sh, src); gl.compileShader(sh); return sh; };
  const pr = gl.createProgram()!; gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);
  const seed = new Float32Array(n * 4); for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
  const buf = (name: string, data: Float32Array, size: number) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); };
  buf('a', seed, 4); buf('h', samples(n), 2);
  const U = Object.fromEntries(['t', 'g', 'b', 'beat', 'dpr', 's', 'glow', 'res', 'c', 'touch'].map((k) => [k, gl.getUniformLocation(pr, k)]));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
  let k = 1;
  const size = () => { k = env.dpr; cv.width = Math.round(env.w * k); cv.height = Math.round(env.h * k); gl.viewport(0, 0, cv.width, cv.height); };
  size(); const off = env.onChange(size);
  let lost = false; const onLost = (e: Event) => { e.preventDefault(); lost = true; }; cv.addEventListener('webglcontextlost', onLost);
  const tick = (time: number, ms: number) => {
    if (lost) return;
    touch.z *= Math.exp((-ms / 1000) * 2.4);
    const a = api.current;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.t, env.reduced ? 1 : time); gl.uniform1f(U.g, a.gather); gl.uniform1f(U.b, a.burst); gl.uniform1f(U.beat, env.reduced ? 0 : a.beat); gl.uniform1f(U.dpr, k); gl.uniform1f(U.s, a.s); gl.uniform1f(U.glow, a.glow);
    gl.uniform2f(U.res, env.w, env.h); gl.uniform2f(U.c, a.x, a.y); gl.uniform3f(U.touch, touch.x, touch.y, env.reduced ? 0 : touch.z);
    gl.drawArrays(gl.POINTS, 0, n);
  };
  gsap.ticker.add(tick);
  return () => { gsap.ticker.remove(tick); off(); cv.removeEventListener('webglcontextlost', onLost); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
}

function flat(cv: HTMLCanvasElement, n: number, api: MutableRefObject<HeartApi>) {
  const c = cv.getContext('2d')!; const h = samples(n); const sd = Array.from({ length: n }, () => [Math.random(), Math.random(), Math.random(), Math.random()]);
  let k = 1; const size = () => { k = Math.min(1.5, env.dpr); cv.width = Math.round(env.w * k); cv.height = Math.round(env.h * k); }; size(); const off = env.onChange(size);
  const kinds = ['glow', 'glowP', 'glowY'] as const;
  const tick = (time: number) => {
    const a = api.current; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, env.w, env.h); c.globalCompositeOperation = 'lighter';
    const R = Math.max(env.w, env.h) * 0.72, pulse = 1 + a.beat * 0.045 * Math.max(0, Math.sin(time * 2.7)) ** 6;
    for (let i = 0; i < n; i++) {
      const [x, y, z, w] = sd[i]; let g = Math.max(0, Math.min(1, a.gather * 1.7 - w * 0.7)); g = g * g * (3 - 2 * g);
      const an = x * 6.28 + time * (0.05 + 0.13 * y) * (z > 0.5 ? 1 : -1), fx = env.w / 2 + Math.cos(an) * R * (0.16 + z * 0.95), fy = env.h / 2 + Math.sin(an) * R * 0.8 * (0.16 + z * 0.95);
      const hx = a.x + h[i * 2] * a.s * pulse + Math.sin(time + y * 6) * 2, hy = a.y + h[i * 2 + 1] * a.s * pulse + Math.cos(time + x * 6) * 2, e = 1 - (1 - a.burst) ** 3, L = Math.hypot(h[i * 2], h[i * 2 + 1]) || 1;
      const px = fx + (hx - fx) * g + (h[i * 2] / L) * (120 + 560 * z) * e, py = fy + (hy - fy) * g + (h[i * 2 + 1] / L) * (120 + 560 * z) * e + 190 * a.burst ** 2, s = 5 + 15 * z ** 5;
      c.globalAlpha = (0.5 + 0.5 * Math.sin(time * (1.3 + 3 * y) + x * 40)) * (1 - a.burst * 0.9) * a.glow; c.drawImage(sprite(kinds[i % 3]), px - s / 2, py - s / 2, s, s);
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  };
  gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); off(); };
}
