# Texturas propias del hangar (se repiten sin costura): python3 -I texturas.py SALIDA
import numpy as np, sys
from PIL import Image
O = sys.argv[1]; rs = np.random.default_rng(5)
def ruido(n, a, b, p=1.0, an=1.0):
    """ruido periódico entre las frecuencias a y b (ciclos por baldosa); an>1 estira en vertical"""
    f = np.fft.fftfreq(n) * n; fx, fy = np.meshgrid(f, f * an); r = np.hypot(fx, fy); m = np.where((r >= a) & (r <= b), 1 / np.maximum(r, 1) ** p, 0)
    x = np.fft.ifft2(np.fft.fft2(rs.standard_normal((n, n))) * m).real; return x / x.std()
S = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
def guarda(n, im, q=80):
    im = np.clip(im, 0, 1); a = (im * 255).round().astype(np.uint8); Image.fromarray(a, 'RGB' if a.ndim == 3 else 'L').convert('RGB').save(f'{O}/{n}.webp', quality=q, method=6); print(n, im.shape, 'media', im.reshape(-1, im.shape[-1] if im.ndim == 3 else 1).mean(0).round(3))
# --- piso: hormigón pulido, 8 m por baldosa.  R tono, G cuánto brilla (pulido parejo, más opaco en lo gastado), B grano fino
n = 1024; t = .62 + .055 * ruido(n, 1, 5, .9) + .05 * ruido(n, 4, 26, 1.0) + .022 * ruido(n, 20, 120, .6) + .012 * ruido(n, 120, 500, 0)
man = S(ruido(n, 2, 14, 1.1), 1.0, 2.2); t -= .11 * man                      # manchas de aceite viejas
y, x = np.mgrid[0:n, 0:n] / n
g = .72 + .10 * ruido(n, 1, 9, 1.0) + .05 * ruido(n, 10, 90, .8) - .25 * S(ruido(n, 3, 30, .9), .9, 2.0)
for _ in range(34):  # rayones finos
    a = rs.uniform(0, np.pi); c = rs.uniform(0, 1, 2); L = rs.uniform(.03, .16); u = ((x - c[0] + .5) % 1 - .5) * np.cos(a) + ((y - c[1] + .5) % 1 - .5) * np.sin(a); v = -((x - c[0] + .5) % 1 - .5) * np.sin(a) + ((y - c[1] + .5) % 1 - .5) * np.cos(a)
    k = np.exp(-(v / .0007) ** 2) * S(L - np.abs(u), 0, .02); t += .05 * k * rs.choice([-1, 1]); g -= .12 * k
for _ in range(5):   # fisuras
    p = rs.uniform(0, 1, 2); a = rs.uniform(0, 6.28)
    for i in range(260):
        a += rs.normal(0, .16); p = (p + .0011 * np.array([np.cos(a), np.sin(a)])) % 1; j, k = int(p[1] * n) % n, int(p[0] * n) % n; t[j, k] -= .16; t[(j + 1) % n, k] -= .07; g[j, k] -= .2
gr = .5 + .10 * ruido(n, 60, 512, -.2) + .05 * ruido(n, 150, 512, 0) - .35 * (ruido(n, 80, 300, 0) > 3.1)
guarda('hang_piso', np.stack([t, g, gr], -1), 82)
# --- ladrillo pintado: 2,7 m por baldosa, 12 × 36
n = 512; y, x = np.mgrid[0:n, 0:n] / n; fil = np.floor(y * 36); u = x * 12 + (fil % 2) * .5; v = y * 36; du, dv = np.minimum(u % 1, 1 - u % 1) * .225, np.minimum(v % 1, 1 - v % 1) * .075
j = 1 - S(np.minimum(du, dv), .002, .009); tono = rs.normal(0, 1, (36, 12))[fil.astype(int) % 36, np.floor(u).astype(int) % 12]
b = .84 + .025 * tono + .02 * ruido(n, 60, 256, 0) + .04 * ruido(n, 1, 8, 1) - .20 * j; ch = np.clip(ruido(n, 3, 40, .9, 6), 0, 9); b -= .055 * ch
pel = S(ruido(n, 6, 60, .8) + .3 * tono, 2.0, 2.4); col = np.stack([b, b * .985, b * .955], -1); col = col * (1 - .5 * pel[..., None]) + .5 * pel[..., None] * np.array([.42, .27, .2]); guarda('hang_lad', col, 74)
# --- chapa acanalada: 2,4 m por baldosa, 12 ondas (u = a lo ancho de la onda)
o = np.cos(x * 12 * 2 * np.pi); b = .74 + .17 * o - .20 * S(-o, .72, 1) + .012 * ruido(n, 40, 256, 0) + .05 * ruido(n, 1, 9, 1); b -= .16 * np.exp(-((y - .5) / .006) ** 2) - .05 * np.exp(-((y - .514) / .008) ** 2)
ox = S(ruido(n, 4, 40, .8, 4), 1.3, 2.9); col = np.stack([b, b * .985, b * .96], -1); col = col * (1 - .45 * ox[..., None]) + .45 * ox[..., None] * np.array([.46, .27, .16]); guarda('hang_cha', col, 74)
# --- portón: chapa lisa pintada, 4,6 m por baldosa (dos hojas), chorreaduras y óxido abajo
b = .82 + .035 * ruido(n, 1, 7, 1) + .015 * ruido(n, 60, 256, 0) - .06 * np.clip(ruido(n, 3, 50, .8, 8), 0, 9); ab = S(y, .72, 1.0); ox = S(ruido(n, 5, 60, .8, 3) + .9 * ab, 2.0, 3.6)
r = np.zeros((n, n))
for i in range(4): r = np.maximum(r, np.exp(-((((x * 4) % 1) - .5) / .5) ** 40 * 0) * (np.abs(((x * 4) % 1) - .5) > .485))
b -= .1 * r; col = np.stack([b, b * .985, b * .95], -1); col = col * (1 - .55 * ox[..., None]) + .55 * ox[..., None] * np.array([.42, .25, .15]); guarda('hang_por', col, 74)
