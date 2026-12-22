/** PROTOTYPE: who the characters are, in colours and shapes, shared by both looks. */

export type Hat = 'bald' | 'circlet' | 'feather' | 'helm' | 'hood' | 'horns' | 'mask' | 'wild' | 'wizard';

export interface Look {
  skin: string;
  hair: string;
  cloth: string;
  trim: string;
  legs: string;
  hatColor: string;
  hat: Hat;
  beard?: string;
  robe?: boolean;
  cape?: string;
  apron?: boolean;
  short?: boolean;
  bare?: boolean;
  staff?: boolean;
}

export const CAST: Record<string, Look> = {
  barbarian: { bare: true, beard: '#b5461f', cloth: '#7a4a2a', hair: '#c4521f', hat: 'wild', hatColor: '#c4521f', legs: '#5b3a24', skin: '#d99a6c', trim: '#e0c08a' },
  bard: { cloth: '#1f9c92', hair: '#5a3420', hat: 'feather', hatColor: '#176f7a', legs: '#5c3f77', skin: '#efc19a', trim: '#f2d06b' },
  cleric: { cloth: '#ece6d6', hair: '#e8c15a', hat: 'circlet', hatColor: '#f0c64a', legs: '#c9bfa6', robe: true, skin: '#f3cfae', trim: '#e0a92e' },
  dwarf: { beard: '#d98032', cloth: '#5f6f86', hair: '#d98032', hat: 'horns', hatColor: '#8b95a5', legs: '#4b3527', short: true, skin: '#e2a57d', trim: '#c9a24a' },
  keeper: { apron: true, cloth: '#a84848', hair: '#6b4028', hat: 'bald', hatColor: '#6b4028', legs: '#4a4552', skin: '#e9b38c', trim: '#f4efe2' },
  knight: { cape: '#a32f36', cloth: '#a9b4c4', hair: '#6a3b22', hat: 'helm', hatColor: '#c3ccd9', legs: '#6f7a8c', skin: '#e8b48f', trim: '#c53b41' },
  mage: { beard: '#e9e6f2', cloth: '#5b3fae', hair: '#e9e6f2', hat: 'wizard', hatColor: '#6d4cd0', legs: '#432c86', robe: true, skin: '#efc4a2', staff: true, trim: '#f0c64a' },
  ranger: { cape: '#2f6b3a', cloth: '#6f8a3c', hair: '#8a4a26', hat: 'hood', hatColor: '#3c8248', legs: '#6b4c30', skin: '#c98d63', trim: '#8c5f34' },
  rogue: { cloth: '#3a3a4c', hair: '#20202c', hat: 'mask', hatColor: '#4a4a60', legs: '#2b2b38', skin: '#b87b55', trim: '#b8433f' },
};

/** Lighter (`f > 0`) or darker (`f < 0`) version of a `#rrggbb` colour. */
export function shade(hex: string, f: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const mix = (c: number): number => Math.round(f >= 0 ? c + (255 - c) * f : c * (1 + f));
  return `rgb(${mix(n >> 16)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}

export type Canvas = HTMLCanvasElement;
export type Ctx = CanvasRenderingContext2D;

export function canvas(w: number, h: number): [Canvas, Ctx] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

/** Stable noise per tile, so both maps look the same on every load. */
export function noise(x: number, y: number, k = 0): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
