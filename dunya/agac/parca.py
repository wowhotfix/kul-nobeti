# modelleri sadeleştirip JSON'a yazar
import sys;sys.path.insert(0,'lib')
import bpy,json
out={}
def take(name,o,ratio):
    bpy.context.view_layer.objects.active=o
    if ratio<1:m=o.modifiers.new('d','DECIMATE');m.ratio=ratio
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());m=e.to_mesh();m.calc_loop_triangles();uv=m.uv_layers.active.data;P,N_,U,X={},[],[],[];p=[];key={}
    for t in m.loop_triangles:
        for l in t.loops:
            v=m.loops[l].vertex_index;q=(v,round(uv[l].uv[0],4),round(uv[l].uv[1],4))
            if q not in key:
                key[q]=len(key);c=m.vertices[v].co;n=m.vertices[v].normal;p+=[c.x,c.z,-c.y];N_+=[n.x,n.z,-n.y];U+=[q[1],q[2]]
            X.append(key[q])
    out[name]=dict(p=p,n=N_,u=U,x=X);print(name,len(X)//3,len(key))
bpy.ops.wm.open_mainfile(filepath='/tmp/ph/fern_02/fern_02_4k.blend',use_scripts=False)
take('Egrelti_1',bpy.data.objects['fern_02_a'],.42);take('Egrelti_2',bpy.data.objects['fern_02_c'],.2)
bpy.ops.wm.open_mainfile(filepath='/tmp/ph/dead_tree_trunk/dead_tree_trunk_4k.blend',use_scripts=False)
take('Kutuk_1',bpy.data.objects['dead_tree_trunk'],.009)
json.dump(out,open('/tmp/parca.json','w'))
