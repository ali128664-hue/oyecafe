"""photos/ se scene ki layers banata hai: deewar, mez (saye samet), cup, uske hisse, aur saamne ki dhundli cheezein.
Chalana: python3 scripts/make-scene.py  (pillow, numpy, scipy, opencv-python-headless)
Sab layers photo ke naap mein hain: x=498 saucer ka beech, y=698 cup ka upar, y=1320 saucer ka neeche."""
import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy.interpolate import splev, splprep
from scipy.ndimage import affine_transform, gaussian_filter, gaussian_filter1d
from scipy.optimize import least_squares

OUT = 'public/images/'
rng = np.random.default_rng(3)
src = np.asarray(Image.open('photos/dark.png').convert('RGB')).astype(float)
S, DX, DY = 0.9943, 8.04, 8.62  # dark.png ko day.png par bithane ka farq (naapa hua)
H, W, CX, HZ, M = 1536, 1024, 498, 957, 12
img = np.stack([affine_transform(src[..., k], [1 / S, 1 / S], [-DY / S, -DX / S], order=3, mode='nearest') for k in range(3)], -1).clip(0, 255)
blur = lambda a, s: np.stack([gaussian_filter(a[..., k], s, mode='nearest') for k in range(a.shape[-1])], -1)
ss = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
low = blur(img, 12)
page = np.array([16, 7, 2.0])
lift = lambda a: page + a.clip(0, 255) * (1 - page / 255)

def save(name, rgb, a=None, q=88):
    d = rgb if a is None else np.dstack([rgb, a * 255])
    Image.fromarray(d.clip(0, 255).round().astype('uint8')).save(OUT + name + '.webp', quality=q, alpha_quality=95, method=6)

# ---------- outline ----------
def shape(pts, corners=()):
    """Haath se naapi hui outline, spline se narm, kinara aadhe pixel tak saaf."""
    p = np.array(pts, float)
    t, _ = splprep([np.r_[p[:, 0], p[0, 0]], np.r_[p[:, 1], p[0, 1]]], s=len(p) * 0.6, per=True, k=3)
    x, y = splev(np.linspace(0, 1, 1600), t)
    im = Image.new('L', (W * 4, H * 4)); ImageDraw.Draw(im).polygon([(a * 4 + 2, b * 4 + 2) for a, b in zip(x, y)], fill=255)
    return np.asarray(im.resize((W, H), Image.BOX)).astype(float) / 255
body = shape([(497, 699), (420, 703), (360, 712), (310, 726), (270, 744), (244, 765), (230, 788), (228, 806), (234, 832), (240, 868), (248, 910), (255, 950), (262, 980), (270, 1010), (282, 1045), (297, 1075), (313, 1100), (330, 1124), (349, 1145), (358, 1162), (380, 1183), (410, 1197), (450, 1207), (495, 1211), (540, 1208), (580, 1198), (610, 1183), (627, 1164), (633, 1149), (645, 1139), (662, 1121), (678, 1100), (695, 1070), (709, 1040), (720, 1005), (729, 970), (737, 935), (744, 900), (752, 865), (759, 830), (763, 803), (756, 780), (740, 763), (710, 746), (675, 730), (630, 715), (580, 705), (540, 701)])
grip = shape([(735, 838), (763, 833), (780, 827), (800, 819), (822, 816.5), (845, 819), (870, 828), (889, 845), (899, 865), (902, 890), (896, 924), (881, 954), (859, 984), (833, 1010), (804, 1031.5), (769, 1048.5), (734, 1071), (704, 1093), (689, 1100), (672, 1102), (680, 1070), (700, 1030), (720, 980), (730, 910)])
hole = shape([(823, 858), (800, 863), (782, 874), (768, 891), (759, 908), (751, 913), (743, 917), (735, 950), (727, 990), (718.5, 1026), (740, 1022), (775, 1010), (805, 996), (829, 974), (849, 949), (864, 919), (868, 899), (862, 880), (847, 865)])
cup = np.maximum(body, grip * (1 - hole * (1 - body)))
saucer = shape([(92, 1094), (96, 1070), (108, 1044), (130, 1018), (160, 995), (195, 975), (230, 959.5), (270, 945), (330, 928), (410, 916.5), (500, 913), (590, 916.5), (670, 928), (737, 946), (770, 957), (800, 970), (830, 987), (860, 1009), (886, 1035), (903, 1065), (909, 1095), (905, 1120), (893, 1145), (870, 1172), (835, 1199), (795, 1223), (760, 1242), (724, 1260), (700, 1279), (660, 1296), (600, 1310), (550, 1317), (500, 1319), (440, 1316), (390, 1308), (340, 1295), (300, 1279), (272, 1264), (240, 1250), (200, 1229), (160, 1202), (125, 1170), (103, 1135)])
tea = shape([(259, 813), (268, 792), (298, 769), (345, 750), (400, 738), (460, 732), (510, 730.5), (570, 733), (630, 741), (680, 757), (715, 777), (732, 798), (734, 815), (722, 835), (695, 852), (650, 869), (590, 881), (500, 886), (420, 882), (350, 868), (300, 849), (270, 831)])

def clean(col, a, grow=2):
    """Kinare ke pixel ka rang andar se, taake deewar ka kaala halo na aaye."""
    core = (a > 0.995).astype('uint8'); core = cv2.erode(core, np.ones((3, 3), 'uint8'), iterations=grow)
    _, lab = cv2.distanceTransformWithLabels(1 - core, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(core > 0); lut = np.zeros((lab.max() + 1, 3)); lut[lab[ys, xs]] = col[ys, xs]
    return np.where((core > 0)[..., None], col, lut[lab])

def spread(col, ok, s):
    """Khali jagah ko aas paas ke rang se bharna."""
    ok = ok.astype(float); out = np.zeros_like(col); w = np.zeros(ok.shape)
    for k in (1, 0.4, 0.15):
        d = gaussian_filter(ok, s * k); v = blur(col * ok[..., None], s * k)
        g = np.clip(d / 0.08, 0, 1) if k < 1 else np.ones_like(d)
        out = out * (1 - g[..., None]) + v / (d[..., None] + 1e-5) * g[..., None]
    return out

Y0, Y1 = 690, 1330
def part(name, col, a): save(name, lift(clean(col, a))[Y0:Y1], a[Y0:Y1], 92)

# ---------- product, jaisa photo mein ----------
whole = np.maximum(cup, saucer)
part('cup-whole', img, whole)
# chai
part('part-chai', img, tea)
# khali cup: andar ki deewar kinare ke rang se, neeche gehri
rim = (body > 0.99) & (tea < 0.01) & (np.arange(H)[:, None] < 830)
inner = spread(img, rim, 60)
gx, gy = np.meshgrid(np.arange(W), np.arange(H))
deep = np.exp(-(((gx - 470) / 190) ** 2) - ((gy - 862) / 52) ** 2)
floor_ = np.exp(-((((gx - 505) / 120) ** 2 + ((gy - 868) / 17) ** 2) ** 3))
tone = np.clip(0.93 - 0.42 * deep + 0.07 * floor_, 0, 1)
inner = inner * np.stack([tone, tone**1.45 * 0.93, tone**2.1 * 0.84], -1)  # saya bhi garam rang ka
t2 = np.clip(gaussian_filter(np.maximum(tea, 0), 1.6) * 1.15, 0, 1)[..., None]
part('part-cup', img * (1 - t2) + inner * t2, cup)
# khali saucer: chhupa hua hissa parts.png ki saucer se, roshni is photo ki
ps = np.asarray(Image.open('photos/parts.png').convert('RGB')).astype(float)
px = 511 + (gx - 500) / 1.596
py = np.where(gy < 1094, 481 - (1094 - gy) * 77 / 181, 481 + (gy - 1094) * 80 / 202)
warp = lambda a: cv2.remap(a.astype('float32'), px.astype('float32'), py.astype('float32'), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
plain = cv2.morphologyEx(ps.astype('uint8'), cv2.MORPH_CLOSE, np.ones((25, 25), 'uint8')).astype(float)
detail = np.clip(warp(ps) / np.maximum(blur(warp(plain), 5), 1), 0, 1.08)
red = (img[..., 1] / np.maximum(img[..., 0], 1)) < 0.62
shadow = (gx > 560) & (gy > 1085) & (gy < 1215) & (gx < 860)
seen = (saucer > 0.99) & (cv2.dilate((cup > 0.01).astype('uint8'), np.ones((31, 31), 'uint8')) == 0) & ~(cv2.dilate(red.astype('uint8'), np.ones((9, 9), 'uint8')) > 0) & ~shadow & (gy < 1240)
shade = spread(img, seen, 110)
flat = ((gx - 500) / 325) ** 2 + ((gy - 1108) / 112) ** 2
use = np.maximum(gaussian_filter((cv2.dilate((cup > 0.01).astype('uint8'), np.ones((25, 25), 'uint8')) > 0).astype(float), 5), ss((1.12 - flat) / 0.3))[..., None]
part('part-saucer', img * (1 - use) + (shade * detail) * use, saucer)

# ---------- deewar: roshni ka naqsha ----------
def light(p, x, y):
    out = np.full(np.broadcast(x, y).shape, p[0] ** 2)
    for a, cx, cy, sx, sy, th in p[1:].reshape(-1, 6):
        c, s = np.cos(th), np.sin(th); u, v = (x - cx) * c + (y - cy) * s, -(x - cx) * s + (y - cy) * c
        out = out + a * np.exp(-0.5 * ((u / sx) ** 2 + (v / sy) ** 2))
    return out
free = lambda y, x: ~((y > 640) & (x > 170) & (x < 940))
yy, xx = np.mgrid[M:920:12, M : W - M : 12]; ok = free(yy, xx)
p0 = [1, 200, -0.5, 1, 2, 3, 0.6, 60, 0, 3, 5, 3, 0.6]
lo = [0, 0, -2.6, -2.2, 0.8, 0.8, -1.6, 0, -2.6, -2.2, 0.8, 0.8, -1.6]; hi = [3, 260, 1.5, 3, 5, 5, 1.6, 200, 2.5, 5, 6, 6, 1.6]
fit = least_squares(lambda p: light(p, xx[ok] / 100, yy[ok] / 100) - low[..., 0][yy[ok], xx[ok]], p0, bounds=(lo, hi), loss='soft_l1', f_scale=4)
f2 = free(gy, gx) & (gy < 920) & (gy > M) & (gx > M) & (gx < W - M)
C = low[f2]; kx, kg, kb = [0], [0], [0]
for a, b in zip([0, 2, 4, 7, 11, 16, 24, 35, 50, 70, 95, 125, 160], [2, 4, 7, 11, 16, 24, 35, 50, 70, 95, 125, 160, 200]):
    m = (C[:, 0] >= a) & (C[:, 0] < b)
    if m.sum() > 50: kx.append(C[m, 0].mean()); kg.append(C[m, 1].mean()); kb.append(C[m, 2].mean())
colour = lambda r: np.stack([r, np.interp(r, kx, kg), np.interp(r, kx, kb)], -1)
soft = lambda r: 118 * (1 - np.exp(-r / 118))
def wall(left, right, up, name):
    y, x = np.mgrid[-up:H - 60:2, CX - left : CX + right : 2].astype(float)
    c = colour(soft(light(fit.x, x / 100, y / 100)))
    n = gaussian_filter(rng.standard_normal(y.shape), 0.7); n /= n.std()
    save(name, lift(c + (n * (0.5 + 0.012 * c[..., 0]))[..., None]), None, 86)
wall(1700, 1700, 60, 'scene-wall-wide')
wall(900, 900, 700, 'scene-wall-tall')

# ---------- mez, saye samet ----------
Lp = gaussian_filter1d(np.median(img[:, M : M + 50], 1), 5, axis=0); Rp = gaussian_filter1d(np.median(img[:, -M - 50 : -M], 1), 5, axis=0)
hide = (cv2.dilate((whole > 0.01).astype('uint8'), np.ones((9, 9), 'uint8')) > 0)
filled = img.copy(); filled[hide] = spread(img, ~hide & (gy > 950), 60)[hide]
def table(left, right, name):
    T = 930
    y, x = np.mgrid[T:H, CX - left : CX + right].astype(float); cy = np.clip(y, M, H - 1).astype(int)
    dl, dr = np.clip(M - x, 0, None), np.clip(x - (W - 1 - M), 0, None)
    fl, fr = 0.1 + 0.9 * np.exp(-((dl / 760) ** 2)), 0.14 + 0.86 * np.exp(-((dr / 420) ** 2))
    out = np.where((x < W / 2)[..., None], Lp[cy] * fl[..., None], Rp[cy] * fr[..., None])
    n2 = gaussian_filter(rng.standard_normal(y.shape), (0.7, 3)); n2 /= n2.std()
    out = out + (n2 * (1.1 + 0.028 * out[..., 0]))[..., None]
    a = ss(np.minimum(x - M, W - 1 - M - x) / 60)[..., None]; ix = np.clip(x, 0, W - 1).astype(int)
    out = out * (1 - a) + filled[cy, ix] * a
    al = ss((y - 938) / 20) * ss((H - 1 - y) / 150) * ss(np.minimum(x - (CX - left), CX + right - 1 - x) / 160)
    save(name, lift(out), al, 86)
table(1700, 1700, 'scene-table-wide'); table(900, 900, 'scene-table-tall')

# ---------- saamne ki cheezein: sirf elaichi aur chai ki patti ----------
near = np.asarray(Image.open('photos/near.png').convert('RGB')).astype(float)
def item(name, box, size, sigma, poly=None, turn=0, flip=False, dim=0.62, sat=0.6):
    c = near[box[1] : box[3], box[0] : box[2]]
    a = np.clip((236 - c.min(2)) / 60, 0, 1); grey = (c.max(2) - c.min(2) < 14) & (c.min(2) > 120); a[grey] = 0
    if poly:
        m = Image.new('L', (box[2] - box[0], box[3] - box[1])); ImageDraw.Draw(m).polygon([(x - box[0], y - box[1]) for x, y in poly], fill=255)
        a = a * (np.asarray(m) / 255.0)
    im = Image.fromarray(np.dstack([clean(c, a, 1), a * 255]).clip(0, 255).astype('uint8'))
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im = im.rotate(turn, Image.BICUBIC, expand=True); im = im.crop(im.getbbox())
    k = size / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    pad = int(sigma * 3.2); d = np.pad(np.asarray(im).astype(float), ((pad, pad), (pad, pad), (0, 0)))
    al, c = d[..., 3:] / 255, d[..., :3]
    g = c.mean(2, keepdims=True); c = (g + (c - g) * sat) * np.array([1.12, 0.84, 0.55]) * dim
    h, w = al.shape[:2]; X, Y = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h))
    c = c * (1.45 - 1.15 * ss((X * 0.8 + Y * 0.45 - 0.12) / 0.95))[..., None]  # roshni upar left se
    pa = blur(al, sigma); pc = blur(c * al, sigma) / np.maximum(pa, 1e-3)
    save(name, lift(pc), pa[..., 0], 80); print(name, w, h)
item('near-elaichi', (640, 255, 1145, 615), 620, 11)
item('near-pod', (755, 430, 950, 610), 460, 15, [(758, 604), (770, 560), (800, 520), (860, 465), (925, 432), (948, 440), (938, 490), (900, 545), (840, 590), (770, 606)], turn=18)
item('near-pod2', (636, 340, 725, 520), 340, 9, [(640, 470), (645, 420), (670, 370), (705, 348), (720, 370), (718, 430), (695, 480), (672, 518), (655, 516)], turn=-24)
item('near-patti', (50, 795, 575, 1145), 640, 9, dim=1.0, sat=0.8)
