"""photos/day.png ki deewar aur lakri ko usi ke rang aur grain se barhata hai.
Chalana: python3 scripts/make-hero.py  (pillow, numpy, scipy)"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d

rng = np.random.default_rng(7)
day = np.asarray(Image.open('photos/day.png').convert('RGB')).astype(float)
empty = np.asarray(Image.open('photos/empty.png').convert('RGB')).astype(float)
H, W, _ = day.shape
CX = 498  # cup aur saucer ka beech

def spot(tex, width):
    """Texture ko x mein baghair dohraye lamba karta hai: har row ka apna grain, rows aapas mein jurri hui."""
    h, w, c = tex.shape
    t = tex * np.sqrt(np.hanning(w))[None, :, None]
    n = width + w
    noise = np.fft.rfft(rng.standard_normal(n))
    out = np.stack([np.fft.irfft(np.fft.rfft(t[..., k], n, axis=1) * noise[None], n, axis=1) for k in range(c)], -1)
    out = out[:, w // 2 : w // 2 + width]
    return out * tex.std((1, 2), keepdims=True) / (out.std((1, 2), keepdims=True) + 1e-6)

def residual(a, s):
    return a - np.stack([gaussian_filter(a[..., k], s, mode='nearest') for k in range(3)], -1)

def rows(cols):
    """Aik kinare ka har row ka ausat rang."""
    return np.median(day[:, cols], axis=1)

def horizon(col):
    c = gaussian_filter1d(day[850:1080, col].mean((1, 2)), 1.5)
    return 850 + int(np.argmin(np.diff(c)))

def build(left, right, up, name, quality):
    TW, TH = left + right, H + up
    x0 = left - CX
    L, R = rows(slice(4, 44)), rows(slice(W - 44, W - 4))
    hl, hr = horizon(slice(4, 44)), horizon(slice(W - 44, W - 4))
    print(name, TW, TH, 'horizon', hl, hr)
    top = slice(0, min(hl, hr) - 14)
    for e in (L, R):
        e[top] = gaussian_filter1d(e[top], 40, axis=0, mode='nearest')
        e[max(hl, hr) + 10 :] = gaussian_filter1d(e[max(hl, hr) + 10 :], 14, axis=0, mode='nearest')
    X = np.arange(TW) - x0
    # rang: apne kinare se shuru, dur ja kar dono kinaron ke beech ka
    mid = (L + R) / 2
    out = np.zeros((H, TW, 3))
    fl = np.clip(-X / 900, 0, 1)[None, :, None]
    fr = np.clip((X - W) / 900, 0, 1)[None, :, None]
    side_l = L[:, None] * (1 - fl) + mid[:, None] * fl
    side_r = R[:, None] * (1 - fr) + mid[:, None] * fr
    t = np.clip(X / W, 0, 1)[None, :, None]
    out[:] = side_l * (1 - t) + side_r * t
    # grain
    hz = max(hl, hr) + 6
    wood = empty[hz:] - gaussian_filter1d(empty[hz:], 260, axis=1, mode='nearest')
    ref = residual(day[hz:, :70], 12).std((1, 2)); src = residual(empty[hz:, :], 12).std((1, 2))
    gain = gaussian_filter1d(np.clip(ref / (src + 1e-6), 0.5, 1.6), 25)
    out[hz:] += spot(wood, TW) * gain[:, None, None]
    patch = residual(day[60:560, 40:-40], 6)
    amp = patch.std((0, 1))
    def grain(h, w):
        F = np.abs(np.fft.rfft2(patch, (500, W - 80), axes=(0, 1))).mean(-1)
        n = rng.standard_normal((h, w)); f = np.fft.rfft2(n)
        fy = np.abs(np.fft.fftfreq(h)); fx = np.fft.rfftfreq(w)
        iy = np.clip((fy * 500).astype(int), 0, 249); ix = np.clip((fx * (W - 80)).astype(int), 0, F.shape[1] - 1)
        g = np.fft.irfft2(f * gaussian_filter(F, 2)[iy][:, ix], (h, w))
        return (g / g.std())[..., None] * amp
    out[: hz] += grain(hz, TW)
    # asli photo beech mein, narm kinare
    a = np.clip(np.minimum(X, W - 1 - X) / 66, 0, 1); a = a * a * (3 - 2 * a)
    full = np.zeros((TH, TW, 3))
    base = np.median(out[4:60], axis=0)
    base = np.stack([gaussian_filter1d(base[:, k], 120, mode='nearest') for k in range(3)], -1)
    s = slice(max(0, x0), x0 + W)
    out[:, s] = out[:, s] * (1 - a[None, s, None]) + day * a[None, s, None]
    if up:
        full[:up] = base[None] + grain(up, TW)
        k = np.clip(np.arange(160) / 160, 0, 1); k = (k * k * (3 - 2 * k))[:, None, None]
        out[:160] = (base[None] + grain(160, TW)) * (1 - k) + out[:160] * k
    full[up:] = out
    Image.fromarray(np.clip(full + rng.uniform(-0.5, 0.5, full.shape), 0, 255).round().astype('uint8')).save(
        f'public/images/{name}.webp', quality=quality, method=6)

build(2000, 900, 414, 'hero-wide', 84)
build(800, 800, 864, 'hero-tall', 84)
