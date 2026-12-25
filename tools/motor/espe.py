# espectrogramas:  python3 espe.py SALIDA.png archivo[:desde:hasta] …   (escala de frecuencia logarítmica 50 Hz–16 kHz)
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw
def lee(a, fs=48000):
    q = a.split(':'); c = ['ffmpeg', '-v', 'error'] + (['-ss', q[1]] if len(q) > 1 else []) + (['-to', q[2]] if len(q) > 2 else []) + ['-i', q[0], '-f', 'f32le', '-ac', '1', '-ar', str(fs), '-']
    return np.frombuffer(subprocess.run(c, capture_output=True).stdout, np.float32)
def panel(x, fs=48000, W=1300, H=300, n=4096, rango=70, f0=50., f1=16000.):
    h = max(1, (len(x) - n) // W); t = np.arange(W) * h; w = np.hanning(n); S = np.stack([np.abs(np.fft.rfft(x[i:i + n] * w)) if i + n <= len(x) else np.zeros(n // 2 + 1) for i in t], 1); S = 20 * np.log10(S + 1e-9)
    f = f0 * (f1 / f0) ** (np.arange(H)[::-1] / (H - 1)); k = f * n / fs; a = np.floor(k).astype(int); d = (k - a)[:, None]; G = S[a] * (1 - d) + S[np.minimum(a + 1, S.shape[0] - 1)] * d
    top = np.percentile(G, 99.7); z = np.clip((G - top + rango) / rango, 0, 1); c = np.array([[0, 0, 0], [40, 10, 90], [150, 30, 110], [230, 90, 40], [252, 190, 40], [255, 255, 220]], float); y = z * 5; i = np.minimum(y.astype(int), 4); q = (y - i)[..., None]
    return Image.fromarray((c[i] * (1 - q) + c[i + 1] * q).astype(np.uint8))
if __name__ == '__main__':
    P = [(a, panel(lee(a))) for a in sys.argv[2:]]; I = Image.new('RGB', (1300, 320 * len(P))); d = ImageDraw.Draw(I)
    for i, (a, p) in enumerate(P):
        I.paste(p, (0, 320 * i + 18)); d.text((4, 320 * i + 3), a.split('/')[-1], fill='white')
        for f in (100, 200, 500, 1000, 2000, 5000, 10000): y = 320 * i + 18 + int(299 * (1 - np.log(f / 50.) / np.log(320.))); d.line((0, y, 10, y), fill='white'); d.text((12, y - 6), str(f), fill='white')
    I.save(sys.argv[1])
