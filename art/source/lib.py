import bpy, math, random
from mathutils import Vector, Matrix
ORANGE,NAVY,GREEN,YEL,RED='#C9541A','#2B4C7A','#3B8262','#F6CF3A','#C4342A'
WHITE,CREAM,INK,WOOD,GREY='#F7F4EC','#E9E1CF','#24272D','#C08A55','#A9A698'
SK=['#8C5A3C','#E0A98A','#F0C3A2','#5E3B28','#C98B62']
PAR=[None]; M={}
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
def mat(h,rough=.5,emit=0,metal=0,coat=0):
    k=(h,rough,emit,metal,coat)
    if k in M: return M[k]
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(h); b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    if emit: b.inputs['Emission Color'].default_value=lin(h); b.inputs['Emission Strength'].default_value=emit
    M[k]=m; return m
def fin(o,c,smooth=True,**k):
    o.data.materials.append(mat(c,**k))
    if smooth and o.type=='MESH': o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    if PAR[0]: o.parent=PAR[0]
    return o
class group:
    def __init__(s,loc=(0,0,0),rot=(0,0,0),scale=1):
        e=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(e)
        e.location=loc; e.rotation_euler=[math.radians(a) for a in rot]; e.scale=(scale,)*3
        if PAR[0]: e.parent=PAR[0]
        s.e=e
    def __enter__(s): s.p=PAR[0]; PAR[0]=s.e; return s.e
    def __exit__(s,*a): PAR[0]=s.p
def poly(vs,fs,c,bev=0,rot=(0,0,0),loc=(0,0,0),smooth=False,**k):
    me=bpy.data.meshes.new('p'); me.from_pydata(vs,[],fs); me.update()
    o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o)
    o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'
        w=o.modifiers.new('w','WEIGHTED_NORMAL'); smooth=True
    return fin(o,c,smooth,**k)
def box(loc,size,c,bev=.03,rot=(0,0,0),**k):
    x,y,z=[s/2 for s in size]
    v=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    f=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    return poly(v,f,c,min(bev,min(size)*.45),rot,loc,**k)
def sup(loc,size,c,e=1,rot=(0,0,0),n=32,**k):
    p=lambda v,e:math.copysign(abs(v)**e,v)
    vs=[];fs=[]
    for i in range(n+1):
        a=-math.pi/2+math.pi*i/n
        for j in range(n*2):
            b=math.pi*j/n
            vs.append((size[0]/2*p(math.cos(a),e)*p(math.cos(b),e),size[1]/2*p(math.cos(a),e)*p(math.sin(b),e),size[2]/2*p(math.sin(a),e)))
    for i in range(n):
        for j in range(n*2):
            q=(j+1)%(n*2); fs.append((i*n*2+j,i*n*2+q,(i+1)*n*2+q,(i+1)*n*2+j))
    return poly(vs,fs,c,0,rot,loc,True,**k)
def sph(loc,r,c,**k): return sup(loc,(2*r,)*3,c,n=20,**k)
def cone(loc,r1,r2,h,c,bev=.02,rot=(0,0,0),n=48,**k):
    vs=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for r,z in((r1,0),(r2,h)) for i in range(n)]
    fs=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
    return poly(vs,fs,c,bev,rot,loc,**k)
def limb(pts,r,c,flat=None,**k):
    cu=bpy.data.curves.new('l','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=8; cu.use_fill_caps=True
    s=cu.splines.new('POLY'); s.points.add(len(pts)-1)
    for q,p in zip(s.points,pts): q.co=(*p,1)
    o=bpy.data.objects.new('l',cu); bpy.context.collection.objects.link(o); fin(o,c,**k)
    s.use_smooth=True
    for p in pts: sph(p,r,c,**k)
def text(t,loc,size,c,rot=(90,0,0),ex=.006,**k):
    cu=bpy.data.curves.new('t','FONT'); cu.body=t; cu.size=size; cu.extrude=ex; cu.align_x='CENTER'; cu.align_y='CENTER'
    cu.font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Black.ttf',check_existing=True)
    o=bpy.data.objects.new('t',cu); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=[math.radians(a) for a in rot]; return fin(o,c,**k)
def person(loc,rot=0,shirt=ORANGE,skin=1,hair='#3A2A20',legs=NAVY,arms=None,feet=None,tilt=(0,0),style='short',tie=None,mouth='flat',apron=None,scale=1,blink=False,tache=None):
    s=SK[skin]; H=1.27
    with group(loc,(tilt[0],tilt[1],rot),scale) as g:
        feet=feet or [[(-.12,0,.5),(-.12,0,.1)],[(.12,0,.5),(.12,0,.1)]]
        for f in feet:
            limb(f,.1,legs); e=f[-1]; d=(Vector(f[-1])-Vector(f[-2])).normalized()
            sup((e[0],e[1]-.06,e[2]-.03),(.19,.32,.15),INK)
        sup((0,0,.7),(.56,.44,.72),shirt,.8)
        if apron: sup((0,-.045,.64),(.44,.40,.58),apron,.7)
        arms=arms or [[(-.27,0,.86),(-.35,-.02,.52)],[(.27,0,.86),(.35,-.02,.52)]]
        for a in arms: limb(a,.075,shirt); sph(a[-1],.085,s)
        sph((0,0,H),.29,s,rough=.45)
        for x in(-.1,.1):
            if blink: limb([(x-.035,-.268,H+.015),(x+.035,-.268,H+.015)],.01,INK)
            else: sph((x,-.265,H+.02),.032,INK,rough=.15)
            limb([(x-.04,-.268,H+.11),(x+.04,-.268,H+.12 if x<0 else H+.10)],.011,hair)
        sph((0,-.295,H-.04),.035,s)
        if tache: sup((0,-.285,H-.085),(.2,.07,.06),tache)
        if mouth=='o': sup((0,-.262,H-.135),(.09,.05,.11),'#5A1F1A')
        elif mouth=='sad': limb([(-.06,-.255,H-.15),(0,-.268,H-.125),(.06,-.255,H-.15)],.012,'#5A2A22')
        elif mouth=='smile': limb([(-.07,-.258,H-.115),(0,-.262,H-.145),(.07,-.258,H-.115)],.012,'#5A2A22')
        else: limb([(-.055,-.26,H-.13),(.055,-.26,H-.13)],.012,'#5A2A22')
        if style!='bald':
            sup((0,.055,H+.075),(.61,.56,.52),hair)
            if style=='bun': sph((0,.12,H+.38),.13,hair)
            if style=='long': sup((0,.13,H-.1),(.6,.36,.66),hair,.8)
            if style=='quiff': sup((.03,-.1,H+.29),(.4,.3,.2),hair,rot=(15,-10,0))
        else:
            for x in(-.27,.27): sup((x,.05,H+.02),(.1,.28,.22),hair)
        for x in(-.29,.29): sph((x,.01,H-.01),.055,s)
        if tie: 
            sup((0,-.2,.96),(.09,.07,.07),tie); poly([(-.03,0,.0),(.03,0,.0),(.06,0,-.3),(0,0,-.37),(-.06,0,-.3),(-.03,.03,0),(.03,.03,0),(.06,.03,-.3),(0,.03,-.37),(-.06,.03,-.3)],[(4,3,2,1,0),(5,6,7,8,9),(0,1,6,5),(1,2,7,6),(2,3,8,7),(3,4,9,8),(4,0,5,9)],tie,.008,(-6,0,0),(0,-.225,.93))
    return g
def cushion(loc,c,rot=(0,0,0),s=.5): sup(loc,(s,s*.42,s),c,.55,rot,rough=.8)
def plant(loc,s=1,sad=False):
    with group(loc,scale=s):
        cone((0,0,0),.16,.22,.34,WHITE); cone((0,0,.33),.19,.19,.02,'#4A3526',.0)
        for i in range(9):
            a=i*2.4; r=.2+.05*(i%3); z=.75+.07*i*(0 if sad else 1)
            limb([(0,0,.34),(math.cos(a)*r*.5,math.sin(a)*r*.5,z-.15)],.014,'#2F6B4F')
            sup((math.cos(a)*r,math.sin(a)*r,z-.05),(.42,.2,.05),GREEN if i%2 else '#5AA07C',1,(0,(50 if sad else -25),math.degrees(a)))
def paper(loc,rot=(0,0,0),s=1): box(loc,(.3*s,.21*s,.008),WHITE,.002,rot); 
def wetsign(loc,rot=0,s=1,words=True):
    with group(loc,(0,0,rot),s):
        def panel(lean,y,front):
            with group((0,y,0),(lean,0,0)):
                def tr(b,t,z0,z1,y0,y1,c,bv,**k):
                    v=[(-b,y0,z0),(b,y0,z0),(b,y1,z0),(-b,y1,z0),(-t,y0,z1),(t,y0,z1),(t,y1,z1),(-t,y1,z1)]
                    poly(v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c,bv,**k)
                tr(.66,.42,.0,2.0,-.05,.05,YEL,.045,rough=.32,coat=.4)
                if front:
                    tr(.55,.375,.22,1.82,-.062,0,'#FBE27A',.01,rough=.35)
                    P=lambda x,y:((x-280)*.0078,-.075,1.50-(y-200)*.0078)
                    sph(P(258,206),.095,INK,rough=.3)
                    for q in([(266,226),(290,254)],[(290,254),(322,246),(334,232)],[(290,254),(308,284),(332,276)],[(268,228),(246,244),(232,232)],[(270,228),(298,222),(312,204)]):
                        limb([P(*a) for a in q],.052,INK,rough=.3)
                    if words:
                        text('CAUTION',(0,-.068,1.68),.135,INK); text('INCIDENT IN',(0,-.068,.55),.118,INK); text('PROGRESS',(0,-.068,.40),.118,INK)
        panel(-13,0,True); panel(13,.9,False)
        box((0,.45,1.97),(.5,.2,.12),YEL,.05,rough=.32,coat=.4)
def flame(loc,s=1):
    with group(loc,scale=s):
        for x,y,r,h,c,e in((0,0,.2,.66,'#F0500A',.55),(.14,.04,.13,.44,'#F26A0A',.55),(-.14,-.02,.13,.5,'#E8420A',.55),(.04,-.14,.11,.34,'#FFC21A',.8)):
            cone((x,y,0),r,.01,h,c,.0,emit=e); sup((x,y,.02),(2*r,2*r,r*1.6),c,emit=e)
def start():
    bpy.ops.wm.read_factory_settings(use_empty=True); M.clear(); PAR[0]=None; random.seed(4)
def shoot(name,target,scale,w,h,pct,samples,az=45,el=30,catch=True):
    sc=bpy.context.scene; sc.render.engine='CYCLES'
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
    for d in p.devices: d.use=d.type=='METAL'
    sc.cycles.device='GPU'; sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6
    sc.view_settings.view_transform='Khronos PBR Neutral'
    sc.render.film_transparent=True; sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=pct
    W=bpy.data.worlds.new('w'); sc.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.93,.95,1,1); b.inputs[1].default_value=.62
    a,e=math.radians(az),math.radians(el); d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
    cd=bpy.data.cameras.new('c'); cd.type='ORTHO'; cd.ortho_scale=scale; cd.clip_end=200
    c=bpy.data.objects.new('c',cd); sc.collection.objects.link(c); c.location=Vector(target)+d*40; c.rotation_euler=d.to_track_quat('Z','Y').to_euler(); sc.camera=c
    R=Matrix.Rotation(a,3,'Z')
    for l,s,pw,col in(((-6,-4,9),4,1250,(1,.93,.84)),((8,-5,5),7,330,(.85,.92,1)),((1,8,7),4,420,(1,1,1))):
        ld=bpy.data.lights.new('a','AREA'); ld.size=s; ld.energy=pw; ld.color=col
        o=bpy.data.objects.new('a',ld); sc.collection.objects.link(o); o.location=Vector(target)+R@Vector(l); o.rotation_euler=(o.location-Vector(target)).to_track_quat('Z','Y').to_euler()
    if catch:
        o=poly([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[(0,1,2,3)],WHITE); o.is_shadow_catcher=True; o.location.z=catch if catch is not True else 0
    sc.render.image_settings.file_format='WEBP'; sc.render.image_settings.quality=90; sc.render.image_settings.color_mode='RGBA'
    sc.render.filepath=f'{__import__("os").getcwd()}/out/{name}.webp'; bpy.ops.render.render(write_still=True)
