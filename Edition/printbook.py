from build import *
import fitz,io
import matplotlib
matplotlib.use('Agg')
matplotlib.rcParams.update({'mathtext.fontset':'stix','pdf.fonttype':42,'savefig.transparent':True,'figure.facecolor':'none','savefig.facecolor':'none'})
from matplotlib.mathtext import math_to_image
from matplotlib.font_manager import FontProperties
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
for n,b in [('R',''),('B','-Bold')]:pm.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/DejaVuSans'+b+'.ttf'))
navy='#11243D';teal='#007B74';grey='#425571';mist='#EDF6F7';pale='#F0F4FA'
W,H=A4;left=42;wide=W-left*2
buf=io.BytesIO();c=Canvas(buf,pagesize=A4);c.setTitle('Physique des réseaux • CP5LabStudio | BTS CIEL IR');c.setAuthor('CP5LabStudio')
def rect(x,y,w,h,co,r=0):
 c.setFillColor(HexColor(co));c.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)
def txt(x,y,s,size=10,font='R',color=navy,right=False):
 c.setFillColor(HexColor(color));c.setFont(font,size)
 (c.drawRightString if right else c.drawString)(x,H-y,s)
def lines(s,width,size,font='R'):return simpleSplit(s,font,size,width)
eqs=[]
for expr in maths:
 f=io.BytesIO()
 try:math_to_image('$'+expr.replace('\\frac','\\dfrac')+'$',f,prop=FontProperties(size=14),format='pdf',color=navy)
 except Exception:print(expr);raise
 eqs.append(fitz.open(stream=f.getvalue(),filetype='pdf'))
layers=[];toc=[];p=0
import subprocess
subprocess.run(['node','figures.cjs'],check=True)
art={}
for img in root.glob('*.svg'):
 data=subprocess.run(['inkscape',str(img),'--export-type=pdf','--export-filename=-'],capture_output=True,check=True)
 art[img.stem]=len(eqs);eqs.append(fitz.open(stream=data.stdout,filetype='pdf'))
def head(id,title,part):
 global p
 p+=1
 rect(0,0,W,45,navy);txt(left,29,'CP5LabStudio',14,'B','#ffffff');txt(W-left,28,'BTS CIEL IR     /     PHYSIQUE DES RÉSEAUX',9,'B','#7AE3D2',True)
 section=missions[id]['name'] if id in missions else ('Méthode' if id=='base' else 'Campus connecté')
 txt(left,75,section.upper()+'    /    '+part,9,'B',teal)
 size=min(20,wide*19.95/pm.stringWidth(title,'B',20))
 txt(left,107,title,size,'B')
 rect(left,789,wide,1,'#D6E4E9')
 txt(left,810,'CP5LabStudio   •   Support étudiant',9,'R',grey)
 txt(W-left,810,'%02d   /   %d'%(p,sum(map(len,courses.values()))+1),9,'B',teal,True)
 toc.append([1,title,p])
def pagebody(page,fs,delta,write=False):
 y=122;lead=fs*1.38
 for typ,v in page['blocks']:
  if typ=='h':
   y+=6+delta
   if write:txt(left,y+12,v,fs+1.6,'B',teal)
   y+=20
  elif typ in ('p','!'):
   note=typ=='!';pad=12 if note else 0
   rows=lines(v,wide-2*pad,fs)
   if note:
    y+=5
    if write:rect(left,y,wide,len(rows)*lead+16,mist,6);rect(left,y+4,3,len(rows)*lead+8,teal)
    y+=8
   for l in rows:
    if write:txt(left+pad,y+fs,l,fs,'R',navy if note else grey)
    y+=lead
   y+=4+delta+(8 if note else 0)
  elif typ in ('*','='):
   dim=eqs[v][0].rect;h=dim.height*(fs/10.7);w=dim.width*(fs/10.7)
   if write:
    rect(left,y+1,wide,h+11,mist if typ=='*' else pale,5)
    layers.append((p-1,fitz.Rect((W-w)/2,y+6,(W+w)/2,y+h+6),v))
   y+=h+16+delta
  elif typ=='image':
   idx=art[v];dim=eqs[idx][0].rect;w=366 if v in ("circle","response") else 414;h=dim.height*w/dim.width
   if write:
    rect(left,y+1,wide,h+10,'#F5F9FC',5)
    layers.append((p-1,fitz.Rect((W-w)/2,y+6,(W+w)/2,y+h+6),idx))
   y+=h+16+delta
  elif typ=='table':
   cols=len(v[0]);cw={4:[.25]*4,6:[.26]+[.148]*5,3:[.305,.24,.455],2:[.27,.73],9:[.22]+[.0975]*8}[cols];tf=fs-.7
   for j,row in enumerate(v):
    rr=[lines(val,wide*cw[i]-13,tf,'R' if j and i else 'B') for i,val in enumerate(row)]
    th=max(len(row) for row in rr)*tf*1.32+10
    if write:
     rect(left,y,wide,th,navy if j==0 else (pale if j%2 else '#F7FAFC'))
     for i,ls in enumerate(rr):
      for k,l in enumerate(ls):txt(left+wide*sum(cw[:i])+6,y+tf+4+k*tf*1.32,l,tf,'B' if not i or not j else 'R','#ffffff' if not j else navy)
    y+=th
   y+=5+delta
 return y
for id,pgs in courses.items():
 for i,page in enumerate(pgs):
  head(id,page['title'],'OUTILS DE CALCUL' if id=='base' else ('ÉTAPE %d SUR %d'%(i+1,len(pgs))))
  fs=11.15
  while pagebody(page,fs,0)>775:fs-=.1
  d=0
  while pagebody(page,fs,d+.25)<775 and d<6:d+=.25
  h=pagebody(page,fs,d,True);print(id,p,round(fs,2),round(h,1))
  assert fs>=8 and h<780
  c.showPage()
head('report','Fiche de recette du campus','COMPTE RENDU')
txt(left,142,'Nom et prénom',10,'B');txt(351,142,'Date',10,'B');rect(140,144,195,.6,grey);rect(387,144,163,.6,grey)
txt(left,172,'Pour chaque contrôle, notez les paramètres, la valeur avec son unité et votre avis.',10,'R',grey)
for j,(id,m) in enumerate(list(missions.items())[:5]):
 y=192+j*87
 rect(left,y,wide,22,mist,4);txt(left+9,y+15,m['topic'],10,'B',teal)
 for k in range(2):rect(left,y+46+k*24,wide,.55,'#ABC2D1')
txt(left,650,'Avis de mise en service et réserves',12,'B',teal)
txt(left,672,'Précisez le contrôle à renouveler et la condition qui permettra de lever chaque réserve.',10,'R',grey)
for k in range(4):rect(left,695+k*24,wide,.5,'#ABC2D1')
c.showPage();c.save()
doc=fitz.open(stream=buf.getvalue(),filetype='pdf')
for n,r,i in layers:doc[n].show_pdf_page(r,eqs[i],0)
doc.set_toc(toc)
dest=web/'CP5LabStudio_Cours.pdf'
doc.save(dest,garbage=4,deflate=True)
print(dest,dest.stat().st_size,len(layers),'equations')
