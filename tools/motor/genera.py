# genera los tramos en bucle de un motor:  python3 genera.py CAT [fino]
import sys, json, time, numpy as np
from scipy import signal as sg
from mezcla import *
SR = 48000
CAT = dict(  # motor, tiempos, regímenes de cada capa, y cuántas de las primeras son de marcha lenta con carga chica
 cad=('cad', 2, [3400, 4300, 5400, 6800, 8500, 10600, 13200]), jun=('jun', 2, [3800, 4800, 6000, 7500, 9300, 11500, 14000]), sen=('sen', 2, [4200, 5200, 6500, 8100, 10100, 12600, 15600]),
 f4=('i4', 4, [2400, 3000, 3700, 4500, 5400, 6300]), freg=('i3t', 4, [2800, 3500, 4300, 5300, 6400, 7600]), f3=('v6', 4, [3600, 4300, 5100, 6000, 7000, 8000]), f2=('v6t', 4, [4000, 4800, 5700, 6700, 7700, 8750]), fm=('v6h', 4, [4500, 5600, 6900, 8400, 10200, 12400]))
def eq(x, tipo, f, db, q=.7, fs=SR):
    A = 10 ** (db / 40); w = 2 * math.pi * f / fs; c = math.cos(w); s = math.sin(w)
    if tipo == 'pico': a = s / (2 * q); b0, b1, b2, a0, a1, a2 = 1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A
    else:
        a = s / 2 * math.sqrt(2); k = 2 * math.sqrt(A) * a
        if tipo == 'bajo': b0, b1, b2, a0, a1, a2 = A * ((A + 1) - (A - 1) * c + k), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - k), (A + 1) + (A - 1) * c + k, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - k
        else: b0, b1, b2, a0, a1, a2 = A * ((A + 1) + (A - 1) * c + k), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - k), (A + 1) - (A - 1) * c + k, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - k
    return sg.lfilter(np.array([b0, b1, b2]) / a0, np.array([a0, a1, a2]) / a0, x)
def rms(x): return float(np.sqrt((x ** 2).mean()) + 1e-12)
def mec(n, rpm, tiem, ncil, rg, fs=FS):
    """ruido mecánico: golpes de válvulas, pistón y distribución, más el engrane"""
    T = 60 / rpm * (2 if tiem == 4 else 1); e = np.zeros(n); k = np.arange(int(n / fs / T) + 1); 
    for c in range(ncil * (2 if tiem == 4 else 2)):
        t = ((k + (c + .13 * math.sin(c * 5.1)) / (ncil * 2)) * T * fs).astype(int); t = t[t < n]; e[t] += (.7 + .3 * math.sin(c * 2.3)) * (1 + .25 * rg.standard_normal(len(t)))
    d = np.exp(-np.arange(int(.0022 * fs)) / (.00045 * fs)); en = sg.fftconvolve(e, d)[:n] + .06; b = banda(n, rg, 1700, 7500, fs, 2); t = np.arange(n) / fs; f = rpm / 60
    g = sum(a * np.sin(2 * math.pi * f * o * t + o) for a, o in ((.30, 17.5), (.22, 23), (.14, 35), (.10, 46))) if tiem == 4 else sum(a * np.sin(2 * math.pi * f * o * t + o) for a, o in ((.25, 11), (.3, 22), (.12, 33)))
    return b / b.std() * en / rms(en) + .5 * g
def carga(q0, prob):  # al soltar: la mayoría de los ciclos sin fuego y algunos sueltos, como en un motor real con corte
    return lambda rg, n, nc: np.where(rg.random((n, nc)) < prob, q0 * (.6 + .6 * rg.random((n, nc))), 0.0)
def mezcla(vk, tiem, r, rpm, gas, rg):
    o = r['out'].astype(float); nm = r['nom']; n = o.shape[1]; d = M[vk]; G = lambda k: o[2 * nm.index(k)] if k in nm else None; U = lambda k: o[2 * nm.index(k) + 1]
    es = G('esc'); De = d['cano'][-1][1] if tiem == 2 else d['D3']; j = chorro(U('esc'), De, rg); x = es + d.get('kj', .36) * rms(es) * j / rms(j)
    w = G('wg')
    if w is not None and gas > .3: jw = chorro(U('wg'), d['Dwg'], rg); x = x + d.get('kw', 1.0) * (w + .7 * rms(w) * jw / rms(jw))
    a = G('adm'); me = mec(n, rpm, tiem, d.get('n', 1), rg)
    if a is not None: ja = chorro(U('adm'), d['Dad'], rg, m=1.5); a = a + .35 * rms(a) * ja / rms(ja); a = a / rms(a)
    x = x / rms(x); f = baja(x + (.35 * a if a is not None else 0) * (1 if gas > .5 else .5) + d.get('kmf', .10) * me)
    # desde la cabina: la admisión y la mecánica cerca, el escape atrás y tapado por la carrocería
    b1, a1 = sg.butter(1, 2600 / (FS / 2)); xt = sg.lfilter(b1, a1, x); xt /= rms(xt); c = baja(.75 * xt + (.85 * a if a is not None else .25 * x) + d.get('kmd', .30) * me); return f, c
def dale(x, tono, db=-17.):
    for t in tono: x = eq(x, *t)
    x = x - x.mean(); x = x / rms(x) * 10 ** (db / 20); p = .92; y = np.tanh(x / p * .95) * p / math.tanh(.95) if np.abs(x).max() > .5 else x; return y
def tramo(vk, tiem, rpm, gas, dur, seed, lento=False):
    """un bucle exacto: cantidad entera de ciclos en cantidad entera de muestras, con el final cosido sobre el principio"""
    nc = max(8, int(round(dur * rpm / (60 * tiem / 2)))); N = 160 * int(round(nc * 60 * tiem / 2 / rpm * SR / 160)); rpm = nc * 60 * tiem / 2 * SR / N; T = N / SR / nc; nx = max(3, int(math.ceil(.05 / T))); d = M[vk]; k = {}
    if gas < .5:
        if tiem == 4: k = dict(qf=(lambda rg, n, m: np.maximum(.25, 1 + .16 * rg.standard_normal((n, m)))) if lento else carga(.9, d.get('pf', .16)), q0=1.0, vacio=.42 if lento else .36, mar=.010 if lento else .004, av=d.get('av', 24.) - (6 if lento else 14))
        else: k = dict(mar=.020 if lento else .009, cov=.14, jit=4.)
    as_ = max(10, int(math.ceil((.22 if tiem == 2 else .14) / T))) * T; f = motor2 if tiem == 2 else motor4; ex = .02
    r = f(rpm, gas, seg=(nc + nx) * T + ex, asent=as_, seed=seed, **{**d, **k}); rg = np.random.default_rng(seed + 99); L = mezcla(vk, tiem, r, rpm, gas, rg); Y = []
    for x in L:
        m = int(round(nx * T * SR)); y = x[:N].copy(); s = np.linspace(0, 1, m); y[:m] = x[N:N + m] * (1 - s) + y[:m] * s; Y.append(y)
    return rpm, N, Y, r
TONO = dict(  # ecualización final por motor: [afuera, cabina]
 cad=([('bajo', 260, 5), ('alto', 5200, -7)], [('bajo', 260, 3), ('alto', 4200, -7)]), jun=([('bajo', 260, 5), ('alto', 5000, -7)], [('bajo', 260, 3), ('alto', 4200, -7)]), sen=([('bajo', 280, 5), ('alto', 5200, -6)], [('bajo', 280, 3), ('alto', 4400, -7)]),
 f4=([('bajo', 220, 3), ('alto', 4500, 5)], [('bajo', 220, 3)]), freg=([('bajo', 220, 3), ('alto', 4500, 4)], [('bajo', 220, 3)]), f3=([('bajo', 300, 4), ('alto', 6000, -2)], [('bajo', 300, 3), ('alto', 5000, -3)]), f2=([('bajo', 300, 4), ('alto', 4500, 4)], [('bajo', 300, 3)]), fm=([('bajo', 350, 4), ('alto', 4500, 3)], [('bajo', 350, 3)]))
def uno(a):
    cat, i, g = a; vk, ti, L = CAT[cat]; t = time.time(); lento = i < 2; du = 2.2 if i == 0 else (1.15 if g else .85); rp, N, Y, r = tramo(vk, ti, L[i], g, du, 7 + i * 3 + int(g) * 50, lento)
    Y = [(y / rms(y)).astype(np.float32) for y in Y]  # la ecualización y el volumen van en master.py
    return dict(cat=cat, i=i, g=g, rpm=rp, N=N, y=Y, pot=r['pot'], enc=r.get('enc', 1), t=time.time() - t)
def estallido(a):
    """explosión en el escape al soltar o al cambiar de marcha: el caño real resuena con ella"""
    cat, j = a; vk, ti, L = CAT[cat]; d = M[vk]; rg = np.random.default_rng(300 + j); as_ = .02; k = dict(qf=carga(0, 0), q0=0.0, vacio=.95, mar=.004)
    # el motor casi quieto: así se oye solo la explosión en los caños, sin restar dos corridas (que dejaba picos falsos)
    p = [[as_ + .004 + (.026 + .021 * j) * q + .006 * rg.random(), .0010 + .0008 * rg.random(), (24 + 20 * rg.random()) * (1 if q == 0 else .6), 0 if not d.get('boost') else 1 + (q % 2)] for q in range(1 + j % 3)]
    r = motor4(60, 0.0, seg=.30, asent=as_, seed=40 + j, pops=p, **{**d, **k}); ie = 2 * r['nom'].index('esc'); e = r['out'][ie].astype(float); u = r['out'][ie + 1].astype(float); c = chorro(u, d['D3'], rg, m=3)
    en = sg.lfilter(*sg.butter(1, 90 / (FS / 2)), np.abs(e)); x = e + .45 * c / rms(c) * en; Y = []
    b1, a1 = sg.butter(1, 2200 / (FS / 2))
    for q, v in enumerate((x, sg.lfilter(b1, a1, x))):
        v = baja(v)
        for t in TONO[cat][q]: v = eq(v, *t)
        v = v / np.abs(v).max() * 1.6; v = np.tanh(v) / math.tanh(1.6) * .9; m = len(v); v *= np.minimum(1, (m - np.arange(m)) / (.09 * SR)); Y.append(v.astype(np.float32))
    return dict(cat=cat, j=j, y=Y)
if __name__ == '__main__':
    import pickle
    from multiprocessing import Pool
    C = sys.argv[1:] or list(CAT); T = [(c, i, g) for c in C for g in (1.0, 0.0) for i in range(len(CAT[c][2]))]; T.sort(key=lambda a: (a[1] > 0, CAT[a[0]][1] == 2)); t = time.time()
    with Pool(4) as p:
        R = p.map(uno, T, 1); pickle.dump(R, open('crudo_%s.pkl' % '_'.join(C), 'wb')); print('bucles %.0f s' % (time.time() - t), flush=True); P = p.map(estallido, [(c, j) for c in C if CAT[c][1] == 4 for j in range(4)], 1)
    for c in C:
        a = sorted([q for q in R if q['cat'] == c], key=lambda q: (-q['g'], q['i'])); pickle.dump((a, [q for q in P if q['cat'] == c]), open('sal_%s.pkl' % c, 'wb'))
        print(c, ' | '.join('%d%s %.0fCV e%.2f p%.2f' % (q['rpm'], '' if q['g'] else 'x', q['pot'], q['enc'], np.abs(q['y'][0]).max()) for q in a), flush=True)
    print('total %.0f s' % (time.time() - t))
