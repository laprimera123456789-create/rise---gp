# junta los tramos de cada motor en un solo mp3 y escribe la tabla para el juego:  python3 arma.py [CAT…]
import sys, json, pickle, subprocess, numpy as np
from genera import CAT, SR
P = 2400
def ir(can):
    """lo que rodea al micrófono: afuera, el rebote en el asfalto y algunos rebotes lejanos; adentro, el hueco de la cabina"""
    rg = np.random.default_rng(5 + can); h = np.zeros(int(.11 * SR)); h[0] = 1.
    def eco(ms, g, lp):
        n = 160; k = np.exp(-np.arange(n) / (SR / (2 * np.pi * lp))); k /= k.sum(); i = int(ms / 1000 * SR); h[i:i + n] += g * k
    if can == 0:
        eco(1.9, .42, 4200.); eco(4.3, -.16, 3000.)
        for _ in range(26): t = 9 + 88 * rg.random() ** 1.4; eco(t, (1 if rg.random() < .5 else -1) * .17 * np.exp(-t / 42), 2400.)
    else:
        for f, t, g in ((165, 7., .10), (290, 5., .09), (520, 3.2, .07)): i = np.arange(int(.05 * SR)); h[:len(i)] += g * np.exp(-i / SR * 1000 / t) * np.sin(2 * np.pi * f * i / SR) * 2 * np.pi * f / SR * 6
        for _ in range(9): eco(.5 + 5 * rg.random(), (1 if rg.random() < .5 else -1) * .16 * rg.random(), 3600.)
    return h
def aire(a):  # la convolución es circular: el bucle sigue cerrando exacto
    for z in a:
        n = z['N']; Y = []
        for q, y in enumerate(z['y']): v = np.fft.irfft(np.fft.rfft(y.astype(float)) * np.fft.rfft(np.pad(IR[q], (0, max(0, n - len(IR[q]))))[:n]), n); Y.append(v / np.sqrt((v * v).mean()) * 10 ** (-17 / 20))
        z['y'] = Y
IR = [ir(0), ir(1)]
def arma(c, kb='160k', sal='snd'):
    a, e = pickle.load(open('mas_%s.pkl' % c, 'rb')); ti = CAT[c][1]; X = []; L = []; pico = max(max(np.abs(q['y'][0]).max(), np.abs(q['y'][1]).max()) for q in a); k = min(1., .97 / pico)
    for q in a:
        n = q['N']; nc = int(round(q['rpm'] * n / (60 * ti / 2 * SR))); assert n % 160 == 0; y = np.stack(q['y']) * k; i = np.arange(-P, n + P) % n; X.append(y[:, i]); L.append([nc, n, int(q['g'])])
    E = []
    for q in e:
        y = np.stack(q['y']); m = y.shape[1] // 160 * 160; y = y[:, :m]; z = np.zeros((2, P)); X += [z, y, z]; E.append(m)
    X = np.concatenate(X, 1).astype(np.float32).T; subprocess.run(['mkdir', '-p', sal]); f = '%s/m_%s.mp3' % (sal, c)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', kb, '-joint_stereo', '0', '-map_metadata', '-1', f], input=X.tobytes(), check=True)
    n = sum(1 for l in L if l[2]); on = [i for i in range(n)]; R = sorted(set(on[::2] + [on[-1]] + [n + 1, n + n - 2])); import os
    print(c, 'k %.2f' % k, '%.1f s' % (len(X) / SR), os.path.getsize(f) // 1024, 'KB', flush=True); return c, dict(t=ti, l=L, r=R, e=E, c=CO[c])
CO = {'cad': [.24, .11], 'jun': [.24, .15], 'sen': [.22, .24], 'f4': [.4, .35], 'freg': [.41, .27], 'f3': [.28, .28], 'f2': [.46, .36], 'fm': [.47, .29]}
if __name__ == '__main__':
    from multiprocessing import Pool
    C = sys.argv[1:] or list(CAT)
    with Pool(4) as p: D = dict(p.map(arma, C, 1))
    try: T = json.load(open('motd.json'))
    except Exception: T = {}
    T.update(D); json.dump(T, open('motd.json', 'w')); print(json.dumps(T, separators=(',', ':'))[:600])
