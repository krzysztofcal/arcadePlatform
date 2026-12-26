import solve;from solve import *
import pickle,cv2,sys
w=sys.argv[1]
if w=='rake':r=fit('rake',1,0,58,{k:[16,20] for k in range(4,42)},pitch=20*RAD);v,st,lo='100444',1,0
if w=='tap':r=fit('tap',1,0,29,{k:[16,20] for k in range(5,25)},pitch=15*RAD,extra={10:{20:(180,475),16:(243,480),12:(367,415),8:(470,365)}});v,st,lo='100443',1,34
if w=='peek':solve.BACK=-1;r=fit('peek',1,0,41,{k:[12,16] for k in range(3,17)},pitch=36*RAD);v,st,lo='40495',3,90
pickle.dump(r,open(w+'.pkl','wb'))
c=cv2.VideoCapture(v+'.mp4');E=[(0,1),(1,2),(2,3),(3,4),(0,5),(5,6),(6,7),(7,8),(9,10),(10,11),(11,12),(13,14),(14,15),(15,16),(0,17),(17,18),(18,19),(19,20),(5,9),(9,13),(13,17)];I=[];k=0;N=len(r['uv']);want=[int(x) for x in np.linspace(0,N-1,12)]
while 1:
    ok,im=c.read()
    if not ok:break
    if (k-lo)%st==0 and (k-lo)//st in want:
        j=(k-lo)//st;im=(255*(im/255.)**.7).astype(np.uint8)
        for a,b in E:cv2.line(im,tuple(int(x) for x in r['uv'][j][a]),tuple(int(x) for x in r['uv'][j][b]),(0,255,0) if a<5 or a>8 else (0,200,255),3)
        cv2.putText(im,str(j),(20,60),0,2,(255,)*3,3);I.append(cv2.resize(im,(400,225)))
    k+=1
cv2.imwrite(w+'_fit.jpg',np.vstack([np.hstack(I[i:i+6]) for i in (0,6)]))
for n,j in (('wrist',0),('thumb',4),('index',8),('middle',12)):print(w,n,np.round(r['p'][want][:,j],3).tolist())
