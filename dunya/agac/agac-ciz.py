# Tree Small 02: bütün ağacın görünümü, dal kartı, sadeleşmiş gövde ve yaprak yerleri
import sys;sys.path.insert(0,'lib')
import bpy,math,json,numpy as np
bpy.ops.wm.open_mainfile(filepath='/tmp/ph/tree_small_02/tree_small_02_4k.blend',use_scripts=False)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False;s.render.film_transparent=True;s.view_settings.view_transform='Standard';s.cycles.transparent_max_bounces=24
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');bg.inputs[0].default_value=(1,1,1,1);bg.inputs[1].default_value=1.3
for o in list(bpy.data.objects):
    if o.type in('LIGHT','CAMERA'):bpy.data.objects.remove(o)
cd=bpy.data.cameras.new('c');cd.type='ORTHO';c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);s.camera=c;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.resolution_x=s.render.resolution_y=768
T=bpy.data.objects['tree_small_02_LOD1']
for o in bpy.data.objects:
    if o.type in('MESH','CURVE'):o.hide_render=o is not T
def shot(f,at,size,back=8):
    cd.ortho_scale=size;c.location=(at[0],at[1]-back,at[2]);c.rotation_euler=(math.pi/2,0,0);s.render.filepath=f;bpy.ops.render.render(write_still=True)
shot('/tmp/ts_all.png',(0,0,2.3),4.8)
m=T.data;n=len(m.polygons);mi=np.zeros(n,'i4');m.polygons.foreach_get('material_index',mi);ce=np.zeros(n*3);m.polygons.foreach_get('center',ce);ce=ce.reshape(-1,3);names=[x.material.name for x in T.material_slots];L=ce[mi==names.index('tree_small_02_leaves')];print(names,len(L),L.min(0),L.max(0))
R=np.random.default_rng(3);np.save('/tmp/yaprak.npy',L[R.choice(len(L),min(60000,len(L)),False)].astype('f4'))
# en yoğun üç yerden küre keserek dal kartları
import bmesh
from scipy.spatial import cKDTree as K
t=K(L);cand=L[R.choice(len(L),400)];cnt=t.query_ball_point(cand,.42,return_length=True);out=[]
for i in np.argsort(-cnt):
    if all(np.linalg.norm(cand[i]-q)>.9 for q in out):out.append(cand[i])
    if len(out)==3:break
for j,q in enumerate(out):
    d=m.copy();o=bpy.data.objects.new('k%d'%j,d);s.collection.objects.link(o);b=bmesh.new();b.from_mesh(d);b.faces.ensure_lookup_table();far=np.linalg.norm((ce-q)*[1,1,1],axis=1)>.40;bmesh.ops.delete(b,geom=[b.faces[k] for k in np.where(far)[0]],context='FACES');b.to_mesh(d);b.free();T.hide_render=True;shot(f'/tmp/ts_k{j}.png',q,.84);o.hide_render=True;print(q,cnt.max())
