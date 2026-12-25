# fichas de los motores y armado de cada uno
import math, numpy as np
from sim import *

FS = 192000

def rueda(n, orden, inter):
    """fase de cada cilindro (rad): orden de encendido y ángulos de encendido en grados"""
    ph = np.zeros(n)
    for a, c in zip(inter, orden): ph[c] = -a * math.pi / 180
    return ph % (4 * math.pi)

def motor4(rpm, gas=1.0, seg=.5, asent=.15, seed=1, traza=0, pops=None, qf=None, **o):
    """simula un motor de 4 tiempos.  gas 1 = a fondo, 0 = pedal levantado con corte de combustible"""
    n = o['n']; w = 2 * math.pi * rpm / 60; dt = 1 / FS; T4 = 120 / rpm
    B = o['B']; St = o['S']; ll = o.get('biela', 1.75 * St); Ap = math.pi / 4 * B * B; Vd = Ap * St; rc = o['rc']; Vc = Vd / (rc - 1)
    net = Red(); tw = o.get('Tw', 800.); Te = o.get('Te', 1050. if gas > .3 else 620.)
    # admisión
    if o.get('boost'):
        pp = (o['boost'] * gas + (1 - gas) * o.get('vacio', .38)) * PA; pl = net.vol(1e-2, pp, o.get('Tad', 325.), 1.4, 1)
        for k in range(n): net.tubo(o['Lad'], o['Dad'], (2, pl), (4, k), dx=.0075, g=1.4, f=.025, T=o.get('Tad', 325.), Tw=340.); net.p[-1]['p0'] = pp
    else:
        si = net.sal('adm')
        for k in range(n): net.tubo(o['Lad'], o['Dad'], (3, 0), (4, k), dx=.0075, g=1.4, f=.025, T=305., Tw=330., sal=si, mar=1.0 if gas > .5 else o.get('mar', .035))
    # escape
    se = net.sal('esc'); L1 = o['L1']; var = o.get('varL', [0] * n); banc = o['banc']; nb = max(banc) + 1; col = [net.vol(o['Vcol'], PA, Te, 1.33) for _ in range(nb)]
    for k in range(n): net.tubo(L1 * (1 + var[k]), o['D1'], (1, k), (2, col[banc[k]]), T=Te, Tw=tw)
    if o.get('turbo'):
        vt = net.vol(o.get('Vt', 3e-4), PA, Te * .85, 1.33); s2 = o['At'] / nb
        for c in col: net.orif(c, vt, s2, .9)
        net.tubo(o['L3'], o['D3'], (2, vt), (3, 0), T=Te * .8, Tw=tw * .8, sal=se)
        if o.get('Awg'):
            sw = net.sal('wg')
            for c in col: vw = net.vol(6e-5, PA, Te * .9, 1.33); net.orif(c, vw, o['Awg'] / nb * (1.0 if gas > .3 else .15)); net.tubo(o['Lwg'], o['Dwg'], (2, vw), (3, 0), T=Te * .85, Tw=tw * .85, sal=sw)
    elif nb == 1: net.tubo(o['L3'], o['D3'], (2, col[0]), (3, 0), T=Te * .9, Tw=tw * .85, sal=se)
    elif o.get('Y'):
        vy = net.vol(o.get('Vy', 1.5e-4), PA, Te * .9, 1.33)
        for c in col: net.tubo(o['L2'], o['D2'], (2, c), (2, vy), T=Te * .9, Tw=tw * .9)
        net.tubo(o['L3'], o['D3'], (2, vy), (3, 0), T=Te * .85, Tw=tw * .85, sal=se)
    else:
        for c in col: net.tubo(o['L3'], o['D3'], (2, c), (3, 0), T=Te * .9, Tw=tw * .85, sal=se)
    PI, PD, r, m, E, Ac, Al, Ar, D, vol, ori = net.arma()
    nst = int(round((asent + seg) * FS)); nrec = int(round(seg * FS)); rg = np.random.default_rng(seed); nc = int((asent + seg) / T4) + 4
    cov = o.get('cov', .035); q = np.maximum(.2, 1 + cov * rg.standard_normal((n, nc))) * (1 + o.get('des', .042) * rg.standard_normal(n))[:, None]
    if qf is not None: q = qf(rg, n, nc)
    wj = o.get('jit', 1.6) * rg.standard_normal((n, nc)); qa = o.get('qa', 2.75e6) * o.get('eta', .93) * (1.0 if gas > .3 else o.get('q0', 0.0))
    cyl = (St / 2, ll, Ap, Vc, o.get('gc', 1.29), B, qa, -o.get('av', 24.), o.get('dur', 55.)); lv = o
    cam = (180. - lv['EVO'], 360. + lv['EVC'], 360. - lv['IVO'], 540. + lv['IVC'], lv['AeX'], lv['AeI'])
    out = np.zeros((2 * net.ns, nrec), np.float32); info = np.zeros(4); tra = np.zeros((nrec if traza else 0, 6), np.float32)
    corre4(nst, nrec, dt, w, PI, PD, r, m, E, Ac, Al, Ar, D, cyl, o['ph'], q, wj, cam, None, vol, ori, np.array(o.get('nz', (.10, .05, .15))), out, info, seed, tra, np.array(pops, float) if pops else np.zeros((0, 4)))
    cyc = seg / T4; pme = info[0] / (cyc * n * Vd); pot = info[0] / seg
    return dict(out=out, nom=net.nom, pmi=pme / 1e5, pot=pot / 745.7, ve=info[1] / (cyc * n * Vd * 1.177), pmax=info[2] / 1e5, celdas=len(r), tra=tra)

V6 = lambda a: rueda(6, [0, 3, 1, 4, 2, 5], [0, a, 240, 240 + a, 480, 480 + a])
M = {}
# F3: V6 3.4 atmosférico, unos 380 CV a 8000
M['v6'] = dict(n=6, B=.0985, S=.0744, rc=12.5, ph=V6(95), banc=[0, 0, 0, 1, 1, 1], Lad=.30, Dad=.050, L1=.52, D1=.044, varL=[0, .04, -.03, .02, -.02, .05], Vcol=1.2e-4, L2=.42, D2=.058, Y=1, L3=.55, D3=.076,
  EVO=62, EVC=28, IVO=28, IVC=62, AeX=2 * math.pi * .0325 * .0105 * .62, AeI=2 * math.pi * .039 * .0112 * .62)
# F2: V6 3.4 turbo, unos 620 CV a 8750
M['v6t'] = dict(n=6, B=.0985, S=.0744, rc=10.5, ph=V6(95), banc=[0, 0, 0, 1, 1, 1], boost=1.85, Lad=.20, Dad=.050, L1=.36, D1=.044, varL=[0, .06, -.04, .03, -.05, .05], Vcol=1.5e-4, turbo=1, At=1.15e-3, Vt=1.8e-4, L3=.95, D3=.088, Awg=1.2e-4, Lwg=.55, Dwg=.038,
  EVO=58, EVC=20, IVO=18, IVC=56, AeX=2 * math.pi * .0325 * .0105 * .62, AeI=2 * math.pi * .039 * .0112 * .62)
# Mundial: V6 1.6 turbo a 90 grados
M['v6h'] = dict(n=6, B=.080, S=.053, rc=15.5, ph=V6(90), banc=[0, 0, 0, 1, 1, 1], boost=2.5, Lad=.16, Dad=.042, L1=.30, D1=.036, varL=[0, .06, -.05, .03, -.04, .06], Vcol=1.2e-4, turbo=1, At=8.8e-4, Vt=1.8e-4, L3=1.0, D3=.092, Awg=1.4e-4, Lwg=.70, Dwg=.036, qa=2.35e6, av=18., dur=48.,
  EVO=56, EVC=18, IVO=18, IVC=50, AeX=2 * math.pi * .0265 * .0095 * .62, AeI=2 * math.pi * .032 * .010 * .62)
# F4: 1.4 turbo de 4 cilindros, 180 CV
M['i4'] = dict(n=4, B=.072, S=.084, rc=9.8, ph=rueda(4, [0, 2, 3, 1], [0, 180, 360, 540]), banc=[0, 0, 0, 0], boost=1.75, Lad=.30, Dad=.036, L1=.20, D1=.034, varL=[.25, -.1, -.1, .3], Vcol=1.4e-4, turbo=1, At=3.6e-4, Vt=1.5e-4, L3=1.35, D3=.062, Awg=4e-5, Lwg=.35, Dwg=.026,
  EVO=48, EVC=10, IVO=8, IVC=48, AeX=2 * math.pi * .0225 * .0080 * .60, AeI=2 * math.pi * .0265 * .0085 * .60)
# Regional: 1.6 turbo de 3 cilindros, 270 CV
M['i3t'] = dict(n=3, B=.0875, S=.0897, rc=10.5, ph=rueda(3, [0, 1, 2], [0, 240, 480]), banc=[0, 0, 0], boost=2.15, Lad=.26, Dad=.044, L1=.22, D1=.040, varL=[.15, -.1, .2], Vcol=1.4e-4, turbo=1, At=5.2e-4, Vt=1.5e-4, L3=1.25, D3=.070, Awg=7e-5, Lwg=.40, Dwg=.030,
  EVO=50, EVC=14, IVO=12, IVC=50, AeX=2 * math.pi * .030 * .0088 * .60, AeI=2 * math.pi * .034 * .0095 * .60)

def motor2(rpm, gas=1.0, seg=.5, asent=.25, seed=1, traza=0, qf=None, **o):
    """2 tiempos monocilíndrico"""
    w = 2 * math.pi * rpm / 60; dt = 1 / FS; B = o['B']; St = o['S']; ll = o.get('biela', 2.0 * St); Ap = math.pi / 4 * B * B; Vd = Ap * St; rr = St / 2
    x = lambda d: rr * (1 - math.cos(math.radians(d))) + ll - math.sqrt(ll * ll - (rr * math.sin(math.radians(d))) ** 2)
    Vc = (Vd * (1 - x(180 - o['esc'] / 2 + 0) / St * 0)) / (o['rc'] - 1); net = Red(); net.sal('esc'); net.sal('adm'); P = o['cano']
    net.tubo(P[-1][0], P, (1, 0), (3, 0), dx=.0085, T=o.get('Te', 780. if gas > .3 else 480.), Tw=o.get('Tw', 560.), sal=0, f=.035)
    net.tubo(o['Lad'], o['Dad'], (3, 0), (4, 0), dx=.0060, g=1.4, f=.03, T=305., Tw=330., sal=1)
    PI, PD, r, m, E, Ac, Al, Ar, D, vol, ori = net.arma(); nst = int(round((asent + seg) * FS)); nrec = int(round(seg * FS)); rg = np.random.default_rng(seed); nc = int((asent + seg) * rpm / 60) + 4
    q = np.maximum(.2, 1 + o.get('cov', .05) * rg.standard_normal(nc)); wj = o.get('jit', 2.0) * rg.standard_normal(nc)
    cyl = (rr, ll, Ap, Vc, 1.30, B, o.get('qa', 2.75e6) * o.get('eta', .85), -o.get('av', 18.), o.get('dur', 48.), Vd / (o.get('rcc', 1.36) - 1)); lum = (x(180 - o['esc'] / 2), o['we'], x(180 - o['tra'] / 2), o['wt'], o['lam'], o.get('Ymin', .30))
    out = np.zeros((4, nrec), np.float32); info = np.zeros(4); tra = np.zeros((nrec if traza else 0, 6), np.float32)
    corre2(nst, nrec, dt, w, PI, PD, r, m, E, Ac, Al, Ar, D, cyl, lum, 1.0 if gas > .5 else o.get('mar', .05), q, wj, np.array(o.get('nz', (.10, .05))), out, info, seed, tra)
    vu = seg * rpm / 60; return dict(out=out, nom=net.nom, pmi=info[0] / (vu * Vd) / 1e5, pot=info[0] / seg / 745.7, ve=info[1] / (vu * Vd * 1.177), pmax=info[2] / 1e5, celdas=len(r), enc=info[3], tra=tra)

mm = lambda L: [[a / 1000, b / 1000] for a, b in L]
# karts: 125 cc de unos 16000 (Senior), 125 cc de 14000 (Junior) y 60 cc (Cadete), todos con escape de expansión y silenciador
M['sen'] = dict(B=.054, S=.0545, rc=14., esc=196, tra=132, we=.046, wt=.105, lam=8.0e-4, Lad=.15, Dad=.030, cano=mm([[0, 41], [60, 42], [180, 46], [270, 68], [360, 98], [410, 112], [490, 112], [690, 23], [900, 23], [915, 58], [1090, 58], [1105, 26], [1160, 26]]))
M['jun'] = dict(B=.054, S=.0545, rc=13., esc=184, tra=128, we=.040, wt=.095, lam=7.0e-4, Lad=.17, Dad=.026, cano=mm([[0, 38], [60, 39], [240, 43], [340, 64], [440, 92], [500, 104], [580, 104], [780, 21], [1010, 21], [1025, 58], [1210, 58], [1225, 24], [1290, 24]]))
M['cad'] = dict(B=.042, S=.0434, rc=12., esc=172, tra=122, we=.029, wt=.066, lam=4.0e-4, Lad=.14, Dad=.0185, cano=mm([[0, 27], [60, 28], [260, 31], [370, 48], [480, 70], [560, 76], [660, 76], [840, 16], [1060, 16], [1075, 48], [1240, 48], [1255, 20], [1320, 20]]))
