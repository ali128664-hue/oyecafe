"""Neeche wale hisson ki cheezein: upar se thali, cup, parathay; aur Hostel Paratha ki parat dar parat layers.
Chalana: python3 scripts/make-food.py  (pillow, numpy, scipy, opencv-python-headless)"""
import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

OUT = 'public/images/'
page = np.array([16, 7, 2.0])
ss = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
load = lambda n: np.asarray(Image.open(n).convert('RGB')).astype(float)
K = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))

def warm(c, tint=(1.0, 0.83, 0.62), gain=1.0, gamma=1.12, fall=0.42):
    """Isi lamp ki roshni: garam rang, upar left se."""
    h, w = c.shape[:2]; X, Y = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h))
    c = 255 * (c.clip(0, 255) / 255) ** gamma * np.array(tint) * gain
    return c * (1.1 - fall * ss((X * 0.75 + Y * 0.55 - 0.15) / 1.0))[..., None]
def clean(col, a):
    """Kinare ka rang andar se, taake safed halo na aaye."""
    core = cv2.erode((a > 0.99).astype('uint8'), K(3), iterations=2)
    _, lab = cv2.distanceTransformWithLabels(1 - core, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(core > 0); lut = np.zeros((lab.max() + 1, 3)); lut[lab[ys, xs]] = col[ys, xs]
    return np.where((core > 0)[..., None], col, lut[lab])
def save(name, c, a, size=None, q=86, **k):
    ys, xs = np.where(a > 0.03); b = np.s_[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
    c, a = warm(clean(c, a)[b], **k), a[b]
    im = Image.fromarray(np.dstack([page + c * (1 - page / 255), a * 255]).clip(0, 255).round().astype('uint8'))
    if size: im = im.resize((size, round(im.height * size / im.width)), Image.LANCZOS)
    im.save(OUT + name + '.webp', quality=q, alpha_quality=90, method=6); print(name, im.size, 'box', xs.min(), ys.min(), xs.max(), ys.max())
def solid(m, smooth=0.8):
    """Sab se bara tukra, andar ke surakh bhar kar, kinara narm."""
    m = cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_CLOSE, K(5)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, K(5))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); out = np.zeros_like(m)
    cv2.drawContours(out, [max(cs, key=cv2.contourArea)], -1, 1, -1)
    return ((gaussian_filter(out.astype(float), smooth + 0.6) - 0.5) * 1.6 + 0.35).clip(0, 1)
def poly(shape, pts, blur=0.7):
    m = Image.new('L', (shape[1] * 4, shape[0] * 4)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in pts], fill=255)
    return gaussian_filter(np.asarray(m.resize((shape[1], shape[0]), Image.BOX)) / 255.0, blur)
def oval(shape, cx, cy, rx, ry, blur=0.7):
    y, x = np.mgrid[: shape[0], : shape[1]]; d = np.hypot((x - cx) / rx, (y - cy) / ry)
    return gaussian_filter(((1 - d) * min(rx, ry) + 0.5).clip(0, 1), blur)

# ---------- thali.png: upar se ----------
t = load('photos/thali.png'); sh = t.shape[:2]
sat = t.max(2) - t.min(2)
def rnd(x0, y0, x1, y1, th=38):
    m = np.zeros(sh, bool); m[y0:y1, x0:x1] = (sat > th)[y0:y1, x0:x1]; return solid(m)
save('th-thali', t, oval(sh, 225.5, 373, 187, 190), 420, tint=(1.0, 0.8, 0.6), gain=0.62, gamma=1.25)
cup = np.maximum(oval(sh, 615.5, 373, 163.5, 168), poly(sh, [(726, 349), (745, 347), (770, 346), (786, 349), (794, 357), (795, 367), (791, 377), (782, 382), (760, 384), (728, 386)]))
save('th-dp', t, cup, 380)
save('th-lc', t, rnd(820, 170, 1240, 580), 420)
save('th-al', t, rnd(20, 670, 410, 1080), 400)
save('th-an', t, rnd(425, 675, 815, 1080), 400)
# karak ka gehra rang, usi cup mein
dark = t.copy(); g = oval(sh, 613, 353, 92, 92, 3)[..., None]; dark = dark * (1 - g) + (dark * np.array([0.74, 0.6, 0.48])) * g
save('th-kk', dark, cup, 380)
# sada aur hostel: pehle wali tasveeron se
o = load('photos/thali-sada.webp'); save('th-sd', o, oval(o.shape[:2], 260, 414, 197, 196), 400)
o = load('photos/thali-hostel.webp'); save('th-hp', o, oval(o.shape[:2], 400, 536, 287, 260), 480)

# ---------- Hostel Paratha ki layers ----------
p = load('photos/paratha-khula.png'); sh = p.shape[:2]; sat = p.max(2) - p.min(2); y, x = np.mgrid[: sh[0], : sh[1]]
fg = (sat > 14) | (p.min(2) < 225)
def band(a, b): return fg & (y >= a) & (y < b)
save('la-top', p, solid(band(25, 380)))
save('la-egg', p, solid(band(380, 645) & ~((y > 628) & (x > 330) & (x < 700) & (y > 636 - 0.0 * x))))
# cheese aur aloo, aloo aur roti aapas mein lagte hain: wahan outline haath se
near_white = solid(band(628, 890) & ~((y < 640) & ((x < 330) | (x > 640))), 0.6)
DRIPS = [
    [(231, 855), (235, 885), (236, 905), (235, 925), (235, 935), (238, 941), (243, 941), (246, 933), (246, 915), (245, 895), (247, 870), (250, 855)],
    [(338, 855), (346, 880), (349, 900), (348, 920), (347, 945), (349, 955), (353, 958), (358, 956), (360, 945), (359, 920), (359, 900), (363, 880), (371, 870), (378, 855)],
    [(388, 855), (397, 870), (405, 881), (418, 892), (432, 898), (446, 908), (460, 915), (475, 917), (488, 913), (497, 904), (505, 897), (513, 894), (522, 898), (532, 908), (537, 920), (537, 934), (541, 941), (547, 943), (553, 939), (556, 930), (556, 915), (560, 902), (566, 895), (578, 883), (590, 873), (605, 868), (605, 855)],
    [(738, 855), (746, 880), (747, 900), (748, 912), (752, 919), (756, 918), (758, 908), (755, 890), (756, 870), (760, 855)],
]
cheese = near_white * (y < 888)
for d in DRIPS: cheese = np.maximum(cheese, poly(sh, d))
save('la-cheese', p, cheese)
TOPA = [(120, 985), (133, 970), (150, 958), (160, 955), (175, 946), (193, 952), (210, 942), (235, 924), (255, 919), (275, 923), (300, 921), (315, 912), (328, 908), (345, 910), (372, 912), (385, 906), (398, 904), (408, 896), (420, 893), (450, 891), (480, 892), (510, 897), (540, 897), (575, 897), (590, 901), (620, 898), (640, 905), (655, 910), (670, 907), (685, 906), (700, 918), (712, 920), (730, 917), (745, 928), (770, 929), (783, 940), (795, 943), (810, 947), (825, 955), (835, 967), (850, 985)]
BOTA = [(240, 1172), (265, 1187), (285, 1191), (305, 1202), (325, 1205), (345, 1208), (375, 1209), (410, 1211), (440, 1213), (480, 1217), (500, 1216), (520, 1215), (545, 1212), (580, 1208), (610, 1204), (640, 1197), (660, 1197), (680, 1198), (705, 1194), (730, 1179), (755, 1170)]
hull = np.maximum(np.maximum(solid(band(966, 1182)) * (y > 968) * (y < 1180), poly(sh, TOPA)), poly(sh, BOTA))
hide = ((cv2.dilate((cheese > 0.02).astype('uint8'), K(9)) > 0) | ((x > 742) & (x < 763) & (y > 918) & (y < 942))) & (y > 880)
q = cv2.inpaint(p.astype('uint8'), hide.astype('uint8'), 5, cv2.INPAINT_TELEA).astype(float)
save('la-aloo', q, hull)
RIM = [(130, 1240), (150, 1232), (200, 1212), (250, 1200), (300, 1191), (370, 1185), (480, 1182), (590, 1185), (650, 1189), (700, 1195), (750, 1203), (800, 1218), (850, 1240), (850, 1262), (130, 1262)]
base = np.maximum(solid(band(1220, 1510)) * (y > 1226), poly(sh, RIM))
hide = ((cv2.dilate((hull > 0.02).astype('uint8'), K(9)) > 0) & (y > 1170)).astype('uint8')
q = p.copy(); fill = cv2.resize(p[1222:1262][::-1].astype('uint8'), (sh[1], 40)).astype(float)  # chhupa hua kinara: neeche wali patti ulti
q[1182:1222][hide[1182:1222] > 0] = fill[hide[1182:1222] > 0]
save('la-base', q, base)
# band paratha: make-dishes.py isay popup ki photo mein lagata hai
c = load('photos/paratha-band.png'); save('../../photos/band-kata', c, solid(((c.max(2) - c.min(2)) > 14) | (c.min(2) < 225)))
