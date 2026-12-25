# de las presiones simuladas a lo que oye el micrófono: escape + chorro + admisión + mecánica, y pasaje a 48 kHz
import numpy as np, math
from scipy import signal as sg
from motores import *
def banda(n, rg, f1, f2, fs=FS, orden=1):
    b, a = sg.butter(orden, [f1 / (fs / 2), f2 / (fs / 2)], 'band'); return sg.lfilter(b, a, rg.standard_normal(n + 4000))[4000:]
def chorro(u, D, rg, fs=FS, m=2.2, piso=.12):
    """ruido de turbulencia en la boca: sube con la velocidad de salida; el centro del espectro va con u/D"""
    a = np.abs(u); um = a.mean() + 1e-6; e = (a / um) ** m + piso; fp = np.clip(.22 * um / D, 500, 3500); n = banda(len(u), rg, fp * .35, min(fp * 4.5, 16000), fs); return n / n.std() * e / np.sqrt((e ** 2).mean()) * um ** 2
def baja(x, fs=FS):
    y = sg.resample_poly(x, 1, fs // 48000); return y
def disparo(vk, rpm, gas, seg=.35, seed=1, **k):
    d = M[vk]; f = motor2 if 'esc' in d else motor4; r = f(rpm, gas, seg=seg, seed=seed, **{**d, **k}); return r
if __name__ == '__main__':
    import sys
    from orden import bandas, ver
    for vk, rpm in [('sen', 14000), ('sen', 9000), ('i4', 6000), ('i3t', 7000), ('v6', 8000), ('v6t', 8500), ('v6h', 11500)]:
        r = disparo(vk, rpm, 1.0, .5); o = r['out']; fc = rpm / 60 / (1 if vk in ('sen', 'jun', 'cad') else 2); t = np.arange(0, int(.5 * 48000), 512); t = t[t < .49 * 48000]
        for i, nm in enumerate(r['nom']): x = baja(o[2 * i].astype(float)); ver('%s %d %s' % (vk, rpm, nm), bandas(x, 48000, t, np.full(len(t), fc), 1, 12))
