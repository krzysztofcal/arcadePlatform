# writes the solved hands as a small clip: wrist place, turn and joint angles, table height = 0, seat space of the person
import pickle,json,numpy as np
from solve import *
from scipy.ndimage import gaussian_filter1d as G
def out(r,a,b,sig,tips):
    Y=r['Y'];p=r['p'];R=Rot.from_rotvec(Y[:,3:6]).as_quat()
    for k in range(1,len(R)):
        if R[k]@R[k-1]<0:R[k]*=-1
    R=G(R,sig,axis=0);R/=np.linalg.norm(R,axis=1,keepdims=True);at=G(p[:,0],sig,axis=0);q=Y[:,6:].reshape(-1,5,3).copy();q[:,1:,0]=q[:,1:,0]
    q=G(q,sig*1.2,axis=0)
    for i in range(1,5):q[:,i,0]=np.clip(q[:,i,0],-7*RAD,7*RAD)+dig[i]['tilt']
    s=slice(a-r['lo'],b-r['lo']+1);rd=lambda x,n:np.round(x,n).reshape(len(x),-1).tolist()
    return dict(at=rd(at[s],4),turn=rd(R[s],4),digits=rd(q[s],3),grip=rd(G(tips(p) if callable(tips) else p[:,tips].mean(1),sig,axis=0)[s],4))
r,l=pickle.load(open('push.pkl','rb'));d=pickle.load(open('deal.pkl','rb'))
C=dict(push=dict(fps=24,first=0,R=out(r,0,37,1.0,[4,12,16]),L=out(l,0,37,1.2,[4,12,16])),deal=dict(fps=24,first=20,R=out(d,20,45,.7,[4,8])))
def load(n):return pickle.load(open(n+'.pkl','rb'))
def held(p):return np.c_[p[:,12,0],p[:,4,1],p[:,12,2]-.045] # two hands close in what lies between the fingers and the body
C['rake']=dict(fps=24,first=0,R=out(load('rake'),0,52,1.0,held));C['tap']=dict(fps=24,first=0,R=out(load('tap'),0,28,.8,[8,12,16]));C['peek']=dict(fps=24,first=0,R=out(load('peek'),0,40,1.0,[4,8]))
s=json.dumps(C,separators=(',',':'));open('../../src/motion.json','w').write(s);print(len(s),J[0])
for f in (9,13,18,24,27,30):print(f,'R tips',np.round(r['p'][f][[0,4,8,12,16,20]],3).tolist())
