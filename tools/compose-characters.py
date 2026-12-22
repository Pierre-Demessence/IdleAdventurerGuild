"""Stacks LPC layers into one sheet per character and credits them in src/scene/art/credits.json.

Usage: python -I tools/compose-characters.py <cache folder>   (needs Pillow; downloads what the cache lacks)
Each sheet has 64x64 frames. Rows 0-3 walk, 4-7 sit; in each group: up, left, down, right.
"""
import csv
import json
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

REPO = 'LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator'
# Pinned, so that the same sheets and credits come out of every run.
COMMIT = '5062450da9533a28e24c80fb5da959af3c225b82'
ROOT = f'https://raw.githubusercontent.com/{REPO}/{COMMIT}/'
ART = Path(__file__).resolve().parent.parent / 'src' / 'scene' / 'art'
ROWS = {'walk': 0, 'sit': 4}
MATERIALS = ('body', 'cloth', 'hair', 'metal')
# A layer must offer one of these, or it cannot go into a sheet shared under SHEET_LICENCE.
ACCEPTED = {'CC0', 'CC-BY 3.0', 'CC-BY-SA 3.0', 'OGA-BY 3.0'}
SHEET_LICENCE = 'CC-BY-SA 3.0'
# Hair drawn in two layers, one behind the body and one in front.
SPLIT_HAIR = {'braid', 'ponytail', 'princess'}
SHIRT = 'torso/clothes/longsleeve/longsleeve'


# A layer is (folder, colour): "material:colour" repaints the plain drawing, "@name" takes the
# pack's own drawing in that colour, None leaves it as drawn. Layers go from back to front.
def character(sex, skin, clothes, hair=None, beard=None, hats=(), head=None):
    back, front = [], []
    if hair:
        style, colour = hair
        if style in SPLIT_HAIR:
            back = [(f'hair/{style}/adult/bg', f'hair:{colour}')]
            front = [(f'hair/{style}/adult/fg', f'hair:{colour}')]
        else:
            front = [(f'hair/{style}/adult', f'hair:{colour}')]
    face = [(f'beards/{beard[0]}', f'hair:{beard[1]}')] if beard else []
    return [*back, (f'body/bodies/{sex}', f'body:{skin}'), *clothes,
            (f'head/heads/human/{head or sex}', f'body:{skin}'), *face, *front, *hats]


def fit(sex):
    """Some layers are drawn for a 'thin' body rather than a female one."""
    return 'male' if sex == 'male' else 'thin'


def robe(sex, shoes, colour):
    return [(f'feet/shoes/basic/{fit(sex)}', f'cloth:{shoes}'),
            (f'legs/skirts/plain/{fit(sex)}', f'cloth:{colour}'),
            (f'{SHIRT}/{sex}', f'cloth:{colour}')]


def tunic(sex, boots, pants, colour):
    return [(f'feet/boots/basic/{fit(sex)}', f'cloth:{boots}'),
            (f'legs/pants/{fit(sex)}', f'cloth:{pants}'),
            (f'{SHIRT}/{sex}', f'cloth:{colour}')]


# The looks of a class differ first by the colour of what they wear most of.
def mage(colour, sex, skin, hair, beard=None, head=None):
    return character(sex, skin, robe(sex, 'brown', colour), hair, beard,
                     [('hat/magic/wizard/base/adult', f'@{colour}')], head)


def warrior(colour, sex, skin, hair, beard=None, helmet=False):
    plate = [(f'feet/armour/plate/{fit(sex)}', None), (f'legs/armour/plate/{fit(sex)}', None),
             (f'torso/armour/plate/{sex}', f'cloth:{colour}'), (f'arms/armour/plate/{fit(sex)}', None)]
    hats = [('hat/helmet/nasal/adult', None), ('hat/accessory/plumage/adult', f'cloth:{colour}')] if helmet else []
    return character(sex, skin, plate, hair, beard, hats)


def ranger(colour, sex, skin, hair, beard=None):
    return character(sex, skin, tunic(sex, 'black', 'brown', colour), hair, beard,
                     [('hat/cloth/hood/adult', f'cloth:{colour}')])


def cleric(colour, sex, skin, hair, beard=None, tiara=False):
    hats = [('hat/formal/tiara/adult', 'metal:gold')] if tiara else []
    return character(sex, skin, robe(sex, 'leather', colour), hair, beard, hats)


def rogue(colour, sex, skin):
    # No hair: the hood hides it, and some styles poke through.
    return character(sex, skin, tunic(sex, 'black', 'charcoal', colour),
                     hats=[('facial/masks/plain/adult', '@black'), ('hat/cloth/hood/adult', f'cloth:{colour}')])


# Named after the sim's class ids; a class's looks are numbered in this order.
CLASSES = {
    'mage': [
        mage('purple', 'male', 'light', ('long', 'white'), ('beard/winter/male', 'white'), 'male_elderly'),
        mage('teal', 'female', 'olive', ('princess', 'black')),
        mage('red', 'male', 'brown', ('plain', 'black'), ('beard/trimmed', 'black')),
        mage('white', 'female', 'light', ('long', 'redhead')),
        mage('orange', 'male', 'amber', ('plain', 'chestnut')),
        mage('sky', 'female', 'bronze', ('princess', 'platinum')),
    ],
    'warrior': [
        warrior('red', 'female', 'light', ('plain', 'redhead'), helmet=True),
        warrior('blue', 'male', 'olive', ('buzzcut', 'black'), ('beard/medium', 'black')),
        warrior('white', 'female', 'bronze', ('braid', 'black')),
        warrior('black', 'male', 'light', ('plain', 'blonde'), helmet=True),
        warrior('orange', 'male', 'brown', ('curly_short', 'black')),
        warrior('sky', 'female', 'amber', ('ponytail', 'blonde'), helmet=True),
    ],
    'ranger': [
        ranger('forest', 'male', 'olive', ('plain', 'dark_brown')),
        ranger('walnut', 'female', 'light', ('ponytail', 'ginger')),
        ranger('orange', 'male', 'black', ('plain', 'black'), ('beard/trimmed', 'black')),
        ranger('teal', 'female', 'amber', ('braid', 'chestnut')),
        ranger('white', 'male', 'light', ('long', 'sandy'), ('beard/medium', 'sandy')),
        ranger('sky', 'female', 'taupe', ('plain', 'raven')),
    ],
    'cleric': [
        cleric('white', 'female', 'light', ('princess', 'blonde'), tiara=True),
        cleric('sky', 'male', 'brown', ('buzzcut', 'black'), ('beard/medium', 'black')),
        cleric('yellow', 'female', 'olive', ('bangs_bun', 'dark_brown')),
        cleric('red', 'male', 'light', ('balding', 'gray'), ('beard/winter/male', 'gray')),
        cleric('blue', 'female', 'bronze', ('bob', 'black'), tiara=True),
        cleric('black', 'male', 'amber', ('plain', 'chestnut')),
    ],
    'rogue': [
        rogue('black', 'male', 'taupe'),
        rogue('red', 'female', 'light'),
        rogue('blue', 'male', 'olive'),
        rogue('tan', 'female', 'brown'),
        rogue('slate', 'male', 'light'),
        rogue('purple', 'female', 'amber'),
    ],
}

STAFF = {
    'keeper': character('female', 'light', [
        *robe('female', 'brown', 'walnut')[:2],
        (f'{SHIRT}/female', 'cloth:red'),
        ('torso/aprons/overalls/female', 'cloth:white'),
    ], ('bangs_bun', 'dark_brown')),
    'shopkeeper': character('male', 'olive', [
        ('feet/shoes/basic/male', 'cloth:black'),
        ('legs/pants/male', 'cloth:charcoal'),
        (f'{SHIRT}/male', 'cloth:tan'),
        ('torso/aprons/suspenders/male', None),
    ], ('balding', 'dark_gray'), ('mustache/walrus', 'dark_gray'), [('facial/glasses/round/adult', None)]),
}

# Sheet name: the class or staff member it shows, and its layers.
SHEETS = {f'{name}-{look}': (name, layers) for name, looks in CLASSES.items() for look, layers in enumerate(looks)}
SHEETS |= {name: (name, layers) for name, layers in STAFF.items()}


def fetch(cache, path):
    """The file at `path` in the generator, or None if the generator has none."""
    f = cache / path
    if not f.exists():
        try:
            data = urllib.request.urlopen(ROOT + path, timeout=30).read()
        except urllib.error.HTTPError as error:
            if error.code != 404:
                raise
            return None
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(data)
    return f


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def repaint(im, spec, palettes, where):
    """Finds the colour ramp the layer is drawn in, and swaps it for the wanted one."""
    material, name = spec.split(':')
    if name not in palettes[material]:
        sys.exit(f'{where}: no {spec}; there are {" ".join(palettes[material])}')
    seen = {}
    for count, (r, g, b, a) in im.getcolors(1 << 16):
        if a:
            seen[r, g, b] = seen.get((r, g, b), 0) + count

    def near(h):
        c = rgb(h)
        return next((s for s in seen if max(abs(x - y) for x, y in zip(s, c)) <= 1), None)

    ramps = [r for p in palettes.values() for r in p.values()]
    base = max(ramps, key=lambda ramp: sum(seen.get(near(h), 0) for h in ramp))
    swap = {near(h): rgb(t) for h, t in zip(base, palettes[material][name])}
    # Worked on as bytes: Pillow's per-pixel access crashes now and then with an access violation.
    data = bytearray(im.tobytes())
    for i in range(0, len(data), 4):
        if data[i + 3] and (colour := swap.get(tuple(data[i:i + 3]))):
            data[i:i + 3] = colour
    return Image.frombytes('RGBA', im.size, bytes(data))


def layer_path(folder, colour, anim):
    variant = f'/{colour[1:]}' if colour and colour[0] == '@' else ''
    return f'spritesheets/{folder}/{anim}{variant}.png'


def split(cell):
    return [x for x in (part.strip(' "') for part in cell.split(',')) if x]


def merge(into, more):
    into += [x for x in more if x not in into]


def listed(names):
    return names[0] if len(names) == 1 else f'{", ".join(names[:-1])} and {names[-1]}'


def layer_credits(files, rows):
    """One credits entry per layer folder. Stops on a layer that lacks a pose, a credit line or a usable licence."""
    works, wearers, recoloured = {}, {}, set()
    for name, (wearer, layers) in SHEETS.items():
        for folder, colour in layers:
            work = works.setdefault(folder, {'title': folder, 'authors': [], 'licences': [], 'sources': []})
            merge(wearers.setdefault(folder, []), [wearer])
            if colour and colour[0] != '@':
                recoloured.add(folder)
            for anim in ROWS:
                if files[layer_path(folder, colour, anim)] is None:
                    sys.exit(f'{name}: {folder} has no {anim}')
                row = rows.get(f'{folder}/{anim}.png')
                if row is None:
                    sys.exit(f'{name}: no credit line for {folder} {anim}')
                licences = split(row['licenses'])
                # "3.0+" offers 3.0 and any later version.
                if not ACCEPTED & {x.rstrip('+') for x in licences}:
                    sys.exit(f'{name}: {folder} is only offered under {", ".join(licences)}')
                merge(work['authors'], split(row['authors']))
                merge(work['licences'], licences)
                merge(work['sources'], split(row['urls']))
    for folder, work in works.items():
        change = 'recoloured and stacked' if folder in recoloured else 'stacked, colours unchanged,'
        work['changes'] = f'Walking and sitting frames {change} into the {listed(wearers[folder])} sheets'
    return [works[folder] for folder in sorted(works)]


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    cache = Path(sys.argv[1]) / COMMIT

    palettes = {m: json.loads(fetch(cache, f'palette_definitions/{m}/{m}_ulpc.json').read_text(encoding='utf-8'))
                for m in MATERIALS}
    with fetch(cache, 'CREDITS.csv').open(encoding='utf-8') as f:
        rows = {row['filename'].strip(): row for row in csv.DictReader(f, skipinitialspace=True)}
    jobs = sorted({layer_path(*layer, anim) for _, layers in SHEETS.values() for layer in layers for anim in ROWS})
    with ThreadPoolExecutor(8) as pool:
        files = dict(zip(jobs, pool.map(lambda path: fetch(cache, path), jobs)))

    # Everything is checked before anything is written.
    works = layer_credits(files, rows)
    authors = []
    for work in works:
        merge(authors, work['authors'])
    sheets = {
        'title': 'Character sheets',
        'authors': authors,
        'licences': [SHEET_LICENCE],
        'sources': [f'https://github.com/{REPO}/tree/{COMMIT}'],
        'changes': 'Composed from the layers below, one sheet per character; shared under the same licence',
        'files': [f'characters/{name}.png' for name in SHEETS],
    }
    characters = [{**work, 'authors': ', '.join(work['authors'])} for work in (sheets, *works)]
    credits_file = ART / 'credits.json'
    credits = json.loads(credits_file.read_text(encoding='utf-8'))
    unlinked = {x for work in characters for x in work['licences']} - credits['licences'].keys()
    if unlinked:
        sys.exit(f'{credits_file.name}: add a link for {", ".join(sorted(unlinked))} under "licences"')

    (ART / 'characters').mkdir(exist_ok=True)
    for name, (_, layers) in SHEETS.items():
        sheet = Image.new('RGBA', (9 * 64, len(ROWS) * 4 * 64))
        for folder, colour in layers:
            for anim, top in ROWS.items():
                with Image.open(files[layer_path(folder, colour, anim)]) as source:
                    im = source.convert('RGBA')
                if colour and colour[0] != '@':
                    im = repaint(im, colour, palettes, folder)
                sheet.alpha_composite(im, (0, top * 64))
        sheet.save(ART / 'characters' / f'{name}.png', optimize=True)

    credits['characters'] = characters
    credits_file.write_text(json.dumps(credits, indent=2, ensure_ascii=False) + '\n', encoding='utf-8', newline='\n')
    print(f'{len(SHEETS)} sheets, {len(works)} layers')


if __name__ == '__main__':
    main()
