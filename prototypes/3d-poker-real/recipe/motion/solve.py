# fits our own hand model to tracked landmarks over a whole clip: camera pitch, wrist path, turn and joint angles, smooth in time
import json,sys,numpy as np,time
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rot
A='../../../../poker/table3d/assets/hands/'
D=json.load(open(A+'h_man.json'));J=np.array(D['joints']);RAD=np.pi/180
n_=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
TH=n_(np.array([.62,0,-.78]));CONV=[0,.05,-.02,-.12,-.22]
LIM=np.array([[4,46,-4,62,0,48]]+[[-9,9,-14,78,0,96]]*4)*RAD
dig=[]
for i in range(5):
    a=1+4*i;p=J[a:a+4];al=n_(p[3]-p[0]);palm=n_(np.array([CONV[i],0,-1])) if i else n_(np.array(D['thumb'])*.7+TH*.3)
    dig.append(dict(at=p[0],l=np.linalg.norm(np.diff(p,axis=0),axis=1),palm=palm,tilt=np.arctan2(al[0],al[1]) if i else 0))
def local(q): # q [F,5,3] -> [F,21,3]
    F=len(q);o=np.zeros((F,21,3));o[:,0]=J[0]
    for i,g in enumerate(dig):
        a,b,c=q[:,i].T
        if i:a=a+g['tilt'];d=np.stack([np.sin(a),np.cos(a),0*a],1);t=[b,b+c,b+1.55*c]
        else:d=np.stack([-np.sin(a)*np.cos(b),np.cos(a)*np.cos(b),-np.sin(b)],1);t=[0*c,.6*c,1.5*c]
        p=n_(g['palm']-d*(d@g['palm'])[:,None]);x=np.tile(g['at'],(F,1));o[:,1+4*i]=x
        for k in range(3):x=x+d*(np.cos(t[k])*g['l'][k])[:,None]+p*(np.sin(t[k])*g['l'][k])[:,None];o[:,2+4*i+k]=x
    return o
def world(X,m):
    q=X[:,6:21].reshape(-1,5,3);l=local(q)*np.array([m,1,1]);return np.einsum('fij,fkj->fki',Rot.from_rotvec(X[:,3:6]).as_matrix(),l)+X[:,None,:3],q
BACK=1 # -1: the camera stands behind the person
def cam(th):c,s=np.cos(th),np.sin(th);return np.array([[1.*BACK,0,0],[0,-c,-s],[0,s*BACK,-c*BACK]]) # columns: camera axes in seat space
def fit(name,m,lo,hi,contact,foc=1.5,pitch=20*RAD,fixed=None,extra=None,drop=(),wp=1.0,smooth=1.0):
    f=json.load(open(f'f_{name}.json'));w,h=f['w'],f['h'];fr=f['f'];N=hi-lo;P=np.zeros((N,21,2));W=np.zeros((N,21));L=np.zeros((N,21,3))
    for k in range(N):
        e=fr[lo+k-f['a']] if 0<=lo+k-f['a']<len(fr) else None
        if e and lo+k not in drop:P[k]=np.array(e['p'])[:,:2];W[k]=min(1,e['s']+.2);L[k]=np.array(e['w'])
    for k,pts in (extra or {}).items():
        for j,xy in pts.items():P[k-lo,j]=xy;W[k-lo,j]=.7
    F=foc*w;ok=W.sum(1)>8;full=np.array([np.abs(L[k]).sum()>0 for k in range(N)])
    # start: solve the turn from the world landmarks, place from the size in the picture
    X=np.zeros((N,21));C=cam(pitch);idx=np.array([0,5,9,13,17]);good=np.where(full)[0]
    for k in good:
        a=J[idx]*[m,1,1];b=L[k][idx]@C.T;a0,b0=a.mean(0),b.mean(0);R=Rot.align_vectors(b-b0,a-a0)[0]
        s=np.linalg.norm(P[k][idx]-P[k][idx].mean(0));v=(b-b0)@C;z=F*np.linalg.norm(v[:,:2])/s*1.05;u=P[k][idx].mean(0)
        t=C@np.array([(u[0]-w/2)/F*z,(u[1]-h/2)/F*z,z]);X[k,:3]=t-R.apply(a0);X[k,3:6]=R.as_rotvec()
    for a,b in zip(good[:-1],good[1:]): # same branch of the rotation vector
        r=X[b,3:6];n=np.linalg.norm(r);alts=[r,r*(1-2*np.pi/n)];X[b,3:6]=min(alts,key=lambda v:np.linalg.norm(v-X[a,3:6]))
    q0=np.tile(np.array([[28,20,15]]+[[0,22,25]]*4)*RAD,(N,1,1)).reshape(N,15);X[:,6:]=q0
    for c in range(6):X[:,c]=np.interp(np.arange(N),good,X[good,c])
    lb=np.tile(np.r_[[-9]*6,LIM[:,[0,2,4]].ravel()],(N,1));ub=np.tile(np.r_[[9]*6,LIM[:,[1,3,5]].ravel()],(N,1))
    if fixed is None:g0=np.array([pitch,-np.quantile(X[good,1],.1)+.03])
    else:g0=np.array(fixed)
    bones=np.array([(0,5),(0,9),(0,17),(5,17),(1,2),(2,3),(3,4),(5,6),(6,7),(7,8),(9,10),(10,11),(11,12),(13,14),(14,15),(15,16),(17,18),(18,19),(19,20)])
    Ld=n_(L[:,bones[:,1]]-L[:,bones[:,0]]+1e-9)
    con=np.array([[1 if (lo+k in contact and j in contact[lo+k]) else 0 for j in (4,8,12,16,20)] for k in range(N)])
    def res(v):
        g=v[:2] if fixed is None else g0;Y=v[2:].reshape(N,21) if fixed is None else v.reshape(N,21);C=cam(g[0]);p,q=world(Y,m);c=p@C
        r=[]
        uv=np.stack([c[...,0]/c[...,2]*F+w/2,c[...,1]/c[...,2]*F+h/2],-1);e=(uv-P)*W[...,None]/9*wp;e=np.sign(e)*np.sqrt(2*(np.sqrt(1+e*e)-1)+1e-12);r.append(e.reshape(N,-1))
        d=n_(p[:,bones[:,1]]-p[:,bones[:,0]])@C;r.append(((d-Ld)*full[:,None,None]*.55).reshape(N,-1))
        r.append((Y[:,6:]-q0)*.12)
        H=p[...,1]+g[1];tip=H[:,[4,8,12,16,20]]-.008;r.append(tip*con*90);r.append(np.minimum(0,H-.006)*150)
        r=[np.concatenate(r,1).ravel()]
        a2=np.diff(Y,2,axis=0);sc=np.r_[[110,110,80],[7]*3,[5]*15]*smooth;r.append((a2*sc).ravel())
        if fixed is None:r.append(np.array([(g[0]-pitch)*60,0]))
        return np.concatenate(r)
    ng=2 if fixed is None else 0;x=np.r_[g0[:ng],np.clip(X,lb+1e-4,ub-1e-4).ravel()]
    # block structure: every frame touches its own residuals and the smoothness next to it
    from scipy.sparse import lil_matrix
    nr=len(res(x));per=(nr-(N-2)*21-(2 if ng else 0))//N;Sp=lil_matrix((nr,len(x)),dtype=np.int8)
    for k in range(N):Sp[k*per:(k+1)*per,ng+k*21:ng+(k+1)*21]=1
    for k in range(N-2):
        for c in range(21):
            for u in range(3):Sp[N*per+k*21+c,ng+(k+u)*21+c]=1
    if ng:Sp[:,0:2]=1
    t0=time.time();o=least_squares(res,x,jac_sparsity=Sp.tocsr(),bounds=(np.r_[[2*RAD,-5][:ng],lb.ravel()],np.r_[[60*RAD,5][:ng],ub.ravel()]),max_nfev=25,x_scale='jac')
    g=o.x[:2] if ng else g0;Y=o.x[ng:].reshape(N,21);p,_=world(Y,m);c=p@cam(g[0]);uv=np.stack([c[...,0]/c[...,2]*F+w/2,c[...,1]/c[...,2]*F+h/2],-1);er=np.linalg.norm(uv-P,axis=-1)
    print(name,'cost',round(o.cost,1),'nfev',o.nfev,'t',round(time.time()-t0,1),'pitch',round(g[0]/RAD,1),'height',round(g[1],3),'median px',round(np.median(er[W>.3]),1),'p90',round(np.quantile(er[W>.3],.9),1));sys.stdout.flush()
    p[...,1]+=g[1];return dict(g=g,Y=Y,p=p,uv=uv,m=m,lo=lo)
