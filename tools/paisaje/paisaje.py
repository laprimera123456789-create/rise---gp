# paso 4: entorno real de cada circuito, armado fuera de línea:  python3 paisaje.py ID [ID…]  ->  ../../hor/ID.bin, ID_c.webp, ID_f.webp
# Fuentes: Copernicus DEM (relieve), ESA WorldCover (bosques, agua, ciudad), Sentinel-2 (color) y Overture/OSM (edificios).
# Coordenadas del juego: metros, x = este, z = sur, el (0,0) local de cada pista. La pista es plana: el relieve arranca en 0 al borde y
# llega al real a unos 300 m, medido contra la altura real del tramo de pista más cercano.
import numpy as np, json, sys, time, math, struct, os
from scipy import ndimage as nd
from scipy.spatial import Delaunay
from numba import njit, prange
from PIL import Image
D0 = os.path.dirname(os.path.abspath(__file__)) + '/'; OUT = os.path.normpath(D0 + '../../hor') + '/'; os.makedirs(OUT, exist_ok=True)
HF, CE, N = 6000., 10., 1200; R1 = 5500.; RT = 7.4e6   # semilado del recorte, celda, celdas; radio de la malla; radio terrestre con refracción
g = lambda a, s: nd.gaussian_filter(a.astype(np.float32), s)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def bil(A, x, z, half, cell):
    n = A.shape[-1]; fx = np.clip((x + half) / cell - .5, 0, n - 1.001); fz = np.clip((z + half) / cell - .5, 0, n - 1.001); i = fx.astype(int); j = fz.astype(int); a = fx - i; b = fz - j
    return A[..., j, i] * (1 - a) * (1 - b) + A[..., j, i + 1] * a * (1 - b) + A[..., j + 1, i] * (1 - a) * b + A[..., j + 1, i + 1] * a * b
def cel(x, z): return np.clip(((np.asarray(z) + HF) / CE).astype(int), 0, N - 1), np.clip(((np.asarray(x) + HF) / CE).astype(int), 0, N - 1)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-6), 1 / 2.4) - .055)

@njit(cache=False, parallel=True)
def horizontes(S, ex, ez, ey, NA, rs):
    """desde cada punto de vista, el ángulo más alto del terreno hasta cada radio (tangente), por rumbo"""
    nv, nr = len(ex), len(rs); O = np.zeros((nv, NA, nr), np.float32); n = S.shape[0]
    for v in prange(nv):
        for a in range(NA):
            sa, ca = math.sin(a / NA * 2 * math.pi), math.cos(a / NA * 2 * math.pi); m = -9.
            for k in range(nr):
                x = ex[v] + ca * rs[k]; z = ez[v] + sa * rs[k]; i = int((x + HF) / CE); j = int((z + HF) / CE)
                if 0 <= i < n and 0 <= j < n:
                    t = (S[j, i] - ey[v]) / rs[k]
                    if t > m: m = t
                O[v, a, k] = m
    return O
@njit(cache=False)
def ve(O, ex, ez, ey, NA, rs, x, z, y, mg):
    """fracción de puntos de vista que ven cada punto (x,y,z)"""
    r = np.zeros(len(x), np.float32); nr = len(rs)
    for p in range(len(x)):
        c = 0
        for v in range(len(ex)):
            dx, dz = x[p] - ex[v], z[p] - ez[v]; d = math.hypot(dx, dz)
            if d < 15: c += 1; continue
            a = int((math.atan2(dz, dx) / (2 * math.pi) % 1.) * NA) % NA; k = np.searchsorted(rs, d - 22) - 1
            if k < 0 or (y[p] - ey[v]) / d >= O[v, a, min(k, nr - 1)] - mg: c += 1
        r[p] = c / len(ex)
    return r
@njit(cache=False)
def edif_ven(O, ex, ez, ey, NA, rs, B, y0):
    """superficie aparente que cada edificio deja ver desde la pista, con los de adelante tapando a los de atrás"""
    n = len(B); sc = np.zeros(n, np.float64); NB = 2048; nr = len(rs)
    for v in range(len(ex)):
        d = np.empty(n)
        for i in range(n): d[i] = math.hypot(B[i, 0] - ex[v], B[i, 1] - ez[v])
        o = np.argsort(d); hz = np.full(NB, -9.)
        for q in range(n):
            i = o[q]; di = max(d[i], 6.); w = .5 * (B[i, 2] + B[i, 3]) * .8; top = (y0[i] + B[i, 5] - ey[v]) / di
            if top < -.5: continue
            a0 = math.atan2(B[i, 1] - ez[v], B[i, 0] - ex[v]) / (2 * math.pi) % 1.; hw = min(.2, math.atan2(w * .5, di) / (2 * math.pi)); k = np.searchsorted(rs, di - 22) - 1
            b0, b1 = int(math.floor((a0 - hw) * NB)), int(math.ceil((a0 + hw) * NB)); s = 0.; frac = min(1., 2 * hw * NB / max(1, b1 - b0))
            for b in range(b0, b1):
                bb = b % NB; te = O[v, int(bb / NB * NA) % NA, k] if k >= 0 else -9.; lo = max(hz[bb], te, (y0[i] - ey[v]) / di)
                if top > lo: s += (top - lo)
                if top > hz[bb] and frac > .6: hz[bb] = top
            sc[i] += s * frac / NB
    return sc

def salto(D, F, mal):
    """cuánto sube el modelo de elevación al entrar a un bosque: perfil perpendicular al borde, sin la pendiente de afuera"""
    F2 = nd.binary_opening(nd.binary_closing(F, iterations=1), iterations=2); sd = g(nd.distance_transform_edt(F2) - nd.distance_transform_edt(~F2), 1.5); gz, gx = np.gradient(sd); m = np.hypot(gx, gz) + 1e-6
    b = F2 & ~nd.binary_erosion(F2) & (nd.uniform_filter(mal.astype(np.float32), 21) < .02); b[:20] = b[-20:] = 0; b[:, :20] = b[:, -20:] = 0; J, I = np.nonzero(b); k = np.random.default_rng(1).permutation(len(J))[:20000]; J, I = J[k], I[k]
    if len(J) < 100: return 3.
    nx, nz = gx[J, I] / m[J, I], gz[J, I] / m[J, I]; P = lambda s, A=D: nd.map_coordinates(A, [J + nz * s, I + nx * s], order=1, mode='nearest'); f = F2.astype(np.float32); ok = (P(6, f) > .95) & (P(10, f) > .95) & (P(-5, f) < .05) & (P(-10, f) < .05)
    if ok.sum() < 150: return 3.
    q = lambda s: ((P(s - 1) + P(s + 1)) / 2)[ok]; return float(np.clip(np.median(q(6) - q(-6) - .6 * (q(-6) - q(-16)) - .6 * (q(16) - q(6))), 0, 21))

def tin(S, tol, d, ctr, rad, tope, libre):
    """malla de triángulos que sigue la superficie S: agrega puntos donde más se aparta, hasta cumplir la tolerancia o llegar al tope"""
    P = []; cx, cz = ctr
    for r in np.concatenate([np.arange(0, rad + 420, 150.), np.geomspace(rad + 600, R1, 9)]):
        n = max(1, int(2 * math.pi * r / (150. if r < rad + 420 else max(260, r * .28)))) if r else 1
        a = np.arange(n) / n * 2 * math.pi + r * .37; P.append(np.stack([cx + np.cos(a) * r, cz + np.sin(a) * r], 1))
    a = np.arange(110) / 110 * 2 * math.pi; P[-1] = np.stack([cx + np.cos(a) * R1, cz + np.sin(a) * R1], 1); P = np.concatenate(P)
    P = P[(np.abs(P) < HF - 12).all(1)]; J, I = np.mgrid[0:N, 0:N]; X = (I + .5) * CE - HF; Z = (J + .5) * CE - HF; rr = np.hypot(X - cx, Z - cz)
    m = (rr < R1 - 20) & ((d < 1600) | (((I + J) % 2 == 0) & (d < 2600)) | ((I % 2 == 0) & (J % 2 == 0))); QX = X[m]; QZ = Z[m]; QS = S[m]; QT = tol[m]; Q = np.stack([QX, QZ], 1)
    for it in range(40):
        T = Delaunay(P); y = bil(S, P[:, 0], P[:, 1], HF, CE); s = T.find_simplex(Q); ok = s >= 0; tr = T.transform[s]; b = np.einsum('ijk,ik->ij', tr[:, :2], Q - tr[:, 2]); b = np.column_stack([b, 1 - b.sum(1)]); v = T.simplices[s]
        e = np.where(ok, np.abs((b * y[v]).sum(1) - QS) / QT, 0); o = np.lexsort((-e, s)); f = o[np.concatenate([[True], s[o][1:] != s[o][:-1]])]; f = f[e[f] > 1]
        e99 = float(np.percentile(e[ok], 99))
        if len(f) == 0 or len(P) >= tope: break
        k = min(len(f), tope - len(P), max(200, len(P) // 2)); f = f[np.argsort(-e[f])[:k]]; P = np.concatenate([P, Q[f]])
    # la malla no puede asomar por encima del asfalto en ningún punto ocupado por la pista
    for _ in range(9):
        T = Delaunay(P); y = bil(S, P[:, 0], P[:, 1], HF, CE); s = T.find_simplex(libre); tr = T.transform[s]; b = np.einsum('ijk,ik->ij', tr[:, :2], libre - tr[:, 2]); b = np.column_stack([b, 1 - b.sum(1)]); v = T.simplices[s]; e = (b * y[v]).sum(1); f = np.nonzero(np.abs(e) > .03)[0]
        if len(f) == 0 or _ == 8: break
        o = f[np.argsort(-np.abs(e[f]))]; o = o[np.unique(s[o], return_index=True)[1]]; P = np.concatenate([P, libre[o]])
    sob = float(e.max()); T = T.simplices
    a = P[T]; ar = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]); T = np.where((ar > 0)[:, None], T[:, ::-1], T); T = T[np.abs(ar) > 2]
    return P, y, T, e99, it, sob

def tira(z, ctr, ref, gan):
    """las montañas de 5,5 a 94 km, vistas desde la pista: una tira de 360° con color, orientación de la ladera, distancia y silueta"""
    NA = 8192; rs = [R1 - 60]
    while rs[-1] < 94000: rs.append(rs[-1] + max(50, rs[-1] * .006))
    rs = np.array(rs); a = np.arange(NA) / NA * 2 * math.pi; ca, sa = np.cos(a), np.sin(a); DF = np.nan_to_num(z['demF'].astype(np.float32)); half = 96000.; X = ctr[0] + np.outer(ca, rs); Z = ctr[1] + np.outer(sa, rs)
    y = bil(DF, X, Z, half, 120.); t = np.degrees(np.arctan((y - ref - 3 - rs ** 2 / (2 * RT)) / rs)); cm = np.maximum.accumulate(t, 1); e1 = float(cm[:, -1].max()) + .25; e0 = -1.1; H = min(200, int(math.ceil((e1 - e0) * 4096 / 360))); H += H % 2; e1 = e0 + H * 360 / 4096
    el = e1 - (np.arange(2 * H) + .5) / (2 * H) * (e1 - e0); K = np.zeros((2 * H, NA), np.int32)
    for j in range(NA): K[:, j] = np.searchsorted(cm[j], el)
    M = K < len(rs); k = np.minimum(K, len(rs) - 1); jj = np.broadcast_to(np.arange(NA), K.shape); hx, hz, hd, hy = X[jj, k], Z[jj, k], rs[k], y[jj, k]
    s2 = z['s2F'].astype(np.float32) / 1e4; w2 = z['wcF']; col = bil(s2, hx, hz, 40000., 80.); dentro = (np.abs(hx) < 39500) & (np.abs(hz) < 39500)
    # más allá de los 40 km no hay foto: color medio de la zona según la altura, roca arriba y nieve donde corresponde
    J, I = np.mgrid[0:1000, 0:1000]; yF = bil(DF, (I + .5) * 80. - 40000, (J + .5) * 80. - 40000, half, 120.); bn = np.clip((yF / 150).astype(int), 0, 39); tie = w2 != 80; lut = np.zeros((40, 3)); last = np.array([.05, .06, .04]); roca = np.array([.13, .125, .12]); nieve = np.array([.62, .64, .68]); lat = abs(LA)
    ln = 2650 if 42 < lat < 49 else 4600 if lat < 25 else 3000
    for b in range(40):
        q = tie & (bn == b); c = s2[:, q].mean(1) if q.sum() > 60 else None
        if c is not None: last = c
        elif b * 150 > 1500: last = last * .6 + roca * .4
        lut[b] = last * (1 - ss(ln - 200, ln + 300, b * 150)) + nieve * ss(ln - 200, ln + 300, b * 150)
    col = np.where(dentro, col, lut[np.clip((hy / 150).astype(int), 0, 39)].transpose(2, 0, 1))
    gx = nd.gaussian_filter(DF, .8); gzv, gxv = np.gradient(gx, 120.); nx, nz = -bil(gxv, hx, hz, half, 120.), -bil(gzv, hx, hz, half, 120.); l = np.sqrt(nx * nx + nz * nz + 1); nx, nz = nx / l * 1.0, nz / l * 1.0
    m = M.astype(np.float32); r2 = lambda A: A.reshape(H, 2, NA // 2, 2).mean((1, 3)); mk = r2(m); w = np.maximum(mk, 1e-3); C = np.stack([r2(col[i] * m) / w for i in range(3)]); dv = np.log(np.maximum(hd, R1) / R1) / math.log(94000 / R1)
    DA = np.stack([r2(nx * m) / w * .5 + .5, r2(nz * m) / w * .5 + .5, r2(dv * m) / w])
    vac = mk < .02; ix = nd.distance_transform_edt(vac, return_distances=False, return_indices=True); C = C[:, ix[0], ix[1]]; DA = DA[:, ix[0], ix[1]]
    im = np.concatenate([srgb(np.clip(C * gan, 0, 1)).transpose(1, 2, 0), DA.transpose(1, 2, 0), np.repeat(mk[..., None], 3, 2)], 0)
    # luces de pueblos lejanos que se ven desde la pista
    wj, wi = np.nonzero(w2 == 50); px, pz = (wi + .5) * 80. - 40000, (wj + .5) * 80. - 40000; dx, dz = px - ctr[0], pz - ctr[1]; d = np.hypot(dx, dz); q = (d > R1) & (d < 38000); px, pz, dx, dz, d = px[q], pz[q], dx[q], dz[q], d[q]; aj = ((np.arctan2(dz, dx) / (2 * math.pi) % 1) * NA).astype(int) % NA; kk = np.clip(np.searchsorted(rs, d - 250) - 1, 0, len(rs) - 1)
    te = np.degrees(np.arctan((bil(DF, px, pz, half, 120.) + 9 - ref - 3 - d * d / (2 * RT)) / d)); v = te > cm[aj, kk] - .01; return im, H, e0, e1, np.stack([np.arctan2(dz, dx), te, d], 1)[v], cm[:, -1]

PAL = {  # muros (mitad de arriba de cada lista) y techos típicos de cada región; el techo real sale de la foto satelital cuando el edificio es grande
 'medit': ([0xf0e4cc, 0xe9d3ae, 0xf3ede2, 0xe8c4a2, 0xeadcc4, 0xe0cfb4, 0xdfae8a, 0xf1e8da], [0xa65f42, 0xb06c4c, 0x9a5a40, 0xa8745a]),
 'centro': ([0xe9e5dc, 0xdcd5c8, 0xcfc6b6, 0xf0ebe2, 0xc2ae98, 0xd8cdb8, 0xb58a78, 0xe0dcd3], [0x5b4a45, 0x7a4a3c, 0x4b4d52, 0x8a5544]),
 'desierto': ([0xe6dcc8, 0xd8c8aa, 0xf0ebe0, 0xcbb896, 0xe0d6c4, 0xd2c3a8, 0xc9c6c0, 0xb9b4aa], [0xcfc4ae, 0xd9d2c2, 0xbfb6a4, 0xc6bfb0]),
 'torres': ([0xb4bcc4, 0xc9cdd1, 0x8f9aa6, 0xdad8d2, 0xa8a59e, 0xc4bcae, 0x7f8b98, 0xe4e3df], [0x8d9094, 0xa3a5a8, 0x77797d, 0xb0aeaa]),
 'tropico': ([0xe4ddd0, 0xd8cdbb, 0xc7c3ba, 0xebe6dc, 0xcdb79a, 0xb9b8b4, 0xd3a988, 0xdfe0dd], [0x8f5a45, 0x9c8f82, 0x7d8085, 0xa77560]),
 'japon': ([0xdcd8cf, 0xc8c3b8, 0xe9e6df, 0xb8b2a6, 0xd0c4b0, 0xa9a69f, 0xc2b7a4, 0xdfdcd6], [0x4a4d54, 0x5c5f66, 0x3f4650, 0x6d5a50])}
REG = dict(spa='centro', zandvoort='centro', spielberg='centro', hockenheim='centro', silverstone='centro', genk='centro', mulsen='centro', kristianstad='centro', mogyorod='centro', suzuka='japon', shanghai='torres', melbourne='torres', montreal='torres', austin='torres', miami='torres', vegas='torres', singapur='torres', baku='desierto', lusail='desierto', abudhabi='desierto', sepang='tropico', interlagos='tropico', mexico='tropico', baires='tropico')
ARIDO = {'zuera', 'zuerac', 'madrid', 'lusail', 'abudhabi', 'vegas', 'baku', 'ricard', 'valencia', 'laconca', 'austin', 'montmelo', 'zandvoort'}

# altura típica del bosque de cada lugar, en metros (valores aproximados por especie; el relieve satelital la subestima)
ALTO = dict(spa=22, hockenheim=22, spielberg=22, monza=20, genk=16, mulsen=14, kristianstad=15, suzuka=14, montreal=14, imola=14, mugello=13, silverstone=13, zandvoort=6, baires=12, mogyorod=12, montmelo=9, mexico=12, interlagos=12, melbourne=13, austin=8, monaco=8,
            shanghai=10, miami=9, madrid=6, baku=7, sepang=14, singapur=13, vegas=8, lusail=5, abudhabi=6, ricard=8, misano=10, vallelunga=12, lonato=11, adria=11, zuera=6, zuerac=6, laconca=7, sarno=10, viterbo=12, franciacorta=11, valencia=7)
HITO = dict(baku=('llamas', 40.35972, 49.82583), singapur=('rueda', 1.28931, 103.86311), vegas=('esfera', 36.12083, -115.16167), miami=('estadio', 25.95798, -80.23886))
def hace(t):
    global LA, LO
    t0 = time.time(); J = json.load(open(D0 + 'o/%s.json' % t)); LA, LO = json.load(open(D0 + 'geo.json'))[t]; z = np.load(D0 + 'd/%s.npz' % t); F1 = J['type'] == 'f'; rnd = np.random.default_rng(abs(hash_(t)))
    pts = np.array(J['pts'], float); cx, cz, rad = J['cx'], J['cz'], J['rad']; D = np.nan_to_num(z['dem'].astype(np.float32)); wc = z['wc']; F = (wc == 10) | (wc == 95); B = wc == 50; W = wc == 80; s2 = z['s2'].astype(np.float32) / 1e4
    I, Jm = np.meshgrid(np.arange(N), np.arange(N)); X = (I + .5) * CE - HF; Z = (Jm + .5) * CE - HF
    # lo ocupado por la pista, sus tribunas y sus boxes, a 5 m
    oc = np.array(Image.open(D0 + 'o/%s.png' % t).convert('L')) > 100; h = J['h']; oj, oi = np.nonzero(oc); ox, oz = cx - h + (oi + .5) * 2 * h / 2048, cz - h + (oj + .5) * 2 * h / 2048
    OC = np.zeros((N, N), bool); OC[cel(ox, oz)] = 1; OC[cel(pts[:, 0], pts[:, 1])] = 1; do = nd.distance_transform_edt(~OC) * CE; ln = np.ones((N, N), bool); ln[cel(pts[:, 0], pts[:, 1])] = 0; d, ip = nd.distance_transform_edt(ln, return_indices=True); d = d * CE
    oc4 = nd.binary_dilation(oc, iterations=max(1, int(2.2 / (2 * h / 2048))))
    def ocu(x, zz): i = ((x - cx + h) / (2 * h) * 2048).astype(int); j = ((zz - cz + h) / (2 * h) * 2048).astype(int); q = (i >= 0) & (i < 2048) & (j >= 0) & (j < 2048); return np.where(q, oc4[np.clip(j, 0, 2047), np.clip(i, 0, 2047)], False)
    W &= do > 12; B |= (wc == 80) & ~W   # el agua no llega hasta debajo de la pista
    # relieve sin árboles ni edificios. La altura del bosque sale de cuánto salta el relieve en sus bordes
    Fs = g(F, 2.2); ht = salto(D, F, B | W); htA = float(ALTO.get(t, 11)); G = D - ht * Fs; Bs = g(B, 2.2); Go = g(nd.grey_opening(g(G, 1), size=15), 4); k = ss(.05, .4, Bs); G = G * (1 - k) + Go * k; G = G * (1 - Fs) + g(G, 4) * Fs; G = g(G, 1.3)
    # cerca de la pista el suelo sale solo de las zonas abiertas: los restos de copas y techos dejaban lomas falsas junto al asfalto
    wo = np.where(F, .1, np.where(B, .06, np.where(W, .02, 1.))).astype(np.float32); Gs = g(G * wo, 5.5) / np.maximum(g(wo, 5.5), 1e-4); k = ss(60, 420, do); G = Gs * (1 - k) + G * k
    # altura real de la pista, repartida alrededor: cerca manda el tramo más próximo, lejos el promedio
    m = 6 if F1 else 2; tp = pts[::m]; th = bil(G, tp[:, 0], tp[:, 1], HF, CE); th = nd.uniform_filter1d(th, 5, mode='wrap'); ref = float(th.mean()); cg = 40; gx = (np.arange(N * 10 // cg) + .5) * cg - HF; GX, GZ = np.meshgrid(gx, gx); num = np.zeros_like(GX); den = np.zeros_like(GX)
    for (a, b), y in zip(tp, th): w = 1 / ((GX - a) ** 2 + (GZ - b) ** 2 + 60 ** 2) ** 1.5; num += w * y; den += w
    far = ss(1500, 4000, nd.zoom(d, .25, order=1)[:len(gx), :len(gx)]); R = nd.zoom((num / den) * (1 - far) + ref * far, cg / 10, order=1)[:N, :N]; rel = G - R
    b0, b1 = (18, 340) if F1 else (10, 150); H = np.where(rel > 0, rel * ss(b0, b1, do), rel * ss(b0 + 25, b1 + 90, do))
    # agua: cada cuerpo queda plano, por debajo del borde de la pista si está cerca
    lab, nl = nd.label(W, np.ones((3, 3))); ob = nd.find_objects(lab); niv = 0.
    for i, s in enumerate(ob):
        q = lab[s] == i + 1; ar = int(q.sum())
        if ar < 5: W[s] &= ~q; continue
        v = H[s][q]; dm = do[s][q].min(); c = v[do[s][q] < 700] if dm < 500 else v; lv = float(np.median(c))
        if ar < 4000 and np.ptp(v) > 9 and dm > 400: continue
        if dm < 500: lv = float(np.clip(lv, -7, -1.1))
        H[s][q] = lv; pad = tuple(slice(max(0, a.start - 9), a.stop + 9) for a in s); cerca = nd.binary_dilation(lab[pad] == i + 1, iterations=8) & ~W[pad]; H[pad] = np.where(cerca, np.maximum(H[pad], lv + .5), H[pad]); niv = lv if ar > 2000 and dm < 1500 else niv
    H = np.where(do <= 12, 0, H)
    # copa del bosque: un poco más baja que los árboles y metida hacia adentro, así el borde lo forman árboles de verdad
    r = rnd.random((N // 4 + 2, N // 4 + 2)); ru = nd.zoom(r, 4, order=3)[:N, :N]; c0, c1 = (46, 84) if F1 else (28, 54); Fe = nd.binary_erosion(nd.binary_opening(F, iterations=1), iterations=1); cop = g(Fe, 1.0) * ss(c0, c1, do); S = H + .8 * htA * cop * (.86 + .28 * np.clip(ru, 0, 1))
    # puntos de vista: la pista a la altura del auto y unos cuantos más arriba (cámara de persecución y TV)
    e = pts[::max(1, len(pts) // (34 if F1 else 16))]; ex, ez = e[:, 0].copy(), e[:, 1].copy(); ey = np.where(np.arange(len(e)) % 4 == 0, 12., 3.5); rs = [16.]
    while rs[-1] < R1 + 1500: rs.append(rs[-1] + max(9, rs[-1] * .012))
    rs = np.array(rs); NA = 1080; O = horizontes(S.astype(np.float64), ex, ez, ey, NA, rs)
    ct = lambda q, y: ve(O, ex, ez, ey, NA, rs, X[q].astype(np.float64), Z[q].astype(np.float64), y[q].astype(np.float64), .0022)
    vm = np.zeros((N, N), np.float32); q = np.zeros((N, N), bool); q[::2, ::2] = 1; vm[q] = ct(q, S + 1.5); vm = nd.maximum_filter(vm, 7)
    tol = np.maximum(.45, .0042 * d) * np.where(vm > 0, 1, 7); tol = np.where((do < b1 * .6) & (cop < .05), np.maximum(.45, tol * .7), tol); tol = np.where(W, np.maximum(tol * .5, .3), tol)
    b2 = b0 + 3; tol = np.where(do < b2, .04, np.minimum(tol, .04 + np.maximum(do - b2, 0) * (.010 if F1 else .016))); lib = np.stack([ox, oz], 1)[::3]
    P, y, T, e99, it, sob = tin(S, tol, d, (cx, cz), rad, 5600 if F1 else 4200, lib)
    q = np.clip(((P - [cx, cz]) / R1 * 511 + 512).astype(np.int64), 0, 1023); mo = sum((((q[:, 0] >> b) & 1) << (2 * b)) | (((q[:, 1] >> b) & 1) << (2 * b + 1)) for b in range(10)); o = np.argsort(mo, kind='stable'); inv = np.empty(len(o), int); inv[o] = np.arange(len(o)); P, y, T = P[o], y[o], inv[T]
    T = np.take_along_axis(T, (np.argmin(T, 1)[:, None] + np.arange(3)) % 3, 1); T = T[np.lexsort((T[:, 1], T[:, 0]))]
    # color de la foto: bien cerca de la pista se tapa con el pasto de alrededor (lo pone el juego)
    pasto = (wc == 30) | (wc == 40); q = pasto & (d < 3000); gp = s2[:, q].mean(1) if q.sum() > 400 else np.array([.07, .085, .05]); q = F & (d < 2500); fp = s2[:, q].mean(1) if q.sum() > 300 else gp * .58; gan = float(min(3.2, .8 / max(np.percentile(s2.mean(0)[d < 4000], 99.3), .05)))
    sin = do < 28; ix = nd.distance_transform_edt(sin, return_distances=False, return_indices=True); s2c = np.stack([g(c[ix[0], ix[1]], 2) * g(sin, 1.5) + c * (1 - g(sin, 1.5)) for c in s2])
    M = 512; t1 = (np.arange(M) + .5) / M * 2 - 1; c = .6; f = np.sign(t1) * (np.abs(t1) * c / (1 + c - np.abs(t1))) * R1; UX, UZ = np.meshgrid(f + cx, f + cz); sd = lambda m: np.clip((nd.distance_transform_edt(m) - nd.distance_transform_edt(~m)) * CE / 120 + .5, 0, 1).astype(np.float32); pasa = [g(s2c, (0, s, s)) if s else s2c for s in (0, 1.2, 2.6)]; pr = np.hypot(UX - cx, UZ - cz)
    col = np.where(pr < 900, bil(pasa[0], UX, UZ, HF, CE), np.where(pr < 2400, bil(pasa[1], UX, UZ, HF, CE), bil(pasa[2], UX, UZ, HF, CE)))
    im = np.concatenate([srgb(np.clip(col * gan, 0, 1)).transpose(1, 2, 0), np.stack([bil(g(sd(W), .7), UX, UZ, HF, CE), bil(g(sd(F & (do > (14 if F1 else 9))), .7), UX, UZ, HF, CE), bil(np.maximum(ss(*((10, 70) if J['urb'] else (20, 150 if F1 else 90)), do).astype(np.float32), 0 if J['urb'] else .9 * ss(.45, .8, g(wc == 50, 1.)) * ss(8, 26 if F1 else 16, do)).astype(np.float32), UX, UZ, HF, CE)], 2)], 0)
    Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT + t + '_c.webp', quality=57, method=6)
    fi, FH, e0, e1, LF, _ = tira(z, (cx, cz), ref, gan); Image.fromarray((np.clip(fi, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT + t + '_f.webp', quality=58, method=6)
    # árboles sueltos: el borde del bosque que da a la pista y los grupos chicos
    ein = nd.distance_transform_edt(F & (do > (9 if F1 else 6))) * CE; lf, nf = nd.label(F); ta = np.bincount(lf.ravel())[lf]; pa = 6.6; al = 340 if F1 else 230; nn = int(1500 // pa); u = np.arange(-nn, nn + 1) * pa; TX, TZ = np.meshgrid(u + cx, u + cz); TX = TX.ravel() + rnd.uniform(-2.6, 2.6, TX.size); TZ = TZ.ravel() + rnd.uniform(-2.6, 2.6, TZ.size); j, i = cel(TX, TZ); bo = 9 if F1 else 6
    vis = vm[j, i] > 0; dj, ej = do[j, i], ein[j, i]; enF = F[j, i] & ~ocu(TX, TZ) & (dj >= bo) & (g(W, .6)[j, i] < .25); chico = enF & (ta[j, i] <= 14) & (dj < 1100) & (rnd.random(TX.size) < .45); q1 = enF & (dj < al) & ((ej < 27) | (dj < 100)) & vis; q2 = chico & vis; sh = np.isin(wc, (20, 60) if t not in ARIDO else (20, 60, 30))[j, i] & ~ocu(TX, TZ) & (dj >= bo - 2) & (dj < 170) & (rnd.random(TX.size) < (.10 if t in ARIDO else .05)); q = q1 | q2 | sh
    pri = dj + 5 * np.maximum(0, ej - 13) + rnd.random(TX.size) * 40 + np.where(sh, 60, 0); ii = np.nonzero(q)[0]; ii = ii[np.argsort(pri[ii])][:3800 if F1 else 1800]; A = np.stack([TX[ii], TZ[ii], bil(H.astype(np.float32), TX[ii], TZ[ii], HF, CE)], 1); Ah = np.where(sh[ii] & ~q1[ii] & ~q2[ii], 1.6, htA * rnd.uniform(.72, 1.22, len(ii)) * np.where(ta[j, i][ii] <= 14, .72, 1)); Ak = np.where(sh[ii] & ~q1[ii] & ~q2[ii], rnd.integers(200, 256, len(ii)), rnd.integers(0, 200, len(ii)))
    # cortinas de bosque: hileras de copas en los bordes y sobre las laderas, mirando a la pista
    KA = []
    def cort(mask, sep, alto, base, cap):
        jj, ii2 = np.nonzero(mask); o = np.argsort(d[jj, ii2] + rnd.random(len(jj)) * 60); us = {}; n = 0
        for a in o:
            jx, ixx = jj[a], ii2[a]; dd = d[jx, ixx]; s = sep(dd); cl = max(1, int(round(s / 25))); key = (int(X[jx, ixx] // s), int(Z[jx, ixx] // s), cl)
            if any((key[0] + p, key[1] + q3, cl) in us and (us[(key[0] + p, key[1] + q3, cl)][0] - X[jx, ixx]) ** 2 + (us[(key[0] + p, key[1] + q3, cl)][1] - Z[jx, ixx]) ** 2 < (s * .8) ** 2 for p in (-1, 0, 1) for q3 in (-1, 0, 1)): continue
            us[key] = (X[jx, ixx], Z[jx, ixx]); pj, pi2 = ip[0][jx, ixx], ip[1][jx, ixx]; an = math.atan2((pi2 - ixx) + rnd.uniform(-.25, .25) * max(1, dd / CE), (pj - jx) + rnd.uniform(-.25, .25) * max(1, dd / CE)); hh = alto * rnd.uniform(.9, 1.22); KA.append((X[jx, ixx], base[jx, ixx], Z[jx, ixx], an, min(110, s * 1.55 + 12), hh)); n += 1
            if n >= cap: break
    bor = F & (ein <= 20) & (vm > 0) & (ta > 6); H2 = H.astype(np.float32); cort(F & (ein > 12) & (ein <= 34) & (do > bo + 12) & (do < al) & (vm > 0), lambda q: 24, htA * .98, H2, 1000 if F1 else 500); cort(bor & (do >= al) & (d < 2700), lambda q: 26 + q * .012, htA, H2, 900); cort(F & (ein > 45) & (do >= 140) & (d < 2400) & (vm > 0) & (cop > .7), lambda q: 44 + q * .03, htA * .95, S.astype(np.float32) - htA * .62, 900); KA = np.array(KA) if KA else np.zeros((0, 6))
    lm = {}; # el hito ya lo dibuja el juego: su propio edificio del mapa se saca
    # edificios: los que de verdad se ven desde la pista
    bz = np.load(D0 + 'b/%s.npz' % t); E = bz['o'].astype(np.float64); q = (E[:, 6] > 24) & (E[:, 3] > 2.5) & (np.hypot(E[:, 0] - cx, E[:, 1] - cz) < R1 - 40); E = E[q]
    if t in HITO: k, a, b = HITO[t]; E = E[np.hypot(E[:, 0] - (b - LO) * 111320 * math.cos(math.radians(LA)), E[:, 1] + (a - LA) * 110540) > dict(estadio=150, esfera=82, rueda=30, llamas=95)[k]]
    j, i = cel(E[:, 0], E[:, 1]); dD = nd.maximum_filter(D - G + 0, 3)[j, i]; are = E[:, 6]; an = are / np.maximum(E[:, 2] * E[:, 3], 1)
    den = g(B, 6)[j, i]; dh = np.where(are > 5000, 10., np.where(are > 900, 9., 6.2)) + den * np.where(are > 180, 4., 1.) * rnd.random(len(E)); sat = np.where((are > 260) & (dD > dh * 1.15), dD * 1.12, 0); sin = ~np.isfinite(E[:, 5]) | (E[:, 5] < 2.2); E[:, 5] = np.where(sin, np.maximum(dh * rnd.uniform(.85, 1.2, len(E)), np.minimum(sat, 330)), E[:, 5]); E[:, 5] = np.clip(E[:, 5], 3.3, 480)
    # el rectángulo mínimo exagera las plantas en L o en U: se angosta para conservar la superficie
    E[:, 3] *= np.clip(an, .45, 1); y0 = H[j, i].astype(np.float64); dn = do[j, i]; top = (y0 + E[:, 5]) / np.maximum(dn, 20); q = (dn < 700) | (top > .012); E, y0, dn = E[q], y0[q], dn[q]
    viv = np.ones(len(E), bool); u5 = np.linspace(-.5, .5, 7); LU, LV = np.meshgrid(u5, u5); LU, LV = LU.ravel(), LV.ravel()
    for n in np.nonzero(dn < 75)[0]:
        for _ in range(9):
            a = E[n, 4]; ca, sa = math.cos(a), math.sin(a); px = E[n, 0] + LU * E[n, 2] * ca - LV * E[n, 3] * sa; pz = E[n, 1] + LU * E[n, 2] * sa + LV * E[n, 3] * ca; k = ocu(px, pz)
            if not k.any(): break
            if _ == 0 and k.mean() > .28: viv[n] = 0; break
            if E[n, 2] < 6 or E[n, 3] < 5: viv[n] = 0; break
            mu, mv = LU[k].mean(), LV[k].mean(); lar = abs(mu) * E[n, 2] > abs(mv) * E[n, 3]; c = max(1.5, (E[n, 2] if lar else E[n, 3]) * .22); s = -1 if (mu if lar else mv) > 0 else 1
            if lar: E[n, 2] -= c; E[n, 0] += s * c / 2 * ca; E[n, 1] += s * c / 2 * sa
            else: E[n, 3] -= c; E[n, 0] -= s * c / 2 * sa; E[n, 1] += s * c / 2 * ca
        else: viv[n] = 0
    E, y0, dn = E[viv], y0[viv], dn[viv]; sc = edif_ven(O, ex, ez, ey, NA, rs, E, y0) if len(E) else np.zeros(0); o = np.argsort(-sc); o = o[sc[o] > 2.5e-6][:2200 if F1 else 1100]; E, y0 = E[o], y0[o]
    reg = REG.get(t, 'medit'); mu, tec = PAL[reg]; j, i = cel(E[:, 0], E[:, 1]); sc2 = s2[:, j, i]; are = E[:, 2] * E[:, 3]; hh = E[:, 5]; tipo = np.where((hh > 38) & (rnd.random(len(E)) < .7), 2, np.where((are > 1400) & (hh < 16) & (g(B, 6)[j, i] < .6), 3, np.where((hh < 13) & (are < 420) & (reg not in ('desierto',)), 1, 0))); wi = rnd.integers(0, 8, len(E)); ti = rnd.integers(0, 4, len(E))
    E[:, 5] = np.where(tipo == 1, np.maximum(E[:, 5] - .24 * E[:, 3], 3.0), E[:, 5])
    # techo: el color de la foto cuando el edificio ocupa al menos una celda y media
    tr = (srgb(np.clip(sc2 * 2.1, 0, 1)) * 255).T.astype(int) if len(E) else np.zeros((0, 3), int); usa = are > 220
    # luces de noche: los edificios visibles y los pueblos lejanos
    bj, bi = np.nonzero(B & (d < R1 - 200) & (d > 250)); k = rnd.permutation(len(bj))[:26000]; bj, bi = bj[k], bi[k]; v = ve(O, ex, ez, ey, NA, rs, X[bj, bi].astype(np.float64), Z[bj, bi].astype(np.float64), (H[bj, bi] + 8).astype(np.float64), .0004); k = np.nonzero(v > .06)[0]; k = k[rnd.permutation(len(k))][:700]; L = [(X[bj[n], bi[n]] + rnd.uniform(-5, 5), H[bj[n], bi[n]] + rnd.uniform(4, 9), Z[bj[n], bi[n]] + rnd.uniform(-5, 5)) for n in k]
    k = rnd.permutation(len(LF))[:600]; rl = R1 - 60; L += [(cx + math.cos(LF[n, 0]) * rl, 3 + math.tan(math.radians(LF[n, 1])) * rl, cz + math.sin(LF[n, 0]) * rl) for n in k]; L = np.array(L) if L else np.zeros((0, 3))
    # hitos en su lugar real y amarres del puerto (solo donde el juego ya tiene yates)
    if t in HITO: k, a, b = HITO[t]; hx, hz = (b - LO) * 111320 * math.cos(math.radians(LA)), -(a - LA) * 110540; lm[k] = [round(hx, 1), round(hz, 1), round(float(bil(H.astype(np.float32), np.array([hx]), np.array([hz]), HF, CE)[0]), 1)]
    bar = []
    if any(q[0] == 'yate' for q in (J['lm'] or [])):
        lw, _ = nd.label(W, np.ones((3, 3))); aw = np.bincount(lw.ravel())[lw]; or_ = nd.distance_transform_edt(W) * CE; gz, gx = np.gradient(g(or_, 1.2)); jj, ii2 = np.nonzero(W & (aw > 150) & (or_ >= 15) & (or_ <= 32) & (do > 14) & (do < 420)); k = np.argsort(do[jj, ii2])
        for n in k:
            x, zz = X[jj[n], ii2[n]], Z[jj[n], ii2[n]]
            if all((x - q[0]) ** 2 + (zz - q[1]) ** 2 > 19 ** 2 for q in bar): bar.append([round(float(x), 1), round(float(zz), 1), round(math.atan2(gx[jj[n], ii2[n]], gz[jj[n], ii2[n]]), 2)])
            if len(bar) >= 70: break
    # empaquetado: enteros cortos, posiciones a 0,2 m y alturas a 0,1 m
    i2 = lambda a, e: np.clip(np.round(np.asarray(a, float) / e), -32767, 32767).astype('<i2'); u1 = lambda a: np.clip(np.round(np.asarray(a, float)), 0, 255).astype('u1'); u2 = lambda a: np.clip(np.round(np.asarray(a, float)), 0, 65535).astype('<u2'); ang = lambda a: (np.round(np.asarray(a, float) / (2 * math.pi) * 65536).astype(int) % 65536).astype('<u2')
    blo = [i2(P[:, 0] - cx, .2), i2(y, .1), i2(P[:, 1] - cz, .2), np.concatenate([np.diff(T[:, 0], prepend=0), T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]]).astype('<u2'), i2(A[:, 0] - cx, .2), i2(A[:, 2], .1), i2(A[:, 1] - cz, .2), u1(Ah / .15), u1(Ak), i2(KA[:, 0] - cx, .2), i2(KA[:, 1], .1), i2(KA[:, 2] - cz, .2), ang(KA[:, 3]), u1(KA[:, 4] / .5), u1(KA[:, 5] / .15),
           i2(E[:, 0] - cx, .2), i2(y0, .1), i2(E[:, 1] - cz, .2), ang(E[:, 4]), u2(E[:, 2] / .1), u2(E[:, 3] / .1), u2(E[:, 5] / .1), u1(tipo), u1(wi), u1(np.where(usa, 255, ti)), u1(tr[:, 0]), u1(tr[:, 1]), u1(tr[:, 2]), i2(L[:, 0] - cx, .2), i2(L[:, 1], .1), i2(L[:, 2] - cz, .2)]
    hd = dict(v=1, id=t, cx=cx, cz=cz, R=R1, n=[len(P), len(T), len(A), len(KA), len(E), len(L)], ht=round(htA, 1), e0=round(e0, 3), e1=round(e1, 3), H=FH, gp=[round(float(v * gan), 4) for v in gp], fp=[round(float(v * gan), 4) for v in fp], mu=mu, te=tec, bos=round(float(F[d < 2500].mean()), 3), agua=round(niv, 2), lm=lm, bar=bar); hj = json.dumps(hd, separators=(',', ':')).encode(); hj += b' ' * (-len(hj) % 4); b = b'RGH1' + struct.pack('<I', len(hj)) + hj
    for a in blo: b += a.tobytes(); b += b'\0' * (-len(b) % 4)
    import zlib; gz = len(zlib.compress(b, 9)) // 1024
    open(OUT + t + '.bin', 'wb').write(b); kb = [os.path.getsize(OUT + t + s) // 1024 for s in ('.bin', '_c.webp', '_f.webp')]
    print(f"{t:12s} malla {len(P)}v {len(T)}t (err99 {e99:.1f}, {it} it, sobre la pista {sob:.2f}, salto {ht:.1f}) árboles {len(A)} cortinas {len(KA)} edificios {len(E)}/{len(bz['o'])} luces {len(L)} bosque {htA:.0f} m agua {niv:.1f} monte {e1:.1f}° tira {FH}px KB {kb} (bin comprimido {gz}) {time.time() - t0:.0f} s", flush=True)
def hash_(s):
    h = 2166136261
    for c in s.encode(): h = (h ^ c) * 16777619 & 0xffffffff
    return h
for t in sys.argv[1:]: hace(t)
