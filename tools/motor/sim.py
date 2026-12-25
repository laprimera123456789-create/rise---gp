# Motor simulado: cilindros 0D (compresión, combustión, válvulas) acoplados a caños 1D (ecuaciones de Euler con área variable).
# El sonido sale de la presión en las bocas abiertas del escape y de la admisión. Trabajo propio, sin código ajeno.
import math, numpy as np
from numba import njit

R = 287.0; PA = 1.013e5; TA = 300.0


@njit(cache=True, fastmath=True)
def tob(pu, Tu, pd, g):
    """caudal másico por unidad de área efectiva de una tobera, de (pu,Tu) a pd"""
    pr = pd / pu
    if pr >= 1.0: return 0.0
    pc = (2 / (g + 1)) ** (g / (g - 1))
    if pr < pc: pr = pc
    if pr > 0.995:  # tramo casi sin diferencia de presión: recta, para que no vibre alrededor de cero
        a = 0.995; f = math.sqrt(2 * g / (g - 1) * (a ** (2 / g) - a ** ((g + 1) / g))) * (1 - pr) / (1 - a)
    else:
        f = math.sqrt(2 * g / (g - 1) * (pr ** (2 / g) - pr ** ((g + 1) / g)))
    return pu / math.sqrt(R * Tu) * f


@njit(cache=True, fastmath=True)
def valv(pc, Tc, gc, p, rho, gp, Ae, Ap, dx, dt):
    """caudal cilindro→caño (+) o caño→cilindro (−), implícito en la presión de la primera celda"""
    if Ae <= 1e-9: return 0.0
    if pc > p:
        K = gp * R * Tc * dt / (Ap * dx) * .6; a = 0.0; b = Ae * tob(pc, Tc, p, gc); m = b
        for _ in range(7):
            m = .5 * (a + b); f = Ae * tob(pc, Tc, p + K * m, gc)
            if f > m: a = m
            else: b = m
        return .5 * (a + b)
    T = p / (rho * R); K = gp * R * T * dt / (Ap * dx) * .6; a = 0.0; b = Ae * tob(p, T, pc, gp); m = b
    for _ in range(7):
        m = .5 * (a + b); f = Ae * tob(p - K * m, T, pc, gp) if p - K * m > pc else 0.0
        if f > m: a = m
        else: b = m
    return -.5 * (a + b)


@njit(cache=True, fastmath=True)
def hll(rl, ul, pl, rr, ur, pr, g, F):
    cl = math.sqrt(g * pl / rl); cr = math.sqrt(g * pr / rr); sl = min(ul - cl, ur - cr); sr = max(ul + cl, ur + cr)
    El = pl / (g - 1) + .5 * rl * ul * ul; Er = pr / (g - 1) + .5 * rr * ur * ur
    a0 = rl * ul; a1 = rl * ul * ul + pl; a2 = ul * (El + pl); b0 = rr * ur; b1 = rr * ur * ur + pr; b2 = ur * (Er + pr)
    if sl >= 0: F[0] = a0; F[1] = a1; F[2] = a2
    elif sr <= 0: F[0] = b0; F[1] = b1; F[2] = b2
    else:
        d = 1 / (sr - sl); s = sl * sr
        F[0] = (sr * a0 - sl * b0 + s * (rr - rl)) * d; F[1] = (sr * a1 - sl * b1 + s * (rr * ur - rl * ul)) * d; F[2] = (sr * a2 - sl * b2 + s * (Er - El)) * d


@njit(cache=True, fastmath=True)
def mc(a, b):
    if a * b <= 0: return 0.0
    c = .5 * (a + b); s = 1.0 if a > 0 else -1.0
    return s * min(2 * abs(a), 2 * abs(b), abs(c))


@njit(cache=True, fastmath=True)
def cano(i0, n, dx, g, dt, r, m, E, Ac, Al, Ar, D, fr, Tw, FL, FR, W, F, fl):
    """un paso de un caño: MUSCL-Hancock + HLL; FL y FR son los flujos por unidad de área en las puntas"""
    k = dt / dx; gm = g - 1
    for i in range(n):
        j = i0 + i; W[i, 0] = r[j]; u = m[j] / r[j]; W[i, 1] = u; W[i, 2] = max(gm * (E[j] - .5 * m[j] * u), 2e3)
    # estados de cara a medio paso: W[i,3..5] izquierda, W[i,6..8] derecha
    for i in range(n):
        if i == 0 or i == n - 1: d0 = d1 = d2 = 0.0
        else: d0 = mc(W[i, 0] - W[i - 1, 0], W[i + 1, 0] - W[i, 0]); d1 = mc(W[i, 1] - W[i - 1, 1], W[i + 1, 1] - W[i, 1]); d2 = mc(W[i, 2] - W[i - 1, 2], W[i + 1, 2] - W[i, 2])
        j = i0 + i; q0 = W[i, 0]; q1 = W[i, 1]; q2 = W[i, 2]; dA = (Ar[j] - Al[j]) / Ac[j]
        e0 = -.5 * k * (q1 * d0 + q0 * d1 + q0 * q1 * dA); e1 = -.5 * k * (q1 * d1 + d2 / q0); e2 = -.5 * k * (q1 * d2 + g * q2 * d1 + g * q2 * q1 * dA)
        W[i, 3] = max(q0 - .5 * d0 + e0, .02); W[i, 4] = q1 - .5 * d1 + e1; W[i, 5] = max(q2 - .5 * d2 + e2, 2e3)
        W[i, 6] = max(q0 + .5 * d0 + e0, .02); W[i, 7] = q1 + .5 * d1 + e1; W[i, 8] = max(q2 + .5 * d2 + e2, 2e3)
    fl[0, 0] = FL[0]; fl[0, 1] = FL[1]; fl[0, 2] = FL[2]; fl[n, 0] = FR[0]; fl[n, 1] = FR[1]; fl[n, 2] = FR[2]
    for i in range(1, n):
        hll(W[i - 1, 6], W[i - 1, 7], W[i - 1, 8], W[i, 3], W[i, 4], W[i, 5], g, F); fl[i, 0] = F[0]; fl[i, 1] = F[1]; fl[i, 2] = F[2]
    for i in range(n):
        j = i0 + i; a = Al[j] / Ac[j]; b = Ar[j] / Ac[j]; p = W[i, 2]; u = W[i, 1]
        r[j] -= k * (fl[i + 1, 0] * b - fl[i, 0] * a); m[j] += -k * (fl[i + 1, 1] * b - fl[i, 1] * a) + k * p * (b - a); E[j] -= k * (fl[i + 1, 2] * b - fl[i, 2] * a)
        if r[j] < .02: r[j] = .02
        au = abs(u); m[j] -= dt * fr * .5 / D[j] * W[i, 0] * u * au; T = p / (W[i, 0] * R)
        E[j] += dt * (4 / D[j]) * (fr / 8) * W[i, 0] * (au + 12.) * (g * R / gm) * (Tw - T)


@njit(cache=True, fastmath=True)
def punta(rho, u, p, g, pv, rv, F):
    """punta de caño que da a un volumen quieto (pv, rv), con u hacia afuera: sale con la presión del volumen y entra acelerando desde el reposo"""
    c = math.sqrt(g * p / rho); z = rho * c; S = p + z * u - pv
    if S >= 0:
        ub = S / z; pb = pv
        if ub > c: ub = c; pb = max(p - z * (c - u), pv)
        rb = rho * (pb / p) ** (1 / g)
    else:
        x = (-z + math.sqrt(z * z - 2 * rv * S)) / rv; cv = math.sqrt(g * pv / rv); x = min(x, .9 * cv); pb = max(pv - .5 * rv * x * x, .4 * pv); ub = -x; rb = rv * (pb / pv) ** (1 / g)
    F[0] = rb * ub; F[1] = rb * ub * ub + pb; F[2] = ub * (g / (g - 1) * pb + .5 * rb * ub * ub)
    return ub


@njit(cache=True, fastmath=True)
def boca(rho, u, p, g, I, tau, dt, F, Rr):
    """boca abierta con impedancia de radiación (resistencia y masa en paralelo): devuelve presión radiada y nuevo estado"""
    c = math.sqrt(g * p / rho); z = rho * c; pb = Rr * (z * (u - I) + (p - PA)) / (1 + Rr); lim = .6 * PA
    if pb > 3 * PA: pb = 3 * PA
    if pb < -lim: pb = -lim
    I += dt * pb / (z * tau); ub = punta(rho, u, p, g, PA + pb, PA / (R * TA), F)
    return pb, I, ub


@njit(cache=True, fastmath=True)
def corre4(nst, nrec, dt, w, PI, PD, r, m, E, Ac, Al, Ar, D, cyl, ph, qf, wj, cam, vv, vol, ori, nz, out, info, seed, tra, pop):
    """motor de 4 tiempos.  PI: i0,n,tipoIzq,idxIzq,tipoDer,idxDer,salida   PD: dx,g,f,Tw,tau,mariposa
       tipos de punta: 0 cerrada, 1 válvula de escape, 2 volumen, 3 boca abierta, 4 válvula de admisión"""
    np.random.seed(seed); nP = PI.shape[0]; nC = ph.shape[0]; nV = vol.shape[0]; mx = 0
    for q in range(nP): mx = max(mx, PI[q, 1])
    W = np.zeros((mx, 9)); fl = np.zeros((mx + 1, 3)); F = np.zeros(3); FL = np.zeros((nP, 3)); FR = np.zeros((nP, 3)); I = np.zeros((nP, 2))
    rr, ll, Ap, Vc, gc, B, qa, ths, dth = cyl; EVO, EVC, IVO, IVC, AeX, AeI = cam
    mc_ = np.zeros(nC); Uc = np.zeros(nC); Qc = np.zeros(nC); mr = np.zeros(nC); air = np.zeros(nC)
    pcyl = np.zeros(nC); Tcyl = np.zeros(nC); dm = np.zeros(nV); dU = np.zeros(nV); cp = gc * R / (gc - 1); four = 4 * math.pi; Sp = 2 * rr * w / math.pi
    ns = np.zeros(nC); ni = np.zeros(nC); nk = 0.0; pmx = 0.0
    for k in range(nC):
        th = ph[k] % four; x = rr * (1 - math.cos(th)) + ll - math.sqrt(ll * ll - (rr * math.sin(th)) ** 2); V = Vc + Ap * x; mc_[k] = PA * V / (R * 700.); Uc[k] = PA * V / (gc - 1); mr[k] = PA * Vc / (R * 900)
    for s in range(nst):
        t = s * dt; rec = s >= nst - nrec
        for j in range(nV): dm[j] = 0; dU[j] = 0
        # cilindros
        for k in range(nC):
            tot = w * t + ph[k]; cy = int(tot / four); th = tot - cy * four; thd = th * 180 / math.pi
            sn = math.sin(th); q = math.sqrt(ll * ll - (rr * sn) ** 2); x = rr * (1 - math.cos(th)) + ll - q; V = Vc + Ap * x; dV = Ap * rr * sn * (1 + rr * math.cos(th) / q) * w
            p = (gc - 1) * Uc[k] / V; T = p * V / (mc_[k] * R); pcyl[k] = p; Tcyl[k] = T
            c2 = min(cy if thd < 360 else cy + 1, qf.shape[1] - 1); a0 = ths + wj[k, c2]; hr = 0.0
            rel = thd - a0 if thd < 360 else thd - 720 - a0
            if Qc[k] > 0 and 0 <= rel < dth * 1.25:
                y = rel / dth; hr = Qc[k] * 5 * 3 * y * y * math.exp(-5 * y ** 3) / dth * (w * 180 / math.pi)
            # pérdida a la pared (Woschni simplificado)
            h = 3.26 * B ** -.2 * (p * 1e-3) ** .8 * T ** -.55 * (2.28 * Sp + (3.0 * Sp if hr > 0 else 0)) ** .8; Aw = 2 * Ap + math.pi * B * (x + .004)
            Uc[k] += dt * (-p * dV + hr - h * Aw * (T - 480.))
            if rec: info[0] += p * dV * dt
            if p > pmx: pmx = p
            if rec and k == 0 and tra.shape[0] > 0:
                o = s - nst + nrec; tra[o, 0] = thd; tra[o, 1] = p; tra[o, 2] = mc_[0]; tra[o, 5] = T
                for q in range(nP):
                    if PI[q, 2] == 1 and PI[q, 3] == 0: j = PI[q, 0]; tra[o, 3] = (PD[q, 1] - 1) * (E[j] - .5 * m[j] ** 2 / r[j])
                    if PI[q, 4] == 4 and PI[q, 5] == 0: j = PI[q, 0] + PI[q, 1] - 1; tra[o, 4] = (PD[q, 1] - 1) * (E[j] - .5 * m[j] ** 2 / r[j])
        # cañería: flujos en las puntas
        for q in range(nP):
            i0 = PI[q, 0]; n = PI[q, 1]; dx = PD[q, 0]; g = PD[q, 1]
            for lado in range(2):
                ty = PI[q, 2 + 2 * lado]; ix = PI[q, 3 + 2 * lado]; j = i0 if lado == 0 else i0 + n - 1; FF = FL[q] if lado == 0 else FR[q]; sg = 1.0 if lado == 0 else -1.0
                rho = r[j]; u = m[j] / rho; p = max((g - 1) * (E[j] - .5 * m[j] * u), 2e3); A = Al[j] if lado == 0 else Ar[j]
                if ty == 0: FF[0] = 0; FF[1] = p; FF[2] = 0
                elif ty == 1 or ty == 4:
                    tot = w * t + ph[ix]; thd = (tot - int(tot / four) * four) * 180 / math.pi
                    if ty == 1: o = EVO; c = EVC; Ae = AeX
                    else: o = IVO; c = IVC; Ae = AeI
                    y = (thd - o) / (c - o)
                    if y < 0 or y > 1: mm = 0.0
                    else:
                        lf = math.sin(math.pi * y); lf = lf ** 1.35; mm = valv(pcyl[ix], Tcyl[ix], gc, p, rho, g, Ae * lf, A, dx, dt)
                        # turbulencia del chorro en la válvula
                        if ty == 1: ns[ix] += .55 * (np.random.normal() - ns[ix]); mm *= max(0.0, 1 + nz[0] * ns[ix])
                        else: ni[ix] += .4 * (np.random.normal() - ni[ix]); mm *= max(0.0, 1 + nz[1] * ni[ix])
                    if mm >= 0: hh = cp * Tcyl[ix]; mc_[ix] -= mm * dt; Uc[ix] -= mm * hh * dt
                    else: hh = g * R / (g - 1) * p / (rho * R); mc_[ix] -= mm * dt; Uc[ix] -= mm * hh * dt
                    if ty == 4: air[ix] -= mm * dt
                    FF[0] = sg * mm / A; FF[1] = p + (mm / A) ** 2 / rho; FF[2] = sg * mm * hh / A
                elif ty == 2:
                    Vj = vol[ix, 0]; gj = vol[ix, 3]; pj = (gj - 1) * vol[ix, 2] / Vj; rj = vol[ix, 1] / Vj
                    punta(rho, -sg * u, p, g, pj, rj, FF); FF[0] *= -sg; FF[2] *= -sg
                    dm[ix] -= sg * FF[0] * A * dt; dU[ix] -= sg * FF[2] * A * dt
                elif ty == 3:
                    mar = PD[q, 5]
                    if mar < .97:  # mariposa casi cerrada: orificio chico a la atmósfera
                        mm = valv(PA, TA, 1.4, p, rho, g, A * mar, A, dx, dt); hh = 1.4 * R / .4 * TA if mm > 0 else g * R / (g - 1) * p / (rho * R)
                        FF[0] = sg * mm / A; FF[1] = p + (mm / A) ** 2 / rho; FF[2] = sg * mm * hh / A; pb = -mm / A * 343. * .12; ub = -mm / (A * 1.2)
                    else:
                        pb, I[q, lado], ub = boca(rho, -sg * u, p, g, I[q, lado], PD[q, 4], dt, FF, 1.0)
                        FF[0] *= -sg; FF[2] *= -sg
                    if rec: o = PI[q, 6]; out[2 * o, s - nst + nrec] += pb; out[2 * o + 1, s - nst + nrec] += ub
        for q in range(nP):
            cano(PI[q, 0], PI[q, 1], PD[q, 0], PD[q, 1], dt, r, m, E, Ac, Al, Ar, D, PD[q, 2], PD[q, 3], FL[q], FR[q], W, F, fl)
        # orificios entre volúmenes (turbina, válvula de alivio)
        for q in range(ori.shape[0]):
            a = int(ori[q, 0]); b = int(ori[q, 1]); ga = vol[a, 3]; pa = (ga - 1) * vol[a, 2] / vol[a, 0]; pb = (vol[b, 3] - 1) * vol[b, 2] / vol[b, 0]
            if pa >= pb: Ta = pa * vol[a, 0] / (vol[a, 1] * R); mm = ori[q, 2] * tob(pa, Ta, pb, ga); e = mm * ga * R / (ga - 1) * Ta * ori[q, 3]
            else: Ta = pb * vol[b, 0] / (vol[b, 1] * R); mm = -ori[q, 2] * tob(pb, Ta, pa, ga); e = mm * ga * R / (ga - 1) * Ta
            nk += .5 * (np.random.normal() - nk); mm *= 1 + nz[2] * nk
            dm[a] -= mm * dt; dU[a] -= e / (ori[q, 3] if mm > 0 else 1) * dt; dm[b] += mm * dt; dU[b] += e * dt
        for j in range(pop.shape[0]):
            y = (t - pop[j, 0]) / pop[j, 1]
            if 0 <= y < 1: dU[int(pop[j, 3])] += pop[j, 2] * 6 * y * (1 - y) / pop[j, 1] * dt
        for j in range(nV):
            if vol[j, 4] > 0: continue  # presión fija (cámara de admisión con turbo)
            vol[j, 1] = max(vol[j, 1] + dm[j], .04 * vol[j, 0]); vol[j, 2] = max(vol[j, 2] + dU[j], 1e4 * vol[j, 0] / (vol[j, 3] - 1))
        # cierre de admisión: cuánto combustible quema en el próximo ciclo
        for k in range(nC):
            tot = w * t + ph[k]; cy = int(tot / four); thd = (tot - cy * four) * 180 / math.pi; d = w * dt * 180 / math.pi
            if thd >= EVC and thd - d < EVC: mr[k] = mc_[k]; air[k] = 0
            if thd >= IVC and thd - d < IVC:
                fr = max(0.0, min(air[k], mc_[k])); Qc[k] = qa * fr * qf[k, min(cy + 1, qf.shape[1] - 1)]
                if rec: info[1] += fr
            mc_[k] = max(mc_[k], 1e-7); Uc[k] = max(Uc[k], 1e-2)
    info[2] = pmx
    return 0


def caño(L, D, dx):
    """celdas de un caño: L largo, D diámetro (número, o lista de [posición, diámetro] para conos)"""
    n = max(4, int(round(L / dx))); d = L / n; xf = np.arange(n + 1) * d
    if np.isscalar(D): Df = np.full(n + 1, float(D))
    else: a = np.array(D, float); Df = np.interp(xf, a[:, 0], a[:, 1])
    Af = math.pi / 4 * Df ** 2; Ac = (Af[:-1] + np.sqrt(Af[:-1] * Af[1:]) + Af[1:]) / 3
    return dict(n=n, dx=d, Al=Af[:-1], Ar=Af[1:], Ac=Ac, D=.5 * (Df[:-1] + Df[1:]))


class Red:
    """arma los arreglos de cañería y volúmenes"""
    def __init__(s): s.p = []; s.v = []; s.o = []; s.ns = 0; s.nom = []
    def vol(s, V, p=PA, T=300., g=1.4, fijo=0): s.v.append([V, p * V / (R * T), p * V / (g - 1), g, fijo]); return len(s.v) - 1
    def sal(s, nom): s.nom.append(nom); s.ns += 1; return s.ns - 1
    def tubo(s, L, D, izq, der, dx=.0085, g=1.33, f=.03, T=900., Tw=700., sal=0, mar=1.0):
        c = caño(L, D, dx); a = c['D'][-1] / 2 if der[0] == 3 else c['D'][0] / 2; cs = math.sqrt(g * R * T); s.p.append(dict(c=c, izq=izq, der=der, g=g, f=f, T=T, Tw=Tw, tau=.6133 * a / cs, sal=sal, mar=mar)); return len(s.p) - 1
    def orif(s, a, b, A, ek=1.0): s.o.append([a, b, A, ek]); return len(s.o) - 1
    def arma(s):
        i0 = 0; PI = []; PD = []; r = []; E = []; Ac = []; Al = []; Ar = []; D = []
        for p in s.p:
            c = p['c']; n = c['n']; PI.append([i0, n, p['izq'][0], p['izq'][1], p['der'][0], p['der'][1], p['sal']]); PD.append([c['dx'], p['g'], p['f'], p['Tw'], p['tau'], p['mar']]); i0 += n
            p0 = p.get('p0', PA); r += [p0 / (R * p['T'])] * n; E += [p0 / (p['g'] - 1)] * n; Ac.append(c['Ac']); Al.append(c['Al']); Ar.append(c['Ar']); D.append(c['D'])
        return np.array(PI, np.int64), np.array(PD, float), np.array(r), np.zeros(i0), np.array(E), np.concatenate(Ac), np.concatenate(Al), np.concatenate(Ar), np.concatenate(D), np.array(s.v, float), (np.array(s.o, float) if s.o else np.zeros((0, 4)))


@njit(cache=True, fastmath=True)
def corre2(nst, nrec, dt, w, PI, PD, r, m, E, Ac, Al, Ar, D, cyl, lum, carb, qf, wj, nz, out, info, seed, tra):
    """monocilíndrico de 2 tiempos con cárter, transfers, válvula de láminas y escape de expansión.
       caño 0: escape (izq lumbrera, der boca)   caño 1: admisión (izq boca, der láminas)"""
    np.random.seed(seed); mx = max(PI[0, 1], PI[1, 1]); W = np.zeros((mx, 9)); fl = np.zeros((mx + 1, 3)); F = np.zeros(3); FL = np.zeros((2, 3)); FR = np.zeros((2, 3)); I0 = 0.0; I1 = 0.0
    rr, ll, Ap, Vc, gc, B, qa, ths, dth, Vcm = cyl; xe, we, xt, wt, Ar0, Ymin = lum; two = 2 * math.pi; Sp = 2 * rr * w / math.pi; S = 2 * rr
    V = Vc + Ap * S * .5; mm_ = PA * V / (R * 600); U = PA * V / (gc - 1); Y = .6; Vk = Vcm + Ap * S * .5; mk = PA * Vk / (R * 330); Uk = PA * Vk / .4
    Qc = 0.0; are = 0.0; ns = 0.0; ni = 0.0; Yp = .3; cyp = -1; cp = gc * R / (gc - 1); cpa = 1.4 * R / .4; enc = 0; vu = 0; pmx = 0.0; fresco = 0.0; ycer = False
    for s in range(nst):
        tot = w * s * dt; cy = int(tot / two); th = tot - cy * two; thd = th * 180 / math.pi; rec = s >= nst - nrec
        sn = math.sin(th); q = math.sqrt(ll * ll - (rr * sn) ** 2); x = rr * (1 - math.cos(th)) + ll - q; V = Vc + Ap * x; dV = Ap * rr * sn * (1 + rr * math.cos(th) / q) * w; Vk = Vcm + Ap * (S - x)
        p = (gc - 1) * U / V; T = p * V / (mm_ * R); pk = .4 * Uk / Vk; Tk = pk * Vk / (mk * R); c2 = min(cy if thd < 180 else cy + 1, qf.shape[0] - 1); a0 = ths + wj[c2]; rel = thd - a0 if thd < 180 else thd - 360 - a0; hr = 0.0
        if Qc > 0 and 0 <= rel < dth * 1.25: y = rel / dth; hr = Qc * 15 * y * y * math.exp(-5 * y ** 3) / dth * (w * 180 / math.pi)
        h = 3.26 * B ** -.2 * (p * 1e-3) ** .8 * T ** -.55 * (2.28 * Sp + (3. * Sp if hr > 0 else 0)) ** .8; U += dt * (-p * dV + hr - h * (2 * Ap + math.pi * B * (x + .003)) * (T - 470.)); Uk += dt * (pk * dV)
        if rec: info[0] += (p - pk) * dV * dt
        if p > pmx: pmx = p
        # lumbrera de escape
        j = PI[0, 0]; g = PD[0, 1]; rho = r[j]; u = m[j] / rho; pc = max((g - 1) * (E[j] - .5 * m[j] * u), 2e3); A = Al[j]; Ae = 0.0
        if x > xe: hp = x - xe; Ae = we * hp * min(1.0, .45 + hp / .010) * .75
        mm = valv(p, T, gc, pc, rho, g, Ae, A, PD[0, 0], dt); ns += .5 * (np.random.normal() - ns); mm *= max(0.0, 1 + nz[0] * ns)
        if mm >= 0: hh = cp * T; Yp += (Y - Yp) * min(1.0, mm * dt / 4e-6)
        else: hh = g * R / (g - 1) * pc / (rho * R); Y += (-mm) * dt * (Yp - Y) / mm_
        FL[0, 0] = mm / A; FL[0, 1] = pc + (mm / A) ** 2 / rho; FL[0, 2] = mm * hh / A; mm_ -= mm * dt; U -= mm * hh * dt
        # transfers
        if x > xt:
            At = wt * (x - xt) * .7
            if pk > p: mt = At * tob(pk, Tk, p, 1.4); e = mt * cpa * Tk; Y += mt * dt * (1 - Y) / mm_; mm_ += mt * dt; U += e * dt; mk -= mt * dt; Uk -= e * dt
            else: mt = At * tob(p, T, pk, gc); e = mt * cp * T; mm_ -= mt * dt; U -= e * dt; mk += mt * dt; Uk += e * dt
        # láminas de admisión
        j = PI[1, 0] + PI[1, 1] - 1; rh = r[j]; uu = m[j] / rh; pi = max(.4 * (E[j] - .5 * m[j] * uu), 2e3); A = Ar[j]; dp = pi - pk; ob = min(1.0, max(0.0, dp / 1.6e4)) ** .7; are += (ob - are) * min(1.0, dt / 9e-5)
        mi = 0.0
        if are > 1e-3: mi = -valv(pk, Tk, 1.4, pi, rh, 1.4, Ar0 * are, A, PD[1, 0], dt); ni += .5 * (np.random.normal() - ni); mi *= max(0.0, 1 + nz[1] * ni)
        hi = cpa * pi / (rh * R) if mi > 0 else cpa * Tk; FR[1, 0] = mi / A; FR[1, 1] = pi + (mi / A) ** 2 / rh; FR[1, 2] = mi * hi / A; mk += mi * dt; Uk += mi * hi * dt
        # bocas
        j = PI[0, 0] + PI[0, 1] - 1; rho = r[j]; u = m[j] / rho; pc = max((g - 1) * (E[j] - .5 * m[j] * u), 2e3); pb, I0, ub = boca(rho, u, pc, g, I0, PD[0, 4], dt, F, 1.0); FR[0, 0] = F[0]; FR[0, 1] = F[1]; FR[0, 2] = F[2]
        if rec: o = s - nst + nrec; out[0, o] = pb; out[1, o] = ub
        j = PI[1, 0]; rh = r[j]; uu = m[j] / rh; pi = max(.4 * (E[j] - .5 * m[j] * uu), 2e3); mar = carb
        if mar < .97: A = Al[j]; mi = valv(PA, TA, 1.4, pi, rh, 1.4, A * mar, A, PD[1, 0], dt); hh = cpa * TA if mi > 0 else cpa * pi / (rh * R); FL[1, 0] = mi / A; FL[1, 1] = pi + (mi / A) ** 2 / rh; FL[1, 2] = mi * hh / A; pb = -mi / A * 343. * .12; ub = -mi / (A * 1.2)
        else: pb, I1, ub = boca(rh, -uu, pi, 1.4, I1, PD[1, 4], dt, F, 1.0); FL[1, 0] = -F[0]; FL[1, 1] = F[1]; FL[1, 2] = -F[2]
        if rec: out[2, o] = pb; out[3, o] = ub
        for q_ in range(2): cano(PI[q_, 0], PI[q_, 1], PD[q_, 0], PD[q_, 1], dt, r, m, E, Ac, Al, Ar, D, PD[q_, 2], PD[q_, 3], FL[q_], FR[q_], W, F, fl)
        # cierre del escape: cuánta mezcla fresca quedó.  Con poca, no enciende (el petardeo típico de un 2 tiempos sin carga)
        if x <= xe and thd > 180 and not ycer:
            ycer = True; vu += 1; fr = Y * mm_; k2 = min(cy + 1, qf.shape[0] - 1)
            if Y > Ymin * (1 + .12 * wj[k2] / 2.): Qc = qa * fr * qf[k2]; enc += 1
            else: Qc = 0.0
            if rec: info[1] += fr
            fresco = fr
        if thd < 180: ycer = False
        if 60 < thd < 62 and Qc > 0: Y = 0.0
        mm_ = max(mm_, 1e-7); U = max(U, 1e-2); mk = max(mk, 1e-6); Uk = max(Uk, 1.); Y = min(1.0, max(0.0, Y))
        if rec and tra.shape[0] > 0: tra[o, 0] = thd; tra[o, 1] = p; tra[o, 2] = Y; tra[o, 3] = pc; tra[o, 4] = pk; tra[o, 5] = T
    info[2] = pmx; info[3] = enc / max(1, vu)
    return 0
