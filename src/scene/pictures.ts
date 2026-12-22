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

// Light and shadow are effects, not drawings, so they are made here.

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

/** A character: standing is the first frame of walking, and `walk1` to `walk8` are the cycle. */
function person(images: Images, sheet: string, pose: string, facing: Facing): HTMLCanvasElement {
  const sitting = pose === 'sit';
  const column = sitting ? 2 : pose === 'stand' ? 0 : Number(pose.slice('walk'.length));
  return cut(images, sheet, [column * FRAME, ((sitting ? 4 : 0) + ROW[facing]) * FRAME, FRAME, FRAME]);
}

/**
 * Frame names: `map`, `furniture/<index in FURNITURE>`, `person/<sheet>/<stand|sit|walk1…>/<facing>`,
 * `candle/<step>`, `flames/<step>`, `hearth/<step>`, `blanket`, `mug`, `glow`, `shadow`.
 */
function draw(images: Images, frame: string): HTMLCanvasElement {
  const [name, a, pose, facing] = frame.split('/');
  const step = Number(a);
  const piece = (pack: PackName, box: Box): HTMLCanvasElement => cut(images, pack, box);
  switch (name) {
    case 'blanket': return piece('house', BLANKET);
    case 'candle': return piece('deco', [32 + step * TILE, 384, TILE, TILE]);
    // The upper half of a lit candelabrum: its candles and their flames.
    case 'flames': return piece('deco', [288 + step * TILE, 416, TILE, TILE]);
    case 'furniture': return drawFurniture(images, FURNITURE[step]!);
    case 'glow': return glow();
    case 'hearth': return piece('cooking', [64 + step * TILE, 192, TILE, TILE]);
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
