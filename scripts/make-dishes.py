"""Menu aur popup ki photos (3:2, sab dark). Pehle make-food.py chalayein.
Chalana: python3 scripts/make-dishes.py  (pillow, numpy)"""
import numpy as np
from PIL import Image, ImageFilter

OUT = 'public/images/'
def save(im, name, size=(900, 600)):
    im.convert('RGB').resize(size, Image.LANCZOS).save(f'{OUT}{name}.webp', quality=82, method=6)

# 4 photos wali sheets: beech ki lakeer chhor kar 3:2 tukre
def cut(sheet, col, row, name):
    im = Image.open(f'photos/{sheet}.png').convert('RGB'); w, h = im.width // 2, im.height // 2
    x, y = col * w + 5, row * h + 5; cw, ch = w - 10, h - 10; hh = min(ch, cw * 2 // 3)
    save(im.crop((x, y + (ch - hh) // 2, x + cw, y + (ch - hh) // 2 + hh)), name, (cw, cw * 2 // 3))
for c, r, n in ((0, 0, 'kk'), (1, 0, 'el'), (0, 1, 'gr'), (1, 1, 'chai')): cut('chai-4', c, r, f'dish-{n}')
for c, r, n in ((0, 0, 'ch'), (1, 0, 'ra'), (0, 1, 're'), (1, 1, 'rc')): cut('paratha-roll-4', c, r, f'dish-{n}')
# doodh patti: pehli screen wali photo
save(Image.open('photos/dark.png').convert('RGB').crop((0, 655, 1024, 1338)), 'dish-dp')

# baqi parathay: kati hui cheezein isi roshni mein
def ground():
    y, x = np.mgrid[:600, :900]; d = np.hypot((x - 300) / 760, (y - 130) / 560)[..., None].clip(0, 1)
    return Image.fromarray((np.array([92, 50, 22]) * (1 - d) + np.array([22, 11, 5]) * d).astype('uint8')).convert('RGBA')
def put(bg, name, width, cx, cy, shade=True):
    im = Image.open(f'{OUT}{name}.webp').convert('RGBA'); im = im.resize((width, im.height * width // im.width), Image.LANCZOS)
    x, y = cx - im.width // 2, cy - im.height // 2
    if shade:
        s = Image.new('RGBA', bg.size); s.paste((8, 3, 1, 215), (x + width // 30, y + width // 20), im.getchannel('A')); bg.alpha_composite(s.filter(ImageFilter.GaussianBlur(width / 28)))
    bg.alpha_composite(im, (x, max(y, 0)) if y >= 0 else (x, 0), (0, max(-y, 0)))
for i in ('sd', 'lc', 'an', 'al'):
    bg = ground(); put(bg, 'th-thali', 560, 450, 300); put(bg, f'th-{i}', 425, 450, 298); save(bg, f'dish-{i}')
bg = ground(); put(bg, '../../photos/band-kata', 740, 450, 305); save(bg, 'dish-hp')
