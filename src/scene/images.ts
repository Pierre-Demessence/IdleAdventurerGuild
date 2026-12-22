import papers from './art/packs/board-items.png';
import board from './art/packs/board.png';
import floors from './art/packs/floors.png';
import house from './art/packs/house-inside.png';
import shelf from './art/packs/shelf.png';
import cooking from './art/packs/tavern-cooking.png';
import deco from './art/packs/tavern-deco.png';
import furniture from './art/packs/tavern-furniture.png';
import terrain from './art/packs/terrain-v7.png';
import walls from './art/packs/walls.png';

const PACKS = { board, cooking, deco, floors, furniture, house, papers, shelf, terrain, walls };

const CHARACTERS = Object.entries(import.meta.glob<string>('./art/characters/*.png', { eager: true, import: 'default' }))
  .map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.png'.length), url] as const);

export type PackName = keyof typeof PACKS;

/** The character sheets, one per look of each class and one per member of staff. */
export const SHEET_NAMES: readonly string[] = CHARACTERS.map(([name]) => name);

export type Images = ReadonlyMap<string, HTMLImageElement>;

/** Loads every picture the map is drawn from; rejects if any one of them cannot be. */
export async function loadImages(): Promise<Images> {
  const loaded = await Promise.all([...Object.entries(PACKS), ...CHARACTERS].map(async ([name, url]) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return [name, image] as const;
  }));
  return new Map(loaded);
}
