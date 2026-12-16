import os,bpy as b
from mathutils import Vector
for id in ['rc','filter','wifi','tdr','eib','parking','rs485','lora','coldroom','energy','fiber','cooling','modulation','antenna','conveyor','pid','spectrum','current','campus']:
 b.ops.wm.read_factory_settings(use_empty=True)
 b.ops.import_scene.fbx(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../Unity/Assets/Resources/',id+'.fbx'))
 meshes=[o for o in b.context.scene.objects if o.type=='MESH']
 pts=[o.matrix_world@Vector(p) for o in meshes for p in o.bound_box]
 dims=[round(max(p[i] for p in pts)-min(p[i] for p in pts),3) for i in range(3)]
 print('IMPORT',id,len(meshes),dims,len(b.data.materials))
 assert len(meshes)>30 and len(b.data.materials)>3 and 6.7<dims[0]<7.3
