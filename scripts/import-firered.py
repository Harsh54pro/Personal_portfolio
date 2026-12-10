"""Import the owner's local FireRed graphics without redrawing/resampling pixels.

Requires Python + Pillow. Run from the project root. --inspect only writes
decoded reference maps and labelled metatile atlases to the temporary folder.
"""
from pathlib import Path
import json
import struct
import sys
import tempfile
import hashlib
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'pokefirered-master'
ASSETS = ROOT / 'src/assets'
DEBUG = Path(tempfile.gettempdir()) / 'portfolio-firered'
DEBUG.mkdir(exist_ok=True)
IMPORTED = set()


def palette(path):
    IMPORTED.add(path)
    return [tuple(map(int, line.split())) for line in path.read_text().splitlines()[3:19]]


class Tileset:
    def __init__(self, primary, secondary):
        self.primary = SOURCE / 'data/tilesets/primary' / primary
        self.secondary = SOURCE / 'data/tilesets/secondary' / secondary
        self.images = [Image.open(d / 'tiles.png') for d in (self.primary, self.secondary)]
        IMPORTED.update(d / name for d in (self.primary, self.secondary) for name in ('tiles.png', 'metatiles.bin'))
        self.metatiles = [(d / 'metatiles.bin').read_bytes() for d in (self.primary, self.secondary)]
        self.palettes = [palette((self.primary if i < 7 else self.secondary) / f'palettes/{i:02}.pal') for i in range(13)]
        self.cache = {}

    def block(self, index):
        if index in self.cache:
            return self.cache[index].copy()
        source, local = (0, index) if index < 640 else (1, index - 640)
        words = struct.unpack_from('<8H', self.metatiles[source], local * 16)
        result = Image.new('RGBA', (16, 16))
        for layer in range(2):
            for quadrant in range(4):
                word = words[layer * 4 + quadrant]
                tile = word & 1023
                image, tile = (self.images[0], tile) if tile < 640 else (self.images[1], tile - 640)
                colours = self.palettes[(word >> 12) & 15]
                ox, oy = tile % (image.width // 8) * 8, tile // (image.width // 8) * 8
                part = Image.new('RGBA', (8, 8))
                for y in range(8):
                    for x in range(8):
                        pixel = image.getpixel((ox + x, oy + y))
                        if pixel:
                            part.putpixel((7-x if word & 1024 else x, 7-y if word & 2048 else y), (*colours[pixel], 255))
                result.alpha_composite(part, (quadrant % 2 * 8, quadrant // 2 * 8))
        self.cache[index] = result
        return result.copy()

    def layout(self, name):
        IMPORTED.add(SOURCE / 'data/layouts/layouts.json')
        entries = json.loads((SOURCE / 'data/layouts/layouts.json').read_text())['layouts']
        entry = next(e for e in entries if e.get('name') == name + '_Layout')
        data = (SOURCE / entry['blockdata_filepath']).read_bytes()
        IMPORTED.add(SOURCE / entry['blockdata_filepath'])
        rows = [list(struct.unpack_from(f'<{entry["width"]}H', data, y * entry['width'] * 2)) for y in range(entry['height'])]
        image = Image.new('RGBA', (entry['width'] * 16, entry['height'] * 16), (255, 255, 255, 255))
        for y, row in enumerate(rows):
            for x, value in enumerate(row):
                image.alpha_composite(self.block(value & 1023), (x * 16, y * 16))
        return image, rows

    def atlas(self, name, first=0, count=640):
        image = Image.new('RGBA', (16 * 48, ((count + 15) // 16) * 48), '#eee4ce')
        draw = ImageDraw.Draw(image)
        for n in range(count):
            index = n + first
            x, y = n % 16 * 48, n // 16 * 48
            try:
                image.alpha_composite(self.block(index).resize((32,32), Image.Resampling.NEAREST), (x, y))
            except (IndexError, struct.error):
                pass  # Unused/animated tiles outside these static source sheets.
            draw.text((x, y + 32), f'{index:03x}', fill='black')
        image.convert('RGB').save(DEBUG / f'{name}.png')


def inspect():
    for primary, secondary, name in [('building','lab','PalletTown_ProfessorOaksLab'),('general','pallet_town','PalletTown')]:
        tiles = Tileset(primary, secondary)
        image, rows = tiles.layout(name)
        image.resize((image.width*3, image.height*3), Image.Resampling.NEAREST).save(DEBUG / f'{name}.png')
        print(name, [[f'{v & 1023:03x}' for v in row] for row in rows])
        tiles.atlas(secondary,640,len(tiles.metatiles[1])//16)
        if primary == 'building':
            tiles.atlas('building')
    print('Inspection images:', DEBUG)


def save(relative, image):
    target = ASSETS / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    image.save(target)
    print('Imported', relative)


def object_image(relative, pal):
    path = SOURCE / 'graphics/object_events/pics' / relative
    IMPORTED.add(path)
    indexed = Image.open(path)
    colours = palette(SOURCE / 'graphics/object_events/palettes' / (pal + '.pal'))
    result = Image.new('RGBA', indexed.size)
    for y in range(indexed.height):
        for x in range(indexed.width):
            index = indexed.getpixel((x,y))
            if index:
                result.putpixel((x,y), (*colours[index],255))
    return result


def matrix(tiles, rows):
    image = Image.new('RGBA', (len(rows[0])*16, len(rows)*16))
    for y, row in enumerate(rows):
        for x, block in enumerate(row):
            if block is not None:
                image.alpha_composite(tiles.block(block), (x*16,y*16))
    return image


def export():
    # Preserve source pixels and frame order. Only transparent padding adapts
    # the game's 16x32 frames to the existing website's 20x32 frame contract.
    characters = {
        'trainer': ('red_normal','player'),
        'professor': ('prof_oak','npc_white'),
        'aideMan': ('scientist','npc_white'),
        'aideWoman': ('worker_f','npc_green'),
        'neighbour': ('boy','npc_green'),
    }
    for name, (file, pal) in characters.items():
        source = object_image(f'people/{file}.png', pal)
        sheet = Image.new('RGBA',(60,96))
        for row, frames in enumerate(((0,3,4),(1,5,6),(2,7,8))):
            for col, frame in enumerate(frames):
                original = source.crop((frame*16,0,frame*16+16,32))
                sheet.alpha_composite(original,(col*20+2,row*32))
                assert sheet.crop((col*20+2,row*32,col*20+18,row*32+32)).tobytes() == original.tobytes()
        save(f'characters/{name}.png', sheet)

    tiles = Tileset('building','lab')
    # Keep the original map exactly. Furniture is lifted into depth layers,
    # then reassembled at its original coordinates, never rearranged.
    original, rows = tiles.layout('PalletTown_ProfessorOaksLab')
    background = original.copy()
    floor = tiles.block(0x289)
    props = []
    def prop(name,image,x,y,base):
        save(f'rooms/laboratory/{name}.png',image)
        props.append(dict(file=name+'.png',x=x,y=y,baseY=base))
    extracted = []
    def extract(name,x,y,w,h,base):
        image = original.crop((x*16,y*16,(x+w)*16,(y+h)*16))
        extracted.append((image,x*16,y*16))
        for row in range(y,y+h):
            for col in range(x,x+w):
                background.paste(floor,(col*16,row*16))
        prop(name,image,x*16,y*16,base)
    extract('capsule-machine',1,3,2,3,88)
    extract('glass-table',8,4,3,2,88)
    extract('entrance-shelves-left',0,7,5,3,144)
    extract('entrance-shelves-right',8,7,5,3,144)
    rebuilt = background.copy()
    for image,x,y in extracted:
        rebuilt.alpha_composite(image,(x,y))
    assert rebuilt.tobytes() == original.tobytes(), 'Extracting props must preserve the original room pixel-for-pixel.'
    save('rooms/laboratory/background.png',background)
    # Independent movable event objects, at the original map event coordinates.
    pokedex = object_image('misc/pokedex.png','npc_blue').crop((0,0,16,16))
    for n,x in enumerate((4,5),1):
        prop(f'pokedex-{n}',pokedex,x*16,16,32)
    ball = object_image('misc/item_ball.png','npc_white').crop((0,0,16,16))
    for n,x in enumerate((8,9,10),1):
        prop(f'ball-{n}',ball,x*16,64,89)
    (ASSETS/'rooms/laboratory/layout.json').write_text(json.dumps(dict(background='background.png',props=props),indent=2)+'\n')
    collision = [''.join('#' if value & 0xc00 else '.' for value in row) for row in rows]
    (ASSETS/'rooms/laboratory/map.json').write_text(json.dumps(dict(width=13,height=14,collision=collision,source='data/layouts/PalletTown_ProfessorOaksLab/map.bin',pixelExact=True),indent=2)+'\n')

    outside = Tileset('general','pallet_town')
    town, _ = outside.layout('PalletTown')
    background = Image.new('RGBA',(208,160))
    grass = outside.block(0x296)
    for y in range(10):
        for x in range(13):
            background.alpha_composite(grass,(x*16,y*16))
    # Exact seven-tile lab facade, with its entrance on x=6, y=4.
    facade = town.crop((13*16,9*16,20*16,14*16))
    background.alpha_composite(facade,(48,0))
    fence = matrix(outside,[[0x287]*4])
    background.alpha_composite(fence,(0,128))
    background.alpha_composite(fence,(144,128))
    save('rooms/exterior/background.png',background)
    props = []
    tree = town.crop((0,0,32,32))
    for n,(x,y) in enumerate(((0,0),(176,0),(0,48),(176,48)),1):
        save(f'rooms/exterior/tree-{n}.png',tree)
        props.append(dict(file=f'tree-{n}.png',x=x,y=y,baseY=y+32))
    (ASSETS/'rooms/exterior/layout.json').write_text(json.dumps(dict(background='background.png',props=props),indent=2)+'\n')

    manifest = dict(source='Owner-supplied pokefirered-master (FireRed/LeafGreen decompilation)',
                    method='Source indexed pixels + source JASC palettes; native size, no resampling. Character frames padded transparently.',
                    characters={name:dict(file=f'graphics/object_events/pics/people/{file}.png',palette=f'graphics/object_events/palettes/{pal}.pal',frames=[[0,3,4],[1,5,6],[2,7,8]]) for name,(file,pal) in characters.items()},
                    files=[dict(path=str(p.relative_to(SOURCE)).replace('\\','/'),sha256=hashlib.sha256(p.read_bytes()).hexdigest()) for p in sorted(IMPORTED)])
    (ASSETS/'firered-provenance.json').write_text(json.dumps(manifest,indent=2)+'\n')
    print('Source pixel equality verified for all 45 character frames.')


if __name__ == '__main__':
    if '--inspect' in sys.argv:
        inspect()
    else:
        export()
