import sys,time; from lib import *
Q=sys.argv[1]; names=sys.argv[2:]
pct,smp=(45,40) if Q=='p' else (100,160)
def room(floor,wall,wall2,n=5.2,h=2.7):
    m=n/2
    box((0,0,-.12),(n+.24,n+.24,.24),wall2,.05); box((0,0,.01),(n,n,.03),floor,.005)
    box((-m-.03,0,h/2),(.18,n+.24,h),wall,.04); box((.02,m+.035,h/2-.004),(n+.19,.17,h-.008),wall,.04)
    box((-m+.08,0,.1),(.04,n,.18),WHITE,.01); box((0,m-.08,.1),(n,.04,.18),WHITE,.01)
def counter(loc,size,c,top):
    x,y,z=loc; a,b,h=size
    box((x,y,h/2),(a,b,h),c,.04); box((x,y,h+.04),(a+.14,b+.14,.09),top,.035)
def laptop(loc,rot,c=YEL):
    with group(loc,(0,0,rot)):
        box((0,0,.015),(.44,.3,.03),GREY,.01); box((0,.17,.16),(.44,.03,.3),INK,.01,(-14,0,0)); box((0,.15,.16),(.39,.012,.25),c,.004,(-14,0,0),emit=.5)
def hero_(L):
    if L in('all','bg','blink'):
        wetsign((-.62,-.55,0),18,1.12)
        # puddle
        for x,y,a,b in((1.0,.05,1.9,1.1),(.35,-.35,1.0,.6),(1.6,-.4,.9,.5)): sup((x,y,.0),(a,b,.05),'#9CCBE0',rough=.05,coat=1)
        for l,r in(((1.95,-1.0,.02),(0,0,25)),((-.1,-1.5,.02),(0,0,-30))): paper(l,r,1.15)
        WALL='#8EC1DA'
        box((0,0,-.1),(16,14,.2),'#D8BE9C',0); box((0,2.75,3),(16,.2,6),WALL,0); box((0,2.62,.11),(16,.06,.22),WHITE,.01)
        # window
        box((-1.75,2.63,1.1),(1.5,.08,1.0),WHITE,.03); box((-1.75,2.59,1.1),(1.34,.03,.84),'#D9F0F8',.01,emit=.35); box((-1.75,2.57,1.1),(.05,.04,.84),WHITE,.01)
        for x,h in((-2.2,.35),(-1.95,.55),(-1.5,.42),(-1.27,.62)): box((x,2.565,.69+h/2),(.2,.01,h),'#A9CBD8',0)
        # desks with unbothered colleagues
        for x,sh,sk,hr,st in((-.3,'#E0607E',2,'#A65A2A','bun'),(2.42,GREEN,0,'#17110E','short')):
            person((x,2.2,.02),0,shirt=sh,skin=sk,hair=hr,style=st,scale=.95,blink=L=='blink')
            box((x,1.65,.66),(1.25,.62,.07),WHITE,.025); box((x,1.38,.36),(1.15,.04,.55),ORANGE if x<0 else NAVY,.02)
            for q in(-.55,.55): box((x+q,1.65,.32),(.06,.55,.62),GREY,.015)
            box((x+.3,1.62,.92),(.46,.05,.34),INK,.02,(0,0,-14)); box((x+.3,1.62,.74),(.07,.07,.12),INK,.01)
            cone((x-.42,1.5,.69),.05,.06,.13,YEL if x>0 else NAVY)
        plant((-2.35,1.55,0),.95)
    if L in('all','man'):
        person((1.25,.55,.62),30,shirt='#F3F0E8',skin=1,hair='#4A2E1C',legs=NAVY,tilt=(-52,8),mouth='o',tie=RED,style='quiff',
            arms=[[(-.26,0,.88),(-.5,-.05,1.02),(-.62,-.12,1.28)],[(.26,0,.88),(.52,-.08,.98),(.72,-.2,1.2)]],
            feet=[[(-.12,0,.5),(-.16,-.22,.3),(-.2,-.5,.2)],[(.12,0,.5),(.18,-.1,.25),(.24,-.12,.0)]])
    if L in('all','mug'):
        with group((.42,-.35,1.62),(35,30,0)):
            cone((0,0,0),.13,.13,.27,WHITE,.02); limb([(.13,0,.06),(.22,0,.09),(.22,0,.19),(.13,0,.22)],.022,WHITE); cone((0,0,.25),.11,.11,.03,'#4B2C18',0)
        for x,y,z,r in((.62,-.45,1.98,.06),(.72,-.4,2.14,.04),(.5,-.5,2.12,.045),(.84,-.42,1.95,.03)): sph((x,y,z),r,'#6B4023',rough=.1,coat=1)
    if L in('all','papers'):
        for l,r in(((2.0,.2,2.3),(40,20,10)),((1.75,-.3,2.65),(-30,35,60)),((2.3,-.3,1.7),(60,-10,30))): paper(l,r,1.15)
    shoot('hero' if L=='all' else 'hero_'+L,(.42,-.2,1.58),4.6,1170,1176,pct,smp,az=12,el=17,catch=None)
def hero(): hero_('all')
def hero_bg(): hero_('bg')
def hero_blink(): hero_('blink')
def hero_man(): hero_('man')
def hero_mug(): hero_('mug')
def hero_papers(): hero_('papers')
def shopbase(chaos):
    room('#D9B78C','#F2D9BF','#B8480F')
    # shelves on back wall
    for z in(.75,1.35,1.95): box((-.75,2.36,z),(3.0,.42,.06),WOOD,.015)
    for x in(-2.2,.7): box((x,2.36,1.0),(.06,.42,2.0),WOOD,.015)
    cols=[ORANGE,YEL,NAVY,GREEN,'#E9A9A0',CREAM]
    if not chaos:
        for i in range(5): cushion((-1.95+i*.56,2.32,1.02),cols[i%6],(-8,0,0),.46)
        for i in range(6): cone((-1.95+i*.46,2.32,1.38),.1,.07,.3 if i%2 else .2,cols[(i+2)%6],.02,coat=.5)
        for i in range(4): cushion((-1.8+i*.62,2.32,.42),cols[(i+3)%6],(-8,0,0),.48)
    else:
        cushion((-1.9,2.3,.98),NAVY,(-8,25,0),.46); cone((-.3,2.25,1.5),.1,.07,.3,GREEN,.02,(0,85,0)); cushion((.2,2.3,.4),YEL,(-8,-30,0),.48)
    box((1.65,2.42,1.75),(1.25,.08,.62),ORANGE,.04); text('THE SHOP',(1.65,2.37,1.75),.19,WHITE,ex=.015)
    # door/left wall
    box((-2.46,-1.35,1.0),(.08,1.1,2.0),NAVY,.03); box((-2.41,-1.35,1.3),(.03,.8,1.0),'#BFE0EA',.02,rough=.1); sph((-2.36,-.95,.95),.06,YEL)
    # counter
    counter((1.15,.55,0),(1.9,.6,.85),'#FFFFFF' if not chaos else WHITE,WOOD)
    box((1.15,.235,.45),(1.7,.02,.5),ORANGE,.01)
    with group((1.45,.55,.93),(0,0,0 if not chaos else 14)):
        box((0,0,.08),(.5,.42,.16),GREY,.03); box((0,.08,.32),(.42,.08,.3),INK,.02,(-15,0,0)); box((0,.032,.33),(.36,.02,.23),'#8FD0B0' if not chaos else RED,.005,(-15,0,0),emit=.7)
    person((1.1,1.25,0),0,shirt=WHITE,skin=0,hair='#1F1612',legs=INK,apron=ORANGE,style='bun',mouth='smile' if not chaos else 'flat')
    # lamp & armchair
    cone((-2.05,1.55,0),.2,.2,.04,INK); limb([(-2.05,1.55,.04),(-2.05,1.55,1.5)],.022,INK); cone((-2.05,1.55,1.4),.3,.18,.36,YEL,.01,emit=.6)
def shop_calm():
    shopbase(False)
    sup((-1.0,-.6,.03),(2.3,1.9,.05),'#E8E0CE',.5,rough=.9); sup((-1.0,-.6,.04),(1.9,1.5,.05),ORANGE,.5,rough=.9)
    with group((-1.35,-.1,0),(0,0,25)):
        sup((0,0,.36),(1.0,.9,.42),GREEN,.45,rough=.8); sup((0,.36,.7),(1.0,.3,.95),GREEN,.45,rough=.8)
        for x in(-.5,.5): sup((x,0,.5),(.24,.9,.55),GREEN,.45,rough=.8)
        cushion((0,.12,.72),YEL,(-20,0,8),.48)
    plant((2.15,2.0,0),1.15); person((.95,-.75,0),160,shirt='#E9A9A0',skin=2,hair='#A65A2A',legs=NAVY,style='long')
    box((1.35,-.85,.25),(.3,.2,.32),YEL,.03)
    shoot('shop_calm',(0,0,1.23),8.0,1170,1000,pct,smp,catch=None)
def shop_chaos():
    shopbase(True)
    P=[(.75,-.35,170,NAVY,1,'#6A4326','short','flat'),(1.6,-.45,200,'#E9A9A0',2,'#A65A2A','long','flat'),(.1,-.75,120,GREEN,3,'#17110E','short','flat'),(1.05,-1.2,10,YEL,1,'#D7B25A','bun','o'),(2.0,-1.35,-10,WHITE,4,'#2A1C14','quiff','sad'),(.25,-1.75,20,RED,2,'#8A8A88','bald','sad'),(1.5,-2.1,15,'#7A6AA8',0,'#17110E','long','o')]
    for x,y,r,c,s,h,st,m in P: person((x,y,0),r,shirt=c,skin=s,hair=h,legs=INK if s%2 else NAVY,style=st,mouth=m,arms=[[(-.27,0,.86),(-.45,-.1,1.05),(-.42,-.2,1.35)],[(.27,0,.86),(.35,-.02,.52)]] if m=='o' else None)
    # fire bin
    cone((-1.25,1.25,0),.24,.3,.55,GREY,.02); flame((-1.25,1.25,.5),1.35)
    person((-1.5,-.2,0),-5,shirt=NAVY,skin=1,hair='#C98A3C',legs=GREY,style='quiff',mouth='smile',tie=YEL,arms=[[(-.27,0,.86),(-.36,-.25,.75)],[(.27,0,.86),(.2,-.36,.78)]])
    with group((-1.52,-.62,.68),(0,0,-5)): laptop((0,0,0),180)
    cols=[ORANGE,YEL,NAVY,GREEN,'#E9A9A0',CREAM]
    for i,(x,y,z,r) in enumerate([(-1.9,-.6,.12,(80,0,20)),(-1.7,.75,.12,(90,0,60)),(-.6,-1.35,.12,(85,0,-20)),(-.2,.1,.12,(90,0,45)),(-1.2,-1.9,.12,(88,0,10)),(-1.05,-1.75,.32,(80,10,50)),(-.35,1.55,.12,(90,0,0)),(-1.0,1.7,.12,(84,0,30))]): cushion((x,y,z+.02),cols[i%6],r,.52)
    for i in range(17): paper((random.uniform(-2.3,2.3),random.uniform(-2.4,1.6),.035+.004*i),(0,0,random.uniform(0,180)),.9)
    for i in range(12): box((-2.36,random.uniform(-.5,2.2),random.uniform(.9,2.3)),(.012,.2,.2),YEL if i%3 else '#F2A7B5',.002,(random.uniform(-12,12),0,0))
    for r in(32,-32): box((-2.33,-1.35,1.05),(.02,1.7,.13),YEL,.004,(r,0,0))
    wetsign((-1.95,-2.05,0),25,.42,False); sup((-1.4,-1.35,.03),(.9,.6,.03),'#9CCBE0',rough=.05,coat=1)
    plant((2.15,2.0,0),1.15,True)
    shoot('shop_chaos',(0,0,1.23),8.0,1170,1000,pct,smp,catch=None)
def consultants(ch=False):
    room('#8FA3BD','#DCE4EE','#1F3A5F')
    box((.3,2.4,1.55),(2.9,.07,1.5),INK,.03); box((.3,2.36,1.55),(2.75,.03,1.36),WHITE,.01,emit=.25)
    for i,h in enumerate((.25,.4,.62,.95)): box((-.55+i*.42,2.32,.98+h/2),(.28,.05,h),YEL if i==3 else NAVY,.01)
    text('CYBER',(1.2,2.32,1.95),.17,INK)
    sup((.1,-.1,.78),(3.1,1.5,.1),WOOD,.35); 
    for x in(-.9,1.1): cone((x,-.1,0),.3,.12,.75,INK)
    for x,y,r in((-.8,-.45,0),(.3,-.5,0),(1.2,-.1,75)): laptop((x,y,.84),r+180 if r==0 else r,'#8FD0E8')
    person((-.8,.95,0),0,shirt=NAVY,skin=1,hair='#8A8A88',style='bald',tie=RED); person((.15,.95,0),0,shirt='#5C6470',skin=0,hair='#17110E',style='bun'); person((1.1,.95,0),0,shirt=NAVY,skin=2,hair='#C98A3C',style='quiff',tie=YEL,mouth='smile')
    person((1.75,1.75,0),20,shirt='#5C6470',skin=4,hair='#2A1C14',style='short',tie=GREEN,mouth='smile',arms=[[(-.27,0,.86),(-.48,-.05,1.05),(-.62,.12,1.32)],[(.27,0,.86),(.35,-.02,.52)]])
    with group((-1.95,.3,0),(0,0,90)):
        box((0,0,.4),(.75,.65,.8),WHITE,.05); box((0,0,.88),(.8,.7,.18),GREY,.04); box((0,-.45,.55),(.4,.35,.03),GREY,.01)
        for i in range(6): paper((.05*i-.1,-.5-.1*i,.58-.07*i),(20*i,0,12*i),1.1)
    plant((-2.0,1.9,0),1.2)
    for x,y in((-.3,-.2),(.75,-.05)): cone((x,y,.83),.07,.08,.14,WHITE)
    for i in range(6): paper((random.uniform(-1.8,1.5),random.uniform(-2.2,-1.2),.035+.004*i),(0,0,random.uniform(0,180)))
    if ch:
        person((.1,-.15,.84),20,shirt=NAVY,skin=1,hair='#C98A3C',style='quiff',tie=RED,mouth='o',arms=[[(-.27,0,.86),(-.5,-.05,1.05),(-.55,-.1,1.4)],[(.27,0,.86),(.5,-.05,1.05),(.55,-.1,1.4)]])
        for x,y,r,c,k,h,q in((-1.3,-1.3,160,'#5C6470',3,'#17110E','long'),(-.4,-1.7,30,NAVY,2,'#A65A2A','bun'),(.7,-1.5,200,'#5C6470',0,'#17110E','short'),(1.6,-1.2,-20,GREEN,4,'#8A8A88','bald')): person((x,y,0),r,shirt=c,skin=k,hair=h,style=q,mouth='sad',legs=INK)
        for i in range(60): paper((random.uniform(-2.4,2.4),random.uniform(-2.4,2.0),.035+.003*i),(0,0,random.uniform(0,180)),1)
        for i in range(16): paper((-1.95+random.uniform(-.3,1.0),.3+random.uniform(-.7,.7),1.05+random.uniform(0,1.2)),(random.uniform(-60,60),random.uniform(-60,60),random.uniform(0,180)),1.1)
        for i in range(14): box((-2.36,random.uniform(-2,2.2),random.uniform(.9,2.4)),(.012,.2,.2),YEL if i%3 else '#F2A7B5',.002,(random.uniform(-12,12),0,0))
        wetsign((1.95,-2.1,0),40,.42,False)
    shoot('consult_chaos' if ch else 'consultants',(0,0,1.23),8.0,1170,1000,pct,smp,catch=None)
def council(ch=False):
    room('#B9C7B4','#E4E6D6','#2F6B4F')
    counter((-.35,.75,0),(3.4,.65,.95),'#3B8262',WOOD)
    box((.1,2.42,2.1),(2.3,.08,.42),INK,.03); text('NOW SERVING  4',(.1,2.37,2.1),.17,'#FF6A3A',emit=1.5)
    with group((-1.2,.75,1.04),(0,0,-12)):
        box((0,.05,.06),(.6,.5,.12),'#D8CFB2',.02); box((0,.05,.38),(.56,.48,.48),'#D8CFB2',.05); box((0,-.2,.39),(.42,.02,.34),'#1E4A36',.02,emit=.6)
        box((0,-.215,.70),(.5,.02,.16),YEL,.004,(-10,0,0))
    person((.35,1.4,0),0,shirt='#C9B58A',skin=2,hair='#9A9A96',legs=INK,style='bun',mouth='flat')
    for i in range(3):
        x=1.3+i*.52; box((x,2.1,.7),(.48,.55,1.4),['#9FA79C','#8E978C','#9FA79C'][i],.03)
        for z in(.25,.7,1.15): box((x,1.81,z),(.4,.03,.38),'#B9C0B4',.015); box((x,1.785,z+.06),(.14,.03,.03),INK,.008)
    for i in range(7): box((1.35,2.05,1.43+i*.05),(.4+.03*(i%2),.32,.045),[WHITE,CREAM,YEL][i%3],.008,(0,0,i*9-20))
    for i,(c,s,h,st,m) in enumerate([(RED,1,'#6A4326','short','flat'),(NAVY,3,'#17110E','long','sad'),(YEL,2,'#D9D7D0','bald','sad'),('#7A6AA8',4,'#2A1C14','bun','flat')]): person((-.1+i*.62,-.35-i*.52,0),150 if i==0 else [0,25,10,-15][i],shirt=c,skin=s,hair=h,style=st,mouth=m,legs=INK if i%2 else NAVY)
    for x,y in((-.75,-.75),(-.1,-1.3),(.55,-1.85)): cone((x,y,0),.15,.15,.04,YEL); limb([(x,y,.04),(x,y,.8)],.028,YEL,metal=.3); sph((x,y,.84),.05,YEL)
    limb([(-.75,-.75,.72),(-.43,-1.02,.6),(-.1,-1.3,.72),(.22,-1.57,.6),(.55,-1.85,.72)],.03,RED)
    plant((-2.0,2.0,0),1.3,True)
    with group((-1.95,-1.0,0),(0,0,90)):
        for i in range(3): sup((-.6+i*.6,0,.45),(.52,.5,.1),ORANGE,.5); sup((-.6+i*.6,.24,.75),(.52,.1,.5),ORANGE,.5); limb([(-.6+i*.6,0,.4),(-.6+i*.6,0,.03)],.03,INK)
    if ch:
        sup((-.2,-1.2,.03),(4.4,2.3,.07),'#9CCBE0',.8,rough=.05,coat=1); sup((1.5,-.2,.03),(1.8,1.6,.07),'#9CCBE0',.9,rough=.05,coat=1)
        flame((-1.2,.78,1.72),.8)
        for x,y,r,c,k,h,q,m in((-1.2,-.5,60,GREEN,0,'#17110E','short','o'),(-1.0,-1.6,30,ORANGE,2,'#D7B25A','long','o'),(.9,-.4,190,'#5A8FC0',1,'#8A8A88','bald','sad'),(-.1,-2.1,10,RED,3,'#17110E','quiff','o'),(1.9,-1.1,-20,YEL,2,'#E4E1DA','bun','sad')):
            person((x,y,0),r,shirt=c,skin=k,hair=h,style=q,mouth=m,legs=INK if k%2 else NAVY,arms=[[(-.27,0,.86),(-.45,-.1,1.05),(-.42,-.2,1.38)],[(.27,0,.86),(.35,-.02,.52)]] if m=='o' else None)
        for x,y,t in((-1.42,-.66,'BINS'),(-1.3,-1.9,'WHY'),(-.45,-2.35,'BINS')):
            limb([(x,y,1.3),(x,y,1.75)],.025,WOOD); box((x,y,2.0),(.75,.04,.48),WHITE,.02,(0,0,30)); text(t,(x+.017,y-.03,2.0),.2,RED,(90,0,30))
        for i in range(20): paper((random.uniform(-2.3,2.3),random.uniform(-2.4,.3),.075+.003*i),(0,0,random.uniform(0,180)))
        sup((.55,-.95,.13),(.3,.42,.2),YEL,.9); sph((.55,-1.1,.31),.11,YEL); sup((.55,-1.22,.3),(.09,.1,.04),ORANGE)
    shoot('council_chaos' if ch else 'council',(0,0,1.23),8.0,1170,1000,pct,smp,catch=None)
def goat():
    W='#F4EFE4'; H='#8D7358'
    with group((0,0,0),(0,0,0)):
        sup((0,.12,.55),(1.25,.85,1.35),NAVY,.75,rough=.7)                      # suit
        poly([(-.24,0,0),(.24,0,0),(0,0,-.62),(-.24,.05,0),(.24,.05,0),(0,.05,-.62)],[(2,1,0),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],WHITE,.01,(-10,0,0),(0,-.31,1.12))
        sup((0,-.37,1.05),(.17,.12,.13),RED); poly([(-.06,0,0),(.06,0,0),(.11,0,-.42),(0,0,-.53),(-.11,0,-.42),(-.06,.05,0),(.06,.05,0),(.11,.05,-.42),(0,.05,-.53),(-.11,.05,-.42)],[(4,3,2,1,0),(5,6,7,8,9),(0,1,6,5),(1,2,7,6),(2,3,8,7),(3,4,9,8),(4,0,5,9)],RED,.015,(-7,0,0),(0,-.40,1.01))
        sup((0,0,1.32),(.5,.48,.6),W); sup((0,-.03,1.78),(.68,.66,.76),W,.95); sup((0,-.33,1.58),(.46,.5,.44),'#EADFCB',.85)
        for s in(-1,1):
            sph((s*.21,-.29,1.88),.085,WHITE,rough=.1); sup((s*.22,-.365,1.88),(.10,.04,.045),INK,.6,rough=.1)
            sup((s*.21,-.31,1.955),(.2,.13,.07),W,rot=(0,s*12,0))
            sup((s*.5,.0,1.80),(.46,.12,.2),W,rot=(0,s*22,0)); sup((s*.5,-.035,1.79),(.32,.08,.11),'#E3A79A',rot=(0,s*22,0))
            pts=[(s*(.15+.03*t),.02+.05*t,2.08+.09*t-.004*t*t) for t in range(5)]
            for i in range(16):
                t=i/15; sph((s*(.15+.16*t+.1*t*t),.0+.32*t*t,2.08+.46*t-.1*t*t),.098*(1-.72*t),H if i%2 else '#7A6249')
            sup((s*.09,-.575,1.63),(.06,.03,.05),'#5A3A32')
            limb([(s*.6,.05,.85),(s*.72,-.25,.62),(s*.42,-.62,.60)],.13,NAVY,rough=.7); sup((s*.36,-.66,.6),(.2,.22,.2),INK,.7)
        limb([(-.12,-.56,1.47),(0,-.585,1.485),(.12,-.56,1.47)],.012,'#5A3A32'); cone((0,-.36,1.42),.1,.015,.34,W,.0,(172,0,0)); sup((0,.0,2.12),(.3,.3,.2),W)
    # box of belongings
    with group((0,-.86,.28)):
        box((0,0,.12),(1.0,.55,.5),'#C89A62',.02); box((0,0,.365),(.92,.47,.03),'#6E5030',.005)
        for y,r in((-.32,-50),(.32,50)): box((0,y,.33),(.98,.2,.02),'#D6AB74',.006,(r,0,0))
        text('PERSONAL ITEMS',(0,-.28,.10),.095,INK)
        plant((-.27,0,.3),.62); cone((.08,-.02,.34),.09,.09,.2,YEL); box((.33,.05,.5),(.28,.05,.36),INK,.015,(-8,0,-10)); box((.33,.02,.5),(.21,.02,.28),'#8FD0E8',.005,(-8,0,-10))
    shoot('goat',(0,-.2,1.18),3.05,900,900,pct,smp,az=16,el=12)
def faces():
    person((0,0,0),12,shirt=NAVY,skin=1,hair='#8A8A88',style='bald',tie=RED,mouth='smile'); shoot('ceo',(0,0,1.17),1.12,300,300,100,smp,az=10,el=8,catch=None)
def kevin():
    person((0,0,0),12,shirt=NAVY,skin=1,hair='#C98A3C',style='quiff',tie=YEL,mouth='smile'); shoot('kevin',(0,0,1.17),1.12,300,300,100,smp,az=10,el=8,catch=None)

def nan_(l,r=0,**k): return person(l,r,shirt='#B9A2D0',skin=2,hair='#E4E1DA',style='bun',legs='#6B5B7A',mouth='smile',**k)
def dad_(l,r=0,**k): return person(l,r,shirt='#7FA88F',skin=1,hair='#8A8A88',style='bald',legs='#B89B6A',**k)
def deb_(l,r=0,**k): return person(l,r,shirt='#E0607E',skin=2,hair='#A65A2A',style='long',legs=NAVY,**k)
def kyle_(l,r=0,**k): return person(l,r,shirt=INK,skin=1,hair='#4A2E1C',style='quiff',legs=GREY,mouth='smile',**k)
def hat(l,c): cone(l,.15,.01,.36,c,.0); sph((l[0],l[1],l[2]+.37),.05,YEL)
def family():
    room('#C99B6C','#E9D3E2','#6B3F73')
    box((.35,2.42,1.75),(1.9,.08,1.15),WHITE,.03); box((.35,2.38,1.75),(1.7,.03,.97),'#1B2447',.01)
    for x,z,c,r in((-.05,1.9,'#FF8A5A',.26),(.75,1.75,'#FFD84A',.21),(.35,1.5,'#7FD0F0',.16)):
        for i in range(10):
            a=i*math.pi/5; limb([(x+math.cos(a)*r*.35,2.35,z+math.sin(a)*r*.35),(x+math.cos(a)*r,2.35,z+math.sin(a)*r)],.013,c,emit=1.2)
    cs=[ORANGE,YEL,GREEN,'#E0607E','#5A8FC0']
    for i in range(11):
        y=-2.2+i*.42; z=2.45-.32*math.sin(math.pi*i/10); poly([(0,-.16,0),(0,.16,0),(0,0,-.3),(.02,-.16,0),(.02,.16,0),(.02,0,-.3)],[(2,1,0),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],cs[i%5],0,loc=(-2.4,y,z))
    sup((.1,-.35,.03),(3.4,2.7,.05),'#F1E7D6',.4,rough=.9); sup((.1,-.35,.04),(3.0,2.3,.05),'#8D5C96',.4,rough=.9)
    with group((-1.65,.1,0),(0,0,90)):
        sup((0,0,.36),(2.5,.95,.42),'#D98A3A',.4,rough=.85); sup((0,.38,.72),(2.5,.3,.95),'#D98A3A',.4,rough=.85)
        for x in(-1.2,1.2): sup((x,0,.5),(.26,.95,.58),'#D98A3A',.4,rough=.85)
        cushion((-.85,.15,.75),YEL,(-18,0,8),.46)
    sit=[[(-.12,0,.42),(-.12,-.42,.42),(-.12,-.46,.1)],[(.12,0,.42),(.12,-.42,.42),(.12,-.46,.1)]]
    hold=[[(-.27,0,.86),(-.36,-.22,.68),(-.1,-.42,.86)],[(.27,0,.86),(.36,-.22,.68),(.1,-.42,.86)]]
    with group((-1.55,.3,.16),(0,0,68)): nan_((0,0,0),feet=sit,arms=hold); box((0,-.47,.95),(.2,.03,.34),INK,.012,(-15,0,0)); hat((0,.06,1.6),ORANGE)
    with group((-1.55,-.6,.16),(0,0,85)): dad_((0,0,0),feet=sit,arms=[[(-.27,0,.86),(-.36,-.22,.68),(-.16,-.44,.72)],[(.27,0,.86),(.36,-.22,.68),(.16,-.44,.72)]]); laptop((0,-.42,.6),180); hat((0,.06,1.55),GREEN)
    deb_((1.0,1.15,0),-5,mouth='o',arms=[[(-.27,0,.86),(-.5,-.05,1.05),(-.5,-.12,1.4)],[(.27,0,.86),(.38,-.18,.65),(.24,-.38,.85)]]); hat((1.0,1.2,1.56),YEL); cone((1.2,.78,.85),.05,.08,.2,'#F0D890',.01)
    kyle_((1.35,-.75,0),35,arms=[[(-.27,0,.86),(-.36,-.2,.68),(-.12,-.38,.9)],[(.27,0,.86),(.52,-.05,.95),(.6,-.1,1.25)]]); hat((1.35,-.7,1.62),'#5A8FC0')
    sup((.05,-.2,.42),(.95,1.25,.09),WOOD,.6)
    for x,y in((-.25,-.6),(.35,-.6),(-.25,.2),(.35,.2)): limb([(x,y,.05),(x,y,.38)],.035,WOOD)
    cone((.05,.05,.46),.2,.26,.1,WHITE); [sph((.05+.11*math.cos(i*1.3),.05+.11*math.sin(i*1.3),.57),.07,['#E8B84A','#D99A35'][i%2]) for i in range(6)]
    cone((-.1,-.5,.46),.07,.06,.32,GREEN,.03,coat=.5); cone((-.1,-.5,.77),.025,.025,.14,YEL)
    for x,y in((.2,-.45),(.22,-.68)): cone((x,y,.46),.05,.07,.16,'#F0D890')
    with group((.2,-1.95,0),(0,0,-70)):
        sup((0,0,.32),(.36,.72,.36),'#C98A4A',.9); sph((0,-.42,.55),.2,'#C98A4A'); sup((0,-.58,.5),(.18,.18,.14),'#F1E0C6'); sph((0,-.67,.53),.04,INK)
        for s in(-1,1):
            sup((s*.18,-.4,.56),(.09,.16,.26),'#8A5A2E'); sph((s*.08,-.59,.63),.026,INK)
            for y in(-.22,.22): limb([(s*.11,y,.25),(s*.11,y,.06)],.055,'#C98A4A')
        limb([(0,.34,.42),(0,.48,.62)],.04,'#C98A4A'); hat((0,-.38,.72),RED)
    for i in range(46): box((random.uniform(-2.3,2.4),random.uniform(-2.4,2),.045),(.07,.04,.01),cs[i%5],.0,(0,0,random.uniform(0,180)))
    plant((2.15,2.05,0),1.15)
    shoot('family',(0,0,1.23),8.0,1170,1000,pct,smp,catch=None)
def head(f,n): f((0,0,0),12); shoot(n,(0,0,1.17),1.12,300,300,100,smp,az=10,el=8,catch=None)
def nan(): head(nan_,'nan')
def dad(): head(dad_,'dad')
def deb(): head(deb_,'deb')
def kyle(): head(kyle_,'kyle')
def pop(): head(lambda l,r:person(l,r,shirt='#D98A3A',skin=2,hair='#E4E1DA',style='bald',tache='#E4E1DA',mouth='flat'),'pop')
def mum(): head(lambda l,r:person(l,r,shirt='#3F8F9B',skin=1,hair='#3A2A20',style='long',mouth='smile'),'mum')
def grandson(): head(lambda l,r:person(l,r,shirt='#5A8FC0',skin=1,hair='#6A4326',style='quiff',mouth='sad'),'grandson')
def consult_chaos(): consultants(True)
def council_chaos(): council(True)
def padlock():
    limb([(-.42,0,1.2),(-.42,0,1.62)]+[(-.42*math.cos(a*math.pi/12),0,1.62+.42*math.sin(a*math.pi/12)) for a in range(1,12)]+[(.42,0,1.62),(.42,0,1.2)],.11,GREY,metal=.5,rough=.3)
    sup((0,0,.68),(1.5,.7,1.25),YEL,.4,rough=.35,coat=.4); sph((0,-.33,.78),.14,INK); box((0,-.36,.56),(.11,.1,.34),INK,.03)
    for x,r,c in((-.62,-14,'#F2A7B5'),(.58,9,WHITE)): box((x,-.4,.98),(.3,.015,.3),c,.004,(0,r,0))
    text('NO',(.58,-.42,.98),.13,INK,(90,-9,0))
    person((-1.05,-.35,0),25,shirt=WHITE,skin=1,hair='#4A2E1C',style='quiff',tie=RED,mouth='sad',scale=.75); wetsign((1.1,-.35,0),-12,.5,False)
    shoot('padlock',(0,-.1,1.0),2.95,900,900,pct,smp,az=16,el=12)
def trophy():
    box((0,0,.25),(1.5,1.1,.5),'#8EC1DA',.05); box((0,0,.62),(.7,.5,.24),INK,.04); text('MEETS SOME',(0,-.262,.67),.07,YEL); text('EXPECTATIONS',(0,-.262,.57),.07,YEL)
    G='#D9A92E'; cone((0,0,.74),.2,.07,.12,G,.01,metal=.6,rough=.25); cone((0,0,.85),.05,.05,.16,G,0,metal=.6,rough=.25); cone((0,0,1.0),.13,.32,.5,G,.02,metal=.6,rough=.25)
    for q in(-1,1): limb([(q*.27,0,1.42),(q*.46,0,1.4),(q*.46,0,1.22),(q*.2,0,1.12)],.035,G,metal=.6,rough=.25)
    limb([(-.02,0,1.5),(-.02,0,1.72)],.016,'#2F6B4F'); sup((.08,0,1.76),(.24,.12,.04),GREEN,1,(0,-25,0)); sup((-.12,0,1.68),(.2,.1,.04),'#5AA07C',1,(0,25,0))
    for i in range(16): box((random.uniform(-1.1,1.1),random.uniform(-.9,-.6),.01),(.07,.04,.01),[ORANGE,YEL,GREEN,RED][i%4],0,(0,0,random.uniform(0,180)))
    shoot('trophy',(0,-.1,.92),2.6,900,900,pct,smp,az=16,el=12)
H=lambda n,**k: globals().__setitem__(n,lambda: head(lambda l,r:person(l,r,**k),n))
H('clerk',shirt=WHITE,skin=0,hair='#1F1612',style='bun',mouth='flat',apron=ORANGE); H('it',shirt='#5C6470',skin=4,hair='#2A1C14',tache='#2A1C14')
H('partner',shirt=NAVY,skin=2,hair='#C9C7C0',style='quiff',tie=RED,mouth='smile'); H('associate',shirt='#5C6470',skin=0,hair='#17110E',style='long',mouth='sad')
H('graham',shirt='#C9B58A',skin=2,hair='#C9C7C0',style='bald',tache='#C9C7C0',tie=GREEN,mouth='smile'); H('mayor',shirt=RED,skin=3,hair='#17110E',style='bun',tie=YEL,mouth='smile')
H('hivis',shirt='#F07A1A',skin=1,hair='#6A4326',apron='#E6E23A',mouth='smile'); H('reporter',shirt='#3F8F9B',skin=4,hair='#17110E',style='quiff',tie=NAVY,mouth='o'); H('officer',shirt=GREEN,skin=2,hair='#A65A2A',style='bun',mouth='sad')
for n in names:
    t=time.time(); start(); globals()[n](); print('DONE',n,round(time.time()-t,1),flush=True)
