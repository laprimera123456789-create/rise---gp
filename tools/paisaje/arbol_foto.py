# árboles, paso 2: python3 arbol_foto.py NOMBRE OBJETO SALIDA.png ALTO MUESTRAS [GIRO]   (necesita el módulo bpy de Blender)
# foto de un árbol escaneado (CC0) para usarlo como impostor: vista de frente, luz de cielo pareja, fondo transparente
import bpy,sys,math,os
from mathutils import Vector
a,ob,sal,H,smp=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]);giro=float(sys.argv[6]) if len(sys.argv)>6 else 0
bpy.ops.wm.open_mainfile(filepath=os.path.dirname(os.path.abspath(__file__))+f'/arb/in/{a}/{a}.blend',load_ui=False,use_scripts=False)
sc=bpy.context.scene;O=bpy.data.objects[ob]
for o in list(bpy.data.objects):
    if o is not O:bpy.data.objects.remove(o,do_unlink=True)
if O.name not in sc.collection.all_objects:sc.collection.objects.link(O)
for c in bpy.data.collections:c.hide_render=False;c.hide_viewport=False
O.hide_render=False;O.hide_viewport=False;O.parent=None;O.location=(0,0,0);O.rotation_mode='XYZ';O.rotation_euler=(0,0,math.radians(giro));bpy.context.view_layer.update()
import numpy as np
n=len(O.data.vertices);v=np.empty(n*3,np.float32);O.data.vertices.foreach_get('co',v);v=v.reshape(-1,3);M=np.array(O.matrix_world);w=v@M[:3,:3].T+M[:3,3];lo,hi=np.percentile(w,.02,0),np.percentile(w,99.98,0);zlo=w[:,2].min();zhi=w[:,2].max()
cx=(lo[0]+hi[0])/2;W=max(hi[0]-lo[0],.1)*1.03;h=zhi-max(zlo,0);z0=max(zlo,0)
cam=bpy.data.cameras.new('c');cam.type='ORTHO';C=bpy.data.objects.new('c',cam);sc.collection.objects.link(C);C.location=(cx,lo[1]-50,z0+h/2);C.rotation_euler=(math.pi/2,0,0);cam.clip_end=300;sc.camera=C
rx=max(8,int(round(H*W/h/8))*8);sc.render.resolution_x=rx;sc.render.resolution_y=H;sc.render.resolution_percentage=100;cam.sensor_fit='VERTICAL';cam.ortho_scale=h
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;nt=wd.node_tree;nt.nodes.clear();ou=nt.nodes.new('ShaderNodeOutputWorld');bg=nt.nodes.new('ShaderNodeBackground');tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.6;mr.inputs[2].default_value=.8;mr.inputs[3].default_value=.22;mr.inputs[4].default_value=1.25
nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs['Z'],mr.inputs[0]);nt.links.new(mr.outputs[0],bg.inputs['Strength']);nt.links.new(bg.outputs[0],ou.inputs[0])
sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=smp;cy.use_adaptive_sampling=True;cy.max_bounces=4;cy.diffuse_bounces=2;cy.transparent_max_bounces=24;cy.transmission_bounces=3;cy.use_denoising=True;sc.render.film_transparent=True;sc.render.threads_mode='AUTO'
sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=0;sc.view_settings.gamma=1;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.filepath=sal;bpy.ops.render.render(write_still=True)
print('MED',a,ob,'ancho',round(float(W),2),'alto',round(float(h),2),'px',rx,H)
