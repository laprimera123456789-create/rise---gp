# imita la voz del juego sin navegador: acelera de ralentí al corte y suelta.  python3 barre.py SALIDA.png CAT…   (también deja los wav en g/)
import sys, pickle, numpy as np, json, wave
from genera import SR, CAT
from arma import aire, CO
from espe import panel
from PIL import Image, ImageDraw
def voz(a, ti, rpm, load, can=0, c=(.4, .3)):
    n = len(a) // 2; T = 60 * ti / 2; ph = np.cumsum(rpm / T) / SR; out = np.zeros(len(rpm)); lr = np.log(rpm); r = np.clip((rpm - a[0]['rpm']) / (a[n - 1]['rpm'] - a[0]['rpm']), 0, 1.05); q = np.clip((load - .05) / .65, 0, 1); q = q * q * (3 - 2 * q) * np.pi / 2
    for g in (0, 1):
        L = [np.log(z['rpm']) for z in a[g * n:(g + 1) * n]]; i = np.clip(np.searchsorted(L, lr) - 1, 0, n - 2); L = np.array(L); f = np.clip(((lr - L[i]) / (L[i + 1] - L[i]) - .12) / .76, 0, 1) * np.pi / 2; k = 1 / np.sqrt(1 + 2 * c[g] * np.cos(f) * np.sin(f)); niv = np.sin(q) * (.42 + .58 * r ** .7) if g == 0 else np.cos(q) * (.3 + .22 * r)
        for j in range(n):
            w = np.where(i == j, np.cos(f), np.where(i + 1 == j, np.sin(f), 0)) * k * niv
            if w.max() < 1e-4: continue
            z = a[g * n + j]; y = z['y'][can]; nc = z['rpm'] * z['N'] / (T * SR); x = (ph / nc % 1) * z['N']; out += w * np.interp(x, np.arange(z['N'] + 1), np.append(y, y[0]))
    return out
if __name__ == '__main__':
    P = []
    for c in sys.argv[2:]:
        c, _, can = c.partition('.'); a, _ = pickle.load(open('mas_%s.pkl' % c, 'rb')); ti = CAT[c][1]; n = len(a) // 2; r0, r1 = a[0]['rpm'], a[n - 1]['rpm']; t1 = np.linspace(0, 1, int(5 * SR)); t2 = np.linspace(0, 1, int(2.5 * SR)); rpm = np.concatenate([r0 + (r1 - r0) * t1, r1 + (r0 * 1.2 - r1) * t2]); load = np.concatenate([np.ones(len(t1)), np.maximum(0, 1 - t2 * 2.5 / .15)])
        y = voz(a, ti, rpm, load, int(can or 0), CO[c]); P.append((c + (' cabina' if can else ' afuera'), panel(y, n=4096))); w = wave.open('g/barre_%s%s.wav' % (c, can), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    I = Image.new('RGB', (1300, 320 * len(P))); d = ImageDraw.Draw(I)
    for i, (a, p) in enumerate(P):
        I.paste(p, (0, 320 * i + 18)); d.text((4, 320 * i + 3), a, fill='white')
        for f in (100, 200, 500, 1000, 2000, 5000, 10000): y = 320 * i + 18 + int(299 * (1 - np.log(f / 50.) / np.log(320.))); d.line((0, y, 10, y), fill='white'); d.text((12, y - 6), str(f), fill='white')
    I.save(sys.argv[1])
