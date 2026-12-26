# Hangar del garaje: geometría en coordenadas del juego (x derecha, y arriba, z hacia la cámara), en metros.
# Lo usan cocina.py (Blender/Cycles: cocina la luz) y nadie más. Todo es dibujo propio.
import math, random
X = 15.0            # medio ancho
ZF, ZN = -27.0, 21.0  # fondo (portón) y frente (portón abierto, detrás de la cámara)
YE, YA = 6.4, 11.3  # alero y cumbrera
R = (X * X + (YA - YE) ** 2) / (2 * (YA - YE)); CY = YA - R
AM = math.asin(X / R)
PASO = 6.0
FR = [ZF + .12 + i * PASO for i in range(9)]  # pórticos
LAM = [(x, 7.3, z) for z in FR[1:7] for x in (-6.6, 0, 6.6)]
FR[-1] = ZN - .15
VY0, VY1 = 3.85, 6.1  # ventanas altas
def arc(a, d=0.0): return (math.sin(a) * (R - d), CY + math.cos(a) * (R - d))
def ytecho(x): return CY + math.sqrt(R * R - x * x)

class Malla:
    """caras de cuatro puntas con color propio; g=True: grilla con vértices compartidos"""
    def __init__(s, n): s.n = n; s.v = []; s.b = []; s.c = []; s.f = []
    def quad(s, P, col, B=None):
        k = len(s.v); s.v += [tuple(p) for p in P]; s.b += [tuple(p) for p in (B or P)]; s.c += [col] * 4; s.f.append((k, k + 1, k + 2, k + 3))
    def grid(s, fn, nu, nv, col, skip=None):
        k = len(s.v); W = nu + 1
        for j in range(nv + 1):
            for i in range(nu + 1): s.v.append(tuple(fn(i, j)))
        s.b += s.v[k:]; s.c += [col] * (len(s.v) - k)
        for j in range(nv):
            for i in range(nu):
                if skip and skip(i, j): continue
                a = k + j * W + i; s.f.append((a, a + 1, a + W + 1, a + W))
    def barra(s, A, B, w, h, col, tapas=False, up=None, ac=.1):
        """barra de sección w×h entre A y B; para cocinar se acorta (las puntas quedan metidas en otras piezas y saldrían negras)"""
        ax = [B[i] - A[i] for i in range(3)]; L = math.sqrt(sum(q * q for q in ax)); d = [q / L for q in ax]
        u = up or ((0, 1, 0) if abs(d[1]) < .9 else (0, 0, 1))
        s1 = cross(d, u); n = math.sqrt(sum(q * q for q in s1)); s1 = [q / n for q in s1]; u1 = cross(s1, d)
        k = min(ac, L * .22); e0 = [A[i] + d[i] * k for i in range(3)]; e1 = [B[i] - d[i] * k for i in range(3)]
        def pt(E, a, b): return tuple(E[i] + s1[i] * a * w / 2 + u1[i] * b * h / 2 for i in range(3))
        C = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
        for q in range(4):
            a, b = C[q], C[(q + 1) % 4]
            s.quad([pt(A, *b), pt(A, *a), pt(B, *a), pt(B, *b)], col, [pt(e0, *b), pt(e0, *a), pt(e1, *a), pt(e1, *b)])
        if tapas:
            s.quad([pt(A, *C[0]), pt(A, *C[1]), pt(A, *C[2]), pt(A, *C[3])][::-1], col); s.quad([pt(B, *C[0]), pt(B, *C[1]), pt(B, *C[2]), pt(B, *C[3])], col)
    def caja(s, x0, x1, y0, y1, z0, z1, col, base=False):
        P = lambda x, y, z: (x, y, z)
        s.quad([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], col); s.quad([P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0)], col)
        s.quad([P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1)], col); s.quad([P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)], col)
        s.quad([P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0)], col)
        if base: s.quad([P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], col)
    def cil(s, x, z, y0, y1, r, col, n=12, r1=None, tapa=True, tcol=None):
        r1 = r if r1 is None else r1; p = [(math.cos(i / n * 2 * math.pi), math.sin(i / n * 2 * math.pi)) for i in range(n)]
        for i in range(n):
            a, b = p[i], p[(i + 1) % n]
            s.quad([(x + b[0] * r, y0, z + b[1] * r), (x + a[0] * r, y0, z + a[1] * r), (x + a[0] * r1, y1, z + a[1] * r1), (x + b[0] * r1, y1, z + b[1] * r1)], col)
        if tapa:
            for i in range(0, n, 2):
                a, b, c = p[i], p[(i + 1) % n], p[(i + 2) % n]
                s.quad([(x, y1, z), (x + c[0] * r1, y1, z + c[1] * r1), (x + b[0] * r1, y1, z + b[1] * r1), (x + a[0] * r1, y1, z + a[1] * r1)], tcol or col)
def cross(a, b): return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
def g(v, t=(1, 1, 1)): return (v * t[0], v * t[1], v * t[2])
CAL = (1.0, .975, .93)
ACE, CHA, LAD, POR = g(.5, (.98, 1, .99)), g(.17, (1, .97, .92)), g(.6, CAL), g(.46, CAL)

def arma():
    random.seed(7); M = {}
    # --- piso
    p = M['piso'] = Malla('piso'); nx, nz = 30, 48
    p.grid(lambda i, j: (-X + 2 * X * i / nx, 0, ZN + (ZF - ZN) * j / nz), nx, nz, (1, 1, 1))
    # --- paredes laterales de ladrillo pintado (zócalo hasta las ventanas y dintel)
    p = M['ladrillo'] = Malla('ladrillo'); nz = 48; ys = [0, .35, .8, 1.5, 2.3, 3.1, VY0]
    for s in (-1, 1):
        f = (lambda i, j, s=s: (s * X, ys[j], ZF + (ZN - ZF) * i / nz)) if s < 0 else (lambda i, j, s=s: (s * X, ys[j], ZN + (ZF - ZN) * i / nz))
        p.grid(f, nz, len(ys) - 1, LAD)
        yy = [VY1, YE + .1]; f = (lambda i, j, s=s: (s * X, yy[j], ZF + (ZN - ZF) * i / nz)) if s < 0 else (lambda i, j, s=s: (s * X, yy[j], ZN + (ZF - ZN) * i / nz))
        p.grid(f, nz, 1, LAD)
        # machones entre ventanas
        for z in FR:
            a, b = max(ZF, z - .75), min(ZN, z + .75); q = [(s * X, VY0, a), (s * X, VY0, b), (s * X, VY1, b), (s * X, VY1, a)]
            p.quad(q if s > 0 else q[::-1], LAD) if False else p.quad([q[1], q[0], q[3], q[2]] if s > 0 else q, LAD)
    # --- luces: ventanas altas y lucernarios (van aparte: brillan)
    lz = M['luz'] = Malla('luz'); lz.vent = []; ac = M['acero'] = Malla('acero')
    for s in (-1, 1):
        for a, b in zip(FR[:-1], FR[1:]):
            z0, z1 = a + .75, b - .75; x = s * (X + .06)
            n = 6
            for i in range(n):
                u0, u1 = z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n; q = [(x, VY0, u0), (x, VY0, u1), (x, VY1, u1), (x, VY1, u0)]
                lz.quad([q[1], q[0], q[3], q[2]] if s > 0 else q, (1, 1, 1))
            lz.vent.append((s, z0, z1))
            nm = 9
            for i in range(nm + 1): zz = z0 + (z1 - z0) * i / nm; ac.barra((s * X, VY0, zz), (s * X, VY1, zz), .05 if i % 3 else .09, .06, g(.42), up=(s, 0, 0))
            for j in range(4): yy = VY0 + (VY1 - VY0) * j / 3; ac.barra((s * X, yy, z0), (s * X, yy, z1), .06, .05 if j % 3 else .1, g(.42))
            ac.caja(*( (X - .16, X) if s > 0 else (-X, -X + .16)), VY0 - .1, VY0, z0 - .1, z1 + .1, g(.5))
    # --- techo: arco de chapa con cuatro lucernarios (dos por vano, como en la foto)
    p = M['chapa'] = Malla('chapa'); na, nz = 26, 48; dz = (ZF - ZN) / nz
    LUC = []
    def zi(z): return int(round((z - ZN) / dz))
    for b in (1, 3, 5):   # vanos con lucernario
        zc = (FR[b] + FR[b + 1]) / 2
        for s in (-1, 1): i0 = 13 - 7 if s < 0 else 13 + 3; LUC.append((i0, i0 + 4, zi(zc + 1.5), zi(zc - 1.5)))
    sk = lambda i, j: any(a <= i < b and c <= j < d for a, b, c, d in LUC)
    p.grid(lambda i, j: (*arc(-AM + 2 * AM * i / na), ZN + dz * j), na, nz, CHA, sk)
    lz.luc = []
    for a, b, c, d in LUC:
        z0, z1 = ZN + dz * c, ZN + dz * d
        for i in range(a, b):
            A, B = arc(-AM + 2 * AM * i / na, -.12), arc(-AM + 2 * AM * (i + 1) / na, -.12)
            for j in range(3):
                q0, q1 = z0 + (z1 - z0) * j / 3, z0 + (z1 - z0) * (j + 1) / 3; lz.quad([(*A, q0), (*B, q0), (*B, q1), (*A, q1)], (1, 1, 1))
        lz.luc.append((a, b, z0, z1))
        for i in range(a, b + 1): A = arc(-AM + 2 * AM * i / na, .02); ac.barra((*A, z0), (*A, z1), .07, .07, g(.4))
        for zz in (z0, (z0 + z1) / 2, z1):
            for i in range(a, b): ac.barra((*arc(-AM + 2 * AM * i / na, .02), zz), (*arc(-AM + 2 * AM * (i + 1) / na, .02), zz), .07, .08, g(.4))
    # --- pórticos de celosía: patas que se abren hacia arriba y arco de dos cordones
    ns = 16; D = 1.15
    for z in FR:
        det = z < 12
        A = [arc(-AM * .985 + 2 * AM * .985 * i / ns, .16) for i in range(ns + 1)]; Bn = [arc(-AM * .86 + 2 * AM * .86 * i / ns, .16 + D) for i in range(ns + 1)]
        for i in range(ns):
            ac.barra((*A[i], z), (*A[i + 1], z), .11, .11, ACE, up=(0, 0, 1)); ac.barra((*Bn[i], z), (*Bn[i + 1], z), .1, .1, ACE, up=(0, 0, 1))
            if det:
                m = ((Bn[i][0] + Bn[i + 1][0]) / 2, (Bn[i][1] + Bn[i + 1][1]) / 2)
                ac.barra((*A[i], z), (*Bn[i], z), .055, .055, ACE, up=(0, 0, 1)); ac.barra((*(A[i] if i >= ns / 2 else A[i + 1]), z), (*(Bn[i + 1] if i >= ns / 2 else Bn[i]), z), .05, .05, ACE, up=(0, 0, 1))
        for s in (-1, 1):
            O = [(s * (X - .14), y) for y in (0, 1.5, 3.0, 4.5, YE)]; k = Bn[0] if s < 0 else Bn[-1]; I = [(s * (X - .75) + (k[0] - s * (X - .75)) * t, k[1] * t) for t in (0, .25, .5, .75, 1)]
            for i in range(4):
                ac.barra((*O[i], z), (*O[i + 1], z), .13, .13, ACE, up=(0, 0, 1)); ac.barra((*I[i], z), (*I[i + 1], z), .1, .1, ACE, up=(0, 0, 1))
                if det: ac.barra((*O[i], z), (*I[i + 1], z), .07, .07, ACE, up=(0, 0, 1)); ac.barra((*I[i + 1], z), (*O[i + 1], z), .07, .07, ACE, up=(0, 0, 1))
            ac.barra((*k, z), (*(A[0] if s < 0 else A[-1]), z), .09, .09, ACE, up=(0, 0, 1))
            # defensa amarilla al pie
            ac.caja(*((s * (X - .66) - .1, s * (X - .66) + .1)), 0, 1.0, z - .1, z + .1, (.62, .42, .05))
    # --- correas y vigas de arriostre a lo largo
    for i in range(1, 14):
        a = -AM + 2 * AM * i / 14; q = arc(a, .07)
        for z0, z1 in zip(FR[:-1], FR[1:]): ac.barra((*q, z0), (*q, z1), .07, .12, g(.3, CAL))
    for a in (-AM * .55, AM * .55, 0):
        q, q2 = arc(a, .16), arc(a, .16 + D)
        for z0, z1 in zip(FR[:-2], FR[1:-1]):
            ac.barra((*q2, z0), (*q2, z1), .08, .08, ACE); n = 4
            for i in range(n):
                u0, u1 = z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n
                ac.barra((*(q if i % 2 else q2), u0), (*(q2 if i % 2 else q), u1), .055, .055, ACE)
    # vigas de atado y cruces en las paredes
    for s in (-1, 1):
        for y, w in ((3.5, .1), (6.3, .14)):
            for z0, z1 in zip(FR[:-1], FR[1:]): ac.barra((s * (X - .2), y, z0), (s * (X - .2), y, z1), .1, w, ACE)
        for b in (0, 2, 4, 6):
            z0, z1 = FR[b], FR[b + 1]; ac.barra((s * (X - .24), .1, z0), (s * (X - .24), 3.45, z1), .06, .06, ACE); ac.barra((s * (X - .24), 3.45, z0), (s * (X - .24), .1, z1), .06, .06, ACE)
        # cañerías
        for y, r, c in ((2.55, .06, (.36, .1, .07)), (2.72, .045, g(.42)), (1.28, .035, g(.4))): ac.barra((s * (X - .1), y, ZF), (s * (X - .1), y, 12), 2 * r, 2 * r, c)
        for z in (-19.6, -12.2, -6.9, 1.4, 5.8): ac.barra((s * (X - .07), .9, z), (s * (X - .07), 3.6, z), .05, .05, g(.4))
    # --- portón plegadizo del fondo: doce hojas de chapa con marco y cruces, riel amarillo y tímpano arriba
    p = M['porton'] = Malla('porton'); W = 13.8; H = 6.0; nh = 12; z = ZF + .1
    p.grid(lambda i, j: (-W + 2 * W * i / 36, H * j / 8, z), 36, 8, POR)
    for s in (-1, 1): p.grid(lambda i, j, s=s: ((s * X if (i == 0) == (s < 0) else s * W), H * j / 6, z), 1, 6, POR)
    for i in range(nh + 1):
        x = -W + 2 * W * i / nh; ac.barra((x, 0, z + .07), (x, H, z + .07), .16 if i % 2 == 0 else .1, .12, g(.44, CAL), up=(0, 0, 1))
    for i in range(nh):
        x0, x1 = -W + 2 * W * i / nh, -W + 2 * W * (i + 1) / nh
        for y0, y1 in ((.15, 2.05), (2.05, 3.95), (3.95, 5.85)):
            ac.barra((x0, y0, z + .06), (x1, y0, z + .06), .07, .07, g(.42, CAL), up=(0, 0, 1))
            ac.barra((x0, y0, z + .06), (x1, y1, z + .06), .045, .045, g(.42, CAL), up=(0, 0, 1)); ac.barra((x0, y1, z + .06), (x1, y0, z + .06), .045, .045, g(.42, CAL), up=(0, 0, 1))
    ac.barra((-X, H + .16, z + .2), (X, H + .16, z + .2), .34, .3, (.55, .36, .05)); ac.barra((-X, H + .5, z + .12), (X, H + .5, z + .12), .16, .2, ACE)
    p2 = M['timpano'] = Malla('timpano'); n = 30
    p2.grid(lambda i, j: (-X + 2 * X * i / n, H + (max(H, ytecho(-X + 2 * X * i / n)) - H) * j / 5, z), n, 5, g(.24, CAL))
    for i in range(1, 10):
        x = -X + 2 * X * i / 10; ac.barra((x, H + .3, z + .08), (x, ytecho(x), z + .08), .09, .09, g(.34, CAL), up=(0, 0, 1))
    for x0, x1 in ((-7.4, -3.4), (3.4, 7.4)):   # ventanas del tímpano
        lz.quad([(x0, 7.35, z + .05), (x1, 7.35, z + .05), (x1, 8.45, z + .05), (x0, 8.45, z + .05)], (.55, .55, .55)); lz.tim = getattr(lz, 'tim', []) + [(x0, x1)]
        for i in range(7): xx = x0 + (x1 - x0) * i / 6; ac.barra((xx, 7.3, z + .08), (xx, 8.5, z + .08), .05, .05, g(.36))
        for yy in (7.35, 7.9, 8.45): ac.barra((x0, yy, z + .08), (x1, yy, z + .08), .05, .05, g(.36))
    # --- cosas del taller contra las paredes
    ob = M['objetos'] = Malla('objetos'); az, gr, ro = (.05, .075, .11), g(.3), (.5, .03, .02)
    def en(s, z0, z1, y0, y1, d, col): ob.caja(*((X - d, X) if s > 0 else (-X, -X + d)), y0, y1, z0, z1, col)
    for s, z in ((-1, -9.4), (1, -9.0), (-1, 4.2), (1, 6.4)):
        en(s, z, z + 1.0, 0, 2.15, .06, az); en(s, z - .09, z, 0, 2.24, .1, g(.4)); en(s, z + 1.0, z + 1.09, 0, 2.24, .1, g(.4)); en(s, z - .09, z + 1.09, 2.15, 2.25, .1, g(.4)); en(s, z + .3, z + .7, 2.38, 2.58, .05, (.02, .3, .1))
    for s, z in ((-1, -7.9), (1, -13.4), (-1, -16.3), (1, 2.4)): en(s, z, z + .9, .1, 1.95, .42, g(.3, (1, 1, .97))); en(s, z + 1.05, z + 1.55, .9, 1.75, .22, g(.36)); en(s, z + .43, z + .46, .15, 1.9, .43, g(.12))
    for s, z in ((-1, -6.0), (1, -5.4), (-1, -20.2), (1, -19.0), (-1, 1.0)):
        en(s, z, z + .62, 1.15, 1.8, .2, ro); x = s * (X - .3); ob.cil(x, z + .2, .08, .62, .085, ro, 10); ob.cil(x, z + .45, .08, .62, .085, ro, 10); ob.cil(x, z + .2, .62, .74, .035, g(.05), 6)
    # carros de herramientas, bancos y pilas de cubiertas al fondo
    for x, z in ((-11.6, -24.9), (11.2, -25.1), (9.9, -25.2)):
        ob.caja(x - .45, x + .45, .14, 1.0, z - .28, z + .28, ro); ob.caja(x - .47, x + .47, 1.0, 1.05, z - .3, z + .3, g(.07))
        for j in range(5): ob.caja(x - .41, x + .41, .2 + j * .16, .215 + j * .16, z + .28, z + .285, g(.03))
    for x, z, n in ((-12.9, -23.6, 4), (-12.15, -23.9, 3), (12.7, -23.5, 4), (13.0, -22.6, 2), (-13.1, -14.0, 4), (-13.0, -13.1, 3), (13.1, -15.6, 4), (13.0, 4.6, 3)):
        for j in range(n):
            ob.cil(x, z, .02 + j * .36, .33 + j * .36, .35, g(.03), 16, r1=.35, tcol=g(.022)); ob.cil(x, z, .331 + j * .36, .333 + j * .36, .2, g(.12), 12)
    ob.caja(-14.6, -13.8, .86, .93, -22.4, -17.4, (.32, .2, .1)); ob.caja(-14.55, -13.9, .1, .86, -22.3, -21.4, ro); ob.caja(-14.55, -13.9, .1, .86, -18.4, -17.5, ro); ob.caja(-14.5, -14.2, .93, 1.25, -21.0, -20.2, g(.2)); ob.caja(-14.5, -14.1, .93, 1.12, -19.4, -18.9, (.05, .1, .3))
    ob.caja(13.8, 14.6, .86, .93, -12.0, -9.6 - .4, (.32, .2, .1)) if False else None
    for x, z in ((-9.2, -25.6), (-8.55, -25.7), (8.3, -25.7)): ob.cil(x, z, 0, .88, .29, (.05, .12, .28) if x < 0 else (.45, .25, .03), 14, tcol=g(.2))
    # campanas de luz colgadas de los pórticos (LAM: centro de la boca)
    for x, y, z in LAM:
        ob.barra((x, y + .32, z), (x, ytecho(x) - .55, z), .025, .025, g(.16)); ob.cil(x, z, y, y + .30, .30, g(.34), 14, r1=.08)
    # todas las caras de la cáscara miran hacia adentro (Cycles cocina del lado de la normal y el juego dibuja un solo lado)
    for n in ('ladrillo', 'chapa', 'luz', 'porton', 'timpano', 'piso'):
        m = M[n]; o = (0, 4.0, -3.0)
        for k, f in enumerate(m.f):
            a, b, c, d = (m.v[i] for i in f); u = [c[i] - a[i] for i in range(3)]; v = [d[i] - b[i] for i in range(3)]; q = cross(u, v)
            if sum(q[i] * (o[i] - (a[i] + c[i]) / 2) for i in range(3)) < 0: m.f[k] = f[::-1]
    return M
