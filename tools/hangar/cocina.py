# Cocina la luz del hangar con Cycles y la guarda por vértice.  python3 cocina.py MODO [muestras]
#   ver: render de prueba con cajas del tamaño de los autos   |   luz: cocina y escribe luz.npz
import bpy, sys, math, numpy as np, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo
modo = sys.argv[1] if len(sys.argv) > 1 else 'ver'; SP = int(sys.argv[2]) if len(sys.argv) > 2 else 64
AQ = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
B = lambda p: (p[0], -p[2], p[1])
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SP; cy.max_bounces = 8; cy.diffuse_bounces = 7; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 6; sc.render.threads_mode = 'AUTO'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.75, .87, 1, 1); bg.inputs[1].default_value = 1.6
def mat(n, atr=True, emi=None):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial')
    if emi: e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*emi[1], 1); e.inputs[1].default_value = emi[0]; t.links.new(e.outputs[0], o.inputs[0]); return m
    d = t.nodes.new('ShaderNodeBsdfDiffuse'); a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'alb'; t.links.new(a.outputs[0], d.inputs[0]); t.links.new(d.outputs[0], o.inputs[0]); return m
# radiancia de cada abertura (la misma unidad que usa el juego en los reflejos)
E = {'vent': 5.2, 'luc': 10.5, 'tim': 3.0}
M = geo.arma(); OB = {}; COL = bpy.context.collection
ALB = {'piso': (.33, .315, .285)}
for n, m in M.items():
    if n == 'luz':
        # tres emisores según la altura y la posición
        for k, f in (('vent', lambda q: abs(q[0][0]) > geo.X), ('tim', lambda q: q[0][2] < geo.ZF + 1 and abs(q[0][0]) < geo.X), ('luc', lambda q: abs(q[0][0]) <= geo.X and q[0][2] > geo.ZF + 1)):
            fs = [x for x in m.f if f([m.v[i] for i in x])]; me = bpy.data.meshes.new(k); vs = [B(m.v[i]) for x in fs for i in x]; me.from_pydata(vs, [], [tuple(range(i * 4, i * 4 + 4)) for i in range(len(fs))]); o = bpy.data.objects.new(k, me); COL.objects.link(o)
            me.materials.append(mat(k, emi=(E[k], (.90, .96, 1.0) if k != 'luc' else (.97, .99, 1.0))))
        continue
    me = bpy.data.meshes.new(n); me.from_pydata([B(p) for p in m.b], [], m.f); me.update(); a = me.color_attributes.new('alb', 'FLOAT_COLOR', 'POINT')
    c = np.ones((len(m.v), 4), np.float32); c[:, :3] = np.array(m.c, np.float32) if n not in ALB else ALB[n]; a.data.foreach_set('color', c.ravel())
    l = me.color_attributes.new('luz', 'FLOAT_COLOR', 'POINT'); o = bpy.data.objects.new(n, me); COL.objects.link(o); me.materials.append(mat(n)); OB[n] = o
# portón del frente abierto: entra el cielo (plano luminoso detrás de la cámara)
def panel(n, P, s, c):
    me = bpy.data.meshes.new(n); me.from_pydata([B(p) for p in P], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new(n, me); COL.objects.link(o); me.materials.append(mat(n, emi=(s, c))); return o
GR = {'luc': [bpy.data.objects['luc']], 'vent': [bpy.data.objects['vent'], bpy.data.objects['tim']], 'frente': [], 'lampA': [], 'lampB': []}
GR['frente'].append(panel('frente', [(12, 0.05, geo.ZN), (-12, 0.05, geo.ZN), (-12, 6.2, geo.ZN), (12, 6.2, geo.ZN)], 1.0, (.93, .97, 1.0)))
# campanas: luz de disco hacia abajo; van en dos grupos (las de arriba de los autos y las del fondo) para poder mezclarlas aparte
for x, y, z in geo.LAM:
    l = bpy.data.lights.new('lam', 'AREA'); l.shape = 'DISK'; l.size = .5; l.spread = math.radians(104); l.energy = 700; l.color = (1.0, .87, .70)
    o = bpy.data.objects.new('lam', l); COL.objects.link(o); o.location = B((x, y + .01, z)); GR['lampA' if z > -10 else 'lampB'].append(o)
# mezcla de cada grupo: 1 = como se cocinó.  La misma tabla usa exporta.py
MEZ = eval(os.environ.get('MEZ', "dict(luc=.34,vent=.13,frente=.10,lampA=1.0,lampB=.12)"))
def pon(k, f):
    for o in GR[k]:
        if o.type == 'LIGHT': o.data.energy = 700 * f
        else:
            n = [q for q in o.data.materials[0].node_tree.nodes if q.type == 'EMISSION'][0]; n.inputs[1].default_value = {'luc': 10.5, 'vent': 5.2, 'tim': 3.0, 'frente': 3.4}[o.name] * f
        o.hide_render = f <= 0
bg.inputs[1].default_value = 0
if modo == 'ver':
    for k in GR: pon(k, MEZ[k])
    AU = [(1.1, .5, 1.75)] * 3 + [(1.75, 1.05, 4.45), (1.85, 1.05, 4.76), (1.9, 1.05, 4.98), (1.91, 1.05, 5.28), (1.9, 1.05, 5.41)]
    PS = eval(os.environ.get('PS', 'None')) or [(-2.9, 5.2, .5), (0, 5.9, -.35), (2.9, 5.2, -.6), (-6.4, .6, .75), (-1.9, -.6, .55), (3.0, -.4, -.5), (7.4, .8, -.8), (.6, -5.6, .3)]
    for i, ((x, z, h), (a, b, c)) in enumerate(zip(PS, AU)):
        me = bpy.data.meshes.new('c'); q = geo.Malla('c'); q.caja(-a / 2, a / 2, .08, b * .55, -c / 2, c / 2, (0, 0, 0), True); q.caja(-a * .2, a * .2, b * .5, b, -c * .3, c * .1, (0, 0, 0)); ch, sh = math.cos(h), math.sin(h)
        me.from_pydata([B((x + p[0] * ch + p[2] * sh, p[1], z - p[0] * sh + p[2] * ch)) for p in q.v], [], q.f); at = me.color_attributes.new('alb', 'FLOAT_COLOR', 'POINT'); cc = np.ones((len(q.v), 4), np.float32); cc[:, :3] = (.5, .03, .02); at.data.foreach_set('color', cc.ravel()); o = bpy.data.objects.new('c%d' % i, me); COL.objects.link(o); me.materials.append(mat('c'))
    cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); COL.objects.link(co); sc.camera = co
    P = eval(os.environ.get('CAM', '((0,3.3,14.6),(0,1.9,0),40)')); from mathutils import Vector
    co.location = B(P[0]); co.rotation_euler = (Vector(B(P[1])) - Vector(B(P[0]))).to_track_quat('-Z', 'Y').to_euler(); cd.sensor_fit = 'VERTICAL'; cd.angle = math.radians(P[2]); cd.clip_end = 200
    sc.render.resolution_x, sc.render.resolution_y = eval(os.environ.get('RES', '(986,452)')); cy.use_denoising = True; sc.view_settings.view_transform = 'Filmic' if 'Filmic' in [v.name for v in type(sc.view_settings).bl_rna.properties['view_transform'].enum_items] else 'AgX'; sc.view_settings.exposure = float(os.environ.get('EXP', '-.4'))
    sc.render.image_settings.file_format = 'JPEG'; sc.render.filepath = AQ + '/' + os.environ.get('SAL', 'ver.jpg'); bpy.ops.render.render(write_still=True)
else:
    sc.render.bake.target = 'VERTEX_COLORS'; sc.render.bake.use_pass_direct = sc.render.bake.use_pass_indirect = True; sc.render.bake.use_pass_color = False; R = {}
    for k in GR:
        for j in GR: pon(j, 1 if j == k else 0)
        for n, o in OB.items():
            cy.samples = SP if n in ('acero', 'objetos') else SP * 5
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; ca = o.data.color_attributes; ca.active_color = ca['luz']
            bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS'); c = np.empty(len(o.data.vertices) * 4, np.float32); o.data.color_attributes['luz'].data.foreach_get('color', c); c = c.reshape(-1, 4)[:, :3].copy(); R[k + '_' + n] = c
            print(k, n, len(c), 'media', c.mean(0).round(3), 'max', c.max().round(2), 'negros', int((c.max(1) < .001).sum()), flush=True)
    np.savez_compressed(AQ + '/luz.npz', **R)
