"""Render the real exported miniatures in an offline asset contact sheet.
blender -b -t 4 -P tools/art/render_model_preview.py -- /tmp/kingdom-miniatures.png
"""
import bpy, os, math, sys
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/kingdom-miniatures.png'
def material(name,color,rough=.78,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;return m
plinth=material('plinth',(0.055,.08,.105),.4,.23)
gold=material('plinth accent',(.57,.33,.105),.35,.56)
floor=material('studio floor',(.018,.034,.05),.72)
labels=[('balloon','SKY CAPTAIN'),('horse','ROYAL RIDER'),('tank','IRON GUARDIAN'),('wizard','RUNE WIZARD'),('archer','FOREST ARCHER'),('dragon','EMBER DRAKE')]
for i,(id,label) in enumerate(labels):
 x=(i%3-1)*2.16;y=1.50 if i<3 else -1.50
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=os.path.abspath('public/models/'+id+'.glb'));new=set(bpy.data.objects)-before
 root=next(o for o in new if o.parent is None)
 root.location=(x,y,.19);root.rotation_euler.z=-.30 if i%2==0 else .25
 # Original file has no pedestal; render each on identical collectible plinth.
 bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.67,depth=.18,location=(x,y,.09));o=bpy.context.object;o.data.materials.append(plinth)
 for f in o.data.polygons:f.use_smooth=True
 bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=8,major_radius=.64,minor_radius=.026,location=(x,y,.185));bpy.context.object.data.materials.append(gold)
 # Engraved label placed in front of the base; camera-aligned after creation.
 bpy.ops.object.text_add(location=(x,y-.94,.028));t=bpy.context.object;t.data.body=label;t.data.align_x='CENTER';t.data.size=.152;t.data.extrude=.001;t.data.materials.append(material('title '+id,(.78,.77,.67),.78))
bpy.ops.mesh.primitive_plane_add(size=200);bpy.context.object.data.materials.append(floor);bpy.context.object.location.z=-.02
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def light(name,loc,energy,color,size):
 d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.color=color;d.shape='DISK';d.size=size;o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=loc;aim(o,(0,0,.5))
light('warm key',(-5,-6,8),1450,(1,.82,.64),5.5)
light('soft blue fill',(5,-1,5),1050,(.61,.78,1),5)
light('rim',(0,5,7),1700,(1,.82,.59),4)
world=bpy.context.scene.world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.12,.15,.22,1);world.node_tree.nodes['Background'].inputs[1].default_value=.4
cam=bpy.data.objects.new('Camera',bpy.data.cameras.new('Camera'));bpy.context.collection.objects.link(cam);cam.location=(0,-10,8);aim(cam,(0,0,.65));cam.data.type='ORTHO';cam.data.ortho_scale=7.45;bpy.context.scene.camera=cam
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=24;sc.cycles.use_denoising=False
sc.render.resolution_x=1320;sc.render.resolution_y=960;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG';sc.render.filepath=out
sc.view_settings.view_transform='AgX';bpy.ops.render.render(write_still=True)
