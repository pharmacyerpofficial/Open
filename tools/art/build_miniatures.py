"""Original stylized game miniatures; regenerate using Blender 4.3+:
blender -b -t 2 -P tools/art/build_miniatures.py -- public/models
Coordinates below use Three.js x/y-up/z-forward. No external assets.
"""
import bpy, math, random, sys, os
from mathutils import Vector
OUT = sys.argv[sys.argv.index("--")+1] if "--" in sys.argv else "public/models"
os.makedirs(OUT, exist_ok=True)
random.seed(17)
def v(p): return Vector((p[0],-p[2],p[1]))
def clr(hex):
    # sRGB swatches to linear PBR material colors.
    cs=[((hex>>i)&255)/255 for i in (16,8,0)]
    return tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in cs)+(1,)
def make_mat(name,hex,rough=.68,metal=0):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color=clr(hex);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=clr(hex);p.inputs['Roughness'].default_value=max(.84,rough);p.inputs['Metallic'].default_value=0;p.inputs['Specular IOR Level'].default_value=.12
    return m
def palette():
    return {name:make_mat(name,hex,r,m) for name,hex,r,m in [
        ('TEAM_cloth',0x42667c,.95,0),('TEAM_armor',0x42667c,.92,0),('TEAM_dark',0x2d4352,.96,0),
        ('Gold',0x967646,.91,0),('Gold_light',0xc4a469,.88,0),('Leather',0x684332,.88,0),('Wood',0x935d35,.85,0),
        ('Dark',0x273344,.74,.07),('Steel',0x7e8282,.92,0),('Steel_dark',0x41494e,.95,0),
        ('Skin',0xd99b69,.74,0),('Skin_hi',0xf0b989,.72,0),('Hair',0x654332,.83,0),('Beard',0xe6d3b8,.9,0),
        ('Ivory',0xf6e7ce,.56,0),('Eye',0x242e35,.32,0),('Crystal',0x77dce3,.28,.1),
        ('Stone',0x998b7b,.89,0),('Stone_hi',0xc3b49b,.91,0),('Stone_dark',0x655f5a,.88,0),('Roof',0xb77343,.8,0),('Roof_light',0xc58a56,.81,0),('Roof_dark',0x925b3d,.81,0),
        ('Scale',0x416d75,.65,.08),('Membrane',0xe1a56c,.83,0),('Ember',0xffac43,.51,0)]}
M=None;ROOT=None;GROUPS=[]
def part(name,position=(0,0,0),parent=None):
    o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=parent;o.location=v(position);GROUPS.append(o);return o
def place(o,p,parent,material,smooth=False):
    o.parent=parent;o.location=v(p);o.data.materials.clear();o.data.materials.append(M[material]);
    if smooth:
        for f in o.data.polygons:f.use_smooth=True
    return o
def active(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def scale_apply(o,scale):
    o.scale=(scale[0],scale[2],scale[1]);active(o);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
def bevel(o,width,segments=2):
    if width<=0:return
    active(o);mod=o.modifiers.new('Rounded sculpted edges','BEVEL');mod.width=width;mod.segments=segments;mod.limit_method='ANGLE'
    bpy.ops.object.modifier_apply(modifier=mod.name)
    for f in o.data.polygons:f.use_smooth=True
    mod=o.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL');mod.keep_sharp=True
    try:bpy.ops.object.modifier_apply(modifier=mod.name)
    except RuntimeError:pass
def box(p,s,mat,parent,edge=.025,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;scale_apply(o,s);bevel(o,min(edge,min(s)*.18),1 if min(s)<.065 else 2);place(o,p,parent,mat);o.rotation_euler.z=rot;return o
def oval(p,s,mat,parent,seg=16,rings=10):
    if max(s)<.08:seg,rings=8,5
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,radius=1);o=bpy.context.object;scale_apply(o,s);return place(o,p,parent,mat,True)
def cyl(p,r1,r2,h,mat,parent,n=12,edge=.015):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r1,radius2=r2,depth=h);o=bpy.context.object;bevel(o,min(edge,h*.14),1);return place(o,p,parent,mat,True)
def tube(a,b,r,mat,parent,n=8,r2=None):
    aa,bb=v(a),v(b);d=bb-aa
    o=cyl(tuple((Vector(a)+Vector(b))*.5),r,r if r2 is None else r2,d.length,mat,parent,n,0)
    o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');return o
def ring(p,r,t,mat,parent,vertical=False,n=18):
    bpy.ops.mesh.primitive_torus_add(major_segments=n,minor_segments=6,major_radius=r,minor_radius=t);o=bpy.context.object;place(o,p,parent,mat,True)
    if vertical:o.rotation_euler.x=math.pi/2
    return o
def crystal(p,s,mat,parent):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1);o=bpy.context.object;scale_apply(o,s);return place(o,p,parent,mat)
def wedge(points,depth,mat,parent,offset=(0,0,0)):
    # Sculpted cloth panel or bat wing, double-sided slab.
    n=len(points);verts=[v((x+offset[0],y+offset[1],offset[2]+z)) for z in (-depth/2,depth/2) for x,y in points]
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    me=bpy.data.meshes.new('panel');me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new('panel',me);bpy.context.collection.objects.link(o);place(o,(0,0,0),parent,mat);bevel(o,min(depth*.3,.015),1);return o
def head(p,size,parent,helmet='hood',beard=False):
    g=part('face',p,parent);r=size
    oval((0,0,0),(r*.87,r,r*.88),'Skin',g,16,12)
    oval((0,-r*.26,r*.39),(r*.70,r*.63,r*.57),'Skin_hi',g)
    for s in (-1,1):
        oval((s*r*.89,-r*.06,0),(r*.22,r*.31,r*.21),'Skin',g)
        oval((s*r*.36,r*.16,r*.82),(r*.19,r*.12,r*.065),'Ivory',g)
        oval((s*r*.36,r*.14,r*.94),(r*.075,r*.092,r*.038),'Eye',g)
        o=box((s*r*.37,r*.37,r*.82),(r*.38,r*.11,r*.11),'Hair',g,.013);o.rotation_euler.y=s*.17
        oval((s*r*.52,-r*.22,r*.79),(r*.19,r*.17,r*.07),'Skin_hi',g)
    oval((0,-r*.12,r*.96),(r*.155,r*.23,r*.18),'Skin',g)
    oval((0,-r*.49,r*.81),(r*.28,r*.075,r*.09),'Leather',g)
    if beard:
        for i in range(-2,3):
            oval((i*r*.20,-r*.56- (2-abs(i))*r*.11,r*.60),(r*.23,r*.55-abs(i)*r*.07,r*.27),'Beard',g)
    if helmet=='helm':
        oval((0,r*.53,-r*.045),(r*1.12,r*.72,r*1.02),'Steel',g)
        ring((0,r*.38,0),r*1.02,r*.07,'Gold',g)
        box((0,r*.82,0),(r*.29,r*.95,r*.23),'Gold',g,.016)
        for s in (-1,1):box((s*r*.87,-r*.04,r*.20),(r*.25,r*.72,r*.27),'Steel_dark',g,.015)
    elif helmet=='hood':
        oval((0,r*.34,-r*.20),(r*1.14,r*.99,r*.95),'TEAM_dark',g)
        wedge([(-r*.90,r*.39),(0,r*1.05),(r*.90,r*.39),(r*.65,r*.24),(-r*.65,r*.24)],r*.13,'TEAM_cloth',g,(0,0,r*.67))
    else:
        oval((0,r*.50,-r*.14),(r*1.05,r*.60,r*.90),'Hair',g)
        ring((0,r*.41,0),r*1.00,r*.065,'Gold',g)
    return g
def boot(p,parent,scale=1):
    x,y,z=p;box((x,y,z+.025),(scale*.14,scale*.12,scale*.20),'Leather',parent,.025);box((x,y-.044,z+.032),(scale*.15,scale*.033,scale*.21),'Dark',parent,.008)
def belt(y,parent,wide=.27):
    box((0,y,0),(wide,.065,.20),'Leather',parent,.014);box((0,y,.115),(.085,.077,.035),'Gold',parent,.009);box((0,y,.138),(.037,.035,.012),'Dark',parent,.004)
def rider(p,parent,helmet='helm',mounted=True):
    g=part('human_operator',p,parent);oval((0,.17,0),(.15,.18,.115),'TEAM_armor',g);belt(.09,g,.26);head((0,.38,.025),.106,g,helmet)
    for a in (-1,1):
        oval((a*.145,.23,0),(.075,.055,.07),'Leather',g);tube((a*.13,.20,0),(a*.17,.10,.095),.042,'TEAM_cloth',g);box((a*.162,.13,.075),(.073,.07,.06),'Leather',g,.014);oval((a*.17,.10,.105),(.039,.040,.037),'Skin',g)
        if mounted:
            tube((a*.08,.045,0),(a*.15,-.09,.025),.047,'Leather',g,n=9);tube((a*.15,-.09,.025),(a*.15,-.18,.065),.036,'Leather',g,n=8);boot((a*.15,-.20,.065),g,.65)
    wedge([(-.10,.21),(.10,.21),(.15,-.06),(-.13,-.06)],.018,'TEAM_dark',g,(0,0,-.12))
    return g
def balloon():
    air=part('air',(0,.52,0),ROOT)
    canopy=part('envelope',(0,.23,-.15),air)
    # The envelope has six separately colored lobes, seam piping and embossed heraldry.
    oval((0,.67,0),(.34,.42,.34),'TEAM_cloth',canopy,20,14)
    for i in range(6):
        a=i*math.tau/6
        oval((math.sin(a)*.22,.67,math.cos(a)*.22),(.14,.385,.14),'TEAM_cloth' if i%2 else 'Ivory',canopy,12,8)
        for j in range(6):
            t=(j+.5)/6;theta=t*math.pi;rr=.34*math.sin(theta)
            if j<5:
                t2=(j+1.5)/6;theta2=t2*math.pi;rr2=.34*math.sin(theta2)
                tube((rr*math.sin(a),.67+.42*math.cos(theta),rr*math.cos(a)),(rr2*math.sin(a),.67+.42*math.cos(theta2),rr2*math.cos(a)),.010,'Gold',canopy,6)
    ring((0,.34,0),.20,.025,'Gold',canopy);ring((0,.24,0),.105,.02,'Gold',canopy)
    box((0,-.10,.055),(.44,.23,.34),'Wood',air,.035);box((0,.025,.055),(.48,.055,.39),'Gold',air,.012)
    for x in (-.14,-.045,.045,.14):box((x,-.10,.154),(.052,.19,.028),'Leather',air,.006)
    for x in (-.17,.17):
        for z in (-.135,.135):tube((x,.02,z+.055),(x*.63,.55,z*.63-.15),.014,'Leather',air,7)
    for z in (-.16,.16):box((0,-.18,z),(.39,.045,.038),'Gold',air,.009)
    rider((0,-.012,.155),air,'hair',False)
    b=part('burner',(0,.20,0),air);crystal((0,0,0),(.075,.115,.075),'Ember',b)
def horse():
    m=part('mount',(0,.08,0),ROOT)
    oval((0,.44,-.02),(.20,.24,.35),'Leather',m,18,12);oval((0,.52,.15),(.18,.23,.20),'Leather',m)
    tube((0,.49,.13),(0,.79,.25),.135,'Leather',m,n=14,r2=.105)
    oval((0,.86,.28),(.13,.15,.20),'Leather',m);oval((0,.80,.43),(.12,.10,.13),'Skin_hi',m)
    for s in (-1,1):
        o=cyl((s*.085,1.00,.22),.052,.006,.14,'Leather',m,8,.008);o.rotation_euler.y=s*.26
        oval((s*.095,.89,.41),(.032,.039,.025),'Ivory',m);oval((s*.10,.89,.431),(.016,.024,.013),'Eye',m)
        oval((s*.064,.79,.536),(.02,.025,.012),'Dark',m);tube((s*.10,.84,.46),(s*.18,.58,.13),.018,'Gold',m)
        box((s*.185,.49,-.07),(.045,.29,.31),'TEAM_cloth',m,.023);box((s*.214,.49,-.07),(.02,.10,.12),'Gold',m,.008)
    for j in range(5):oval((0,.81-j*.064,.12-j*.025),(.078,.115,.09),'Hair',m,10,6)
    box((0,.64,-.08),(.38,.095,.36),'TEAM_dark',m,.03);box((0,.69,-.08),(.28,.045,.28),'Leather',m,.01)
    for i,(x,z) in enumerate([(-.14,-.23),(.14,-.23),(-.14,.23),(.14,.23)]):
        leg=part('gait_'+str(i),(x,.39,z),m);oval((0,-.10,0),(.069,.134,.070),'Leather',leg,10,7);tube((0,-.12,0),(0,-.27,.027),.044,'Leather',leg,8);boot((0,-.29,.03),leg,.88)
    tail=part('tail',(0,.48,-.32),m);oval((0,-.13,-.07),(.065,.19,.09),'Hair',tail,10,7)
    rider((0,.65,-.07),m,'helm',True)
def tank():
    ch=part('chassis',(0,.07,0),ROOT)
    box((0,.24,0),(.55,.28,.70),'TEAM_armor',ch,.055);box((0,.43,-.015),(.44,.105,.56),'Gold',ch,.024);box((0,.14,.36),(.45,.16,.12),'Steel_dark',ch,.023)
    for s in (-1,1):
        box((s*.28,.18,0),(.18,.28,.76),'Dark',ch,.045)
        for i in range(5):
            x=s*.38;z=-.29+i*.145;w=part('wheel_'+str((0 if s<0 else 5)+i),(x,.17,z),ch)
            o=cyl((0,0,0),.086,.086,.038,'Steel',w,12,.008);o.rotation_euler.y=math.pi/2
            o=cyl((s*.028,0,0),.043,.043,.018,'Gold',w,10,.004);o.rotation_euler.y=math.pi/2
        for j in range(5):
            box((s*.28,.324,-.28+j*.14),(.18,.042,.088),'Steel_dark',ch,.007);crystal((s*.226,.32,-.28+j*.14),(.026,.026,.026),'Gold',ch)
    t=part('turret',(0,.48,0),ch)
    cyl((0,.08,0),.24,.19,.19,'TEAM_armor',t,n=16,edge=.022);ring((0,.024,0),.215,.018,'Gold',t)
    ring((0,.20,-.065),.13,.027,'Steel_dark',t);box((0,.19,-.19),(.26,.045,.13),'TEAM_armor',t,.014);crew=rider((0,.135,-.09),t,'hair',False);crew.scale=(.70,.70,.70)
    box((0,.10,.25),(.18,.14,.31),'Steel_dark',t,.032);ring((0,.10,.405),.075,.02,'Gold',t,True)
    for s in (-1,1):box((s*.18,.10,-.12),(.083,.10,.16),'Gold',t,.013)
def wizard():
    g=part('body',(0,.08,0),ROOT)
    cyl((0,.29,0),.235,.13,.49,'TEAM_cloth',g,n=18,edge=.025);ring((0,.075,0),.22,.019,'Gold',g)
    oval((0,.49,0),(.15,.132,.13),'TEAM_dark',g);belt(.25,g,.31)
    for s in (-1,1):
        wedge([(s*.04,.22),(s*.19,.16),(s*.23,.06),(s*.05,.07)],.017,'TEAM_dark',g,(0,0,.16))
        oval((s*.15,.42,0),(.095,.105,.10),'TEAM_cloth',g)
        tube((s*.16,.40,.03),(s*.22,.30,.12),.066,'TEAM_cloth',g)
        oval((s*.22,.30,.13),(.048,.057,.048),'Skin',g)
    head((0,.67,.02),.13,g,'hair',True)
    cyl((0,.81,-.025),.25,.23,.047,'TEAM_dark',g,n=18,edge=.012);cyl((0,.99,-.04),.175,.025,.35,'TEAM_cloth',g,n=18,edge=.018);ring((0,.85,-.035),.165,.019,'Gold',g);crystal((0,.85,.14),(.041,.052,.021),'Crystal',g)
    staff=part('staff',(.26,.25,.07),g);tube((0,0,0),(0,.84,0),.034,'Wood',staff,8)
    for k in range(3):ring((0,.10+k*.22,0),.035,.009,'Gold',staff,n=12)
    ring((0,.84,0),.09,.028,'Gold',staff,True)
    gem=part('crystal',(0,.89,0),staff);crystal((0,0,0),(.075,.115,.075),'Crystal',gem)
def archer():
    g=part('body',(0,.08,0),ROOT)
    oval((0,.48,0),(.17,.21,.115),'TEAM_cloth',g);belt(.31,g,.29);head((0,.79,.036),.125,g,'hood')
    wedge([(-.12,.64),(.12,.64),(.17,.33),(.08,.27),(-.14,.31)],.027,'TEAM_dark',g,(0,0,-.12))
    for i,x in enumerate((-.09,.09)):
        leg=part('gait_'+str(i),(x,.31,0),g);tube((0,0,0),(0,-.21,.015),.067,'Leather',leg);boot((0,-.23,.035),leg)
    for s in (-1,1):oval((s*.153,.61,.025),(.10,.065,.08),'Gold',g);tube((s*.16,.54,.04),(s*.26,.53,.17),.047,'TEAM_cloth',g);oval((s*.26,.53,.17),(.045,.045,.047),'Skin',g)
    q=box((-.12,.43,-.16),(.15,.40,.14),'Leather',g,.026)
    for i in range(4):tube((-.16+i*.028,.51,-.16),(-.16+i*.028,.90,-.16),.013,'Wood',g);wedge([(-.02,0),(.02,0),(0,.09)],.014,'Ivory',g,(-.16+i*.028,.83,-.16))
    bow=part('bow',(.28,.54,.15),g)
    pts=[(0,-.31,0),(.115,-.23,0),(.18,-.115,0),(.20,0,0),(.18,.115,0),(.115,.23,0),(0,.31,0)]
    for a,b in zip(pts,pts[1:]):tube(a,b,.028,'Wood',bow,8,.022)
    tube(pts[0],pts[-1],.009,'Ivory',bow,6);ring((.20,0,0),.036,.013,'Gold',bow,True)
def dragon():
    g=part('air',(0,.30,0),ROOT)
    oval((0,.13,-.02),(.21,.23,.35),'TEAM_cloth',g,20,12);oval((0,.03,.17),(.165,.145,.22),'Membrane',g)
    tube((0,.21,.12),(0,.47,.25),.14,'TEAM_cloth',g,n=14,r2=.12)
    oval((0,.57,.31),(.19,.145,.19),'TEAM_cloth',g,18,12);oval((0,.51,.48),(.16,.092,.15),'TEAM_dark',g);oval((0,.44,.47),(.15,.047,.14),'Membrane',g)
    for s in (-1,1):
        oval((s*.12,.59,.452),(.045,.039,.035),'Gold_light',g);oval((s*.12,.589,.483),(.019,.030,.013),'Eye',g)
        oval((s*.079,.54,.60),(.021,.016,.012),'Dark',g)
        tube((s*.125,.65,.25),(s*.18,.81,.17),.043,'Ivory',g,n=9,r2=.005)
        for i in range(2):crystal((s*.13,.46,.40+i*.08),(.045,.034,.053),'Scale',g)
        oval((s*.15,.005,.17),(.080,.073,.12),'TEAM_dark',g)
    for i in range(5):cyl((0,.32-i*.018,.10-i*.10),.052,.006,.135,'Gold',g,n=8,edge=.006)
    for i,s in enumerate((-1,1)):
        w=part('wing_'+str(i),(s*.19,.23,-.03),g)
        pts=[(0,0),(s*.51,.17),(s*.45,-.14),(s*.30,-.065),(s*.23,-.19),(s*.13,-.10)]
        wedge(pts,.039,'Membrane',w);wedge([(0,0),(s*.51,.17),(s*.36,-.015),(s*.15,-.02)],.026,'TEAM_dark',w,(0,0,.025))
        for x,y in pts[1:]:tube((0,0,.035),(x,y,.035),.023,'TEAM_cloth',w,7,.011)
    box((0,.35,-.16),(.25,.065,.28),'Leather',g,.022);ring((0,.22,-.16),.17,.016,'Leather',g,True,n=16);crew=rider((0,.36,-.18),g,'hood',True);crew.scale=(.72,.72,.72)
    for side in (-1,1):tube((side*.15,.48,-.06),(side*.10,.54,.43),.012,'Leather',g,7)
    tail=part('tail',(0,.15,-.32),g)
    for i in range(5):
        z=-i*.095;r=.10-i*.015;oval((0,-i*.025,z),(r,r*.85,.11),'TEAM_cloth',tail,12,7);cyl((0,.06-i*.025,z),r*.36,.005,.105,'Gold',tail,7,.004)
def keep():
    # Original layered stone-and-timber fantasy keep with shingled roof,
    # arched door, step foundation, ironwork, faction pennant and ladder.
    g=ROOT
    box((0,.07,0),(1.61,.20,1.53),'Stone_dark',g,.065);box((0,.20,0),(1.48,.16,1.40),'Stone_hi',g,.045)
    # Horizontal stones with alternating seams, not a featureless cube.
    for row in range(3):
        y=.35+row*.22
        for i in range(5):
            for s in (-1,1):
                x=-.53+i*.265+(.035 if row%2 else 0);z=s*.60
                box((x,y,z),(.25,.2,.22),'Stone' if (i+row)%3 else 'Stone_hi',g,.025)
        for i in range(4):
            for s in (-1,1):box((s*.62,y,-.405+i*.27),(.19,.2,.25),'Stone_dark' if (i+row)%4==0 else 'Stone',g,.026)
    box((0,.92,0),(1.28,.22,1.25),'Wood',g,.033)
    # Four corner timber support posts / iron rivets.
    for x in (-.58,.58):
        for z in (-.55,.55):
            box((x,.64,z),(.15,.90,.15),'Wood',g,.021)
            box((x,1.03,z),(.20,.13,.20),'Gold',g,.012)
    box((0,.50,.65),(.48,.61,.12),'Dark',g,.08)
    for i in range(4):box((-.16+i*.105,.49,.721),(.095,.54,.047),'Wood',g,.012)
    ring((0,.45,.756),.052,.017,'Gold',g,True)
    for j in range(3):box((0,.105+j*.08,.73+j*.085),(.65-j*.06,.11,.23),'Stone_hi',g,.023)
    # Gabled roof with sculpted individual shingles on gently curved slopes.
    for side in (-1,1):
        for r in range(4):
            x=side*(.16+r*.17);y=1.62-r*.125
            for i in range(5):
                z=-.57+i*.28; o=box((x,y,z),(.23,.105,.29),['Roof','Roof','Roof_light','Roof_dark'][(i*3+r)%4],g,.022);o.rotation_euler.y=side*.53
        tube((side*.78,1.12,-.74),(side*.78,1.12,.74),.065,'Wood',g,10);box((side*.77,1.13,0),(.08,.06,1.45),'TEAM_armor',g,.012)
    tube((0,1.68,-.74),(0,1.68,.74),.06,'Gold',g,10)
    for z in (-.62,.63):
        wedge([(-.60,1.10),(0,1.64),(.60,1.10)],.095,'Wood',g,(0,0,z))
        box((0,1.30,z+(.06 if z>0 else -.06)),(.24,.20,.07),'TEAM_dark',g,.015)
    # Side chimney and iron cap.
    box((.43,1.63,-.32),(.26,.67,.29),'Stone',g,.032);box((.43,1.99,-.32),(.32,.13,.35),'Stone_hi',g,.025);box((.43,2.065,-.32),(.22,.025,.24),'Dark',g,.005)
    for s in (-1,1):
        box((s*.653,.70,.19),(.06,.30,.24),'Dark',g,.029)
        for p in (-.065,.065):box((s*.69,.70,.19+p),(.035,.25,.025),'Gold',g,.006)
    # Banner/crest: cloth with gold hem and central diamond.
    tube((-.47,1.12,.72),(-.47,1.84,.72),.035,'Wood',g,10)
    tube((-.70,1.79,.72),(-.24,1.79,.72),.025,'Gold',g)
    wedge([(-.2,.34),(.2,.34),(.2,-.25),(0,-.39),(-.2,-.25)],.035,'TEAM_cloth',g,(-.47,1.41,.745))
    crystal((-.47,1.45,.78),(.077,.11,.022),'Gold',g)
    # Small crate, barrel and mossy foundation stones.
    box((.73,.23,.67),(.27,.29,.27),'Wood',g,.027);box((.73,.24,.81),(.31,.054,.026),'Gold',g,.006)
    cyl((-.76,.24,.57),.13,.15,.35,'Wood',g,12,.02);ring((-.76,.12,.57),.132,.016,'Steel_dark',g);ring((-.76,.35,.57),.142,.017,'Steel_dark',g)
def reset():
    global M,ROOT,GROUPS
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    M=palette();GROUPS=[];ROOT=part('asset_root')
def bake_vertex_shade():
    bpy.context.view_layer.update()
    # Per-loop baked lighting. Exported vertex color is linear and the actual
    # PBR material still keeps its metallic / roughness settings in Cinematic.
    direction=v((-.44,.79,.42)).normalized()
    for o in list(bpy.context.scene.objects):
        if o.type!='MESH':continue
        mat=o.matrix_world.to_3x3().inverted().transposed()
        me=o.data;attr=me.color_attributes.new(name='COLOR_0',type='BYTE_COLOR',domain='CORNER')
        for p in me.polygons:
            for li in p.loop_indices:
                no=(mat@me.vertices[me.loops[li].vertex_index].normal).normalized() if p.use_smooth else (mat@p.normal).normalized()
                shade=.65+.35*max(0,no.dot(direction))
                attr.data[li].color=(shade,shade*.985,min(1,shade+.021),1)
        me.color_attributes.active_color=attr
def combine():
    # Merge meshes by articulated group. glTF exports material primitives;
    # named pivots survive as empties with local coordinates.
    for g in list(GROUPS):
        meshes=[o for o in g.children if o.type=='MESH']
        if len(meshes)<2:continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in meshes:o.select_set(True)
        bpy.context.view_layer.objects.active=meshes[0];bpy.ops.object.join()
        meshes[0].name=g.name+'_surface'
def export(name,builder):
    reset();builder();bpy.context.view_layer.update();bake_vertex_shade();combine()
    triangles=0
    for o in bpy.context.scene.objects:
        if o.type=='MESH':o.data.calc_loop_triangles();triangles+=len(o.data.loop_triangles)
    path=os.path.abspath(os.path.join(OUT,name+'.glb'))
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True,export_materials='EXPORT',export_vertex_color='ACTIVE',export_animations=False)
    print('ASSET',name,triangles,os.path.getsize(path),flush=True)
requested=set(sys.argv[sys.argv.index('--')+2:]) if '--' in sys.argv else set()
for name,builder in [('balloon',balloon),('horse',horse),('tank',tank),('wizard',wizard),('archer',archer),('dragon',dragon),('keep',keep)]:
    if not requested or name in requested:export(name,builder)
