/** PROTOTYPE: the tabletop look. Round portrait tokens on a painted battle map, 96 pixels a tile. */
import type { Canvas, Ctx, Look } from './cast.ts';
import type { Dir } from './world.ts';

import { canvas, CAST, noise, shade } from './cast.ts';
import { ground, H, W } from './world.ts';

const S = 96;

/** Shapes below are written in tile units; this draws a filled, optionally stroked path. */
function shape(g: Ctx, fill: CanvasGradient | string, path: (g: Ctx) => void, stroke?: string, width = 2): void {
  g.beginPath();
  path(g);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.stroke();
  }
}

const oval = (x: number, y: number, rx: number, ry = rx) => (g: Ctx): void => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
function poly(...pts: number[]) {
  return (g: Ctx): void => {
    g.moveTo(pts[0]!, pts[1]!);
    for (let i = 2; i < pts.length; i += 2)
      g.lineTo(pts[i]!, pts[i + 1]!);
    g.closePath();
  };
}
const box = (x: number, y: number, w: number, h: number, r = 0) => (g: Ctx): void => g.roundRect(x, y, w, h, r);

const LINE = '#2a1a1c';

function hatBehind(g: Ctx, k: Look): void {
  if (k.hat === 'circlet') {
    shape(g, k.hair, box(34, 34, 60, 66, 26), LINE, 2.5);
  }
  if (k.hat === 'wild') {
    shape(g, k.hair, poly(28, 88, 24, 60, 30, 34, 42, 18, 56, 24, 66, 12, 76, 24, 90, 18, 98, 36, 104, 60, 100, 88), LINE, 2.5);
  }
  if (k.hat === 'hood' || k.hat === 'mask') {
    shape(g, shade(k.hatColor, -0.25), (c) => {
      c.moveTo(28, 100);
      c.bezierCurveTo(20, 50, 40, 14, 64, 12);
      c.bezierCurveTo(88, 14, 108, 50, 100, 100);
      c.closePath();
    }, LINE, 2.5);
  }
}

function hatFront(g: Ctx, k: Look): void {
  const c = k.hatColor;
  switch (k.hat) {
    case 'wizard':
      shape(g, c, (p) => {
        p.moveTo(36, 44);
        p.bezierCurveTo(46, 30, 50, 14, 70, 4);
        p.bezierCurveTo(68, 14, 82, 26, 92, 44);
        p.closePath();
      }, LINE, 2.5);
      shape(g, shade(c, 0.2), poly(44, 38, 56, 16, 60, 14, 54, 40));
      shape(g, shade(c, -0.2), oval(64, 46, 44, 9), LINE, 2.5);
      shape(g, k.trim, (p) => {
        p.moveTo(37, 42);
        p.quadraticCurveTo(64, 50, 91, 42);
        p.lineTo(89, 36);
        p.quadraticCurveTo(64, 43, 39, 36);
        p.closePath();
      });
      break;
    case 'helm': {
      shape(g, k.trim, (p) => {
        p.moveTo(60, 26);
        p.bezierCurveTo(48, 2, 84, -2, 100, 24);
        p.bezierCurveTo(86, 14, 74, 16, 68, 28);
        p.closePath();
      }, LINE, 2.5);
      const steel = g.createLinearGradient(34, 0, 94, 0);
      steel.addColorStop(0, shade(c, -0.25));
      steel.addColorStop(0.4, shade(c, 0.5));
      steel.addColorStop(1, shade(c, -0.35));
      shape(g, steel, (p) => {
        p.moveTo(34, 84);
        p.lineTo(34, 54);
        p.bezierCurveTo(34, 10, 94, 10, 94, 54);
        p.lineTo(94, 84);
        p.lineTo(82, 90);
        p.lineTo(82, 56);
        p.lineTo(69, 56);
        p.lineTo(67, 76);
        p.lineTo(61, 76);
        p.lineTo(59, 56);
        p.lineTo(46, 56);
        p.lineTo(46, 90);
        p.closePath();
      }, LINE, 2.5);
      break;
    }
    case 'hood':
    case 'mask':
      shape(g, c, (p) => {
        p.moveTo(30, 94);
        p.bezierCurveTo(24, 46, 42, 18, 64, 16);
        p.bezierCurveTo(86, 18, 104, 46, 98, 94);
        p.lineTo(88, 90);
        p.bezierCurveTo(94, 56, 82, 38, 64, 36);
        p.bezierCurveTo(46, 38, 34, 56, 40, 90);
        p.closePath();
      }, LINE, 2.5);
      if (k.hat === 'mask') {
        shape(g, k.trim, (p) => {
          p.moveTo(39, 70);
          p.quadraticCurveTo(64, 64, 89, 70);
          p.lineTo(85, 90);
          p.lineTo(64, 100);
          p.lineTo(43, 90);
          p.closePath();
        }, LINE, 2);
      }
      break;
    case 'feather':
      shape(g, '#f6f1e4', (p) => {
        p.moveTo(84, 38);
        p.bezierCurveTo(112, 30, 112, 8, 100, 0);
        p.bezierCurveTo(98, 14, 86, 20, 80, 34);
        p.closePath();
      }, LINE, 2);
      shape(g, c, (p) => {
        p.moveTo(28, 46);
        p.bezierCurveTo(34, 14, 82, 12, 94, 34);
        p.lineTo(100, 42);
        p.quadraticCurveTo(64, 34, 28, 50);
        p.closePath();
      }, LINE, 2.5);
      break;
    case 'horns':
      for (const m of [1, -1]) {
        const x = (v: number): number => 64 + m * v;
        shape(g, '#f2e8cf', (p) => {
          p.moveTo(x(28), 44);
          p.bezierCurveTo(x(48), 44, x(50), 24, x(42), 10);
          p.bezierCurveTo(x(40), 24, x(34), 28, x(24), 32);
          p.closePath();
        }, LINE, 2.5);
      }
      shape(g, c, (p) => {
        p.moveTo(32, 50);
        p.bezierCurveTo(32, 12, 96, 12, 96, 50);
        p.closePath();
      }, LINE, 2.5);
      shape(g, k.trim, box(30, 44, 68, 9, 3), LINE, 2);
      break;
    case 'circlet':
      shape(g, k.hair, (p) => {
        p.moveTo(36, 62);
        p.bezierCurveTo(34, 26, 94, 26, 92, 62);
        p.bezierCurveTo(86, 44, 72, 40, 62, 42);
        p.bezierCurveTo(50, 42, 42, 50, 36, 62);
        p.closePath();
      }, LINE, 2);
      shape(g, c, box(38, 42, 52, 5, 2), LINE, 1.5);
      shape(g, '#5fc4e8', oval(64, 44, 5, 6), LINE, 1.5);
      break;
    case 'wild':
      shape(g, k.hair, poly(36, 56, 34, 38, 46, 28, 64, 24, 82, 28, 94, 38, 92, 56, 84, 44, 74, 50, 66, 40, 56, 50, 46, 44), LINE, 2);
      shape(g, '#b23a3a', poly(45, 72, 55, 78, 54, 82, 44, 76));
      shape(g, '#b23a3a', poly(83, 72, 73, 78, 74, 82, 84, 76));
      break;
    case 'bald':
      shape(g, k.hair, (p) => {
        p.moveTo(35, 62);
        p.bezierCurveTo(32, 24, 96, 24, 93, 62);
        p.bezierCurveTo(86, 44, 78, 40, 64, 40);
        p.bezierCurveTo(50, 40, 42, 44, 35, 62);
        p.closePath();
      }, LINE, 2);
      shape(g, k.hair, oval(64, 24, 13, 11), LINE, 2.5);
      break;
  }
}

function portrait(id: string): Canvas {
  const k = CAST[id]!;
  const [c, g] = canvas(100, 100);
  g.scale(100 / 128, 100 / 128);

  const main = k.hatColor;
  const back = g.createRadialGradient(64, 48, 8, 64, 64, 60);
  back.addColorStop(0, shade(main, 0.55));
  back.addColorStop(1, shade(main, -0.45));
  shape(g, back, oval(64, 64, 56));

  g.save();
  g.beginPath();
  g.arc(64, 64, 54, 0, Math.PI * 2);
  g.clip();
  g.translate(0, 6);
  hatBehind(g, k);
  // Shoulders
  const top = k.bare ? k.skin : k.cloth;
  if (k.cape)
    shape(g, k.cape, oval(64, 128, 52, 34), LINE, 2.5);
  shape(g, top, oval(64, 128, k.bare ? 52 : 44, 32), LINE, 2.5);
  if (k.bare)
    shape(g, '#6b4128', poly(30, 100, 40, 96, 96, 130, 80, 130));
  else
    shape(g, k.trim, poly(52, 98, 64, 114, 76, 98, 70, 96, 64, 104, 58, 96));
  shape(g, shade(k.skin, -0.2), box(54, 82, 20, 20, 6));
  // Head
  const face = g.createLinearGradient(38, 40, 90, 90);
  face.addColorStop(0, shade(k.skin, 0.18));
  face.addColorStop(1, shade(k.skin, -0.12));
  if (k.hat !== 'hood' && k.hat !== 'mask') {
    shape(g, k.skin, oval(38, 66, 5, 8), LINE, 2);
    shape(g, k.skin, oval(90, 66, 5, 8), LINE, 2);
  }
  shape(g, face, oval(64, 62, 27, 31), LINE, 2.5);
  shape(g, 'rgba(210,80,70,0.25)', oval(47, 74, 6, 4));
  shape(g, 'rgba(210,80,70,0.25)', oval(81, 74, 6, 4));
  for (const x of [53, 75]) {
    shape(g, '#fff', oval(x, 63, 6, 6.5), LINE, 1.5);
    shape(g, '#2b2026', oval(x + 0.5, 64, 3.6, 4.6));
    shape(g, '#fff', oval(x + 2, 62, 1.4));
    shape(g, shade(k.hair, -0.35), poly(x - 8, 54, x + 7, 52, x + 7, 55.5, x - 7, 57.5));
  }
  shape(g, shade(k.skin, -0.22), poly(64, 66, 68, 75, 61, 75));
  shape(g, '#8a3a36', (p) => {
    p.moveTo(55, 81);
    p.quadraticCurveTo(64, 88, 73, 81);
    p.quadraticCurveTo(64, 84, 55, 81);
  });
  if (k.beard) {
    const long = k.short || k.hat === 'wizard';
    shape(g, k.beard, (p) => {
      p.moveTo(37, 66);
      p.bezierCurveTo(42, 80, 50, 76, 64, 77);
      p.bezierCurveTo(78, 76, 86, 80, 91, 66);
      p.bezierCurveTo(96, 96, 80, long ? 124 : 106, 64, long ? 126 : 106);
      p.bezierCurveTo(48, long ? 124 : 106, 32, 96, 37, 66);
      p.closePath();
    }, LINE, 2.5);
    shape(g, shade(k.beard, -0.45), (p) => {
      p.moveTo(56, 86);
      p.quadraticCurveTo(64, 92, 72, 86);
      p.quadraticCurveTo(64, 84, 56, 86);
    });
    shape(g, shade(k.beard, 0.25), poly(50, 82, 54, 82, 58, 108, 55, 106));
    shape(g, shade(k.beard, -0.18), poly(76, 82, 80, 82, 74, 106, 71, 108));
  }
  hatFront(g, k);
  g.restore();

  // Metal rim
  const rim = g.createLinearGradient(20, 8, 108, 120);
  rim.addColorStop(0, '#fbe6ac');
  rim.addColorStop(0.45, '#b98a3e');
  rim.addColorStop(1, '#6d4a20');
  g.lineWidth = 7;
  g.strokeStyle = rim;
  g.beginPath();
  g.arc(64, 64, 57, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 1.6;
  g.strokeStyle = '#33200f';
  for (const radius of [61, 53.2]) {
    g.beginPath();
    g.arc(64, 64, radius, 0, Math.PI * 2);
    g.stroke();
  }
  return c;
}

/** The little pointer on the rim that shows which way a token looks (drawn pointing right). */
function pip(): Canvas {
  const [c, g] = canvas(24, 24);
  shape(g, '#fbe6ac', poly(4, 3, 21, 12, 4, 21, 8, 12), '#33200f', 2.5);
  return c;
}

// Furniture: one extra tile above each piece, as in the pixel look.

function prop(w: number, draw: (g: Ctx) => void): Canvas {
  const [c, g] = canvas(w * S, 2 * S);
  g.translate(0, S);
  g.shadowColor = 'rgba(15,8,10,0.55)';
  g.shadowBlur = 9;
  g.shadowOffsetX = 3;
  g.shadowOffsetY = 5;
  draw(g);
  return c;
}

function noShadow(g: Ctx): void {
  g.shadowColor = 'transparent';
}

function plank(g: Ctx, x: number, y: number, w: number, h: number, r: number, color: string, across = false): void {
  const grad = across ? g.createLinearGradient(x, y, x, y + h) : g.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, shade(color, 0.16));
  grad.addColorStop(1, shade(color, -0.14));
  shape(g, grad, box(x, y, w, h, r), '#3b2214', 2.5);
}

function grain(g: Ctx, x: number, y: number, w: number, h: number, vertical = false): void {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.strokeStyle = 'rgba(60,30,12,0.28)';
  g.lineWidth = 1.2;
  const span = vertical ? w : h;
  for (let i = 5; i < span; i += 7) {
    const wob = noise(i, w) * 4;
    g.beginPath();
    if (vertical) {
      g.moveTo(x + i, y);
      g.bezierCurveTo(x + i + wob, y + h * 0.3, x + i - wob, y + h * 0.7, x + i, y + h);
    }
    else {
      g.moveTo(x, y + i);
      g.bezierCurveTo(x + w * 0.3, y + i + wob, x + w * 0.7, y + i - wob, x + w, y + i);
    }
    g.stroke();
  }
  g.restore();
}

function chair(dir: Dir): Canvas {
  return prop(1, (g) => {
    g.translate(48, 48);
    g.rotate({ down: 0, left: Math.PI / 2, right: -Math.PI / 2, up: Math.PI }[dir]);
    plank(g, -32, -30, 64, 60, 9, '#a86c3b');
    noShadow(g);
    grain(g, -28, -26, 56, 52);
    plank(g, -40, -47, 80, 15, 7, '#7c4a27');
  });
}

function mugTop(g: Ctx, x: number, y: number, r: number): void {
  shape(g, '#8a5320', box(x + r * 0.7, y - r * 0.45, r * 0.9, r * 0.9, r * 0.3), '#3b2214', 2);
  shape(g, '#8a5320', oval(x, y, r), '#2f1a0e', 2.5);
  shape(g, '#c9781f', oval(x, y, r * 0.7), '#4d2e1c', 1.5);
  for (const [dx, dy, s] of [[-0.25, -0.2, 0.3], [0.2, -0.28, 0.22], [0.02, 0.18, 0.26]] as const)
    shape(g, '#f3dfb0', oval(x + r * dx, y + r * dy, r * s));
}

function candle(g: Ctx, x: number, y: number): void {
  shape(g, '#8f8a80', oval(x, y, 12), '#3b2214', 2);
  shape(g, '#f7eed6', oval(x, y, 7));
  shape(g, '#ffb52e', oval(x, y, 4));
}

function plate(g: Ctx, x: number, y: number): void {
  shape(g, '#ded6c4', oval(x, y, 13), '#5a4a3c', 2);
  shape(g, '#c58a4c', oval(x - 2, y, 7, 5), '#6d4420', 1.5);
}

function barrel(g: Ctx): void {
  shape(g, '#7c4a27', oval(48, 48, 42), '#2f1a0e', 3);
  noShadow(g);
  shape(g, '#a86c3b', oval(48, 48, 33), '#5d6470', 5);
  g.save();
  g.beginPath();
  g.arc(48, 48, 30, 0, Math.PI * 2);
  g.clip();
  g.strokeStyle = 'rgba(50,25,10,0.6)';
  g.lineWidth = 2;
  for (let x = 24; x < 80; x += 12) {
    g.beginPath();
    g.moveTo(x, 10);
    g.lineTo(x, 90);
    g.stroke();
  }
  g.restore();
}

const PROP_ART: Record<string, () => Canvas> = {
  bar: () => prop(8, (g) => {
    plank(g, 4, 8, 8 * S - 8, 80, 8, '#a5683a', true);
    noShadow(g);
    grain(g, 10, 14, 8 * S - 20, 68);
    g.strokeStyle = 'rgba(255,215,150,0.35)';
    g.lineWidth = 3;
    g.strokeRect(14, 18, 8 * S - 28, 60);
    mugTop(g, 100, 40, 14);
    mugTop(g, 380, 52, 14);
    mugTop(g, 640, 38, 14);
    plate(g, 510, 48);
  }),
  barrel: () => prop(1, barrel),
  barside: () => prop(1, (g) => {
    plank(g, 4, -2, 76, 100, 0, '#a5683a');
    noShadow(g);
    grain(g, 10, 0, 64, 96, true);
  }),
  plant: () => prop(1, (g) => {
    shape(g, '#b0603c', oval(48, 52, 34), '#5a2a18', 3);
    noShadow(g);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      const d = 8 + (i % 3) * 11;
      g.save();
      g.translate(48 + Math.cos(a) * d, 48 + Math.sin(a) * d);
      g.rotate(a);
      shape(g, ['#3f8a4a', '#56a85c', '#2f6e3c'][i % 3]!, oval(6, 0, 19, 9), '#1e4a28', 1.6);
      g.restore();
    }
  }),
  shelf: () => prop(2, (g) => {
    plank(g, 6, -76, 2 * S - 12, 158, 6, '#6e4325');
    noShadow(g);
    const colors = ['#a8443c', '#4a6fa8', '#5f8f4a', '#c49a3c', '#77508f', '#d8ccb0'];
    for (let row = 0; row < 3; row++) {
      const y = -66 + row * 49;
      shape(g, '#2e1a12', box(16, y, 160, 41, 2));
      let x = 19;
      while (x < 164) {
        const w = 8 + noise(x, row) * 6;
        const h = 26 + noise(x, row, 2) * 13;
        shape(g, colors[Math.floor(noise(x, row, 3) * colors.length)]!, box(x, y + 41 - h, w, h, 1.5), 'rgba(20,10,8,0.7)', 1.2);
        x += w + (noise(x, row, 5) > 0.8 ? 12 : 1);
      }
    }
  }),
  stool: () => prop(1, (g) => {
    shape(g, '#a86c3b', oval(48, 48, 30), '#3b2214', 3);
    noShadow(g);
    shape(g, '#bd8248', oval(48, 48, 22));
  }),
  table: () => prop(2, (g) => {
    plank(g, 6, 6, 2 * S - 12, 84, 12, '#a86a39', true);
    noShadow(g);
    grain(g, 14, 12, 2 * S - 28, 72);
    candle(g, 96, 46);
    plate(g, 146, 34);
    plate(g, 44, 60);
  }),
};

// The map

function drawMap(): Canvas {
  const [c, g] = canvas(W * S, H * S);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = x * S;
      const py = y * S;
      const kind = ground(x, y);
      if (kind === 'stone') {
        shape(g, '#6d6a6c', box(px, py, S, S));
        shape(g, shade('#9a948e', (noise(x, y) - 0.5) * 0.18), box(px + 2, py + 2, S - 4, S - 4, 7));
        shape(g, 'rgba(255,255,255,0.07)', box(px + 4, py + 4, S - 10, 10, 5));
        for (let i = 0; i < 7; i++)
          shape(g, i % 2 ? 'rgba(40,30,30,0.1)' : 'rgba(255,255,255,0.08)', oval(px + 8 + noise(x, y, i) * 78, py + 8 + noise(y, x, i) * 78, 2 + noise(i, x, y) * 5, 2));
      }
      else if (kind === 'wood' || kind === 'door') {
        for (let i = 0; i < 3; i++) {
          const run = Math.floor((x + i * 2 + y) / 3);
          shape(g, shade(kind === 'door' ? '#7a5130' : '#a4713f', (noise(run, y * 3 + i) - 0.5) * 0.24), box(px, py + i * 32, S, 32));
          grain(g, px, py + i * 32, S, 32);
          shape(g, 'rgba(45,22,8,0.75)', box(px, py + i * 32 + 30, S, 2));
          if ((x + i * 2 + y) % 3 === 0)
            shape(g, 'rgba(45,22,8,0.75)', box(px, py + i * 32, 2, 32));
        }
      }
      else {
        shape(g, '#5b8746', box(px, py, S, S));
      }
    }
  }
  // Grass and path are painted loose, across the tile lines
  for (let i = 0; i < 2600; i++) {
    const x = noise(i, 1) * W * S;
    const y = noise(i, 2) * H * S;
    if (ground(Math.floor(x / S), Math.floor(y / S)) === 'grass')
      shape(g, noise(i, 3) > 0.5 ? 'rgba(110,160,80,0.35)' : 'rgba(50,90,45,0.3)', oval(x, y, 4 + noise(i, 4) * 22, 3 + noise(i, 5) * 9));
  }
  for (let y = 15; y <= 16; y++) {
    for (let x = 0; x < W; x++) {
      if (ground(x, y) !== 'path')
        continue;
      g.save();
      g.filter = 'blur(7px)';
      shape(g, '#b0925f', box(x * S - 6, y * S - 6, S + 12, S + 12, 10));
      g.restore();
      for (let i = 0; i < 9; i++)
        shape(g, i % 2 ? 'rgba(90,65,35,0.22)' : 'rgba(235,210,160,0.28)', oval((x + noise(x, i, y)) * S, (y + 0.1 + noise(i, x, y) * 0.8) * S, 3 + noise(i, y, x) * 9, 3));
    }
  }

  // Rug
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.45)';
  g.shadowBlur = 8;
  shape(g, '#8f2f3a', box(7 * S, 5 * S, 2 * S, 8.8 * S, 6));
  g.restore();
  g.strokeStyle = '#e2b45a';
  g.lineWidth = 5;
  g.strokeRect(7 * S + 13, 5 * S + 13, 2 * S - 26, 8.8 * S - 26);
  for (let i = 0; i < 7; i++) {
    const y = (5.8 + i * 1.2) * S;
    shape(g, '#c25158', poly(8 * S, y - 42, 8 * S + 42, y, 8 * S, y + 42, 8 * S - 42, y), '#e2b45a', 4);
    shape(g, '#e2b45a', oval(8 * S, y, 9));
  }

  // Wall faces on the north side, then the wall tops with a shadow over the floor
  for (let x = 2; x < 30; x++) {
    if (x === 14)
      continue;
    const px = x * S;
    const hall = x < 14;
    const grad = g.createLinearGradient(0, 2 * S, 0, 3 * S);
    grad.addColorStop(0, hall ? '#8f8980' : '#a98f62');
    grad.addColorStop(1, hall ? '#bdb6a8' : '#dcc598');
    shape(g, grad, box(px, 2 * S, S, S));
    if (hall) {
      g.strokeStyle = 'rgba(70,60,55,0.45)';
      g.lineWidth = 2;
      for (let i = 0; i < 3; i++)
        g.strokeRect(px + (i % 2 ? -S / 2 : 0), 2 * S + i * 32, S, 32);
    }
    else {
      shape(g, '#6d4526', box(px, 3 * S - 24, S, 24));
      if (x % 4 === 3)
        shape(g, '#6d4526', box(px + 36, 2 * S, 22, S), '#3b2214', 2);
    }
    const foot = g.createLinearGradient(0, 3 * S, 0, 3.35 * S);
    foot.addColorStop(0, 'rgba(20,10,20,0.45)');
    foot.addColorStop(1, 'rgba(20,10,20,0)');
    shape(g, foot, box(px, 3 * S, S, 0.35 * S));
  }
  const walls = (pen: Ctx, grow: number): void => {
    pen.beginPath();
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (ground(x, y) === 'wall')
          pen.rect(x * S - grow, y * S - grow, S + grow * 2, S + grow * 2);
      }
    }
  };
  g.save();
  g.shadowColor = 'rgba(10,5,15,0.75)';
  g.shadowBlur = 26;
  g.shadowOffsetX = 5;
  g.shadowOffsetY = 9;
  walls(g, 0);
  g.fillStyle = '#3d3036';
  g.fill();
  g.restore();
  walls(g, -9);
  g.fillStyle = '#5b4a50';
  g.fill();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (ground(x, y) !== 'wall')
        continue;
      for (let i = 0; i < 4; i++) {
        const w = 40 + noise(x, y, i) * 5;
        shape(g, shade('#6c5a5f', (noise(x, y, i + 4) - 0.5) * 0.3), box(x * S + (i % 2) * 46 + 4, y * S + Math.floor(i / 2) * 46 + 4, w, 40, 8), 'rgba(30,20,26,0.6)', 2);
      }
    }
  }

  // Banners
  for (const x of [5, 10]) {
    const px = x * S;
    shape(g, '#36589a', poly(px + 18, 1.7 * S, px + 78, 1.7 * S, px + 78, 2.85 * S, px + 48, 2.62 * S, px + 18, 2.85 * S), '#1c2f58', 3);
    shape(g, '#e2b45a', box(px + 12, 1.65 * S, 72, 9, 4), '#5a3d14', 2);
    shape(g, '#e2b45a', oval(px + 48, 2.15 * S, 15), '#8a6424', 2);
  }

  // Quest board
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.6)';
  g.shadowBlur = 14;
  g.shadowOffsetY = 6;
  shape(g, '#6b3f22', box(6 * S, 1.55 * S, 4 * S, 1.35 * S, 8), '#2f1a0e', 4);
  g.restore();
  shape(g, '#c29058', box(6 * S + 14, 1.55 * S + 14, 4 * S - 28, 1.35 * S - 28, 4), '#4d2e1c', 2);
  const papers = [[28, 10, 52, 66, -3], [98, 4, 60, 44, 2], [104, 56, 48, 34, -4], [174, 6, 54, 76, 1], [244, 8, 48, 56, 4], [308, 6, 52, 70, -2], [246, 70, 42, 24, -2]] as const;
  for (const [x, y, w, h, tilt] of papers) {
    g.save();
    g.translate(6 * S + x + w / 2, 1.7 * S + y + h / 2);
    g.rotate(tilt * Math.PI / 180);
    g.shadowColor = 'rgba(40,20,5,0.6)';
    g.shadowBlur = 5;
    g.shadowOffsetY = 3;
    shape(g, '#f5ecd2', box(-w / 2, -h / 2, w, h, 1.5));
    noShadow(g);
    for (let l = 13; l < h - 6; l += 8)
      shape(g, 'rgba(90,70,45,0.6)', box(-w / 2 + 7, -h / 2 + l, (w - 14) * (0.6 + noise(x, l) * 0.4), 2.4));
    shape(g, '#d33f3f', oval(0, -h / 2 + 5, 4), '#6a1717', 1);
    g.restore();
  }

  // Fireplace
  shape(g, '#77717a', box(16.9 * S, 1.35 * S, 2.2 * S, 1.65 * S, 8), '#2f2a31', 4);
  shape(g, '#938c97', box(16.8 * S, 1.3 * S, 2.4 * S, 26, 6), '#2f2a31', 3);
  shape(g, '#1a1114', (p) => {
    p.moveTo(17.3 * S, 3 * S);
    p.lineTo(17.3 * S, 2.2 * S);
    p.quadraticCurveTo(18 * S, 1.65 * S, 18.7 * S, 2.2 * S);
    p.lineTo(18.7 * S, 3 * S);
    p.closePath();
  }, '#2f2a31', 3);
  shape(g, '#5a3420', box(17.5 * S, 2.82 * S, S, 13, 6));

  // Bottles behind the bar
  const glass = ['#4d9c62', '#c2583e', '#d6b04a', '#5a83c4', '#8c5bb0'];
  for (const y of [1.98 * S, 2.52 * S]) {
    shape(g, '#5a3420', box(24 * S, y + 32, 4.6 * S, 11, 2), '#2f1a0e', 2);
    for (let i = 0; i < 15; i++) {
      const x = 24 * S + 18 + i * 28;
      const color = glass[Math.floor(noise(i, y) * glass.length)]!;
      shape(g, color, box(x - 8, y + 6, 16, 26, 5), '#241418', 1.8);
      shape(g, color, box(x - 3, y - 6, 6, 14, 2), '#241418', 1.6);
      shape(g, 'rgba(255,255,255,0.45)', box(x - 5, y + 10, 3.5, 16, 2));
    }
  }
  return c;
}

// Effects

function soft(size: number, stops: [number, string][]): Canvas {
  const [c, g] = canvas(size, size);
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, color] of stops)
    grad.addColorStop(at, color);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

function flame(step: number): Canvas {
  const [c, g] = canvas(96, 144);
  g.filter = 'blur(1.5px)';
  const layers = [['rgba(205,55,25,0.85)', 40, 100], ['rgba(247,125,30,0.9)', 28, 74], ['rgba(255,205,70,0.95)', 17, 48], ['rgba(255,248,205,0.95)', 8, 24]] as const;
  for (const [color, w, h] of layers) {
    const lean = (noise(step, w) - 0.5) * 34;
    const tall = h * (0.8 + noise(step, h) * 0.4);
    shape(g, color, (p) => {
      p.moveTo(48 - w, 118);
      p.bezierCurveTo(48 - w, 118 - tall * 0.5, 48 + lean * 0.3, 118 - tall * 0.5, 48 + lean, 126 - tall);
      p.bezierCurveTo(48 + w * 0.4, 118 - tall * 0.5, 48 + w, 118 - tall * 0.45, 48 + w, 118);
      p.bezierCurveTo(48 + w, 118 + w * 0.5, 48 - w, 118 + w * 0.5, 48 - w, 118);
    });
  }
  return c;
}

function bang(): Canvas {
  const [c, g] = canvas(60, 66);
  shape(g, '#fff6dc', (p) => {
    p.arc(30, 27, 22, Math.PI * 0.65, Math.PI * 2.35);
    p.lineTo(30, 62);
    p.closePath();
  }, '#33200f', 3.5);
  shape(g, '#d5342b', poly(25, 11, 35, 11, 32.5, 30, 27.5, 30));
  shape(g, '#d5342b', oval(30, 37, 4));
  return c;
}

export function drawToken(frame: string): Canvas {
  const [name, arg] = frame.split('/');
  switch (name) {
    case 'actor': return portrait(arg!);
    case 'bang': return bang();
    case 'chair': return chair(arg as Dir);
    case 'dot': return soft(32, [[0, arg!], [0.45, arg!], [1, `${arg}00`]]);
    case 'fireball': return soft(72, [[0, '#fffbe0'], [0.3, '#ffd75a'], [0.6, '#f47b20'], [0.85, 'rgba(201,58,28,0.7)'], [1, 'rgba(201,58,28,0)']]);
    case 'flame': return flame(Number(arg));
    case 'glow': return soft(256, [[0, 'rgba(255,190,90,0.38)'], [0.4, 'rgba(255,150,50,0.18)'], [1, 'rgba(255,120,30,0)']]);
    case 'map': return drawMap();
    case 'mug': {
      const [c, g] = canvas(48, 40);
      mugTop(g, 20, 20, 16);
      return c;
    }
    case 'pip': return pip();
    case 'ring': return soft(256, [[0, 'rgba(255,230,160,0)'], [0.72, 'rgba(255,230,160,0)'], [0.9, 'rgba(255,240,190,0.9)'], [1, 'rgba(255,200,100,0)']]);
    case 'scorch': return soft(140, [[0, 'rgba(18,10,10,0.65)'], [0.55, 'rgba(22,12,12,0.45)'], [1, 'rgba(22,12,12,0)']]);
    case 'shadow': return soft(120, [[0, 'rgba(10,5,15,0.6)'], [0.65, 'rgba(10,5,15,0.5)'], [1, 'rgba(10,5,15,0)']]);
    default: return PROP_ART[frame]!();
  }
}
