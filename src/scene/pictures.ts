import type { Facing } from '../sim/place/guild-map.ts';

import type { Box } from './canvas.ts';
import type { Images, PackName } from './images.ts';

import { FURNITURE } from '../sim/place/guild-map.ts';
import { canvas, TILE } from './canvas.ts';
import { BLANKET, drawFurniture } from './draw-furniture.ts';
import { drawMap } from './draw-map.ts';

/** A character's frame is 64 × 64, in rows by direction: walking first, then sitting. */
const FRAME = 64;
const ROW: Record<Facing, number> = { down: 2, left: 1, right: 3, up: 0 };

function cut(images: Images, name: string, [x, y, w, h]: Box): HTMLCanvasElement {
  const [c, g] = canvas(w, h);
  g.drawImage(images.get(name)!, x, y, w, h, 0, 0, w, h);
  return c;
}

// Light, shadow and the "!" are effects and text, not drawings, so they are made here.

function shadow(): HTMLCanvasElement {
  const [c, g] = canvas(26, 12);
  g.fillStyle = 'rgba(24,14,30,0.32)';
  g.beginPath();
  g.ellipse(13, 6, 13, 6, 0, 0, Math.PI * 2);
  g.fill();
  return c;
}

function glow(): HTMLCanvasElement {
  const [c, g] = canvas(160, 160);
  const light = g.createRadialGradient(80, 80, 0, 80, 80, 80);
  light.addColorStop(0, 'rgba(255,176,80,0.42)');
  light.addColorStop(0.45, 'rgba(255,130,50,0.16)');
  light.addColorStop(1, 'rgba(255,110,40,0)');
  g.fillStyle = light;
  g.fillRect(0, 0, 160, 160);
  return c;
}

/** The "!" over whoever has been called away from what they were at. */
function alarm(): HTMLCanvasElement {
  const [c, g] = canvas(14, 24);
  g.font = '900 24px system-ui, sans-serif';
  g.textAlign = 'center';
  g.lineWidth = 5;
  g.lineJoin = 'round';
  g.strokeStyle = '#2a1520';
  g.fillStyle = '#ffd84a';
  g.strokeText('!', 7, 20);
  g.fillText('!', 7, 20);
  return c;
}

/** A shaft of light down onto someone, ringed where it lands. */
function levelLight(): HTMLCanvasElement {
  const [c, g] = canvas(44, 88);
  const down = g.createLinearGradient(0, 0, 0, 78);
  down.addColorStop(0, 'rgba(255,240,170,0)');
  down.addColorStop(1, 'rgba(255,240,170,0.75)');
  g.fillStyle = down;
  g.fillRect(4, 0, 36, 78);
  // Fades towards its sides.
  const across = g.createLinearGradient(4, 0, 40, 0);
  across.addColorStop(0, 'rgba(0,0,0,0)');
  across.addColorStop(0.5, 'rgba(0,0,0,1)');
  across.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in';
  g.fillStyle = across;
  g.fillRect(0, 0, 44, 88);
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = 'rgba(255,250,215,0.95)';
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(22, 78, 18, 7, 0, 0, Math.PI * 2);
  g.stroke();
  return c;
}

/** A character: standing is the first frame of walking, and `walk1` to `walk8` are the cycle. */
function person(images: Images, sheet: string, pose: string, facing: Facing): HTMLCanvasElement {
  const sitting = pose === 'sit';
  const column = sitting ? 2 : pose === 'stand' ? 0 : Number(pose.slice('walk'.length));
  return cut(images, sheet, [column * FRAME, ((sitting ? 4 : 0) + ROW[facing]) * FRAME, FRAME, FRAME]);
}

/**
 * Frame names: `map`, `furniture/<index in FURNITURE>`, `person/<sheet>/<stand|sit|walk1…>/<facing>`,
 * `candle/<step>`, `flames/<step>`, `hearth/<step>`, `blanket`, `mug`, `glow`, `shadow`,
 * `alarm`, `levelLight`.
 */
function draw(images: Images, frame: string): HTMLCanvasElement {
  const [name, a, pose, facing] = frame.split('/');
  const step = Number(a);
  const piece = (pack: PackName, box: Box): HTMLCanvasElement => cut(images, pack, box);
  switch (name) {
    case 'alarm': return alarm();
    case 'blanket': return piece('house', BLANKET);
    case 'candle': return piece('deco', [32 + step * TILE, 384, TILE, TILE]);
    // The upper half of a lit candelabrum: its candles and their flames.
    case 'flames': return piece('deco', [288 + step * TILE, 416, TILE, TILE]);
    case 'furniture': return drawFurniture(images, FURNITURE[step]!);
    case 'glow': return glow();
    case 'hearth': return piece('cooking', [64 + step * TILE, 192, TILE, TILE]);
    case 'levelLight': return levelLight();
    case 'map': return drawMap(images);
    case 'mug': return piece('deco', [11, 551, 14, 19]);
    case 'person': return person(images, a!, pose!, facing as Facing);
    case 'shadow': return shadow();
    default: throw new Error(`No picture is called "${frame}"`);
  }
}

/** Every picture on the map, each cut once. */
export function makePictures(images: Images): (frame: string) => HTMLCanvasElement {
  const cache = new Map<string, HTMLCanvasElement>();
  return (frame) => {
    let picture = cache.get(frame);
    if (!picture) {
      picture = draw(images, frame);
      cache.set(frame, picture);
    }
    return picture;
  };
}
