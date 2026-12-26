# one hand per run: several crops and brightness levels per frame, the candidate that continues the path wins
import cv2,sys,json,os,numpy as np,mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
i,name,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);side=sys.argv[5];x0,x1=float(sys.argv[6]),float(sys.argv[7])
d=vision.HandLandmarker.create_from_options(vision.HandLandmarkerOptions(base_options=BaseOptions(model_asset_path='hand.task'),num_hands=2,min_hand_detection_confidence=.15,min_hand_presence_confidence=.3))
c=cv2.VideoCapture(i+'.mp4');F=[]
while 1:
    ok,im=c.read()
    if not ok:break
    F.append(im)
F=F[a:b];h,w=F[0].shape[:2];P=160;cand=[]
def run(im,ox,oy,s,out):
    r=d.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(cv2.cvtColor(im,cv2.COLOR_BGR2RGB))));H,W=im.shape[:2]
    for l,wl,hd in zip(r.hand_landmarks,r.hand_world_landmarks,r.handedness):
        out.append((hd[0].category_name,hd[0].score,np.array([[q.x*W/s+ox,q.y*H/s+oy,q.z*W/s] for q in l]),np.array([[q.x,q.y,q.z] for q in wl])))
last=None
for im in F:
    o=[]
    for g in (1.2,1.8):
        q=(255*(im/255.)**(1/g)).astype(np.uint8);q=cv2.copyMakeBorder(q,P,P,P,P,cv2.BORDER_REPLICATE)
        X0,X1=int(x0*w)+P-60,int(x1*w)+P+60;run(q[:,X0:X1],X0-P,-P,1,o)
        if last is not None:
            m=last.mean(0)[:2]+P;R=int(max(np.ptp(last[:,0]),np.ptp(last[:,1]))*.95+40);yy,xx=max(0,int(m[1]-R)),max(0,int(m[0]-R));z=q[yy:yy+2*R,xx:xx+2*R];s=512/max(z.shape[:2]);run(cv2.resize(z,None,fx=s,fy=s),xx-P,yy-P,s,o)
    best=None
    for e in o:
        mx=e[2][:,0].mean()/w
        if not x0<=mx<=x1:continue
        cost=(0 if e[0]==side else 1.2)-e[1]+(np.abs(e[2][:,:2]-last[:,:2]).mean()/60 if last is not None else 0)
        if best is None or cost<best[0]:best=(cost,e)
    if best and best[0]<1.0:e=best[1];last=e[2];cand.append(dict(side=e[0],s=round(float(e[1]),2),c=round(float(best[0]),2),p=e[2].tolist(),w=e[3].tolist()))
    else:cand.append(None)
json.dump(dict(w=w,h=h,a=a,fps=c.get(5),f=cand),open(f'f_{name}.json','w'))
C=[(0,1),(1,2),(2,3),(3,4),(0,5),(5,6),(6,7),(7,8),(5,9),(9,10),(10,11),(11,12),(9,13),(13,14),(14,15),(15,16),(13,17),(17,18),(18,19),(19,20),(0,17)];ims=[]
for k in np.linspace(0,len(F)-1,20).astype(int):
    q=(255*(F[k]/255.)**(1/1.4)).astype(np.uint8)
    if cand[k]:
        for u,v in C:cv2.line(q,tuple(int(x) for x in cand[k]['p'][u][:2]),tuple(int(x) for x in cand[k]['p'][v][:2]),(0,255,0) if u else (255,200,0),3)
    cv2.putText(q,str(k+a),(20,60),0,2,(255,255,255),3);ims.append(cv2.resize(q,(400,225)))
cv2.imwrite(f'f_{name}.jpg',np.vstack([np.hstack(ims[k:k+5]) for k in (0,5,10,15)]))
print(name,sum(x is not None for x in cand),'of',len(cand),'gaps',''.join('.' if x else 'X' for x in cand));sys.stdout.flush();os._exit(0)
