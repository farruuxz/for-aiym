/** Заготовки для частиц: каждая картинка рисуется один раз и потом только копируется. */

export type Sprite =
  | 'rose' | 'pink' | 'coral' | 'lilac' | 'milk' | 'gold'
  | 'petal' | 'petal2' | 'petalL'
  | 'spark' | 'sparkY' | 'glow' | 'glowY' | 'glowP'
  | 'star' | 'flower' | 'flowerL' | 'note' | 'paw' | 'leaf';

const SIZE = 96;
const cache = new Map<Sprite, HTMLCanvasElement>();

export function heartPath(c: CanvasRenderingContext2D | Path2D, x: number, y: number, s: number) {
  // s — половина ширины сердца
  c.moveTo(x, y + s * 0.95);
  c.bezierCurveTo(x - s * 1.45, y + s * 0.08, x - s * 1.05, y - s * 0.95, x - s * 0.5, y - s * 0.86);
  c.bezierCurveTo(x - s * 0.2, y - s * 0.82, x - s * 0.04, y - s * 0.6, x, y - s * 0.4);
  c.bezierCurveTo(x + s * 0.04, y - s * 0.6, x + s * 0.2, y - s * 0.82, x + s * 0.5, y - s * 0.86);
  c.bezierCurveTo(x + s * 1.05, y - s * 0.95, x + s * 1.45, y + s * 0.08, x, y + s * 0.95);
}

const HEARTS: Record<string, [string, string, string]> = {
  rose: ['#ff8aa6', '#f0446f', '#c42c56'], pink: ['#ffc3d3', '#ff8fae', '#ea6d90'], coral: ['#ffb3a6', '#ff7d77', '#e0595b'],
  lilac: ['#dccfff', '#ac93f3', '#8a6fdb'], milk: ['#ffffff', '#ffe3ea', '#f5bccb'], gold: ['#fff0c2', '#ffd06e', '#e8a63f'],
};

function draw(name: Sprite): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = cv.height = SIZE;
  const c = cv.getContext('2d')!; c.translate(SIZE / 2, SIZE / 2);
  const glow = (col: string, r = 46, core = 0.12) => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, '#fff'); g.addColorStop(core, '#fff'); g.addColorStop(core + 0.12, `${col}cc`); g.addColorStop(0.5, `${col}44`); g.addColorStop(1, `${col}00`);
    c.fillStyle = g; c.fillRect(-48, -48, 96, 96);
  };
  if (HEARTS[name]) {
    const [a, b, d] = HEARTS[name];
    const g = c.createLinearGradient(0, -34, 0, 38); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, d);
    c.beginPath(); heartPath(c, 0, 0, 37); c.fillStyle = g; c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-17, -17, 9.5, 5.6, -0.7, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(-27, -4, 2.6, 0, 7); c.fill();
    return cv;
  }
  switch (name) {
    case 'petal': case 'petal2': case 'petalL': {
      const [a, b, d] = name === 'petal' ? ['#fff5f8', '#ffc9d8', '#f7a3bb'] : name === 'petal2' ? ['#ffd9e3', '#ff9db8', '#ee7a9b'] : ['#f6f0ff', '#d6c6ff', '#b39fee'];
      const g = c.createLinearGradient(0, 38, 0, -38); g.addColorStop(0, d); g.addColorStop(0.35, b); g.addColorStop(1, a);
      c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-34, 20, -32, -24, -10, -38); c.quadraticCurveTo(-3, -34, 0, -27); c.quadraticCurveTo(3, -34, 10, -38); c.bezierCurveTo(32, -24, 34, 20, 0, 40);
      c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 30); c.quadraticCurveTo(3, 4, 0, -18); c.stroke();
      break;
    }
    case 'glow': glow('#ffd9e6'); break;
    case 'glowY': glow('#ffe08a'); break;
    case 'glowP': glow('#c9b3ff'); break;
    case 'spark': case 'sparkY': {
      glow(name === 'spark' ? '#ffd3e4' : '#ffe08a', 44, 0.04);
      c.fillStyle = '#fff'; c.beginPath();
      for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; c.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); c.quadraticCurveTo(0, 0, Math.cos(a + Math.PI / 2) * 44, Math.sin(a + Math.PI / 2) * 44); }
      c.fill(); break;
    }
    case 'star': {
      const g = c.createLinearGradient(0, -36, 0, 36); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#ffc861');
      c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 18 : 37; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath();
      c.fillStyle = g; c.strokeStyle = g; c.lineWidth = 11; c.lineJoin = 'round'; c.stroke(); c.fill(); break;
    }
    case 'flower': case 'flowerL': {
      for (let i = 0; i < 5; i++) {
        c.save(); c.rotate((i * Math.PI * 2) / 5); const g = c.createLinearGradient(0, 0, 0, -42); g.addColorStop(0, name === 'flower' ? '#ff9db8' : '#b7a2f0'); g.addColorStop(1, name === 'flower' ? '#fff0f5' : '#f3edff');
        c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-24, -14, -20, -40, -7, -43); c.lineTo(0, -37); c.lineTo(7, -43); c.bezierCurveTo(20, -40, 24, -14, 0, 0); c.fill(); c.restore();
      }
      c.fillStyle = '#ffd978'; c.beginPath(); c.arc(0, 0, 8.5, 0, 7); c.fill(); break;
    }
    case 'note': {
      c.fillStyle = '#a88df0'; c.beginPath(); c.ellipse(-12, 24, 14, 10.5, -0.35, 0, 7); c.fill(); c.lineWidth = 6.5; c.strokeStyle = '#a88df0'; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 21); c.lineTo(0, -32); c.bezierCurveTo(4, -14, 26, -14, 20, 8); c.stroke(); break;
    }
    case 'paw': {
      c.fillStyle = '#ff9fb6'; c.beginPath(); c.ellipse(0, 13, 20, 16, 0, 0, 7); c.fill();
      for (const [x, y] of [[-24, -6], [-9, -21], [9, -21], [24, -6]]) { c.beginPath(); c.ellipse(x, y, 7.5, 9.5, 0, 0, 7); c.fill(); } break;
    }
    case 'leaf': {
      const g = c.createLinearGradient(0, 38, 0, -38); g.addColorStop(0, '#7dae85'); g.addColorStop(1, '#bfe3c0');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-28, 14, -22, -20, 0, -40); c.bezierCurveTo(22, -20, 28, 14, 0, 40); c.fill(); break;
    }
  }
  return cv;
}

export function sprite(name: Sprite) {
  let s = cache.get(name);
  if (!s) { s = draw(name); cache.set(name, s); }
  return s;
}
