import bpy as b,math as m,os,sys,json,random
from mathutils import Vector
from math import sin,cos,pi
base=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
out=base+'/Web/models/'
res=base+'/Unity/Assets/Resources/'
os.makedirs(out,exist_ok=True)
ink='142236'; navy='293e59'; steel='69859e';paper='dae6ed'; ice='9eb5c5';white='f5f8fc';black='091324';cyan='1acdeb';orange='ff8a24';red='ed464a';green='32d99a';yellow='ffbf3e';blue='2772d7';wood='bf8058'
def rgb(c):return [((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4]]
def material(c):
 if c not in mats:
  mat=b.data.materials.new('CP_'+c);mats[c]=mat;mat.diffuse_color=(*rgb(c),1);mat.use_nodes=True;bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=mat.diffuse_color;bs.inputs['Roughness'].default_value=.38
  if c in [cyan,green,yellow,red]:
   bs.inputs['Emission Color'].default_value=mat.diffuse_color;bs.inputs['Emission Strength'].default_value=1.35
 return mats[c]
def put(kind,loc,dim,c,rot=(0,0,0),bev=.025):
 if kind=='B':b.ops.mesh.primitive_cube_add(size=1,location=loc)
 else:b.ops.mesh.primitive_cylinder_add(vertices=16,radius=.5,depth=1,location=loc)
 ob=b.context.object;ob.name=group;ob.dimensions=dim;b.ops.object.transform_apply(location=False,rotation=False,scale=True);ob.rotation_euler=rot;ob.data.materials.append(material(c))
 if bev and min(dim)>.042:
  q=ob.modifiers.new('Chanfrein','BEVEL');q.width=min(bev,min(dim)*.21);q.segments=2
  ob.modifiers.new('Normales','WEIGHTED_NORMAL')
 objs.append(ob)
def box(x,y,z,w,d,h,c,r=0,bev=.025):put('B',(x,y,z),(w,d,h),c,(0,0,r),bev)
def bar(a,t,w,c,square=False):
 v=Vector(t)-Vector(a)
 if v.length>1e-5:put('B' if square else 'C',(Vector(t)+Vector(a))/2,(w,w,v.length),c,v.to_track_quat('Z','Y').to_euler())
def wire(pts,w,c):
 for a,t in zip(pts,pts[1:]):bar(a,t,w,c)
def cyl(x,y,z,r,h,c):put('C',(x,y,z),(2*r,2*r,h),c)
def dial(x,y,z,r,d,c):bar((x,y,z),(x,y-d,z),r*2,c)
def floor(c):
 box(0,0,-.17,6.9,3.8,.26,ink,bev=.09);box(0,0,-.04,6.86,3.76,.11,c,bev=.05)
def zone(s,p): 
 global group
 group=s;anchors.append(p)
def osc(x,y,z,k=1):
 def q(u,v,t,w,d,h,c):box(x+u*k,y+v*k,z+t*k,w*k,d*k,h*k,c,bev=.05)
 q(0,.61,1.05,3.85,1.32,2.1,paper);q(0,-.045,1.05,3.7,.1,1.92,navy);q(-.60,-.11,1.11,2.23,.08,1.49,black)
 for i in range(9):q(-1.6+i*.25,-.16,1.12,.009,.006,1.29,'3c637a')
 for i in range(5):q(-.6,-.16,.60+i*.26,2.07,.006,.009,'3c637a')
 for l in range(2):
  wire([(x+(-1.62+i*.034)*k,y-.18*k,z+k*(.8+.55*l+(.16*sin(i*.27) if l else .37*(1-m.exp(-(i%24)*.22))-.19))) for i in range(61)],.022*k,[yellow,cyan][l])
 for i in range(3):
  for j in range(3):
   dial(x+(.78+.36*i)*k,y-.09*k,z+(.84+j*.39)*k,.12*k,.15*k,ice if j<2 else [cyan,white,yellow][i])
  dial(x+(.78+.36*i)*k,y-.1*k,z+.35*k,.11*k,.14*k,black)
 for i in range(9):q(-1.54+i*.226,-.11,.20,.14,.08,.07,green if i==0 else ice)
 for i in range(10):q(1.93,.16+i*.095,1.27,.02,.048,.8,steel)
def lab():
 floor('3b5774');zone('Oscilloscope',(-1,.22,1.3));osc(-1,.24,.05)
 zone('Carte',(.3,-1.16,.42));box(.33,-1.12,.135,2.76,1.14,.20,'188178')
 for i in range(14):
  for j in [-1,1]:box(-.91+i*.19,-1.12+j*.47,.25,.085,.085,.036,yellow)
 for x in [-.58,-.12,.34]:
  cyl(x,-1,.46,.165,.48,blue);cyl(x,-1,.71,.148,.025,paper)
  bar((x-.14,-1.38,.33),(x+.14,-1.38,.33),.108,wood)
 box(1.04,-1.11,.32,.6,.4,.14,ink)
 for i in range(6):box(.8+.1*i,-1.11,.285,.047,.63,.1,ice)
 zone('Alimentation',(2,0,1.25));box(2.04,.63,.86,1.66,1.76,1.67,ice,bev=.1);box(2.04,-.26,.9,1.52,.07,1.48,paper)
 box(2.04,-.309,1.31,1.22,.04,.39,black)
 for i in range(8):box(1.55+i*.136,-.34,1.31,.064,.03,.175,green)
 for x,c in [(1.72,red),(2.36,ink)]:
  dial(x,-.3,.81,.19,.15,navy);dial(x,-.3,.36,.1,.16,c)
  wire([(x,-.45,.36),(x+.32,-.82,.21),(x+.24,-1.6,.1),(x-.18,-1.76,.11),(1.54,-1.44,.28)],.055,c)
 for i,c in enumerate([cyan,orange]):
  wire([(-.22+.36*i,.01,.4),(-.32+.36*i,-.37,.37),(-1.7,-.55-i*.25,.23),(-2.39,-.9-i*.34,.13),(-2.03,-1.36-i*.29,.115),(-1.1,-1.19-i*.36,.3)],.048,c)
def crate(x,y,z,k=.66):
 box(x,y,z+k/2,k,k,k,'cd8953');box(x,y,z+k+.01,k*.24,k+.01,.02,'f4c888');box(x,y-k/2-.012,z+k*.54,k*.38,.026,k*.26,paper)
def console(x,y):
 box(x,y,.76,1,.75,1.5,paper);box(x,y-.39,1,.82,.055,.61,ink);box(x,y-.423,1,.68,.022,.46,'1679a0')
 for i in range(5):box(x-.26+i*.125,y-.44,.9+i*.035,.066,.02,.1+i*.07,cyan)
 for i,c in enumerate([green,yellow,red]):dial(x-.25+i*.25,y-.4,.44,.066,.042,c)
def plant():
 floor('485666')
 for i in range(10):box(-3+i*.65,-1.72,.026,.39,.12,.02,orange,.42)
 zone('Robot',(-1.7,.5,1.94));cyl(-1.86,.64,.20,.77,.39,navy);cyl(-1.86,.64,.49,.59,.22,orange)
 pts=[(-1.86,.64,.65),(-2.37,.64,1.96),(-1.23,.64,2.94),(.23,.64,2.19),(.23,.64,1.73)]
 for i,(a,t) in enumerate(zip(pts,pts[1:])):
  bar(a,t,.55-.068*i,orange,True);dial(a[0],1,a[2],.372-.047*i,.73,orange);dial(a[0],.26,a[2],.24-.033*i,.05,ink);dial(a[0],.2,a[2],.14-.02*i,.03,ice)
 wire([(x,y,z+.38) for x,y,z in pts[1:-1]],.09,black)
 for x in [.06,.4]:box(x,.64,1.62,.08,.31,.34,ink)
 zone('Sonde',(.22,-.23,1.2))
 for x in [-.57,2.3]:
  for y in [.12,1.2]:box(x,y,.36,.13,.13,.72,steel)
 for y in [0,1.29]:box(1,.0+y,.73,4,.13,.28,navy)
 for i in range(17):bar((-.9+i*.23,.05,.74),(-.9+i*.23,1.22,.74),.19,ice)
 for x in [.23,1.56,2.4]:crate(x,.64,.85,.61)
 box(.22,-.1,1.06,.23,.25,.75,blue);box(.22,-.24,1.24,.15,.035,.16,cyan)
 zone('Automate',(2.18,-1.1,1));console(2.2,-.89)
 for i,c in enumerate([red,yellow,green]):cyl(2.52,-.72,1.67+i*.17,.08,.15,c)
def depot():
 floor('546177')
 zone('Rayonnage',(-1.98,.75,1.6))
 for x in [-2.96,-1.52,-.08,1.36,2.8]:box(x,1.48,1.4,.11,.14,2.8,blue);box(x,.42,1.4,.11,.14,2.8,blue)
 for z in [.14,1.05,1.96]:
  box(-.08,.94,z,5.94,1.22,.13,orange)
  for i in range(8):
   if (i,z) not in [(4,1.96),(5,1.96),(2,1.05)]:crate(-2.62+i*.72,.91,z+.072,.62)
 zone('Terminal',(-.72,-.99,1.02))
 for x in [-1.52,-.32]:
  for y in [-.61,-1.37]:dial(x,y+.13,.34,.34,.24,black);dial(x,y-.115,.34,.18,.04,steel)
 box(-1.02,-.98,.67,1.86,.92,.62,'ffa007',bev=.1);box(-.98,-.98,1.01,.71,.76,.14,ink)
 for x in [-1.64,-.36]:
  for y in [-.62,-1.34]:box(x,y,1.42,.075,.075,.98,ink)
 box(-1,-.98,1.94,1.49,.95,.12,orange);box(-.04,-.98,1.13,.14,.82,1.98,navy)
 for y in [-.72,-1.28]:box(.63,y,.18,1.3,.105,.07,steel)
 box(-.38,-1.41,1.32,.37,.09,.33,black);box(-.38,-1.47,1.32,.31,.04,.24,cyan)
 zone('Borne',(2.4,-1,2.4));cyl(2.38,-1,.07,.45,.12,navy);cyl(2.38,-1,1.28,.074,2.48,steel);box(2.4,-1,2.35,.86,.54,.75,white,bev=.12);box(2.4,-1.28,2.34,.4,.04,.071,cyan)
 for r in [.36,.61,.86]:wire([(2.4+r*sin(i*.075),-1.11,2.57+r*cos(i*.075)) for i in range(-13,14)],.036,cyan)
def racks():
 floor('1a3047')
 for j,x in enumerate([-2.29,-.18,1.93]):
  if j==0:zone('Baie',(x,.13,1.92))
  if j==1:zone('Brassage',(x,.08,2.23))
  box(x,.84,1.58,2,1.52,3.14,ink,bev=.06)
  for dx in [-.94,.94]:box(x+dx,.04,1.61,.09,.14,3.03,steel)
  for i in range(9):
   z=.31+i*.315;box(x,.015,z,1.75,.15,.274,navy if i%3 else steel)
   for k in range(8):box(x-.74+k*.178,-.069,z,.132,.04,.13,black)
   for k in range(2):box(x+.66+k*.113,-.08,z,.062,.025,.059,[green,cyan,yellow][(i+j+k)%3])
  for i in range(6):
   u=x-.74+i*.178;v=2.83
   wire([(u,-.08,v),(u,-.32-i*.034,v),(x+.64,-.41-i*.033,v-.28-i*.07),(x+.73,-.36,1.1-i*.061),(u,-.25,1.25),(u,-.08,1.25)],.042,[blue,cyan,'1485dd','1662ad',orange,'1485dd'][i])
 zone('Testeur',(1.18,-1.11,1.03))
 box(1.25,-1,1,1.33,.68,1.96,'ffb119',bev=.15);box(1.25,-1.35,1,1.12,.06,1.71,ink);box(1.25,-1.39,1.28,.97,.04,.76,'124357')
 wire([(.82,-1.42,1.24),(.89,-1.42,1.24),(.89,-1.42,1.53),(1,-1.42,1.53),(1,-1.42,1.24),(1.41,-1.42,1.24),(1.41,-1.42,1.01),(1.52,-1.42,1.01),(1.52,-1.42,1.24),(1.68,-1.42,1.24)],.021,green)
 for i in range(4):dial(.89+i*.24,-1.41,.63,.076,.036,ice)
 dial(1.25,-1.41,.36,.132,.045,steel)
 wire([(-2.16,-.1,.94),(-2.16,-.52,.94),(-2,-1.17,.23),(-1.31,-1.51,.1),(-.51,-1.42,.18),(.39,-.98,2.22),(1.15,-1,2.31),(1.15,-1,1.98)],.077,orange)
def house():
 floor('b18362')
 for i in range(13):box(-3+i*.5,0,.022,.012,3.7,.012,'896347')
 box(0,1.77,1.5,6.86,.18,3,paper);box(-3.34,0,1.5,.18,3.58,3,'407c84')
 for i in range(3):box(-2.39+i*1.17,1.65,1.63,1.15,.1,2.38,navy);box(-2.39+i*1.17,1.58,1.63,1.01,.05,2.23,'78c4e6')
 box(-1.26,.62,.44,3.23,1.25,.78,'306780',bev=.14);box(-1.26,1.14,1.03,3.23,.29,.88,'297385',bev=.12)
 for x in [-2.57,.05]:box(x,.62,.84,.42,1.23,.56,'43848f',bev=.16)
 for x in [-1.89,-.61]:box(x,.53,.84,1.19,.88,.18,'55a5ab',bev=.12)
 cyl(-1.06,-.95,.58,.68,.11,wood);cyl(-1.06,-.95,.31,.16,.55,ink)
 zone('Eclairage',(-2.12,.36,2.3))
 for x in [-2.13,-1.03]:
  cyl(x,.4,2.74,.026,.87,ink);cyl(x,.4,2.36,.34,.23,navy);cyl(x,.4,2.22,.31,.06,yellow)
  b.ops.object.light_add(type='POINT',location=(x,.4,2.12));b.context.object.data.energy=31;b.context.object.data.color=(1,.55,.13)
 zone('Actionneur',(1.97,1.28,1.85))
 box(1.95,1.37,1.58,2.17,.54,2.41,ice);box(1.95,1.07,1.58,1.97,.1,2.16,navy)
 for z in [1.08,2.06]:
  for i in range(5):
   x=1.28+i*.33;box(x,.96,z,.31,.26,.68,white);box(x,.8,z,.18,.11,.21,blue);box(x,.8,z+.22,.099,.06,.065,green)
 zone('Commande',(1.93,-1.16,.85))
 box(1.92,-1.04,.83,1.57,.48,1.63,paper,bev=.1);box(1.92,-1.31,.84,1.38,.1,1.4,ink);dial(1.92,-1.39,.94,.46,.042,cyan);dial(1.92,-1.44,.94,.404,.04,navy)
 for i in range(3):box(1.57+i*.35,-1.418,.33,.2,.05,.059,green)
 wire([(1.92,-.8,.26),(1.92,.58,.26),(1.92,.64,.85)],.052,green)
def campus():
 floor('4f786e');box(0,-.91,.039,6.82,.8,.05,navy);box(.6,0,.038,.7,3.7,.05,navy)
 for i in range(12):box(-3+i*.55,-.91,.069,.29,.036,.012,paper)
 for i,(x,y,w,d,h) in enumerate([(-1.95,.62,2.07,1.55,2.48),(-.49,.62,1.02,1.53,1.34),(1.95,.56,1.93,1.62,1.8)]):
  zone(['Batiment','Local','Reseau'][i],(x,y,h))
  box(x,y,h/2,w,d,h,ice);box(x,y,h+.12,w*.61,d*.49,.27,steel)
  for j in range(int(h/.43)):
   z=.34+j*.43;box(x,y,z,w+.02,d+.02,.32,'205174');box(x,y,z+.17,w+.13,d+.13,.066,white)
   for k in range(5):box(x-w*.4+k*.2*w,y-d*.5-.023,z,.038,.05,.32,paper)
   for k in range(4):box(x+w*.5+.023,y-d*.39+k*.26*d,z,.05,.038,.32,paper)
  for k in range(3):box(x-.4*w+k*.34*w,y-d*.5-.024,.34,.22,.025,.23,yellow)
 for x,y in [(-3.11,-.36),(-2.48,-.39),(-1.06,-.37),(-2.56,-1.56),(-1.7,-1.56),(-1,-1.56),(1.38,-1.53),(2.57,-1.55),(3.16,-.37),(3.16,1.2)]:
  cyl(x,y,.28,.044,.52,wood);cyl(x,y,.62,.215,.5,'49b57f')
 for x,y,z in anchors:
  wire([(x,y,z+.25),(x,y,z+.57),(.6,y,z+.57),(.6,y,.19),(.6,-1.49,.19)],.035,cyan);cyl(x,y,z+.6,.117,.18,cyan)
def parking():
 floor('3d4652')
 box(0,-.2,.022,6.86,2.1,.02,'2a323d')
 for i in range(7):box(-3+i*1,-.2,.04,.5,.06,.012,paper)
 for x in [-2.9,2.9]:box(x,1.3,.04,.06,1.05,.012,paper)
 box(0,1.35,.04,6.86,.06,.012,yellow)
 zone('Boucle',(-.6,-.62,.12))
 box(-.6,-.62,.035,2.35,1.05,.012,'4a5563',bev=0)
 for k in range(3):
  e=.06*k;wire([(-1.7+e,-1.07+e,.05),(.5-e,-1.07+e,.05),(.5-e,-.17-e,.05),(-1.7+e,-.17-e,.05),(-1.7+e,-1.07+e,.05)],.028,cyan)
 wire([(.5,-.62,.05),(1.75,-.62,.05),(1.75,-1.35,.05),(2.3,-1.35,.05),(2.3,-1.35,.35)],.035,cyan)
 zone('Vehicule',(-1.25,-.2,.9))
 box(-1.25,-.2,.42,2.1,1.05,.42,red,bev=.16);box(-1.4,-.2,.82,1.2,.92,.42,'c93b40',bev=.14)
 box(-.78,-.2,.82,.05,.84,.34,'78c4e6',bev=0);box(-2.01,-.2,.82,.05,.84,.3,'78c4e6',bev=0)
 for x in [-1.92,-.6]:
  for y in [-.75,.35]:put('C',(x,y,.2),(.42,.42,.2),black,(m.pi/2,0,0))
 for y in [-.52,.12]:box(-.2,y,.48,.04,.16,.08,yellow,bev=0)
 zone('Detecteur',(2.3,-1.35,1.05))
 box(2.3,-1.35,.62,.72,.46,1.2,paper,bev=.08);box(2.3,-1.6,.78,.56,.05,.56,ink)
 for i in range(3):box(2.12+i*.18,-1.63,.92,.09,.02,.05,[green,yellow,ink][i],bev=0)
 box(2.3,-1.62,.6,.44,.02,.12,cyan,bev=0)
 cyl(2.95,-.95,.55,.13,1.1,steel);box(2.95,-.95,1.1,.32,.32,.22,yellow)
 # barrière levée : extrémité en hauteur (évite l'axe dégénéré d'un bras horizontal selon Y)
 bar((2.95,-.95,1.12),(2.95,.75,2.3),.11,white,True)
 for i in range(4):t=.2+.2*i;box(2.95,-.95+1.7*t,1.12+1.18*t,.125,.16,.16,red,bev=0)
def workshop():
 floor('5a6470')
 for i in range(8):box(-3.2+i*.9,1.2,.025,.04,1.6,.012,yellow)
 zone('Automate',(-2.3,.95,1.75))
 box(-2.3,1.1,1.25,1.55,.6,2.5,'d5dde4',bev=.06);box(-2.3,.79,1.25,1.42,.04,2.3,steel)
 box(-2.3,.75,1.9,1.2,.06,.06,ink,bev=0);box(-2.3,.75,1.2,1.2,.06,.06,ink,bev=0)
 for i in range(5):box(-2.75+i*.22,.7,1.98,.18,.12,.42,[blue,white,white,green,white][i],bev=.02)
 for i in range(6):box(-2.8+i*.2,.7,1.3,.16,.12,.3,white,bev=.02);box(-2.8+i*.2,.63,1.38,.05,.02,.05,green,bev=0)
 box(-2.3,.7,.62,.9,.1,.4,ink);dial(-2.6,.64,.62,.08,.05,cyan);dial(-2.0,.64,.62,.08,.05,orange)
 zone('Cable',(.1,-.55,.32))
 box(.1,-.55,.12,4.6,.32,.06,steel,bev=0)
 for i in range(10):box(-2.1+i*.48,-.55,.17,.04,.34,.06,ink,bev=0)
 wire([(-2.3,.78,.5),(-2.3,.2,.2),(-2.1,-.5,.22),(2.3,-.5,.22),(2.55,-.2,.3),(2.55,.6,.6)],.045,blue)
 wire([(-2.25,.78,.5),(-2.25,.2,.24),(-2.1,-.6,.26),(2.3,-.6,.26),(2.62,-.2,.34),(2.62,.6,.64)],.045,orange)
 for x in [-1.2,0,1.2]:box(x,-.55,.36,.18,.18,.18,red,bev=.03)
 zone('Variateur',(2.55,.85,1.3))
 box(2.55,.95,.85,.95,.6,1.7,navy,bev=.08);box(2.55,.64,1.2,.6,.04,.4,black);box(2.55,.62,1.2,.48,.02,.26,cyan,bev=0)
 for i in range(3):dial(2.35+i*.2,.62,.82,.06,.04,[green,yellow,ice][i])
 cyl(2.55,.95,1.85,.28,.25,steel)
 cyl(.9,1.05,.42,.42,.84,'7a8794');cyl(.9,1.05,.95,.3,.22,steel);bar((.9,.63,.42),(1.6,.63,.42),.16,ink)
def reservoir():
 floor('4f6b58')
 zone('Capteur',(-2.4,.4,2.3))
 cyl(-2.4,.6,.9,.85,1.8,'c9d3da');cyl(-2.4,.6,1.83,.88,.06,steel);cyl(-2.4,.6,.55,.86,.5,blue)
 for i in range(6):box(-3.26,.6,.2+i*.28,.04,.2,.02,steel,bev=0)
 box(-2.4,-.3,.75,.34,.14,.44,white,bev=.04);box(-2.4,-.38,.85,.22,.02,.1,cyan,bev=0);bar((-2.4,-.3,.97),(-2.4,-.3,1.55),.03,black)
 bar((-2.4,-.3,.55),(-2.4,-.3,.02),.06,steel);dial(-2.4,-.37,.68,.04,.02,green)
 zone('Liaison',(0,.2,1.1))
 for x,y,h in [(-.9,.9,1.2),(-.2,1.2,1.5),(.6,.85,1.1),(.1,-.9,1),(1.1,1.3,1.35)]:
  cyl(x,y,h*.25,.07,h*.5,wood);cyl(x,y,h*.62,.36,h*.5,green if x<0 else '2fae6f');cyl(x,y,h*.95,.24,h*.3,'2fae6f')
 for i in range(9):box(-1.8+i*.42,-.1,.3+.06*m.sin(i),.18,.05,.05,yellow,bev=0)
 zone('Passerelle',(2.5,.3,2.6))
 box(2.5,.45,.7,1.5,1.4,1.4,'b8c4cc',bev=.06);box(2.5,-.27,.55,.5,.03,.8,navy,bev=0)
 for i in range(3):box(2.1+i*.4,-.26,1.1,.28,.03,.2,ice,bev=0)
 bar((2.5,.45,1.4),(2.5,.45,3.1),.07,steel);box(2.5,.25,2.1,.36,.16,.5,white,bev=.04);dial(2.5,.16,2.2,.04,.02,green)
 bar((2.5,.45,3.1),(2.5,.45,3.55),.05,white);cyl(2.5,.45,3.58,.05,.06,red)
def coldroom():
 floor('5d6b78')
 zone('Sonde',(-1.6,.3,2.4))
 box(-1.6,.55,1.15,3.3,2.2,2.3,'e9f1f6',bev=.06);box(-1.6,-.56,1.0,1.1,.04,1.9,ice,bev=.03);box(-1.15,-.6,1.0,.06,.06,.4,steel,bev=0)
 for i in range(3):box(-2.6+i*.4,.4,.55,.3,1.3,.9,blue if i%2 else '4a8fe0',bev=.03)
 box(.17,.65,1.95,.2,.22,.28,white,bev=.03);bar((.05,.65,1.95),(-.3,.65,1.95),.05,steel);dial(.28,.65,2.0,.04,.02,cyan)
 zone('Transmetteur',(.6,-.15,1.9))
 box(.17,-.15,1.55,.22,.45,.55,'ffbf3e',bev=.05);box(.29,-.15,1.66,.02,.28,.14,black,bev=0);dial(.29,-.15,1.45,.04,.02,green)
 wire([(.17,.65,1.8),(.17,.3,1.82),(.17,.05,1.75)],.035,ink)
 zone('Acquisition',(2.3,.4,1.9))
 box(2.3,.6,1.0,1.4,.6,2.0,'d5dde4',bev=.06);box(2.3,.29,1.05,1.26,.04,1.8,steel)
 for i in range(5):box(1.85+i*.22,.25,1.5,.18,.1,.4,[blue,white,white,green,white][i],bev=.02)
 box(2.3,.25,.95,.9,.06,.35,black,bev=0);box(2.3,.22,.95,.75,.02,.24,cyan,bev=0)
 wire([(.2,-.1,1.27),(.3,-.1,.12),(1.45,.45,.12),(1.6,.5,.5)],.035,blue);wire([(.2,-.2,1.27),(.36,-.2,.16),(1.5,.35,.16),(1.6,.42,.5)],.035,red)
def serverroom():
 floor('56606e')
 for i in range(10):box(-3+i*.6,0,.025,.56,3.5,.01,'6c7a88' if i%2 else '7d8b98',bev=0)
 zone('Baies',(-1.3,.4,2.4))
 for k,x in enumerate([-2.5,-1.9,-1.3,-.7]):
  box(x,.6,1.1,.56,1.0,2.2,black,bev=.04);box(x,.09,1.1,.5,.02,2.05,'1d2a3c',bev=0)
  for j in range(9):box(x,.07,.3+j*.2,.42,.02,.1,'2b3d52',bev=0);dial(x+.15,.06,.3+j*.2,.025,.01,[green,cyan,green,yellow][(j+k)%4])
 box(-1.6,-.55,.06,2.6,.6,.03,'8fd0f0',bev=0)
 zone('Climatisation',(1.4,1.0,2.4))
 box(1.4,1.1,1.05,1.1,.8,2.1,'d5dde4',bev=.06)
 for j in range(6):box(1.4,.69,.5+j*.25,.9,.02,.1,steel,bev=0)
 box(1.4,.68,1.9,.4,.02,.18,ink,bev=0);dial(1.4,.67,1.9,.04,.01,cyan)
 zone('PoE',(2.75,-.7,2.2))
 box(2.75,-.6,.85,.9,.6,1.7,navy,bev=.05);box(2.75,-.91,.85,.78,.02,1.5,'1d2a3c',bev=0)
 box(2.75,-.94,1.35,.72,.04,.14,'d5dde4',bev=.02)
 for j in range(8):box(2.45+j*.085,-.97,1.35,.06,.02,.05,black,bev=0);dial(2.45+j*.085,-.98,1.4,.012,.01,green)
 box(2.75,-.94,1.05,.72,.04,.14,'d5dde4',bev=.02);box(2.75,-.94,.6,.72,.04,.36,ink,bev=.02)
 cyl(2.5,-.6,1.76,.18,.06,white);dial(2.5,-.6,1.8,.03,.01,cyan)
 box(3.02,-.6,1.82,.16,.32,.16,white,bev=.03);cyl(3.02,-.78,1.82,.06,.04,black)
def fiberlink():
 floor('5b6a55')
 zone('Emetteur',(-2.6,.5,2.2))
 box(-2.6,.6,.9,1.3,1.1,1.8,'cfd8df',bev=.06);box(-2.6,.04,.95,.5,.02,.8,navy,bev=0)
 box(-2.6,.03,1.55,.9,.04,.18,black,bev=.02)
 for j in range(6):box(-2.95+j*.14,.0,1.55,.08,.02,.05,steel,bev=0);dial(-2.95+j*.14,-.01,1.6,.012,.01,green)
 zone('Fibre',(0,-.4,.6))
 box(0,-.4,.02,4.2,.5,.02,'7a5c3e',bev=0)
 bar((-2.0,-.4,.12),(2.0,-.4,.12),.07,yellow)
 for x in [-1.2,0,1.2]:box(x,-.4,.2,.08,.08,.18,orange,bev=0)
 box(.6,-.95,.35,.7,.45,.5,'ffbf3e',bev=.05);box(.6,-.95,.75,.45,.35,.3,'ffbf3e',bev=.04);bar((.8,-.75,.6),(1.2,-.55,.25),.07,'4d4d4d');box(1.25,-.5,.15,.25,.18,.1,'4d4d4d',bev=.02)
 zone('Tiroir',(2.6,.4,2.0))
 box(2.6,.6,.85,1.3,1.1,1.7,'cfd8df',bev=.06);box(2.6,.04,1.25,.9,.04,.3,'d5dde4',bev=.02)
 for j in range(8):dial(2.25+j*.1,.0,1.28,.02,.02,[blue,yellow][j%2])
 box(2.45,-.35,.65,.55,.35,.32,'ffbf3e',bev=.05);box(2.45,-.53,.7,.38,.02,.2,black,bev=0);box(2.45,-.54,.7,.3,.01,.12,cyan,bev=0)
 wire([(2.45,-.35,.82),(2.45,-.05,1.0),(2.4,.0,1.25)],.025,yellow)
def baie():
 floor('55606e')
 zone('Ventilateurs',(-.6,.6,2.85))
 box(-.6,.6,1.2,1.2,1.1,2.4,black,bev=.05);box(-.6,.04,1.2,1.1,.02,2.25,'1d2a3c',bev=0)
 for j in range(7):box(-.6,.02,.4+j*.27,.95,.02,.16,'2b3d52',bev=0);dial(-.25,.01,.4+j*.27,.02,.01,green)
 for x in [-.9,-.3]:cyl(x,.6,2.45,.24,.08,steel);cyl(x,.6,2.5,.08,.04,ink)
 zone('Carte',(1.5,.0,1.7))
 box(1.5,.36,.43,.5,.3,.86,steel,bev=.03);box(1.5,.3,1.2,1.0,.08,.7,'1f7a4a',bev=.01)
 for (x,z,w,h) in [(1.25,1.35,.22,.22),(1.65,1.35,.3,.18),(1.45,1.05,.18,.12),(1.75,1.05,.12,.12)]:box(x,.24,z,w,.05,h,black,bev=.01)
 dial(1.9,.24,1.45,.03,.02,red);dial(1.9,.24,1.3,.03,.02,green)
 zone('Alimentation',(1.6,-.9,1.1))
 box(1.6,-.9,.35,.8,.55,.7,steel,bev=.05);box(1.6,-1.18,.45,.5,.02,.2,ink,bev=0)
 for j in range(5):box(1.32+j*.14,-.9,.75,.05,.5,.12,'8e9aa6',bev=0)
 wire([(1.6,-.62,.6),(1.55,-.1,.9),(1.5,.25,.9)],.03,red);wire([(-.6,.6,2.5),(.4,.4,2.3),(1.1,.3,1.5)],.025,ink)
def telereleve():
 floor('56664f')
 zone('Compteur',(-2.5,-.2,1.3))
 box(-2.5,-.2,.12,1.3,1.0,.24,'8e9aa6',bev=.04);box(-2.5,-.2,.26,1.1,.8,.04,ink,bev=0)
 cyl(-2.7,-.2,.42,.22,.22,blue);cyl(-2.7,-.2,.54,.17,.03,white);dial(-2.7,-.38,.45,.03,.01,cyan)
 bar((-3.0,-.2,.4),(-2.95,-.2,.4),.08,steel);bar((-2.45,-.2,.4),(-2.0,-.2,.4),.08,steel)
 box(-2.15,-.2,.5,.22,.14,.28,white,bev=.03);bar((-2.15,-.2,.64),(-2.15,-.2,.95),.025,black);dial(-2.15,-.28,.55,.025,.01,green)
 zone('Concentrateur',(0,.6,3.2))
 cyl(0,.6,.08,.35,.16,steel);bar((0,.6,.1),(0,.6,2.9),.11,'aab6c0')
 box(0,.42,1.6,.5,.24,.62,white,bev=.04);box(0,.29,1.72,.3,.02,.12,cyan,bev=0);dial(.15,.29,1.5,.03,.01,green)
 bar((0,.6,2.9),(0,.6,3.45),.035,black);bar((-.35,.6,2.7),(.35,.6,2.7),.03,steel);bar((.35,.6,2.7),(.35,.6,3.05),.025,black)
 zone('Poste',(2.5,.3,2.9))
 box(2.5,.5,.85,1.7,1.5,1.7,'cfd8df',bev=.06);box(2.5,.5,1.74,1.8,1.6,.08,navy,bev=.02)
 box(2.2,-.27,.55,.45,.04,1.0,'5c6f80',bev=0);box(2.85,-.27,1.05,.55,.04,.35,ice,bev=0)
 bar((2.9,.6,1.78),(2.9,.6,2.9),.06,steel)
 bar((2.9,.25,2.75),(2.9,1.0,2.75),.03,steel)
 for k in range(5):bar((2.72,.3+k*.16,2.75),(3.08,.3+k*.16,2.75),.02,steel)
 box(3.2,.95,.55,.5,.35,1.1,black,bev=.03)
 for j in range(5):box(3.2,.77,.2+j*.2,.42,.02,.1,'2b3d52',bev=0);dial(3.35,.76,.2+j*.2,.015,.01,green)
def mairie():
 floor('5a5f6b')
 zone('Antenne',(-1.4,.6,3.4))
 box(-1.4,.7,.95,2.4,1.5,1.9,'d9cdb8',bev=.06);box(-1.4,.7,1.98,2.5,1.6,.16,'8c3d3d',bev=.03)
 for j in range(4):box(-2.3+j*.6,-.06,1.2,.3,.04,.5,ice,bev=0)
 box(-1.4,-.06,.4,.5,.04,.8,'6b4a35',bev=0)
 bar((-1.0,.7,2.05),(-1.0,.7,3.1),.06,steel);box(-1.0,.58,2.95,.22,.06,.5,white,bev=.03);box(-1.0,.54,2.95,.16,.02,.42,'d5dde4',bev=0)
 zone('Coaxial',(-.1,.1,2.0))
 wire([(-1.0,.62,2.7),(-.6,.3,2.1),(-.35,.0,1.6),(-.35,-.06,.6)],.035,black)
 box(-.35,-.12,.5,.36,.16,.26,white,bev=.03);dial(-.25,-.21,.55,.02,.01,green);dial(-.42,-.21,.55,.02,.01,cyan)
 zone('Capteur',(2.2,-.3,1.0))
 box(1.9,0,.03,3.2,1.4,.04,'3b3f46',bev=0)
 for x in [1.0,1.9,2.8]:box(x,.0,.06,.04,1.2,.01,white,bev=0)
 for x in [1.45,2.35]:cyl(x,-.1,.08,.12,.04,'2c2c2c');cyl(x,-.1,.1,.06,.02,green)
 box(2.35,.4,.35,.9,.5,.5,'c0392b',bev=.08);box(2.35,.15,.58,.55,.02,.06,'f5f8fc',bev=0)
 box(3.0,-.75,.45,.5,.5,.9,'2e7d52',bev=.1);cyl(3.0,-.75,.95,.12,.06,ink)
 for x in [.6,3.2]:bar((x,.75,.05),(x,.75,1.5),.05,'4d4d4d');box(x,.62,1.5,.12,.3,.06,'4d4d4d',bev=0);box(x,.55,1.46,.1,.12,.02,yellow,bev=0)
def convoyeur():
 floor('5d6570')
 zone('Moteur',(-2.6,-.4,1.6))
 box(-2.6,-.55,.55,.5,.5,.5,'2b5fa8',bev=.06);cyl(-2.6,-.55,.85,.18,.1,steel)
 bar((-2.85,-.55,.55),(-3.05,-.55,.55),.22,'2b5fa8');box(-2.6,-.15,.45,.4,.3,.4,steel,bev=.04)
 box(-2.6,.6,.6,.5,.3,.7,white,bev=.04);box(-2.6,.44,.75,.3,.02,.12,cyan,bev=0);dial(-2.5,.44,.55,.02,.01,green);dial(-2.7,.44,.55,.02,.01,red)
 zone('Tapis',(0,0,1.4))
 for x in [-2.2,2.2]:bar((x,-.45,.75),(x,.45,.75),.18,steel)
 box(0,0,.84,4.4,.9,.04,'2c2c2c',bev=0);box(0,0,.66,4.4,.9,.04,'2c2c2c',bev=0)
 for x in [-1.8,-.6,.6,1.8]:
  for y in [-.5,.5]:bar((x,y,.05),(x,y,.7),.07,'aab6c0')
 for x,c in [(-1.4,'c8a165'),(-.3,'d6b47e'),(.9,'b98d58')]:box(x,0,1.06,.5,.4,.4,c,bev=.03)
 for x in [-1.4,-.3,.9]:box(x,-.205,1.12,.2,.01,.12,white,bev=0)
 for y in [-.48,.48]:box(0,y,.86,4.4,.04,.1,'aab6c0',bev=0)
 zone('Aiguillage',(2.7,.0,1.7))
 cyl(2.45,.55,.95,.12,.25,'4d4d4d');box(2.45,.55,1.12,.14,.14,.1,black,bev=.02)
 box(2.75,.25,.95,.7,.06,.25,orange,r=.6,bev=.02)
 box(3.0,-1.0,.5,.8,.5,1.0,'cfd8df',bev=.04);box(3.0,-1.26,.55,.5,.02,.3,ink,bev=0)
def four():
 floor('5b5a66')
 zone('Zone',(0,.3,2.0))
 box(0,.3,.75,3.6,1.3,1.1,'cfd8df',bev=.08);box(0,.3,1.33,3.7,1.4,.08,steel,bev=.03)
 for j in range(4):box(-1.35+j*.9,-.36,.85,.8,.02,.7,'d5dde4',bev=0);dial(-1.35+j*.9,-.38,1.1,.05,.02,[orange,orange,red,red][j])
 for j in range(4):box(-1.35+j*.9,-.37,.65,.5,.01,.06,'f5d76e' if j<2 else orange,bev=0)
 zone('Regulateur',(-2.4,-.9,1.9))
 box(-2.35,-.75,.65,.55,.45,1.3,'4d5a66',bev=.04);box(-2.35,-.99,1.05,.4,.02,.3,black,bev=0);box(-2.35,-1.0,1.08,.3,.01,.16,green,bev=0)
 for k in range(3):dial(-2.5+k*.15,-.99,.8,.03,.01,[green,yellow,red][k])
 wire([(-2.35,-.5,1.3),(-2.0,-.2,1.5),(-1.35,.0,1.5)],.025,red)
 zone('Convoyeur',(2.6,-.6,1.2))
 for x in [-2.5,2.5]:box(x,.3,.62,.7,.5,.06,steel,bev=0)
 bar((-2.85,.3,.62),(2.85,.3,.62),.04,'aab6c0',square=True)
 for x in [-2.6,2.6,2.2]:box(x,.3,.68,.3,.22,.04,'1f7a4a',bev=0)
 for x in [-2.6,2.6,2.2]:box(x,.3,.71,.1,.08,.03,black,bev=0)
 for x in [-2.8,2.8]:
  for y in [.1,.5]:bar((x,y,.05),(x,y,.6),.05,'4d4d4d')
def pompe():
 floor('4e6466')
 zone('Pompe',(-1.2,.2,2.0))
 box(-1.0,.2,.12,3.0,1.2,.24,'7a8694',bev=.04)
 cyl(-2.0,.2,.75,.5,.9,'2772d7');bar((-2.0,.2,.75),(-2.0,-.6,.75),.5,'2772d7');cyl(-2.0,.2,1.25,.22,.12,'1f5fae')
 bar((-1.5,.2,.75),(-1.1,.2,.75),.12,steel);box(-.85,.2,.75,.5,.6,.6,'d9a441',bev=.05)
 bar((-.6,.2,.75),(-.3,.2,.75),.12,steel);bar((-.3,.2,.75),(.6,.2,.75),.7,'2e7d52');box(.15,.2,1.15,.4,.3,.12,'2e7d52',bev=.03)
 for x in [-.1,.2,.45]:box(x,.2,.75,.03,.74,.74,'276a45',bev=0)
 bar((-2.0,.2,1.3),(-2.0,.2,2.0),.3,steel);bar((-2.0,-.6,.75),(-2.0,-1.2,.75),.3,steel)
 zone('Capteur',(-.85,-.35,1.6))
 cyl(-.85,-.15,1.1,.06,.12,black);box(-.85,-.15,1.2,.08,.08,.06,steel,bev=0);wire([(-.85,-.15,1.25),(-.5,-.6,1.2),(1.2,-.9,1.0)],.02,orange)
 zone('Acquisition',(2.3,-.5,1.8))
 box(2.3,-.5,.75,.9,.4,1.3,'cfd8df',bev=.05);box(2.3,-.71,1.05,.6,.02,.4,black,bev=0);box(2.3,-.72,1.05,.5,.01,.3,'0b3a5a',bev=0)
 for k in range(5):box(2.12+k*.09,-.725,.98+.03*(k%3),.04,.005,.06+.05*((k*7)%4),cyan,bev=0)
 for k in range(3):dial(2.1+k*.2,-.71,.6,.025,.01,[green,yellow,red][k])
 bar((2.3,-.3,1.4),(2.3,-.3,1.9),.03,black)
def tableau():
 floor('545c68')
 zone('Tableau',(-2.2,.4,2.6))
 box(-2.2,.5,1.2,1.4,.4,2.3,'d5dde4',bev=.05);box(-2.2,.29,1.2,1.25,.02,2.1,'eef2f5',bev=0)
 for row in range(3):
  for j in range(6):box(-2.7+j*.2,.27,.7+row*.6,.14,.06,.3,white,bev=.01);box(-2.7+j*.2,.24,.75+row*.6,.05,.02,.08,[blue,red,black][row],bev=0)
 zone('Carte',(-.4,-.4,1.5))
 box(-.4,-.3,.6,.7,.3,.5,white,bev=.04);box(-.4,-.46,.68,.5,.02,.25,'1f7a4a',bev=0);box(-.4,-.47,.7,.2,.01,.1,black,bev=0);dial(-.2,-.47,.6,.02,.01,green)
 cyl(-1.2,.0,1.1,.12,.12,'2b2b2b');wire([(-1.5,.3,1.1),(-1.2,.0,1.1),(.8,.0,1.1)],.04,'3a3a3a');wire([(-1.2,.0,1.04),(-.6,-.2,.8),(-.4,-.3,.85)],.02,orange)
 zone('Baie',(2.1,.3,2.8))
 box(2.1,.4,1.15,1.1,1.1,2.3,black,bev=.05);box(2.1,-.16,1.15,1.0,.02,2.15,'1d2a3c',bev=0)
 for j in range(8):box(2.1,-.18,.3+j*.24,.9,.02,.16,'2b3d52',bev=0);dial(2.45,-.19,.3+j*.24,.02,.01,[green,cyan][j%2])
 box(2.75,.4,1.15,.1,.2,1.9,'6b7480',bev=0)
def point(ob,dest):ob.rotation_euler=(Vector(dest)-ob.location).to_track_quat('-Z','Y').to_euler()
def light(loc,e,c,size):
 b.ops.object.light_add(type='AREA',location=loc);l=b.context.object;l.data.energy=e;l.data.color=c;l.data.shape='DISK';l.data.size=size;point(l,(0,0,.65))
def make(fun,id,col):
 global group,anchors,objs,mats
 b.ops.wm.read_factory_settings(use_empty=True);group='Socle';objs=[];mats={};anchors=[];fun()
 sc=b.context.scene;sc.world=b.data.worlds.new('Studio');sc.world.color=(.32,.4,.58)
 b.ops.object.select_all(action='DESELECT')
 for ob in objs:ob.select_set(True)
 b.context.view_layer.objects.active=objs[0]
 # Join by functional group for FBX and interactive inspection
 deps=b.context.evaluated_depsgraph_get();web={'anchors':anchors,'parts':[]}
 for ob in objs:
  mesh=ob.data;mesh.calc_loop_triangles()
  web['parts'].append([ob.name.split('.')[0],ob.data.materials[0].name[3:9],[round(f,4) for v in mesh.vertices for f in ob.matrix_world@v.co],[v for tri in mesh.loop_triangles for v in tri.vertices]])
 with open(out+id+'.js','w') as f:f.write('window.model='+json.dumps(web,separators=(',',':'))+';')
 b.ops.export_scene.fbx(filepath=res+id+'.fbx',use_selection=True,apply_scale_options='FBX_SCALE_ALL',axis_forward='-Z',axis_up='Y',bake_anim=False,add_leaf_bones=False)
 box(0,0,-.33,200,200,.035,col)
 light((-3,-4,7),680,(1,.91,.8),5);light((4,-2,5),510,(.57,.79,1),4);light((-2,4,5),840,(.46,.75,1),4)
 b.ops.object.camera_add(location=(4.65,-13.6,8.35));cam=b.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=10.6 if id in ['eib','tdr','wifi'] else 9.55;sc.camera=cam;point(cam,(0,0,1.39 if id in ['eib','tdr','wifi'] else 1.12))
 sc.render.engine='CYCLES';sc.cycles.samples=13;sc.cycles.max_bounces=3;sc.cycles.use_denoising=False;sc.render.resolution_x=960;sc.render.resolution_y=546;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG';sc.render.filepath='//../Web/models/'+id+'.png';sc.view_settings.look='AgX - Medium High Contrast'
 b.ops.wm.save_as_mainfile(filepath=base+'/Blender/'+id+'.blend');b.ops.render.render(write_still=True)
 sys.path.insert(0,base+'/outils');import gltf;gltf.export(id)  # Web/models/<id>.glb et .glb.js (visionneuse three.js)
for f,id,c in zip([lab,plant,depot,racks,house,parking,workshop,reservoir,coldroom,serverroom,fiberlink,baie,telereleve,mairie,convoyeur,four,pompe,tableau,campus],['rc','filter','wifi','tdr','eib','parking','rs485','lora','coldroom','energy','fiber','cooling','modulation','antenna','conveyor','pid','spectrum','current','campus'],['295176','554a5c','285561','20375a','436662','2f6383','4a5a6b','3d6650','3b5a73','4f4a63','3f5c4a','4a4f63','3e5a66','4a5568','505a48','5a4a48','3f5f5a','4f5a6e','335678']):
 if '--' not in sys.argv or id in sys.argv[sys.argv.index('--')+1:]:make(f,id,c)
