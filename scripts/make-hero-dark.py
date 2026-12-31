"""photos/dark.png ko day.png wali jagah par bithata hai aur uski roshni ko charon taraf narmi se khatam karta hai.
Chalana: python3 scripts/make-hero-dark.py  (pillow, numpy, scipy)"""
import numpy as np
from PIL import Image
from scipy.ndimage import affine_transform, gaussian_filter, gaussian_filter1d
from scipy.optimize import least_squares

rng = np.random.default_rng(3)
src = np.asarray(Image.open('photos/dark.png').convert('RGB')).astype(float)
S, DX, DY = 0.9943, 8.04, 8.62  # day.png se milan (naapa hua)
H, W, CX, HZ, M = 1536, 1024, 498, 957, 12
img = np.stack([affine_transform(src[..., k], [1 / S, 1 / S], [-DY / S, -DX / S], order=3, mode='nearest') for k in range(3)], -1).clip(0, 255)
low = np.stack([gaussian_filter(img[..., k], 12, mode='nearest') for k in range(3)], -1)

# deewar ki roshni ka naqsha: do narm dhabbe, jin ka markaz upar left mein hai
def light(p, x, y):
    out = np.full(np.broadcast(x, y).shape, p[0] ** 2)
    for a, cx, cy, sx, sy, th in p[1:].reshape(-1, 6):
        c, s = np.cos(th), np.sin(th)
        u, v = (x - cx) * c + (y - cy) * s, -(x - cx) * s + (y - cy) * c
        out = out + a * np.exp(-0.5 * ((u / sx) ** 2 + (v / sy) ** 2))
    return out
yy, xx = np.mgrid[M:920:12, M : W - M : 12]
ok = ~((yy > 640) & (xx > 170) & (xx < 940))
X, Y, Z = xx[ok] / 100, yy[ok] / 100, low[..., 0][yy[ok], xx[ok]]
p0 = [1, 200, -0.5, 1, 2, 3, 0.6, 60, 0, 3, 5, 3, 0.6]
lo = [0, 0, -2.6, -2.2, 0.8, 0.8, -1.6, 0, -2.6, -2.2, 0.8, 0.8, -1.6]
hi = [3, 260, 1.5, 3, 5, 5, 1.6, 200, 2.5, 5, 6, 6, 1.6]
fit = least_squares(lambda p: light(p, X, Y) - Z, p0, bounds=(lo, hi), loss='soft_l1', f_scale=4)
print('fit', np.round(fit.x, 2), 'median err', np.median(np.abs(fit.fun)).round(2))
# laal se hara aur neela: photo ka apna rang
R = low[:920][..., 0][M:, M:-M][~((np.arange(M, 920)[:, None] > 640) & (np.arange(M, W - M)[None] > 170) & (np.arange(M, W - M)[None] < 940))]
C = low[:920][M:, M:-M][~((np.arange(M, 920)[:, None] > 640) & (np.arange(M, W - M)[None] > 170) & (np.arange(M, W - M)[None] < 940))]
bins = np.r_[0, 2, 4, 7, 11, 16, 24, 35, 50, 70, 95, 125, 160, 200, 256]
kx, kg, kb = [0], [0], [0]
for a, b in zip(bins[:-1], bins[1:]):
    m = (R >= a) & (R < b)
    if m.sum() > 50:
        kx.append(R[m].mean()); kg.append(C[m][:, 1].mean()); kb.append(C[m][:, 2].mean())
kx.append(300); kg.append(kg[-1] * 300 / kx[-2]); kb.append(kb[-1] * 300 / kx[-2])
CAP = 105  # photo se bahar roshni tez na ho, sirf phaile
soft = lambda r: CAP * (1 - np.exp(-r / CAP))
colour = lambda r: np.stack([r, np.interp(r, kx, kg), np.interp(r, kx, kb)], -1)

ss = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
Lp = gaussian_filter1d(np.median(img[:, M : M + 50], 1), 5, axis=0)
Rp = gaussian_filter1d(np.median(img[:, -M - 50 : -M], 1), 5, axis=0)

def build(left, right, up, name):
    TW, TH = left + right, H + up
    y, x = np.mgrid[-up:H, CX - left : CX + right].astype(float)
    cx, cy = np.clip(x, M, W - 1 - M).astype(int), np.clip(y, M, H - 1).astype(int)
    d2 = (x - cx) ** 2 + (np.minimum(y - cy, 0)) ** 2
    wall = colour(soft(light(fit.x, x / 100, y / 100)))
    wy = np.minimum(cy, 925)
    near = low[wy, cx] - colour(soft(light(fit.x, cx / 100, wy / 100)))
    wall = wall + near * np.exp(-d2 / 260**2)[..., None]
    dl, dr = np.clip(M - x, 0, None), np.clip(x - (W - 1 - M), 0, None)
    fl, fr = 0.1 + 0.9 * np.exp(-((dl / 760) ** 2)), 0.14 + 0.86 * np.exp(-((dr / 420) ** 2))
    table = np.where((x < W / 2)[..., None], Lp[cy] * fl[..., None], Rp[cy] * fr[..., None])
    out = np.where((y > HZ - 14)[..., None], table, wall)
    k = ss((y - (HZ - 40)) / 26)[..., None]
    out = np.where(((y > HZ - 40) & (y <= HZ - 14))[..., None], wall * (1 - k) + table * k, out)
    n = gaussian_filter(rng.standard_normal((TH, TW)), 0.6); n /= n.std()
    n2 = gaussian_filter(rng.standard_normal((TH, TW)), (0.7, 3)); n2 /= n2.std()
    amp = 0.7 + 0.018 * out[..., 0]
    out = out + (np.where(y > HZ, n2 * amp * 1.6, n * amp))[..., None]
    a = ss(np.minimum(np.minimum(x - M, W - 1 - M - x), y - M) / 60)[..., None]
    ix, iy = np.clip(x, 0, W - 1).astype(int), np.clip(y, 0, H - 1).astype(int)
    out = out * (1 - a) + (img[iy, ix] + (n * 0.6)[..., None]) * a
    page = np.array([16, 7, 2.0])  # page ka rang, taake kaala hissa usi mein ghul jaye
    out = page + out.clip(0, 255) * (1 - page / 255)
    Image.fromarray(out.clip(0, 255).round().astype('uint8')).save(f'public/images/{name}.webp', quality=88, method=6)
    print(name, TW, TH)

build(2000, 900, 414, 'hero-wide')
build(800, 800, 864, 'hero-tall')
