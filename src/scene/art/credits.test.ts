import { describe, expect, it } from 'vitest';

import credits from './credits.json';

interface Work {
  readonly authors: string;
  readonly changes: string;
  readonly files?: readonly string[];
  readonly licences: readonly string[];
  readonly sources: readonly string[];
  readonly title: string;
}

interface Credits {
  readonly characters: readonly Work[];
  readonly licences: Readonly<Record<string, string>>;
  readonly packs: readonly Work[];
  readonly parts: readonly Work[];
}

const images = Object.keys(import.meta.glob('./**/*.{png,jpg,jpeg,gif,webp,svg}')).map(path => path.slice(2));
const sourceLists = import.meta.glob<string>('./sources/*', { eager: true, import: 'default', query: '?raw' });

const LINK = /^https?:\/\/\S+$/;

/** Every way the credits fall short of the images and the author lists they answer for. */
function problems({ characters, licences, packs, parts }: Credits, files: readonly string[], lists: Readonly<Record<string, string>>): string[] {
  const works = [...packs, ...parts, ...characters];
  const found: string[] = [];

  for (const work of works) {
    for (const field of ['title', 'authors', 'changes'] as const) {
      if (!work[field]?.trim())
        found.push(`"${work.title}" has no ${field}`);
    }
    for (const field of ['licences', 'sources'] as const) {
      if (!work[field]?.length)
        found.push(`"${work.title}" has no ${field}`);
    }
    for (const licence of work.licences ?? []) {
      if (!LINK.test(licences[licence] ?? ''))
        found.push(`"${work.title}" has no link for the licence ${licence}`);
    }
    for (const source of work.sources ?? []) {
      if (!LINK.test(source))
        found.push(`"${work.title}" has a source that is not a link: ${source}`);
    }
  }

  const credited = new Set(works.flatMap(work => work.files ?? []));
  found.push(...files.filter(file => !credited.has(file)).map(file => `${file} has no credits entry`));
  found.push(...[...credited].filter(file => !files.includes(file)).map(file => `${file} is credited but missing`));

  // A list also links to an author's own site, so a link written in the authors counts.
  const sources = new Set(works.flatMap(work => work.sources ?? []));
  for (const [list, text] of Object.entries(lists)) {
    for (const link of text.match(/https?:\/\/[^\s<>()"]+/g) ?? []) {
      if (!sources.has(link) && !works.some(work => work.authors?.includes(link)))
        found.push(`${list} names ${link}, which the credits lack`);
    }
  }
  return found;
}

describe('art credits', () => {
  it('cover every image and every link of the author lists, with no field missing', () => {
    expect(images).toEqual(expect.arrayContaining(['packs/walls.png', 'characters/keeper.png']));
    expect(Object.keys(sourceLists)).toHaveLength(4);
    expect(problems(credits, images, sourceLists)).toEqual([]);
  });

  it('report an image with no entry', () => {
    expect(problems(credits, [...images, 'packs/new.png'], sourceLists))
      .toEqual(['packs/new.png has no credits entry']);
  });

  it('report an entry with a missing field', () => {
    const [first, ...rest] = credits.packs;
    const incomplete = { ...credits, packs: [{ ...first!, authors: '', sources: [] }, ...rest] };
    expect(problems(incomplete, images, {}))
      .toEqual([`"${first!.title}" has no authors`, `"${first!.title}" has no sources`]);
  });

  it('report a link of an author list that the credits lack', () => {
    const lists = { './sources/new.txt': 'Someone\n<https://opengameart.org/content/not-credited>' };
    expect(problems(credits, images, lists))
      .toEqual(['./sources/new.txt names https://opengameart.org/content/not-credited, which the credits lack']);
  });
});
