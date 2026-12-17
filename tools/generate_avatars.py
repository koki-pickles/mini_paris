"""Draws the Mini Paris avatar sprite sheets, one per outfit (soft pastel pixel art).

Usage:   python3 tools/generate_avatars.py   (needs Pillow)
Output:  public/assets/sprites/avatar-<outfit>.png

Each sheet is 5 columns x 4 rows of 32 x 32 px frames:
  rows:    0 = walking down, 1 = left, 2 = right, 3 = up
  columns: 0 = standing still, 1 to 4 = the 4 walking frames
Every frame gets a dark outline so the character stands out on the flat background.
"""
from pathlib import Path

from PIL import Image, ImageDraw

FRAME = 32
COLUMNS = 5
ROOT = Path(__file__).resolve().parent.parent

OUTLINE = (38, 44, 72, 255)
SKIN = (232, 190, 160, 255)
SKIN_SHADE = (214, 166, 136, 255)
HAIR = (110, 82, 78, 255)
HAIR_LIGHT = (140, 108, 100, 255)
EYES = (60, 56, 84, 255)
WHITE = (252, 248, 240, 255)
SHADOW = (31, 58, 95, 60)
CLEAR = (0, 0, 0, 0)

OUTFITS = {
    # Breton striped top, navy skirt, pink beret
    'mariniere': {
        'top': (250, 246, 238, 255), 'stripes': (122, 146, 196, 255),
        'bottom': (112, 128, 176, 255), 'skirt': True,
        'hat': (236, 150, 160, 255), 'shoes': (90, 90, 110, 255),
        'coat': None,
    },
    # Yellow raincoat, jeans, white trainers
    'impermeable': {
        'top': (250, 246, 238, 255), 'stripes': None,
        'bottom': (150, 176, 214, 255), 'skirt': False,
        'hat': None, 'shoes': (250, 248, 244, 255),
        'coat': (246, 214, 120, 255), 'coat_shade': (222, 186, 92, 255),
    },
}

DOWN, LEFT, RIGHT, UP = range(4)


def rect(d, x0, y0, x1, y1, color):
    d.rectangle([x0, y0, x1, y1], fill=color)


def draw(d, direction, step, o):
    """step: 0 = standing, 1 and 3 = stride, 2 = passing (legs together)."""
    y0 = 4 + (1 if step in (1, 3) else 0)  # small bounce while walking
    cx = 16

    # Legs
    left_leg = right_leg = 0
    if step == 1:
        left_leg, right_leg = -2, 1
    elif step == 3:
        left_leg, right_leg = 1, -2
    leg = SKIN if o['skirt'] else o['bottom']
    if direction in (DOWN, UP):
        rect(d, cx - 4, y0 + 19, cx - 2, 27 + min(left_leg, 0), leg)
        rect(d, cx + 1, y0 + 19, cx + 3, 27 + min(right_leg, 0), leg)
        rect(d, cx - 5, 27 + min(left_leg, 0), cx - 2, 28 + min(left_leg, 0), o['shoes'])
        rect(d, cx + 1, 27 + min(right_leg, 0), cx + 4, 28 + min(right_leg, 0), o['shoes'])
    else:
        facing = -1 if direction == LEFT else 1
        spread = 2 if step in (1, 3) else 0
        for offset in (-spread, spread):
            x = cx - 1 + offset * facing
            rect(d, x - 1, y0 + 19, x + 1, 27, leg)
            rect(d, x - 1 + facing, 27, x + 1 + facing, 28, o['shoes'])

    # Skirt or trousers
    if o['skirt']:
        d.polygon([(cx - 5, y0 + 15), (cx + 4, y0 + 15), (cx + 6, y0 + 20), (cx - 7, y0 + 20)], fill=o['bottom'])
    else:
        rect(d, cx - 5, y0 + 15, cx + 4, y0 + 19, o['bottom'])

    # Long coat
    if o['coat']:
        rect(d, cx - 6, y0 + 10, cx + 5, y0 + 21, o['coat'])
        if direction == DOWN:
            rect(d, cx - 1, y0 + 12, cx, y0 + 21, o['coat_shade'])

    # Top
    rect(d, cx - 5, y0 + 10, cx + 4, y0 + 16, o['coat'] or o['top'])
    if o['stripes']:
        for y in range(y0 + 11, y0 + 17, 2):
            rect(d, cx - 5, y, cx + 4, y, o['stripes'])
    if o['coat'] and direction == DOWN:
        rect(d, cx - 2, y0 + 10, cx + 1, y0 + 12, WHITE)

    # Swinging arms
    swing = {0: 0, 1: 1, 2: 0, 3: -1}[step]
    sleeve = o['coat'] or o['top']
    if direction in (DOWN, UP):
        rect(d, cx - 7, y0 + 10 + swing, cx - 6, y0 + 16 + swing, sleeve)
        rect(d, cx + 5, y0 + 10 - swing, cx + 6, y0 + 16 - swing, sleeve)
        rect(d, cx - 7, y0 + 17 + swing, cx - 6, y0 + 17 + swing, SKIN)
        rect(d, cx + 5, y0 + 17 - swing, cx + 6, y0 + 17 - swing, SKIN)
    else:
        facing = -1 if direction == LEFT else 1
        x = cx - 1 + swing * facing
        rect(d, x - 1, y0 + 10, x + 1, y0 + 16, sleeve)
        rect(d, x - 1, y0 + 17, x + 1, y0 + 17, SKIN)

    # Head
    d.ellipse([cx - 5, y0 - 1, cx + 4, y0 + 9], fill=HAIR)
    if direction == DOWN:
        d.ellipse([cx - 4, y0 + 1, cx + 3, y0 + 9], fill=SKIN)
        rect(d, cx - 4, y0 + 1, cx + 3, y0 + 3, HAIR)
        rect(d, cx - 3, y0 + 5, cx - 2, y0 + 6, EYES)
        rect(d, cx + 1, y0 + 5, cx + 2, y0 + 6, EYES)
        rect(d, cx - 4, y0 + 7, cx - 4, y0 + 7, (240, 170, 170, 255))  # cheeks
        rect(d, cx + 3, y0 + 7, cx + 3, y0 + 7, (240, 170, 170, 255))
        rect(d, cx - 1, y0 + 8, cx, y0 + 8, SKIN_SHADE)
        rect(d, cx - 6, y0 + 3, cx - 5, y0 + 10, HAIR)
        rect(d, cx + 4, y0 + 3, cx + 5, y0 + 10, HAIR)
    elif direction in (LEFT, RIGHT):
        if direction == LEFT:
            d.ellipse([cx - 5, y0 + 1, cx + 1, y0 + 9], fill=SKIN)
            rect(d, cx - 4, y0 + 5, cx - 3, y0 + 6, EYES)
            rect(d, cx + 1, y0 + 3, cx + 5, y0 + 11, HAIR)
        else:
            d.ellipse([cx - 2, y0 + 1, cx + 4, y0 + 9], fill=SKIN)
            rect(d, cx + 2, y0 + 5, cx + 3, y0 + 6, EYES)
            rect(d, cx - 6, y0 + 3, cx - 2, y0 + 11, HAIR)
        rect(d, cx - 4, y0, cx + 3, y0 + 2, HAIR)
    else:  # UP: back of the head
        rect(d, cx - 5, y0 + 3, cx + 4, y0 + 11, HAIR)
        rect(d, cx - 2, y0 + 1, cx + 1, y0 + 3, HAIR_LIGHT)

    # Beret
    if o['hat']:
        d.ellipse([cx - 6, y0 - 3, cx + 5, y0 + 2], fill=o['hat'])
        rect(d, cx - 1, y0 - 4, cx, y0 - 3, o['hat'])


def outline(frame):
    """Adds a 1 px dark outline around every opaque pixel."""
    src = frame.load()
    out = frame.copy()
    dst = out.load()
    for y in range(FRAME):
        for x in range(FRAME):
            if src[x, y][3]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < FRAME and 0 <= ny < FRAME and src[nx, ny][3] == 255:
                    dst[x, y] = OUTLINE
                    break
    return out


def frame(direction, step, o):
    figure = Image.new('RGBA', (FRAME, FRAME), CLEAR)
    draw(ImageDraw.Draw(figure), direction, step, o)
    figure = outline(figure)
    result = Image.new('RGBA', (FRAME, FRAME), CLEAR)
    ImageDraw.Draw(result).ellipse([9, 28, 22, 31], fill=SHADOW)  # ground shadow
    return Image.alpha_composite(result, figure)


def sheet(o):
    img = Image.new('RGBA', (FRAME * COLUMNS, FRAME * 4), CLEAR)
    for direction in range(4):
        img.paste(frame(direction, 0, o), (0, direction * FRAME))
        for i, step in enumerate((1, 2, 3, 0)):
            img.paste(frame(direction, step, o), ((i + 1) * FRAME, direction * FRAME))
    return img


if __name__ == '__main__':
    folder = ROOT / 'public/assets/sprites'
    folder.mkdir(parents=True, exist_ok=True)
    for name, o in OUTFITS.items():
        path = folder / f'avatar-{name}.png'
        sheet(o).save(path)
        print('OK:', path)
