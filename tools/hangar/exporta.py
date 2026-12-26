# Mezcla las luces cocinadas y escribe models/hangar.json (posiciones en milímetros y color por vértice en raíz cuadrada, todo comprimido).
import sys, os, json, zlib, base64, numpy as np
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQ); import geo
MEZ = eval(os.environ.get('MEZ', "dict(luc=.34,vent=.13,frente=.10,lampA=1.0,lampB=.12)")); SAL = sys.argv[1]
M = geo.arma(); L = np.load(AQ + '/luz.npz'); O = {}
def vec(m):  # vecinos de cada vértice en las grillas
    N = [set() for _ in m.v]
    for f in m.f:
        for i in range(4): N[f[i]].add(f[(i + 1) % 4]); N[f[i]].add(f[(i + 3) % 4])
    return N
for n, m in M.items():
    if n == 'luz': continue
    c = sum(MEZ[k] * L[k + '_' + n] for k in MEZ).astype(np.float64); c = np.maximum(c, 0)
    if n in ('acero', 'objetos'):  # puntas metidas en otra pieza: toman la luz de la otra punta (o de la otra esquina)
        for f in m.f:
            i = list(f); q = c[i].max(1); mx = q.max()
            if mx <= 0: continue
            for a, b in ((0, 3), (1, 2), (0, 1), (3, 2)):
                for u, v in ((a, b), (b, a)):
                    if q[u] < .18 * q[v]: c[i[u]] = c[i[v]] * .62; q[u] = q[v] * .62
    else:
        N = vec(m)
        for _ in range(4):
            y = c.max(1); med = np.median(y[y > 0]) if (y > 0).any() else 0; d = c.copy()
            for i, s in enumerate(N):
                s = [j for j in s if y[j] > med * .08]
                if y[i] < med * .08 and s: d[i] = c[s].mean(0) * .72
            c = d
        # suaviza el ruido de la cocción sin perder la forma de los charcos de luz
        w = np.array([len(s) for s in N]); 
        for _ in range(2):
            d = c.copy()
            for i, s in enumerate(N):
                if s: d[i] = c[i] * .5 + c[list(s)].mean(0) * .5
            c = d
    if n != 'piso': c = c * np.array(m.c)
    O[n] = (np.array(m.v), c, m)
def junta(ns):
    v, c, q, k = [], [], [], 0
    for n in ns: a, b, m = O[n]; v.append(a); c.append(b); q += [tuple(i + k for i in f) for f in m.f]; k += len(a)
    return np.concatenate(v), np.concatenate(c), q
bs = bytearray(); J = {'o': []}
def d16(a): a = np.asarray(a).astype(np.int64); d = np.diff(a, prepend=0) & 0xffff; bs.extend((d & 255).astype(np.uint8).tobytes()); bs.extend((d >> 8).astype(np.uint8).tobytes())
def d8(a): a = np.asarray(a).astype(np.int64); bs.extend((np.diff(a, prepend=0) & 255).astype(np.uint8).tobytes())
def pone(n, v, c, q):
    imp = all(f == (4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 3) for i, f in enumerate(q)) and len(q) * 4 == len(v); K = float(np.quantile(c.max(1), .9995)) if len(c) else 1
    for k in range(3): d16(np.round(v[:, k] * 1000))
    e = np.round(np.sqrt(np.clip(c / K, 0, 1)) * 255)
    for k in range(3): d8(e[:, k])
    if not imp: d16(np.array(q).ravel())
    J['o'].append([n, len(v), len(q), 1 if imp else 0, round(K, 4)])
    print(n, len(v), 'vert', len(q), 'caras', 'imp' if imp else '', 'K %.2f' % K, 'media %.3f' % c.mean())
for n, ns in (('piso', ['piso']), ('ladrillo', ['ladrillo']), ('chapa', ['chapa', 'timpano']), ('porton', ['porton']), ('acero', ['acero', 'objetos'])): pone(n, *junta(ns))
# aberturas: posición y radiancia (para verlas y para los reflejos)
lz = M['luz']; v = np.array(lz.v); E = np.zeros((len(v), 3)); x = np.abs(v[:, 0]) > geo.X; t = (v[:, 2] < geo.ZF + 1) & ~x; l = ~x & ~t
E[x] = np.array((.90, .96, 1.0)) * 5.2 * MEZ['vent']; E[t] = np.array((.90, .96, 1.0)) * 3.0 * MEZ['vent']; E[l] = np.array((.97, .99, 1.0)) * 10.5 * MEZ['luc']; pone('luz', v, E, lz.f)
J['lam'] = [[x, y, round(z, 3), 1 if z > -10 else 0] for x, y, z in geo.LAM]; J['mez'] = MEZ
co = zlib.compressobj(9, zlib.DEFLATED, -15); z = co.compress(bytes(bs)) + co.flush(); J['z'] = base64.b64encode(z).decode(); json.dump(J, open(SAL, 'w'), separators=(',', ':')); print('crudo', len(bs), 'archivo', os.path.getsize(SAL))
