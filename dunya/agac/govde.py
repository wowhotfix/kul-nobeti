import sys;sys.path.insert(0,'lib')
import bpy,json
bpy.ops.wm.open_mainfile(filepath='/tmp/ph/tree_small_02/tree_small_02_4k.blend',use_scripts=False)
o=bpy.data.objects['tree_small_02_trunk'];bpy.context.scene.collection.objects.link(o) if o.name not in bpy.context.scene.collection.objects else 0;o.hide_viewport=False
for m in list(o.modifiers):o.modifiers.remove(m)
m=o.modifiers.new('d','DECIMATE');m.ratio=760/56000
e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());m=e.to_mesh();m.calc_loop_triangles();uv=m.uv_layers.active.data;key={};p=[];n=[];u=[];X=[]
for t in m.loop_triangles:
    q3=[]
    for l in t.loops:
        v=m.loops[l].vertex_index;q=(v,round(uv[l].uv[0],3),round(uv[l].uv[1],3))
        if q not in key:
            key[q]=len(key);c=m.vertices[v].co;w=m.vertices[v].normal;p+=[c.x,c.z,-c.y];n+=[w.x,w.z,-w.y];u+=[q[1],q[2]]
        q3.append(key[q])
    X.append(q3)
X.sort(key=lambda q:sum(p[i*3+1] for i in q));json.dump(dict(p=p,n=n,u=u,x=sum(X,[])),open('/tmp/govde.json','w'));print('govde',len(X),len(key))
