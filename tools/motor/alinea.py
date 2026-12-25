# corre cada tramo dentro de su bucle para que los vecinos queden en fase (el viaje de la onda por el caño tarda siempre lo mismo, no lo mismo en grados)
import pickle, sys, numpy as np
from genera import SR, CAT
from multiprocessing import Pool
def ang(z, T, m, P, can=0):  # m ciclos, P puntos por ciclo
    y = z['y'][can]; t = np.arange(m * P) / P * T * SR * 1.0; return np.interp(t % z['N'], np.arange(z['N'] + 1), np.append(y, y[0]))
def haz(c):
    a, e = pickle.load(open('sal_%s.pkl' % c, 'rb')); n = len(a) // 2; ti = CAT[c][1]; P = 4096; m = 24; A = []
    for z in a:
        T = 60 * ti / 2 / z['rpm']; v = ang(z, T, m, P); v = v - v.mean(); A.append(v / np.sqrt((v * v).mean()))
    F = [np.fft.rfft(v) for v in A]; g = [0.] * (2 * n); M = m * P; tol = P // (1 if ti == 2 else 2); re = []
    def xc(i, j):  # correlación de i corrido con j ya corrido
        k = np.arange(M // 2 + 1); q = np.fft.irfft(F[i].conj() * F[j] * np.exp(-2j * np.pi * k * g[j] / M)) / M; return q
    base = [None] * (2 * n)
    for i in range(2 * n):
        if i == 0: continue
        s = 0
        if i % n: s = s + xc(i, i - 1)
        if i >= n: s = s + (.6 if i % n else 1) * xc(i, i - n)
        q = np.concatenate([s[-tol:], s[:tol]]); d = int(q.argmax()) - tol; g[i] = d  # correr i en +d puntos
    for i, z in enumerate(a):
        k = int(round(g[i] / P * 60 * ti / 2 / z['rpm'] * SR)); z['y'] = [np.roll(y, k) for y in z['y']]; z['cor'] = k
    B = []
    for z in a:
        T = 60 * ti / 2 / z['rpm']; v = ang(z, T, m, P); v = v - v.mean(); B.append(v / np.sqrt((v * v).mean()))
    r = [float((B[i] * B[i + 1]).mean()) for i in list(range(n - 1)) + list(range(n, 2 * n - 1))]; q = [float((B[i] * B[i + n]).mean()) for i in range(n)]
    pickle.dump((a, e), open('ali_%s.pkl' % c, 'wb')); return c, r, q, [z['cor'] for z in a]
if __name__ == '__main__':
    with Pool(4) as p:
        for c, r, q, g in p.map(haz, sys.argv[1:] or list(CAT), 1): print(c, 'vecinos', ' '.join('%.2f' % v for v in r), '| carga', ' '.join('%.2f' % v for v in q), '| corrimiento ms', ' '.join('%.1f' % (v / 48) for v in g))
