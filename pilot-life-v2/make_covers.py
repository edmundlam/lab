"""CREWTRAK/87: A Pilot Life. 8-bit art in every size. Usage: python3 make_covers.py [output folder]

Each entry in SIZES lays out the same scene for one shape. Positions are in small art pixels;
S is how many real pixels each one becomes.
  W,H,S      art size and scale          HZ         horizon row
  TITLE      title lines, each (text, letter scale, top row); scale 2 and under is the plain cream subtitle
  SUN        x, y, radius                CLOUDS     x, y, width of each
  VX         where the runway vanishes   CXB,HALF   runway centre and half width at the bottom
  FOC,CLIMB  how side-on the plane looks (smaller = more) and its nose-up angle
  YAW        extra turn to the right, for icons, where perspective would stretch the plane
  PX,PY,SIZE plane position and size     HILLS      height of hills and city (1 = as on the cover)
"""
from PIL import Image
import random, math, sys, os

SIZES={
'crewtrak-og-1200x630':dict(W=240,H=126,S=5,HZ=92,TITLE=[("CREWTRAK/87",3,9),("A PILOT LIFE",2,37)],STARS=46,SUN=(212,78,18),
    CLOUDS=[(8,60,30),(96,72,24),(40,78,28)],VX=212,CXB=62,HALF=48,PX=160,PY=66,SIZE=.88,HILLS=1),
'crewtrak-square-1080':dict(W=216,H=216,S=5,HZ=152,TITLE=[("CREWTRAK/87",3,22),("A PILOT LIFE",2,53)],STARS=60,SUN=(180,134,22),
    CLOUDS=[(12,88,36),(22,128,30),(164,82,34)],VX=180,CXB=48,HALF=58,PX=106,PY=106,SIZE=1.4,HILLS=1.2),
'crewtrak-story-1080x1920':dict(W=216,H=384,S=5,HZ=268,TITLE=[("CREWTRAK/87",3,74),("A PILOT LIFE",2,106)],STARS=90,SUN=(172,246,28),
    CLOUDS=[(14,226,40),(150,166,36),(20,160,28)],VX=172,CXB=44,HALF=72,PX=102,PY=192,SIZE=1.7,HILLS=1.6,FOC=185),
'pilot-life-icon-1024':dict(W=64,H=64,S=16,HZ=48,TITLE=[],STARS=9,SUN=(49,41,11),
    CLOUDS=[],VX=52,CXB=18,HALF=17,PX=31,PY=23,SIZE=1.35,HILLS=.5,FOC=500,CLIMB=20,YAW=25),
'pilot-life-favicon-32':dict(W=32,H=32,S=1,HZ=31,TITLE=[],STARS=0,SUN=(20,19,10),
    CLOUDS=[],VX=30,CXB=16,HALF=1,PX=16,PY=16,SIZE=.68,HILLS=0,FOC=500,CLIMB=20,YAW=25),
}

def render(W,H,S,HZ,TITLE,STARS,SUN,CLOUDS,VX,CXB,HALF,PX,PY,SIZE,HILLS,FOC=120,CLIMB=34,YAW=0):
    im=Image.new('RGB',(W,H)); px=im.load()
    def rng(name): return random.Random('pilot-'+name)   # one seed per layer
    def put(x,y,c):
        if 0<=x<W and 0<=y<H: px[x,y]=c
    # --- sky
    sky=[(28,20,68),(52,28,98),(92,36,120),(150,48,120),(214,74,96),(246,120,72),(252,176,72),(255,220,120)]
    bands=[round(b*(HZ-4)/88) for b in (0,14,28,42,54,65,76,88)]
    bayer=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
    for y in range(H):
        for x in range(W):
            t=min(y,HZ-5); i=0
            while i<6 and t>=bands[i+1]: i+=1
            f=(t-bands[i])/(bands[i+1]-bands[i])
            px[x,y]=sky[i+1] if f*16>bayer[y%4][x%4]+.5 else sky[i]
    # --- title mask first, so stars can avoid it
    F={'P':"1111. 1...1 1...1 1111. 1.... 1.... 1....",'I':"11111 ..1.. ..1.. ..1.. ..1.. ..1.. 11111",
    'L':"1.... 1.... 1.... 1.... 1.... 1.... 11111",'O':".111. 1...1 1...1 1...1 1...1 1...1 .111.",
    'T':"11111 ..1.. ..1.. ..1.. ..1.. ..1.. ..1..",'F':"11111 1.... 1.... 1111. 1.... 1.... 1....",
    'E':"11111 1.... 1.... 1111. 1.... 1.... 11111"}
    F.update({'C':".1111 1.... 1.... 1.... 1.... 1.... .1111",'R':"1111. 1...1 1...1 1111. 1.1.. 1..1. 1...1",
    'W':"1...1 1...1 1...1 1.1.1 1.1.1 11.11 1...1",'A':".111. 1...1 1...1 11111 1...1 1...1 1...1",
    'K':"1...1 1..1. 1.1.. 11... 1.1.. 1..1. 1...1",'/':"....1 ....1 ...1. ..1.. .1... 1.... 1....",
    '8':".111. 1...1 1...1 .111. 1...1 1...1 .111.",'7':"11111 ....1 ...1. ..1.. ..1.. ..1.. ..1.."})
    def layout(s,sc,gap):
        pts=set(); x=0
        for ch in s:
            if ch==' ': x+=gap; continue
            for j,row in enumerate(F[ch].split()):
                for i,v in enumerate(row):
                    if v=='1': pts|={(x+i*sc+a,j*sc+b) for a in range(sc) for b in range(sc)}
            x+=6*sc
        return pts,x-sc
    rows=[]                                              # one (pixels, top) per title line, centred
    for line,sc,ty in TITLE:
        p,w=layout(line,sc,3*sc)
        rows.append(({(x+(W-w)//2,y+ty) for x,y in p},ty,(W-w)//2,w,sc))
    tp=set().union(*[q[0] for q in rows])
    # --- stars
    r=rng('stars')
    for _ in range(STARS):
        x,y=r.randrange(W),r.randrange(0,round(HZ*30/92))
        if any(tx-3<x<tx+w+4 and ty-3<y<ty+7*sc+4 for _,ty,tx,w,sc in rows): continue
        px[x,y]=(255,255,230) if r.random()<.5 else (180,170,220)
    # --- sun
    cx,cy,R=SUN
    for y in range(cy-R,HZ):
        for x in range(cx-R,cx+R+1):
            if (x-cx)**2+(y-cy)**2<=(R+.3)**2: px[x,y]=(255,236,150) if y<cy-4 else (255,200,90)
    for y in range(cy-3,HZ):                             # deeper sky hugging the lower rim, so the curve reads
        for x in range(cx-R-8,cx+R+9):
            q=math.hypot(x-cx,y-cy)-R-.3
            if 0<q<=7: put(x,y,(248,146,70) if (1-q/8)*16>bayer[y%4][x%4]+.5 else (252,176,72))
    # --- clouds
    def cloud(x0,y0,w):
        pts={(x,y0) for x in range(x0,x0+w+1)}
        for a,dy,rr in ((.2,2,4),(.45,4,6),(.72,3,5),(.9,1,3)):
            ux,uy=x0+w*a,y0-dy
            for y in range(int(uy-rr),y0+1):
                for x in range(int(ux-rr*1.4),int(ux+rr*1.4)+1):
                    if x0<=x<=x0+w and ((x-ux)/1.4)**2+(y-uy)**2<=rr*rr: pts.add((x,y))
        for x,y in pts: put(x,y,(255,196,168) if (x,y-2) not in pts else (236,128,118))
    for c in CLOUDS: cloud(*c)
    # --- mountains, skyline
    for x in range(W):
        for y in range(int(HZ-HILLS*(10+5*math.sin(x/17)+3*math.sin(x/7+1))),HZ): px[x,y]=(108,44,104)
    r=rng('city'); x=0
    while x<W:
        bw,bh=r.randint(5,11),int(r.randint(4,16)*HILLS)
        if abs(x-cx)<26: bh=r.randint(2,5)
        if abs(x+bw/2-VX)<20: bh=r.randint(1,3)
        for xx in range(x,min(W,x+bw)):
            for y in range(HZ-bh,HZ): px[xx,y]=(52,24,72)
        for wy in range(HZ-bh+2,HZ-1,3):
            for wx in range(x+1,min(W,x+bw-1),2):
                if r.random()<.35: px[wx,wy]=(255,210,110)
        x+=bw+r.randint(0,2)
    # --- grass: mowing stripes that converge with the runway
    def persp(y): return (y+.5-HZ)/(H-HZ)                # 0 horizon, 1 bottom edge
    r=rng('grass')
    for y in range(HZ,H):
        t=persp(y)
        for x in range(W):
            u=(x-(VX+(CXB-VX)*t))/(HALF*t)
            c=(34,62,58) if int(math.floor((u+1)/1.1))%2 and t>.12 else (28,50,54)
            if t>.2 and r.random()<.03: c=(58,92,66)
            px[x,y]=c
    # --- runway
    for y in range(HZ,H):
        t=persp(y); c=VX+(CXB-VX)*t; h=HALF*t; z=1/t     # z = distance
        for x in range(int(round(c-h)),int(round(c+h))+1):
            u=(x-c)/max(h,.5)
            col=(74,70,92) if u<.0 else (66,62,84)
            if .90<abs(u)<=1 : col=(205,200,215)
            elif abs(u)<.045 and z>1.95 and int((z-1.95)*2)%2==0: col=(240,240,240)
            elif 1.12<z<1.65 and (.14<abs(u)<.36 or .54<abs(u)<.76): col=(240,240,240)
            put(x,y,col)
    z=1.0
    while z<9:                                          # edge lights, evenly spaced in distance
        t=1/z; y=int(HZ+t*(H-HZ)); c=VX+(CXB-VX)*t
        for s in (-1,1):
            X=int(round(c+s*(HALF*t+2*t+.6)))
            put(X,y,(255,230,120))
            if t>.55: put(X+s,y,(255,190,80))
        z+=.28 if z<3 else .9
    # --- plane: small 3D model in the same perspective as the runway, seen from behind on its starboard side
    # model axes: X starboard, Y up, Z forward; the runway and the plane share the vanishing point (VX,HZ)
    PITCH=math.radians(CLIMB); BANK=math.radians(0)
    Z0=FOC/SIZE; X0=(PX-VX)*Z0/FOC; Y0=(HZ-PY)*Z0/FOC
    WHT,LT,GR,DK,RED,DR,BL,OUT=(246,246,252),(206,206,226),(160,160,186),(92,92,118),(222,50,64),(160,32,58),(60,150,220),(20,14,40)
    zb={}; cyaw,syaw=math.cos(math.radians(YAW)),math.sin(math.radians(YAW))
    def dot(x,y,z,c,bias=0):
        x,y=x*math.cos(BANK)+y*math.sin(BANK),-x*math.sin(BANK)+y*math.cos(BANK)
        y,z=y*math.cos(PITCH)+z*math.sin(PITCH),-y*math.sin(PITCH)+z*math.cos(PITCH)
        x,z=x*cyaw+z*syaw,-x*syaw+z*cyaw
        x+=X0; y+=Y0; z+=Z0
        k=(round(VX+FOC*x/z),round(HZ-FOC*y/z))
        if k not in zb or z-bias<zb[k][0]: zb[k]=(z-bias,c)
    def quad(A,B,C,D,c,n=70,bias=0):
        for i in range(n+1):
            for j in range(n+1):
                u,v=i/n,j/n
                dot(*[(1-v)*((1-u)*A[k]+u*B[k])+v*((1-u)*D[k]+u*C[k]) for k in range(3)],c,bias)
    def tube(x0,y0,z0,z1,rad,col):
        n=int(abs(z1-z0)*3)
        for i in range(n+1):
            z=z0+(z1-z0)*i/n; rr,lift=rad(z)
            for q in range(72):
                a=2*math.pi*q/72; dot(x0+rr*math.cos(a),y0+lift+rr*math.sin(a),z,col(z,math.sin(a),math.cos(a)))
    def body(z):
        if z>15: return 2.5*math.sqrt(max(0,1-((z-15)/9)**2)),0
        if z<-9: return max(.5,2.5-(-9-z)*.14),(-9-z)*.12
        return 2.5,0
    def paint(z,s,c):
        if s<-.6: return GR
        if s<-.25: return LT
        if .25<s<.6 and -10<z<17: return BL
        return WHT
    tube(0,0,-23,24,body,paint)
    for s in (1,-1):
        top=LT
        quad((s*2,-1.2,7),(s*19,3.4,-5),(s*19,3.4,-8.5),(s*2,-1.2,-3),top)          # wing
        quad((s*16.5,2.75,-3.8),(s*19,3.4,-5),(s*19,3.4,-8.5),(s*16.5,2.75,-7.7),RED,bias=.4 if YAW else 0)     # painted tip
        quad((s*1,1.5,-18),(s*6.5,2,-22),(s*6.5,2,-24.5),(s*1,1.5,-22.5),GR)                # tailplane
        tube(s*7.5,-2.6,-2,5,lambda z:(1.4,0),lambda z,a,c:GR if a>-.2 else DK)      # engine
        for q in range(40):
            for w in (0,.5): dot(s*7.5+w*math.cos(q),-2.6+w*math.sin(q),-2.1,(255,170,80))
    quad((0,2,-14),(0,10.5,-22),(0,10.5,-25.5),(0,2,-22.5),RED)                   # fin
    for x,y in zb:
        for a,b in ((1,0),(-1,0),(0,1),(0,-1)):
            if (x+a,y+b) not in zb: put(x+a,y+b,OUT)
    for (x,y),(z,c) in zb.items(): put(x,y,c)
    # --- title
    for p,_,_,_,sc in rows:
        for x,y in p: put(x+min(sc,2)-(sc<3),y+min(sc,2)-(sc<3),(120,30,80))
    for x,y in tp:
        for a in (-1,0,1):
            for b in (-1,0,1):
                if (x+a,y+b) not in tp: put(x+a,y+b,(30,16,50))
    for p,ty,_,_,sc in rows:
        for x,y in p: px[x,y]=(255,244,214) if sc<3 else (255,236,120) if y-ty<sc*11/3 else (255,150,60)
    return im.resize((W*S,H*S),Image.NEAREST)

if __name__=='__main__':
    out=sys.argv[1] if len(sys.argv)>1 else '.'
    os.makedirs(out,exist_ok=True)
    for name,cfg in SIZES.items():
        im=render(**cfg); im.save(os.path.join(out,name+'.png')); print(name,im.size)
        if '-icon-' in name:                             # smaller icons, for home screens
            for n in (512,192,180): im.resize((n,n),Image.NEAREST if 1024%n==0 else Image.LANCZOS).save(os.path.join(out,f'pilot-life-icon-{n}.png'))
