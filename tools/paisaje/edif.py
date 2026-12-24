# paso 3: edificios reales (Overture Maps, ODbL) alrededor de cada circuito: python -I edif.py RADIO_KM ID [ID…]  ->  b/ID.npz
import sys, json, math, io, time, os
import numpy as np, requests, pyarrow.parquet as pq, pyarrow as pa, shapely
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); REL = '2026-12-16.0'; os.makedirs(D + '/b', exist_ok=True)
UA = {'User-Agent': 'racing-game-dev/1.0'}; SE = requests.Session(); SE.headers.update(UA)
COL = 'https://stac.overturemaps.org/%s/buildings/building/collection.json' % REL
def jget(u, f):
    p = D + '/b/' + f
    if os.path.exists(p): return json.load(open(p))
    j = SE.get(u, timeout=60).json(); json.dump(j, open(p, 'w')); return j
class Web(io.RawIOBase):
    B = 1 << 20
    def __init__(s, u): s.u = u; s.p = 0; s.c = {}; s.n = int(SE.head(u, timeout=60).headers['Content-Length']); s.tot = 0
    def readable(s): return True
    def seekable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = o if w == 0 else s.p + o if w == 1 else s.n + o; return s.p
    def _get(s, a, b):
        for k in range(5):
            try:
                r = SE.get(s.u, headers={'Range': 'bytes=%d-%d' % (a, b - 1)}, timeout=90)
                if r.status_code == 206 and len(r.content) == b - a: s.tot += b - a; return r.content
            except Exception: pass
            time.sleep(1 + k)
        raise IOError('rango')
    def read(s, n=-1):
        if n < 0: n = s.n - s.p
        a, b = s.p, min(s.n, s.p + n); s.p = b
        if b <= a: return b''
        i0, i1 = a // s.B, (b - 1) // s.B; f = [i for i in range(i0, i1 + 1) if i not in s.c]
        if f:  # bloques seguidos en un solo pedido
            L = []; q = f[0]; z = q
            for i in f[1:]:
                if i == z + 1 and i - q < 24: z = i
                else: L.append((q, z)); q = z = i
            L.append((q, z))
            with ThreadPoolExecutor(6) as ex:
                for (q, z), d in zip(L, ex.map(lambda t: s._get(t[0] * s.B, min(s.n, (t[1] + 1) * s.B)), L)):
                    for i in range(q, z + 1): s.c[i] = d[(i - q) * s.B:(i - q + 1) * s.B]
        o = b''.join(s.c[i] for i in range(i0, i1 + 1)); return o[a - i0 * s.B:b - i0 * s.B]
    def readinto(s, b): d = s.read(len(b)); b[:len(d)] = d; return len(d)
R = float(sys.argv[1]) * 1000; G = json.load(open(D + '/geo.json')); C = jget(COL, 'col.json')
IT = [l['href'] for l in C['links'] if l['rel'] == 'item']; BB = C['extent']['spatial']['bbox'][1:]
if __name__ == '__main__':
    print('archivos', len(IT), 'cajas', len(BB))
    for t in sys.argv[2:]:
        if os.path.exists(D + '/b/' + t + '.npz'): print(t, 'ya'); continue
        t0 = time.time(); la, lo = G[t]; dla = R / 110540; dlo = R / (111320 * math.cos(math.radians(la))); q = (lo - dlo, la - dla, lo + dlo, la + dla)
        F = [i for i, b in enumerate(BB) if b[0] <= q[2] and b[2] >= q[0] and b[1] <= q[3] and b[3] >= q[1]]
        P, H, K, MB = [], [], [], 0
        for i in F:
            u = IT[i] if IT[i].startswith('http') else COL.rsplit('/', 1)[0] + '/' + IT[i].lstrip('./'); it = jget(u, 'it_%d.json' % i); A = it['assets']; h = [a['href'] for a in A.values() if a['href'].startswith('https') and '.parquet' in a['href']]
            if not h: print('sin https', [a['href'] for a in A.values()][:3]); continue
            w = Web(h[0]); f = pq.ParquetFile(w); md = f.metadata; nm = {md.row_group(0).column(c).path_in_schema: c for c in range(md.num_columns)}
            rg = []
            for g in range(md.num_row_groups):
                r = md.row_group(g); st = lambda n: r.column(nm['bbox.' + n]).statistics
                if st('xmin').min <= q[2] and st('xmax').max >= q[0] and st('ymin').min <= q[3] and st('ymax').max >= q[1]: rg.append(g)
            if not rg: MB += w.tot / 1e6; continue
            for g in rg:
                T = f.read_row_group(g, columns=['geometry', 'bbox', 'height', 'num_floors', 'class', 'roof_shape'])
                b = T['bbox'].combine_chunks(); x0, x1, y0, y1 = [np.asarray(b.field(n)) for n in ('xmin', 'xmax', 'ymin', 'ymax')]
                m = (x0 <= q[2]) & (x1 >= q[0]) & (y0 <= q[3]) & (y1 >= q[1])
                if not m.any(): continue
                T = T.filter(pa.array(m)); P += T['geometry'].to_pylist(); hh = T['height'].to_numpy(zero_copy_only=False).astype(float); nf = T['num_floors'].to_numpy(zero_copy_only=False).astype(float)
                H.append(np.where(np.isfinite(hh), hh, np.where(np.isfinite(nf), nf * 3.2, np.nan))); K += [str(c or '') for c in T['class'].to_pylist()]
            MB += w.tot / 1e6
        # a metros locales: rectángulo mínimo de cada planta (cx, cz, largo, ancho, ángulo) y su altura
        kx = 111320 * math.cos(math.radians(la)); O = np.zeros((len(P), 7), np.float32); geo = shapely.from_wkb(P) if P else []
        for i, g in enumerate(geo):
            c = shapely.get_coordinates(g); c = np.stack([(c[:, 0] - lo) * kx, -(c[:, 1] - la) * 110540], 1); gg = shapely.minimum_rotated_rectangle(shapely.multipoints(c)); r = shapely.get_coordinates(gg)
            if len(r) < 4: continue
            e1, e2 = r[1] - r[0], r[2] - r[1]; l1, l2 = np.hypot(*e1), np.hypot(*e2); m = r[:4].mean(0)
            if l1 < l2: e1, l1, l2 = e2, l2, l1
            O[i] = [m[0], m[1], l1, l2, math.atan2(e1[1], e1[0]), 0, 0]
            O[i, 6] = shapely.area(g) * kx * 110540
        O[:, 5] = np.concatenate(H) if H else 0
        np.savez_compressed(D + '/b/' + t + '.npz', o=O, k=np.array(K)); print(t, len(P), 'edificios,', 'con altura', int(np.isfinite(O[:, 5]).sum()), 'archivos', len(F), '%.0f MB %.0f s' % (MB, time.time() - t0), flush=True)
