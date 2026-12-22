"""PROTOTYPE: stacks LPC layers into one sheet per character and lists whom to credit.

Usage: python compose.py <cache folder>   (needs Pillow; downloads what the cache lacks)
Each sheet has 64x64 frames. Rows 0-3 walk, 4-7 sit, 8-11 cast; in each group: up, left, down, right.
"""
import csv
import json
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = 'https://raw.githubusercontent.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator/master/'
OUT = Path(__file__).parent
CACHE = Path(sys.argv[1])
MATERIALS = ('body', 'cloth', 'hair', 'metal')
ROWS = {'walk': 0, 'sit': 4, 'spellcast': 8}

# Layers from back to front: folder, and its colour: "material:colour" repaints the plain drawing,
# "@name" takes the pack's own drawing in that colour, None leaves it as drawn.
M, F = 'body/bodies/male', 'body/bodies/female'
MAN, WOMAN = 'head/heads/human/male', 'head/heads/human/female'
LONG = 'torso/clothes/longsleeve/longsleeve'
CAST = {
    'mage': [(M, 'body:light'), ('feet/shoes/basic/male', 'cloth:brown'), ('legs/skirts/plain/male', 'cloth:purple'),
             (f'{LONG}/male', 'cloth:purple'), ('head/heads/human/male_elderly', 'body:light'),
             ('beards/beard/winter/male', 'hair:white'), ('hair/long/adult', 'hair:white'),
             ('hat/magic/wizard/base/adult', '@purple')],
    'knight': [(F, 'body:light'), ('feet/armour/plate/thin', None), ('legs/armour/plate/thin', None),
               ('torso/armour/plate/female', None), ('arms/armour/plate/thin', None), (WOMAN, 'body:light'),
               ('hair/plain/adult', 'hair:redhead'), ('hat/helmet/nasal/adult', None), ('hat/accessory/plumage/adult', 'cloth:red')],
    'ranger': [(M, 'body:olive'), ('feet/boots/basic/male', 'cloth:brown'), ('legs/pants/male', 'cloth:walnut'),
               (f'{LONG}/male', 'cloth:forest'), ('torso/armour/leather/male', None), (MAN, 'body:olive'),
               ('hair/plain/adult', 'hair:dark_brown'), ('hat/cloth/hood/adult', 'cloth:forest')],
    'cleric': [('hair/princess/adult/bg', 'hair:blonde'), (F, 'body:light'), ('feet/shoes/basic/thin', 'cloth:leather'),
               ('legs/skirts/plain/thin', 'cloth:white'), (f'{LONG}/female', 'cloth:white'), (WOMAN, 'body:light'),
               ('hair/princess/adult/fg', 'hair:blonde'), ('hat/formal/tiara/adult', 'metal:gold')],
    'rogue': [(M, 'body:taupe'), ('feet/boots/basic/male', 'cloth:black'), ('legs/pants/male', 'cloth:charcoal'),
              (f'{LONG}/male', 'cloth:maroon'), ('torso/armour/leather/male', None), (MAN, 'body:taupe'),
              ('facial/masks/plain/adult', '@black'), ('hat/cloth/hood/adult', 'cloth:charcoal')],
    'barbarian': [(M, 'body:light'), ('feet/boots/fold/male', 'cloth:brown'), ('legs/pants/male', 'cloth:leather'),
                  (MAN, 'body:light'), ('beards/beard/medium', 'hair:orange'), ('hair/long_messy/adult', 'hair:orange'),
                  ('hat/headband/thick/adult', 'cloth:red')],
    'bard': [(M, 'body:light'), ('feet/boots/fold/male', 'cloth:brown'), ('legs/pantaloons/male', 'cloth:lavender'),
             (f'{LONG}/male', 'cloth:teal'), (MAN, 'body:light'), ('hair/plain/adult', 'hair:dark_brown'),
             ('hat/cloth/leather_cap/adult', 'cloth:teal'), ('hat/cloth/leather_cap/feather/adult', 'cloth:yellow')],
    'dwarf': [(M, 'body:light'), ('feet/boots/basic/male', 'cloth:brown'), ('legs/pants/male', 'cloth:brown'),
              (f'{LONG}/male', 'cloth:navy'), ('torso/chainmail/male', None), (MAN, 'body:light'),
              ('beards/beard/winter/male', 'hair:ginger'), ('hair/plain/adult', 'hair:ginger'),
              ('hat/helmet/spangenhelm_viking/adult', None)],
    'keeper': [(F, 'body:light'), ('feet/shoes/basic/thin', 'cloth:brown'), ('legs/skirts/plain/thin', 'cloth:walnut'),
               (f'{LONG}/female', 'cloth:red'), ('torso/aprons/apron_full/female', '@white'), (WOMAN, 'body:light'),
               ('hair/bangs_bun/adult', 'hair:dark_brown')],
}


def fetch(path):
    f = CACHE / path
    if not f.exists():
        try:
            data = urllib.request.urlopen(ROOT + path, timeout=30).read()
        except urllib.error.HTTPError:
            return None
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(data)
    return f


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


palettes = {m: json.loads(fetch(f'palette_definitions/{m}/{m}_ulpc.json').read_text()) for m in MATERIALS}


def repaint(im, spec, where):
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
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and (r, g, b) in swap:
                px[x, y] = (*swap[r, g, b], a)
    return im


def layer_path(folder, colour, anim):
    variant = f'/{colour[1:]}' if colour and colour[0] == '@' else ''
    return f'spritesheets/{folder}/{anim}{variant}.png'


jobs = sorted({layer_path(*layer, anim) for layers in CAST.values() for layer in layers for anim in ROWS})
with ThreadPoolExecutor(8) as pool:
    files = dict(zip(jobs, pool.map(fetch, jobs)))
credit_rows = {}
with fetch('CREDITS.csv').open(encoding='utf-8') as f:
    for row in csv.DictReader(f, skipinitialspace=True):
        credit_rows[row['filename'].strip()] = row

used = {}
for who, layers in CAST.items():
    sheet = Image.new('RGBA', (9 * 64, 12 * 64))
    for folder, colour in layers:
        for anim, top in ROWS.items():
            file = files[layer_path(folder, colour, anim)]
            if file is None:
                print(f'{who}: {folder} has no {anim}')
                continue
            im = Image.open(file).convert('RGBA')
            sheet.alpha_composite(repaint(im, colour, folder) if colour and colour[0] != '@' else im, (0, top * 64))
            row = credit_rows.get(f'{folder}/{anim}.png')
            if row is None:
                print('no credit line for', folder, anim)
                continue
            lists = used.setdefault(folder, {'authors': [], 'licenses': [], 'urls': []})
            for column, seen in lists.items():
                seen += [x for x in (part.strip(' "') for part in row[column].split(',')) if x and x not in seen]
    sheet.save(OUT / f'{who}.png', optimize=True)

lines = ['# Character layers', '', 'From the Universal LPC Spritesheet Character Generator:',
         'https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator', '',
         'Changes: recoloured and stacked into one sheet per character by `compose.py`.',
         'The sheets are shared under CC-BY-SA 3.0.', '']
for folder, row in sorted(used.items()):
    lines += [f'## {folder}', '', f'- Authors: {", ".join(row["authors"])}', f'- Licences: {", ".join(row["licenses"])}',
              f'- Sources: {", ".join(row["urls"])}', '']
(OUT / 'CREDITS-characters.md').write_text('\n'.join(lines), encoding='utf-8')
