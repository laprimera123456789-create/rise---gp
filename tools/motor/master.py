# terminación de los tramos: graves inútiles afuera, ecualización, saturación (como un micrófono exigido) y volumen parejo.  Todo circular, así el bucle sigue cerrando
import pickle, sys, numpy as np
from genera import SR, CAT, TONO
from multiprocessing import Pool
def H(tipo, f, db, n, q=.7, fs=SR):  # respuesta de un filtro biquad en las frecuencias del bucle
    A = 10 ** (db / 40); w = 2 * np.pi * f / fs; c, s = np.cos(w), np.sin(w); z = np.exp(-2j * np.pi * np.arange(n // 2 + 1) / n)
    if tipo == 'pico': a = s / (2 * q); B, D = (1 + a * A, -2 * c, 1 - a * A), (1 + a / A, -2 * c, 1 - a / A)
    elif tipo == 'pasaalto': a = s / (2 * q); B, D = ((1 + c) / 2, -(1 + c), (1 + c) / 2), (1 + a, -2 * c, 1 - a)
    else:
        k = 2 * np.sqrt(A) * s / 2 * np.sqrt(2); g = 1 if tipo == 'bajo' else -1
        B = (A * ((A + 1) - g * (A - 1) * c + k), g * 2 * A * ((A - 1) - g * (A + 1) * c), A * ((A + 1) - g * (A - 1) * c - k)); D = ((A + 1) + g * (A - 1) * c + k, -g * 2 * ((A - 1) + g * (A + 1) * c), (A + 1) + g * (A - 1) * c - k)
    return (B[0] + B[1] * z + B[2] * z * z) / (D[0] + D[1] * z + D[2] * z * z)
def Kw(n):  # ponderación K
    z = np.exp(-2j * np.pi * np.arange(n // 2 + 1) / n); return (1.53512485958697 - 2.69169618940638 * z + 1.19839281085285 * z ** 2) / (1 - 1.69065929318241 * z + .73248077421585 * z ** 2) * (1 - 2 * z + z ** 2) / (1 - 1.99004745483398 * z + .99007225036621 * z ** 2)
def rm(x): return np.sqrt((x * x).mean())
def lufs(y, f0=0):
    n = len(y); Y = np.fft.rfft(y) * Kw(n)
    if f0: Y *= H('pasaalto', f0, 0, n) ** 2
    return -.691 + 10 * np.log10((np.fft.irfft(Y, n) ** 2).mean() + 1e-12)
def satura(y, crest, asim=.12):
    """tanh con sobremuestreo ×4 hasta llegar al factor de cresta pedido (dB)"""
    n = len(y); Y = np.fft.rfft(y / rm(y)); Z = np.zeros(2 * n + 1, complex); Z[:len(Y)] = Y; x = np.fft.irfft(Z, 4 * n) * 4; lo, hi = .02, 6.; 
    for _ in range(18):
        g = (lo * hi) ** .5; u = np.tanh(g * x + asim * (g * x) ** 2 / (1 + (g * x) ** 2)); u = u - u.mean(); cr = 20 * np.log10(np.abs(u).max() / rm(u))
        if cr > crest: lo = g
        else: hi = g
    U = np.fft.rfft(u)[:n // 2 + 1] / 4; f = np.arange(n // 2 + 1) * SR / n; U *= 1 / (1 + (f / 17500) ** 12); return np.fft.irfft(U, n), g
CR = dict(cad=9.5, jun=9.5, sen=9.5, f4=8., freg=8., f3=8.5, f2=8., fm=8.)
EQ = dict(TONO)
# balance buscado por bandas (dB sobre el total), sacado de grabaciones de motores reales cerca del micrófono: [afuera, cabina]
CB = np.array([95, 212, 424, 849, 1697, 3394, 6788, 13145.]); LB = [(60, 150), (150, 300), (300, 600), (600, 1200), (1200, 2400), (2400, 4800), (4800, 9600), (9600, 18000)]
META = {4: [[-14, -8, -6, -6, -7, -10, -15.5, -22], [-12, -6, -5, -6, -8, -12, -18, -26]], 2: [[-18, -11, -7, -6, -7, -7.5, -12, -19], [-14, -7.5, -5, -6, -8, -10.5, -16, -25]]}
SOPLO = {4: [-3.5, -3.5, -6.5, -8], 2: [-1.5, -1.5, -3.5, -5]}  # dB que baja el soplido, por frecuencia (20, 500, 1500 y 9000 Hz)
FZ = .8  # cuánto se acerca al balance buscado: el resto queda como lo da el motor
def bandas(S, n):
    f = np.arange(n // 2 + 1) * SR / n; P = np.abs(S) ** 2; T = P[(f > 60) & (f < 18000)].sum(); return np.array([10 * np.log10(P[(f >= a) & (f < b)].sum() / T + 1e-9) for a, b in LB])
def curva(g, n):  # ganancia suave en dB por banda → respuesta en frecuencia
    f = np.maximum(np.arange(n // 2 + 1) * SR / n, 20); x = np.log2(f); X = np.log2(CB); q = np.interp(x, X, g); e = np.linspace(x[1], x[-1], 400); v = np.interp(e, X, g); h = np.hanning(41); h /= h.sum(); v = np.convolve(np.pad(v, 20, 'edge'), h, 'valid'); return 10 ** (np.interp(x, e, v) / 20)
def maestro(c):
    a, e = pickle.load(open('ali_%s.pkl' % c, 'rb')); from arma import IR; o = []
    ti = CAT[c][1]; F = []; Bj = []
    # el soplido de los gases (lo que no se repite de un ciclo al otro) queda por debajo del tono: con todo el ruido de la simulación, por un parlante chico suena a aspiradora
    for z in a:
        n = z['N']; nc = int(round(z['rpm'] * n / (60 * ti / 2 * SR))); k = np.arange(n // 2 + 1); g = 10 ** (np.interp(np.log2(np.maximum(k * SR / n, 20)), np.log2([20, 500, 1500, 9000]), SOPLO[ti]) / 20); g[k % nc == 0] = 1
        z['y'] = [np.fft.irfft(np.fft.rfft(y.astype(float)) * g, n) for y in z['y']]
    for z in a: n = z['N']; F.append([np.fft.rfft(y.astype(float)) * np.fft.rfft(np.pad(IR[q], (0, max(0, n - len(IR[q]))))[:n]) * H('pasaalto', 68 if ti == 4 else 85, 0, n) for q, y in enumerate(z['y'])])
    # una sola ecualización por motor y por micrófono: el cambio natural de timbre entre regímenes se conserva
    G = [np.clip(FZ * (np.array(META[ti][q]) - np.mean([bandas(f[q], z['N']) for z, f in zip(a, F) if z['g'] and z['i'] > 0], 0)), -13, [2, 4, 9, 13, 13, 13, 13, 13]) for q in (0, 1)]  # abajo se sube poco: ahí solo hay retumbe
    for z, f in zip(a, F):
        n = z['N']; Y = []
        for q in (0, 1):
            S = f[q] * curva(G[q], n); fr = np.arange(n // 2 + 1) * SR / n; lo = 0.; tope = .36 if q == 0 else .42
            # ningún régimen queda retumbando: si los graves se llevan más de la cuenta, se bajan (en un parlante de celular ni se oyen y tapan el resto)
            while lo > -18:
                T = S * H('bajo', 430, lo, n) if lo else S; P = np.abs(T) ** 2
                if P[(fr > 40) & (fr < 330)].sum() / P[fr < 18000].sum() <= tope: break
                lo -= .5
            S = T; Bj.append(lo)
            u, g = satura(np.fft.irfft(S, n), CR[c] + (1.5 if not z['g'] else 0) + (0 if q == 0 else 1)); l = .5 * lufs(u) + .5 * lufs(u, 400); Y.append((u, l, np.abs(u).max(), g))
        o.append(Y)
    # el mismo volumen percibido para todos los tramos; el más picudo define hasta dónde se puede subir
    niv = min(-13.0, min(l + 20 * np.log10(.97 / p) for Y in o for _, l, p, _ in Y)); s = []
    for z, Y in zip(a, o): z['y'] = [(u * 10 ** ((niv - l) / 20)).astype(np.float32) for u, l, _, _ in Y]; s.append('%.1f' % Y[0][3])
    pickle.dump((a, e), open('mas_%s.pkl' % c, 'wb')); return c, niv, s + ['| eq'] + [' '.join('%.0f' % v for v in g) + ' /' for g in G] + ['| graves', ' '.join('%.0f' % v for v in Bj)]
if __name__ == '__main__':
    with Pool(4) as p:
        for c, n, s in p.map(maestro, sys.argv[1:] or list(CAT), 1): print(c, 'nivel %.1f' % n, 'empuje', ' '.join(s), flush=True)
