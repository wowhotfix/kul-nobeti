# çam fidanını yandan, arka planı saydam çizer: büyük çamların dal kartı
import sys;sys.path.insert(0,'lib')
import bpy,math
bpy.ops.wm.open_mainfile(filepath='/tmp/ph/pine_sapling_small/pine_sapling_small_4k.blend',use_scripts=False)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');bg.inputs[0].default_value=(1,1,1,1);bg.inputs[1].default_value=1.3
for o in list(bpy.data.objects):
    if o.type in('LIGHT','CAMERA'):bpy.data.objects.remove(o)
cd=bpy.data.cameras.new('c');cd.type='ORTHO';c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);s.camera=c;s.render.resolution_x=s.render.resolution_y=640
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
for k in 'abc':
    for o in bpy.data.objects:
        if o.type=='MESH':o.hide_render=not o.name.endswith('_'+k)
    o=bpy.data.objects['pine_sapling_small_'+k];h=o.dimensions.z;cd.ortho_scale=h*1.02;c.location=(o.location.x,-5,h/2);c.rotation_euler=(math.pi/2,0,0);s.render.filepath=f'/tmp/cam_{k}.png';bpy.ops.render.render(write_still=True)
