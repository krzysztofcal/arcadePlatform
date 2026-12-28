/*! three.js 0.188.0, MIT License, Copyright (c) 2010-2026 three.js authors */
(()=>{var $d="assets/",jd=r=>{$d=r},An=r=>$d+r;var Y0=0,ru=1,K0=2;var Xs=1,Z0=2,Vr=3,qn=0,on=1,Fe=2,qs=0,Gr=1,no=2,au=3,ou=4,J0=5;var Ys=100,$0=101,j0=102,Q0=103,tf=104,ef=200,nf=201,sf=202,rf=203,lu=204,cu=205,af=206,of=207,lf=208,cf=209,hf=210,uf=211,df=212,ff=213,pf=214,ul=0,dl=1,fl=2,Er=3,pl=4,ml=5,gl=6,_l=7,Gl=0,mf=1,gf=2,yi=0,hu=1,uu=2,du=3,fu=4,io=5,pu=6,mu=7,Jh="attached",_f="detached",gu=300,Ki=301,fs=302,Ks=303,so=304,Hn=1e3,mn=1001,is=1002,Ie=1003,Wr=1004;var ro=1005;var Le=1006,Wl=1007;var si=1008;var Cn=1009,_u=1010,xu=1011,Xr=1012,Xl=1013,ri=1014,sn=1015,ln=1016,ql=1017,Yl=1018,Zs=1020,yu=35902,vu=35899,Mu=1021,bu=1022,Yn=1023,mi=1026,vi=1027,Kl=1028,Zl=1029,ps=1030,Jl=1031;var $l=1033,ao=33776,oo=33777,lo=33778,co=33779,jl=35840,Ql=35841,tc=35842,ec=35843,nc=36196,ic=37492,sc=37496,rc=37488,ac=37489,ho=37490,oc=37491,lc=37808,cc=37809,hc=37810,uc=37811,dc=37812,fc=37813,pc=37814,mc=37815,gc=37816,_c=37817,xc=37818,yc=37819,vc=37820,Mc=37821,bc=36492,wc=36494,Sc=36495,Ec=36283,Tc=36284,uo=36285,Ac=36286,xf=2200,yf=2201,vf=2202,Ds=2300,Us=2301,cl=2302,$h=2303,Ls=2400,Ns=2401,Ia=2402,Rc=2500,Mf=2501,wu=0,fo=1,qr=2,bf=3200;var po=0,wf=1,ai="",De="srgb",an="srgb-linear",Pa="linear",ye="srgb";var hl=7680;var Sf=519,Ef=512,Tf=513,Af=514,Su=515,Rf=516,Cf=517,Eu=518,Tu=519,Au=35044;var Ru="300 es",kn=2e3,Tr=2001;function wm(r){for(let t=r.length-1;t>=0;--t)if(r[t]>=65535)return!0;return!1}var Sm={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Sm.Float16Array=Float16Array);function Em(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}function Ar(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function If(){let r=Ar("canvas");return r.style.display="block",r}var Qd={},Rr=null;function La(...r){let t="THREE."+r.shift();Rr?Rr("log",t,...r):console.log(t,...r)}function Pf(r){let t=r[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=r[1];e&&e.isStackTrace?r[0]+=" "+e.getLocation():r[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return r}function Ut(...r){r=Pf(r);let t="THREE."+r.shift();if(Rr)Rr("warn",t,...r);else{let e=r[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...r)}}function Vt(...r){r=Pf(r);let t="THREE."+r.shift();if(Rr)Rr("error",t,...r);else{let e=r[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...r)}}function zn(...r){let t=r.join(" ");t in Qd||(Qd[t]=!0,Ut(...r))}function Lf(r,t,e){return new Promise(function(n,i){function s(){switch(r.clientWaitSync(t,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:i();break;case r.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:n()}}setTimeout(s,e)})}var Nf={[ul]:ul,[fl]:gl,[pl]:pl,[Er]:ml,[dl]:dl,[gl]:fl,[_l]:_l,[ml]:Er},ei=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,a=i.length;s<a;s++)i[s].call(this,t);t.target=null}}},fn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],t0=1234567,Ta=Math.PI/180,Fs=180/Math.PI;function Mi(){let r=crypto.getRandomValues(new Int32Array(1))[0],t=crypto.getRandomValues(new Int32Array(1))[0],e=crypto.getRandomValues(new Int32Array(1))[0],n=crypto.getRandomValues(new Int32Array(1))[0];return(fn[r&255]+fn[r>>8&255]+fn[r>>16&255]+fn[r>>24&255]+"-"+fn[t&255]+fn[t>>8&255]+"-"+fn[t>>16&15|64]+fn[t>>24&255]+"-"+fn[e&63|128]+fn[e>>8&255]+"-"+fn[e>>16&255]+fn[e>>24&255]+fn[n&255]+fn[n>>8&255]+fn[n>>16&255]+fn[n>>24&255]).toLowerCase()}function Jt(r,t,e){return Math.max(t,Math.min(e,r))}function Cu(r,t){return(r%t+t)%t}function Tm(r,t,e,n,i){return n+(r-t)*(i-n)/(e-t)}function Am(r,t,e){return r!==t?(e-r)/(t-r):0}function Aa(r,t,e){return(1-e)*r+e*t}function Rm(r,t,e,n){return Aa(r,t,1-Math.exp(-e*n))}function Cm(r,t=1){return t-Math.abs(Cu(r,t*2)-t)}function Im(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*(3-2*r))}function Pm(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*r*(r*(r*6-15)+10))}function Lm(r,t){return r+Math.floor(Math.random()*(t-r+1))}function Nm(r,t){return r+Math.random()*(t-r)}function Dm(r){return r*(.5-Math.random())}function Um(r){r!==void 0&&(t0=r);let t=t0+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Fm(r){return r*Ta}function Om(r){return r*Fs}function Bm(r){return r>0&&Number.isInteger(r)&&2**Math.round(Math.log2(r))===r}function km(r){return Math.pow(2,Math.ceil(Math.log2(r)))}function mo(r){return Math.pow(2,Math.floor(Math.log2(r)))}function zm(r,t,e,n,i){let s=Math.cos,a=Math.sin,o=s(e/2),l=a(e/2),c=s((t+n)/2),h=a((t+n)/2),u=s((t-n)/2),d=a((t-n)/2),f=s((n-t)/2),g=a((n-t)/2);switch(i){case"XYX":r.set(o*h,l*u,l*d,o*c);break;case"YZY":r.set(l*d,o*h,l*u,o*c);break;case"ZXZ":r.set(l*u,l*d,o*h,o*c);break;case"XZX":r.set(o*h,l*g,l*f,o*c);break;case"YXY":r.set(l*f,o*h,l*g,o*c);break;case"ZYZ":r.set(l*g,l*f,o*h,o*c);break;default:Ut("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Cc(r){switch(r.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Iu(r,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return r;let e=Cc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(r/e,-1)}function Pu(r,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return r;let e=Cc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(r*e)}var Ee={DEG2RAD:Ta,RAD2DEG:Fs,generateUUID:Mi,clamp:Jt,euclideanModulo:Cu,mapLinear:Tm,inverseLerp:Am,lerp:Aa,damp:Rm,pingpong:Cm,smoothstep:Im,smootherstep:Pm,randInt:Lm,randFloat:Nm,randFloatSpread:Dm,seededRandom:Um,degToRad:Fm,radToDeg:Om,isPowerOfTwo:Bm,ceilPowerOfTwo:km,floorPowerOfTwo:mo,setQuaternionFromProperEuler:zm,normalize:Pu,denormalize:Iu},Ou=class Ou{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Jt(this.x,t.x,e.x),this.y=Jt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Jt(this.x,t,e),this.y=Jt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Jt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,a=this.y-t.y;return this.x=s*n-a*i+t.x,this.y=s*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Ou.prototype.isVector2=!0;var gt=Ou,te=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=s[a+0],f=s[a+1],g=s[a+2],x=s[a+3];if(u!==x||l!==d||c!==f||h!==g){let m=l*d+c*f+h*g+u*x;m<0&&(d=-d,f=-f,g=-g,x=-x,m=-m);let p=1-o;if(m<.9995){let y=Math.acos(m),b=Math.sin(y);p=Math.sin(p*y)/b,o=Math.sin(o*y)/b,l=l*p+d*o,c=c*p+f*o,h=h*p+g*o,u=u*p+x*o}else{l=l*p+d*o,c=c*p+f*o,h=h*p+g*o,u=u*p+x*o;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,s,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=s[a],d=s[a+1],f=s[a+2],g=s[a+3];return t[e]=o*g+h*u+l*f-c*d,t[e+1]=l*g+h*d+c*u-o*f,t[e+2]=c*g+h*f+o*d-l*u,t[e+3]=h*g-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,s=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(s/2),d=l(n/2),f=l(i/2),g=l(s/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:Ut("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(s-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(s+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(s-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(s+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Jt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,s=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-s*l,this._y=i*h+a*l+s*o-n*c,this._z=s*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-s*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,s=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,s=-s,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+s*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+s*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Bu=class Bu{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(e0.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(e0.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,a=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*a,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*a,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,s=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-s*i),u=2*(s*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-s*u,this.z=i+l*u+s*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Jt(this.x,t.x,e.x),this.y=Jt(this.y,t.y,e.y),this.z=Jt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Jt(this.x,t,e),this.y=Jt(this.y,t,e),this.z=Jt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,s=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-s*o,this.y=s*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return vh.copy(this).projectOnVector(t),this.sub(vh)}reflect(t){return this.sub(vh.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Jt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Bu.prototype.isVector3=!0;var I=Bu,vh=new I,e0=new te,ku=class ku{constructor(t,e,n,i,s,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,a,o,l,c)}set(t,e,n,i,s,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=s,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],x=i[0],m=i[3],p=i[6],y=i[1],b=i[4],w=i[7],S=i[2],M=i[5],_=i[8];return s[0]=a*x+o*y+l*S,s[3]=a*m+o*b+l*M,s[6]=a*p+o*w+l*_,s[1]=c*x+h*y+u*S,s[4]=c*m+h*b+u*M,s[7]=c*p+h*w+u*_,s[2]=d*x+f*y+g*S,s[5]=d*m+f*b+g*M,s[8]=d*p+f*w+g*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*s*h+n*o*l+i*s*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*s,f=c*s-a*l,g=e*u+n*d+i*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return t[0]=u*x,t[1]=(i*c-h*n)*x,t[2]=(o*n-i*a)*x,t[3]=d*x,t[4]=(h*e-i*l)*x,t[5]=(i*s-o*e)*x,t[6]=f*x,t[7]=(n*l-c*e)*x,t[8]=(a*e-n*s)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,a,o){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return zn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Mh.makeScale(t,e)),this}rotate(t){return zn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Mh.makeRotation(-t)),this}translate(t,e){return zn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Mh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};ku.prototype.isMatrix3=!0;var Xt=ku,Mh=new Xt,n0=new Xt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),i0=new Xt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Hm(){let r={enabled:!0,workingColorSpace:an,spaces:{},convert:function(i,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===ye&&(i.r=Bi(i.r),i.g=Bi(i.g),i.b=Bi(i.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ye&&(i.r=Sr(i.r),i.g=Sr(i.g),i.b=Sr(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ai?Pa:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[an]:{primaries:t,whitePoint:n,transfer:Pa,toXYZ:n0,fromXYZ:i0,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:De},outputColorSpaceConfig:{drawingBufferColorSpace:De}},[De]:{primaries:t,whitePoint:n,transfer:ye,toXYZ:n0,fromXYZ:i0,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:De}}}),r}var Qt=Hm();function Bi(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function Sr(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var ar,xl=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{ar===void 0&&(ar=Ar("canvas")),ar.width=t.width,ar.height=t.height;let i=ar.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=ar}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ar("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let a=0;a<s.length;a++)s[a]=Bi(s[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Bi(e[n]/255)*255):e[n]=Bi(e[n]);return{data:e,width:t.width,height:t.height}}else return Ut("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Vm=0,Cr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Vm++}),this.uuid=Mi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?s.push(bh(i[a].image)):s.push(bh(i[a]))}else s=bh(i);n.url=s}return e||(t.images[this.uuid]=n),n}};function bh(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?xl.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(Ut("Texture: Unable to serialize Texture."),{})}var Gm=0,wh=new I,Je=class r extends ei{constructor(t=r.DEFAULT_IMAGE,e=r.DEFAULT_MAPPING,n=mn,i=mn,s=Le,a=si,o=Yn,l=Cn,c=r.DEFAULT_ANISOTROPY,h=ai){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Gm++}),this.uuid=Mi(),this.name="",this.source=new Cr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new gt(0,0),this.repeat=new gt(1,1),this.center=new gt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(wh).x}get height(){return this.source.getSize(wh).y}get depth(){return this.source.getSize(wh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ut(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ut(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==gu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Hn:t.x=t.x-Math.floor(t.x);break;case mn:t.x=t.x<0?0:1;break;case is:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Hn:t.y=t.y-Math.floor(t.y);break;case mn:t.y=t.y<0?0:1;break;case is:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Je.DEFAULT_IMAGE=null;Je.DEFAULT_MAPPING=gu;Je.DEFAULT_ANISOTROPY=1;var zu=class zu{constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*s,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*s,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*s,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=Jt(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],x=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let b=(c+1)/2,w=(f+1)/2,S=(p+1)/2,M=(h+d)/4,_=(u+x)/4,v=(g+m)/4;return b>w&&b>S?b<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(b),i=M/n,s=_/n):w>S?w<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(w),n=M/i,s=v/i):S<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(S),n=_/s,i=v/s),this.set(n,i,s,e),this}let y=Math.sqrt((m-g)*(m-g)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(u-x)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Jt(this.x,t.x,e.x),this.y=Jt(this.y,t.y,e.y),this.z=Jt(this.z,t.z,e.z),this.w=Jt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Jt(this.x,t,e),this.y=Jt(this.y,t,e),this.z=Jt(this.z,t,e),this.w=Jt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};zu.prototype.isVector4=!0;var ae=zu,yl=class extends ei{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Le,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ae(0,0,t,e),this.scissorTest=!1,this.viewport=new ae(0,0,t,e),this.textures=[];let i=n.count;for(let s=0;s<i;s++)this.textures[s]=new Je({width:t,height:e,depth:n.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Le,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,a=this.textures.length;s<a;s++){let o=this.textures[s],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=t,i.image.height=e,i.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new Cr(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Mn=class extends yl{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Na=class extends Je{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ie,this.minFilter=Ie,this.wrapR=mn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var vl=class extends Je{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ie,this.minFilter=Ie,this.wrapR=mn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Vl=class Vl{constructor(t,e,n,i,s,a,o,l,c,h,u,d,f,g,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,a,o,l,c,h,u,d,f,g,x,m)}set(t,e,n,i,s,a,o,l,c,h,u,d,f,g,x,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=s,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=x,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Vl().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/or.setFromMatrixColumn(t,0).length(),s=1/or.setFromMatrixColumn(t,1).length(),a=1/or.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,s=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let d=a*h,f=a*u,g=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+g*c,e[5]=d-x*c,e[9]=-o*l,e[2]=x-d*c,e[6]=g+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,g=c*h,x=c*u;e[0]=d+x*o,e[4]=g*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=x+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,g=c*h,x=c*u;e[0]=d-x*o,e[4]=-a*u,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=x-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,g=o*h,x=o*u;e[0]=l*h,e[4]=g*c-f,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=f*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,g=o*l,x=o*c;e[0]=l*h,e[4]=x-d*u,e[8]=g*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+g,e[10]=d-x*u}else if(t.order==="XZY"){let d=a*l,f=a*c,g=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=a*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=o*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Wm,t,Xm)}lookAt(t,e,n){let i=this.elements;return Nn.subVectors(t,e),Nn.lengthSq()===0&&(Nn.z=1),Nn.normalize(),ji.crossVectors(n,Nn),ji.lengthSq()===0&&(Math.abs(n.z)===1?Nn.x+=1e-4:Nn.z+=1e-4,Nn.normalize(),ji.crossVectors(n,Nn)),ji.normalize(),Io.crossVectors(Nn,ji),i[0]=ji.x,i[4]=Io.x,i[8]=Nn.x,i[1]=ji.y,i[5]=Io.y,i[9]=Nn.y,i[2]=ji.z,i[6]=Io.z,i[10]=Nn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],x=n[6],m=n[10],p=n[14],y=n[3],b=n[7],w=n[11],S=n[15],M=i[0],_=i[4],v=i[8],E=i[12],A=i[1],P=i[5],F=i[9],N=i[13],B=i[2],q=i[6],H=i[10],W=i[14],O=i[3],V=i[7],J=i[11],ot=i[15];return s[0]=a*M+o*A+l*B+c*O,s[4]=a*_+o*P+l*q+c*V,s[8]=a*v+o*F+l*H+c*J,s[12]=a*E+o*N+l*W+c*ot,s[1]=h*M+u*A+d*B+f*O,s[5]=h*_+u*P+d*q+f*V,s[9]=h*v+u*F+d*H+f*J,s[13]=h*E+u*N+d*W+f*ot,s[2]=g*M+x*A+m*B+p*O,s[6]=g*_+x*P+m*q+p*V,s[10]=g*v+x*F+m*H+p*J,s[14]=g*E+x*N+m*W+p*ot,s[3]=y*M+b*A+w*B+S*O,s[7]=y*_+b*P+w*q+S*V,s[11]=y*v+b*F+w*H+S*J,s[15]=y*E+b*N+w*W+S*ot,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],x=t[7],m=t[11],p=t[15],y=l*f-c*d,b=o*f-c*u,w=o*d-l*u,S=a*f-c*h,M=a*d-l*h,_=a*u-o*h;return e*(x*y-m*b+p*w)-n*(g*y-m*S+p*M)+i*(g*b-x*S+p*_)-s*(g*w-x*M+m*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(s*h-o*l)+i*(s*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],x=t[13],m=t[14],p=t[15],y=e*o-n*a,b=e*l-i*a,w=e*c-s*a,S=n*l-i*o,M=n*c-s*o,_=i*c-s*l,v=h*x-u*g,E=h*m-d*g,A=h*p-f*g,P=u*m-d*x,F=u*p-f*x,N=d*p-f*m,B=y*N-b*F+w*P+S*A-M*E+_*v;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let q=1/B;return t[0]=(o*N-l*F+c*P)*q,t[1]=(i*F-n*N-s*P)*q,t[2]=(x*_-m*M+p*S)*q,t[3]=(d*M-u*_-f*S)*q,t[4]=(l*A-a*N-c*E)*q,t[5]=(e*N-i*A+s*E)*q,t[6]=(m*w-g*_-p*b)*q,t[7]=(h*_-d*w+f*b)*q,t[8]=(a*F-o*A+c*v)*q,t[9]=(n*A-e*F-s*v)*q,t[10]=(g*M-x*w+p*y)*q,t[11]=(u*w-h*M-f*y)*q,t[12]=(o*E-a*P-l*v)*q,t[13]=(e*P-n*E+i*v)*q,t[14]=(x*b-g*S-m*y)*q,t[15]=(h*S-u*b+d*y)*q,this}scale(t){let e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,a=t.x,o=t.y,l=t.z,c=s*a,h=s*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,s*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,a){return this.set(1,n,s,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,s=e._x,a=e._y,o=e._z,l=e._w,c=s+s,h=a+a,u=o+o,d=s*c,f=s*h,g=s*u,x=a*h,m=a*u,p=o*u,y=l*c,b=l*h,w=l*u,S=n.x,M=n.y,_=n.z;return i[0]=(1-(x+p))*S,i[1]=(f+w)*S,i[2]=(g-b)*S,i[3]=0,i[4]=(f-w)*M,i[5]=(1-(d+p))*M,i[6]=(m+y)*M,i[7]=0,i[8]=(g+b)*_,i[9]=(m-y)*_,i[10]=(1-(d+x))*_,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let s=this.determinantAffine();if(s===0)return n.set(1,1,1),e.identity(),this;let a=or.set(i[0],i[1],i[2]).length(),o=or.set(i[4],i[5],i[6]).length(),l=or.set(i[8],i[9],i[10]).length();s<0&&(a=-a),Jn.copy(this);let c=1/a,h=1/o,u=1/l;return Jn.elements[0]*=c,Jn.elements[1]*=c,Jn.elements[2]*=c,Jn.elements[4]*=h,Jn.elements[5]*=h,Jn.elements[6]*=h,Jn.elements[8]*=u,Jn.elements[9]*=u,Jn.elements[10]*=u,e.setFromRotationMatrix(Jn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,i,s,a,o=kn,l=!1){let c=this.elements,h=2*s/(e-t),u=2*s/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i),g,x;if(l)g=s/(a-s),x=a*s/(a-s);else if(o===kn)g=-(a+s)/(a-s),x=-2*a*s/(a-s);else if(o===Tr)g=-a/(a-s),x=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,s,a,o=kn,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i),g,x;if(l)g=1/(a-s),x=a/(a-s);else if(o===kn)g=-2/(a-s),x=-(a+s)/(a-s);else if(o===Tr)g=-1/(a-s),x=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};Vl.prototype.isMatrix4=!0;var Ft=Vl,or=new I,Jn=new Ft,Wm=new I(0,0,0),Xm=new I(1,1,1),ji=new I,Io=new I,Nn=new I,s0=new Ft,r0=new te,Vn=class r{constructor(t=0,e=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(Jt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Jt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(Jt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Jt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Jt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Jt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ut("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return s0.makeRotationFromQuaternion(t),this.setFromRotationMatrix(s0,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return r0.setFromEuler(this),this.setFromQuaternion(r0,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Vn.DEFAULT_ORDER="XYZ";var Da=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},qm=0,a0=new I,lr=new te,Pi=new Ft,Po=new I,fa=new I,Ym=new I,Km=new te,o0=new I(1,0,0),l0=new I(0,1,0),c0=new I(0,0,1),h0={type:"added"},Zm={type:"removed"},cr={type:"childadded",child:null},Sh={type:"childremoved",child:null},Eh=!0,Th=!0,Ue=class r extends ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:qm++}),this.uuid=Mi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let t=new I,e=new Vn,n=new te,i=new I(1,1,1);function s(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Ft},normalMatrix:{value:new Xt}}),this.matrix=new Ft,this.matrixWorld=new Ft,this.matrixAutoUpdate=Eh,this.matrixWorldAutoUpdate=Th,this.matrixWorldNeedsUpdate=!1,this.layers=new Da,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return lr.setFromAxisAngle(t,e),this.quaternion.multiply(lr),this}rotateOnWorldAxis(t,e){return lr.setFromAxisAngle(t,e),this.quaternion.premultiply(lr),this}rotateX(t){return this.rotateOnAxis(o0,t)}rotateY(t){return this.rotateOnAxis(l0,t)}rotateZ(t){return this.rotateOnAxis(c0,t)}translateOnAxis(t,e){return a0.copy(t).applyQuaternion(this.quaternion),this.position.add(a0.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(o0,t)}translateY(t){return this.translateOnAxis(l0,t)}translateZ(t){return this.translateOnAxis(c0,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Pi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Po.copy(t):Po.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),fa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Pi.lookAt(fa,Po,this.up):Pi.lookAt(Po,fa,this.up),this.quaternion.setFromRotationMatrix(Pi),i&&(Pi.extractRotation(i.matrixWorld),lr.setFromRotationMatrix(Pi),this.quaternion.premultiply(lr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Vt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(h0),cr.child=t,this.dispatchEvent(cr),cr.child=null):Vt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Zm),Sh.child=t,this.dispatchEvent(Sh),Sh.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Pi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Pi.multiply(t.parent.matrixWorld)),t.applyMatrix4(Pi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(h0),cr.child=t,this.dispatchEvent(cr),cr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fa,t,Ym),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fa,Km,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,s=this.matrix.elements;s[12]+=e-s[0]*e-s[4]*n-s[8]*i,s[13]+=n-s[1]*e-s[5]*n-s[9]*i,s[14]+=i-s[2]*e-s[6]*n-s[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(t.shapes,u)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(t.materials,this.material[l]));i.material=o}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(s(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return zn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Eh}static set DEFAULT_MATRIX_AUTO_UPDATE(t){zn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Eh=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return zn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Th}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){zn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Th=t}};Ue.DEFAULT_UP=new I(0,1,0);var fe=class extends Ue{constructor(){super(),this.isGroup=!0,this.type="Group"}},Jm={type:"move"},Ir=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new fe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new fe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new fe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,s=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,n),p=this._getHandJoint(c,x);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Jm)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new fe;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Df={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},$n={h:0,s:0,l:0},As={h:0,s:0,l:0};function Ah(r,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?r+(t-r)*6*e:e<1/2?t:e<2/3?r+(t-r)*6*(2/3-e):r}var wt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=De){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Qt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=Qt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Qt.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=Qt.workingColorSpace){if(t=Cu(t,1),e=Jt(e,0,1),n=Jt(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,a=2*n-s;this.r=Ah(a,s,t+1/3),this.g=Ah(a,s,t),this.b=Ah(a,s,t-1/3)}return Qt.colorSpaceToWorking(this,i),this}setStyle(t,e=De){function n(s){s!==void 0&&parseFloat(s)<1&&Ut("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,e);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:Ut("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=i[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(s,16),e);Ut("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=De){let n=Df[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ut("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Bi(t.r),this.g=Bi(t.g),this.b=Bi(t.b),this}copyLinearToSRGB(t){return this.r=Sr(t.r),this.g=Sr(t.g),this.b=Sr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=De){return Qt.workingToColorSpace(pn.copy(this),t),Math.round(Jt(pn.r*255,0,255))*65536+Math.round(Jt(pn.g*255,0,255))*256+Math.round(Jt(pn.b*255,0,255))}getHexString(t=De){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Qt.workingColorSpace){Qt.workingToColorSpace(pn.copy(this),e);let n=pn.r,i=pn.g,s=pn.b,a=Math.max(n,i,s),o=Math.min(n,i,s),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-s)/u+(i<s?6:0);break;case i:l=(s-n)/u+2;break;case s:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Qt.workingColorSpace){return Qt.workingToColorSpace(pn.copy(this),e),t.r=pn.r,t.g=pn.g,t.b=pn.b,t}getStyle(t=De){Qt.workingToColorSpace(pn.copy(this),t);let e=pn.r,n=pn.g,i=pn.b;return t!==De?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL($n),this.setHSL($n.h+t,$n.s+e,$n.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL($n),t.getHSL(As),$n.s===0&&($n.h=As.h),As.s===0&&(As.h=$n.h);let n=Aa($n.h,As.h,e),i=Aa($n.s,As.s,e),s=Aa($n.l,As.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},pn=new wt;wt.NAMES=Df;var Ua=class extends Ue{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Vn,this.environmentIntensity=1,this.environmentRotation=new Vn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},jn=new I,Li=new I,Rh=new I,Ni=new I,hr=new I,ur=new I,u0=new I,Ch=new I,Ih=new I,Ph=new I,Lh=new ae,Nh=new ae,Dh=new ae,Pr=class r{constructor(t=new I,e=new I,n=new I){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),jn.subVectors(t,e),i.cross(jn);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(t,e,n,i,s){jn.subVectors(i,e),Li.subVectors(n,e),Rh.subVectors(t,e);let a=jn.dot(jn),o=jn.dot(Li),l=jn.dot(Rh),c=Li.dot(Li),h=Li.dot(Rh),u=a*c-o*o;if(u===0)return s.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return s.set(1-f-g,g,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Ni)===null?!1:Ni.x>=0&&Ni.y>=0&&Ni.x+Ni.y<=1}static getInterpolation(t,e,n,i,s,a,o,l){return this.getBarycoord(t,e,n,i,Ni)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Ni.x),l.addScaledVector(a,Ni.y),l.addScaledVector(o,Ni.z),l)}static getInterpolatedAttribute(t,e,n,i,s,a){return Lh.setScalar(0),Nh.setScalar(0),Dh.setScalar(0),Lh.fromBufferAttribute(t,e),Nh.fromBufferAttribute(t,n),Dh.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(Lh,s.x),a.addScaledVector(Nh,s.y),a.addScaledVector(Dh,s.z),a}static isFrontFacing(t,e,n,i){return jn.subVectors(n,e),Li.subVectors(t,e),jn.cross(Li).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return jn.subVectors(this.c,this.b),Li.subVectors(this.a,this.b),jn.cross(Li).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return r.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return r.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,s){return r.getInterpolation(t,this.a,this.b,this.c,e,n,i,s)}containsPoint(t){return r.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return r.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,s=this.c,a,o;hr.subVectors(i,n),ur.subVectors(s,n),Ch.subVectors(t,n);let l=hr.dot(Ch),c=ur.dot(Ch);if(l<=0&&c<=0)return e.copy(n);Ih.subVectors(t,i);let h=hr.dot(Ih),u=ur.dot(Ih);if(h>=0&&u<=h)return e.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(hr,a);Ph.subVectors(t,s);let f=hr.dot(Ph),g=ur.dot(Ph);if(g>=0&&f<=g)return e.copy(s);let x=f*c-l*g;if(x<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(ur,o);let m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return u0.subVectors(s,i),o=(u-h)/(u-h+(f-g)),e.copy(i).addScaledVector(u0,o);let p=1/(m+x+d);return a=x*p,o=d*p,e.copy(n).addScaledVector(hr,a).addScaledVector(ur,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},bn=class{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Qn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Qn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Qn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=s.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Qn):Qn.fromBufferAttribute(s,a),Qn.applyMatrix4(t.matrixWorld),this.expandByPoint(Qn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Lo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Lo.copy(n.boundingBox)),Lo.applyMatrix4(t.matrixWorld),this.union(Lo)}let i=t.children;for(let s=0,a=i.length;s<a;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Qn),Qn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(pa),No.subVectors(this.max,pa),dr.subVectors(t.a,pa),fr.subVectors(t.b,pa),pr.subVectors(t.c,pa),!Uh($m,dr,fr,pr,No)))return!1;Qi.subVectors(fr,dr),ts.subVectors(pr,fr),Rs.subVectors(dr,pr);let e=[0,-Qi.z,Qi.y,0,-ts.z,ts.y,0,-Rs.z,Rs.y,Qi.z,0,-Qi.x,ts.z,0,-ts.x,Rs.z,0,-Rs.x,-Qi.y,Qi.x,0,-ts.y,ts.x,0,-Rs.y,Rs.x,0];return Uh(e,dr,fr,pr,No)?(Do.crossVectors(Qi,ts),e=[Do.x,Do.y,Do.z],Uh(e,dr,fr,pr,No)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Qn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Qn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Di[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Di[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Di[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Di[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Di[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Di[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Di[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Di[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Di),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Di=[new I,new I,new I,new I,new I,new I,new I,new I],Qn=new I,Lo=new bn,dr=new I,fr=new I,pr=new I,Qi=new I,ts=new I,Rs=new I,pa=new I,No=new I,Do=new I,Cs=new I,$m=[1,0,0,0,1,0,0,0,1];function Uh(r,t,e,n,i){for(let s=0,a=r.length-3;s<=a;s+=3){Cs.fromArray(r,s);let o=i.x*Math.abs(Cs.x)+i.y*Math.abs(Cs.y)+i.z*Math.abs(Cs.z),l=t.dot(Cs),c=e.dot(Cs),h=n.dot(Cs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var qe=new I,Uo=new gt,jm=0,$t=class extends ei{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:jm++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Au,this.updateRanges=[],this.gpuType=sn,this.version=0,this._normalizationScale=t!==void 0?Cc(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Uo.fromBufferAttribute(this,e),Uo.applyMatrix3(t),this.setXY(e,Uo.x,Uo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.applyMatrix3(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.applyMatrix4(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.applyNormalMatrix(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.transformDirection(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Iu(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Pu(t,this.array)}};var Lr=class extends $t{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Nr=class extends $t{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Kt=class extends $t{constructor(t,e,n){super(new Float32Array(t),e,n)}},Qm=new bn,ma=new I,Fh=new I,nn=class{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Qm.setFromPoints(t).getCenter(n);let i=0;for(let s=0,a=t.length;s<a;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ma.subVectors(t,this.center);let e=ma.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(ma,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Fh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ma.copy(t.center).add(Fh)),this.expandByPoint(ma.copy(t.center).sub(Fh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},tg=0,Bn=new Ft,Oh=new Ue,mr=new I,Dn=new bn,ga=new bn,di=new I,Fo=new I,Oo=new I,ee=class r extends ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:tg++}),this.uuid=Mi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(wm(t)?Nr:Lr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new Xt().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Bn.makeRotationFromQuaternion(t),this.applyMatrix4(Bn),this}rotateX(t){return Bn.makeRotationX(t),this.applyMatrix4(Bn),this}rotateY(t){return Bn.makeRotationY(t),this.applyMatrix4(Bn),this}rotateZ(t){return Bn.makeRotationZ(t),this.applyMatrix4(Bn),this}translate(t,e,n){return Bn.makeTranslation(t,e,n),this.applyMatrix4(Bn),this}scale(t,e,n){return Bn.makeScale(t,e,n),this.applyMatrix4(Bn),this}lookAt(t){return Oh.lookAt(t),Oh.updateMatrix(),this.applyMatrix4(Oh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(mr).negate(),this.translate(mr.x,mr.y,mr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,s=t.length;i<s;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Kt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&Ut("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new bn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Vt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let s=e[n];Dn.setFromBufferAttribute(s),this.morphTargetsRelative?(Fo.addVectors(this.boundingBox.min,Dn.min),Oo.addVectors(this.boundingBox.max,Dn.max),this.boundingBox.expandByPoint(Fo),this.boundingBox.expandByPoint(Oo)):(this.boundingBox.expandByPoint(Dn.min),this.boundingBox.expandByPoint(Dn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Vt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new nn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Vt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){let n=this.boundingSphere.center;if(Dn.setFromBufferAttribute(t),e)for(let s=0,a=e.length;s<a;s++){let o=e[s];ga.setFromBufferAttribute(o),this.morphTargetsRelative?(Fo.addVectors(Dn.min,ga.min),Oo.addVectors(Dn.max,ga.max),Dn.expandByPoint(Fo),Dn.expandByPoint(Oo)):(Dn.expandByPoint(ga.min),Dn.expandByPoint(ga.max))}Dn.getCenter(n);let i=0;for(let s=0,a=t.count;s<a;s++)di.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(di));if(e)for(let s=0,a=e.length;s<a;s++){let o=e[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)di.fromBufferAttribute(o,c),l&&(mr.fromBufferAttribute(t,c),di.add(mr)),i=Math.max(i,n.distanceToSquared(di))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Vt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Vt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,s=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new $t(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let E=0;E<n.count;E++)o[E]=new I,l[E]=new I;let h=new I,u=new I,d=new I,f=new gt,g=new gt,x=new gt,m=new I,p=new I;function y(E,A,P){c[E]=c[A]=c[P]=1,h.fromBufferAttribute(n,E),u.fromBufferAttribute(n,A),d.fromBufferAttribute(n,P),f.fromBufferAttribute(s,E),g.fromBufferAttribute(s,A),x.fromBufferAttribute(s,P),u.sub(h),d.sub(h),g.sub(f),x.sub(f);let F=1/(g.x*x.y-x.x*g.y);isFinite(F)&&(m.copy(u).multiplyScalar(x.y).addScaledVector(d,-g.y).multiplyScalar(F),p.copy(d).multiplyScalar(g.x).addScaledVector(u,-x.x).multiplyScalar(F),o[E].add(m),o[A].add(m),o[P].add(m),l[E].add(p),l[A].add(p),l[P].add(p))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let E=0,A=b.length;E<A;++E){let P=b[E],F=P.start,N=P.count;for(let B=F,q=Math.min(t.count,F+N);B<q;B+=3)y(t.getX(B+0),t.getX(B+1),t.getX(B+2))}let w=new I,S=new I,M=new I,_=new I;function v(E){M.fromBufferAttribute(i,E),_.copy(M);let A=o[E];w.copy(A),w.sub(M.multiplyScalar(M.dot(A))).normalize(),w.lengthSq()===0&&(Math.abs(_.x)<.9?w.set(1,0,0):w.set(0,1,0),w.crossVectors(_,w).normalize()),S.crossVectors(_,A);let F=S.dot(l[E])<0?-1:1;a.setXYZW(E,w.x,w.y,w.z,F)}for(let E=0,A=n.count;E<A;++E)c[E]&&v(E);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new $t(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new I,s=new I,a=new I,o=new I,l=new I,c=new I,h=new I,u=new I;if(t)for(let d=0,f=t.count;d<f;d+=3){let g=t.getX(d+0),x=t.getX(d+1),m=t.getX(d+2);i.fromBufferAttribute(e,g),s.fromBufferAttribute(e,x),a.fromBufferAttribute(e,m),h.subVectors(a,s),u.subVectors(i,s),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),s.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,s),u.subVectors(i,s),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)di.fromBufferAttribute(t,e),di.normalize(),t.setXYZ(e,di.x,di.y,di.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,g=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*h;for(let p=0;p<h;p++)d[g++]=c[f++]}return new $t(d,h,u)}if(this.index===null)return Ut("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new r,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,s=!0)}s&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let s=t.morphAttributes;for(let c in s){let h=[],u=s[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Os=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Au,this.updateRanges=[],this.version=0,this.uuid=Mi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,s=this.stride;i<s;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=d0(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=d0(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function d0(r){return r.buffer._uuid===void 0&&(r.buffer._uuid=Mi()),r.byteOffset===0&&r.byteLength===r.buffer.byteLength?r.buffer._uuid:r.buffer._uuid+":"+r.byteOffset+":"+r.byteLength}var vn=new I,ss=class r{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i,this._normalizationScale=t!==void 0?Cc(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)vn.fromBufferAttribute(this,e),vn.applyMatrix4(t),this.setXYZ(e,vn.x,vn.y,vn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)vn.fromBufferAttribute(this,e),vn.applyNormalMatrix(t),this.setXYZ(e,vn.x,vn.y,vn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)vn.fromBufferAttribute(this,e),vn.transformDirection(t),this.setXYZ(e,vn.x,vn.y,vn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=s,this}clone(t){if(t===void 0){La("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return new $t(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new r(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){La("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Iu(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Pu(t,this.data.array)}},Bh=new I,eg=new I,ng=new Xt,ti=class{constructor(t=new I(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Bh.subVectors(n,e).cross(eg.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Bh),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/s;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||ng.getNormalMatrix(t),i=this.coplanarPoint(Bh).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},ig=0,gn=class extends ei{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ig++}),this.uuid=Mi(),this.name="",this.type="Material",this.blending=Gr,this.side=qn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=lu,this.blendDst=cu,this.blendEquation=Ys,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new wt(0,0,0),this.blendAlpha=0,this.depthFunc=Er,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Sf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=hl,this.stencilZFail=hl,this.stencilZPass=hl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ut(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ut(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let a=[];for(let o in s){let l=s[o];delete l.metadata,a.push(l)}return a}if(e){let s=i(t.textures),a=i(t.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new wt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new ti().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new gt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new gt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Dr=class extends gn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new wt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},gr,_a=new I,_r=new I,xr=new I,yr=new gt,xa=new gt,Uf=new Ft,Bo=new I,ya=new I,ko=new I,f0=new gt,kh=new gt,p0=new gt,Fa=class extends Ue{constructor(t=new Dr){if(super(),this.isSprite=!0,this.type="Sprite",gr===void 0){gr=new ee;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Os(e,5);gr.setIndex([0,1,2,0,2,3]),gr.setAttribute("position",new ss(n,3,0,!1)),gr.setAttribute("uv",new ss(n,2,3,!1))}this.geometry=gr,this.material=t,this.center=new gt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Vt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),_r.setFromMatrixScale(this.matrixWorld),Uf.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),xr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&_r.multiplyScalar(-xr.z);let n=this.material.rotation,i,s;n!==0&&(s=Math.cos(n),i=Math.sin(n));let a=this.center;zo(Bo.set(-.5,-.5,0),xr,a,_r,i,s),zo(ya.set(.5,-.5,0),xr,a,_r,i,s),zo(ko.set(.5,.5,0),xr,a,_r,i,s),f0.set(0,0),kh.set(1,0),p0.set(1,1);let o=t.ray.intersectTriangle(Bo,ya,ko,!1,_a);if(o===null&&(zo(ya.set(-.5,.5,0),xr,a,_r,i,s),kh.set(0,1),o=t.ray.intersectTriangle(Bo,ko,ya,!1,_a),o===null))return;let l=t.ray.origin.distanceTo(_a);l<t.near||l>t.far||e.push({distance:l,point:_a.clone(),uv:Pr.getInterpolation(_a,Bo,ya,ko,f0,kh,p0,new gt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function zo(r,t,e,n,i,s){yr.subVectors(r,e).addScalar(.5).multiply(n),i!==void 0?(xa.x=s*yr.x-i*yr.y,xa.y=i*yr.x+s*yr.y):xa.copy(yr),r.copy(t),r.x+=xa.x,r.y+=xa.y,r.applyMatrix4(Uf)}var Ui=new I,zh=new I,Ho=new I,Vo=new I,Bs=class{constructor(t=new I,e=new I(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ui)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ui.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ui.copy(this.origin).addScaledVector(this.direction,e),Ui.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){zh.copy(t).add(e).multiplyScalar(.5),Ho.copy(e).sub(t).normalize(),Vo.copy(this.origin).sub(zh);let s=t.distanceTo(e)*.5,a=-this.direction.dot(Ho),o=Vo.dot(this.direction),l=-Vo.dot(Ho),c=Vo.lengthSq(),h=Math.abs(1-a*a),u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=s*h,u>=0)if(d>=-g)if(d<=g){let x=1/h;u*=x,d*=x,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*s+o)),d=u>0?-s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-s,-l),s),f=d*(d+2*l)+c):(u=Math.max(0,-(a*s+o)),d=u>0?s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c);else d=a>0?-s:s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(zh).addScaledVector(Ho,d),f}intersectSphere(t,e){if(t.radius<0)return null;Ui.subVectors(t.center,this.origin);let n=Ui.dot(this.direction),i=Ui.dot(Ui)-n*n,s=t.radius*t.radius;if(i>s)return null;let a=Math.sqrt(s-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(s=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(s=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||s>i||((s>n||isNaN(n))&&(n=s),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Ui)!==null}intersectTriangle(t,e,n,i,s){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,f=t.z-a.z,g=e.x-a.x,x=e.y-a.y,m=e.z-a.z,p=n.x-a.x,y=n.y-a.y,b=n.z-a.z,w=Math.abs(l),S=Math.abs(c),M=Math.abs(h),_,v,E,A,P,F,N,B,q,H,W,O;if(w>=S&&w>=M?(E=l,F=u,q=g,O=p,l>=0?(_=c,v=h,A=d,P=f,N=x,B=m,H=y,W=b):(_=h,v=c,A=f,P=d,N=m,B=x,H=b,W=y)):S>=M?(E=c,F=d,q=x,O=y,c>=0?(_=h,v=l,A=f,P=u,N=m,B=g,H=b,W=p):(_=l,v=h,A=u,P=f,N=g,B=m,H=p,W=b)):(E=h,F=f,q=m,O=b,h>=0?(_=l,v=c,A=u,P=d,N=g,B=x,H=p,W=y):(_=c,v=l,A=d,P=u,N=x,B=g,H=y,W=p)),E===0)return null;let V=_/E,J=v/E,ot=1/E,lt=A-V*F,k=P-J*F,D=N-V*q,j=B-J*q,tt=H-V*O,ut=W-J*O,ct=tt*j-ut*D,Ct=lt*ut-k*tt,re=D*k-j*lt;if(i){if(ct<0||Ct<0||re<0)return null}else if((ct<0||Ct<0||re<0)&&(ct>0||Ct>0||re>0))return null;let It=ct+Ct+re;if(It===0)return null;let jt=ot*(ct*F+Ct*q+re*O);return(It>0?jt<0:jt>0)?null:this.at(jt/It,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ve=class extends gn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Vn,this.combine=Gl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},m0=new Ft,Is=new Bs,Go=new nn,g0=new I,Wo=new I,Xo=new I,qo=new I,_0=new I,x0=new I,y0=new I,Yo=new gt,Ko=new gt,Zo=new gt,Hh=new ae,Jo=new ae,v0=new I,$o=new I,Zt=class extends Ue{constructor(t=new ee,e=new Ve){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let i=this.geometry,s=i.attributes[t],a=i.morphAttributes[t],o=i.morphTargetsRelative;n.fromBufferAttribute(s,e);let l=this.morphTargetInfluences;if(a&&l){Jo.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(Hh.fromBufferAttribute(a[c],e),o?Jo.addScaledVector(Hh,u):Jo.addScaledVector(Hh.sub(n),u))}n.add(Jo)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Go.copy(n.boundingSphere),Go.applyMatrix4(s),Is.copy(t.ray).recast(t.near),!(Go.containsPoint(Is.origin)===!1&&(Is.intersectSphere(Go,g0)===null||Is.origin.distanceToSquared(g0)>(t.far-t.near)**2))&&(m0.copy(s).invert(),Is.copy(t.ray).applyMatrix4(m0),!(n.boundingBox!==null&&Is.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Is)))}_computeIntersections(t,e,n){let i,s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,x=d.length;g<x;g++){let m=d[g],p=a[m.materialIndex],y=Math.max(m.start,f.start),b=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let w=y,S=b;w<S;w+=3){let M=o.getX(w),_=o.getX(w+1),v=o.getX(w+2);i=jo(this,p,t,n,c,h,u,M,_,v),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let g=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){let y=o.getX(m),b=o.getX(m+1),w=o.getX(m+2);i=jo(this,a,t,n,c,h,u,y,b,w),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,x=d.length;g<x;g++){let m=d[g],p=a[m.materialIndex],y=Math.max(m.start,f.start),b=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let w=y,S=b;w<S;w+=3){let M=w,_=w+1,v=w+2;i=jo(this,p,t,n,c,h,u,M,_,v),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let g=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){let y=m,b=m+1,w=m+2;i=jo(this,a,t,n,c,h,u,y,b,w),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}};function sg(r,t,e,n,i,s,a,o){let l;if(t.side===on?l=n.intersectTriangle(a,s,i,!0,o):l=n.intersectTriangle(i,s,a,t.side===qn,o),l===null)return null;$o.copy(o),$o.applyMatrix4(r.matrixWorld);let c=e.ray.origin.distanceTo($o);return c<e.near||c>e.far?null:{distance:c,point:$o.clone(),object:r}}function jo(r,t,e,n,i,s,a,o,l,c){r.getVertexAttribute("position",o,Wo),r.getVertexAttribute("position",l,Xo),r.getVertexAttribute("position",c,qo);let h=sg(r,t,e,n,Wo,Xo,qo,v0);if(h){let u=new I;Pr.getBarycoord(v0,Wo,Xo,qo,u),i&&(r.getVertexAttribute("uv",o,Yo),r.getVertexAttribute("uv",l,Ko),r.getVertexAttribute("uv",c,Zo),h.uv=new gt().addScaledVector(Yo,u.x).addScaledVector(Ko,u.y).addScaledVector(Zo,u.z)),s&&(r.getVertexAttribute("uv1",o,Yo),r.getVertexAttribute("uv1",l,Ko),r.getVertexAttribute("uv1",c,Zo),h.uv1=new gt().addScaledVector(Yo,u.x).addScaledVector(Ko,u.y).addScaledVector(Zo,u.z)),a&&(r.getVertexAttribute("normal",o,_0),r.getVertexAttribute("normal",l,x0),r.getVertexAttribute("normal",c,y0),h.normal=new I().addScaledVector(_0,u.x).addScaledVector(x0,u.y).addScaledVector(y0,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new I,materialIndex:0};Pr.getNormal(Wo,Xo,qo,d.normal),h.face=d,h.barycoord=u}return h}var va=new ae,M0=new ae,b0=new ae,w0=new ae,Ma=new ae,Qo=new I,Vh=new nn,S0=new Ft,Gh=new Bs,ks=class extends Zt{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Jh,this.bindMatrix=new Ft,this.bindMatrixInverse=new Ft,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new bn),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Qo),this.boundingBox.expandByPoint(Qo)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new nn),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Qo),this.boundingSphere.expandByPoint(Qo)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Vh.copy(this.boundingSphere),Vh.applyMatrix4(i),t.ray.intersectsSphere(Vh)!==!1&&(S0.copy(i).invert(),Gh.copy(t.ray).applyMatrix4(S0),!(this.boundingBox!==null&&Gh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Gh)))}getVertexAttribute(t,e,n){return super.getVertexAttribute(t,e,n),t==="position"?this.applyBoneTransform(e,n):(t==="normal"||t==="tangent")&&(Ma.set(n.x,n.y,n.z,0),this.applyBoneTransform(e,Ma),n.x=Ma.x,n.y=Ma.y,n.z=Ma.z),n}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new ae,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let s=1/t.manhattanLength();s!==1/0?t.multiplyScalar(s):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Jh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===_f?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ut("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;M0.fromBufferAttribute(i.attributes.skinIndex,t),b0.fromBufferAttribute(i.attributes.skinWeight,t),e.isVector4?(va.copy(e),e.set(0,0,0,0)):(va.set(e.x,e.y,e.z,1),e.set(0,0,0)),va.applyMatrix4(this.bindMatrix);for(let s=0;s<4;s++){let a=b0.getComponent(s);if(a!==0){let o=M0.getComponent(s);w0.copy(va).applyMatrix4(n.boneInverses[o]).applyMatrix4(n.bones[o].matrixWorld),e.addScaledVector(w0,a)}}return e.isVector4&&(e.w=va.w),e.applyMatrix4(this.bindMatrixInverse)}},Ur=class extends Ue{constructor(){super(),this.isBone=!0,this.type="Bone"}},rs=class extends Je{constructor(t=null,e=1,n=1,i,s,a,o,l,c=Ie,h=Ie,u,d){super(null,a,o,l,c,h,i,s,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},E0=new Ft,rg=new Ft,Oa=class r{constructor(t=[],e=[]){this.uuid=Mi(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Ut("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Ft)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new Ft;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,a=t.length;s<a;s++){let o=t[s]?t[s].matrixWorld:rg;E0.multiplyMatrices(o,e[s]),E0.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new r(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new rs(e,t,t,Yn,sn);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let s=t.bones[n],a=e[s];a===void 0&&(Ut("Skeleton: No bone found with UUID:",s),a=new Ur),this.bones.push(a),this.boneInverses.push(new Ft().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,s=e.length;i<s;i++){let a=e[i];t.bones.push(a.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},ki=class extends $t{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},vr=new Ft,T0=new Ft,tl=[],A0=new bn,ag=new Ft,ba=new Zt,wa=new nn,Gn=class extends Zt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ki(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,ag)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new bn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,vr),A0.copy(t.boundingBox).applyMatrix4(vr),this.boundingBox.union(A0)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new nn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,vr),wa.copy(t.boundingSphere).applyMatrix4(vr),this.boundingSphere.union(wa)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,a=t*s+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(ba.geometry=this.geometry,ba.material=this.material,ba.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),wa.copy(this.boundingSphere),wa.applyMatrix4(n),t.ray.intersectsSphere(wa)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,vr),T0.multiplyMatrices(n,vr),ba.matrixWorld=T0,ba.raycast(t,tl);for(let a=0,o=tl.length;a<o;a++){let l=tl[a];l.instanceId=s,l.object=this,e.push(l)}tl.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new ki(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new rs(new Float32Array(i*this.count),i,this.count,Kl,sn));let s=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;return s[l]=o,s.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Ps=new nn,og=new gt(.5,.5),el=new I,gi=class{constructor(t=new ti,e=new ti,n=new ti,i=new ti,s=new ti,a=new ti){this.planes=[t,e,n,i,s,a]}set(t,e,n,i,s,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=kn,n=!1){let i=this.planes,s=t.elements,a=s[0],o=s[1],l=s[2],c=s[3],h=s[4],u=s[5],d=s[6],f=s[7],g=s[8],x=s[9],m=s[10],p=s[11],y=s[12],b=s[13],w=s[14],S=s[15];if(i[0].setComponents(c-a,f-h,p-g,S-y).normalize(),i[1].setComponents(c+a,f+h,p+g,S+y).normalize(),i[2].setComponents(c+o,f+u,p+x,S+b).normalize(),i[3].setComponents(c-o,f-u,p-x,S-b).normalize(),n)i[4].setComponents(l,d,m,w).normalize(),i[5].setComponents(c-l,f-d,p-m,S-w).normalize();else if(i[4].setComponents(c-l,f-d,p-m,S-w).normalize(),e===kn)i[5].setComponents(c+l,f+d,p+m,S+w).normalize();else if(e===Tr)i[5].setComponents(l,d,m,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ps.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ps.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ps)}intersectsSprite(t){Ps.center.set(0,0,0);let e=og.distanceTo(t.center);return Ps.radius=.7071067811865476+e,Ps.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ps)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(el.x=i.normal.x>0?t.max.x:t.min.x,el.y=i.normal.y>0?t.max.y:t.min.y,el.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(el)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},R0=new Ft,Ml=class r{constructor(){this.coordinateSystem=kn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let s=e[i];R0.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n[i]===void 0&&(n[i]=new gi),n[i].setFromProjectionMatrix(R0,s.coordinateSystem,s.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new gi),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new r().copy(this)}};var Fr=class extends gn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new wt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},bl=new I,wl=new I,C0=new Ft,Sa=new Bs,nl=new nn,Wh=new I,I0=new I,zs=class extends Ue{constructor(t=new ee,e=new Fr){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,s=e.count;i<s;i++)bl.fromBufferAttribute(e,i-1),wl.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=bl.distanceTo(wl);t.setAttribute("lineDistance",new Kt(n,1))}else Ut("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,s=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),nl.copy(n.boundingSphere),nl.applyMatrix4(i),nl.radius+=s,t.ray.intersectsSphere(nl)===!1)return;C0.copy(i).invert(),Sa.copy(t.ray).applyMatrix4(C0);let o=s/i.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let x=f,m=g-1;x<m;x+=c){let p=h.getX(x),y=h.getX(x+1),b=il(this,t,Sa,l,p,y,x);b&&e.push(b)}if(this.isLineLoop){let x=h.getX(g-1),m=h.getX(f),p=il(this,t,Sa,l,x,m,g-1);p&&e.push(p)}}else{let f=Math.max(0,a.start),g=Math.min(d.count,a.start+a.count);for(let x=f,m=g-1;x<m;x+=c){let p=il(this,t,Sa,l,x,x+1,x);p&&e.push(p)}if(this.isLineLoop){let x=il(this,t,Sa,l,g-1,f,g-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function il(r,t,e,n,i,s,a){let o=r.geometry.attributes.position;if(bl.fromBufferAttribute(o,i),wl.fromBufferAttribute(o,s),e.distanceSqToSegment(bl,wl,Wh,I0)>n)return;Wh.applyMatrix4(r.matrixWorld);let c=t.ray.origin.distanceTo(Wh);if(!(c<t.near||c>t.far))return{distance:c,point:I0.clone().applyMatrix4(r.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:r}}var P0=new I,L0=new I,Ba=class extends zs{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,s=e.count;i<s;i+=2)P0.fromBufferAttribute(e,i),L0.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+P0.distanceTo(L0);t.setAttribute("lineDistance",new Kt(n,1))}else Ut("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},ka=class extends zs{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},as=class extends gn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new wt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},N0=new Ft,jh=new Bs,sl=new nn,rl=new I,Hs=class extends Ue{constructor(t=new ee,e=new as){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,s=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),sl.copy(n.boundingSphere),sl.applyMatrix4(i),sl.radius+=s,t.ray.intersectsSphere(sl)===!1)return;N0.copy(i).invert(),jh.copy(t.ray).applyMatrix4(N0);let o=s/i.getMaxScaleOnAxis(),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let g=d,x=f;g<x;g++){let m=c.getX(g);rl.fromBufferAttribute(u,m),D0(rl,m,l,i,t,e,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let g=d,x=f;g<x;g++)rl.fromBufferAttribute(u,g),D0(rl,g,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function D0(r,t,e,n,i,s,a){let o=jh.distanceSqToPoint(r);if(o<e){let l=new I;jh.closestPointToPoint(r,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var za=class extends Je{constructor(t=[],e=Ki,n,i,s,a,o,l,c,h){super(t,e,n,i,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Wn=class extends Je{constructor(t,e,n,i,s,a,o,l,c){super(t,e,n,i,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ni=class extends Je{constructor(t,e,n=ri,i,s,a,o=Ie,l=Ie,c,h=mi,u=1){if(h!==mi&&h!==vi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,i,s,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Cr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Ha=class extends ni{constructor(t,e=ri,n=Ki,i,s,a=Ie,o=Ie,l,c=mi){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,i,s,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Va=class extends Je{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},os=class r extends ee{constructor(t=1,e=1,n=1,i=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:s,depthSegments:a};let o=this;i=Math.floor(i),s=Math.floor(s),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;g("z","y","x",-1,-1,n,e,t,a,s,0),g("z","y","x",1,-1,n,e,-t,a,s,1),g("x","z","y",1,1,t,n,e,i,a,2),g("x","z","y",1,-1,t,n,-e,i,a,3),g("x","y","z",1,-1,t,e,n,i,s,4),g("x","y","z",-1,-1,t,e,-n,i,s,5),this.setIndex(l),this.setAttribute("position",new Kt(c,3)),this.setAttribute("normal",new Kt(h,3)),this.setAttribute("uv",new Kt(u,2));function g(x,m,p,y,b,w,S,M,_,v,E){let A=w/_,P=S/v,F=w/2,N=S/2,B=M/2,q=_+1,H=v+1,W=0,O=0,V=new I;for(let J=0;J<H;J++){let ot=J*P-N;for(let lt=0;lt<q;lt++){let k=lt*A-F;V[x]=k*y,V[m]=ot*b,V[p]=B,c.push(V.x,V.y,V.z),V[x]=0,V[m]=0,V[p]=M>0?1:-1,h.push(V.x,V.y,V.z),u.push(lt/_),u.push(1-J/v),W+=1}}for(let J=0;J<v;J++)for(let ot=0;ot<_;ot++){let lt=d+ot+q*J,k=d+ot+q*(J+1),D=d+(ot+1)+q*(J+1),j=d+(ot+1)+q*J;l.push(lt,k,j),l.push(k,D,j),O+=6}o.addGroup(f,O,E),f+=O,d+=W}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Ga=class r extends ee{constructor(t=1,e=1,n=4,i=8,s=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:s},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),s=Math.max(1,Math.floor(s));let a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,g=n*2+s,x=i+1,m=new I,p=new I;for(let y=0;y<=g;y++){let b=0,w=0,S=0,M=0;if(y<=n){let E=y/n,A=E*Math.PI/2;w=-h-t*Math.cos(A),S=t*Math.sin(A),M=-t*Math.cos(A),b=E*u}else if(y<=n+s){let E=(y-n)/s;w=-h+E*e,S=t,M=0,b=u+E*d}else{let E=(y-n-s)/n,A=E*Math.PI/2;w=h+t*Math.sin(A),S=t*Math.cos(A),M=t*Math.sin(A),b=u+d+E*u}let _=Math.max(0,Math.min(1,b/f)),v=0;y===0?v=-.5/i:y===g&&(v=.5/i);for(let E=0;E<=i;E++){let A=E/i,P=A*Math.PI*2,F=Math.sin(P),N=Math.cos(P);p.x=-S*N,p.y=w,p.z=S*F,o.push(p.x,p.y,p.z),m.set(-S*N,M,S*F),m.normalize(),l.push(m.x,m.y,m.z),c.push(A+v,_)}if(y>0){let E=(y-1)*x;for(let A=0;A<i;A++){let P=E+A,F=E+A+1,N=y*x+A,B=y*x+A+1;a.push(P,F,N),a.push(F,B,N)}}}this.setIndex(a),this.setAttribute("position",new Kt(o,3)),this.setAttribute("normal",new Kt(l,3)),this.setAttribute("uv",new Kt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Or=class r extends ee{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let s=[],a=[],o=[],l=[],c=new I,h=new gt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let f=n+u/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new Kt(a,3)),this.setAttribute("normal",new Kt(o,3)),this.setAttribute("uv",new Kt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ls=class r extends ee{constructor(t=1,e=1,n=1,i=32,s=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),s=Math.floor(s);let h=[],u=[],d=[],f=[],g=0,x=[],m=n/2,p=0;y(),a===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new Kt(u,3)),this.setAttribute("normal",new Kt(d,3)),this.setAttribute("uv",new Kt(f,2));function y(){let w=new I,S=new I,M=0,_=(e-t)/n;for(let v=0;v<=s;v++){let E=[],A=v/s,P=A*(e-t)+t;for(let F=0;F<=i;F++){let N=F/i,B=N*l+o,q=Math.sin(B),H=Math.cos(B);S.x=P*q,S.y=-A*n+m,S.z=P*H,u.push(S.x,S.y,S.z),w.set(q,_,H).normalize(),d.push(w.x,w.y,w.z),f.push(N,1-A),E.push(g++)}x.push(E)}for(let v=0;v<i;v++)for(let E=0;E<s;E++){let A=x[E][v],P=x[E+1][v],F=x[E+1][v+1],N=x[E][v+1];(t>0||E!==0)&&(h.push(A,P,N),M+=3),(e>0||E!==s-1)&&(h.push(P,F,N),M+=3)}c.addGroup(p,M,0),p+=M}function b(w){let S=g,M=new gt,_=new I,v=0,E=w===!0?t:e,A=w===!0?1:-1;for(let F=1;F<=i;F++)u.push(0,m*A,0),d.push(0,A,0),f.push(.5,.5),g++;let P=g;for(let F=0;F<=i;F++){let B=F/i*l+o,q=Math.cos(B),H=Math.sin(B);_.x=E*H,_.y=m*A,_.z=E*q,u.push(_.x,_.y,_.z),d.push(0,A,0),M.x=q*.5+.5,M.y=H*.5*A+.5,f.push(M.x,M.y),g++}for(let F=0;F<i;F++){let N=S+F,B=P+F;w===!0?h.push(B,B+1,N):h.push(B+1,B,N),v+=3}c.addGroup(p,v,w===!0?1:2),p+=v}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Xn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ut("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),s=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),s+=n.distanceTo(i),e.push(s),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,s=n.length,a;e?a=e:a=t*n[s-1];let o=0,l=s-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(s-1);let h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(s-1)}getTangent(t,e){let i=t-1e-4,s=t+1e-4;i<0&&(i=0),s>1&&(s=1);let a=this.getPoint(i),o=this.getPoint(s),l=e||(a.isVector2?new gt:new I);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new I,i=[],s=[],a=[],o=new I,l=new Ft;for(let f=0;f<=t;f++){let g=f/t;i[f]=this.getTangentAt(g,new I)}s[0]=new I,a[0]=new I;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],o),a[0].crossVectors(i[0],s[0]);for(let f=1;f<=t;f++){if(s[f]=s[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(Jt(i[f-1].dot(i[f]),-1,1));s[f].applyMatrix4(l.makeRotationAxis(o,g))}a[f].crossVectors(i[f],s[f])}if(e===!0){let f=Math.acos(Jt(s[0].dot(s[t]),-1,1));f/=t,i[0].dot(o.crossVectors(s[0],s[t]))>0&&(f=-f);for(let g=1;g<=t;g++)s[g].applyMatrix4(l.makeRotationAxis(i[g],f*g)),a[g].crossVectors(i[g],s[g])}return{tangents:i,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Wa=class extends Xn{constructor(t=0,e=0,n=1,i=1,s=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new gt){let n=e,i=Math.PI*2,s=this.aEndAngle-this.aStartAngle,a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(a?s=0:s=i),this.aClockwise===!0&&!a&&(s===i?s=-i:s=s-i);let o=this.aStartAngle+t*s,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Sl=class extends Wa{constructor(t,e,n,i,s,a){super(t,e,n,n,i,s,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Lu(){let r=0,t=0,e=0,n=0;function i(s,a,o,l){r=s,t=o,e=-3*s+3*a-2*o-l,n=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){i(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,u){let d=(a-s)/c-(o-s)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(s){let a=s*s,o=a*s;return r+t*s+e*a+n*o}}}var U0=new I,F0=new I,Xh=new Lu,qh=new Lu,Yh=new Lu,zi=class extends Xn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new I){let n=e,i=this.points,s=i.length,a=(s-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%s]:(F0.subVectors(i[0],i[1]).add(i[0]),c=F0);let u=i[o%s],d=i[(o+1)%s];if(this.closed||o+2<s?h=i[(o+2)%s]:(U0.subVectors(i[s-1],i[s-2]).add(i[s-1]),h=U0),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),f),x=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);x<1e-4&&(x=1),g<1e-4&&(g=x),m<1e-4&&(m=x),Xh.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,x,m),qh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,x,m),Yh.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,x,m)}else this.curveType==="catmullrom"&&(Xh.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),qh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Yh.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Xh.calc(l),qh.calc(l),Yh.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new I().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function O0(r,t,e,n,i){let s=(n-t)*.5,a=(i-e)*.5,o=r*r,l=r*o;return(2*e-2*n+s+a)*l+(-3*e+3*n-2*s-a)*o+s*r+e}function lg(r,t){let e=1-r;return e*e*t}function cg(r,t){return 2*(1-r)*r*t}function hg(r,t){return r*r*t}function Ra(r,t,e,n){return lg(r,t)+cg(r,e)+hg(r,n)}function ug(r,t){let e=1-r;return e*e*e*t}function dg(r,t){let e=1-r;return 3*e*e*r*t}function fg(r,t){return 3*(1-r)*r*r*t}function pg(r,t){return r*r*r*t}function Ca(r,t,e,n,i){return ug(r,t)+dg(r,e)+fg(r,n)+pg(r,i)}var El=class extends Xn{constructor(t=new gt,e=new gt,n=new gt,i=new gt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new gt){let n=e,i=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(Ca(t,i.x,s.x,a.x,o.x),Ca(t,i.y,s.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Tl=class extends Xn{constructor(t=new I,e=new I,n=new I,i=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new I){let n=e,i=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(Ca(t,i.x,s.x,a.x,o.x),Ca(t,i.y,s.y,a.y,o.y),Ca(t,i.z,s.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Al=class extends Xn{constructor(t=new gt,e=new gt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new gt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new gt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Rl=class extends Xn{constructor(t=new I,e=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new I){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new I){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Cl=class extends Xn{constructor(t=new gt,e=new gt,n=new gt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new gt){let n=e,i=this.v0,s=this.v1,a=this.v2;return n.set(Ra(t,i.x,s.x,a.x),Ra(t,i.y,s.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Xa=class extends Xn{constructor(t=new I,e=new I,n=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new I){let n=e,i=this.v0,s=this.v1,a=this.v2;return n.set(Ra(t,i.x,s.x,a.x),Ra(t,i.y,s.y,a.y),Ra(t,i.z,s.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Il=class extends Xn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new gt){let n=e,i=this.points,s=(i.length-1)*t,a=Math.floor(s),o=s-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(O0(o,l.x,c.x,h.x,u.x),O0(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new gt().fromArray(i))}return this}},mg=Object.freeze({__proto__:null,ArcCurve:Sl,CatmullRomCurve3:zi,CubicBezierCurve:El,CubicBezierCurve3:Tl,EllipseCurve:Wa,LineCurve:Al,LineCurve3:Rl,QuadraticBezierCurve:Cl,QuadraticBezierCurve3:Xa,SplineCurve:Il});var _i=class r extends ee{constructor(t=[new gt(0,-.5),new gt(.5,0),new gt(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=Jt(i,0,Math.PI*2);let s=[],a=[],o=[],l=[],c=[],h=1/e,u=new I,d=new gt,f=new I,g=new I,x=new I,m=0,p=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:m=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,f.x=p*1,f.y=-m,f.z=p*0,x.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:m=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),l.push(f.x,f.y,f.z),x.copy(g)}for(let y=0;y<=e;y++){let b=n+y*h*i,w=Math.sin(b),S=Math.cos(b);for(let M=0;M<=t.length-1;M++){u.x=t[M].x*w,u.y=t[M].y,u.z=t[M].x*S,a.push(u.x,u.y,u.z),d.x=y/e,d.y=M/(t.length-1),o.push(d.x,d.y);let _=l[3*M+0]*w,v=l[3*M+1],E=l[3*M+0]*S;c.push(_,v,E)}}for(let y=0;y<e;y++)for(let b=0;b<t.length-1;b++){let w=b+y*t.length,S=w,M=w+t.length,_=w+t.length+1,v=w+1;s.push(S,M,v),s.push(_,v,M)}this.setIndex(s),this.setAttribute("position",new Kt(a,3)),this.setAttribute("uv",new Kt(o,2)),this.setAttribute("normal",new Kt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.points,t.segments,t.phiStart,t.phiLength)}};var Hi=class r extends ee{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let s=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,d=e/l,f=[],g=[],x=[],m=[];for(let p=0;p<h;p++){let y=p*d-a;for(let b=0;b<c;b++){let w=b*u-s;g.push(w,-y,0),x.push(0,0,1),m.push(b/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<o;y++){let b=y+c*p,w=y+c*(p+1),S=y+1+c*(p+1),M=y+1+c*p;f.push(b,w,M),f.push(w,S,M)}this.setIndex(f),this.setAttribute("position",new Kt(g,3)),this.setAttribute("normal",new Kt(x,3)),this.setAttribute("uv",new Kt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.width,t.height,t.widthSegments,t.heightSegments)}};var qa=class r extends ee{constructor(t=1,e=32,n=16,i=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:s,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new I,d=new I,f=[],g=[],x=[],m=[];for(let p=0;p<=n;p++){let y=[],b=p/n,w=a+b*o,S=t*Math.cos(w),M=Math.sqrt(t*t-S*S),_=0;p===0&&a===0?_=.5/e:p===n&&l===Math.PI&&(_=-.5/e);for(let v=0;v<=e;v++){let E=v/e,A=i+E*s;u.x=-M*Math.cos(A),u.y=S,u.z=M*Math.sin(A),g.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),m.push(E+_,1-b),y.push(c++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<e;y++){let b=h[p][y+1],w=h[p][y],S=h[p+1][y],M=h[p+1][y+1];(p!==0||a>0)&&f.push(b,w,M),(p!==n-1||l<Math.PI)&&f.push(w,S,M)}this.setIndex(f),this.setAttribute("position",new Kt(g,3)),this.setAttribute("normal",new Kt(x,3)),this.setAttribute("uv",new Kt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Ya=class r extends ee{constructor(t=new Xa(new I(-1,-1,0),new I(-1,1,0),new I(1,1,0)),e=64,n=1,i=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:s};let a=t.computeFrenetFrames(e,s);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new I,l=new I,c=new gt,h=new I,u=[],d=[],f=[],g=[];x(),this.setIndex(g),this.setAttribute("position",new Kt(u,3)),this.setAttribute("normal",new Kt(d,3)),this.setAttribute("uv",new Kt(f,2));function x(){for(let b=0;b<e;b++)m(b);m(s===!1?e:0),y(),p()}function m(b){h=t.getPointAt(b/e,h);let w=a.normals[b],S=a.binormals[b];for(let M=0;M<=i;M++){let _=M/i*Math.PI*2,v=Math.sin(_),E=-Math.cos(_);l.x=E*w.x+v*S.x,l.y=E*w.y+v*S.y,l.z=E*w.z+v*S.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let b=1;b<=e;b++)for(let w=1;w<=i;w++){let S=(i+1)*(b-1)+(w-1),M=(i+1)*b+(w-1),_=(i+1)*b+w,v=(i+1)*(b-1)+w;g.push(S,M,v),g.push(M,_,v)}}function y(){for(let b=0;b<=e;b++)for(let w=0;w<=i;w++)c.x=b/e,c.y=w/i,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new r(new mg[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Js(r){let t={};for(let e in r){t[e]={};for(let n in r[e]){let i=r[e][n];if(B0(i))i.isRenderTargetTexture?(Ut("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(B0(i[0])){let s=[];for(let a=0,o=i.length;a<o;a++)s[a]=i[a].clone();t[e][n]=s}else t[e][n]=i.slice();else t[e][n]=i}}return t}function _n(r){let t={};for(let e=0;e<r.length;e++){let n=Js(r[e]);for(let i in n)t[i]=n[i]}return t}function B0(r){return r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)}function gg(r){let t=[];for(let e=0;e<r.length;e++)t.push(r[e].clone());return t}function Nu(r){let t=r.getRenderTarget();return t===null?r.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Qt.workingColorSpace}var Ic={clone:Js,merge:_n},_g=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,xg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,wn=class extends gn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_g,this.fragmentShader=xg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Js(t.uniforms),this.uniformsGroups=gg(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new wt().setHex(i.value);break;case"v2":this.uniforms[n].value=new gt().fromArray(i.value);break;case"v3":this.uniforms[n].value=new I().fromArray(i.value);break;case"v4":this.uniforms[n].value=new ae().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Xt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new Ft().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Pl=class extends wn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},me=class extends gn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new wt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new wt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=po,this.normalScale=new gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Vn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Sn=class extends me{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new gt(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new wt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new wt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new wt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get reflectivity(){return Jt(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(t){this.ior=(1+.4*t)/(1-.4*t)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return zn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){zn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};var Ka=class extends gn{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new wt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=po,this.normalScale=new gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Vn,this.combine=Gl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Ll=class extends gn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=bf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Nl=class extends gn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function ns(r,t){return!r||r.constructor===t?r:typeof t.BYTES_PER_ELEMENT=="number"?new t(r):Array.prototype.slice.call(r)}function Ea(r){return r!==void 0&&r.inTangents!==void 0&&r.outTangents!==void 0}function yg(r){function t(i,s){return r[i]-r[s]}let e=r.length,n=new Array(e);for(let i=0;i!==e;++i)n[i]=i;return n.sort(t),n}function k0(r,t,e){let n=r.length,i=new r.constructor(n);for(let s=0,a=0;a!==n;++s){let o=e[s]*t;for(let l=0;l!==t;++l)i[a++]=r[o+l]}return i}function vg(r,t,e,n){let i=1,s=r[0];for(;s!==void 0&&s[n]===void 0;)s=r[i++];if(s===void 0)return;let a=s[n];if(a!==void 0)if(Array.isArray(a))do a=s[n],a!==void 0&&(t.push(s.time),e.push(...a)),s=r[i++];while(s!==void 0);else if(a.toArray!==void 0)do a=s[n],a!==void 0&&(t.push(s.time),a.toArray(e,e.length)),s=r[i++];while(s!==void 0);else do a=s[n],a!==void 0&&(t.push(s.time),e.push(a)),s=r[i++];while(s!==void 0)}var xi=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];t:{e:{let a;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=e[++n],t<i)break e}a=e.length;break n}if(!(t>=s)){let o=e[1];t<o&&(n=2,s=o);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=s,s=e[--n-1],t>=s)break e}a=n,n=0;break n}break t}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let a=0;a!==i;++a)e[a]=n[s+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Dl=class extends xi{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ls,endingEnd:Ls}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,a=t+1,o=i[s],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ns:s=t,o=2*e-n;break;case Ia:s=i.length-2,o=e+i[s]-i[s+1];break;default:s=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Ns:a=t,l=2*n-e;break;case Ia:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,g=(n-e)/(i-e),x=g*g,m=x*g,p=-d*m+2*d*x-d*g,y=(1+d)*m+(-1.5-2*d)*x+(-.5+d)*g+1,b=(-1-f)*m+(1.5+f)*x+.5*g,w=f*m-f*x;for(let S=0;S!==o;++S)s[S]=p*a[h+S]+y*a[c+S]+b*a[l+S]+w*a[u+S];return s}},Za=class extends xi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),u=1-h;for(let d=0;d!==o;++d)s[d]=a[c+d]*u+a[l+d]*h;return s}},Ul=class extends xi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},Fl=class extends xi{interpolate_(t,e,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let g=(n-e)/(i-e),x=1-g;for(let m=0;m!==o;++m)s[m]=a[c+m]*x+a[l+m]*g;return s}let d=o*2,f=t-1;for(let g=0;g!==o;++g){let x=a[c+g],m=a[l+g],p=f*d+g*2,y=u[p],b=u[p+1],w=t*d+g*2,S=h[w],M=h[w+1],_=bg(n,e,y,S,i);s[g]=Ff(_,x,b,M,m)}return s}};function Ff(r,t,e,n,i){let s=1-r;return s*s*s*t+3*s*s*r*e+3*s*r*r*n+r*r*r*i}function Mg(r,t,e,n,i){let s=1-r;return 3*s*s*(e-t)+6*s*r*(n-e)+3*r*r*(i-n)}function bg(r,t,e,n,i){let s=(r-t)/(i-t);for(let a=0;a<8;a++){let o=Ff(s,t,e,n,i)-r;if(Math.abs(o)<1e-10)break;let l=Mg(s,t,e,n,i);if(Math.abs(l)<1e-10)break;s=Math.max(0,Math.min(1,s-o/l))}return s}var Rn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ns(e,this.TimeBufferType),this.values=ns(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:ns(t.times,Array),values:ns(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),Ea(t.settings)&&(n.settings={inTangents:ns(t.settings.inTangents,Array),outTangents:ns(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ul(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Za(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Dl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Fl(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ds:e=this.InterpolantFactoryMethodDiscrete;break;case Us:e=this.InterpolantFactoryMethodLinear;break;case cl:e=this.InterpolantFactoryMethodSmooth;break;case $h:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ut("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ds;case this.InterpolantFactoryMethodLinear:return Us;case this.InterpolantFactoryMethodSmooth:return cl;case this.InterpolantFactoryMethodBezier:return $h}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;Ea(this.settings)&&(z0(this.settings.inTangents,t),z0(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;Ea(this.settings)&&(H0(this.settings.inTangents,t),H0(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,s=0,a=i-1;for(;s!==i&&n[s]<t;)++s;for(;a!==-1&&n[a]>e;)--a;if(++a,s!==0||a!==i){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=n.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Vt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,s=n.length;s===0&&(Vt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==s;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Vt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Vt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&Em(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){Vt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===cl,s=t.length-1,a=1;for(let o=1;o<s;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let g=0;g!==n;++g){let x=e[u+g];if(x!==e[d+g]||x!==e[f+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++a}}if(s>0){t[a]=t[s];for(let o=s*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,Ea(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function z0(r,t){for(let e=0,n=r.length;e!==n;e+=2)r[e]+=t}function H0(r,t){for(let e=0,n=r.length;e!==n;e+=2)r[e]*=t}Rn.prototype.ValueTypeName="";Rn.prototype.TimeBufferType=Float32Array;Rn.prototype.ValueBufferType=Float32Array;Rn.prototype.DefaultInterpolation=Us;var Vi=class extends Rn{constructor(t,e,n){super(t,e,n)}};Vi.prototype.ValueTypeName="bool";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=Ds;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ja=class extends Rn{constructor(t,e,n,i){super(t,e,n,i)}};Ja.prototype.ValueTypeName="color";var Gi=class extends Rn{constructor(t,e,n,i){super(t,e,n,i)}};Gi.prototype.ValueTypeName="number";var Ol=class extends xi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)te.slerpFlat(s,0,a,c-o,a,c,l);return s}},Wi=class extends Rn{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Ol(this.times,this.values,this.getValueSize(),t)}};Wi.prototype.ValueTypeName="quaternion";Wi.prototype.InterpolantFactoryMethodSmooth=void 0;var Xi=class extends Rn{constructor(t,e,n){super(t,e,n)}};Xi.prototype.ValueTypeName="string";Xi.prototype.ValueBufferType=Array;Xi.prototype.DefaultInterpolation=Ds;Xi.prototype.InterpolantFactoryMethodLinear=void 0;Xi.prototype.InterpolantFactoryMethodSmooth=void 0;var cs=class extends Rn{constructor(t,e,n,i){super(t,e,n,i)}};cs.prototype.ValueTypeName="vector";var Vs=class{constructor(t="",e=-1,n=[],i=Rc){this.name=t,this.tracks=n,this.duration=e,this.blendMode=i,this.uuid=Mi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],n=t.tracks,i=1/(t.fps||1);for(let a=0,o=n.length;a!==o;++a)e.push(Sg(n[a]).scale(i));let s=new this(t.name,t.duration,e,t.blendMode);return s.uuid=t.uuid,s.userData=JSON.parse(t.userData||"{}"),s}static toJSON(t){let e=[],n=t.tracks,i={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let s=0,a=n.length;s!==a;++s)e.push(Rn.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(t,e,n,i){let s=e.length,a=[];for(let o=0;o<s;o++){let l=[],c=[];l.push((o+s-1)%s,o,(o+1)%s),c.push(0,1,0);let h=yg(l);l=k0(l,1,h),c=k0(c,1,h),!i&&l[0]===0&&(l.push(s),c.push(c[0])),a.push(new Gi(".morphTargetInfluences["+e[o].name+"]",l,c).scale(1/n))}return new this(t,-1,a)}static findByName(t,e){let n=t;if(!Array.isArray(t)){let i=t;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===e)return n[i];return null}static CreateClipsFromMorphTargetSequences(t,e,n){let i={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,l=t.length;o<l;o++){let c=t[o],h=c.name.match(s);if(h&&h.length>1){let u=h[1],d=i[u];d||(i[u]=d=[]),d.push(c)}}let a=[];for(let o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],e,n));return a}resetDuration(){let t=this.tracks,e=0;for(let n=0,i=t.length;n!==i;++n){let s=this.tracks[n];e=Math.max(e,s.times[s.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let n=0;n<this.tracks.length;n++)t.push(this.tracks[n].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};function wg(r){switch(r.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Gi;case"vector":case"vector2":case"vector3":case"vector4":return cs;case"color":return Ja;case"quaternion":return Wi;case"bool":case"boolean":return Vi;case"string":return Xi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+r)}function Sg(r){if(r.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=wg(r.type);if(r.times===void 0){let n=[],i=[];vg(r.keys,n,i,"value"),r.times=n,r.values=i}let e;return t.parse!==void 0?e=t.parse(r):e=new t(r.name,r.times,r.values,r.interpolation),Ea(r.settings)&&(e.settings={inTangents:ns(r.settings.inTangents,Float32Array),outTangents:ns(r.settings.outTangents,Float32Array)}),e}var pi={enabled:!1,files:{},add:function(r,t){this.enabled!==!1&&(V0(r)||(this.files[r]=t))},get:function(r){if(this.enabled!==!1&&!V0(r))return this.files[r]},remove:function(r){delete this.files[r]},clear:function(){this.files={}}};function V0(r){try{let t=r.slice(r.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var Br=class{constructor(t,e,n){let i=this,s=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,s===!1&&i.onStart!==void 0&&i.onStart(h,a,o),s=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Of=new Br,ii=class{constructor(t){this.manager=t!==void 0?t:Of,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};ii.DEFAULT_MATERIAL_NAME="__DEFAULT";var Fi={},Qh=class extends Error{constructor(t,e){super(t),this.response=e}},Gs=class extends ii{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=pi.get(`file:${t}`);if(s!==void 0){this.manager.itemStart(t),setTimeout(()=>{e&&e(s),this.manager.itemEnd(t)},0);return}if(Fi[t]!==void 0){Fi[t].push({onLoad:e,onProgress:n,onError:i});return}Fi[t]=[],Fi[t].push({onLoad:e,onProgress:n,onError:i});let a=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Ut("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Fi[t],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,g=f!==0,x=0,m=new ReadableStream({start(p){y();function y(){u.read().then(({done:b,value:w})=>{if(b)p.close();else{x+=w.byteLength;let S=new ProgressEvent("progress",{lengthComputable:g,loaded:x,total:f});for(let M=0,_=h.length;M<_;M++){let v=h[M];v.onProgress&&v.onProgress(S)}p.enqueue(w),y()}},b=>{p.error(b)})}}});return new Response(m)}else throw new Qh(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(g=>f.decode(g))}}}).then(c=>{pi.add(`file:${t}`,c);let h=Fi[t];delete Fi[t];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=Fi[t];if(h===void 0)throw this.manager.itemError(t),c;delete Fi[t];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Mr=new WeakMap,Bl=class extends ii{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=this,a=pi.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)s.manager.itemStart(t),setTimeout(function(){e&&e(a),s.manager.itemEnd(t)},0);else{let u=Mr.get(a);u===void 0&&(u=[],Mr.set(a,u)),u.push({onLoad:e,onError:i})}return a}let o=Ar("img");function l(){h(),e&&e(this);let u=Mr.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}Mr.delete(this),s.manager.itemEnd(t)}function c(u){h(),i&&i(u),pi.remove(`image:${t}`);let d=Mr.get(this)||[];for(let f=0;f<d.length;f++){let g=d[f];g.onError&&g.onError(u)}Mr.delete(this),s.manager.itemError(t),s.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),pi.add(`image:${t}`,o),s.manager.itemStart(t),o.fetchPriority=this.priority,o.src=t,o}};var $a=class extends ii{constructor(t){super(t)}load(t,e,n,i){let s=this,a=new rs,o=new Gs(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(s.withCredentials),o.load(t,function(l){let c;try{c=s.parse(l)}catch(h){i!==void 0?i(h):Vt(h);return}s._applyTexData(a,c),e&&e(a,c)},n,i),a}createDataTexture(t){let e=new rs;return this._applyTexData(e,this.parse(t)),e}_applyTexData(t,e){e.image!==void 0?t.image=e.image:e.data!==void 0&&(t.image.width=e.width,t.image.height=e.height,t.image.data=e.data),t.wrapS=e.wrapS!==void 0?e.wrapS:mn,t.wrapT=e.wrapT!==void 0?e.wrapT:mn,t.magFilter=e.magFilter!==void 0?e.magFilter:Le,t.minFilter=e.minFilter!==void 0?e.minFilter:Le,t.anisotropy=e.anisotropy!==void 0?e.anisotropy:1,e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.mipmaps!==void 0&&(t.mipmaps=e.mipmaps,t.minFilter=si),e.mipmapCount===1&&(t.minFilter=Le),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),t.needsUpdate=!0}},hs=class extends ii{constructor(t){super(t)}load(t,e,n,i){let s=new Je,a=new Bl(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){s.image=o,s.needsUpdate=!0,e!==void 0&&e(s)},n,i),s}},kr=class extends Ue{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new wt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}};var Kh=new Ft,G0=new I,W0=new I,zr=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new gt(512,512),this.mapType=Cn,this.map=null,this.mapPass=null,this.matrix=new Ft,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new gi,this._frameExtents=new gt(1,1),this._viewportCount=1,this._viewports=[new ae(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;G0.setFromMatrixPosition(t.matrixWorld),e.position.copy(G0),W0.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(W0),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){Kh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Kh,t.coordinateSystem,t.reversedDepth);let s=this._frameExtents,a=i?i.z/s.x:1,o=i?i.w/s.y:1,l=i?i.x/s.x:0,c=i?i.y/s.y:0;t.coordinateSystem===Tr||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Kh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},al=new I,ol=new te,fi=new I,ja=class extends Ue{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ft,this.projectionMatrix=new Ft,this.projectionMatrixInverse=new Ft,this.coordinateSystem=kn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(al,ol,fi),fi.x===1&&fi.y===1&&fi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(al,ol,fi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let i=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(al,ol,fi),fi.x===1&&fi.y===1&&fi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(al,ol,fi.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}},es=new I,X0=new gt,q0=new gt,Ze=class extends ja{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Fs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Ta*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Fs*2*Math.atan(Math.tan(Ta*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){es.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(es.x,es.y).multiplyScalar(-t/es.z),es.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(es.x,es.y).multiplyScalar(-t/es.z)}getViewSize(t,e){return this.getViewBounds(t,X0,q0),e.subVectors(q0,X0)}setViewOffset(t,e,n,i,s,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Ta*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,s=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},tu=class extends zr{constructor(){super(new Ze(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=Fs*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,s=t.distance||e.far;(n!==e.fov||i!==e.aspect||s!==e.far)&&(e.fov=n,e.aspect=i,e.far=s,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},Ws=class extends kr{constructor(t,e,n=0,i=Math.PI/3,s=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ue.DEFAULT_UP),this.updateMatrix(),this.target=new Ue,this.distance=n,this.angle=i,this.penumbra=s,this.decay=a,this.map=null,this.shadow=new tu}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},eu=class extends zr{constructor(){super(new Ze(90,1,.5,500)),this.isPointLightShadow=!0}},Qa=class extends kr{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new eu}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},qi=class extends ja{constructor(t=-1,e=1,n=1,i=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},nu=class extends zr{constructor(){super(new qi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},us=class extends kr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ue.DEFAULT_UP),this.updateMatrix(),this.target=new Ue,this.shadow=new nu}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Yi=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}};var Zh=new WeakMap,to=class extends ii{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Ut("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Ut("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=this,a=pi.get(`image-bitmap:${t}`);if(a!==void 0){if(s.manager.itemStart(t),a.then){a.then(c=>{Zh.has(a)===!0?(i&&i(Zh.get(a)),s.manager.itemError(t),s.manager.itemEnd(t)):(e&&e(c),s.manager.itemEnd(t))});return}setTimeout(function(){e&&e(a),s.manager.itemEnd(t)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(t,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},s.options,{colorSpaceConversion:"none"}))}).then(function(c){return pi.add(`image-bitmap:${t}`,c),e&&e(c),s.manager.itemEnd(t),c}).catch(function(c){i&&i(c),Zh.set(l,c),pi.remove(`image-bitmap:${t}`),s.manager.itemError(t),s.manager.itemEnd(t)});pi.add(`image-bitmap:${t}`,l),s.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var br=-90,wr=1,Hr=class extends Ue{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Ze(br,wr,t,e);i.layers=this.layers,this.add(i);let s=new Ze(br,wr,t,e);s.layers=this.layers,this.add(s);let a=new Ze(br,wr,t,e);a.layers=this.layers,this.add(a);let o=new Ze(br,wr,t,e);o.layers=this.layers,this.add(o);let l=new Ze(br,wr,t,e);l.layers=this.layers,this.add(l);let c=new Ze(br,wr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,s,a,o,l]=e;for(let c of e)this.remove(c);if(t===kn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Tr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,s),t.setRenderTarget(n,1,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},kl=class extends Ze{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var zl=class{constructor(t,e,n){this.binding=t,this.valueSize=n;let i,s,a;switch(e){case"quaternion":i=this._slerp,s=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,s=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,s=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=s,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){let n=this.buffer,i=this.valueSize,s=t*i+i,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==i;++o)n[s+o]=n[o];a=e}else{a+=e;let o=e/a;this._mixBufferRegion(n,s,0,o,i)}this.cumulativeWeight=a}accumulateAdditive(t){let e=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,i,0,t,n),this.cumulativeWeightAdditive+=t}apply(t){let e=this.valueSize,n=this.buffer,i=t*e+e,s=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){let l=e*this._origIndex;this._mixBufferRegion(n,i,l,1-s,e)}a>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*e,1,e);for(let l=e,c=e+e;l!==c;++l)if(n[l]!==n[l+e]){o.setValue(n,i);break}}saveOriginalState(){let t=this.binding,e=this.buffer,n=this.valueSize,i=n*this._origIndex;t.getValue(e,i);for(let s=n,a=i;s!==a;++s)e[s]=e[i+s%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){let t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let n=t;n<e;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[e+n]=this.buffer[t+n]}_select(t,e,n,i,s){if(i>=.5)for(let a=0;a!==s;++a)t[e+a]=t[n+a]}_slerp(t,e,n,i){te.slerpFlat(t,e,t,e,t,n,i)}_slerpAdditive(t,e,n,i,s){let a=this._workIndex*s;te.multiplyQuaternionsFlat(t,a,t,e,t,n),te.slerpFlat(t,e,t,e,t,a,i)}_lerp(t,e,n,i,s){let a=1-i;for(let o=0;o!==s;++o){let l=e+o;t[l]=t[l]*a+t[n+o]*i}}_lerpAdditive(t,e,n,i,s){for(let a=0;a!==s;++a){let o=e+a;t[o]=t[o]+t[n+a]*i}}},Du="\\[\\]\\.:\\/",Eg=new RegExp("["+Du+"]","g"),Uu="[^"+Du+"]",Tg="[^"+Du.replace("\\.","")+"]",Ag=/((?:WC+[\/:])*)/.source.replace("WC",Uu),Rg=/(WCOD+)?/.source.replace("WCOD",Tg),Cg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Uu),Ig=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Uu),Pg=new RegExp("^"+Ag+Rg+Cg+Ig+"$"),Lg=["material","materials","bones","map"],ll=["__proto__","constructor","prototype"],iu=class{constructor(t,e,n){let i=n||Se.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Se=class r{constructor(t,e,n){this.path=e,this.parsedPath=n||r.parseTrackName(e),this.node=r.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new r.Composite(t,e,n):new r(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Eg,"")}static parseTrackName(t){let e=Pg.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);Lg.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,s=e.propertyIndex;if(t||(t=r.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ut("PropertyBinding: No target node found for track: "+this.path+".");return}if(ll.includes(n)||ll.includes(e.objectIndex)||ll.includes(i)||ll.includes(s)){Vt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Vt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Vt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Vt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Vt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Vt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Vt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Vt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;Vt("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){Vt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Vt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}if(a[s]===void 0){Vt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Se.Composite=iu;Se.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Se.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Se.prototype.GetterByBindingType=[Se.prototype._getValue_direct,Se.prototype._getValue_array,Se.prototype._getValue_arrayElement,Se.prototype._getValue_toArray];Se.prototype.SetterByBindingTypeAndVersioning=[[Se.prototype._setValue_direct,Se.prototype._setValue_direct_setNeedsUpdate,Se.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Se.prototype._setValue_array,Se.prototype._setValue_array_setNeedsUpdate,Se.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Se.prototype._setValue_arrayElement,Se.prototype._setValue_arrayElement_setNeedsUpdate,Se.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Se.prototype._setValue_fromArray,Se.prototype._setValue_fromArray_setNeedsUpdate,Se.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Hl=class{constructor(t,e,n=null,i=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=n,this.blendMode=i;let s=e.tracks,a=s.length,o=new Array(a),l={endingStart:Ls,endingEnd:Ls};for(let c=0;c!==a;++c){let h=s[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=yf,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,n=!1){if(t.fadeOut(e),this.fadeIn(e),n===!0){let i=this._clip.duration,s=t._clip.duration,a=s/i,o=i/s;t._restoreTimeScale=t.timeScale,this._restoreTimeScale=this.timeScale,t.warp(1,a,e),this.warp(o,1,e)}return this}crossFadeTo(t,e,n=!1){return t.crossFadeFrom(this,e,n)}stopFading(){let t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,n){let i=this._mixer,s=i.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=s,l[1]=s+n,c[0]=t/a,c[1]=e/a,this}stopWarping(){let t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,n,i){if(!this.enabled){this._updateWeight(t);return}let s=this._startTime;if(s!==null){let l=(t-s)*n;l<0||n===0?e=0:(this._startTime=null,e=n*l)}e*=this._updateTimeScale(t);let a=this._updateTime(e),o=this._updateWeight(t);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Mf:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case Rc:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulate(i,o)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(e===0?this.paused=!0:(this._restoreTimeScale!==null&&(e=this._restoreTimeScale),this.timeScale=e),this.stopWarping())}}return this._effectiveTimeScale=e,e}_updateTime(t){let e=this._clip.duration,n=this.loop,i=this.time+t,s=this._loopCount,a=n===vf;if(t===0)return s===-1?i:a&&(s&1)===1?e-i:i;if(n===xf){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(i>=e)i=e;else if(i<0)i=0;else{this.time=i;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(s===-1&&(t>=0?(s=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),i>=e||i<0){let o=Math.floor(i/e);i-=e*o,s+=Math.abs(o);let l=this.repetitions-s;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=t>0?e:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(l===1){let c=t<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=s,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this._loopCount=s,this.time=i;if(a&&(s&1)===1)return e-i}return i}_setEndings(t,e,n){let i=this._interpolantSettings,s=i.endingStart,a=i.endingEnd;if(n?(i.endingStart=Ns,i.endingEnd=Ns):(t?i.endingStart=this.zeroSlopeAtStart?Ns:Ls:i.endingStart=Ia,e?i.endingEnd=this.zeroSlopeAtEnd?Ns:Ls:i.endingEnd=Ia),i.endingStart!==s||i.endingEnd!==a){let o=this._interpolants;for(let l=0,c=o.length;l!==c;++l)o[l]._cachedIndex=0}}_scheduleFading(t,e,n){let i=this._mixer,s=i.time,a=this._weightInterpolant;a===null&&(a=i._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=s,l[0]=e,o[1]=s+t,l[1]=n,this}},Ng=new Float32Array(1),eo=class extends ei{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(t,e){let n=t._localRoot||this._root,i=t._clip.tracks,s=i.length,a=t._propertyBindings,o=t._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c.get(l);h===void 0&&(h=new Map,c.set(l,h));for(let u=0;u!==s;++u){let d=i[u],f=d.name,g=h.get(f);if(g!==void 0)++g.referenceCount,a[u]=g;else{if(g=a[u],g!==void 0){g._cacheIndex===null&&(++g.referenceCount,this._addInactiveBinding(g,l,f));continue}let x=e&&e._propertyBindings[u].binding.parsedPath;g=new zl(Se.create(n,f,x),d.ValueTypeName,d.getValueSize()),++g.referenceCount,this._addInactiveBinding(g,l,f),a[u]=g}o[u].resultBuffer=g.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){let n=(t._localRoot||this._root).uuid,i=t._clip.uuid,s=this._actionsByClip.get(i);this._bindAction(t,s&&s.knownActions[0]),this._addInactiveAction(t,i,n)}let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip=new Map,this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName=new Map,this._controlInterpolants=[],this._nActiveControlInterpolants=0;let t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){let e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,n){let i=this._actions,s=this._actionsByClip,a=s.get(e);if(a===void 0)a={knownActions:[t],actionByRoot:new Map},t._byClipCacheIndex=0,s.set(e,a);else{let o=a.knownActions;t._byClipCacheIndex=o.length,o.push(t)}t._cacheIndex=i.length,i.push(t),a.actionByRoot.set(n,t)}_removeInactiveAction(t){let e=this._actions,n=e[e.length-1],i=t._cacheIndex;n._cacheIndex=i,e[i]=n,e.pop(),t._cacheIndex=null;let s=t._clip.uuid,a=this._actionsByClip,o=a.get(s),l=o.knownActions,c=l[l.length-1],h=t._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),t._byClipCacheIndex=null;let u=o.actionByRoot,d=(t._localRoot||this._root).uuid;u.delete(d),l.length===0&&a.delete(s),this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(t){let e=this._actions,n=t._cacheIndex,i=this._nActiveActions++,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_takeBackAction(t){let e=this._actions,n=t._cacheIndex,i=--this._nActiveActions,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_addInactiveBinding(t,e,n){let i=this._bindingsByRootAndName,s=this._bindings,a=i.get(e);a===void 0&&(a=new Map,i.set(e,a)),a.set(n,t),t._cacheIndex=s.length,s.push(t)}_removeInactiveBinding(t){let e=this._bindings,n=t.binding,i=n.rootNode.uuid,s=n.path,a=this._bindingsByRootAndName,o=a.get(i),l=e[e.length-1],c=t._cacheIndex;l._cacheIndex=c,e[c]=l,e.pop(),o.delete(s),o.size===0&&a.delete(i)}_lendBinding(t){let e=this._bindings,n=t._cacheIndex,i=this._nActiveBindings++,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_takeBackBinding(t){let e=this._bindings,n=t._cacheIndex,i=--this._nActiveBindings,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_lendControlInterpolant(){let t=this._controlInterpolants,e=this._nActiveControlInterpolants++,n=t[e];return n===void 0&&(n=new Za(new Float32Array(2),new Float32Array(2),1,Ng),n.__cacheIndex=e,t[e]=n),n}_takeBackControlInterpolant(t){let e=this._controlInterpolants,n=t.__cacheIndex,i=--this._nActiveControlInterpolants,s=e[i];t.__cacheIndex=i,e[i]=t,s.__cacheIndex=n,e[n]=s}clipAction(t,e,n){let i=e||this._root,s=i.uuid,a=typeof t=="string"?Vs.findByName(i,t):t,o=a!==null?a.uuid:t,l=this._actionsByClip.get(o),c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=Rc),l!==void 0){let u=l.actionByRoot.get(s);if(u!==void 0&&u.blendMode===n)return u;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new Hl(this,a,e,n);return this._bindAction(h,c),this._addInactiveAction(h,o,s),h}existingAction(t,e){let n=e||this._root,i=n.uuid,s=typeof t=="string"?Vs.findByName(n,t):t,a=s?s.uuid:t,o=this._actionsByClip.get(a);return o!==void 0&&o.actionByRoot.get(i)||null}stopAllAction(){let t=this._actions,e=this._nActiveActions;for(let n=e-1;n>=0;--n)t[n].stop();return this}update(t){t*=this.timeScale;let e=this._actions,n=this._nActiveActions,i=this.time+=t,s=Math.sign(t),a=this._accuIndex^=1;for(let c=0;c!==n;++c)e[c]._update(i,t,s,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0,this._actions[e]._loopCount=-1;return this.update(t)}getRoot(){return this._root}uncacheClip(t){let e=this._actions,n=t.uuid,i=this._actionsByClip,s=i.get(n);if(s!==void 0){let a=s.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,u=e[e.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,e[h]=u,e.pop(),this._removeInactiveBindingsForAction(c)}i.delete(n)}}uncacheRoot(t){let e=t.uuid,n=this._actionsByClip;for(let a of n.values()){let o=a.actionByRoot.get(e);o!==void 0&&(this._deactivateAction(o),this._removeInactiveAction(o))}let i=this._bindingsByRootAndName,s=i.get(e);if(s!==void 0)for(let a of s.values())a.restoreOriginalState(),this._removeInactiveBinding(a)}uncacheAction(t,e){let n=this.existingAction(t,e);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var Hu=class Hu{constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let s=this.elements;return s[0]=t,s[2]=e,s[1]=n,s[3]=i,this}};Hu.prototype.isMatrix2=!0;var su=Hu;var Oi=Dg();function Dg(){let r=new ArrayBuffer(4),t=new Float32Array(r),e=new Uint32Array(r),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,i[l]=-c-1,i[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,i[l]=13,i[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}let s=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,s[l]=c|h}for(let l=1024;l<2048;++l)s[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:i,mantissaTable:s,exponentTable:a,offsetTable:o}}function Ug(r){Math.abs(r)>65504&&Ut("DataUtils.toHalfFloat(): Value out of range."),r=Jt(r,-65504,65504),Oi.floatView[0]=r;let t=Oi.uint32View[0],e=t>>23&511;return Oi.baseTable[e]+((t&8388607)>>Oi.shiftTable[e])}function Fg(r){let t=r>>10;return Oi.uint32View[0]=Oi.mantissaTable[Oi.offsetTable[t]+(r&1023)]+Oi.exponentTable[t],Oi.floatView[0]}var ds=class{static toHalfFloat(t){return Ug(t)}static fromHalfFloat(t){return Fg(t)}};function Fu(r,t,e,n){let i=Og(n);switch(e){case Mu:return r*t;case Kl:return r*t/i.components*i.byteLength;case Zl:return r*t/i.components*i.byteLength;case ps:return r*t*2/i.components*i.byteLength;case Jl:return r*t*2/i.components*i.byteLength;case bu:return r*t*3/i.components*i.byteLength;case Yn:return r*t*4/i.components*i.byteLength;case $l:return r*t*4/i.components*i.byteLength;case ao:case oo:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case lo:case co:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case Ql:case ec:return Math.max(r,16)*Math.max(t,8)/4;case jl:case tc:return Math.max(r,8)*Math.max(t,8)/2;case nc:case ic:case rc:case ac:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case sc:case ho:case oc:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case lc:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case cc:return Math.floor((r+4)/5)*Math.floor((t+3)/4)*16;case hc:return Math.floor((r+4)/5)*Math.floor((t+4)/5)*16;case uc:return Math.floor((r+5)/6)*Math.floor((t+4)/5)*16;case dc:return Math.floor((r+5)/6)*Math.floor((t+5)/6)*16;case fc:return Math.floor((r+7)/8)*Math.floor((t+4)/5)*16;case pc:return Math.floor((r+7)/8)*Math.floor((t+5)/6)*16;case mc:return Math.floor((r+7)/8)*Math.floor((t+7)/8)*16;case gc:return Math.floor((r+9)/10)*Math.floor((t+4)/5)*16;case _c:return Math.floor((r+9)/10)*Math.floor((t+5)/6)*16;case xc:return Math.floor((r+9)/10)*Math.floor((t+7)/8)*16;case yc:return Math.floor((r+9)/10)*Math.floor((t+9)/10)*16;case vc:return Math.floor((r+11)/12)*Math.floor((t+9)/10)*16;case Mc:return Math.floor((r+11)/12)*Math.floor((t+11)/12)*16;case bc:case wc:case Sc:return Math.ceil(r/4)*Math.ceil(t/4)*16;case Ec:case Tc:return Math.ceil(r/4)*Math.ceil(t/4)*8;case uo:case Ac:return Math.ceil(r/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Og(r){switch(r){case Cn:case _u:return{byteLength:1,components:1};case Xr:case xu:case ln:return{byteLength:2,components:1};case ql:case Yl:return{byteLength:2,components:4};case ri:case Xl:case sn:return{byteLength:4,components:1};case yu:case vu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${r}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ut("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function rp(){let r=null,t=!1,e=null,n=null;function i(s,a){n=r.requestAnimationFrame(i),e(s,a)}return{start:function(){t!==!0&&e!==null&&r!==null&&(n=r.requestAnimationFrame(i),t=!0)},stop:function(){r!==null&&r.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){r=s}}}function kg(r){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,d=h.byteLength,f=r.createBuffer();r.bindBuffer(c,f),r.bufferData(c,h,u),l.onUploadCallback();let g;if(h instanceof Float32Array)g=r.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=r.HALF_FLOAT;else if(h instanceof Uint16Array)g=r.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=r.SHORT;else if(h instanceof Uint32Array)g=r.UNSIGNED_INT;else if(h instanceof Int32Array)g=r.INT;else if(h instanceof Int8Array)g=r.BYTE;else if(h instanceof Uint8Array)g=r.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){let u=c.array,d=c.updateRanges;if(r.bindBuffer(h,l),d.length===0)r.bufferSubData(h,0,u);else{d.sort(i);let f=0;for(let g=1;g<d.length;g++){let x=d[f],m=d[g];m.start<=x.start+x.count+1?x.count=Math.max(x.count,m.start+m.count-x.start):(++f,d[f]=m)}d.length=f+1;for(let g=0,x=d.length;g<x;g++){let m=d[g];r.bufferSubData(h,m.start*u.BYTES_PER_ELEMENT,u,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(l,c){return l.start-c.start}function s(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(r.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:s,remove:a,update:o}}var zg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Hg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Vg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Gg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Wg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Xg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,qg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Yg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Kg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Zg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Jg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,$g=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,jg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Qg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,t1=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,e1=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,n1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,i1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,s1=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,r1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,a1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,o1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,l1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,c1=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,h1=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,u1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,d1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,f1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,p1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,m1="gl_FragColor = linearToOutputTexel( gl_FragColor );",g1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,_1=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,x1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,y1=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,v1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,M1=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,b1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,w1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,S1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,E1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,T1=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,A1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,R1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,C1=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,I1=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,P1=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,L1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,N1=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,D1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,U1=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,F1=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,O1=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,B1=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,k1=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,z1=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,H1=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,V1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,G1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,W1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,X1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,q1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Y1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,K1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Z1=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,J1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,$1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,j1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Q1=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,t_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,e_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,n_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,i_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,s_=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,r_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,a_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,o_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,l_=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,c_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,h_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,u_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,d_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,f_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,p_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,m_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,g_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,__=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,x_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,y_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,v_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,M_=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,b_=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,w_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,S_=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,E_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,T_=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,A_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,R_=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,C_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,I_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,P_=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,L_=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,N_=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,D_=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,U_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,F_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,O_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,B_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,k_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,z_=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,H_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,V_=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,G_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,W_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,X_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,q_=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Y_=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,K_=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Z_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,J_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$_=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,j_=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Q_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,tx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ex=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,nx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ix=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,sx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,ax=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ox=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,hx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ux=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,dx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fx=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,px=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,mx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gx=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,_x=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,xx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Gt={alphahash_fragment:zg,alphahash_pars_fragment:Hg,alphamap_fragment:Vg,alphamap_pars_fragment:Gg,alphatest_fragment:Wg,alphatest_pars_fragment:Xg,aomap_fragment:qg,aomap_pars_fragment:Yg,batching_pars_vertex:Kg,batching_vertex:Zg,begin_vertex:Jg,beginnormal_vertex:$g,bsdfs:jg,iridescence_fragment:Qg,bumpmap_pars_fragment:t1,clipping_planes_fragment:e1,clipping_planes_pars_fragment:n1,clipping_planes_pars_vertex:i1,clipping_planes_vertex:s1,color_fragment:r1,color_pars_fragment:a1,color_pars_vertex:o1,color_vertex:l1,common:c1,defaultnormal_vertex:h1,displacementmap_pars_vertex:u1,displacementmap_vertex:d1,emissivemap_fragment:f1,emissivemap_pars_fragment:p1,colorspace_fragment:m1,colorspace_pars_fragment:g1,envmap_fragment:_1,envmap_common_pars_fragment:x1,envmap_pars_fragment:y1,envmap_pars_vertex:v1,envmap_physical_pars_fragment:P1,envmap_vertex:M1,fog_vertex:b1,fog_pars_vertex:w1,fog_fragment:S1,fog_pars_fragment:E1,gradientmap_pars_fragment:T1,lightmap_pars_fragment:A1,lights_lambert_fragment:R1,lights_lambert_pars_fragment:C1,lights_pars_begin:I1,lights_toon_fragment:L1,lights_toon_pars_fragment:N1,lights_phong_fragment:D1,lights_phong_pars_fragment:U1,lights_physical_fragment:F1,lights_physical_pars_fragment:O1,lights_fragment_begin:B1,lights_fragment_maps:k1,lights_fragment_end:z1,lightprobes_pars_fragment:H1,logdepthbuf_fragment:V1,logdepthbuf_pars_fragment:G1,logdepthbuf_pars_vertex:W1,logdepthbuf_vertex:X1,map_fragment:q1,map_pars_fragment:Y1,map_particle_fragment:K1,map_particle_pars_fragment:Z1,metalnessmap_fragment:J1,metalnessmap_pars_fragment:$1,morphinstance_vertex:j1,morphcolor_vertex:Q1,morphnormal_vertex:t_,morphtarget_pars_vertex:e_,morphtarget_vertex:n_,normal_fragment_begin:i_,normal_fragment_maps:s_,normal_pars_fragment:r_,normal_pars_vertex:a_,normal_vertex:o_,normalmap_pars_fragment:l_,clearcoat_normal_fragment_begin:c_,clearcoat_normal_fragment_maps:h_,clearcoat_pars_fragment:u_,iridescence_pars_fragment:d_,opaque_fragment:f_,packing:p_,premultiplied_alpha_fragment:m_,project_vertex:g_,dithering_fragment:__,dithering_pars_fragment:x_,roughnessmap_fragment:y_,roughnessmap_pars_fragment:v_,shadowmap_pars_fragment:M_,shadowmap_pars_vertex:b_,shadowmap_vertex:w_,shadowmask_pars_fragment:S_,skinbase_vertex:E_,skinning_pars_vertex:T_,skinning_vertex:A_,skinnormal_vertex:R_,specularmap_fragment:C_,specularmap_pars_fragment:I_,tonemapping_fragment:P_,tonemapping_pars_fragment:L_,transmission_fragment:N_,transmission_pars_fragment:D_,uv_pars_fragment:U_,uv_pars_vertex:F_,uv_vertex:O_,worldpos_vertex:B_,background_vert:k_,background_frag:z_,backgroundCube_vert:H_,backgroundCube_frag:V_,cube_vert:G_,cube_frag:W_,depth_vert:X_,depth_frag:q_,distance_vert:Y_,distance_frag:K_,equirect_vert:Z_,equirect_frag:J_,linedashed_vert:$_,linedashed_frag:j_,meshbasic_vert:Q_,meshbasic_frag:tx,meshlambert_vert:ex,meshlambert_frag:nx,meshmatcap_vert:ix,meshmatcap_frag:sx,meshnormal_vert:rx,meshnormal_frag:ax,meshphong_vert:ox,meshphong_frag:lx,meshphysical_vert:cx,meshphysical_frag:hx,meshtoon_vert:ux,meshtoon_frag:dx,points_vert:fx,points_frag:px,shadow_vert:mx,shadow_frag:gx,sprite_vert:_x,sprite_frag:xx},xo=class extends Mn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new za(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new os(5,5,5),s=new wn({name:"CubemapFromEquirect",uniforms:Js(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:on,blending:qs});s.uniforms.tEquirect.value=e;let a=new Zt(i,s),o=e.minFilter;return e.minFilter===si&&(e.minFilter=Le),new Hr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let s=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(s)}},Nc=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Hr(1,10,null),this._boxMesh=new Zt(new os(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Ki||t.mapping===fs?(this._cubemapMaterial===null&&(this._cubemapMaterial=kf(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Bf(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let i=this._boxMesh,s=this._cubeCamera;i.material=n,s.renderTarget=t,s.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),s.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=kf(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Bf(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Dc(r,t,e){return new xo(r,{minFilter:si,generateMipmaps:t,type:ln,colorSpace:an,depthBuffer:e})}function Zr(r,t,e){return new wn({name:r,uniforms:t,vertexShader:Gt.cube_vert,fragmentShader:e,side:on,blending:qs,depthTest:!1,depthWrite:!1})}function Bf(r){return Zr(r+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function kf(r){return Zr(r+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var yx=256,zf=256,vx=512,Wu=class{constructor(t){this._cubeMapGenerator=new Nc(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let i=e*9-1,s=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,a=Math.min(Math.max(mo(6/s),16),yx),o=Math.min(2*a,zf),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(s*s-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Dc(a,!1,!1),n.texture.minFilter=Le);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Mx());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,i=t.mapping===Ki||t.mapping===fs?e[0].width||e[0].image.width:e.width/8,s=Math.min(Math.max(mo(i),zf),vx);return this._sourceTarget!==null&&this._sourceTarget.width!==s&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Dc(s,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Mx(){return Zr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var St={common:{diffuse:{value:new wt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xt}},envmap:{envMap:{value:null},envMapRotation:{value:new Xt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xt},normalScale:{value:new gt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new wt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new wt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0},uvTransform:{value:new Xt}},sprite:{diffuse:{value:new wt(16777215)},opacity:{value:1},center:{value:new gt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}}},wi={basic:{uniforms:_n([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.fog]),vertexShader:Gt.meshbasic_vert,fragmentShader:Gt.meshbasic_frag},lambert:{uniforms:_n([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new wt(0)},envMapIntensity:{value:1}}]),vertexShader:Gt.meshlambert_vert,fragmentShader:Gt.meshlambert_frag},phong:{uniforms:_n([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new wt(0)},specular:{value:new wt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Gt.meshphong_vert,fragmentShader:Gt.meshphong_frag},standard:{uniforms:_n([St.common,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.roughnessmap,St.metalnessmap,St.fog,St.lights,{emissive:{value:new wt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Gt.meshphysical_vert,fragmentShader:Gt.meshphysical_frag},toon:{uniforms:_n([St.common,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.gradientmap,St.fog,St.lights,{emissive:{value:new wt(0)}}]),vertexShader:Gt.meshtoon_vert,fragmentShader:Gt.meshtoon_frag},matcap:{uniforms:_n([St.common,St.bumpmap,St.normalmap,St.displacementmap,St.fog,{matcap:{value:null}}]),vertexShader:Gt.meshmatcap_vert,fragmentShader:Gt.meshmatcap_frag},points:{uniforms:_n([St.points,St.fog]),vertexShader:Gt.points_vert,fragmentShader:Gt.points_frag},dashed:{uniforms:_n([St.common,St.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Gt.linedashed_vert,fragmentShader:Gt.linedashed_frag},depth:{uniforms:_n([St.common,St.displacementmap]),vertexShader:Gt.depth_vert,fragmentShader:Gt.depth_frag},normal:{uniforms:_n([St.common,St.bumpmap,St.normalmap,St.displacementmap,{opacity:{value:1}}]),vertexShader:Gt.meshnormal_vert,fragmentShader:Gt.meshnormal_frag},sprite:{uniforms:_n([St.sprite,St.fog]),vertexShader:Gt.sprite_vert,fragmentShader:Gt.sprite_frag},background:{uniforms:{uvTransform:{value:new Xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Gt.background_vert,fragmentShader:Gt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Xt}},vertexShader:Gt.backgroundCube_vert,fragmentShader:Gt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Gt.cube_vert,fragmentShader:Gt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Gt.equirect_vert,fragmentShader:Gt.equirect_frag},distance:{uniforms:_n([St.common,St.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Gt.distance_vert,fragmentShader:Gt.distance_frag},shadow:{uniforms:_n([St.lights,St.fog,{color:{value:new wt(0)},opacity:{value:1}}]),vertexShader:Gt.shadow_vert,fragmentShader:Gt.shadow_frag}};wi.physical={uniforms:_n([wi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xt},clearcoatNormalScale:{value:new gt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Xt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xt},sheen:{value:0},sheenColor:{value:new wt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xt},transmissionSamplerSize:{value:new gt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xt},attenuationDistance:{value:0},attenuationColor:{value:new wt(0)},specularColor:{value:new wt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xt},anisotropyVector:{value:new gt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xt}}]),vertexShader:Gt.meshphysical_vert,fragmentShader:Gt.meshphysical_frag};var Pc={r:0,b:0,g:0},bx=new Ft,ap=new Xt;ap.set(-1,0,0,0,1,0,0,0,1);function wx(r,t,e,n,i,s){let a=new wt(0),o=i===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,g=null;function x(S){let M=S.isScene===!0?S.background:null;if(M&&M.isTexture){let _=M.mapping;(_===Ki||_===fs||_===Ks||_===so)&&S.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=m(S):M=t.get(M)}return M}function m(S){let M=S.background,_=f.get(S);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},f.set(S,_));let v=S.backgroundBlurriness;if(_.texture!==M||_.version!==M.pmremVersion||_.blurriness!==v){let E=M.image;if(!(E&&(M.isCubeTexture===!0?E.length===6&&E.includes(void 0)===!1:E.height>0)))return null;g===null&&(g=new Wu(r)),_.renderTarget=g.fromTexture(M,v,_.renderTarget),_.texture!==M&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),M.addEventListener("dispose",_.onTextureDispose),_.texture=M),_.version=M.pmremVersion,_.blurriness=v}return _.renderTarget.texture}function p(S){let M=!1,_=x(S);_===null?b(a,o):_&&_.isColor&&(b(_,1),M=!0);let v=r.xr.getEnvironmentBlendMode();v==="additive"?e.buffers.color.setClear(0,0,0,1,s):v==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,s),(r.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function y(S,M){let _=x(M);_&&_.isCubeTexture?(c===void 0&&(c=new Zt(new os(1,1,1),new wn({name:"BackgroundCubeMaterial",uniforms:Js(wi.backgroundCube.uniforms),vertexShader:wi.backgroundCube.vertexShader,fragmentShader:wi.backgroundCube.fragmentShader,side:on,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(v,E,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(bx.makeRotationFromEuler(M.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(ap),c.material.toneMapped=Qt.getTransfer(_.colorSpace)!==ye,(h!==_||u!==_.version||d!==r.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,d=r.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Zt(new Hi(2,2),new wn({name:"BackgroundMaterial",uniforms:Js(wi.background.uniforms),vertexShader:wi.background.vertexShader,fragmentShader:wi.background.fragmentShader,side:qn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=Qt.getTransfer(_.colorSpace)!==ye,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||d!==r.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,d=r.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function b(S,M){S.getRGB(Pc,Nu(r)),e.buffers.color.setClear(Pc.r,Pc.g,Pc.b,M,s)}function w(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return a},setClearColor:function(S,M=1){a.set(S),o=M,b(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(S){o=S,b(a,o)},render:p,addToRenderList:y,dispose:w}}function Sx(r,t){let e=r.getParameter(r.MAX_VERTEX_ATTRIBS),n={},i=d(null),s=i,a=!1;function o(P,F,N,B,q){let H=!1,W=u(P,B,N,F);s!==W&&(s=W,c(s.object)),H=f(P,B,N,q),H&&g(P,B,N,q),q!==null&&t.update(q,r.ELEMENT_ARRAY_BUFFER),(H||a)&&(a=!1,w(P,F,N,B),q!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,t.get(q).buffer))}function l(){return r.createVertexArray()}function c(P){return r.bindVertexArray(P)}function h(P){return r.deleteVertexArray(P)}function u(P,F,N,B){let q=B.wireframe===!0,H=n[F.id];H===void 0&&(H={},n[F.id]=H);let W=P.isInstancedMesh===!0?P.id:0,O=H[W];O===void 0&&(O={},H[W]=O);let V=O[N.id];V===void 0&&(V={},O[N.id]=V);let J=V[q];return J===void 0&&(J=d(l()),V[q]=J),J}function d(P){let F=[],N=[],B=[];for(let q=0;q<e;q++)F[q]=0,N[q]=0,B[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:N,attributeDivisors:B,object:P,attributes:{},index:null}}function f(P,F,N,B){let q=s.attributes,H=F.attributes,W=0,O=N.getAttributes();for(let V in O)if(O[V].location>=0){let ot=q[V],lt=H[V];if(lt===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(lt=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(lt=P.instanceColor)),ot===void 0||ot.attribute!==lt||lt&&ot.data!==lt.data)return!0;W++}return s.attributesNum!==W||s.index!==B}function g(P,F,N,B){let q={},H=F.attributes,W=0,O=N.getAttributes();for(let V in O)if(O[V].location>=0){let ot=H[V];ot===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(ot=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(ot=P.instanceColor));let lt={};lt.attribute=ot,ot&&ot.data&&(lt.data=ot.data),q[V]=lt,W++}s.attributes=q,s.attributesNum=W,s.index=B}function x(){let P=s.newAttributes;for(let F=0,N=P.length;F<N;F++)P[F]=0}function m(P){p(P,0)}function p(P,F){let N=s.newAttributes,B=s.enabledAttributes,q=s.attributeDivisors;N[P]=1,B[P]===0&&(r.enableVertexAttribArray(P),B[P]=1),q[P]!==F&&(r.vertexAttribDivisor(P,F),q[P]=F)}function y(){let P=s.newAttributes,F=s.enabledAttributes;for(let N=0,B=F.length;N<B;N++)F[N]!==P[N]&&(r.disableVertexAttribArray(N),F[N]=0)}function b(P,F,N,B,q,H,W){W===!0?r.vertexAttribIPointer(P,F,N,q,H):r.vertexAttribPointer(P,F,N,B,q,H)}function w(P,F,N,B){x();let q=B.attributes,H=N.getAttributes(),W=F.defaultAttributeValues;for(let O in H){let V=H[O];if(V.location>=0){let J=q[O];if(J===void 0&&(O==="instanceMatrix"&&P.instanceMatrix&&(J=P.instanceMatrix),O==="instanceColor"&&P.instanceColor&&(J=P.instanceColor)),J!==void 0){let ot=J.normalized,lt=J.itemSize,k=t.get(J);if(k===void 0)continue;let D=k.buffer,j=k.type,tt=k.bytesPerElement,ut=j===r.INT||j===r.UNSIGNED_INT||J.gpuType===Xl;if(J.isInterleavedBufferAttribute){let ct=J.data,Ct=ct.isInterleavedBuffer===!0?ct.stride:ct.itemSize,re=J.offset;if(ct.isInstancedInterleavedBuffer||ct.isInstancedBufferAttribute){for(let It=0;It<V.locationSize;It++)p(V.location+It,ct.meshPerAttribute);P.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=ct.meshPerAttribute*ct.count)}else for(let It=0;It<V.locationSize;It++)m(V.location+It);r.bindBuffer(r.ARRAY_BUFFER,D);for(let It=0;It<V.locationSize;It++)b(V.location+It,lt/V.locationSize,j,ot,Ct*tt,(re+lt/V.locationSize*It)*tt,ut)}else{if(J.isInstancedBufferAttribute){for(let ct=0;ct<V.locationSize;ct++)p(V.location+ct,J.meshPerAttribute);P.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let ct=0;ct<V.locationSize;ct++)m(V.location+ct);r.bindBuffer(r.ARRAY_BUFFER,D);for(let ct=0;ct<V.locationSize;ct++)b(V.location+ct,lt/V.locationSize,j,ot,lt*tt,lt/V.locationSize*ct*tt,ut)}}else if(W!==void 0){let ot=W[O];if(ot!==void 0)switch(ot.length){case 2:r.vertexAttrib2fv(V.location,ot);break;case 3:r.vertexAttrib3fv(V.location,ot);break;case 4:r.vertexAttrib4fv(V.location,ot);break;default:r.vertexAttrib1fv(V.location,ot)}}}}y()}function S(){E();for(let P in n){let F=n[P];for(let N in F){let B=F[N];for(let q in B){let H=B[q];for(let W in H)h(H[W].object),delete H[W];delete B[q]}}delete n[P]}}function M(P){if(n[P.id]===void 0)return;let F=n[P.id];for(let N in F){let B=F[N];for(let q in B){let H=B[q];for(let W in H)h(H[W].object),delete H[W];delete B[q]}}delete n[P.id]}function _(P){for(let F in n){let N=n[F];for(let B in N){let q=N[B];if(q[P.id]===void 0)continue;let H=q[P.id];for(let W in H)h(H[W].object),delete H[W];delete q[P.id]}}}function v(P){for(let F in n){let N=n[F],B=P.isInstancedMesh===!0?P.id:0,q=N[B];if(q!==void 0){for(let H in q){let W=q[H];for(let O in W)h(W[O].object),delete W[O];delete q[H]}delete N[B],Object.keys(N).length===0&&delete n[F]}}}function E(){A(),a=!0,s!==i&&(s=i,c(s.object))}function A(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:E,resetDefaultState:A,dispose:S,releaseStatesOfGeometry:M,releaseStatesOfObject:v,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:m,disableUnusedAttributes:y}}function Ex(r,t,e){let n;function i(l){n=l}function s(l,c){r.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(r.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,n,1)}this.setMode=i,this.render=s,this.renderInstances=a,this.renderMultiDraw=o}function Tx(r,t,e,n){let i;function s(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");i=r.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(_){return!(_!==Yn&&n.convert(_)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let v=_===ln&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==Cn&&_!==sn&&!v&&n.convert(_)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Ut("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Ut("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Ut("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),g=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=r.getParameter(r.MAX_TEXTURE_SIZE),m=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),p=r.getParameter(r.MAX_VERTEX_ATTRIBS),y=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),b=r.getParameter(r.MAX_VARYING_VECTORS),w=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),S=r.getParameter(r.MAX_SAMPLES),M=r.getParameter(r.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:b,maxFragmentUniforms:w,maxSamples:S,samples:M}}function Ax(r){let t=this,e=null,n=0,i=!1,s=!1,a=new ti,o=new Xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let g=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,p=r.get(u);if(!i||g===null||g.length===0||s&&!m)s?h(null):c();else{let y=s?0:n,b=y*4,w=p.clippingState||null;l.value=w,w=h(g,d,b,f);for(let S=0;S!==b;++S)w[S]=e[S];p.clippingState=w,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,g){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=l.value,g!==!0||m===null){let p=f+x*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let b=0,w=f;b!==x;++b,w+=4)a.copy(u[b]).applyMatrix4(y,o),a.normal.toArray(m,w),m[w+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}var Hf=256,Rx=3,Cx=20,op=256,lp=16,Ix=3,Px=new I,Lx=new wt,Kr=class r{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Nc(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,s={}){let{size:a=256,position:o=Px}=s,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,g=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(Lx));let m=new Hr(n,i,h);return m.position.copy(o),m.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=g,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Hf,mo(t))}_fromTexture(t,e){t.mapping===Ki||t.mapping===fs?this._setSize(t.image.length===0?Hf:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Dc(t,!1,!1),n=Math.log2(t)-Rx;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Dc(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Nx(),this._integrationMaterial=Dx());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(e/lp);for(let a=0;a<=n;a++){let o=r.lodToRoughness(a,n);if(a>n-Ix)s.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(op*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Ux());let n=this._blurMaterial,i=n.uniforms,s=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=s.texture,this._cubeMapGenerator.render(t,0,n),i.envMap.value=t.texture,this._cubeMapGenerator.render(s,0,n)}};function Nx(){return Zr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${op}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Dx(){return Zr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:lp}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Ux(){return Zr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Cx}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Fx(r){let t=new WeakMap,e=new WeakMap,n=null;function i(d,f=!1){return d==null?null:f?a(d):s(d)}function s(d){if(d&&d.isTexture){let f=d.mapping;if(f===Ks||f===so)if(t.has(d)){let g=t.get(d).texture;return o(g,d.mapping)}else{let g=d.image;if(g&&g.height>0){let x=new xo(g.height);return x.fromEquirectangularTexture(r,d),t.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,g=f===Ks||f===so,x=f===Ki||f===fs;if(g||x){let m=e.get(d),p=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return n===null&&(n=new Kr(r)),m=g?n.fromEquirectangular(d,m):n.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{let y=d.image;return g&&y&&y.height>0||x&&y&&l(y)?(n===null&&(n=new Kr(r)),m=g?n.fromEquirectangular(d):n.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function o(d,f){return f===Ks?d.mapping=Ki:f===so&&(d.mapping=fs),d}function l(d){let f=0,g=6;for(let x=0;x<g;x++)d[x]!==void 0&&f++;return f===g}function c(d){let f=d.target;f.removeEventListener("dispose",c);let g=t.get(f);g!==void 0&&(t.delete(f),g.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let g=e.get(f);g!==void 0&&(e.delete(f),g.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function Ox(r){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=r.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&zn("WebGLRenderer: "+n+" extension not supported."),i}}}function Bx(r,t,e,n){let i={},s=new WeakMap,a=new FinalizationRegistry(g=>delete i[g]);function o(g){l(g.target)}function l(g){g.index!==null&&t.remove(g.index);for(let m in g.attributes)t.remove(g.attributes[m]);g.removeEventListener("dispose",o),delete i[g.id],a.unregister(g);let x=s.get(g);x&&(t.remove(x),s.delete(g)),n.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,e.memory.geometries--}function c(g,x){return i[x.id]!==void 0||(x.addEventListener("dispose",o),i[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function h(g){let x=g.attributes;for(let m in x)t.update(x[m],r.ARRAY_BUFFER)}function u(g){let x=g.index,m=g.attributes.position,p=0;if(m===void 0)return;let y=x!==null?x.count:m.count-1,b=m.count>=65535?Nr:Lr,w=new b(Math.ceil(y/3)*6,1),S=w.array;if(x!==null){let _=x.array;p=x.version;for(let v=0,E=0;v<y;v+=3){let A=_[v+0],P=_[v+1],F=_[v+2];S[E++]=A,S[E++]=P,S[E++]=P,S[E++]=F,S[E++]=F,S[E++]=A}}else{p=m.version;for(let _=0,v=0;_<y;_+=3){let E=_+0,A=_+1,P=_+2;S[v++]=E,S[v++]=A,S[v++]=A,S[v++]=P,S[v++]=P,S[v++]=E}}w.version=p;let M=s.get(g);M&&t.remove(M),s.set(g,w)}function d(g){let x=s.get(g);if(x){let m=g.index;m!==null&&x.version<m.version&&u(g)}else u(g);return s.get(g)}function f(){for(let g in i){let x=i[g].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function kx(r,t,e){let n;function i(u){n=u}let s,a;function o(u){s=u.type,a=u.bytesPerElement}function l(u,d){r.drawElements(n,d,s,u*a),e.update(d,n,1)}function c(u,d,f){f!==0&&(r.drawElementsInstanced(n,d,s,u*a,f),e.update(d,n,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,s,u,0,f);let x=0;for(let m=0;m<f;m++)x+=d[m];e.update(x,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function zx(r){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,a,o){switch(e.calls++,a){case r.TRIANGLES:e.triangles+=o*(s/3);break;case r.LINES:e.lines+=o*(s/2);break;case r.LINE_STRIP:e.lines+=o*(s-1);break;case r.LINE_LOOP:e.lines+=o*s;break;case r.POINTS:e.points+=o*s;break;default:Vt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Hx(r,t,e){let n=new WeakMap,i=new ae;function s(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let E=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",E)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],b=0;f===!0&&(b=1),g===!0&&(b=2),x===!0&&(b=3);let w=o.attributes.position.count*b,S=1;w>t.maxTextureSize&&(S=Math.ceil(w/t.maxTextureSize),w=t.maxTextureSize);let M=new Float32Array(w*S*4*u),_=new Na(M,w,S,u);_.type=sn,_.needsUpdate=!0;let v=b*4;for(let A=0;A<u;A++){let P=m[A],F=p[A],N=y[A],B=w*S*4*A;for(let q=0;q<P.count;q++){let H=q*v;f===!0&&(i.fromBufferAttribute(P,q),M[B+H+0]=i.x,M[B+H+1]=i.y,M[B+H+2]=i.z,M[B+H+3]=0),g===!0&&(i.fromBufferAttribute(F,q),M[B+H+4]=i.x,M[B+H+5]=i.y,M[B+H+6]=i.z,M[B+H+7]=0),x===!0&&(i.fromBufferAttribute(N,q),M[B+H+8]=i.x,M[B+H+9]=i.y,M[B+H+10]=i.z,M[B+H+11]=N.itemSize===4?i.w:1)}}d={count:u,texture:_,size:new gt(w,S)},n.set(o,d),o.addEventListener("dispose",E)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(r,"morphTexture",a.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];let g=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(r,"morphTargetBaseInfluence",g),l.getUniforms().setValue(r,"morphTargetInfluences",c)}l.getUniforms().setValue(r,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(r,"morphTargetsTextureSize",d.size)}return{update:s}}function Vx(r,t,e,n,i){let s=new WeakMap;function a(c){let h=i.render.frame,u=c.geometry,d=t.get(c,u);if(s.get(d)!==h&&(t.update(d),s.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==h&&(e.update(c.instanceMatrix,r.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,r.ARRAY_BUFFER),s.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==h&&(f.update(),s.set(f,h))}return d}function o(){s=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var Gx={[hu]:"LINEAR_TONE_MAPPING",[uu]:"REINHARD_TONE_MAPPING",[du]:"CINEON_TONE_MAPPING",[fu]:"ACES_FILMIC_TONE_MAPPING",[pu]:"AGX_TONE_MAPPING",[mu]:"NEUTRAL_TONE_MAPPING",[io]:"CUSTOM_TONE_MAPPING"};function Wx(r,t,e,n,i,s){let a=new Mn(t,e,{type:r,depthBuffer:i,stencilBuffer:s,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new ee;h.setAttribute("position",new Kt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Kt([0,2,0,0,2,0],2));let u=new Pl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Zt(h,u),f=new qi(-1,1,1,-1,0,1),g=null,x=null,m=!1,p,y=null,b=[],w=!1,S=performance.now();this.setSize=function(M,_){a.setSize(M,_),o!==null&&o.setSize(M,_),l!==null&&l.setSize(M,_);for(let v=0;v<b.length;v++){let E=b[v];E.setSize&&E.setSize(M,_)}},this.setEffects=function(M){b=M,w=b.length>0&&b[0].isRenderPass===!0;let _=a.width,v=a.height;b.length>0&&o===null&&(o=new Mn(_,v,{type:ln,depthBuffer:!1,stencilBuffer:!1}),l=new Mn(_,v,{type:ln,depthBuffer:!1,stencilBuffer:!1}));let E=i===!0&&b.some(A=>A.needsDepthTexture===!0);E!==(a.depthTexture!==null)&&(E===!0&&c===null&&(c=new ni(_,v),s===!0&&(c.format=vi,c.type=Zs)),a.dispose(),a.depthTexture=E?c:null,a.resolveDepthBuffer=E,a.storeMultisampledDepthBuffer=E);for(let A=0;A<b.length;A++){let P=b[A];P.setSize&&P.setSize(_,v),E&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(M,_){if(m||M.toneMapping===yi&&b.length===0)return!1;if(y=_,_!==null){let v=_.width,E=_.height;(a.width!==v||a.height!==E)&&this.setSize(v,E)}return w===!1&&M.setRenderTarget(a),p=M.toneMapping,M.toneMapping=yi,!0},this.hasRenderPass=function(){return w},this.end=function(M){M.toneMapping=p,m=!0;let _=performance.now(),v=(_-S)/1e3;S=_;let E=a,A=o;for(let P=0;P<b.length;P++){let F=b[P];F.enabled!==!1&&(F.render(M,A,E,v),F.needsSwap!==!1&&(E=A,A=A===o?l:o))}if(g!==M.outputColorSpace||x!==M.toneMapping){g=M.outputColorSpace,x=M.toneMapping,u.defines={},Qt.getTransfer(g)===ye&&(u.defines.SRGB_TRANSFER="");let P=Gx[x];P&&(u.defines[P]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=E.texture,M.setRenderTarget(y),M.render(d,f),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var cp=new Je,hp=new ni(1,1),up=new Ha(1),dp=new Na,fp=new vl,pp=new za,Vf=[],Gf=[],Wf=new Float32Array(16),Xf=new Float32Array(9),qf=new Float32Array(4);function Jr(r,t,e){let n=r[0];if(n<=0||n>0)return r;let i=t*e,s=Vf[i];if(s===void 0&&(s=new Float32Array(i),Vf[i]=s),t!==0){n.toArray(s,0);for(let a=1,o=0;a!==t;++a)o+=e,r[a].toArray(s,o)}return s}function $e(r,t){if(r.length!==t.length)return!1;for(let e=0,n=r.length;e<n;e++)if(r[e]!==t[e])return!1;return!0}function je(r,t){for(let e=0,n=t.length;e<n;e++)r[e]=t[e]}function Fc(r,t){let e=Gf[t];e===void 0&&(e=new Int32Array(t),Gf[t]=e);for(let n=0;n!==t;++n)e[n]=r.allocateTextureUnit();return e}function Xx(r,t){let e=this.cache;e[0]!==t&&(r.uniform1f(this.addr,t),e[0]=t)}function qx(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if($e(e,t))return;r.uniform2fv(this.addr,t),je(e,t)}}function Yx(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(r.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if($e(e,t))return;r.uniform3fv(this.addr,t),je(e,t)}}function Kx(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if($e(e,t))return;r.uniform4fv(this.addr,t),je(e,t)}}function Zx(r,t){let e=this.cache,n=t.elements;if(n===void 0){if($e(e,t))return;r.uniformMatrix2fv(this.addr,!1,t),je(e,t)}else{if($e(e,n))return;qf.set(n),r.uniformMatrix2fv(this.addr,!1,qf),je(e,n)}}function Jx(r,t){let e=this.cache,n=t.elements;if(n===void 0){if($e(e,t))return;r.uniformMatrix3fv(this.addr,!1,t),je(e,t)}else{if($e(e,n))return;Xf.set(n),r.uniformMatrix3fv(this.addr,!1,Xf),je(e,n)}}function $x(r,t){let e=this.cache,n=t.elements;if(n===void 0){if($e(e,t))return;r.uniformMatrix4fv(this.addr,!1,t),je(e,t)}else{if($e(e,n))return;Wf.set(n),r.uniformMatrix4fv(this.addr,!1,Wf),je(e,n)}}function jx(r,t){let e=this.cache;t=Number(t),e[0]!==t&&(r.uniform1i(this.addr,t),e[0]=t)}function Qx(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if($e(e,t))return;r.uniform2iv(this.addr,t),je(e,t)}}function ty(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if($e(e,t))return;r.uniform3iv(this.addr,t),je(e,t)}}function ey(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if($e(e,t))return;r.uniform4iv(this.addr,t),je(e,t)}}function ny(r,t){let e=this.cache;e[0]!==t&&(r.uniform1ui(this.addr,t),e[0]=t)}function iy(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if($e(e,t))return;r.uniform2uiv(this.addr,t),je(e,t)}}function sy(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if($e(e,t))return;r.uniform3uiv(this.addr,t),je(e,t)}}function ry(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if($e(e,t))return;r.uniform4uiv(this.addr,t),je(e,t)}}function Oc(r){return r.version===0&&(r.compareFunction=Tu,r.needsUpdate=!0),r}function ay(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let s;this.type===r.SAMPLER_2D_SHADOW?s=Oc(hp):s=cp,e.setTexture2D(t||s,i)}function oy(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||fp,i)}function ly(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let s;this.type===r.SAMPLER_CUBE_SHADOW?s=Oc(up):s=pp,e.setTextureCube(t||s,i)}function cy(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||dp,i)}function hy(r){switch(r){case 5126:return Xx;case 35664:return qx;case 35665:return Yx;case 35666:return Kx;case 35674:return Zx;case 35675:return Jx;case 35676:return $x;case 5124:case 35670:return jx;case 35667:case 35671:return Qx;case 35668:case 35672:return ty;case 35669:case 35673:return ey;case 5125:return ny;case 36294:return iy;case 36295:return sy;case 36296:return ry;case 35678:case 36198:case 36298:case 36306:case 35682:return ay;case 35679:case 36299:case 36307:return oy;case 35680:case 36300:case 36308:case 36293:return ly;case 36289:case 36303:case 36311:case 36292:return cy}}function uy(r,t){r.uniform1fv(this.addr,t)}function dy(r,t){let e=Jr(t,this.size,2);r.uniform2fv(this.addr,e)}function fy(r,t){let e=Jr(t,this.size,3);r.uniform3fv(this.addr,e)}function py(r,t){let e=Jr(t,this.size,4);r.uniform4fv(this.addr,e)}function my(r,t){let e=Jr(t,this.size,4);r.uniformMatrix2fv(this.addr,!1,e)}function gy(r,t){let e=Jr(t,this.size,9);r.uniformMatrix3fv(this.addr,!1,e)}function _y(r,t){let e=Jr(t,this.size,16);r.uniformMatrix4fv(this.addr,!1,e)}function xy(r,t){r.uniform1iv(this.addr,t)}function yy(r,t){r.uniform2iv(this.addr,t)}function vy(r,t){r.uniform3iv(this.addr,t)}function My(r,t){r.uniform4iv(this.addr,t)}function by(r,t){r.uniform1uiv(this.addr,t)}function wy(r,t){r.uniform2uiv(this.addr,t)}function Sy(r,t){r.uniform3uiv(this.addr,t)}function Ey(r,t){r.uniform4uiv(this.addr,t)}function Ty(r,t,e){let n=this.cache,i=t.length,s=Fc(e,i);$e(n,s)||(r.uniform1iv(this.addr,s),je(n,s));let a;this.type===r.SAMPLER_2D_SHADOW?a=Oc(hp):a=cp;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,s[o])}function Ay(r,t,e){let n=this.cache,i=t.length,s=Fc(e,i);$e(n,s)||(r.uniform1iv(this.addr,s),je(n,s));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||fp,s[a])}function Ry(r,t,e){let n=this.cache,i=t.length,s=Fc(e,i);$e(n,s)||(r.uniform1iv(this.addr,s),je(n,s));let a;this.type===r.SAMPLER_CUBE_SHADOW?a=Oc(up):a=pp;for(let o=0;o!==i;++o)e.setTextureCube(t[o]||a,s[o])}function Cy(r,t,e){let n=this.cache,i=t.length,s=Fc(e,i);$e(n,s)||(r.uniform1iv(this.addr,s),je(n,s));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||dp,s[a])}function Iy(r){switch(r){case 5126:return uy;case 35664:return dy;case 35665:return fy;case 35666:return py;case 35674:return my;case 35675:return gy;case 35676:return _y;case 5124:case 35670:return xy;case 35667:case 35671:return yy;case 35668:case 35672:return vy;case 35669:case 35673:return My;case 5125:return by;case 36294:return wy;case 36295:return Sy;case 36296:return Ey;case 35678:case 36198:case 36298:case 36306:case 35682:return Ty;case 35679:case 36299:case 36307:return Ay;case 35680:case 36300:case 36308:case 36293:return Ry;case 36289:case 36303:case 36311:case 36292:return Cy}}var Xu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=hy(e.type)}},qu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Iy(e.type)}},Yu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let s=0,a=i.length;s!==a;++s){let o=i[s];o.setValue(t,e[o.id],n)}}},Vu=/(\w+)(\])?(\[|\.)?/g;function Yf(r,t){r.seq.push(t),r.map[t.id]=t}function Py(r,t,e){let n=r.name,i=n.length;for(Vu.lastIndex=0;;){let s=Vu.exec(n),a=Vu.lastIndex,o=s[1],l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){Yf(e,c===void 0?new Xu(o,r,t):new qu(o,r,t));break}else{let u=e.map[o];u===void 0&&(u=new Yu(o),Yf(e,u)),e=u}}}var Yr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Py(o,l,this)}let i=[],s=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):s.push(a);i.length>0&&(this.seq=i.concat(s))}setValue(t,e,n,i){let s=this.map[e];s!==void 0&&s.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let s=0,a=e.length;s!==a;++s){let o=e[s],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,s=t.length;i!==s;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function Kf(r,t,e){let n=r.createShader(t);return r.shaderSource(n,e),r.compileShader(n),n}var Ly=37297,Ny=0;function Dy(r,t){let e=r.split(`
`),n=[],i=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let a=i;a<s;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Zf=new Xt;function Uy(r){Qt._getMatrix(Zf,Qt.workingColorSpace,r);let t=`mat3( ${Zf.elements.map(e=>e.toFixed(4))} )`;switch(Qt.getTransfer(r)){case Pa:return[t,"LinearTransferOETF"];case ye:return[t,"sRGBTransferOETF"];default:return Ut("WebGLProgram: Unsupported color space: ",r),[t,"LinearTransferOETF"]}}function Jf(r,t,e){let n=r.getShaderParameter(t,r.COMPILE_STATUS),s=(r.getShaderInfoLog(t)||"").trim();if(n&&s==="")return"";let a=/ERROR: 0:(\d+)/.exec(s);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+s+`

`+Dy(r.getShaderSource(t),o)}else return s}function Fy(r,t){let e=Uy(t);return[`vec4 ${r}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Oy={[hu]:"Linear",[uu]:"Reinhard",[du]:"Cineon",[fu]:"ACESFilmic",[pu]:"AgX",[mu]:"Neutral",[io]:"Custom"};function By(r,t){let e=Oy[t];return e===void 0?(Ut("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+r+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+r+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Lc=new I;function ky(){Qt.getLuminanceCoefficients(Lc);let r=Lc.x.toFixed(4),t=Lc.y.toFixed(4),e=Lc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${r}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function zy(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(_o).join(`
`)}function Hy(r){let t=[];for(let e in r){let n=r[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Vy(r,t){let e={},n=r.getProgramParameter(t,r.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let s=r.getActiveAttrib(t,i),a=s.name,o=1;s.type===r.FLOAT_MAT2&&(o=2),s.type===r.FLOAT_MAT3&&(o=3),s.type===r.FLOAT_MAT4&&(o=4),e[a]={type:s.type,location:r.getAttribLocation(t,a),locationSize:o}}return e}function _o(r){return r!==""}function $f(r,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return r.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function jf(r,t){return r.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Gy=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ku(r){return r.replace(Gy,Wy)}function Wy(r,t){let e=Gt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Ku(e)}var Xy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Qf(r){return r.replace(Xy,qy)}function qy(r,t,e,n){let i="";for(let s=parseInt(t);s<parseInt(e);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function tp(r){let t=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?t+=`
#define HIGH_PRECISION`:r.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Yy={[Xs]:"SHADOWMAP_TYPE_PCF",[Vr]:"SHADOWMAP_TYPE_VSM"};function Ky(r){return Yy[r.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Zy={[fs]:"ENVMAP_MODE_REFRACTION"};function Jy(r){return r.envMap===!1?"ENVMAP_MODE_REFLECTION":Zy[r.envMapMode]||"ENVMAP_MODE_REFLECTION"}var $y={[Gl]:"ENVMAP_BLENDING_MULTIPLY",[mf]:"ENVMAP_BLENDING_MIX",[gf]:"ENVMAP_BLENDING_ADD"};function jy(r){return r.envMap===!1?"ENVMAP_BLENDING_NONE":$y[r.combine]||"ENVMAP_BLENDING_NONE"}function Qy(r,t,e,n){let i=r.getContext(),s=e.defines,a=e.vertexShader,o=e.fragmentShader,l=Ky(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Jy(e),u=jy(e),d=zy(e),f=Hy(s),g=i.createProgram(),x,m,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(_o).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(_o).join(`
`),m.length>0&&(m+=`
`)):(x=[tp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(_o).join(`
`),m=[tp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==yi?"#define TONE_MAPPING":"",e.toneMapping!==yi?Gt.tonemapping_pars_fragment:"",e.toneMapping!==yi?By("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Gt.colorspace_pars_fragment,Fy("linearToOutputTexel",e.outputColorSpace),ky(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(_o).join(`
`)),a=Ku(a),a=$f(a,e),a=jf(a,e),o=Ku(o),o=$f(o,e),o=jf(o,e),a=Qf(a),o=Qf(o),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===Ru?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ru?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=p+x+a,b=p+m+o,w=Kf(i,i.VERTEX_SHADER,y),S=Kf(i,i.FRAGMENT_SHADER,b);i.attachShader(g,w),i.attachShader(g,S),e.index0AttributeName!==void 0?i.bindAttribLocation(g,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(g,0,"position"),i.linkProgram(g);function M(A){if(r.debug.checkShaderErrors){let P=i.getProgramInfoLog(g)||"",F=i.getShaderInfoLog(w)||"",N=i.getShaderInfoLog(S)||"",B=P.trim(),q=F.trim(),H=N.trim(),W=!0,O=!0;if(i.getProgramParameter(g,i.LINK_STATUS)===!1)if(W=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,g,w,S);else{let V=Jf(i,w,"vertex"),J=Jf(i,S,"fragment");Vt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(g,i.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+B+`
`+V+`
`+J)}else B!==""?Ut("WebGLProgram: Program Info Log:",B):(q===""||H==="")&&(O=!1);O&&(A.diagnostics={runnable:W,programLog:B,vertexShader:{log:q,prefix:x},fragmentShader:{log:H,prefix:m}})}i.deleteShader(w),i.deleteShader(S),_=new Yr(i,g),v=Vy(i,g)}let _;this.getUniforms=function(){return _===void 0&&M(this),_};let v;this.getAttributes=function(){return v===void 0&&M(this),v};let E=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(g,Ly)),E},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Ny++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=w,this.fragmentShader=S,this}var tv=0,Zu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Ju(t),e.set(t,n)),n}},Ju=class{constructor(t){this.id=tv++,this.code=t,this.usedTimes=0}};function ev(r){return r===ps||r===ho||r===uo}function nv(r,t,e,n,i,s){let a=new Da,o=new Zu,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,v,E,A,P,F){let N=A.fog,B=P.geometry,q=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?A.environment:null,H=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,W=t.get(_.envMap||q,H),O=d[_.type],V=n.precision;_.precision!==null&&(V=n.getMaxPrecision(_.precision),V!==_.precision&&Ut("WebGLProgram.getParameters:",_.precision,"not supported, using",V,"instead."));let J=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,ot=J!==void 0?J.length:0,lt=0;B.morphAttributes.position!==void 0&&(lt=1),B.morphAttributes.normal!==void 0&&(lt=2),B.morphAttributes.color!==void 0&&(lt=3);let k,D,j,tt;if(O){let dt=wi[O];k=dt.vertexShader,D=dt.fragmentShader}else{k=_.vertexShader,D=_.fragmentShader;let dt=o.getVertexShaderStage(_),At=o.getFragmentShaderStage(_);o.update(_,dt,At),j=dt.id,tt=At.id}let ut=r.getRenderTarget(),ct=r.state.buffers.depth.getReversed(),Ct=P.isInstancedMesh===!0,re=P.isBatchedMesh===!0,It=!!_.map,jt=!!_.matcap,oe=!!W,Ot=oe&&W.isPMREMTexture===!0,Re=!!_.aoMap,le=!!_.lightMap,Me=!!_.bumpMap&&_.wireframe===!1,pe=!!_.normalMap,ue=!!_.displacementMap,he=!!_.emissiveMap,Be=!!_.metalnessMap,tn=!!_.roughnessMap,Ye=_.anisotropy>0,G=_.clearcoat>0,hn=_.diffuseRoughness>0,Te=_.dispersion>0,we=_.retroreflectivity>0,ft=_.iridescence>0,ke=_.sheen>0,Ht=_.transmission>0,qt=Ye&&!!_.anisotropyMap,C=G&&!!_.clearcoatMap,T=G&&!!_.clearcoatNormalMap,Y=G&&!!_.clearcoatRoughnessMap,ht=hn&&!!_.diffuseRoughnessMap,it=ft&&!!_.iridescenceMap,mt=ft&&!!_.iridescenceThicknessMap,xt=ke&&!!_.sheenColorMap,et=ke&&!!_.sheenRoughnessMap,nt=!!_.specularMap,_t=!!_.specularColorMap,Rt=!!_.specularIntensityMap,L=Ht&&!!_.transmissionMap,U=Ht&&!!_.thicknessMap,X=!!_.gradientMap,K=!!_.alphaMap,st=_.alphaTest>0,at=!!_.alphaHash,vt=!!_.extensions,rt=yi;_.toneMapped&&(ut===null||ut.isXRRenderTarget===!0)&&(rt=r.toneMapping);let pt=Ot?W.isCompressedCubeTexture?W.image[0].mipmaps:W.mipmaps:null,yt={shaderID:O,shaderType:_.type,shaderName:_.name,vertexShader:k,fragmentShader:D,defines:_.defines,customVertexShaderID:j,customFragmentShaderID:tt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:V,batching:re,batchingColor:re&&P._colorsTexture!==null,instancing:Ct,instancingColor:Ct&&P.instanceColor!==null,instancingMorph:Ct&&P.morphTexture!==null,outputColorSpace:ut===null?r.outputColorSpace:ut.isXRRenderTarget===!0?ut.texture.colorSpace:Qt.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:It,matcap:jt,envMap:oe,envMapMode:oe&&W.mapping,envMapPMREM:Ot,envMapMaxLod:Ot?pt.length-1:null,envMapSize:Ot?pt[0].width:null,aoMap:Re,lightMap:le,bumpMap:Me,normalMap:pe,displacementMap:ue,emissiveMap:he,normalMapObjectSpace:pe&&_.normalMapType===wf,normalMapTangentSpace:pe&&_.normalMapType===po,packedNormalMap:pe&&_.normalMapType===po&&ev(_.normalMap.format),metalnessMap:Be,roughnessMap:tn,anisotropy:Ye,anisotropyMap:qt,clearcoat:G,clearcoatMap:C,clearcoatNormalMap:T,clearcoatRoughnessMap:Y,diffuseRoughness:hn,diffuseRoughnessMap:ht,dispersion:Te,retroreflection:we,iridescence:ft,iridescenceMap:it,iridescenceThicknessMap:mt,sheen:ke,sheenColorMap:xt,sheenRoughnessMap:et,specularMap:nt,specularColorMap:_t,specularIntensityMap:Rt,transmission:Ht,transmissionMap:L,thicknessMap:U,gradientMap:X,opaque:_.transparent===!1&&_.blending===Gr&&_.alphaToCoverage===!1,alphaMap:K,alphaTest:st,alphaHash:at,combine:_.combine,mapUv:It&&f(_.map.channel),aoMapUv:Re&&f(_.aoMap.channel),lightMapUv:le&&f(_.lightMap.channel),bumpMapUv:Me&&f(_.bumpMap.channel),normalMapUv:pe&&f(_.normalMap.channel),displacementMapUv:ue&&f(_.displacementMap.channel),emissiveMapUv:he&&f(_.emissiveMap.channel),metalnessMapUv:Be&&f(_.metalnessMap.channel),roughnessMapUv:tn&&f(_.roughnessMap.channel),anisotropyMapUv:qt&&f(_.anisotropyMap.channel),clearcoatMapUv:C&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:T&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ht&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:it&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:mt&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:xt&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:et&&f(_.sheenRoughnessMap.channel),specularMapUv:nt&&f(_.specularMap.channel),specularColorMapUv:_t&&f(_.specularColorMap.channel),specularIntensityMapUv:Rt&&f(_.specularIntensityMap.channel),transmissionMapUv:L&&f(_.transmissionMap.channel),thicknessMapUv:U&&f(_.thicknessMap.channel),alphaMapUv:K&&f(_.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(pe||Ye),vertexNormals:!!B.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!B.attributes.uv&&(It||K),fog:!!N,useFog:_.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||B.attributes.normal===void 0&&pe===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ct,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:B.attributes.position!==void 0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:ot,morphTextureStride:lt,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbeGrids:F.filter(dt=>dt.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:_.dithering,shadowMapEnabled:r.shadowMap.enabled&&E.length>0,shadowMapType:r.shadowMap.type,toneMapping:rt,decodeVideoTexture:It&&_.map.isVideoTexture===!0&&Qt.getTransfer(_.map.colorSpace)===ye,decodeVideoTextureEmissive:he&&_.emissiveMap.isVideoTexture===!0&&Qt.getTransfer(_.emissiveMap.colorSpace)===ye,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Fe,flipSided:_.side===on,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:vt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(vt&&_.extensions.multiDraw===!0||re)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return yt.vertexUv1s=l.has(1),yt.vertexUv2s=l.has(2),yt.vertexUv3s=l.has(3),l.clear(),yt}function x(_){let v=[];if(_.shaderID?v.push(_.shaderID):(v.push(_.customVertexShaderID),v.push(_.customFragmentShaderID)),_.defines!==void 0)for(let E in _.defines)v.push(E),v.push(_.defines[E]);return _.isRawShaderMaterial===!1&&(m(v,_),p(v,_)),v.push(_.customProgramCacheKey),v.join()}function m(_,v){_.push(v.precision),_.push(v.outputColorSpace),_.push(v.envMapMode),_.push(v.envMapPMREM),_.push(v.envMapMaxLod),_.push(v.envMapSize),_.push(v.mapUv),_.push(v.alphaMapUv),_.push(v.lightMapUv),_.push(v.aoMapUv),_.push(v.bumpMapUv),_.push(v.normalMapUv),_.push(v.displacementMapUv),_.push(v.emissiveMapUv),_.push(v.metalnessMapUv),_.push(v.roughnessMapUv),_.push(v.anisotropyMapUv),_.push(v.clearcoatMapUv),_.push(v.clearcoatNormalMapUv),_.push(v.clearcoatRoughnessMapUv),_.push(v.diffuseRoughnessMapUv),_.push(v.iridescenceMapUv),_.push(v.iridescenceThicknessMapUv),_.push(v.sheenColorMapUv),_.push(v.sheenRoughnessMapUv),_.push(v.specularMapUv),_.push(v.specularColorMapUv),_.push(v.specularIntensityMapUv),_.push(v.transmissionMapUv),_.push(v.thicknessMapUv),_.push(v.combine),_.push(v.fogExp2),_.push(v.sizeAttenuation),_.push(v.morphTargetsCount),_.push(v.numSunLights),_.push(v.numDirLights),_.push(v.numPointLights),_.push(v.numSpotLights),_.push(v.numSpotLightMaps),_.push(v.numHemiLights),_.push(v.numRectAreaLights),_.push(v.numSunLightShadows),_.push(v.numDirLightShadows),_.push(v.numPointLightShadows),_.push(v.numSpotLightShadows),_.push(v.numSpotLightShadowsWithMaps),_.push(v.numLightProbeGrids),_.push(v.shadowMapType),_.push(v.toneMapping),_.push(v.numClippingPlanes),_.push(v.numClipIntersection),_.push(v.depthPacking)}function p(_,v){a.disableAll(),v.instancing&&a.enable(0),v.instancingColor&&a.enable(1),v.instancingMorph&&a.enable(2),v.matcap&&a.enable(3),v.envMap&&a.enable(4),v.normalMapObjectSpace&&a.enable(5),v.normalMapTangentSpace&&a.enable(6),v.clearcoat&&a.enable(7),v.iridescence&&a.enable(8),v.alphaTest&&a.enable(9),v.vertexColors&&a.enable(10),v.vertexAlphas&&a.enable(11),v.vertexUv1s&&a.enable(12),v.vertexUv2s&&a.enable(13),v.vertexUv3s&&a.enable(14),v.vertexTangents&&a.enable(15),v.anisotropy&&a.enable(16),v.alphaHash&&a.enable(17),v.batching&&a.enable(18),v.dispersion&&a.enable(19),v.retroreflection&&a.enable(24),v.diffuseRoughness&&a.enable(25),v.batchingColor&&a.enable(20),v.gradientMap&&a.enable(21),v.packedNormalMap&&a.enable(22),v.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reversedDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),v.numLightProbeGrids>0&&a.enable(22),v.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function y(_){let v=d[_.type],E;if(v){let A=wi[v];E=Ic.clone(A.uniforms)}else E=_.uniforms;return E}function b(_,v){let E=h.get(v);return E!==void 0?++E.usedTimes:(E=new Qy(r,v,_,i),c.push(E),h.set(v,E)),E}function w(_){if(--_.usedTimes===0){let v=c.indexOf(_);c[v]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function S(_){o.remove(_)}function M(){o.dispose()}return{getParameters:g,getProgramCacheKey:x,getUniforms:y,acquireProgram:b,releaseProgram:w,releaseShaderCache:S,programs:c,dispose:M}}function iv(){let r=new WeakMap;function t(a){return r.has(a)}function e(a){let o=r.get(a);return o===void 0&&(o={},r.set(a,o)),o}function n(a){r.delete(a)}function i(a,o,l){r.get(a)[o]=l}function s(){r=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:s}}function sv(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.material.id!==t.material.id?r.material.id-t.material.id:r.materialVariant!==t.materialVariant?r.materialVariant-t.materialVariant:r.z!==t.z?r.z-t.z:r.id-t.id}function ep(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.z!==t.z?t.z-r.z:r.id-t.id}function np(){let r=[],t=0,e=[],n=[],i=[];function s(){t=0,e.length=0,n.length=0,i.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,g,x,m,p){let y=r[t];return y===void 0?(y={id:d.id,object:d,geometry:f,material:g,materialVariant:a(d),groupOrder:x,renderOrder:d.renderOrder,z:m,group:p},r[t]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=g,y.materialVariant=a(d),y.groupOrder=x,y.renderOrder=d.renderOrder,y.z=m,y.group=p),t++,y}function l(d,f,g,x,m,p,y){y.reversedDepth===!0&&(m=-m);let b=o(d,f,g,x,m,p);g.transmission>0?n.push(b):g.transparent===!0?i.push(b):e.push(b)}function c(d,f,g,x,m,p){let y=o(d,f,g,x,m,p);g.transmission>0?n.unshift(y):g.transparent===!0?i.unshift(y):e.unshift(y)}function h(d,f){e.length>1&&e.sort(d||sv),n.length>1&&n.sort(f||ep),i.length>1&&i.sort(f||ep)}function u(){for(let d=t,f=r.length;d<f;d++){let g=r[d];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:n,transparent:i,init:s,push:l,unshift:c,finish:u,sort:h}}function rv(){let r=new WeakMap;function t(n,i){let s=r.get(n),a;return s===void 0?(a=new np,r.set(n,[a])):i>=s.length?(a=new np,s.push(a)):a=s[i],a}function e(){r=new WeakMap}return{get:t,dispose:e}}function av(){let r={};return{get:function(t){if(r[t.id]!==void 0)return r[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new I,color:new wt};break;case"SpotLight":e={position:new I,direction:new I,color:new wt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new I,color:new wt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new I,skyColor:new wt,groundColor:new wt};break;case"RectAreaLight":e={color:new wt,position:new I,halfWidth:new I,halfHeight:new I};break}return r[t.id]=e,e}}}function ov(){let r={};return{get:function(t){if(r[t.id]!==void 0)return r[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[t.id]=e,e}}}var lv=0;function cv(r,t){return(t.castShadow?2:0)-(r.castShadow?2:0)+(t.map?1:0)-(r.map?1:0)}function hv(r){let t=new av,e=ov(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new I,s=new Ft,a=new Ft;function o(c){let h=0,u=0,d=0,f=0,g=0,x=0,m=0,p=0,y=0,b=0,w=0,S=0,M=0,_=0,v=0,E=0;c.sort(cv);for(let P=0,F=c.length;P<F;P++){let N=c[P],B=N.color,q=N.intensity,H=N.distance,W=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===ps?W=N.shadow.map.texture:W=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)h+=B.r*q,u+=B.g*q,d+=B.b*q;else if(N.isSunLight){let O=t.get(N);if(O.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let V=N.shadow,J=e.get(N);J.shadowIntensity=V.intensity,J.shadowBias=V.bias,J.shadowNormalBias=V.normalBias,J.shadowRadius=V.radius,J.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),n.sunShadow[g]=J,n.sunShadowMap[g]=W;let ot=V.getViewportCount();for(let lt=0;lt<ot;lt++)n.sunShadowMatrix[x+lt]=V.getMatrix(lt),n.sunShadowCascade[x+lt]=V._cascadeData[lt];x+=ot,g++}n.sun[f]=O,f++}else if(N.isDirectionalLight){let O=t.get(N);if(O.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let V=N.shadow,J=e.get(N);J.shadowIntensity=V.intensity,J.shadowBias=V.bias,J.shadowNormalBias=V.normalBias,J.shadowRadius=V.radius,J.shadowMapSize=V.mapSize,n.directionalShadow[m]=J,n.directionalShadowMap[m]=W,n.directionalShadowMatrix[m]=N.shadow.matrix,S++}n.directional[m]=O,m++}else if(N.isSpotLight){let O=t.get(N);O.position.setFromMatrixPosition(N.matrixWorld),O.color.copy(B).multiplyScalar(q),O.distance=H,O.coneCos=Math.cos(N.angle),O.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),O.decay=N.decay,n.spot[y]=O;let V=N.shadow;if(N.map&&(n.spotLightMap[v]=N.map,v++,V.updateMatrices(N),N.castShadow&&E++),n.spotLightMatrix[y]=V.matrix,N.castShadow){let J=e.get(N);J.shadowIntensity=V.intensity,J.shadowBias=V.bias,J.shadowNormalBias=V.normalBias,J.shadowRadius=V.radius,J.shadowMapSize=V.mapSize,n.spotShadow[y]=J,n.spotShadowMap[y]=W,_++}y++}else if(N.isRectAreaLight){let O=t.get(N);O.color.copy(B).multiplyScalar(q),O.halfWidth.set(N.width*.5,0,0),O.halfHeight.set(0,N.height*.5,0),n.rectArea[b]=O,b++}else if(N.isPointLight){let O=t.get(N);if(O.color.copy(N.color).multiplyScalar(N.intensity),O.distance=N.distance,O.decay=N.decay,N.castShadow){let V=N.shadow,J=e.get(N);J.shadowIntensity=V.intensity,J.shadowBias=V.bias,J.shadowNormalBias=V.normalBias,J.shadowRadius=V.radius,J.shadowMapSize=V.mapSize,J.shadowCameraNear=V.camera.near,J.shadowCameraFar=V.camera.far,n.pointShadow[p]=J,n.pointShadowMap[p]=W,n.pointShadowMatrix[p]=N.shadow.matrix,M++}n.point[p]=O,p++}else if(N.isHemisphereLight){let O=t.get(N);O.skyColor.copy(N.color).multiplyScalar(q),O.groundColor.copy(N.groundColor).multiplyScalar(q),n.hemi[w]=O,w++}}b>0&&(r.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=St.LTC_FLOAT_1,n.rectAreaLTC2=St.LTC_FLOAT_2):(n.rectAreaLTC1=St.LTC_HALF_1,n.rectAreaLTC2=St.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let A=n.hash;(A.sunLength!==f||A.directionalLength!==m||A.pointLength!==p||A.spotLength!==y||A.rectAreaLength!==b||A.hemiLength!==w||A.numSunShadows!==g||A.numDirectionalShadows!==S||A.numPointShadows!==M||A.numSpotShadows!==_||A.numSpotMaps!==v)&&(n.sun.length=f,n.directional.length=m,n.spot.length=y,n.rectArea.length=b,n.point.length=p,n.hemi.length=w,n.sunShadow.length=g,n.sunShadowMap.length=g,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.directionalShadowMatrix.length=S,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+v-E,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=E,A.sunLength=f,A.directionalLength=m,A.pointLength=p,A.spotLength=y,A.rectAreaLength=b,A.hemiLength=w,A.numSunShadows=g,A.numDirectionalShadows=S,A.numPointShadows=M,A.numSpotShadows=_,A.numSpotMaps=v,n.version=lv++)}function l(c,h){let u=0,d=0,f=0,g=0,x=0,m=0,p=h.matrixWorldInverse;for(let y=0,b=c.length;y<b;y++){let w=c[y];if(w.isSunLight){let S=n.sun[u];S.direction.setFromMatrixPosition(w.matrixWorld),S.direction.transformDirection(p),u++}else if(w.isDirectionalLight){let S=n.directional[d];S.direction.setFromMatrixPosition(w.matrixWorld),i.setFromMatrixPosition(w.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(p),d++}else if(w.isSpotLight){let S=n.spot[g];S.position.setFromMatrixPosition(w.matrixWorld),S.position.applyMatrix4(p),S.direction.setFromMatrixPosition(w.matrixWorld),i.setFromMatrixPosition(w.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(p),g++}else if(w.isRectAreaLight){let S=n.rectArea[x];S.position.setFromMatrixPosition(w.matrixWorld),S.position.applyMatrix4(p),a.identity(),s.copy(w.matrixWorld),s.premultiply(p),a.extractRotation(s),S.halfWidth.set(w.width*.5,0,0),S.halfHeight.set(0,w.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),x++}else if(w.isPointLight){let S=n.point[f];S.position.setFromMatrixPosition(w.matrixWorld),S.position.applyMatrix4(p),f++}else if(w.isHemisphereLight){let S=n.hemi[m];S.direction.setFromMatrixPosition(w.matrixWorld),S.direction.transformDirection(p),m++}}}return{setup:o,setupView:l,state:n}}function ip(r){let t=new hv(r),e=[],n=[],i=[];function s(u){h.camera=u,e.length=0,n.length=0,i.length=0}function a(u){u.isLightProbeGrid?i.push(u):e.push(u)}function o(u){n.push(u)}function l(){t.setup(e),i.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function uv(r){let t=new WeakMap;function e(i,s=0){let a=t.get(i),o;return a===void 0?(o=new ip(r),t.set(i,[o])):s>=a.length?(o=new ip(r),a.push(o)):o=a[s],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var dv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,fv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,pv=[new I(1,0,0),new I(-1,0,0),new I(0,1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1)],mv=[new I(0,-1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1),new I(0,-1,0),new I(0,-1,0)],sp=new Ft,go=new I,Gu=new I;function gv(r,t,e){let n=new gi,i=new gt,s=new gt,a=new ae,o=new Ll,l=new Nl,c={},h=e.maxTextureSize,u={[qn]:on,[on]:qn,[Fe]:Fe},d=new wn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new gt},radius:{value:4}},vertexShader:dv,fragmentShader:fv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let g=new ee;g.setAttribute("position",new $t(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Zt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Xs;let p=this.type;this.render=function(M,_,v){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;this.type===Z0&&(Ut("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Xs);let E=r.getRenderTarget(),A=r.getActiveCubeFace(),P=r.getActiveMipmapLevel(),F=r.state;F.setBlending(qs),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let N=p!==this.type;N&&_.traverse(function(B){B.material&&(Array.isArray(B.material)?B.material.forEach(q=>q.needsUpdate=!0):B.material.needsUpdate=!0)});for(let B=0,q=M.length;B<q;B++){let H=M[B],W=H.shadow;if(W===void 0){Ut("WebGLShadowMap:",H,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;i.copy(W.mapSize);let O=W.getFrameExtents();i.multiply(O),s.copy(W.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(s.x=Math.floor(h/O.x),i.x=s.x*O.x,W.mapSize.x=s.x),i.y>h&&(s.y=Math.floor(h/O.y),i.y=s.y*O.y,W.mapSize.y=s.y));let V=r.state.buffers.depth.getReversed();if(W.camera._reversedDepth=V,W.map===null||N===!0){if(W.map!==null&&(W.map.depthTexture!==null&&(W.map.depthTexture.dispose(),W.map.depthTexture=null),W.map.dispose()),this.type===Vr){if(H.isPointLight){Ut("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}W.map=new Mn(i.x,i.y,{format:ps,type:ln,minFilter:Le,magFilter:Le,generateMipmaps:!1}),W.map.texture.name=H.name+".shadowMap",W.map.depthTexture=new ni(i.x,i.y,sn),W.map.depthTexture.name=H.name+".shadowMapDepth",W.map.depthTexture.format=mi,W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=Ie,W.map.depthTexture.magFilter=Ie}else H.isPointLight?(W.map=new xo(i.x),W.map.depthTexture=new Ha(i.x,ri)):(W.map=new Mn(i.x,i.y),W.map.depthTexture=new ni(i.x,i.y,ri)),W.map.depthTexture.name=H.name+".shadowMap",W.map.depthTexture.format=mi,this.type===Xs?(W.map.depthTexture.compareFunction=V?Eu:Su,W.map.depthTexture.minFilter=Le,W.map.depthTexture.magFilter=Le):(W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=Ie,W.map.depthTexture.magFilter=Ie);W.camera.updateProjectionMatrix()}W.map.isWebGLCubeRenderTarget!==!0&&(W.map.width!==i.x||W.map.height!==i.y)&&W.map.setSize(i.x,i.y);let J=W.map.isWebGLCubeRenderTarget?6:W.getViewportCount();H.isPointLight!==!0&&W.updateMatrices(H,v);let ot=(W.camera.layers.mask&4294967294)!==0?W.camera.layers:v.layers;for(let lt=0;lt<J;lt++){let k=W.getCamera(lt);if(H.isPointLight){let D=W.camera,j=W.matrix,tt=H.distance||D.far;tt!==D.far&&(D.far=tt,D.updateProjectionMatrix()),go.setFromMatrixPosition(H.matrixWorld),D.position.copy(go),Gu.copy(D.position),Gu.add(pv[lt]),D.up.copy(mv[lt]),D.lookAt(Gu),D.updateMatrixWorld(),j.makeTranslation(-go.x,-go.y,-go.z),sp.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),W._frustum.setFromProjectionMatrix(sp,D.coordinateSystem,D.reversedDepth)}if(W.map.isWebGLCubeRenderTarget)r.setRenderTarget(W.map,lt),r.clear();else{lt===0&&(r.setRenderTarget(W.map),r.clear());let D=W.getViewport(lt);a.set(s.x*D.x,s.y*D.y,s.x*D.z,s.y*D.w),F.viewport(a)}n=W.getFrustum(lt),w(_,v,k,H,ot,this.type)}W.isPointLightShadow!==!0&&this.type===Vr&&y(W,v),W.needsUpdate=!1}p=this.type,m.needsUpdate=!1,r.setRenderTarget(E,A,P)};function y(M,_){let v=t.update(x);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null?M.mapPass=new Mn(i.x,i.y,{format:ps,type:ln}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,r.setRenderTarget(M.mapPass),r.clear(),r.renderBufferDirect(_,null,v,d,x,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,r.setRenderTarget(M.map),r.clear(),r.renderBufferDirect(_,null,v,f,x,null)}function b(M,_,v,E){let A=null,P=v.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(P!==void 0)A=P;else if(A=v.isPointLight===!0?l:o,r.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let F=A.uuid,N=_.uuid,B=c[F];B===void 0&&(B={},c[F]=B);let q=B[N];q===void 0&&(q=A.clone(),B[N]=q,_.addEventListener("dispose",S)),A=q}if(A.visible=_.visible,A.wireframe=_.wireframe,E===Vr?A.side=_.shadowSide!==null?_.shadowSide:_.side:A.side=_.shadowSide!==null?_.shadowSide:u[_.side],A.alphaMap=_.alphaMap,A.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,A.map=_.map,A.clipShadows=_.clipShadows,A.clippingPlanes=_.clippingPlanes,A.clipIntersection=_.clipIntersection,A.displacementMap=_.displacementMap,A.displacementScale=_.displacementScale,A.displacementBias=_.displacementBias,A.wireframeLinewidth=_.wireframeLinewidth,A.linewidth=_.linewidth,v.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let F=r.properties.get(A);F.light=v}return A}function w(M,_,v,E,A,P){if(M.visible===!1)return;if(M.layers.test(A)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&P===Vr)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,M.matrixWorld);let B=t.update(M),q=M.material;if(Array.isArray(q)){let H=B.groups;for(let W=0,O=H.length;W<O;W++){let V=H[W],J=q[V.materialIndex];if(J&&J.visible){let ot=b(M,J,E,P);M.onBeforeShadow(r,M,_,v,B,ot,V),r.renderBufferDirect(v,null,B,ot,M,V),M.onAfterShadow(r,M,_,v,B,ot,V)}}}else if(q.visible){let H=b(M,q,E,P);M.onBeforeShadow(r,M,_,v,B,H,null),r.renderBufferDirect(v,null,B,H,M,null),M.onAfterShadow(r,M,_,v,B,H,null)}}let N=M.children;for(let B=0,q=N.length;B<q;B++)w(N[B],_,v,E,A,P)}function S(M){M.target.removeEventListener("dispose",S);for(let v in c){let E=c[v],A=M.target.uuid;A in E&&(E[A].dispose(),delete E[A])}}}function _v(r,t){function e(){let L=!1,U=new ae,X=null,K=new ae(0,0,0,0);return{setMask:function(st){X!==st&&!L&&(r.colorMask(st,st,st,st),X=st)},setLocked:function(st){L=st},setClear:function(st,at,vt,rt,pt){pt===!0&&(st*=rt,at*=rt,vt*=rt),U.set(st,at,vt,rt),K.equals(U)===!1&&(r.clearColor(st,at,vt,rt),K.copy(U))},reset:function(){L=!1,X=null,K.set(-1,0,0,0)}}}function n(){let L=!1,U=!1,X=null,K=null,st=null;return{setReversed:function(at){if(U!==at){let vt=t.get("EXT_clip_control");at?vt.clipControlEXT(vt.LOWER_LEFT_EXT,vt.ZERO_TO_ONE_EXT):vt.clipControlEXT(vt.LOWER_LEFT_EXT,vt.NEGATIVE_ONE_TO_ONE_EXT),U=at;let rt=st;st=null,this.setClear(rt)}},getReversed:function(){return U},setTest:function(at){at?ct(r.DEPTH_TEST):Ct(r.DEPTH_TEST)},setMask:function(at){X!==at&&!L&&(r.depthMask(at),X=at)},setFunc:function(at){if(U&&(at=Nf[at]),K!==at){switch(at){case ul:r.depthFunc(r.NEVER);break;case dl:r.depthFunc(r.ALWAYS);break;case fl:r.depthFunc(r.LESS);break;case Er:r.depthFunc(r.LEQUAL);break;case pl:r.depthFunc(r.EQUAL);break;case ml:r.depthFunc(r.GEQUAL);break;case gl:r.depthFunc(r.GREATER);break;case _l:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}K=at}},setLocked:function(at){L=at},setClear:function(at){st!==at&&(st=at,U&&(at=1-at),r.clearDepth(at))},reset:function(){L=!1,X=null,K=null,st=null,U=!1}}}function i(){let L=!1,U=null,X=null,K=null,st=null,at=null,vt=null,rt=null,pt=null;return{setTest:function(yt){L||(yt?ct(r.STENCIL_TEST):Ct(r.STENCIL_TEST))},setMask:function(yt){U!==yt&&!L&&(r.stencilMask(yt),U=yt)},setFunc:function(yt,dt,At){(X!==yt||K!==dt||st!==At)&&(r.stencilFunc(yt,dt,At),X=yt,K=dt,st=At)},setOp:function(yt,dt,At){(at!==yt||vt!==dt||rt!==At)&&(r.stencilOp(yt,dt,At),at=yt,vt=dt,rt=At)},setLocked:function(yt){L=yt},setClear:function(yt){pt!==yt&&(r.clearStencil(yt),pt=yt)},reset:function(){L=!1,U=null,X=null,K=null,st=null,at=null,vt=null,rt=null,pt=null}}}let s=new e,a=new n,o=new i,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,g=[],x=null,m=!1,p=null,y=null,b=null,w=null,S=null,M=null,_=null,v=new wt(0,0,0),E=0,A=!1,P=null,F=null,N=null,B=null,q=null,H=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS),W=!1,O=0,V=r.getParameter(r.VERSION);V.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(V)[1]),W=O>=1):V.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),W=O>=2);let J=null,ot={},lt=r.getParameter(r.SCISSOR_BOX),k=r.getParameter(r.VIEWPORT),D=new ae().fromArray(lt),j=new ae().fromArray(k);function tt(L,U,X,K){let st=new Uint8Array(4),at=r.createTexture();r.bindTexture(L,at),r.texParameteri(L,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(L,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let vt=0;vt<X;vt++)L===r.TEXTURE_3D||L===r.TEXTURE_2D_ARRAY?r.texImage3D(U,0,r.RGBA,1,1,K,0,r.RGBA,r.UNSIGNED_BYTE,st):r.texImage2D(U+vt,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,st);return at}let ut={};ut[r.TEXTURE_2D]=tt(r.TEXTURE_2D,r.TEXTURE_2D,1),ut[r.TEXTURE_CUBE_MAP]=tt(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),ut[r.TEXTURE_2D_ARRAY]=tt(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),ut[r.TEXTURE_3D]=tt(r.TEXTURE_3D,r.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ct(r.DEPTH_TEST),a.setFunc(Er),pe(!1),ue(ru),ct(r.CULL_FACE),le(qs);function ct(L){h[L]!==!0&&(r.enable(L),h[L]=!0)}function Ct(L){h[L]!==!1&&(r.disable(L),h[L]=!1)}function re(L,U){return L===r.FRAMEBUFFER?d[r.DRAW_FRAMEBUFFER]===U&&d[r.READ_FRAMEBUFFER]===U?!1:(r.bindFramebuffer(r.FRAMEBUFFER,U),d[r.DRAW_FRAMEBUFFER]=U,d[r.READ_FRAMEBUFFER]=U,!0):d[L]===U?!1:(r.bindFramebuffer(L,U),d[L]=U,!0)}function It(L){return L===r.FRAMEBUFFER&&(L=r.DRAW_FRAMEBUFFER),d[L]||null}function jt(L,U){let X=g,K=!1;if(L){X=f.get(U),X===void 0&&(X=[],f.set(U,X));let st=L.textures;if(X.length!==st.length||X[0]!==r.COLOR_ATTACHMENT0){for(let at=0,vt=st.length;at<vt;at++)X[at]=r.COLOR_ATTACHMENT0+at;X.length=st.length,K=!0}}else X[0]!==r.BACK&&(X[0]=r.BACK,K=!0);K&&r.drawBuffers(X)}function oe(L){return x!==L?(r.useProgram(L),x=L,!0):!1}let Ot={[Ys]:r.FUNC_ADD,[$0]:r.FUNC_SUBTRACT,[j0]:r.FUNC_REVERSE_SUBTRACT};Ot[Q0]=r.MIN,Ot[tf]=r.MAX;let Re={[ef]:r.ZERO,[nf]:r.ONE,[sf]:r.SRC_COLOR,[lu]:r.SRC_ALPHA,[hf]:r.SRC_ALPHA_SATURATE,[lf]:r.DST_COLOR,[af]:r.DST_ALPHA,[rf]:r.ONE_MINUS_SRC_COLOR,[cu]:r.ONE_MINUS_SRC_ALPHA,[cf]:r.ONE_MINUS_DST_COLOR,[of]:r.ONE_MINUS_DST_ALPHA,[uf]:r.CONSTANT_COLOR,[df]:r.ONE_MINUS_CONSTANT_COLOR,[ff]:r.CONSTANT_ALPHA,[pf]:r.ONE_MINUS_CONSTANT_ALPHA};function le(L,U,X,K,st,at,vt,rt,pt,yt){if(L===qs){m===!0&&(Ct(r.BLEND),m=!1);return}if(m===!1&&(ct(r.BLEND),m=!0),L!==J0){if(L!==p||yt!==A){if((y!==Ys||S!==Ys)&&(r.blendEquation(r.FUNC_ADD),y=Ys,S=Ys),yt)switch(L){case Gr:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case no:r.blendFunc(r.ONE,r.ONE);break;case au:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case ou:r.blendFuncSeparate(r.DST_COLOR,r.ONE_MINUS_SRC_ALPHA,r.ZERO,r.ONE);break;default:Vt("WebGLState: Invalid blending: ",L);break}else switch(L){case Gr:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case no:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE,r.ONE,r.ONE);break;case au:Vt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ou:Vt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Vt("WebGLState: Invalid blending: ",L);break}b=null,w=null,M=null,_=null,v.set(0,0,0),E=0,p=L,A=yt}return}st=st||U,at=at||X,vt=vt||K,(U!==y||st!==S)&&(r.blendEquationSeparate(Ot[U],Ot[st]),y=U,S=st),(X!==b||K!==w||at!==M||vt!==_)&&(r.blendFuncSeparate(Re[X],Re[K],Re[at],Re[vt]),b=X,w=K,M=at,_=vt),(rt.equals(v)===!1||pt!==E)&&(r.blendColor(rt.r,rt.g,rt.b,pt),v.copy(rt),E=pt),p=L,A=!1}function Me(L,U){L.side===Fe?Ct(r.CULL_FACE):ct(r.CULL_FACE);let X=L.side===on;U&&(X=!X),pe(X),L.blending===Gr&&L.transparent===!1?le(qs):le(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),s.setMask(L.colorWrite);let K=L.stencilWrite;o.setTest(K),K&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Be(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?ct(r.SAMPLE_ALPHA_TO_COVERAGE):Ct(r.SAMPLE_ALPHA_TO_COVERAGE)}function pe(L){P!==L&&(L?r.frontFace(r.CW):r.frontFace(r.CCW),P=L)}function ue(L){L!==Y0?(ct(r.CULL_FACE),L!==F&&(L===ru?r.cullFace(r.BACK):L===K0?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):Ct(r.CULL_FACE),F=L}function he(L){L!==N&&(W&&r.lineWidth(L),N=L)}function Be(L,U,X){L?(ct(r.POLYGON_OFFSET_FILL),(B!==U||q!==X)&&(B=U,q=X,a.getReversed()&&(U=-U,X=-X),r.polygonOffset(U,X))):Ct(r.POLYGON_OFFSET_FILL)}function tn(L){L?ct(r.SCISSOR_TEST):Ct(r.SCISSOR_TEST)}function Ye(L){L===void 0&&(L=r.TEXTURE0+H-1),J!==L&&(r.activeTexture(L),J=L)}function G(L,U,X){X===void 0&&(J===null?X=r.TEXTURE0+H-1:X=J);let K=ot[X];K===void 0&&(K={type:void 0,texture:void 0},ot[X]=K),(K.type!==L||K.texture!==U)&&(J!==X&&(r.activeTexture(X),J=X),r.bindTexture(L,U||ut[L]),K.type=L,K.texture=U)}function hn(){let L=ot[J];L!==void 0&&L.type!==void 0&&(r.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function Te(){try{r.compressedTexImage2D(...arguments)}catch(L){Vt("WebGLState:",L)}}function we(){try{r.compressedTexImage3D(...arguments)}catch(L){Vt("WebGLState:",L)}}function ft(){try{r.texSubImage2D(...arguments)}catch(L){Vt("WebGLState:",L)}}function ke(){try{r.texSubImage3D(...arguments)}catch(L){Vt("WebGLState:",L)}}function Ht(){try{r.compressedTexSubImage2D(...arguments)}catch(L){Vt("WebGLState:",L)}}function qt(){try{r.compressedTexSubImage3D(...arguments)}catch(L){Vt("WebGLState:",L)}}function C(){try{r.texStorage2D(...arguments)}catch(L){Vt("WebGLState:",L)}}function T(){try{r.texStorage3D(...arguments)}catch(L){Vt("WebGLState:",L)}}function Y(){try{r.texImage2D(...arguments)}catch(L){Vt("WebGLState:",L)}}function ht(){try{r.texImage3D(...arguments)}catch(L){Vt("WebGLState:",L)}}function it(L){return u[L]!==void 0?u[L]:r.getParameter(L)}function mt(L,U){u[L]!==U&&(r.pixelStorei(L,U),u[L]=U)}function xt(L){D.equals(L)===!1&&(r.scissor(L.x,L.y,L.z,L.w),D.copy(L))}function et(L){j.equals(L)===!1&&(r.viewport(L.x,L.y,L.z,L.w),j.copy(L))}function nt(L,U){let X=c.get(U);X===void 0&&(X=new WeakMap,c.set(U,X));let K=X.get(L);K===void 0&&(K=r.getUniformBlockIndex(U,L.name),r.uniformBlockBinding(U,K,K),X.set(L,K))}function _t(L,U,X){let st=c.get(U).get(L);l[st]!==X&&(r.bindBufferBase(r.UNIFORM_BUFFER,st,X),l[st]=X)}function Rt(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),a.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),r.pixelStorei(r.PACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.BROWSER_DEFAULT_WEBGL),r.pixelStorei(r.PACK_ROW_LENGTH,0),r.pixelStorei(r.PACK_SKIP_PIXELS,0),r.pixelStorei(r.PACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_ROW_LENGTH,0),r.pixelStorei(r.UNPACK_IMAGE_HEIGHT,0),r.pixelStorei(r.UNPACK_SKIP_PIXELS,0),r.pixelStorei(r.UNPACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_SKIP_IMAGES,0),h={},u={},J=null,ot={},d={},l={},f=new WeakMap,g=[],x=null,m=!1,p=null,y=null,b=null,w=null,S=null,M=null,_=null,v=new wt(0,0,0),E=0,A=!1,P=null,F=null,N=null,B=null,q=null,D.set(0,0,r.canvas.width,r.canvas.height),j.set(0,0,r.canvas.width,r.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:ct,disable:Ct,bindFramebuffer:re,getBoundFramebuffer:It,drawBuffers:jt,useProgram:oe,setBlending:le,setMaterial:Me,setFlipSided:pe,setCullFace:ue,setLineWidth:he,setPolygonOffset:Be,setScissorTest:tn,activeTexture:Ye,bindTexture:G,unbindTexture:hn,compressedTexImage2D:Te,compressedTexImage3D:we,texImage2D:Y,texImage3D:ht,pixelStorei:mt,getParameter:it,updateUBOMapping:nt,uniformBlockBinding:_t,texStorage2D:C,texStorage3D:T,texSubImage2D:ft,texSubImage3D:ke,compressedTexSubImage2D:Ht,compressedTexSubImage3D:qt,scissor:xt,viewport:et,reset:Rt}}function xv(r,t,e,n,i,s,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new gt,h=new WeakMap,u=new Set,d,f=new WeakMap,g=new Set,x=new FinalizationRegistry(C=>g.delete(C)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(C,T){return m?new OffscreenCanvas(C,T):Ar("canvas")}function y(C,T,Y){let ht=1,it=qt(C);if((it.width>Y||it.height>Y)&&(ht=Y/Math.max(it.width,it.height)),ht<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let mt=Math.floor(ht*it.width),xt=Math.floor(ht*it.height);d===void 0&&(d=p(mt,xt));let et=T?p(mt,xt):d;return et.width=mt,et.height=xt,et.getContext("2d").drawImage(C,0,0,mt,xt),Ut("WebGLRenderer: Texture has been resized from ("+it.width+"x"+it.height+") to ("+mt+"x"+xt+")."),et}else return"data"in C&&Ut("WebGLRenderer: Image in DataTexture is too big ("+it.width+"x"+it.height+")."),C;return C}function b(C){return C.type===sn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function w(C){r.generateMipmap(C)}function S(C){return C.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?r.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function M(C,T,Y,ht,it,mt=!1){if(C!==null){if(r[C]!==void 0)return r[C];Ut("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let xt;ht&&(xt=t.get("EXT_texture_norm16"),xt||Ut("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let et=T;if(T===r.RED&&(Y===r.FLOAT&&(et=r.R32F),Y===r.HALF_FLOAT&&(et=r.R16F),Y===r.UNSIGNED_BYTE&&(et=r.R8),Y===r.UNSIGNED_SHORT&&xt&&(et=xt.R16_EXT),Y===r.SHORT&&xt&&(et=xt.R16_SNORM_EXT)),T===r.RED_INTEGER&&(Y===r.UNSIGNED_BYTE&&(et=r.R8UI),Y===r.UNSIGNED_SHORT&&(et=r.R16UI),Y===r.UNSIGNED_INT&&(et=r.R32UI),Y===r.BYTE&&(et=r.R8I),Y===r.SHORT&&(et=r.R16I),Y===r.INT&&(et=r.R32I)),T===r.RG&&(Y===r.FLOAT&&(et=r.RG32F),Y===r.HALF_FLOAT&&(et=r.RG16F),Y===r.UNSIGNED_BYTE&&(et=r.RG8),Y===r.UNSIGNED_SHORT&&xt&&(et=xt.RG16_EXT),Y===r.SHORT&&xt&&(et=xt.RG16_SNORM_EXT)),T===r.RG_INTEGER&&(Y===r.UNSIGNED_BYTE&&(et=r.RG8UI),Y===r.UNSIGNED_SHORT&&(et=r.RG16UI),Y===r.UNSIGNED_INT&&(et=r.RG32UI),Y===r.BYTE&&(et=r.RG8I),Y===r.SHORT&&(et=r.RG16I),Y===r.INT&&(et=r.RG32I)),T===r.RGB_INTEGER&&(Y===r.UNSIGNED_BYTE&&(et=r.RGB8UI),Y===r.UNSIGNED_SHORT&&(et=r.RGB16UI),Y===r.UNSIGNED_INT&&(et=r.RGB32UI),Y===r.BYTE&&(et=r.RGB8I),Y===r.SHORT&&(et=r.RGB16I),Y===r.INT&&(et=r.RGB32I)),T===r.RGBA_INTEGER&&(Y===r.UNSIGNED_BYTE&&(et=r.RGBA8UI),Y===r.UNSIGNED_SHORT&&(et=r.RGBA16UI),Y===r.UNSIGNED_INT&&(et=r.RGBA32UI),Y===r.BYTE&&(et=r.RGBA8I),Y===r.SHORT&&(et=r.RGBA16I),Y===r.INT&&(et=r.RGBA32I)),T===r.RGB&&(Y===r.UNSIGNED_SHORT&&xt&&(et=xt.RGB16_EXT),Y===r.SHORT&&xt&&(et=xt.RGB16_SNORM_EXT),Y===r.UNSIGNED_INT_5_9_9_9_REV&&(et=r.RGB9_E5),Y===r.UNSIGNED_INT_10F_11F_11F_REV&&(et=r.R11F_G11F_B10F)),T===r.RGBA){let nt=mt?Pa:Qt.getTransfer(it);Y===r.FLOAT&&(et=r.RGBA32F),Y===r.HALF_FLOAT&&(et=r.RGBA16F),Y===r.UNSIGNED_BYTE&&(et=nt===ye?r.SRGB8_ALPHA8:r.RGBA8),Y===r.UNSIGNED_SHORT&&xt&&(et=xt.RGBA16_EXT),Y===r.SHORT&&xt&&(et=xt.RGBA16_SNORM_EXT),Y===r.UNSIGNED_SHORT_4_4_4_4&&(et=r.RGBA4),Y===r.UNSIGNED_SHORT_5_5_5_1&&(et=r.RGB5_A1)}return(et===r.R16F||et===r.R32F||et===r.RG16F||et===r.RG32F||et===r.RGBA16F||et===r.RGBA32F)&&t.get("EXT_color_buffer_float"),et}function _(C,T){let Y;return C?T===null||T===ri||T===Zs?Y=r.DEPTH24_STENCIL8:T===sn?Y=r.DEPTH32F_STENCIL8:T===Xr&&(Y=r.DEPTH24_STENCIL8,Ut("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===ri||T===Zs?Y=r.DEPTH_COMPONENT24:T===sn?Y=r.DEPTH_COMPONENT32F:T===Xr&&(Y=r.DEPTH_COMPONENT16),Y}function v(C,T){return b(C)===!0||C.isFramebufferTexture&&C.minFilter!==Ie&&C.minFilter!==Le?Math.log2(Math.max(T.width,T.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?T.mipmaps.length:1}function E(C){let T=new WeakRef(C);n.get(C).__ref=T,g.add(T),x.register(C,T,T)}function A(C){let T=n.get(C).__ref;T!==void 0&&(g.delete(T),x.unregister(T))}function P(C){N(C.target)}function F(C){B(C.target)}function N(C){C.removeEventListener("dispose",P),A(C),H(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&u.delete(C)}function B(C){C.removeEventListener("dispose",F),A(C),O(C)}function q(){for(let C of g){let T=C.deref();T!==void 0&&(T.isRenderTarget===!0?B(T):N(T))}g.clear(),u.clear()}function H(C){let T=n.get(C);if(T.__webglInit===void 0)return;let Y=C.source,ht=f.get(Y);if(ht){let it=ht[T.__cacheKey];it.usedTimes--,it.usedTimes===0&&W(C),Object.keys(ht).length===0&&f.delete(Y)}n.remove(C)}function W(C){let T=n.get(C);r.deleteTexture(T.__webglTexture);let Y=C.source,ht=f.get(Y);delete ht[T.__cacheKey],a.memory.textures--}function O(C){let T=n.get(C);T.__depthDisposeCallback&&T.__depthDisposeCallback();let Y=C.depthTexture;if(Y&&Y.renderTarget===C&&N(Y),C.isWebGLCubeRenderTarget)for(let it=0;it<6;it++){if(Array.isArray(T.__webglFramebuffer[it]))for(let mt=0;mt<T.__webglFramebuffer[it].length;mt++)r.deleteFramebuffer(T.__webglFramebuffer[it][mt]);else r.deleteFramebuffer(T.__webglFramebuffer[it]);T.__webglDepthbuffer&&r.deleteRenderbuffer(T.__webglDepthbuffer[it])}else{if(Array.isArray(T.__webglFramebuffer))for(let it=0;it<T.__webglFramebuffer.length;it++)r.deleteFramebuffer(T.__webglFramebuffer[it]);else r.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&r.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&r.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let it=0;it<T.__webglColorRenderbuffer.length;it++)T.__webglColorRenderbuffer[it]&&r.deleteRenderbuffer(T.__webglColorRenderbuffer[it]);T.__webglDepthRenderbuffer&&r.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let ht=C.textures;for(let it=0,mt=ht.length;it<mt;it++){let xt=n.get(ht[it]);xt.__webglTexture&&(r.deleteTexture(xt.__webglTexture),a.memory.textures--),n.remove(ht[it])}n.remove(C)}let V=0;function J(){V=0}function ot(){return V}function lt(C){V=C}function k(){let C=V;return C>=i.maxTextures&&Ut("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+i.maxTextures),V+=1,C}function D(C){let T=[];return T.push(C.wrapS),T.push(C.wrapT),T.push(C.wrapR||0),T.push(C.magFilter),T.push(C.minFilter),T.push(C.anisotropy),T.push(C.internalFormat),T.push(C.format),T.push(C.type),T.push(C.generateMipmaps),T.push(C.mipmapsAutoUpdate),T.push(C.premultiplyAlpha),T.push(C.flipY),T.push(C.unpackAlignment),T.push(C.colorSpace),T.join()}function j(C,T){let Y=n.get(C);if(C.isVideoTexture&&ke(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&Y.__version!==C.version){let ht=C.image;if(ht===null)Ut("WebGLRenderer: Texture marked for update but no image data found.");else if(ht.complete===!1)Ut("WebGLRenderer: Texture marked for update but image is incomplete");else{le(Y,C,T);return}}else C.isExternalTexture&&(Y.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(r.TEXTURE_2D,Y.__webglTexture,r.TEXTURE0+T)}function tt(C,T){let Y=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&Y.__version!==C.version){le(Y,C,T);return}else C.isExternalTexture&&(Y.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(r.TEXTURE_2D_ARRAY,Y.__webglTexture,r.TEXTURE0+T)}function ut(C,T){let Y=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&Y.__version!==C.version){le(Y,C,T);return}e.bindTexture(r.TEXTURE_3D,Y.__webglTexture,r.TEXTURE0+T)}function ct(C,T){let Y=n.get(C);if(C.version>0&&Y.__version!==C.version){Me(Y,C,T);return}e.bindTexture(r.TEXTURE_CUBE_MAP,Y.__webglTexture,r.TEXTURE0+T)}let Ct={[Hn]:r.REPEAT,[mn]:r.CLAMP_TO_EDGE,[is]:r.MIRRORED_REPEAT},re={[Ie]:r.NEAREST,[Wr]:r.NEAREST_MIPMAP_NEAREST,[ro]:r.NEAREST_MIPMAP_LINEAR,[Le]:r.LINEAR,[Wl]:r.LINEAR_MIPMAP_NEAREST,[si]:r.LINEAR_MIPMAP_LINEAR},It={[Ef]:r.NEVER,[Tu]:r.ALWAYS,[Tf]:r.LESS,[Su]:r.LEQUAL,[Af]:r.EQUAL,[Eu]:r.GEQUAL,[Rf]:r.GREATER,[Cf]:r.NOTEQUAL};function jt(C,T){let Y=T.magFilter,ht=T.minFilter;if(T.type===sn&&T.format!==mi&&T.format!==vi&&t.has("OES_texture_float_linear")===!1&&((Y!==Ie||ht!==Ie&&ht!==Wr)&&zn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),Y=Ie,ht=ht!==Ie&&ht!==Le&&T.mipmaps.length>0?Wr:Ie),r.texParameteri(C,r.TEXTURE_WRAP_S,Ct[T.wrapS]),r.texParameteri(C,r.TEXTURE_WRAP_T,Ct[T.wrapT]),(C===r.TEXTURE_3D||C===r.TEXTURE_2D_ARRAY)&&r.texParameteri(C,r.TEXTURE_WRAP_R,Ct[T.wrapR]),r.texParameteri(C,r.TEXTURE_MAG_FILTER,re[Y]),r.texParameteri(C,r.TEXTURE_MIN_FILTER,re[ht]),T.compareFunction&&(r.texParameteri(C,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(C,r.TEXTURE_COMPARE_FUNC,It[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===Ie||T.minFilter!==ro&&T.minFilter!==si||T.type===sn&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let it=t.get("EXT_texture_filter_anisotropic");r.texParameterf(C,it.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,i.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function oe(C,T){let Y=!1;C.__webglInit===void 0&&(C.__webglInit=!0,T.addEventListener("dispose",P),E(T));let ht=T.source,it=f.get(ht);it===void 0&&(it={},f.set(ht,it));let mt=D(T);if(mt!==C.__cacheKey){it[mt]===void 0&&(it[mt]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,Y=!0),it[mt].usedTimes++;let xt=it[C.__cacheKey];xt!==void 0&&(it[C.__cacheKey].usedTimes--,xt.usedTimes===0&&W(T)),C.__cacheKey=mt,C.__webglTexture=it[mt].texture}return Y}function Ot(C,T,Y){return Math.floor(Math.floor(C/Y)/T)}function Re(C,T,Y,ht){let mt=C.updateRanges;if(mt.length===0)e.texSubImage2D(r.TEXTURE_2D,0,0,0,T.width,T.height,Y,ht,T.data);else{mt.sort((Rt,L)=>Rt.start-L.start);let xt=0;for(let Rt=1;Rt<mt.length;Rt++){let L=mt[xt],U=mt[Rt],X=L.start+L.count,K=Ot(U.start,T.width,4),st=Ot(L.start,T.width,4);U.start<=X+1&&K===st&&Ot(U.start+U.count-1,T.width,4)===K?L.count=Math.max(L.count,U.start+U.count-L.start):(++xt,mt[xt]=U)}mt.length=xt+1;let et=e.getParameter(r.UNPACK_ROW_LENGTH),nt=e.getParameter(r.UNPACK_SKIP_PIXELS),_t=e.getParameter(r.UNPACK_SKIP_ROWS);e.pixelStorei(r.UNPACK_ROW_LENGTH,T.width);for(let Rt=0,L=mt.length;Rt<L;Rt++){let U=mt[Rt],X=Math.floor(U.start/4),K=Math.ceil(U.count/4),st=X%T.width,at=Math.floor(X/T.width),vt=K,rt=1;e.pixelStorei(r.UNPACK_SKIP_PIXELS,st),e.pixelStorei(r.UNPACK_SKIP_ROWS,at),e.texSubImage2D(r.TEXTURE_2D,0,st,at,vt,rt,Y,ht,T.data)}C.clearUpdateRanges(),e.pixelStorei(r.UNPACK_ROW_LENGTH,et),e.pixelStorei(r.UNPACK_SKIP_PIXELS,nt),e.pixelStorei(r.UNPACK_SKIP_ROWS,_t)}}function le(C,T,Y){let ht=r.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(ht=r.TEXTURE_2D_ARRAY),T.isData3DTexture&&(ht=r.TEXTURE_3D);let it=oe(C,T),mt=T.source;e.bindTexture(ht,C.__webglTexture,r.TEXTURE0+Y);let xt=n.get(mt);if(mt.version!==xt.__version||it===!0){if(e.activeTexture(r.TEXTURE0+Y),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let rt=Qt.getPrimaries(Qt.workingColorSpace),pt=T.colorSpace===ai?null:Qt.getPrimaries(T.colorSpace),yt=T.colorSpace===ai||rt===pt?r.NONE:r.BROWSER_DEFAULT_WEBGL;e.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,yt)}e.pixelStorei(r.UNPACK_ALIGNMENT,T.unpackAlignment);let nt=y(T.image,!1,i.maxTextureSize);nt=Ht(T,nt);let _t=s.convert(T.format,T.colorSpace),Rt=s.convert(T.type),L=M(T.internalFormat,_t,Rt,T.normalized,T.colorSpace,T.isVideoTexture);jt(ht,T);let U,X=T.mipmaps,K=T.isVideoTexture!==!0,st=xt.__version===void 0||it===!0,at=mt.dataReady,vt=v(T,nt);if(T.isDepthTexture)L=_(T.format===vi,T.type),st&&(K?e.texStorage2D(r.TEXTURE_2D,1,L,nt.width,nt.height):e.texImage2D(r.TEXTURE_2D,0,L,nt.width,nt.height,0,_t,Rt,null));else if(T.isDataTexture)if(X.length>0){K&&st&&e.texStorage2D(r.TEXTURE_2D,vt,L,X[0].width,X[0].height);for(let rt=0,pt=X.length;rt<pt;rt++)U=X[rt],K?at&&e.texSubImage2D(r.TEXTURE_2D,rt,0,0,U.width,U.height,_t,Rt,U.data):e.texImage2D(r.TEXTURE_2D,rt,L,U.width,U.height,0,_t,Rt,U.data);T.generateMipmaps=!1}else K?(st&&e.texStorage2D(r.TEXTURE_2D,vt,L,nt.width,nt.height),at&&Re(T,nt,_t,Rt)):e.texImage2D(r.TEXTURE_2D,0,L,nt.width,nt.height,0,_t,Rt,nt.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){K&&st&&e.texStorage3D(r.TEXTURE_2D_ARRAY,vt,L,X[0].width,X[0].height,nt.depth);for(let rt=0,pt=X.length;rt<pt;rt++)if(U=X[rt],T.format!==Yn)if(_t!==null)if(K){if(at)if(T.layerUpdates.size>0){let yt=Fu(U.width,U.height,T.format,T.type);for(let dt of T.layerUpdates){let At=U.data.subarray(dt*yt/U.data.BYTES_PER_ELEMENT,(dt+1)*yt/U.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,rt,0,0,dt,U.width,U.height,1,_t,At)}}else e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,rt,0,0,0,U.width,U.height,nt.depth,_t,U.data)}else e.compressedTexImage3D(r.TEXTURE_2D_ARRAY,rt,L,U.width,U.height,nt.depth,0,U.data,0,0);else Ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else K?at&&e.texSubImage3D(r.TEXTURE_2D_ARRAY,rt,0,0,0,U.width,U.height,nt.depth,_t,Rt,U.data):e.texImage3D(r.TEXTURE_2D_ARRAY,rt,L,U.width,U.height,nt.depth,0,_t,Rt,U.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{K&&st&&e.texStorage2D(r.TEXTURE_2D,vt,L,X[0].width,X[0].height);for(let rt=0,pt=X.length;rt<pt;rt++)U=X[rt],T.format!==Yn?_t!==null?K?at&&e.compressedTexSubImage2D(r.TEXTURE_2D,rt,0,0,U.width,U.height,_t,U.data):e.compressedTexImage2D(r.TEXTURE_2D,rt,L,U.width,U.height,0,U.data):Ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):K?at&&e.texSubImage2D(r.TEXTURE_2D,rt,0,0,U.width,U.height,_t,Rt,U.data):e.texImage2D(r.TEXTURE_2D,rt,L,U.width,U.height,0,_t,Rt,U.data)}else if(T.isDataArrayTexture)if(K){if(st&&e.texStorage3D(r.TEXTURE_2D_ARRAY,vt,L,nt.width,nt.height,nt.depth),at)if(T.layerUpdates.size>0){let rt=Fu(nt.width,nt.height,T.format,T.type);for(let pt of T.layerUpdates){let yt=nt.data.subarray(pt*rt/nt.data.BYTES_PER_ELEMENT,(pt+1)*rt/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,pt,nt.width,nt.height,1,_t,Rt,yt)}T.clearLayerUpdates()}else e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,_t,Rt,nt.data)}else e.texImage3D(r.TEXTURE_2D_ARRAY,0,L,nt.width,nt.height,nt.depth,0,_t,Rt,nt.data);else if(T.isData3DTexture)K?(st&&e.texStorage3D(r.TEXTURE_3D,vt,L,nt.width,nt.height,nt.depth),at&&e.texSubImage3D(r.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,_t,Rt,nt.data)):e.texImage3D(r.TEXTURE_3D,0,L,nt.width,nt.height,nt.depth,0,_t,Rt,nt.data);else if(T.isFramebufferTexture){if(st)if(K)e.texStorage2D(r.TEXTURE_2D,vt,L,nt.width,nt.height);else{let rt=nt.width,pt=nt.height;for(let yt=0;yt<vt;yt++)e.texImage2D(r.TEXTURE_2D,yt,L,rt,pt,0,_t,Rt,null),rt>>=1,pt>>=1}}else if(T.isHTMLTexture){if(typeof r.texElementSubImage2D=="function"){let rt=r.canvas;if(rt.getAttribute("content")!=="drawable"&&rt.setAttribute("content","drawable"),nt.hasAttribute("drawable")||nt.setAttribute("drawable",""),nt.parentNode!==rt){rt.appendChild(nt),u.add(T),rt.onpaint=At=>{let Yt=At.changedElements;for(let Ne of u)Yt.includes(Ne.image)&&(Ne.needsUpdate=!0)},rt.requestPaint();return}let pt;try{pt=rt.getElementImageDefaultSize(nt)}catch(At){if(At.name!=="InvalidStateError")throw At;rt.requestPaint();return}let yt=Math.ceil(pt.width),dt=Math.ceil(pt.height);if(yt===0||dt===0)return;(st||C.__width!==yt||C.__height!==dt)&&(e.texImage2D(r.TEXTURE_2D,0,r.RGBA8,yt,dt,0,r.RGBA,r.UNSIGNED_BYTE,null),C.__width=yt,C.__height=dt),r.texElementSubImage2D(r.TEXTURE_2D,0,0,0,nt,{width:yt,height:dt}),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE)}}else if(X.length>0){if(K&&st){let rt=qt(X[0]);e.texStorage2D(r.TEXTURE_2D,vt,L,rt.width,rt.height)}for(let rt=0,pt=X.length;rt<pt;rt++)U=X[rt],K?at&&e.texSubImage2D(r.TEXTURE_2D,rt,0,0,_t,Rt,U):e.texImage2D(r.TEXTURE_2D,rt,L,_t,Rt,U);T.generateMipmaps=!1}else if(K){if(st){let rt=qt(nt);e.texStorage2D(r.TEXTURE_2D,vt,L,rt.width,rt.height)}at&&e.texSubImage2D(r.TEXTURE_2D,0,0,0,_t,Rt,nt)}else e.texImage2D(r.TEXTURE_2D,0,L,_t,Rt,nt);b(T)&&T.mipmapsAutoUpdate===!0&&w(ht),xt.__version=mt.version,T.onUpdate&&T.onUpdate(T)}C.__version=T.version}function Me(C,T,Y){if(T.image.length!==6)return;let ht=oe(C,T),it=T.source;e.bindTexture(r.TEXTURE_CUBE_MAP,C.__webglTexture,r.TEXTURE0+Y);let mt=n.get(it);if(it.version!==mt.__version||ht===!0){e.activeTexture(r.TEXTURE0+Y);let xt=Qt.getPrimaries(Qt.workingColorSpace),et=T.colorSpace===ai?null:Qt.getPrimaries(T.colorSpace),nt=T.colorSpace===ai||xt===et?r.NONE:r.BROWSER_DEFAULT_WEBGL;e.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(r.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,nt);let _t=T.isCompressedTexture||T.image[0].isCompressedTexture,Rt=T.image[0]&&T.image[0].isDataTexture,L=[];for(let dt=0;dt<6;dt++)!_t&&!Rt?L[dt]=y(T.image[dt],!0,i.maxCubemapSize):L[dt]=Rt?T.image[dt].image:T.image[dt],L[dt]=Ht(T,L[dt]);let U=L[0],X=s.convert(T.format,T.colorSpace),K=s.convert(T.type),st=M(T.internalFormat,X,K,T.normalized,T.colorSpace),at=T.isVideoTexture!==!0,vt=mt.__version===void 0||ht===!0,rt=it.dataReady,pt=v(T,U);jt(r.TEXTURE_CUBE_MAP,T);let yt;if(T.isDepthTexture){if(st=_(T.format===vi,T.type),vt)if(at)e.texStorage2D(r.TEXTURE_CUBE_MAP,1,st,U.width,U.height);else for(let dt=0;dt<6;dt++)e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,st,U.width,U.height,0,X,K,null)}else if(_t){at&&vt&&e.texStorage2D(r.TEXTURE_CUBE_MAP,pt,st,U.width,U.height);for(let dt=0;dt<6;dt++){yt=L[dt].mipmaps;for(let At=0;At<yt.length;At++){let Yt=yt[At];T.format!==Yn?X!==null?at?rt&&e.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,At,0,0,Yt.width,Yt.height,X,Yt.data):e.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,At,st,Yt.width,Yt.height,0,Yt.data):Ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):at?rt&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,At,0,0,Yt.width,Yt.height,X,K,Yt.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,At,st,Yt.width,Yt.height,0,X,K,Yt.data)}}}else{if(yt=T.mipmaps,at&&vt){yt.length>0&&pt++;let dt=qt(L[0]);e.texStorage2D(r.TEXTURE_CUBE_MAP,pt,st,dt.width,dt.height)}for(let dt=0;dt<6;dt++)if(Rt){at?rt&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,L[dt].width,L[dt].height,X,K,L[dt].data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,st,L[dt].width,L[dt].height,0,X,K,L[dt].data);for(let At=0;At<yt.length;At++){let Ne=yt[At].image[dt].image;at?rt&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,At+1,0,0,Ne.width,Ne.height,X,K,Ne.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,At+1,st,Ne.width,Ne.height,0,X,K,Ne.data)}}else{at?rt&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,X,K,L[dt]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,st,X,K,L[dt]);for(let At=0;At<yt.length;At++){let Yt=yt[At];at?rt&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,At+1,0,0,X,K,Yt.image[dt]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,At+1,st,X,K,Yt.image[dt])}}}b(T)&&T.mipmapsAutoUpdate===!0&&w(r.TEXTURE_CUBE_MAP),mt.__version=it.version,T.onUpdate&&T.onUpdate(T)}C.__version=T.version}function pe(C,T,Y,ht,it,mt){let xt=s.convert(Y.format,Y.colorSpace),et=s.convert(Y.type),nt=M(Y.internalFormat,xt,et,Y.normalized,Y.colorSpace),_t=n.get(T),Rt=n.get(Y);if(Rt.__renderTarget=T,!_t.__hasExternalTextures){let L=Math.max(1,T.width>>mt),U=Math.max(1,T.height>>mt);it===r.TEXTURE_3D||it===r.TEXTURE_2D_ARRAY?e.texImage3D(it,mt,nt,L,U,T.depth,0,xt,et,null):e.texImage2D(it,mt,nt,L,U,0,xt,et,null)}e.bindFramebuffer(r.FRAMEBUFFER,C),ft(T)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,ht,it,Rt.__webglTexture,0,we(T)):(it===r.TEXTURE_2D||it>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,ht,it,Rt.__webglTexture,mt),e.bindFramebuffer(r.FRAMEBUFFER,null)}function ue(C,T,Y){if(r.bindRenderbuffer(r.RENDERBUFFER,C),T.depthBuffer){let ht=T.depthTexture,it=ht&&ht.isDepthTexture?ht.type:null,mt=_(T.stencilBuffer,it),xt=T.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;ft(T)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,we(T),mt,T.width,T.height):Y?r.renderbufferStorageMultisample(r.RENDERBUFFER,we(T),mt,T.width,T.height):r.renderbufferStorage(r.RENDERBUFFER,mt,T.width,T.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,xt,r.RENDERBUFFER,C)}else{let ht=T.textures;for(let it=0;it<ht.length;it++){let mt=ht[it],xt=s.convert(mt.format,mt.colorSpace),et=s.convert(mt.type),nt=M(mt.internalFormat,xt,et,mt.normalized,mt.colorSpace);ft(T)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,we(T),nt,T.width,T.height):Y?r.renderbufferStorageMultisample(r.RENDERBUFFER,we(T),nt,T.width,T.height):r.renderbufferStorage(r.RENDERBUFFER,nt,T.width,T.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function he(C,T,Y){let ht=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(r.FRAMEBUFFER,C),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let it=n.get(T.depthTexture);it.__renderTarget=T;let mt=ht?T.depthTexture.image[0]:T.depthTexture.image;(!it.__webglTexture||mt.width!==T.width||mt.height!==T.height)&&(mt.width=T.width,mt.height=T.height,T.depthTexture.needsUpdate=!0),ht?ct(T.depthTexture,0):j(T.depthTexture,0);let xt=it.__webglTexture,et=we(T),nt=ht?r.TEXTURE_CUBE_MAP_POSITIVE_X+Y:r.TEXTURE_2D,_t=T.depthTexture.format===vi?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;if(T.depthTexture.format===mi)ft(T)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,_t,nt,xt,0,et):r.framebufferTexture2D(r.FRAMEBUFFER,_t,nt,xt,0);else if(T.depthTexture.format===vi)ft(T)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,_t,nt,xt,0,et):r.framebufferTexture2D(r.FRAMEBUFFER,_t,nt,xt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Be(C){let T=n.get(C),Y=C.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==C.depthTexture){let ht=C.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),ht){let it=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,ht.removeEventListener("dispose",it)};ht.addEventListener("dispose",it),T.__depthDisposeCallback=it}T.__boundDepthTexture=ht}if(C.depthTexture&&!T.__autoAllocateDepthBuffer)if(Y)for(let ht=0;ht<6;ht++)he(T.__webglFramebuffer[ht],C,ht);else C.texture.mipmaps.length>0?he(T.__webglFramebuffer[0],C,0):he(T.__webglFramebuffer,C,0);else if(Y){T.__webglDepthbuffer=[];for(let ht=0;ht<6;ht++)if(e.bindFramebuffer(r.FRAMEBUFFER,T.__webglFramebuffer[ht]),T.__webglDepthbuffer[ht]===void 0)T.__webglDepthbuffer[ht]=r.createRenderbuffer(),ue(T.__webglDepthbuffer[ht],C,!1);else{let it=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,mt=T.__webglDepthbuffer[ht];r.bindRenderbuffer(r.RENDERBUFFER,mt),r.framebufferRenderbuffer(r.FRAMEBUFFER,it,r.RENDERBUFFER,mt)}}else if(C.texture.mipmaps.length>0?e.bindFramebuffer(r.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(r.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=r.createRenderbuffer(),ue(T.__webglDepthbuffer,C,!1);else{let it=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,mt=T.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,mt),r.framebufferRenderbuffer(r.FRAMEBUFFER,it,r.RENDERBUFFER,mt)}e.bindFramebuffer(r.FRAMEBUFFER,null)}function tn(C,T,Y){let ht=n.get(C);T!==void 0&&pe(ht.__webglFramebuffer,C,C.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),Y!==void 0&&Be(C)}function Ye(C){let T=C.texture,Y=n.get(C),ht=n.get(T);C.addEventListener("dispose",F),E(C);let it=C.textures,mt=C.isWebGLCubeRenderTarget===!0,xt=it.length>1;if(xt||(ht.__webglTexture===void 0&&(ht.__webglTexture=r.createTexture()),ht.__version=T.version,a.memory.textures++),mt){Y.__webglFramebuffer=[];for(let et=0;et<6;et++)if(T.mipmaps.length>0){Y.__webglFramebuffer[et]=[];for(let nt=0;nt<T.mipmaps.length;nt++)Y.__webglFramebuffer[et][nt]=r.createFramebuffer()}else Y.__webglFramebuffer[et]=r.createFramebuffer()}else{if(T.mipmaps.length>0){Y.__webglFramebuffer=[];for(let et=0;et<T.mipmaps.length;et++)Y.__webglFramebuffer[et]=r.createFramebuffer()}else Y.__webglFramebuffer=r.createFramebuffer();if(xt)for(let et=0,nt=it.length;et<nt;et++){let _t=n.get(it[et]);_t.__webglTexture===void 0&&(_t.__webglTexture=r.createTexture(),a.memory.textures++)}if(C.samples>0&&ft(C)===!1){Y.__webglMultisampledFramebuffer=r.createFramebuffer(),Y.__webglColorRenderbuffer=[],e.bindFramebuffer(r.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let et=0;et<it.length;et++){let nt=it[et];Y.__webglColorRenderbuffer[et]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,Y.__webglColorRenderbuffer[et]);let _t=s.convert(nt.format,nt.colorSpace),Rt=s.convert(nt.type),L=M(nt.internalFormat,_t,Rt,nt.normalized,nt.colorSpace,C.isXRRenderTarget===!0),U=we(C);r.renderbufferStorageMultisample(r.RENDERBUFFER,U,L,C.width,C.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+et,r.RENDERBUFFER,Y.__webglColorRenderbuffer[et])}r.bindRenderbuffer(r.RENDERBUFFER,null),C.depthBuffer&&(Y.__webglDepthRenderbuffer=r.createRenderbuffer(),ue(Y.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(r.FRAMEBUFFER,null)}}if(mt){e.bindTexture(r.TEXTURE_CUBE_MAP,ht.__webglTexture),jt(r.TEXTURE_CUBE_MAP,T);for(let et=0;et<6;et++)if(T.mipmaps.length>0)for(let nt=0;nt<T.mipmaps.length;nt++)pe(Y.__webglFramebuffer[et][nt],C,T,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+et,nt);else pe(Y.__webglFramebuffer[et],C,T,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+et,0);b(T)?w(r.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&r.texParameteri(r.TEXTURE_CUBE_MAP,r.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(xt){for(let et=0,nt=it.length;et<nt;et++){let _t=it[et],Rt=n.get(_t),L=r.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(L=C.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(L,Rt.__webglTexture),jt(L,_t),pe(Y.__webglFramebuffer,C,_t,r.COLOR_ATTACHMENT0+et,L,0),b(_t)&&w(L)}e.unbindTexture()}else{let et=r.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(et=C.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(et,ht.__webglTexture),jt(et,T),T.mipmaps.length>0)for(let nt=0;nt<T.mipmaps.length;nt++)pe(Y.__webglFramebuffer[nt],C,T,r.COLOR_ATTACHMENT0,et,nt);else pe(Y.__webglFramebuffer,C,T,r.COLOR_ATTACHMENT0,et,0);b(T)?w(et):T.mipmaps.length>0&&r.texParameteri(et,r.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}C.depthBuffer&&Be(C)}function G(C){let T=C.textures;for(let Y=0,ht=T.length;Y<ht;Y++){let it=T[Y];if(b(it)&&it.mipmapsAutoUpdate===!0){let mt=S(C),xt=n.get(it).__webglTexture;e.bindTexture(mt,xt),w(mt),e.unbindTexture()}}}let hn=[];function Te(C){if(C.samples>0){if(ft(C)===!1){let T=C.textures,Y=C.width,ht=C.height,it=r.COLOR_BUFFER_BIT,mt=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,xt=n.get(C),et=T.length>1;if(et)for(let _t=0;_t<T.length;_t++)e.bindFramebuffer(r.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+_t,r.RENDERBUFFER,null),e.bindFramebuffer(r.FRAMEBUFFER,xt.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+_t,r.TEXTURE_2D,null,0);e.bindFramebuffer(r.READ_FRAMEBUFFER,xt.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?e.bindFramebuffer(r.DRAW_FRAMEBUFFER,xt.__webglFramebuffer[0]):e.bindFramebuffer(r.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let _t=0;_t<T.length;_t++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(it|=r.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(it|=r.STENCIL_BUFFER_BIT)),et){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,xt.__webglColorRenderbuffer[_t]);let Rt=n.get(T[_t]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,Rt,0)}r.blitFramebuffer(0,0,Y,ht,0,0,Y,ht,it,r.NEAREST),l===!0&&(hn.length=0,hn.push(r.COLOR_ATTACHMENT0+_t),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&hn.push(mt),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,hn))}if(e.bindFramebuffer(r.READ_FRAMEBUFFER,null),e.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),et)for(let _t=0;_t<T.length;_t++){e.bindFramebuffer(r.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+_t,r.RENDERBUFFER,xt.__webglColorRenderbuffer[_t]);let Rt=n.get(T[_t]).__webglTexture;e.bindFramebuffer(r.FRAMEBUFFER,xt.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+_t,r.TEXTURE_2D,Rt,0)}e.bindFramebuffer(r.DRAW_FRAMEBUFFER,xt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){let T=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[T])}}}function we(C){return Math.min(i.maxSamples,C.samples)}function ft(C){let T=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function ke(C){let T=a.render.frame;h.get(C)!==T&&(h.set(C,T),C.update())}function Ht(C,T){let Y=C.colorSpace,ht=C.format,it=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||Y!==an&&Y!==ai&&(Qt.getTransfer(Y)===ye?(ht!==Yn||it!==Cn)&&Ut("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Vt("WebGLTextures: Unsupported texture color space:",Y)),T}function qt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=k,this.resetTextureUnits=J,this.getTextureUnits=ot,this.setTextureUnits=lt,this.setTexture2D=j,this.setTexture2DArray=tt,this.setTexture3D=ut,this.setTextureCube=ct,this.rebindTextures=tn,this.setupRenderTarget=Ye,this.updateRenderTargetMipmap=G,this.updateMultisampleRenderTarget=Te,this.setupDepthRenderbuffer=Be,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=ft,this.dispose=q}function yv(r,t){function e(n,i=ai){let s,a=Qt.getTransfer(i);if(n===Cn)return r.UNSIGNED_BYTE;if(n===ql)return r.UNSIGNED_SHORT_4_4_4_4;if(n===Yl)return r.UNSIGNED_SHORT_5_5_5_1;if(n===yu)return r.UNSIGNED_INT_5_9_9_9_REV;if(n===vu)return r.UNSIGNED_INT_10F_11F_11F_REV;if(n===_u)return r.BYTE;if(n===xu)return r.SHORT;if(n===Xr)return r.UNSIGNED_SHORT;if(n===Xl)return r.INT;if(n===ri)return r.UNSIGNED_INT;if(n===sn)return r.FLOAT;if(n===ln)return r.HALF_FLOAT;if(n===Mu)return r.ALPHA;if(n===bu)return r.RGB;if(n===Yn)return r.RGBA;if(n===mi)return r.DEPTH_COMPONENT;if(n===vi)return r.DEPTH_STENCIL;if(n===Kl)return r.RED;if(n===Zl)return r.RED_INTEGER;if(n===ps)return r.RG;if(n===Jl)return r.RG_INTEGER;if(n===$l)return r.RGBA_INTEGER;if(n===ao||n===oo||n===lo||n===co)if(a===ye)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===ao)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===oo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===lo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===co)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===ao)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===oo)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===lo)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===co)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===jl||n===Ql||n===tc||n===ec)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===jl)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ql)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===tc)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ec)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===nc||n===ic||n===sc||n===rc||n===ac||n===ho||n===oc)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(n===nc||n===ic)return a===ye?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===sc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(n===rc)return s.COMPRESSED_R11_EAC;if(n===ac)return s.COMPRESSED_SIGNED_R11_EAC;if(n===ho)return s.COMPRESSED_RG11_EAC;if(n===oc)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===lc||n===cc||n===hc||n===uc||n===dc||n===fc||n===pc||n===mc||n===gc||n===_c||n===xc||n===yc||n===vc||n===Mc)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(n===lc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===cc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===hc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===uc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===dc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===fc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===pc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===mc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===gc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===_c)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===xc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===yc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===vc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Mc)return a===ye?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===bc||n===wc||n===Sc)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(n===bc)return a===ye?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===wc)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Sc)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ec||n===Tc||n===uo||n===Ac)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(n===Ec)return s.COMPRESSED_RED_RGTC1_EXT;if(n===Tc)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===uo)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ac)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Zs?r.UNSIGNED_INT_24_8:r[n]!==void 0?r[n]:null}return{convert:e}}var vv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Mv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,$u=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Va(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new wn({vertexShader:vv,fragmentShader:Mv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Zt(new Hi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ju=class extends ei{constructor(t,e){super();let n=this,i=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null,x=typeof XRWebGLBinding<"u",m=new $u,p={},y=e.getContextAttributes(),b=null,w=null,S=[],M=[],_=new gt,v=null,E=null,A=new Ze;A.viewport=new ae;let P=new Ze;P.viewport=new ae;let F=[A,P],N=new kl,B=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(D){let j=S[D];return j===void 0&&(j=new Ir,S[D]=j),j.getTargetRaySpace()},this.getControllerGrip=function(D){let j=S[D];return j===void 0&&(j=new Ir,S[D]=j),j.getGripSpace()},this.getHand=function(D){let j=S[D];return j===void 0&&(j=new Ir,S[D]=j),j.getHandSpace()};function H(D){let j=M.indexOf(D.inputSource);if(j===-1)return;let tt=S[j];tt!==void 0&&(tt.update(D.inputSource,D.frame,c||a),tt.dispatchEvent({type:D.type,data:D.inputSource}))}function W(){i.removeEventListener("select",H),i.removeEventListener("selectstart",H),i.removeEventListener("selectend",H),i.removeEventListener("squeeze",H),i.removeEventListener("squeezestart",H),i.removeEventListener("squeezeend",H),i.removeEventListener("end",W),i.removeEventListener("inputsourceschange",O);for(let D=0;D<S.length;D++){let j=M[D];j!==null&&(M[D]=null,S[D].disconnect(j))}B=null,q=null,m.reset();for(let D in p)delete p[D];if(t.setRenderTarget(b),f=null,d=null,u=null,i=null,w=null,k.stop(),n.isPresenting=!1,t.setPixelRatio(v),t.setSize(_.width,_.height,!1),E!==null){let D=E.camera;D.fov=E.fov,D.zoom=E.zoom,D.updateProjectionMatrix(),E=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(D){s=D,n.isPresenting===!0&&Ut("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(D){o=D,n.isPresenting===!0&&Ut("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(D){c=D},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(D){if(i=D,i!==null){if(b=t.getRenderTarget(),i.addEventListener("select",H),i.addEventListener("selectstart",H),i.addEventListener("selectend",H),i.addEventListener("squeeze",H),i.addEventListener("squeezestart",H),i.addEventListener("squeezeend",H),i.addEventListener("end",W),i.addEventListener("inputsourceschange",O),y.xrCompatible!==!0&&await e.makeXRCompatible(),v=t.getPixelRatio(),t.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let tt=null,ut=null,ct=null;y.depth&&(ct=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,tt=y.stencil?vi:mi,ut=y.stencil?Zs:ri);let Ct={colorFormat:e.RGBA8,depthFormat:ct,scaleFactor:s};u=this.getBinding(),d=u.createProjectionLayer(Ct),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),w=new Mn(d.textureWidth,d.textureHeight,{format:Yn,type:Cn,depthTexture:new ni(d.textureWidth,d.textureHeight,ut,void 0,void 0,void 0,void 0,void 0,void 0,tt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let tt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(i,e,tt),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),w=new Mn(f.framebufferWidth,f.framebufferHeight,{format:Yn,type:Cn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),k.setContext(i),k.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function O(D){for(let j=0;j<D.removed.length;j++){let tt=D.removed[j],ut=M.indexOf(tt);ut>=0&&(M[ut]=null,S[ut].disconnect(tt))}for(let j=0;j<D.added.length;j++){let tt=D.added[j],ut=M.indexOf(tt);if(ut===-1){for(let Ct=0;Ct<S.length;Ct++)if(Ct>=M.length){M.push(tt),ut=Ct;break}else if(M[Ct]===null){M[Ct]=tt,ut=Ct;break}if(ut===-1)break}let ct=S[ut];ct&&ct.connect(tt)}}function V(D,j){j===null?D.matrixWorld.copy(D.matrix):D.matrixWorld.multiplyMatrices(j.matrixWorld,D.matrix),D.matrixWorldInverse.copy(D.matrixWorld).invert()}this.updateCamera=function(D){if(i===null)return;let j=D.near,tt=D.far;m.texture!==null&&(m.depthNear>0&&(j=m.depthNear),m.depthFar>0&&(tt=m.depthFar)),N.near=P.near=A.near=j,N.far=P.far=A.far=tt,(B!==N.near||q!==N.far)&&(i.updateRenderState({depthNear:N.near,depthFar:N.far}),B=N.near,q=N.far),N.layers.mask=D.layers.mask|6,A.layers.mask=N.layers.mask&-5,P.layers.mask=N.layers.mask&-3;let ut=D.parent,ct=N.cameras;V(N,ut);for(let Ct=0;Ct<ct.length;Ct++)V(ct[Ct],ut);N.projectionMatrix.copy(A.projectionMatrix),N.projectionMatrixInverse.copy(A.projectionMatrixInverse),E===null&&D.isPerspectiveCamera&&(E={camera:D,fov:D.fov,zoom:D.zoom}),J(D,N,ut)};function J(D,j,tt){tt===null?D.matrix.copy(j.matrixWorld):(D.matrix.copy(tt.matrixWorld),D.matrix.invert(),D.matrix.multiply(j.matrixWorld)),D.matrix.decompose(D.position,D.quaternion,D.scale),D.updateMatrixWorld(!0),D.projectionMatrix.copy(j.projectionMatrix),D.projectionMatrixInverse.copy(j.projectionMatrixInverse),D.isPerspectiveCamera&&(D.fov=Fs*2*Math.atan(1/D.projectionMatrix.elements[5]),D.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(D){l=D,d!==null&&(d.fixedFoveation=D),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=D)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(N)},this.getCameraTexture=function(D){return p[D]};let ot=null;function lt(D,j){if(h=j.getViewerPose(c||a),g=j,h!==null){let tt=h.views;f!==null&&(t.setRenderTargetFramebuffer(w,f.framebuffer),t.setRenderTarget(w));let ut=!1;tt.length!==N.cameras.length&&(N.cameras.length=0,ut=!0);for(let It=0;It<tt.length;It++){let jt=tt[It],oe=null;if(f!==null)oe=f.getViewport(jt);else{let Re=u.getViewSubImage(d,jt);oe=Re.viewport,It===0&&(t.setRenderTargetTextures(w,Re.colorTexture,Re.depthStencilTexture),t.setRenderTarget(w))}let Ot=F[It];Ot===void 0&&(Ot=new Ze,Ot.layers.enable(It),Ot.viewport=new ae,F[It]=Ot),Ot.matrix.fromArray(jt.transform.matrix),Ot.matrix.decompose(Ot.position,Ot.quaternion,Ot.scale),Ot.projectionMatrix.fromArray(jt.projectionMatrix),Ot.projectionMatrixInverse.copy(Ot.projectionMatrix).invert(),Ot.viewport.set(oe.x,oe.y,oe.width,oe.height),It===0&&(N.matrix.copy(Ot.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),ut===!0&&N.cameras.push(Ot)}let ct=i.enabledFeatures;if(ct&&ct.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let It=u.getDepthInformation(tt[0]);It&&It.isValid&&It.texture&&m.init(It,i.renderState)}if(ct&&ct.includes("camera-access")&&x){t.state.unbindTexture(),u=n.getBinding();for(let It=0;It<tt.length;It++){let jt=tt[It].camera;if(jt){let oe=p[jt];oe||(oe=new Va,p[jt]=oe);let Ot=u.getCameraImage(jt);oe.sourceTexture=Ot}}}}for(let tt=0;tt<S.length;tt++){let ut=M[tt],ct=S[tt];ut!==null&&ct!==void 0&&ct.update(ut,j,c||a)}ot&&ot(D,j),j.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:j}),g=null}let k=new rp;k.setAnimationLoop(lt),this.setAnimationLoop=function(D){ot=D},this.dispose=function(){}}},bv=new Ft,mp=new Xt;mp.set(-1,0,0,0,1,0,0,0,1);function wv(r,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Nu(r)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,y,b,w){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?s(m,p):p.isMeshLambertMaterial?(s(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(s(m,p),u(m,p)):p.isMeshPhongMaterial?(s(m,p),h(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(s(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,w)):p.isMeshMatcapMaterial?(s(m,p),g(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),x(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,y,b):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===on&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===on&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let y=t.get(p),b=y.envMap,w=y.envMapRotation;b&&(m.envMap.value=b,m.envMapRotation.value.setFromMatrix4(bv.makeRotationFromEuler(w)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(mp),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,y,b){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=b*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,y){m.ior.value=p.ior,p.diffuseRoughness>0&&(m.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=p.diffuseRoughnessMap,e(p.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===on&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.retroreflectivity>0&&(m.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function x(m,p){let y=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Sv(r,t,e,n){let i={},s={};function a(y,b){let w=b.program;n.uniformBlockBinding(y,w,i[y.id])}function o(y,b){let w=i[y.id];w===void 0&&(g(y),w=l(y),i[y.id]=w,y.addEventListener("dispose",m));let S=b.program;n.updateUBOMapping(y,S);let M=t.render.frame;s[y.id]!==M&&(c(y),s[y.id]=M)}function l(y){let b=r.createBuffer(),w=y.__size,S=y.usage;return r.bindBuffer(r.UNIFORM_BUFFER,b),r.bufferData(r.UNIFORM_BUFFER,w,S),r.bindBuffer(r.UNIFORM_BUFFER,null),b}function c(y){let b=i[y.id],w=y.uniforms,S=y.__cache;r.bindBuffer(r.UNIFORM_BUFFER,b);for(let M=0,_=w.length;M<_;M++){let v=w[M];if(Array.isArray(v))for(let E=0,A=v.length;E<A;E++)h(v[E],M,E,S);else h(v,M,0,S)}r.bindBuffer(r.UNIFORM_BUFFER,null)}function h(y,b,w,S){if(d(y,b,w,S)===!0){let M=y.__offset,_=y.value;if(Array.isArray(_)){let v=0;for(let E=0;E<_.length;E++){let A=_[E],P=x(A,!0);u(A,y.__data,v),v+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,y.__data,0);r.bufferSubData(r.UNIFORM_BUFFER,M,y.__data)}}function u(y,b,w){typeof y=="number"||typeof y=="boolean"?b[w]=y:y.isMatrix3?(b[w]=y.elements[0],b[w+1]=y.elements[1],b[w+2]=y.elements[2],b[w+3]=0,b[w+4]=y.elements[3],b[w+5]=y.elements[4],b[w+6]=y.elements[5],b[w+7]=0,b[w+8]=y.elements[6],b[w+9]=y.elements[7],b[w+10]=y.elements[8],b[w+11]=0):ArrayBuffer.isView(y)?b.set(y.subarray(0,b.length-w),w):y.toArray(b,w)}function d(y,b,w,S){let M=y.value,_=b+"_"+w;if(Array.isArray(M)){S[_]===void 0&&(S[_]=[]);let v=S[_],E=!1;for(let A=0;A<M.length;A++)f(M[A],v,A)===!0&&(E=!0);return E}return f(M,S,_)}function f(y,b,w){if(b[w]===void 0)return typeof y=="number"||typeof y=="boolean"?b[w]=y:ArrayBuffer.isView(y)?b[w]=y.slice():b[w]=y.clone(),!0;{let S=b[w];if(typeof y=="number"||typeof y=="boolean"){if(S!==y)return b[w]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(S.equals(y)===!1)return S.copy(y),!0}}return!1}function g(y){let b=y.uniforms,w=0,S=16;for(let _=0,v=b.length;_<v;_++){let E=Array.isArray(b[_])?b[_]:[b[_]];for(let A=0,P=E.length;A<P;A++){let F=E[A],N=Array.isArray(F.value)?F.value:[F.value],B=Array.isArray(b[_])||Array.isArray(F.value),q=w;for(let W=0,O=N.length;W<O;W++){let V=N[W],J=x(V,B),ot=w%S,lt=ot%J.boundary,k=ot+lt;w+=lt,k!==0&&S-k<J.storage&&(w+=S-k),W===0&&(q=w),w+=J.storage}let H=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new H((w-q)/Float32Array.BYTES_PER_ELEMENT),F.__offset=q}}let M=w%S;return M>0&&(w+=S-M),y.__size=w,y.__cache={},this}function x(y,b){let w={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(w.boundary=4,w.storage=4):y.isVector2?(w.boundary=8,w.storage=8):y.isVector3||y.isColor?(w.boundary=16,w.storage=12):y.isVector4?(w.boundary=16,w.storage=16):y.isMatrix3?(w.boundary=16,w.storage=48):y.isMatrix4?(w.boundary=16,w.storage=64):y.isTexture?Ut("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(w.boundary=16,w.storage=y.byteLength):Ut("WebGLRenderer: Unsupported uniform value type.",y),b===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function m(y){let b=y.target;b.removeEventListener("dispose",m),r.deleteBuffer(i[b.id]),delete i[b.id],delete s[b.id]}function p(){for(let y in i)r.deleteBuffer(i[y]);i={},s={}}return{bind:a,update:o,dispose:p}}var Ev=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),bi=null;function Tv(){return bi===null&&(bi=new rs(Ev,16,16,ps,ln),bi.name="DFG_LUT",bi.minFilter=Le,bi.magFilter=Le,bi.wrapS=mn,bi.wrapT=mn,bi.generateMipmaps=!1,bi.needsUpdate=!0),bi}var Uc=class{constructor(t={}){let{canvas:e=If(),context:n=null,depth:i=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Cn}=t;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=a;let x=f,m=new Set([$l,Jl,Zl]),p=new Set([Cn,ri,Xr,Zs,ql,Yl]),y=new Uint32Array(4),b=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[],intensity:[]},S=null,M=null,_=[],v=[],E=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=yi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,P=!1,F=null,N=null,B=null,q=null;this._outputColorSpace=De;let H=0,W=0,O=null,V=-1,J=null,ot=new ae,lt=new ae,k=null,D=new wt(0),j=0,tt=e.width,ut=e.height,ct=1,Ct=null,re=null,It=new ae(0,0,tt,ut),jt=new ae(0,0,tt,ut),oe=!1,Ot=new gi,Re=new Ml,le=!1,Me=!1,pe=new Ft,ue=new I,he=new ae,Be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},tn=!1;function Ye(){return O===null?ct:1}let G=n;function hn(R,z){return e.getContext(R,z)}let Te,we,ft,ke,Ht,qt,C,T,Y,ht,it,mt,xt,et,nt,_t,Rt,L,U,X,K,st,at;try{let R={alpha:!0,depth:i,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",pt,!1),e.addEventListener("webglcontextrestored",yt,!1),e.addEventListener("webglcontextcreationerror",dt,!1),G===null){let z="webgl2";if(G=hn(z,R),G===null)throw hn(z)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}vt()}catch(R){throw e.removeEventListener("webglcontextlost",pt,!1),e.removeEventListener("webglcontextrestored",yt,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),Vt("WebGLRenderer: "+R.message),R}function vt(){Te=new Ox(G),Te.init(),K=new yv(G,Te),we=new Tx(G,Te,t,K),ft=new _v(G,Te),we.reversedDepthBuffer&&d&&ft.buffers.depth.setReversed(!0),N=G.createFramebuffer(),B=G.createFramebuffer(),q=G.createFramebuffer(),ke=new zx(G),Ht=new iv,qt=new xv(G,Te,ft,Ht,we,K,ke),C=new Fx(A),T=new kg(G),st=new Sx(G,T),Y=new Bx(G,T,ke,st),ht=new Vx(G,Y,T,st,ke),L=new Hx(G,we,qt),nt=new Ax(Ht),it=new nv(A,C,Te,we,st,nt),mt=new wv(A,Ht),xt=new rv,et=new uv(Te),Rt=new wx(A,C,ft,ht,g,l),_t=new gv(A,ht,we),at=new Sv(G,ke,we,ft),U=new Ex(G,Te,ke),X=new kx(G,Te,ke),ke.programs=it.programs,A.capabilities=we,A.extensions=Te,A.properties=Ht,A.renderLists=xt,A.shadowMap=_t,A.state=ft,A.info=ke}x!==Cn&&(E=new Wx(x,e.width,e.height,o,i,s));let rt=new ju(A,G);this.xr=rt,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){let R=Te.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=Te.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return ct},this.setPixelRatio=function(R){R===void 0||R===ct||(ct=R,this.setSize(tt,ut,!1))},this.getSize=function(R){return R.set(tt,ut)},this.setSize=function(R,z,Q=!0){if(rt.isPresenting){Ut("WebGLRenderer: Can't change size while VR device is presenting.");return}tt=R,ut=z,e.width=Math.floor(R*ct),e.height=Math.floor(z*ct),Q===!0&&(e.style.width=R+"px",e.style.height=z+"px"),E!==null&&E.setSize(e.width,e.height),this.setViewport(0,0,R,z)},this.getDrawingBufferSize=function(R){return R.set(tt*ct,ut*ct).floor()},this.setDrawingBufferSize=function(R,z,Q){tt=R,ut=z,ct=Q,e.width=Math.floor(R*Q),e.height=Math.floor(z*Q),E!==null&&E.setSize(e.width,e.height),this.setViewport(0,0,R,z)},this.setEffects=function(R){if(x===Cn){Vt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let z=0;z<R.length;z++)if(R[z].isOutputPass===!0){Ut("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}E.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(ot)},this.getViewport=function(R){return R.copy(It)},this.setViewport=function(R,z,Q,Z){R.isVector4?It.set(R.x,R.y,R.z,R.w):It.set(R,z,Q,Z),ft.viewport(ot.copy(It).multiplyScalar(Ye()).round())},this.getScissor=function(R){return R.copy(jt)},this.setScissor=function(R,z,Q,Z){R.isVector4?jt.set(R.x,R.y,R.z,R.w):jt.set(R,z,Q,Z),ft.scissor(lt.copy(jt).multiplyScalar(Ye()).round())},this.getScissorTest=function(){return oe},this.setScissorTest=function(R){ft.setScissorTest(oe=R)},this.setOpaqueSort=function(R){Ct=R},this.setTransparentSort=function(R){re=R},this.getClearColor=function(R){return R.copy(Rt.getClearColor())},this.setClearColor=function(){Rt.setClearColor(...arguments)},this.getClearAlpha=function(){return Rt.getClearAlpha()},this.setClearAlpha=function(){Rt.setClearAlpha(...arguments)},this.clear=function(R=!0,z=!0,Q=!0){let Z=0;if(R){let $=!1;if(O!==null){let Mt=O.texture.format;$=m.has(Mt)}if($){let Mt=O.texture.type,Lt=p.has(Mt),bt=Rt.getClearColor(),Tt=Rt.getClearAlpha(),zt=bt.r,Wt=bt.g,ce=bt.b;Lt?(y[0]=zt,y[1]=Wt,y[2]=ce,y[3]=Tt,G.clearBufferuiv(G.COLOR,0,y)):(b[0]=zt,b[1]=Wt,b[2]=ce,b[3]=Tt,G.clearBufferiv(G.COLOR,0,b))}else Z|=G.COLOR_BUFFER_BIT}z&&(Z|=G.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Q&&(Z|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Z!==0&&G.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),F=R},this.dispose=function(){e.removeEventListener("webglcontextlost",pt,!1),e.removeEventListener("webglcontextrestored",yt,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),E!==null&&E.dispose(),Rt.dispose(),xt.dispose(),et.dispose(),qt.dispose(),Ht.dispose(),C.dispose(),ht.dispose(),Y.dispose(),st.dispose(),at.dispose(),it.dispose(),rt.dispose(),rt.removeEventListener("sessionstart",hi),rt.removeEventListener("sessionend",Ro),Pt.stop()};function pt(R){R.preventDefault(),La("WebGLRenderer: Context Lost."),P=!0}function yt(){La("WebGLRenderer: Context Restored."),P=!1;let R=ke.autoReset,z=_t.enabled,Q=_t.autoUpdate,Z=_t.needsUpdate,$=_t.type;vt(),ke.autoReset=R,_t.enabled=z,_t.autoUpdate=Q,_t.needsUpdate=Z,_t.type=$}function dt(R){Vt("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function At(R){let z=R.target;z.removeEventListener("dispose",At),Yt(z)}function Yt(R){Ne(R),Ht.remove(R)}function Ne(R){let z=Ht.get(R).programs;z!==void 0&&(z.forEach(function(Q){it.releaseProgram(Q)}),(R.isShaderMaterial||R.isNodeMaterial)&&it.releaseShaderCache(R))}this.renderBufferDirect=function(R,z,Q,Z,$,Mt){z===null&&(z=Be);let Lt=$.isMesh&&$.matrixWorld.determinantAffine()<0,bt=vm(R,z,Q,Z,$);ft.setMaterial(Z,Lt);let Tt=Q.index,zt=1;if(Z.wireframe===!0){if(Tt=Y.getWireframeAttribute(Q),Tt===void 0)return;zt=2}let Wt=Q.drawRange,ce=Q.attributes.position,Dt=Wt.start*zt,se=(Wt.start+Wt.count)*zt;Mt!==null&&(Dt=Math.max(Dt,Mt.start*zt),se=Math.min(se,(Mt.start+Mt.count)*zt)),Tt!==null?(Dt=Math.max(Dt,0),se=Math.min(se,Tt.count)):ce!=null&&(Dt=Math.max(Dt,0),se=Math.min(se,ce.count));let He=se-Dt;if(He<0||He===1/0)return;st.setup($,Z,bt,Q,Tt);let Ce,Ae=U;if(Tt!==null&&(Ce=T.get(Tt),Ae=X,Ae.setIndex(Ce)),$.isMesh)Z.wireframe===!0?(ft.setLineWidth(Z.wireframeLinewidth*Ye()),Ae.setMode(G.LINES)):Ae.setMode(G.TRIANGLES);else if($.isLine){let un=Z.linewidth;un===void 0&&(un=1),ft.setLineWidth(un*Ye()),$.isLineSegments?Ae.setMode(G.LINES):$.isLineLoop?Ae.setMode(G.LINE_LOOP):Ae.setMode(G.LINE_STRIP)}else $.isPoints?Ae.setMode(G.POINTS):$.isSprite&&Ae.setMode(G.TRIANGLES);if($.isBatchedMesh)if(Te.get("WEBGL_multi_draw"))Ae.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else{let un=$._multiDrawStarts,Nt=$._multiDrawCounts,yn=$._multiDrawCount,xe=Tt?T.get(Tt).bytesPerElement:1,Es=Ht.get(Z).currentProgram.getUniforms();for(let dn=0;dn<yn;dn++)Es.setValue(G,"_gl_DrawID",dn),Ae.render(un[dn]/xe,Nt[dn])}else if($.isInstancedMesh)Ae.renderInstances(Dt,He,$.count);else if(Q.isInstancedBufferGeometry){let un=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,Nt=Math.min(Q.instanceCount,un);Ae.renderInstances(Dt,He,Nt)}else Ae.render(Dt,He)};function Ln(R,z,Q,Z){F!==null&&R.isNodeMaterial&&F.setObject(Z,R),le===!0&&nt.setState(R,Q,!1),R.transparent===!0&&R.side===Fe&&R.forceSinglePass===!1?(R.side=on,R.needsUpdate=!0,da(R,z,Z),R.side=qn,R.needsUpdate=!0,da(R,z,Z),R.side=Fe):da(R,z,Z)}this.compile=function(R,z,Q=null){Q===null&&(Q=R),F!==null&&F.renderStart(R,z,Q),M=et.get(Q),M.init(z),v.push(M),Q.traverseVisible(function($){$.isLight&&$.layers.test(z.layers)&&(M.pushLight($),$.castShadow&&M.pushShadow($))}),R!==Q&&R.traverseVisible(function($){$.isLight&&$.layers.test(z.layers)&&(M.pushLight($),$.castShadow&&M.pushShadow($))}),M.setupLights(),F!==null&&F.updateLights(M.state.lightsArray),Me=this.localClippingEnabled,le=nt.init(this.clippingPlanes,Me),le===!0&&nt.setGlobalState(this.clippingPlanes,z),F!==null&&_t.render(M.state.shadowsArray,Q,z);let Z=new Set;return R.traverse(function($){if(!($.isMesh||$.isPoints||$.isLine||$.isSprite))return;let Mt=$.material;if(Mt)if(Array.isArray(Mt))for(let Lt=0;Lt<Mt.length;Lt++){let bt=Mt[Lt];Ln(bt,Q,z,$),Z.add(bt)}else Ln(Mt,Q,z,$),Z.add(Mt)}),M=v.pop(),F!==null&&F.renderEnd(),Z},this.compileAsync=function(R,z,Q=null){let Z=this.compile(R,z,Q);return new Promise($=>{function Mt(){if(Z.forEach(function(Lt){let Tt=Ht.get(Lt).currentProgram;(Tt===void 0||Tt.isReady())&&Z.delete(Lt)}),Z.size===0){$(R);return}setTimeout(Mt,10)}Te.get("KHR_parallel_shader_compile")!==null?Mt():setTimeout(Mt,10)})};let ze=null;function On(R){ze&&ze(R)}function hi(){Pt.stop()}function Ro(){Pt.start()}let Pt=new rp;Pt.setAnimationLoop(On),typeof self<"u"&&Pt.setContext(self),this.setAnimationLoop=function(R){ze=R,rt.setAnimationLoop(R),R===null?Pt.stop():Pt.start()},rt.addEventListener("sessionstart",hi),rt.addEventListener("sessionend",Ro),this.render=function(R,z){if(z!==void 0&&z.isCamera!==!0){Vt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;F!==null&&F.renderStart(R,z);let Q=rt.enabled===!0&&rt.isPresenting===!0,Z=E!==null&&(O===null||Q)&&E.begin(A,O);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),rt.enabled===!0&&rt.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(rt.cameraAutoUpdate===!0&&rt.updateCamera(z),z=rt.getCamera()),R.isScene===!0&&R.onBeforeRender(A,R,z,O),M=et.get(R,v.length),M.init(z),M.state.textureUnits=qt.getTextureUnits(),v.push(M),pe.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),z.isArrayCamera?Re.setFromArrayCamera(z):Ot.setFromProjectionMatrix(pe,kn,z.reversedDepth),Me=this.localClippingEnabled,le=nt.init(this.clippingPlanes,Me),S=xt.get(R,_.length),S.init(),_.push(S),this.info.render.frame++,rt.enabled===!0&&rt.isPresenting===!0){let Lt=A.xr.getDepthSensingMesh();Lt!==null&&Ge(Lt,z,-1/0,A.sortObjects)}Ge(R,z,0,A.sortObjects),S.finish(),F!==null&&F.updateLights(M.state.lightsArray),A.sortObjects===!0&&S.sort(Ct,re),tn=rt.enabled===!1||rt.isPresenting===!1||rt.hasDepthSensing()===!1,tn&&Rt.addToRenderList(S,R),this.info.autoReset===!0&&this.info.reset(),le===!0&&nt.beginShadows();let $=M.state.shadowsArray;if(_t.render($,R,z),le===!0&&nt.endShadows(),(Z&&E.hasRenderPass())===!1){let Lt=S.opaque,bt=S.transmissive;if(M.setupLights(),z.isArrayCamera){let Tt=z.cameras;if(bt.length>0)for(let zt=0,Wt=Tt.length;zt<Wt;zt++){let ce=Tt[zt];Ii(Lt,bt,R,ce)}tn&&Rt.render(R);for(let zt=0,Wt=Tt.length;zt<Wt;zt++){let ce=Tt[zt];Ji(S,R,ce,ce.viewport)}}else bt.length>0&&Ii(Lt,bt,R,z),tn&&Rt.render(R),Ji(S,R,z)}O!==null&&W===0&&(qt.updateMultisampleRenderTarget(O),qt.updateRenderTargetMipmap(O)),Z&&E.end(A),R.isScene===!0&&R.onAfterRender(A,R,z),st.resetDefaultState(),V=-1,J=null,v.pop(),v.length>0?(M=v[v.length-1],qt.setTextureUnits(M.state.textureUnits),le===!0&&nt.setGlobalState(A.clippingPlanes,M.state.camera)):M=null,_.pop(),_.length>0?S=_[_.length-1]:S=null,F!==null&&F.renderEnd()};function Ge(R,z,Q,Z){if(R.visible===!1)return;if(R.layers.test(z.layers)){if(R.isGroup)Q=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(z);else if(R.isLight)M.pushLight(R),R.castShadow&&M.pushShadow(R);else if(R.isSprite){let Lt=z.isArrayCamera?Re:Ot;if(!R.frustumCulled||R.intersectsFrustum(Lt)){Z&&he.setFromMatrixPosition(R.matrixWorld).applyMatrix4(pe);let bt=ht.update(R),Tt=R.material;Tt.visible&&S.push(R,bt,Tt,Q,he.z,null,z)}}else if(R.isMesh||R.isLine||R.isPoints){let Lt=z.isArrayCamera?Re:Ot;if(!R.frustumCulled||R.intersectsFrustum(Lt)){let bt=ht.update(R),Tt=R.material;if(Z&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),he.copy(R.boundingSphere.center)):(bt.boundingSphere===null&&bt.computeBoundingSphere(),he.copy(bt.boundingSphere.center)),he.applyMatrix4(R.matrixWorld).applyMatrix4(pe)),Array.isArray(Tt)){let zt=bt.groups;for(let Wt=0,ce=zt.length;Wt<ce;Wt++){let Dt=zt[Wt],se=Tt[Dt.materialIndex];se&&se.visible&&S.push(R,bt,se,Q,he.z,Dt,z)}}else Tt.visible&&S.push(R,bt,Tt,Q,he.z,null,z)}}}let Mt=R.children;for(let Lt=0,bt=Mt.length;Lt<bt;Lt++)Ge(Mt[Lt],z,Q,Z)}function Ji(R,z,Q,Z){let{opaque:$,transmissive:Mt,transparent:Lt}=R;M.setupLightsView(Q),le===!0&&nt.setGlobalState(A.clippingPlanes,Q),Z&&ft.viewport(ot.copy(Z)),$.length>0&&Ss($,z,Q),Mt.length>0&&Ss(Mt,z,Q),Lt.length>0&&Ss(Lt,z,Q),ft.buffers.depth.setTest(!0),ft.buffers.depth.setMask(!0),ft.buffers.color.setMask(!0),ft.setPolygonOffset(!1)}function Ii(R,z,Q,Z){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[Z.id]===void 0){let Dt=Te.has("EXT_color_buffer_half_float")||Te.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[Z.id]=new Mn(1,1,{generateMipmaps:!0,type:Dt?ln:Cn,minFilter:si,samples:Math.max(4,we.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Qt.workingColorSpace})}let Mt=M.state.transmissionRenderTarget[Z.id],Lt=Z.viewport||ot;Mt.setSize(Lt.z*A.transmissionResolutionScale,Lt.w*A.transmissionResolutionScale);let bt=A.getRenderTarget(),Tt=A.getActiveCubeFace(),zt=A.getActiveMipmapLevel();A.setRenderTarget(Mt),A.getClearColor(D),j=A.getClearAlpha(),j<1&&A.setClearColor(16777215,.5),A.clear(),tn&&Rt.render(Q);let Wt=A.toneMapping;A.toneMapping=yi;let ce=Z.viewport;if(Z.viewport!==void 0&&(Z.viewport=void 0),M.setupLightsView(Z),le===!0&&nt.setGlobalState(A.clippingPlanes,Z),Ss(R,Q,Z),qt.updateMultisampleRenderTarget(Mt),qt.updateRenderTargetMipmap(Mt),Te.has("WEBGL_multisampled_render_to_texture")===!1){let Dt=!1;for(let se=0,He=z.length;se<He;se++){let Ce=z[se],{object:Ae,geometry:un,material:Nt,group:yn}=Ce;if(Nt.side===Fe&&Ae.layers.test(Z.layers)){let xe=Nt.side;Nt.side=on,Nt.needsUpdate=!0,Xd(Ae,Q,Z,un,Nt,yn),Nt.side=xe,Nt.needsUpdate=!0,Dt=!0}}Dt===!0&&(qt.updateMultisampleRenderTarget(Mt),qt.updateRenderTargetMipmap(Mt))}A.setRenderTarget(bt,Tt,zt),A.setClearColor(D,j),ce!==void 0&&(Z.viewport=ce),A.toneMapping=Wt}function Ss(R,z,Q){let Z=z.isScene===!0?z.overrideMaterial:null;for(let $=0,Mt=R.length;$<Mt;$++){let Lt=R[$],{object:bt,geometry:Tt,group:zt}=Lt,Wt=Lt.material;Wt.allowOverride===!0&&Z!==null&&(Wt=Z),bt.layers.test(Q.layers)&&Xd(bt,z,Q,Tt,Wt,zt)}}function Xd(R,z,Q,Z,$,Mt){F!==null&&$.isNodeMaterial&&F.setObject(R,$),R.onBeforeRender(A,z,Q,Z,$,Mt),R.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),$.onBeforeRender(A,z,Q,Z,R,Mt),$.transparent===!0&&$.side===Fe&&$.forceSinglePass===!1?($.side=on,$.needsUpdate=!0,A.renderBufferDirect(Q,z,Z,$,R,Mt),$.side=qn,$.needsUpdate=!0,A.renderBufferDirect(Q,z,Z,$,R,Mt),$.side=Fe):A.renderBufferDirect(Q,z,Z,$,R,Mt),R.onAfterRender(A,z,Q,Z,$,Mt)}function qd(R){let z=0;for(let Q of R)Q.texture!==null&&z++;return z}function da(R,z,Q){z.isScene!==!0&&(z=Be);let Z=Ht.get(R),$=M.state.lights,Mt=M.state.shadowsArray,Lt=$.state.version,bt=it.getParameters(R,$.state,Mt,z,Q,M.state.lightProbeGridArray),Tt=it.getProgramCacheKey(bt),zt=Z.programs;Z.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?z.environment:null,Z.fog=z.fog;let Wt=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;Z.envMap=C.get(R.envMap||Z.environment,Wt),Z.envMapRotation=Z.environment!==null&&R.envMap===null?z.environmentRotation:R.envMapRotation,zt===void 0&&(R.addEventListener("dispose",At),zt=new Map,Z.programs=zt,Z.programVariants=new Map);let ce=zt.get(Tt);if(ce!==void 0){if(Z.currentProgram===ce&&Z.lightsStateVersion===Lt)return Kd(R,bt),ce}else bt.uniforms=it.getUniforms(R),F!==null&&R.isNodeMaterial&&F.build(R,Q,bt),R.onBeforeCompile(bt,A),ce=it.acquireProgram(bt,Tt),zt.set(Tt,ce),Z.uniforms=bt.uniforms;let Dt=Z.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Dt.clippingPlanes=nt.uniform),Kd(R,bt),Z.needsLights=bm(R),Z.lightsStateVersion=Lt,Z.needsLights&&(Dt.ambientLightColor.value=$.state.ambient,Dt.sunLights.value=$.state.sun,Dt.sunLightShadows.value=$.state.sunShadow,Dt.directionalLights.value=$.state.directional,Dt.directionalLightShadows.value=$.state.directionalShadow,Dt.spotLights.value=$.state.spot,Dt.spotLightShadows.value=$.state.spotShadow,Dt.rectAreaLights.value=$.state.rectArea,Dt.ltc_1.value=$.state.rectAreaLTC1,Dt.ltc_2.value=$.state.rectAreaLTC2,Dt.pointLights.value=$.state.point,Dt.pointLightShadows.value=$.state.pointShadow,Dt.hemisphereLights.value=$.state.hemi,Dt.sunShadowMatrix.value=$.state.sunShadowMatrix,Dt.sunShadowCascade.value=$.state.sunShadowCascade,Dt.directionalShadowMatrix.value=$.state.directionalShadowMatrix,Dt.spotLightMatrix.value=$.state.spotLightMatrix,Dt.spotLightMap.value=$.state.spotLightMap,Dt.pointShadowMatrix.value=$.state.pointShadowMatrix),Z.numLightProbeGrids=qd(M.state.lightProbeGridArray),Z.currentProgram=ce,Z.uniformsList=null,ce}function ym(R,z,Q,Z,$){let Mt=Ht.get(R),Lt=Mt.currentProgram.id+","+Z+","+$,bt=Mt.programVariants.get(Lt);return bt===void 0?(bt=da(R,z,Q),Mt.programVariants.set(Lt,bt)):(Mt.currentProgram=bt,Mt.uniformsList=null,Mt.outputColorSpace=Z,Mt.toneMapping=$),bt}function Yd(R){if(R.uniformsList===null){let z=R.currentProgram.getUniforms();R.uniformsList=Yr.seqWithValue(z.seq,R.uniforms)}return R.uniformsList}function Kd(R,z){let Q=Ht.get(R);Q.outputColorSpace=z.outputColorSpace,Q.batching=z.batching,Q.batchingColor=z.batchingColor,Q.instancing=z.instancing,Q.instancingColor=z.instancingColor,Q.instancingMorph=z.instancingMorph,Q.skinning=z.skinning,Q.morphTargets=z.morphTargets,Q.morphNormals=z.morphNormals,Q.morphColors=z.morphColors,Q.morphTargetsCount=z.morphTargetsCount,Q.numClippingPlanes=z.numClippingPlanes,Q.numIntersection=z.numClipIntersection,Q.vertexAlphas=z.vertexAlphas,Q.vertexTangents=z.vertexTangents,Q.toneMapping=z.toneMapping}function vm(R,z,Q,Z,$){z.isScene!==!0&&(z=Be),qt.resetTextureUnits();let Mt=z.fog,Lt=Z.isMeshStandardMaterial||Z.isMeshLambertMaterial||Z.isMeshPhongMaterial?z.environment:null,bt=O===null?A.outputColorSpace:O.isXRRenderTarget===!0?O.texture.colorSpace:Qt.workingColorSpace,Tt=Z.isMeshStandardMaterial||Z.isMeshLambertMaterial&&!Z.envMap||Z.isMeshPhongMaterial&&!Z.envMap,zt=C.get(Z.envMap||Lt,Tt),Wt=Z.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,ce=!!Q.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),Dt=!!Q.morphAttributes.position,se=!!Q.morphAttributes.normal,He=!!Q.morphAttributes.color,Ce=yi;Z.toneMapped&&(O===null||O.isXRRenderTarget===!0)&&(Ce=A.toneMapping);let Ae=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,un=Ae!==void 0?Ae.length:0,Nt=Ht.get(Z),yn=M.state.lights;if(le===!0&&(Me===!0||R!==J)){let Pe=R===J&&Z.id===V;nt.setState(Z,R,Pe)}let xe=!1,Es=!1;Z.version===Nt.__version?Nt.needsLights&&Nt.lightsStateVersion!==yn.state.version||$.isBatchedMesh&&Nt.batching===!1||!$.isBatchedMesh&&Nt.batching===!0||$.isBatchedMesh&&Nt.batchingColor===!0&&$._colorsTexture===null||$.isBatchedMesh&&Nt.batchingColor===!1&&$._colorsTexture!==null||$.isInstancedMesh&&Nt.instancing===!1||!$.isInstancedMesh&&Nt.instancing===!0||$.isSkinnedMesh&&Nt.skinning===!1||!$.isSkinnedMesh&&Nt.skinning===!0||$.isInstancedMesh&&Nt.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&Nt.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&Nt.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&Nt.instancingMorph===!1&&$.morphTexture!==null||Nt.envMap!==zt||Z.fog===!0&&Nt.fog!==Mt||Nt.numClippingPlanes!==void 0&&(Nt.numClippingPlanes!==nt.numPlanes||Nt.numIntersection!==nt.numIntersection)||Nt.vertexAlphas!==Wt||Nt.vertexTangents!==ce||Nt.morphTargets!==Dt||Nt.morphNormals!==se||Nt.morphColors!==He||Nt.morphTargetsCount!==un||Nt.numLightProbeGrids!==qd(M.state.lightProbeGridArray)?xe=!0:(Nt.outputColorSpace!==bt||Nt.toneMapping!==Ce)&&(Es=!0):(xe=!0,Nt.__version=Z.version);let dn=Nt.currentProgram;(xe===!0||Es===!0)&&(dn=Es===!0?ym(Z,z,$,bt,Ce):da(Z,z,$),F&&Z.isNodeMaterial&&F.onUpdateProgram(Z,dn,Nt));let Co=!1,$i=!1,Ts=!1,de=dn.getUniforms(),en=Nt.uniforms;if(ft.useProgram(dn.program)&&(Co=!0,$i=!0,Ts=!0),Z.id!==V&&(V=Z.id,$i=!0),Co||J!==R){ft.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),de.setValue(G,"projectionMatrix",R.projectionMatrix),de.setValue(G,"viewMatrix",R.matrixWorldInverse);let Ke=de.map.cameraPosition;Ke!==void 0&&Ke.setValue(G,ue.setFromMatrixPosition(R.matrixWorld)),we.logarithmicDepthBuffer&&de.setValue(G,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&de.setValue(G,"isOrthographic",R.isOrthographicCamera===!0),J!==R&&(J=R,$i=!0,Ts=!0)}if(Nt.needsLights&&(yn.state.sunShadowMap.length>0&&de.setValue(G,"sunShadowMap",yn.state.sunShadowMap,qt),yn.state.directionalShadowMap.length>0&&de.setValue(G,"directionalShadowMap",yn.state.directionalShadowMap,qt),yn.state.spotShadowMap.length>0&&de.setValue(G,"spotShadowMap",yn.state.spotShadowMap,qt),yn.state.pointShadowMap.length>0&&de.setValue(G,"pointShadowMap",yn.state.pointShadowMap,qt)),$.isSkinnedMesh){de.setOptional(G,$,"bindMatrix"),de.setOptional(G,$,"bindMatrixInverse");let Pe=$.skeleton;Pe&&(Pe.boneTexture===null&&Pe.computeBoneTexture(),de.setValue(G,"boneTexture",Pe.boneTexture,qt))}$.isBatchedMesh&&(de.setOptional(G,$,"batchingTexture"),de.setValue(G,"batchingTexture",$._matricesTexture,qt),de.setOptional(G,$,"batchingIdTexture"),de.setValue(G,"batchingIdTexture",$._indirectTexture,qt),de.setOptional(G,$,"batchingColorTexture"),$._colorsTexture!==null&&de.setValue(G,"batchingColorTexture",$._colorsTexture,qt));let Zn=Q.morphAttributes;if((Zn.position!==void 0||Zn.normal!==void 0||Zn.color!==void 0)&&L.update($,Q,dn),($i||Nt.receiveShadow!==$.receiveShadow)&&(Nt.receiveShadow=$.receiveShadow,de.setValue(G,"receiveShadow",$.receiveShadow)),(Z.isMeshStandardMaterial||Z.isMeshLambertMaterial||Z.isMeshPhongMaterial)&&Z.envMap===null&&z.environment!==null&&(en.envMapIntensity.value=z.environmentIntensity),en.dfgLUT!==void 0&&(en.dfgLUT.value=Tv()),$i){if(de.setValue(G,"toneMappingExposure",A.toneMappingExposure),Nt.needsLights&&Mm(en,Ts),Mt&&Z.fog===!0&&mt.refreshFogUniforms(en,Mt),mt.refreshMaterialUniforms(en,Z,ct,ut,M.state.transmissionRenderTarget[R.id]),Nt.needsLights&&Nt.numLightProbeGrids>0){let Pe=w,Ke=0;for(let ui of M.state.lightProbeGridArray)ui.texture!==null&&(Pe.textures[Ke]=ui.texture,Pe.min[Ke]=ui.boundingBox.min,Pe.max[Ke]=ui.boundingBox.max,Pe.resolution[Ke]=ui.resolution,Pe.intensity[Ke]=ui.intensity,Ke++);for(let ui in Pe)Pe[ui].length=Ke;en.probesSH.value=Pe.textures,en.probesMin.value=Pe.min,en.probesMax.value=Pe.max,en.probesResolution.value=Pe.resolution,en.probesIntensity.value=Pe.intensity}Yr.upload(G,Yd(Nt),en,qt)}if(Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(Yr.upload(G,Yd(Nt),en,qt),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&de.setValue(G,"center",$.center),de.setValue(G,"modelViewMatrix",$.modelViewMatrix),de.setValue(G,"normalMatrix",$.normalMatrix),de.setValue(G,"modelMatrix",$.matrixWorld),Z.uniformsGroups!==void 0){let Pe=Z.uniformsGroups;for(let Ke=0,ui=Pe.length;Ke<ui;Ke++){let Jd=Pe[Ke];at.update(Jd,dn),at.bind(Jd,dn)}}return dn}function Mm(R,z){R.ambientLightColor.needsUpdate=z,R.sunLights.needsUpdate=z,R.sunLightShadows.needsUpdate=z,R.directionalLights.needsUpdate=z,R.directionalLightShadows.needsUpdate=z,R.pointLights.needsUpdate=z,R.pointLightShadows.needsUpdate=z,R.spotLights.needsUpdate=z,R.spotLightShadows.needsUpdate=z,R.rectAreaLights.needsUpdate=z,R.hemisphereLights.needsUpdate=z}function bm(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return H},this.getActiveMipmapLevel=function(){return W},this.getRenderTarget=function(){return O},this.setRenderTargetTextures=function(R,z,Q){let Z=Ht.get(R);Z.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,Z.__autoAllocateDepthBuffer===!1&&(Z.__useRenderToTexture=!1),Ht.get(R.texture).__webglTexture=z,Ht.get(R.depthTexture).__webglTexture=Z.__autoAllocateDepthBuffer?void 0:Q,Z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,z){let Q=Ht.get(R);Q.__webglFramebuffer=z,Q.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(R,z=0,Q=0){O=R,H=z,W=Q;let Z=null,$=!1,Mt=!1;if(R){let bt=Ht.get(R);if(bt.__useDefaultFramebuffer!==void 0){ft.bindFramebuffer(G.FRAMEBUFFER,bt.__webglFramebuffer),ot.copy(R.viewport),lt.copy(R.scissor),k=R.scissorTest,ft.viewport(ot),ft.scissor(lt),ft.setScissorTest(k),V=-1;return}else if(bt.__webglFramebuffer===void 0)qt.setupRenderTarget(R);else if(bt.__hasExternalTextures)qt.rebindTextures(R,Ht.get(R.texture).__webglTexture,Ht.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let Wt=R.depthTexture;if(bt.__boundDepthTexture!==Wt){if(Wt!==null&&Ht.has(Wt)&&(R.width!==Wt.image.width||R.height!==Wt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");qt.setupDepthRenderbuffer(R)}}let Tt=R.texture;(Tt.isData3DTexture||Tt.isDataArrayTexture||Tt.isCompressedArrayTexture)&&(Mt=!0);let zt=Ht.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(zt[z])?Z=zt[z][Q]:Z=zt[z],$=!0):R.samples>0&&qt.useMultisampledRTT(R)===!1?Z=Ht.get(R).__webglMultisampledFramebuffer:Array.isArray(zt)?Z=zt[Q]:Z=zt,ot.copy(R.viewport),lt.copy(R.scissor),k=R.scissorTest}else ot.copy(It).multiplyScalar(ct).round(),lt.copy(jt).multiplyScalar(ct).round(),k=oe;if(Q!==0&&(Z=N),ft.bindFramebuffer(G.FRAMEBUFFER,Z)&&ft.drawBuffers(R,Z),ft.viewport(ot),ft.scissor(lt),ft.setScissorTest(k),$){let bt=Ht.get(R.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+z,bt.__webglTexture,Q)}else if(Mt){let bt=z;for(let Tt=0;Tt<R.textures.length;Tt++){let zt=Ht.get(R.textures[Tt]);G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0+Tt,zt.__webglTexture,Q,bt)}}else if(R!==null&&Q!==0){let bt=Ht.get(R.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,bt.__webglTexture,Q)}V=-1};function Zd(R){let z=Ht.get(R);return(z.__readFormat!==R.format||z.__readType!==R.type)&&(z.__readFormat=R.format,z.__readType=R.type,z.__formatReadable=we.textureFormatReadable(R.format),z.__typeReadable=we.textureTypeReadable(R.type)),z}this.readRenderTargetPixels=function(R,z,Q,Z,$,Mt,Lt,bt=0){if(!(R&&R.isWebGLRenderTarget)){Vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Tt=Ht.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Lt!==void 0&&(Tt=Tt[Lt]),Array.isArray(Tt)&&(Tt=Tt[0]),Tt){let zt=ft.getBoundFramebuffer(G.READ_FRAMEBUFFER);ft.bindFramebuffer(G.READ_FRAMEBUFFER,Tt);try{let Wt=R.textures[bt],ce=Wt.format,Dt=Wt.type;R.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+bt);let se=Zd(Wt);if(se.__formatReadable===!1){Vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(se.__typeReadable===!1){Vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=R.width-Z&&Q>=0&&Q<=R.height-$&&G.readPixels(z,Q,Z,$,K.convert(ce),K.convert(Dt),Mt)}finally{ft.bindFramebuffer(G.READ_FRAMEBUFFER,zt)}}},this.readRenderTargetPixelsAsync=async function(R,z,Q,Z,$,Mt,Lt,bt=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Tt=Ht.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Lt!==void 0&&(Tt=Tt[Lt]),Array.isArray(Tt)&&(Tt=Tt[0]),Tt)if(z>=0&&z<=R.width-Z&&Q>=0&&Q<=R.height-$){let zt=ft.getBoundFramebuffer(G.READ_FRAMEBUFFER);ft.bindFramebuffer(G.READ_FRAMEBUFFER,Tt);let Wt=R.textures[bt],ce=Wt.format,Dt=Wt.type;R.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+bt);let se=Zd(Wt);if(se.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(se.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let He=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,He),G.bufferData(G.PIXEL_PACK_BUFFER,Mt.byteLength,G.STREAM_READ),G.readPixels(z,Q,Z,$,K.convert(ce),K.convert(Dt),0),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),ft.bindFramebuffer(G.READ_FRAMEBUFFER,zt);let Ce=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);return G.flush(),await Lf(G,Ce,4),G.bindBuffer(G.PIXEL_PACK_BUFFER,He),G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,Mt),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),G.deleteBuffer(He),G.deleteSync(Ce),Mt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,z=null,Q=0){let Z=Math.pow(2,-Q),$=Math.floor(R.image.width*Z),Mt=Math.floor(R.image.height*Z),Lt=z!==null?z.x:0,bt=z!==null?z.y:0;qt.setTexture2D(R,0),ft.activeTexture(G.TEXTURE0),G.copyTexSubImage2D(G.TEXTURE_2D,Q,0,0,Lt,bt,$,Mt),ft.unbindTexture()},this.copyTextureToTexture=function(R,z,Q=null,Z=null,$=0,Mt=0){let Lt,bt,Tt,zt,Wt,ce,Dt,se,He,Ce=R.isCompressedTexture?R.mipmaps[Mt]:R.image;if(Q!==null)Lt=Q.max.x-Q.min.x,bt=Q.max.y-Q.min.y,Tt=Q.isBox3?Q.max.z-Q.min.z:1,zt=Q.min.x,Wt=Q.min.y,ce=Q.isBox3?Q.min.z:0;else{let de=Math.pow(2,-$);Lt=Math.floor(R.width*de),bt=Math.floor(R.height*de),R.isDataArrayTexture?Tt=Ce.depth:R.isData3DTexture?Tt=Math.floor(Ce.depth*de):Tt=1,zt=0,Wt=0,ce=0}Z!==null?(Dt=Z.x,se=Z.y,He=Z.z):(Dt=0,se=0,He=0);let Ae=K.convert(z.format),un=K.convert(z.type),Nt;z.isData3DTexture?(qt.setTexture3D(z,0),Nt=G.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(qt.setTexture2DArray(z,0),Nt=G.TEXTURE_2D_ARRAY):(qt.setTexture2D(z,0),Nt=G.TEXTURE_2D),ft.activeTexture(G.TEXTURE0),ft.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,z.flipY),ft.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),ft.pixelStorei(G.UNPACK_ALIGNMENT,z.unpackAlignment);let yn=ft.getParameter(G.UNPACK_ROW_LENGTH),xe=ft.getParameter(G.UNPACK_IMAGE_HEIGHT),Es=ft.getParameter(G.UNPACK_SKIP_PIXELS),dn=ft.getParameter(G.UNPACK_SKIP_ROWS),Co=ft.getParameter(G.UNPACK_SKIP_IMAGES);ft.pixelStorei(G.UNPACK_ROW_LENGTH,Ce.width),ft.pixelStorei(G.UNPACK_IMAGE_HEIGHT,Ce.height),ft.pixelStorei(G.UNPACK_SKIP_PIXELS,zt),ft.pixelStorei(G.UNPACK_SKIP_ROWS,Wt),ft.pixelStorei(G.UNPACK_SKIP_IMAGES,ce);let $i=R.isDataArrayTexture||R.isData3DTexture,Ts=z.isDataArrayTexture||z.isData3DTexture;if(R.isDepthTexture){let de=Ht.get(R),en=Ht.get(z),Zn=Ht.get(de.__renderTarget),Pe=Ht.get(en.__renderTarget);ft.bindFramebuffer(G.READ_FRAMEBUFFER,Zn.__webglFramebuffer),ft.bindFramebuffer(G.DRAW_FRAMEBUFFER,Pe.__webglFramebuffer);for(let Ke=0;Ke<Tt;Ke++)$i&&(G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Ht.get(R).__webglTexture,$,ce+Ke),G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Ht.get(z).__webglTexture,Mt,He+Ke)),G.blitFramebuffer(zt,Wt,zt+Lt,Wt+bt,Dt,se,Dt+Lt,se+bt,G.DEPTH_BUFFER_BIT,G.NEAREST);ft.bindFramebuffer(G.READ_FRAMEBUFFER,null),ft.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else if($!==0||R.isRenderTargetTexture||Ht.has(R)){let de=Ht.get(R),en=Ht.get(z);ft.bindFramebuffer(G.READ_FRAMEBUFFER,B),ft.bindFramebuffer(G.DRAW_FRAMEBUFFER,q);for(let Zn=0;Zn<Tt;Zn++)$i?G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,de.__webglTexture,$,ce+Zn):G.framebufferTexture2D(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,de.__webglTexture,$),Ts?G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,en.__webglTexture,Mt,He+Zn):G.framebufferTexture2D(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,en.__webglTexture,Mt),$!==0?G.blitFramebuffer(zt,Wt,zt+Lt,Wt+bt,Dt,se,Dt+Lt,se+bt,G.COLOR_BUFFER_BIT,G.NEAREST):Ts?G.copyTexSubImage3D(Nt,Mt,Dt,se,He+Zn,zt,Wt,Lt,bt):G.copyTexSubImage2D(Nt,Mt,Dt,se,zt,Wt,Lt,bt);ft.bindFramebuffer(G.READ_FRAMEBUFFER,null),ft.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else Ts?R.isDataTexture||R.isData3DTexture?G.texSubImage3D(Nt,Mt,Dt,se,He,Lt,bt,Tt,Ae,un,Ce.data):z.isCompressedArrayTexture?G.compressedTexSubImage3D(Nt,Mt,Dt,se,He,Ce.width,Ce.height,Tt,Ae,Ce.data):G.texSubImage3D(Nt,Mt,Dt,se,He,Lt,bt,Tt,Ae,un,Ce):R.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,Mt,Dt,se,Lt,bt,Ae,un,Ce.data):R.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,Mt,Dt,se,Ce.width,Ce.height,Ae,Ce.data):G.texSubImage2D(G.TEXTURE_2D,Mt,Dt,se,Lt,bt,Ae,un,Ce);ft.pixelStorei(G.UNPACK_ROW_LENGTH,yn),ft.pixelStorei(G.UNPACK_IMAGE_HEIGHT,xe),ft.pixelStorei(G.UNPACK_SKIP_PIXELS,Es),ft.pixelStorei(G.UNPACK_SKIP_ROWS,dn),ft.pixelStorei(G.UNPACK_SKIP_IMAGES,Co),Mt===0&&z.generateMipmaps===!0&&z.mipmapsAutoUpdate===!0&&G.generateMipmap(Nt),ft.unbindTexture()},this.initRenderTarget=function(R){Ht.get(R).__webglFramebuffer===void 0&&qt.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?qt.setTextureCube(R,0):R.isData3DTexture?qt.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?qt.setTexture2DArray(R,0):qt.setTexture2D(R,0),ft.unbindTexture()},this.resetState=function(){H=0,W=0,O=null,ft.reset(),st.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Qt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Qt._getUnpackColorSpace()}};var Av=new Float64Array(1),BS=new Int32Array(Av.buffer);function Qu(r,t){if(t===wu)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),r;if(t===qr||t===fo){let e=r.getIndex();if(e===null){let s=[],a=r.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)s.push(o);r.setIndex(s),e=r.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),r}let n=e.count-2,i=[];if(t===qr)for(let s=1;s<=n;s++)i.push(e.getX(0)),i.push(e.getX(s)),i.push(e.getX(s+1));else for(let s=0;s<n;s++)s%2===0?(i.push(e.getX(s)),i.push(e.getX(s+1)),i.push(e.getX(s+2))):(i.push(e.getX(s+2)),i.push(e.getX(s+1)),i.push(e.getX(s)));return i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),r.setIndex(i),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",t),r}function $r(r){let t=new Map,e=new Map,n=r.clone();return gp(r,n,function(i,s){t.set(s,i),e.set(i,s)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let s=i,a=t.get(i),o=a.skeleton.bones;s.skeleton=a.skeleton.clone(),s.bindMatrix.copy(a.bindMatrix),s.skeleton.bones=o.map(function(l){return e.get(l)}),s.bind(s.skeleton,s.bindMatrix)}),n}function gp(r,t,e){e(r,t);for(let n=0;n<r.children.length;n++)gp(r.children[n],t.children[n],e)}var vo=class extends ii{constructor(t){super(t),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new ad(e)}),this.register(function(e){return new od(e)}),this.register(function(e){return new ld(e)}),this.register(function(e){return new _d(e)}),this.register(function(e){return new xd(e)}),this.register(function(e){return new yd(e)}),this.register(function(e){return new hd(e)}),this.register(function(e){return new ud(e)}),this.register(function(e){return new dd(e)}),this.register(function(e){return new fd(e)}),this.register(function(e){return new rd(e)}),this.register(function(e){return new pd(e)}),this.register(function(e){return new cd(e)}),this.register(function(e){return new gd(e)}),this.register(function(e){return new md(e)}),this.register(function(e){return new id(e)}),this.register(function(e){return new Bc(e,ne.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new Bc(e,ne.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new vd(e)})}load(t,e,n,i){let s=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=Yi.extractUrlBase(t);a=Yi.resolveURL(c,this.path)}else a=Yi.extractUrlBase(t);this.manager.itemStart(t);let o=function(c){i?i(c):console.error(c),s.manager.itemError(t),s.manager.itemEnd(t)},l=new Gs(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(t,function(c){try{s.parse(c,a,function(h){e(h),s.manager.itemEnd(t)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(t){return this.dracoLoader=t,this}setKTX2Loader(t){return this.ktx2Loader=t,this}setMeshoptDecoder(t){return this.meshoptDecoder=t,this}register(t){return this.pluginCallbacks.indexOf(t)===-1&&this.pluginCallbacks.push(t),this}unregister(t){return this.pluginCallbacks.indexOf(t)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t),1),this}parse(t,e,n,i){let s,a={},o={},l=new TextDecoder;if(typeof t=="string")s=JSON.parse(t);else if(t instanceof ArrayBuffer)if(l.decode(new Uint8Array(t,0,4))===Mp){try{a[ne.KHR_BINARY_GLTF]=new Md(t)}catch(u){i&&i(u);return}s=JSON.parse(a[ne.KHR_BINARY_GLTF].content)}else s=JSON.parse(l.decode(t));else s=t;if(s.asset===void 0||s.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Rd(s,{path:e||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(s.extensionsUsed)for(let h=0;h<s.extensionsUsed.length;++h){let u=s.extensionsUsed[h],d=s.extensionsRequired||[];switch(u){case ne.KHR_MATERIALS_UNLIT:a[u]=new sd;break;case ne.KHR_DRACO_MESH_COMPRESSION:a[u]=new bd(s,this.dracoLoader);break;case ne.KHR_TEXTURE_TRANSFORM:a[u]=new wd;break;case ne.KHR_MESH_QUANTIZATION:a[u]=new Sd;break;default:d.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,i)}parseAsync(t,e){let n=this;return new Promise(function(i,s){n.parse(t,e,i,s)})}};function Rv(){let r={};return{get:function(t){return r[t]},add:function(t,e){r[t]=e},remove:function(t){delete r[t]},removeAll:function(){r={}}}}function Oe(r,t,e){let n=r.json.materials[t];return n.extensions&&n.extensions[e]?n.extensions[e]:null}var ne={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},id=class{constructor(t){this.parser=t,this.name=ne.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let t=this.parser,e=this.parser.json.nodes||[];for(let n=0,i=e.length;n<i;n++){let s=e[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&t._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(t){let e=this.parser,n="light:"+t,i=e.cache.get(n);if(i)return i;let s=e.json,l=((s.extensions&&s.extensions[this.name]||{}).lights||[])[t],c,h=new wt(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],an);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new us(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Qa(h),c.distance=u;break;case"spot":c=new Ws(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Si(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=e.createUniqueName(l.name||"light_"+t),i=Promise.resolve(c),e.cache.add(n,i),i}getDependency(t,e){if(t==="light")return this._loadLight(e)}createNodeAttachment(t){let e=this,n=this.parser,s=n.json.nodes[t],o=(s.extensions&&s.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(e.cache,o,l)})}},sd=class{constructor(){this.name=ne.KHR_MATERIALS_UNLIT}getMaterialType(){return Ve}extendParams(t,e,n){let i=[];t.color=new wt(1,1,1),t.opacity=1;let s=e.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let a=s.baseColorFactor;t.color.setRGB(a[0],a[1],a[2],an),t.opacity=a[3]}s.baseColorTexture!==void 0&&i.push(n.assignTexture(t,"map",s.baseColorTexture,De))}return Promise.all(i)}},rd=class{constructor(t){this.parser=t,this.name=ne.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);return n===null||n.emissiveStrength!==void 0&&(e.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},ad=class{constructor(t){this.parser=t,this.name=ne.KHR_MATERIALS_CLEARCOAT}getMaterialType(t){return Oe(this.parser,t,this.name)!==null?Sn:null}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];if(n.clearcoatFactor!==void 0&&(e.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&i.push(this.parser.assignTexture(e,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(e.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(e,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(i.push(this.parser.assignTexture(e,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let s=n.clearcoatNormalTexture.scale;e.clearcoatNormalScale=new gt(s,s)}return Promise.all(i)}},od=class{constructor(t){this.parser=t,this.name=ne.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(t){return Oe(this.parser,t,this.name)!==null?Sn:null}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return e.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(e,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(i)}},ld=class{constructor(t){this.parser=t,this.name=ne.KHR_MATERIALS_DISPERSION}getMaterialType(t){return Oe(this.parser,t,this.name)!==null?Sn:null}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);return n===null||(e.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},cd=class{constructor(t){this.parser=t,this.name=ne.KHR_MATERIALS_IRIDESCENCE}getMaterialType(t){return Oe(this.parser,t,this.name)!==null?Sn:null}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return n.iridescenceFactor!==void 0&&(e.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&i.push(this.parser.assignTexture(e,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(e.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(e.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(e.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&i.push(this.parser.assignTexture(e,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(i)}},hd=class{constructor(t){this.parser=t,this.name=ne.KHR_MATERIALS_SHEEN}getMaterialType(t){return Oe(this.parser,t,this.name)!==null?Sn:null}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];if(e.sheenColor=new wt(0,0,0),e.sheenRoughness=0,e.sheen=1,n.sheenColorFactor!==void 0){let s=n.sheenColorFactor;e.sheenColor.setRGB(s[0],s[1],s[2],an)}return n.sheenRoughnessFactor!==void 0&&(e.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&i.push(this.parser.assignTexture(e,"sheenColorMap",n.sheenColorTexture,De)),n.sheenRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(e,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(i)}},ud=class{constructor(t){this.parser=t,this.name=ne.KHR_MATERIALS_TRANSMISSION}getMaterialType(t){return Oe(this.parser,t,this.name)!==null?Sn:null}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return n.transmissionFactor!==void 0&&(e.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&i.push(this.parser.assignTexture(e,"transmissionMap",n.transmissionTexture)),Promise.all(i)}},dd=class{constructor(t){this.parser=t,this.name=ne.KHR_MATERIALS_VOLUME}getMaterialType(t){return Oe(this.parser,t,this.name)!==null?Sn:null}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];e.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&i.push(this.parser.assignTexture(e,"thicknessMap",n.thicknessTexture)),e.attenuationDistance=n.attenuationDistance||1/0;let s=n.attenuationColor||[1,1,1];return e.attenuationColor=new wt().setRGB(s[0],s[1],s[2],an),Promise.all(i)}},fd=class{constructor(t){this.parser=t,this.name=ne.KHR_MATERIALS_IOR}getMaterialType(t){return Oe(this.parser,t,this.name)!==null?Sn:null}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);return n===null||(e.ior=n.ior!==void 0?n.ior:1.5,e.ior===0&&(e.ior=1e3)),Promise.resolve()}},pd=class{constructor(t){this.parser=t,this.name=ne.KHR_MATERIALS_SPECULAR}getMaterialType(t){return Oe(this.parser,t,this.name)!==null?Sn:null}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];e.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&i.push(this.parser.assignTexture(e,"specularIntensityMap",n.specularTexture));let s=n.specularColorFactor||[1,1,1];return e.specularColor=new wt().setRGB(s[0],s[1],s[2],an),n.specularColorTexture!==void 0&&i.push(this.parser.assignTexture(e,"specularColorMap",n.specularColorTexture,De)),Promise.all(i)}},md=class{constructor(t){this.parser=t,this.name=ne.EXT_MATERIALS_BUMP}getMaterialType(t){return Oe(this.parser,t,this.name)!==null?Sn:null}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return e.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&i.push(this.parser.assignTexture(e,"bumpMap",n.bumpTexture)),Promise.all(i)}},gd=class{constructor(t){this.parser=t,this.name=ne.KHR_MATERIALS_ANISOTROPY}getMaterialType(t){return Oe(this.parser,t,this.name)!==null?Sn:null}extendMaterialParams(t,e){let n=Oe(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return n.anisotropyStrength!==void 0&&(e.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(e.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&i.push(this.parser.assignTexture(e,"anisotropyMap",n.anisotropyTexture)),Promise.all(i)}},_d=class{constructor(t){this.parser=t,this.name=ne.KHR_TEXTURE_BASISU}loadTexture(t){let e=this.parser,n=e.json,i=n.textures[t];if(!i.extensions||!i.extensions[this.name])return null;let s=i.extensions[this.name],a=e.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return e.loadTextureImage(t,s.source,a)}},xd=class{constructor(t){this.parser=t,this.name=ne.EXT_TEXTURE_WEBP}loadTexture(t){let e=this.name,n=this.parser,i=n.json,s=i.textures[t];if(!s.extensions||!s.extensions[e])return null;let a=s.extensions[e],o=i.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(t,a.source,l)}},yd=class{constructor(t){this.parser=t,this.name=ne.EXT_TEXTURE_AVIF}loadTexture(t){let e=this.name,n=this.parser,i=n.json,s=i.textures[t];if(!s.extensions||!s.extensions[e])return null;let a=s.extensions[e],o=i.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(t,a.source,l)}},Bc=class{constructor(t,e){this.name=e,this.parser=t}loadBufferView(t){let e=this.parser.json,n=e.bufferViews[t];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(e.extensionsRequired&&e.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(o){let l=i.byteOffset||0,c=i.byteLength||0,h=i.count,u=i.byteStride,d=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,d,i.mode,i.filter).then(function(f){return f.buffer}):a.ready.then(function(){let f=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(f),h,u,d,i.mode,i.filter),f})})}else return null}},vd=class{constructor(t){this.name=ne.EXT_MESH_GPU_INSTANCING,this.parser=t}createNodeMesh(t){let e=this.parser.json,n=e.nodes[t];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=e.meshes[n.mesh];for(let c of i.primitives)if(c.mode!==Kn.TRIANGLES&&c.mode!==Kn.TRIANGLE_STRIP&&c.mode!==Kn.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(t)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,f=[];for(let g of u){let x=new Ft,m=new I,p=new te,y=new I(1,1,1),b=new Gn(g.geometry,g.material,d);for(let S=0;S<d;S++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,S),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,S),l.SCALE&&y.fromBufferAttribute(l.SCALE,S),b.setMatrixAt(S,x.compose(m,p,y));let w=null;for(let S in l)if(S==="_COLOR_0"){let M=l[S];b.instanceColor=new ki(M.array,M.itemSize,M.normalized)}else if(S!=="TRANSLATION"&&S!=="ROTATION"&&S!=="SCALE"){if(w===null){let _=b.geometry;w=new ee,w.name=_.name;for(let v in _.attributes)w.setAttribute(v,_.attributes[v]);for(let v in _.morphAttributes)w.morphAttributes[v]=_.morphAttributes[v];_.index!==null&&w.setIndex(_.index),w.morphTargetsRelative=_.morphTargetsRelative;for(let v of _.groups)w.addGroup(v.start,v.count,v.materialIndex);_.boundingBox!==null&&(w.boundingBox=_.boundingBox.clone()),_.boundingSphere!==null&&(w.boundingSphere=_.boundingSphere.clone()),w.drawRange.start=_.drawRange.start,w.drawRange.count=_.drawRange.count,w.userData=Object.assign({},_.userData),b.geometry=w}let M=l[S];w.setAttribute(S,new ki(M.array,M.itemSize,M.normalized))}Ue.prototype.copy.call(b,g),this.parser.assignFinalMaterial(b),f.push(b)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},Mp="glTF",yo=12,_p={JSON:1313821514,BIN:5130562},Md=class{constructor(t){this.name=ne.KHR_BINARY_GLTF,this.content=null,this.body=null;let e=new DataView(t,0,yo),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(t.slice(0,4))),version:e.getUint32(4,!0),length:e.getUint32(8,!0)},this.header.magic!==Mp)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-yo,s=new DataView(t,yo),a=0;for(;a<i;){let o=s.getUint32(a,!0);a+=4;let l=s.getUint32(a,!0);if(a+=4,l===_p.JSON){let c=new Uint8Array(t,yo+a,o);this.content=n.decode(c)}else if(l===_p.BIN){let c=yo+a;this.body=t.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},bd=class{constructor(t,e){if(!e)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ne.KHR_DRACO_MESH_COMPRESSION,this.json=t,this.dracoLoader=e,this.dracoLoader.preload()}decodePrimitive(t,e){let n=this.json,i=this.dracoLoader,s=t.extensions[this.name].bufferView,a=t.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=Td[h]||h.toLowerCase();o[u]=a[h]}for(let h in t.attributes){let u=Td[h]||h.toLowerCase();if(a[h]!==void 0){let d=n.accessors[t.attributes[h]],f=jr[d.componentType];c[u]=f.name,l[u]=d.normalized===!0}}return e.getDependency("bufferView",s).then(function(h){return new Promise(function(u,d){i.decodeDracoFile(h,function(f){for(let g in f.attributes){let x=f.attributes[g],m=l[g];m!==void 0&&(x.normalized=m)}u(f)},o,c,an,d)})})}},wd=class{constructor(){this.name=ne.KHR_TEXTURE_TRANSFORM}extendTexture(t,e){if((e.texCoord===void 0||e.texCoord===t.channel)&&e.offset===void 0&&e.rotation===void 0&&e.scale===void 0)return t;if(t=t.clone(),e.texCoord!==void 0&&(t.channel=e.texCoord),e.offset!==void 0&&t.offset.fromArray(e.offset),e.rotation!==void 0&&(t.rotation=e.rotation),e.scale!==void 0&&t.repeat.fromArray(e.scale),e.rotation!==void 0){let n=Math.cos(t.rotation),i=Math.sin(t.rotation);t.matrix.set(t.repeat.x*n,t.repeat.y*i,t.offset.x,-t.repeat.x*i,t.repeat.y*n,t.offset.y,0,0,1),t.matrixAutoUpdate=!1}return t.needsUpdate=!0,t}},Sd=class{constructor(){this.name=ne.KHR_MESH_QUANTIZATION}},kc=class extends xi{constructor(t,e,n,i){super(t,e,n,i)}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i*3+i;for(let a=0;a!==i;a++)e[a]=n[s+a];return e}interpolate_(t,e,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=i-e,u=(n-e)/h,d=u*u,f=d*u,g=t*c,x=g-c,m=-2*f+3*d,p=f-d,y=1-m,b=p-d+u;for(let w=0;w!==o;w++){let S=a[x+w+o],M=a[x+w+l]*h,_=a[g+w+o],v=a[g+w]*h;s[w]=y*S+b*M+m*_+p*v}return s}},Cv=new te,Ed=class extends kc{interpolate_(t,e,n,i){let s=super.interpolate_(t,e,n,i);return Cv.fromArray(s).normalize().toArray(s),s}},Kn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},jr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},xp={9728:Ie,9729:Le,9984:Wr,9985:Wl,9986:ro,9987:si},yp={33071:mn,33648:is,10497:Hn},td={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Td={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ms={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Iv={CUBICSPLINE:void 0,LINEAR:Us,STEP:Ds},ed={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Pv(r){return r.DefaultMaterial===void 0&&(r.DefaultMaterial=new me({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:qn})),r.DefaultMaterial}function $s(r,t,e){for(let n in e.extensions)r[n]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[n]=e.extensions[n])}function Si(r,t){t.extras!==void 0&&(typeof t.extras=="object"?Object.assign(r.userData,t.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+t.extras))}function Lv(r,t,e){let n=!1,i=!1,s=!1;for(let c=0,h=t.length;c<h;c++){let u=t[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(s=!0),n&&i&&s)break}if(!n&&!i&&!s)return Promise.resolve(r);let a=[],o=[],l=[];for(let c=0,h=t.length;c<h;c++){let u=t[c];if(n){let d=u.POSITION!==void 0?e.getDependency("accessor",u.POSITION):r.attributes.position;a.push(d)}if(i){let d=u.NORMAL!==void 0?e.getDependency("accessor",u.NORMAL):r.attributes.normal;o.push(d)}if(s){let d=u.COLOR_0!==void 0?e.getDependency("accessor",u.COLOR_0):r.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return n&&(r.morphAttributes.position=h),i&&(r.morphAttributes.normal=u),s&&(r.morphAttributes.color=d),r.morphTargetsRelative=!0,r})}function Nv(r,t){if(r.updateMorphTargets(),t.weights!==void 0)for(let e=0,n=t.weights.length;e<n;e++)r.morphTargetInfluences[e]=t.weights[e];if(t.extras&&Array.isArray(t.extras.targetNames)){let e=t.extras.targetNames;if(r.morphTargetInfluences.length===e.length){r.morphTargetDictionary={};for(let n=0,i=e.length;n<i;n++)r.morphTargetDictionary[e[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Dv(r){let t,e=r.extensions&&r.extensions[ne.KHR_DRACO_MESH_COMPRESSION];if(e?t="draco:"+e.bufferView+":"+e.indices+":"+nd(e.attributes):t=r.indices+":"+nd(r.attributes)+":"+r.mode,r.targets!==void 0)for(let n=0,i=r.targets.length;n<i;n++)t+=":"+nd(r.targets[n]);return t}function nd(r){let t="",e=Object.keys(r).sort();for(let n=0,i=e.length;n<i;n++)t+=e[n]+":"+r[e[n]]+";";return t}function Ad(r){switch(r){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Uv(r){return r.search(/\.jpe?g($|\?)/i)>0||r.search(/^data\:image\/jpeg/)===0?"image/jpeg":r.search(/\.webp($|\?)/i)>0||r.search(/^data\:image\/webp/)===0?"image/webp":r.search(/\.ktx2($|\?)/i)>0||r.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Fv=new Ft,Rd=class{constructor(t={},e={}){this.json=t,this.extensions={},this.plugins={},this.options=e,this.cache=new Rv,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,i=-1,s=!1,a=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);i=n&&l?parseInt(l[1],10):-1,s=o.indexOf("Firefox")>-1,a=s?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||s&&a<98?(this.textureLoader=new hs(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new to(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Gs(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(t){this.extensions=t}setPlugins(t){this.plugins=t}parse(t,e){let n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][i.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:i.asset,parser:n,userData:{}};return $s(s,o,i),Si(o,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();t(o)})}).catch(e)}_markDefs(){let t=this.json.nodes||[],e=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=e.length;i<s;i++){let a=e[i].joints;for(let o=0,l=a.length;o<l;o++)t[a[o]].isBone=!0}for(let i=0,s=t.length;i<s;i++){let a=t[i];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(t,e){e!==void 0&&(t.refs[e]===void 0&&(t.refs[e]=t.uses[e]=0),t.refs[e]++)}_getNodeRef(t,e,n){if(t.refs[e]<=1)return n;let i=n.clone(),s=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())s(h,o.children[c])};return s(n,i),i.name+="_instance_"+t.uses[e]++,i}_invokeOne(t){let e=Object.values(this.plugins);e.push(this);for(let n=0;n<e.length;n++){let i=t(e[n]);if(i)return i}return null}_invokeAll(t){let e=Object.values(this.plugins);e.unshift(this);let n=[];for(let i=0;i<e.length;i++){let s=t(e[i]);s&&n.push(s)}return n}getDependency(t,e){let n=t+":"+e,i=this.cache.get(n);if(!i){switch(t){case"scene":i=this.loadScene(e);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(e)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(e)});break;case"accessor":i=this.loadAccessor(e);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(e)});break;case"buffer":i=this.loadBuffer(e);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(e)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(e)});break;case"skin":i=this.loadSkin(e);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(e)});break;case"camera":i=this.loadCamera(e);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(t,e)}),!i)throw new Error("Unknown type: "+t);break}this.cache.add(n,i)}return i}getDependencies(t){let e=this.cache.get(t);if(!e){let n=this,i=this.json[t+(t==="mesh"?"es":"s")]||[];e=Promise.all(i.map(function(s,a){return n.getDependency(t,a)})),this.cache.add(t,e)}return e}loadBuffer(t){let e=this.json.buffers[t],n=this.fileLoader;if(e.type&&e.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+e.type+" buffer type is not supported.");if(e.uri===void 0&&t===0)return Promise.resolve(this.extensions[ne.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(s,a){n.load(Yi.resolveURL(e.uri,i.path),s,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+e.uri+'".'))})})}loadBufferView(t){let e=this.json.bufferViews[t];return this.getDependency("buffer",e.buffer).then(function(n){let i=e.byteLength||0,s=e.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(t){let e=this,n=this.json,i=this.json.accessors[t];if(i.bufferView===void 0&&i.sparse===void 0){let a=td[i.type],o=jr[i.componentType],l=i.normalized===!0,c=new o(i.count*a);return Promise.resolve(new $t(c,a,l))}let s=[];return i.bufferView!==void 0?s.push(this.getDependency("bufferView",i.bufferView)):s.push(null),i.sparse!==void 0&&(s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(s).then(function(a){let o=a[0],l=td[i.type],c=jr[i.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=i.byteOffset||0,f=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,g=i.normalized===!0,x,m;if(f&&f!==u){let p=Math.floor(d/f),y="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+p+":"+i.count,b=e.cache.get(y);b||(x=new c(o,p*f,i.count*f/h),b=new Os(x,f/h),e.cache.add(y,b)),m=new ss(b,l,d%f/h,g)}else o===null?x=new c(i.count*l):x=new c(o,d,i.count*l),m=new $t(x,l,g);if(i.sparse!==void 0){let p=td.SCALAR,y=jr[i.sparse.indices.componentType],b=i.sparse.indices.byteOffset||0,w=i.sparse.values.byteOffset||0,S=new y(a[1],b,i.sparse.count*p),M=new c(a[2],w,i.sparse.count*l);o!==null&&(m=new $t(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let _=0,v=S.length;_<v;_++){let E=S[_];if(m.setX(E,M[_*l]),l>=2&&m.setY(E,M[_*l+1]),l>=3&&m.setZ(E,M[_*l+2]),l>=4&&m.setW(E,M[_*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=g}return m})}loadTexture(t){let e=this.json,n=this.options,s=e.textures[t].source,a=e.images[s],o=this.textureLoader;if(a.uri){let l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(t,s,o)}loadTextureImage(t,e,n){let i=this,s=this.json,a=s.textures[t],o=s.images[e],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(e,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let d=(s.samplers||{})[a.sampler]||{};return h.magFilter=xp[d.magFilter]||Le,h.minFilter=xp[d.minFilter]||si,h.wrapS=yp[d.wrapS]||Hn,h.wrapT=yp[d.wrapT]||Hn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Ie&&h.minFilter!==Le,i.associations.set(h,{textures:t}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(t,e){let n=this,i=this.json,s=this.options;if(this.sourceCache[t]!==void 0)return this.sourceCache[t].then(d=>d.clone());let a=i.images[t],o=self.URL||self.webkitURL,l=a.uri||"",c=!1,h;if(e.isKTX2Loader===!0&&a.bufferView!==void 0)h=n.getDependency("bufferView",a.bufferView).then(function(d){return new Promise(function(f,g){e.parse(d,f,g)})});else{if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(d){c=!0;let f=new Blob([d],{type:a.mimeType});return l=o.createObjectURL(f),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+t+" is missing URI and bufferView");h=Promise.resolve(l).then(function(d){return new Promise(function(f,g){let x=f;e.isImageBitmapLoader===!0&&(x=function(m){let p=new Je(m);p.needsUpdate=!0,f(p)}),e.load(Yi.resolveURL(d,s.path),x,void 0,g)})})}let u=h.then(function(d){return c===!0&&o.revokeObjectURL(l),Si(d,a),d.userData.mimeType=a.mimeType||Uv(a.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),d});return this.sourceCache[t]=u,u}assignTexture(t,e,n,i){let s=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),s.extensions[ne.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[ne.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=s.associations.get(a);a=s.extensions[ne.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),s.associations.set(a,l)}}return i!==void 0&&(a.colorSpace=i),t[e]=a,a})}assignFinalMaterial(t){let e=t.geometry,n=t.material,i=e.attributes.tangent===void 0,s=e.attributes.color!==void 0,a=e.attributes.normal===void 0;if(t.isPoints){let o="PointsMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new as,gn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(t.isLine){let o="LineBasicMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Fr,gn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(i||s||a){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),s&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),s&&(l.vertexColors=!0),a&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}t.material=n}getMaterialType(){return me}loadMaterial(t){let e=this,n=this.json,i=this.extensions,s=n.materials[t],a,o={},l=s.extensions||{},c=[];if(l[ne.KHR_MATERIALS_UNLIT]){let u=i[ne.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,s,e))}else{let u=s.pbrMetallicRoughness||{};if(o.color=new wt(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],an),o.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(e.assignTexture(o,"map",u.baseColorTexture,De)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(e.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(e.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(t)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(t,o)})))}s.doubleSided===!0&&(o.side=Fe);let h=s.alphaMode||ed.OPAQUE;if(h===ed.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===ed.MASK&&(o.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&a!==Ve&&(c.push(e.assignTexture(o,"normalMap",s.normalTexture)),o.normalScale=new gt(1,1),s.normalTexture.scale!==void 0)){let u=s.normalTexture.scale;o.normalScale.set(u,u)}if(s.occlusionTexture!==void 0&&a!==Ve&&(c.push(e.assignTexture(o,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&a!==Ve){let u=s.emissiveFactor;o.emissive=new wt().setRGB(u[0],u[1],u[2],an)}return s.emissiveTexture!==void 0&&a!==Ve&&c.push(e.assignTexture(o,"emissiveMap",s.emissiveTexture,De)),Promise.all(c).then(function(){let u=new a(o);return s.name&&(u.name=s.name),Si(u,s),e.associations.set(u,{materials:t}),s.extensions&&$s(i,u,s),u})}createUniqueName(t){let e=Se.sanitizeNodeName(t||"");if(this.nodeNamesUsed.has(e)){let n=this.nodeNamesUsed.get(e)+1;return this.nodeNamesUsed.set(e,n),e+"_"+n}else return this.nodeNamesUsed.set(e,0),e}loadGeometries(t){let e=this,n=this.extensions,i=this.primitiveCache;function s(o){return n[ne.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,e).then(function(l){return vp(l,o,e)})}let a=[];for(let o=0,l=t.length;o<l;o++){let c=t[o],h=Dv(c),u=i[h];if(u)a.push(u.promise);else{let d;c.extensions&&c.extensions[ne.KHR_DRACO_MESH_COMPRESSION]?d=s(c):d=vp(new ee,c,e),c.mode===Kn.TRIANGLE_STRIP?d=d.then(f=>Qu(f,fo)):c.mode===Kn.TRIANGLE_FAN&&(d=d.then(f=>Qu(f,qr))),i[h]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(t){let e=this,n=this.json,i=this.extensions,s=n.meshes[t],a=s.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?Pv(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(e.loadGeometries(a)),Promise.all(o).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let f=0,g=h.length;f<g;f++){let x=h[f],m=a[f],p,y=c[f];if(m.mode===Kn.TRIANGLES||m.mode===Kn.TRIANGLE_STRIP||m.mode===Kn.TRIANGLE_FAN||m.mode===void 0){let b=s.isSkinnedMesh===!0,w=x.hasAttribute("skinIndex")&&x.hasAttribute("skinWeight");b&&w===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),p=b&&w?new ks(x,y):new Zt(x,y),p.isSkinnedMesh===!0&&p.normalizeSkinWeights()}else if(m.mode===Kn.LINES)p=new Ba(x,y);else if(m.mode===Kn.LINE_STRIP)p=new zs(x,y);else if(m.mode===Kn.LINE_LOOP)p=new ka(x,y);else if(m.mode===Kn.POINTS)p=new Hs(x,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(p.geometry.morphAttributes).length>0&&Nv(p,s),p.name=e.createUniqueName(s.name||"mesh_"+t),Si(p,s),m.extensions&&$s(i,p,m),e.assignFinalMaterial(p),u.push(p)}for(let f=0,g=u.length;f<g;f++)e.associations.set(u[f],{meshes:t,primitives:f});if(u.length===1)return s.extensions&&$s(i,u[0],s),u[0];let d=new fe;s.extensions&&$s(i,d,s),e.associations.set(d,{meshes:t});for(let f=0,g=u.length;f<g;f++)d.add(u[f]);return d})}loadCamera(t){let e,n=this.json.cameras[t],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?e=new Ze(Ee.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(e=new qi(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(e.name=this.createUniqueName(n.name)),Si(e,n),Promise.resolve(e)}loadSkin(t){let e=this.json.skins[t],n=[];for(let i=0,s=e.joints.length;i<s;i++)n.push(this._loadNodeShallow(e.joints[i]));return e.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",e.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let s=i.pop(),a=i,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let d=new Ft;s!==null&&d.fromArray(s.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',e.joints[c])}return new Oa(o,l)})}loadAnimation(t){let e=this.json,n=this,i=e.animations[t],s=i.name?i.name:"animation_"+t,a=[],o=[],l=[],c=[],h=[];for(let u=0,d=i.channels.length;u<d;u++){let f=i.channels[u],g=i.samplers[f.sampler],x=f.target,m=x.node,p=i.parameters!==void 0?i.parameters[g.input]:g.input,y=i.parameters!==void 0?i.parameters[g.output]:g.output;x.node!==void 0&&(a.push(this.getDependency("node",m)),o.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",y)),c.push(g),h.push(x))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],g=u[2],x=u[3],m=u[4],p=[];for(let b=0,w=d.length;b<w;b++){let S=d[b],M=f[b],_=g[b],v=x[b],E=m[b];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();let A=n._createAnimationTracks(S,M,_,v,E);if(A)for(let P=0;P<A.length;P++)p.push(A[P])}let y=new Vs(s,void 0,p);return Si(y,i),y})}createNodeMesh(t){let e=this.json,n=this,i=e.nodes[t];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(s){let a=n._getNodeRef(n.meshCache,i.mesh,s);return i.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=i.weights.length;l<c;l++)o.morphTargetInfluences[l]=i.weights[l]}),a})}loadNode(t){let e=this.json,n=this,i=e.nodes[t],s=n._loadNodeShallow(t),a=[],o=i.children||[];for(let c=0,h=o.length;c<h;c++)a.push(n.getDependency("node",o[c]));let l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,Fv)});for(let f=0,g=u.length;f<g;f++)h.add(u[f]);if(h.userData.pivot!==void 0&&u.length>0){let f=h.userData.pivot,g=u[0];h.pivot=new I().fromArray(f),h.position.x-=f[0],h.position.y-=f[1],h.position.z-=f[2],g.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(t){let e=this.json,n=this.extensions,i=this;if(this.nodeCache[t]!==void 0)return this.nodeCache[t];let s=e.nodes[t],a=s.name?i.createUniqueName(s.name):"",o=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(t)});return l&&o.push(l),s.camera!==void 0&&o.push(i.getDependency("camera",s.camera).then(function(c){return i._getNodeRef(i.cameraCache,s.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(t)}).forEach(function(c){o.push(c)}),this.nodeCache[t]=Promise.all(o).then(function(c){let h;if(s.isBone===!0?h=new Ur:c.length>1?h=new fe:c.length===1?h=c[0]:h=new Ue,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(s.name&&(h.userData.name=s.name,h.name=a),Si(h,s),s.extensions&&$s(n,h,s),s.matrix!==void 0){let u=new Ft;u.fromArray(s.matrix),h.applyMatrix4(u)}else s.translation!==void 0&&h.position.fromArray(s.translation),s.rotation!==void 0&&h.quaternion.fromArray(s.rotation),s.scale!==void 0&&h.scale.fromArray(s.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(s.mesh!==void 0&&i.meshCache.refs[s.mesh]>1){let u=i.associations.get(h);i.associations.set(h,{...u})}return i.associations.get(h).nodes=t,h}),this.nodeCache[t]}loadScene(t){let e=this.extensions,n=this.json.scenes[t],i=this,s=new fe;n.name&&(s.name=i.createUniqueName(n.name)),Si(s,n),n.extensions&&$s(e,s,n);let a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(i.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++){let d=l[h];d.parent!==null?s.add($r(d)):s.add(d)}let c=h=>{let u=new Map;for(let[d,f]of i.associations)(d instanceof gn||d instanceof Je)&&u.set(d,f);return h.traverse(d=>{let f=i.associations.get(d);f!=null&&u.set(d,f)}),u};return i.associations=c(s),s})}_createAnimationTracks(t,e,n,i,s){let a=[],o=t.name?t.name:t.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}ms[s.path]===ms.weights?(c(t),t.isGroup&&t.children.forEach(c)):l.push(o);let h;switch(ms[s.path]){case ms.weights:h=Gi;break;case ms.rotation:h=Wi;break;case ms.translation:case ms.scale:h=cs;break;default:switch(n.itemSize){case 1:h=Gi;break;case 2:case 3:default:h=cs;break}break}let u=i.interpolation!==void 0?Iv[i.interpolation]:Us,d=this._getArrayFromAccessor(n);for(let f=0,g=l.length;f<g;f++){let x=new h(l[f]+"."+ms[s.path],e.array,d,u);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(x),a.push(x)}return a}_getArrayFromAccessor(t){let e=t.array;if(t.normalized){let n=Ad(e.constructor),i=new Float32Array(e.length);for(let s=0,a=e.length;s<a;s++)i[s]=e[s]*n;e=i}return e}_createCubicSplineTrackInterpolant(t){t.createInterpolant=function(n){let i=this instanceof Wi?Ed:kc;return new i(this.times,this.values,this.getValueSize()/3,n)},t.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Ov(r,t,e){let n=t.attributes,i=new bn;if(n.POSITION!==void 0){let o=e.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(i.set(new I(l[0],l[1],l[2]),new I(c[0],c[1],c[2])),o.normalized){let h=Ad(jr[o.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let s=t.targets;if(s!==void 0){let o=new I,l=new I;for(let c=0,h=s.length;c<h;c++){let u=s[c];if(u.POSITION!==void 0){let d=e.json.accessors[u.POSITION],f=d.min,g=d.max;if(f!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(g[2]))),d.normalized){let x=Ad(jr[d.componentType]);l.multiplyScalar(x)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}r.boundingBox=i;let a=new nn;i.getCenter(a.center),a.radius=i.min.distanceTo(i.max)/2,r.boundingSphere=a}function vp(r,t,e){let n=t.attributes,i=[];function s(a,o){return e.getDependency("accessor",a).then(function(l){r.setAttribute(o,l)})}for(let a in n){let o=Td[a]||a.toLowerCase();o in r.attributes||i.push(s(n[a],o))}if(t.indices!==void 0&&!r.index){let a=e.getDependency("accessor",t.indices).then(function(o){r.setIndex(o)});i.push(a)}return Qt.workingColorSpace!==an&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Qt.workingColorSpace}" not supported.`),Si(r,t),Ov(r,t,e),Promise.all(i).then(function(){return t.targets!==void 0?Lv(r,t.targets,e):r})}var zc=class extends $a{constructor(t){super(t),this.type=ln}parse(t){let a=function(v,E){switch(v){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(E||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(E||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(E||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(E||""))}},u=function(v,E,A){E=E||1024;let F=v.pos,N=-1,B=0,q="",H=String.fromCharCode.apply(null,new Uint16Array(v.subarray(F,F+128)));for(;0>(N=H.indexOf(`
`))&&B<E&&F<v.byteLength;)q+=H,B+=H.length,F+=128,H=String.fromCharCode.apply(null,new Uint16Array(v.subarray(F,F+128)));return-1<N?(A!==!1&&(v.pos+=B+N+1),q+H.slice(0,N)):!1},d=function(v){let E=/^#\?(\S+)/,A=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,P=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,F=/^\s*FORMAT=(\S+)\s*$/,N=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,B={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},q,H;for((v.pos>=v.byteLength||!(q=u(v)))&&a(1,"no header found"),(H=q.match(E))||a(3,"bad initial token"),B.valid|=1,B.programtype=H[1],B.string+=q+`
`;q=u(v),q!==!1;){if(B.string+=q+`
`,q.charAt(0)==="#"){B.comments+=q+`
`;continue}if((H=q.match(A))&&(B.gamma=parseFloat(H[1])),(H=q.match(P))&&(B.exposure=parseFloat(H[1])),(H=q.match(F))&&(B.valid|=2,B.format=H[1]),(H=q.match(N))&&(B.valid|=4,B.height=parseInt(H[1],10),B.width=parseInt(H[2],10)),B.valid&2&&B.valid&4)break}return B.valid&2||a(3,"missing format specifier"),B.valid&4||a(3,"missing image size specifier"),B},f=function(v,E,A){let P=E;if(P<8||P>32767||v[0]!==2||v[1]!==2||v[2]&128)return new Uint8Array(v);P!==(v[2]<<8|v[3])&&a(3,"wrong scanline width");let F=new Uint8Array(4*E*A);F.length||a(4,"unable to allocate buffer space");let N=0,B=0,q=4*P,H=new Uint8Array(4),W=new Uint8Array(q),O=A;for(;O>0&&B<v.byteLength;){B+4>v.byteLength&&a(1),H[0]=v[B++],H[1]=v[B++],H[2]=v[B++],H[3]=v[B++],(H[0]!=2||H[1]!=2||(H[2]<<8|H[3])!=P)&&a(3,"bad rgbe scanline format");let V=0,J;for(;V<q&&B<v.byteLength;){J=v[B++];let lt=J>128;if(lt&&(J-=128),(J===0||V+J>q)&&a(3,"bad scanline data"),lt){let k=v[B++];for(let D=0;D<J;D++)W[V++]=k}else W.set(v.subarray(B,B+J),V),V+=J,B+=J}let ot=P;for(let lt=0;lt<ot;lt++){let k=0;F[N]=W[lt+k],k+=P,F[N+1]=W[lt+k],k+=P,F[N+2]=W[lt+k],k+=P,F[N+3]=W[lt+k],N+=4}O--}return F},g=function(v,E,A,P){let F=v[E+3],N=Math.pow(2,F-128)/255;A[P+0]=v[E+0]*N,A[P+1]=v[E+1]*N,A[P+2]=v[E+2]*N,A[P+3]=1},x=function(v,E,A,P){let F=v[E+3],N=Math.pow(2,F-128)/255;A[P+0]=ds.toHalfFloat(Math.min(v[E+0]*N,65504)),A[P+1]=ds.toHalfFloat(Math.min(v[E+1]*N,65504)),A[P+2]=ds.toHalfFloat(Math.min(v[E+2]*N,65504)),A[P+3]=ds.toHalfFloat(1)},m=new Uint8Array(t);m.pos=0;let p=d(m),y=p.width,b=p.height,w=f(m.subarray(m.pos),y,b),S,M,_;switch(this.type){case sn:_=w.length/4;let v=new Float32Array(_*4);for(let A=0;A<_;A++)g(w,A*4,v,A*4);S=v,M=sn;break;case ln:_=w.length/4;let E=new Uint16Array(_*4);for(let A=0;A<_;A++)x(w,A*4,E,A*4);S=E,M=ln;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:y,height:b,data:S,header:p.string,gamma:p.gamma,exposure:p.exposure,type:M,colorSpace:an,minFilter:Le,magFilter:Le,generateMipmaps:!1,flipY:!0}}setDataType(t){return this.type=t,this}};var Hc=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Bv=new qi(-1,1,1,-1,0,1),Cd=class extends ee{constructor(){super(),this.setAttribute("position",new Kt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Kt([0,2,0,0,2,0],2))}},kv=new Cd,Vc=class{constructor(t){this._mesh=new Zt(kv,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Bv)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var Gc=class extends Hc{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof wn?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Ic.clone(t.uniforms),this.material=new wn({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new Vc(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Bt=.7404,zv=.063,Hv=.088,gs=6,js=18,Vv="A23456789TJQK",Gv="SHDC";function bp(r){return r.onBeforeCompile=t=>{t.vertexShader=`attribute vec2 cuv; varying vec2 vCuv;
`+t.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vCuv = cuv;`),t.fragmentShader=`varying vec2 vCuv;
`+t.fragmentShader.replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
vec2 cp = abs(vCuv) - vec2(.0315, .044) + .0034; if (length(max(cp, 0.)) > .0034) discard;`)},r}var Xc=class extends fe{constructor(t){super();let e=(gs+1)*(js+1);this.pos=new Float32Array(e*3);let n=new Float32Array(e*3),i=new Float32Array(e*2),s=new Float32Array(e*2),a=new Float32Array(e*2),o=[],l=[];for(let h=0,u=0;h<=js;h+=1)for(let d=0;d<=gs;d+=1,u+=1){let f=(d/gs-.5)*zv,g=(h/js-.5)*Hv;if(this.pos.set([f,0,g],u*3),n.set([0,1,0],u*3),a.set([f,g],u*2),s.set([d/gs,h/js],u*2),d<gs&&h<js){let x=u,m=u+1,p=u+gs+1,y=p+1;o.push(x,p,m,m,p,y),l.push(x,m,p,m,y,p)}}let c=(h,u,d)=>{let f=new ee;return f.setAttribute("position",new $t(new Float32Array(this.pos),3)),f.setAttribute("normal",new $t(n.map(g=>g*d),3)),f.setAttribute("uv",new $t(u,2)),f.setAttribute("cuv",new $t(a,2)),f.setIndex(h),f};this.face=new Zt(c(o,i,1),t.face),this.back=new Zt(c(l,s,-1),t.back);for(let h of[this.face,this.back])h.castShadow=h===this.back,h.receiveShadow=!0,h.frustumCulled=!1,this.add(h);this.curl=0,this.set("AS")}set(t){this.code=t;let e=Vv.indexOf(t[0]),n=Gv.indexOf(t[1]),i=this.face.geometry.attributes.uv;for(let s=0,a=0;s<=js;s+=1)for(let o=0;o<=gs;o+=1,a+=1)i.setXY(a,(e+.004+o/gs*.992)/13,(n+.004+s/js*.992)/4);i.needsUpdate=!0}bend(t,e=1.42,n=-.02){if(t===this.curl)return;this.curl=t;let i=.022;for(let s of[this.face,this.back]){let a=s.geometry.attributes.position,o=s.geometry.attributes.normal,l=s===this.face?1:-1;for(let c=0;c<a.count;c+=1){let h=this.pos[c*3],u=this.pos[c*3+2],d=u-n;if(d<=0){a.setXYZ(c,h,0,u),o.setXYZ(c,0,l,0);continue}let f=e*t,g=Math.min(1,d/i)*f,x=i/Math.max(f,1e-4),m=Math.max(0,d-i),p=-(x*(1-Math.cos(g))+m*Math.sin(f)),y=n+x*Math.sin(g)+m*Math.cos(f);a.setXYZ(c,h,p,y),o.setXYZ(c,0,Math.cos(g)*l,Math.sin(g)*l)}a.needsUpdate=!0,o.needsUpdate=!0}}};function Ep(r){let t={roughness:.4};return{face:bp(new me({...t,map:r("deck.webp",!0)})),back:bp(new me({...t,map:r("back.webp",!0)}))}}var wp=[500,100,25,5,1],tr=.0195,Qr=.0033,Qs=28,Sp=150;function Wv(r){let t=[],e=[],n=[],i=[],s=[[tr-9e-4,0,-.5],[tr,7e-4,0],[tr,Qr-7e-4,0],[tr-9e-4,Qr,.5]];for(let o=0;o<=Qs;o+=1){let l=o/Qs*Math.PI*2,c=Math.cos(l),h=Math.sin(l);s.forEach(([u,d,f],g)=>{let x=Math.hypot(1,f);t.push(u*c,d,u*h),e.push(c/x,f/x,h/x),n.push((r+.004+o/Qs*.992)/5,.99-.18*(g/3))})}for(let o=0;o<Qs;o+=1)for(let l=0;l<3;l+=1){let c=o*4+l,h=c+4;i.push(c,c+1,h,h,c+1,h+1)}for(let[o,l]of[[Qr,1],[0,-1]]){let c=t.length/3;t.push(0,o,0),e.push(0,l,0),n.push((r+.5)/5,.4);for(let h=0;h<=Qs;h+=1){let u=h/Qs*Math.PI*2,d=Math.cos(u),f=Math.sin(u);t.push((tr-9e-4)*d,o,(tr-9e-4)*f),e.push(0,l,0),n.push((r+.5+.487*d)/5,.4+.39*f)}for(let h=1;h<=Qs;h+=1)l>0?i.push(c,c+h+1,c+h):i.push(c,c+h,c+h+1)}let a=new ee;return a.setAttribute("position",new Kt(t,3)),a.setAttribute("normal",new Kt(e,3)),a.setAttribute("uv",new Kt(n,2)),a.setIndex(i),a}function Xv(r){let t=Math.max(0,Math.round(r)),e={};return e[1]=t%5+(t>=20?5:0),t-=e[1],e[5]=t/5%5+(t>=60?5:0),t-=e[5]*5,e[25]=t/25%4+(t>=250?4:0),t-=e[25]*25,e[500]=Math.floor(t/500)>1?Math.floor(t/500)-1:0,t-=e[500]*500,e[100]=t/100,e}var Wc=r=>{let t=Math.sin(r*127.1)*43758.5453;return t-Math.floor(t)},qc=class extends fe{constructor(t){super();let e=new me({map:t("chips5.webp",!0),roughness:.52});this.meshes=wp.map((n,i)=>{let s=new Gn(Wv(i),e,Sp);return s.castShadow=s.receiveShadow=!0,s.frustumCulled=!1,s.count=0,this.add(s),s}),this.piles=new Map,this.dirty=!0,this.unit=1,this.tray(e)}tray(t){let e=[1,1,2,2,3,3],n=23,i=new Ft,s=new te().setFromAxisAngle(new I(1,0,0),Math.PI/2),a=new te,o=new I(0,1,0),l=new I(1,1,1);for(let c of[1,2,3]){let h=e.map((f,g)=>f===c?g:-1).filter(f=>f>=0),u=new Gn(this.meshes[c].geometry,t,h.length*n),d=0;for(let f of h)for(let g=0;g<n;g+=1)u.setMatrixAt(d++,i.compose(new I(.315+(f-2.5)*.0415,Bt+.0165,-.585+g*(Qr+5e-5)),s.clone().multiply(a.setFromAxisAngle(o,Wc(f*31+g)*6.283)),l));u.castShadow=u.receiveShadow=!0,u.frustumCulled=!1,this.add(u)}}pile(t,e,n,i=1){return this.piles.has(t)||this.piles.set(t,{amount:0,at:new I(e,Bt,n),flip:i,seed:this.piles.size*17+3}),this.piles.get(t)}set(t,e){this.piles.get(t).amount=Math.max(0,e),this.dirty=!0}drop(t){this.piles.delete(t),this.dirty=!0}layout(t){let e=Xv(Math.ceil(t.amount/this.unit)),n=[];wp.forEach((l,c)=>{for(let h=e[l];h>0;h-=12)n.push([c,Math.min(12,h)])});let i=Math.max(1,Math.ceil(n.length/2)),s=n.map(([l,c],h)=>{let u=h%2,d=Math.floor(h/2);return{kind:l,n:c,x:(d-(i-1)/2)*.0415+u*.0205,z:u*.0362}}),a=s.reduce((l,c)=>l+c.x,0)/(s.length||1),o=s.reduce((l,c)=>l+c.z,0)/(s.length||1);for(let l of s)l.x=t.flip*(l.x-a),l.z=t.flip*(l.z-o);return s}feel(t){let e=this.piles.get(t);return{at:e.at,columns:this.layout(e).map(n=>({x:n.x,z:n.z,r:tr+6e-4,h:n.n*Qr}))}}draw(){if(!this.dirty)return;this.dirty=!1;let t=[0,0,0,0,0],e=new Ft,n=new te,i=new I(0,1,0),s=new I,a=new I(1,1,1);for(let o of this.piles.values())this.layout(o).forEach(({kind:l,n:c,x:h,z:u},d)=>{for(let f=0;f<c&&t[l]<Sp;f+=1){let g=o.seed*31+d*13+f;s.set(o.at.x+h+(Wc(g)-.5)*.0016,o.at.y+f*Qr,o.at.z+u+(Wc(g+.5)-.5)*.0016),this.meshes[l].setMatrixAt(t[l]++,e.compose(s,n.setFromAxisAngle(i,Wc(g+.25)*6.283),a))}});this.meshes.forEach((o,l)=>{o.count=t[l],o.instanceMatrix.needsUpdate=!0})}};var ie={io:r=>r*r*(3-2*r),out:r=>1-(1-r)**3,in:r=>r*r,line:r=>r},Mo=new Set;function ge(r,t,e=ie.io){return new Promise(n=>{if(r<=0){t(1),n();return}Mo.add({t:0,seconds:r,step:t,curve:e,done:n})})}var Et=r=>ge(r,()=>{},ie.line);function Tp(r){for(let t of[...Mo])t.t=Math.min(1,t.t+r/t.seconds),t.step(t.curve(t.t)),t.t>=1&&(Mo.delete(t),t.done())}var Ap=()=>Mo.clear(),Rp=()=>Mo.size;var _s=(r,t,e)=>new I(r,t,e),qv={curl:[70,74,77,78],spread:0},Yv={curl:[8,9,11,14],thumb:4,spread:.7},Id={curl:[14,17,21,26],thumb:6,spread:.35},Yc=null;function Kv(){if(!Yc){let r=(t,e)=>new Zt(new _i(t.map(([n,i])=>new gt(n,i)),32),new me(e));Yc=new fe,Yc.add(r([[0,.002],[.029,.002],[.031,.008],[.0325,.033],[0,.033]],{color:new wt().setRGB(.55,.2,.03),roughness:.1,transparent:!0,opacity:.86}),r([[0,0],[.031,0],[.033,.004],[.0365,.08],[.0345,.08],[.0325,.01]],{color:16777215,roughness:.04,metalness:.1,envMapIntensity:2.2,transparent:!0,opacity:.24,side:Fe,depthWrite:!1}))}return Yc.clone()}var En=class{constructor(t,e){this.p=t,this.sides=e,this.tokens={};for(let n of e)this.tokens[n]=t.hands[n].token}mine(t){return this.p.hands[t].token===this.tokens[t]}get on(){return this.sides.every(t=>this.mine(t))}async to(t,e,n=0,i=ie.io){if(!this.on)return!1;let s=Object.keys(t).filter(o=>this.p.resting(o)&&t[o].at.z>-.75);if(s.length&&!await this.to(Object.fromEntries(s.map(o=>[o,{...this.p.edge(o),pace:24}])),.3,0,ie.in))return!1;let a=Object.entries(t).map(([o,l])=>{let c=this.p.hand(o,l,e,n,i);return this.tokens[o]=this.p.hands[o].token,c});return(await Promise.all(a)).every(Boolean)}async hold(t){return await Et(t),this.on}home(t=.6){for(let e of this.sides)this.mine(e)&&this.p.goHome(e,t)}},Kc=r=>r==="L"?1:-1,bo=(r,t)=>r.rootPos(r.bones["upper"+t],_s(0,0,0)),er=(r,t,[e,n,i],s,a)=>{let o=bo(r,t).add(_s(e*Kc(t),n,i));return{at:o,aim:o.clone().add(_s(s[0]*Kc(t),s[1],s[2]).normalize().multiplyScalar(.14)),tip:0,pace:17,...a,roll:(a.roll||0)*Kc(t)}},Zc={async wave(r,t){let e=new En(r,["R"]),n=t?[-.07,-.01,.42]:[.09,.03,.27],i=s=>({R:er(r,"R",[n[0]+s*.035,n[1],n[2]],[s*.42,1,.16],{...Yv,tip:82})});if(await e.to(i(0),.5,.02)){for(let s of[.9,-.7,.9,-.7,0])if(!await e.to(i(s),.19))break}e.home()},async thumb(r,t){let e=new En(r,["R"]),n=t?[-.05,-.13,.44]:[0,-.08,.33],i=s=>({R:er(r,"R",[n[0],n[1]+s,n[2]],[-.3,.5,1],{...qv,spread:2.3,thumb:-34,roll:84})});await e.to(i(0),.5,.02)&&await e.to(i(.025),.14)&&await e.to(i(0),.18)&&await e.hold(.9),e.home()},async clap(r,t,{clap:e}){let n=new En(r,["L","R"]),i=bo(r,"L").x+bo(r,"R").x,s=t?-.16:-.11,a=t?.4:.29,o=l=>Object.fromEntries(["L","R"].map(c=>{let h=er(r,c,[0,s+(c==="L"?-.012:.012),a],[-.1,.62,.8],{curl:[4,5,6,8],thumb:4,spread:.1,roll:90,pace:60}),u=i/2+Kc(c)*l-h.at.x;return h.at.x+=u,h.aim.x+=u,[c,h]}));if(await n.to(o(.085),.5,.02))for(let l=0;l<6&&!(!await n.to(o(.019),.11,0,ie.in)||(e(),!await n.to(o(.07),.15,0,ie.out)));l+=1);n.home()},async chin(r,t,e){if(t)return Zc.drum(r,t,e);let n=new En(r,["R"]),i=r.rootPos(r.bones.head,_s(0,0,0)),s=_s(i.x-.035,i.y+r.chin,i.z+.135);await n.to({R:{at:s,aim:s.clone().add(_s(.05,.13,-.02)),tip:-78,roll:-14,curl:[44,62,68,72],thumb:14,spread:0,pace:13}},.65,.01)&&await n.hold(1.8),n.home(.7)},async point(r,t){let e=new En(r,["R"]),n=t?[-.05,-.12,.44]:[0,-.06,.32],i=s=>({R:er(r,"R",[n[0],n[1]+s*.02,n[2]+s*.03],[-.12,.16+s*.1,1],{curl:[5,70,75,78],thumb:20,spread:0,roll:40})});if(await e.to(i(0),.5,.02)){for(let s of[1,0,1,0])if(!await e.to(i(s),.17))break}e.on&&await e.hold(.4),e.home()},async shrug(r,t){let e=new En(r,["L","R"]),n=t?[-.03,-.15,.4]:[.1,-.13,.26],i=s=>Object.fromEntries(["L","R"].map(a=>[a,er(r,a,[n[0],n[1]+s*.03,n[2]],[.45,.3,1],{...Id,spread:.6,roll:150})]));await e.to(i(0),.5,.01)&&(ge(.25,s=>{r.shoulders=s}),await e.to(i(1),.25)&&await e.hold(.7),ge(.35,s=>{r.shoulders=1-s})),e.home()},async heart(r,t){if(t)return Zc.thumb(r,t);let e=new En(r,["R"]),n=bo(r,"R");n.set((n.x+bo(r,"L").x)/2-.035,n.y-.14,n.z+.2),await e.to({R:{at:n,aim:n.clone().add(_s(.13,.05,-.015)),tip:-88,roll:0,...Id,spread:.15,pace:14}},.55,0)&&await e.hold(1.1),e.home()},async offer(r,t){let e=new En(r,["R"]),n=t?[-.06,-.15,.43]:[.03,-.12,.31];await e.to({R:er(r,"R",n,[-.05,.14,1],{...Id,roll:150})},.55,.02)&&await e.hold(.9),e.home()},async toast(r,t){let e=new En(r,["R"]),n=r.palms.R,i=Kv(),s=t?[-.05,-.15,.42]:[.02,-.12,.28],a=new te;i.userData.gone=!1,r.root.add(i),r.keep=()=>{if(!e.on){o();return}i.position.copy(_s(.004,.088,-.043)).applyQuaternion(n.group.quaternion).add(n.group.position),i.quaternion.copy(a),i.position.y-=.022};let o=()=>{i.removeFromParent(),r.keep=null},l=c=>({R:er(r,"R",[s[0],s[1]+c*.13,s[2]+c*.03],[-.42,.12,1],{curl:[44,46,48,52],thumb:30,spread:.1,roll:84})});await e.to(l(0),.55,.02)&&await e.to(l(1),.4)&&await e.hold(.9),e.on&&await e.to(l(0),.35),e.on&&(r.goHome("R",.6),e.tokens.R=r.hands.R.token,await Et(.55)),o()},async drum(r,t,{tap:e}){let n=new En(r,["R"]),i=r.desk.R,s=a=>({R:{...r.copy(i),tip:0,curl:i.curl.map((o,l)=>o-(l===a?26:0)),pace:34}});if(await n.to(s(-1),.4,.02))t:for(let a=0;a<3;a+=1){for(let o of[3,2,1,0]){if(!await n.to(s(o),.055))break t;e()}if(!await n.to(s(-1),.2))break}n.home()}},Cp={hello:["wave",{smile:1,browUp:.4},"nod"],nice_hand:["thumb",{smile:.9,browUp:.3},"nod"],well_played:["clap",{smile:.9,browUp:.2}],thinking:["chin",{frown:.4,browUp:.3}],haha:[null,{smile:1,browUp:.5},"laugh"],wow:["shrug",{smile:.3,browUp:1}],bad_beat:[null,{frown:.9},"shake"],nice_bluff:["point",{smile:.9,browUp:.5},"nod"],good_luck:["offer",{smile:.8,browUp:.2},"nod"],thanks:["heart",{smile:1,browUp:.2},"nod"],cheers:["toast",{smile:1,browUp:.3},"nod"],gg:["clap",{smile:1,browUp:.3},"nod"],hurry_up:["drum",{frown:.6}],you_are_bluffing:["point",{smile:.4,browUp:.8}],i_was_bluffing:[null,{smile:1,browUp:.7},"nod"],lucky:["shrug",{smile:.5,browUp:.8}],congrats:["clap",{smile:.9,browUp:.3}],not_this_time:[null,{smile:.3,frown:.3},"shake"],all_in_oh_no:[null,{frown:1},"shake"],all_in_that_hurts:["heart",{frown:1},"shake"],all_in_no_way:["shrug",{frown:.8,browUp:.6},"shake"],all_in_come_on:["shrug",{frown:1}],all_in_censored:["point",{frown:1.2},"shake"],ambient_hmm:[null,{frown:.3,browUp:.3}],ambient_interesting:[null,{smile:.2,browUp:.8},"nod"],ambient_lets_see:["chin",{frown:.2,browUp:.4}],ambient_well_see:[null,{smile:.3,browUp:.3},"nod"],ambient_watching:["point",{smile:.2,browUp:.6}],ambient_good_move:[null,{smile:.7,browUp:.2},"nod"],ambient_bold:[null,{smile:.2,browUp:.9},"nod"],ambient_nice:["thumb",{smile:.8,browUp:.2}],ambient_tough_one:[null,{frown:.6},"shake"],ambient_here_we_go:[null,{smile:.8,browUp:.5},"nod"],ambient_your_move:["offer",{smile:.3,browUp:.4}],ambient_lets_play:[null,{smile:.8,browUp:.4},"nod"],ambient_thinking:["chin",{frown:.4,browUp:.3}]},Zv={nod:r=>ge(1.1,t=>{r.gesture.pitch=Math.sin(t*Math.PI*4)*.075*Math.sin(t*Math.PI)},ie.line),shake:r=>ge(1.7,t=>{r.gesture.yaw=Math.sin(t*Math.PI*5)*.17*Math.sin(t*Math.PI),r.gesture.pitch=.1*Math.sin(t*Math.PI)},ie.line),laugh:r=>ge(1.9,t=>{let e=Math.sin(t*Math.PI);r.gesture.pitch=-.12*e,r.gesture.heave=Math.abs(Math.sin(t*Math.PI*8))*e,r.shoulders=r.gesture.heave*.55},ie.line)};async function Pd(r,t,e,n){let[i,s,a]=Cp[t]||[];if(!s)return;let o=r.mood,l=r.mood={smile:(s.smile||0)*2.4,frown:(s.frown||0)*2.4,browUp:(s.browUp||0)*1.5},c=["L","R"].every(u=>!r.films[u]&&r.resting(u))&&!r.carrying;a&&!e&&Zv[a](r);let h=c&&Zc[i||""]?Zc[i](r,e,n):null;if(e&&h){let u=r.upright={},d=()=>{r.upright===u&&(r.upright=!1)};h.then(d,d)}await Promise.all([h,Et(2.2)]),r.mood===l&&(r.mood=o)}var e2=Object.keys(Cp);var Ei=(r,t,e)=>new wt().setRGB(r,t,e),Un=r=>new me(r),In=(r,t,e=48)=>{let n=new Zt(new _i(r.map(([i,s])=>new gt(i,s)),e),t);return n.castShadow=n.receiveShadow=!0,n},xs=r=>{let t=Math.sin(r*127.1)*43758.5453;return t-Math.floor(t)};function Jc(r=[.12,.13,.14],t=.03,e=.5){let n=Un({color:Ei(...r),roughness:.03,metalness:0,envMapIntensity:2.4,transparent:!0,depthWrite:!1,side:Fe});return n.onBeforeCompile=i=>{i.fragmentShader=i.fragmentShader.replace("#include <opaque_fragment>",`float rim = pow( 1. - abs( dot( normal, normalize( vViewPosition ) ) ), 2.2 ); diffuseColor.a = clamp( mix( ${t.toFixed(2)}, ${e.toFixed(2)}, rim ) + min( .6, dot( outgoingLight, vec3( .3 ) ) * smoothstep( .5, 1.6, outgoingLight.g ) ), 0., 1. );
#include <opaque_fragment>`)},n}function Ip(r,t){let e=Un({color:Ei(...r),roughness:.08,envMapIntensity:1.2});return e.onBeforeCompile=n=>{n.fragmentShader=n.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = outgoingLight * .3 + mix( vec3( ${r.map(i=>i.toFixed(3))} ), vec3( ${t.map(i=>i.toFixed(3))} ), pow( 1. - abs( dot( normal, normalize( vViewPosition ) ) ), 1.3 ) ) * .8;
#include <opaque_fragment>`)},e}var Pp=(r,t)=>{let e=document.createElement("canvas");e.width=e.height=r,t(e.getContext("2d"),r);let n=new Wn(e);return n.wrapS=n.wrapT=Hn,n};function Ld(r,t,e){let n=r.geometry.attributes.position,i=r.geometry.attributes.uv;for(let s=0;s<n.count;s+=1)i.setXY(s,.5+n.getX(s)/t*.5*e,.5+n.getZ(s)/t*.5*e);return r}var Lp=(r,t,e)=>{let n=new Zt(new Ya(new zi(r.map(([i,s])=>new I(i,s,0))),28,t,10),e);return n.castShadow=!0,n},Jv={coffee({tex:r}){let t=Un({color:Ei(.86,.84,.8),roughness:.16}),e=new fe,n=In([[0,.003],[.024,.003],[.026,0],[.03,.001],[.048,.006],[.0625,.0115],[.0632,.0128],[.062,.0135],[.046,.0085],[.029,.0052],[0,.0052]],t),i=In([[0,.006],[.02,.006],[.0215,.009],[.027,.014],[.0345,.026],[.0385,.042],[.0402,.0565],[.0398,.0575],[.0388,.0568],[.037,.043],[.033,.028],[.02,.016],[0,.015]],t),s=Ld(In([[.0381,.0512],[.037,.0508],[0,.0508]],Un({map:r("gifts/gift_coffee.webp",!0),roughness:.32})),.0381,.98);e.add(n,i,s,Lp([[.0365,.047],[.05,.0495],[.0585,.041],[.053,.028],[.034,.0225]],.0036,t));let a=new Zt(new qa(.009,20,12),Un({color:Ei(.75,.74,.72),metalness:1,roughness:.18}));a.scale.set(1.5,.3,1),a.position.set(-.022,.0125,.046);let o=new Zt(new Ga(.0016,.055,4,8),a.material);return o.rotation.set(0,0,Math.PI/2+.05),o.position.set(.016,.0145,.046),a.castShadow=o.castShadow=!0,e.add(a,o),e},beer(){let r=new fe,t=Pp(256,(o,l)=>{o.fillStyle="#000",o.fillRect(0,0,l,l);for(let c=0;c<420;c+=1)o.fillStyle=`rgba(255,255,255,${.25+xs(c)*.6})`,o.beginPath(),o.arc(xs(c+.3)*l,xs(c+.6)*l,.5+xs(c+.9)*1.3,0,7),o.fill()}),e=Ip([.46,.13,.002],[.95,.36,.012]);e.emissive=Ei(1.6,.8,.2),e.emissiveMap=t;let n=Pp(256,(o,l)=>{o.fillStyle="#999",o.fillRect(0,0,l,l);for(let c=0;c<1500;c+=1){let h=Math.round(100+xs(c)*155);o.fillStyle=`rgb(${h},${h},${h})`,o.beginPath(),o.arc(xs(c+.3)*l,xs(c+.6)*l,1+xs(c+.9)*4,0,7),o.fill()}}),i=Jc();r.add(In([[0,.011],[.0325,.011],[.034,.02],[.034,.098],[0,.098]],e)),r.add(In([[.0343,.0965],[.0345,.112],[.0365,.12],[.036,.127],[.029,.1335],[.015,.136],[0,.1355]],Un({color:Ei(.93,.86,.7),roughness:.95,bumpMap:n,bumpScale:.6,emissive:Ei(.24,.2,.13)})));let s=In([[0,0],[.037,0],[.0395,.004],[.0385,.016],[.0382,.11],[.0388,.122],[.0375,.1235],[.0358,.121],[.0352,.014],[0,.011]],i,12);s.geometry=s.geometry.toNonIndexed(),s.geometry.computeVertexNormals(),s.castShadow=!1,s.renderOrder=3;let a=Lp([[.037,.1],[.062,.102],[.07,.085],[.069,.045],[.06,.027],[.037,.028]],.0056,Jc([.2,.21,.22],.12,.75));return a.castShadow=!1,a.renderOrder=2,r.add(s,a),r},whisky(){let r=new fe,t=Ip([.24,.045,.001],[.7,.19,.006]);r.add(In([[0,.012],[.03,.012],[.032,.016],[.0336,.042],[0,.042]],t));let e=new Zt(new os(.03,.03,.03,4,4,4),Jc([.5,.5,.5],.16,.7)),n=e.geometry.attributes.position;for(let h=0;h<n.count;h+=1){let u=new I().fromBufferAttribute(n,h),d=.0205/Math.max(.0205,u.length());n.setXYZ(h,u.x*d,u.y*d,u.z*d)}e.geometry.computeVertexNormals(),e.position.set(.003,.0405,-.002),e.rotation.set(.35,.6,.2),e.renderOrder=1;let i=In([[0,0],[.034,0],[.036,.003],[.0372,.045],[.0385,.084],[.0375,.0852],[.0362,.084],[.0345,.045],[.0325,.013],[0,.011]],Jc());i.castShadow=!1,i.renderOrder=3;let s=Un({color:16777215,roughness:.05,transparent:!0,opacity:.16,depthWrite:!1,envMapIntensity:2.5}),a=new ls(6e-4,6e-4,.036,5),o=new Gn(a,s,48),l=new Ft,c=new te;for(let h=0;h<48;h+=1){let u=h/24*Math.PI*2,d=h<24?.5:-.5,f=new I(Math.cos(u),0,Math.sin(u));o.setMatrixAt(h,l.compose(f.clone().multiplyScalar(.0372).setY(.024),c.setFromAxisAngle(f,d),new I(1,1,1)))}return o.renderOrder=4,r.add(e,i,o),r},pizza({tex:r}){let t=new fe,e=r("gifts/gift_pizza.webp",!0),n=r("gifts/gift_board.webp",!0),i=.079;t.add(Ld(In([[0,0],[.084,0],[.0865,.002],[.0865,.0075],[.085,.009],[0,.009]],Un({map:n,roughness:.5})),.0865,.97));let s=Ld(In([[i-.004,.0092],[i,.0125],[i-.001,.0175],[i-.006,.0205],[i-.012,.0188],[i-.016,.0152],[i-.022,.0142],[i*.4,.0146],[0,.0146]],Un({map:e,bumpMap:e,bumpScale:2.2,roughness:.42}),72),i,.965),a=s.geometry.attributes.position;for(let o=0;o<a.count;o+=1){let l=Math.atan2(a.getZ(o),a.getX(o)),c=Math.hypot(a.getX(o),a.getZ(o))/i,h=Math.sin(l*5+1)*.4+Math.sin(l*9)*.35+Math.sin(l*14+2)*.25;a.setY(o,a.getY(o)+(c>.7?h*.0013:Math.sin(a.getX(o)*190)*Math.cos(a.getZ(o)*170)*6e-4))}return s.geometry.computeVertexNormals(),t.add(s),t},cake({cake:r}){let t=new fe,e=In([[0,.004],[.05,.004],[.052,0],[.056,.001],[.0855,.008],[.0865,.0092],[.085,.0102],[.057,.0058],[0,.0058]],Un({color:Ei(.84,.82,.78),roughness:.18}),64),n=r.clone();return n.scale.setScalar(.6),n.position.y=.0056,n.traverse(i=>{i.isMesh&&(i.castShadow=i.receiveShadow=!0)}),t.add(e,n),t},diamond(){let r=new fe,t=16,e=.026,n=(m,p,y,b=t)=>{let w=y/b*Math.PI*2;return[m*Math.cos(w),p,m*Math.sin(w)]},i=[],s=m=>n(.55*e,.0125,m,8),a=m=>n(.79*e,.0078,m+.5,8),o=m=>n(e,.001,m),l=m=>n(e,-5e-4,m),c=[0,-.0235,0],h=m=>n(.36*e,-.0155,m,8);for(let m=0;m<8;m+=1){i.push([0,.0125,0],s(m+1),s(m),s(m),s(m+1),a(m),s(m),a(m),a(m-1));for(let[p,y]of[[2*m,2*m+1],[2*m+1,2*m+2]])i.push(a(m),o(y),o(p),o(p),o(y),l(p),l(p),o(y),l(y));i.push(a(m-1),a(m),o(2*m)),i.push(h(m),l(2*m),l(2*m+1),h(m),l(2*m+1),h(m+1),h(m+1),l(2*m+1),l(2*m+2),c,h(m),h(m+1))}let u=new ee().setAttribute("position",new Kt(i.flat(),3));u.computeVertexNormals();let d=Un({color:1119256,roughness:.02,envMapIntensity:1.6,flatShading:!0,side:Fe});d.onBeforeCompile=m=>{m.vertexShader=m.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vIn, vEye;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vIn = position; vEye = ( inverse( modelMatrix ) * vec4( cameraPosition, 1. ) ).xyz;`),m.fragmentShader=m.fragmentShader.replace("#include <common>",`#include <common>
        varying vec3 vIn, vEye;
        float facet( vec3 p, vec3 d, float turn ) {
          float light = 0.;
          for ( int n = 0; n < 3; n ++ ) {
            // the lower half is a cone with its tip at -.0235
            vec3 q = p + vec3( 0., .0235, 0. ); float c = .78, A = d.y * d.y - c * dot( d.xz, d.xz ), B = q.y * d.y - c * dot( q.xz, d.xz ), C = q.y * q.y - c * dot( q.xz, q.xz ), D = sqrt( max( 0., B * B - A * C ) );
            float t1 = ( -B - D ) / A, t2 = ( -B + D ) / A, t = max( .0004, min( t1 > .0004 ? t1 : 9., t2 > .0004 ? t2 : 9. ) );
            if ( t > .08 ) t = .02;
            p += d * t;
            float a = floor( ( atan( p.z, p.x ) + turn ) * 16. / 6.2832 + .5 ), g = a * 6.2832 / 16. - turn, h = fract( sin( a * 12.99 + floor( length( p.xz ) * 95. ) * 78.2 + float( n ) * 3.7 ) * 43758.5 );
            vec3 N = normalize( vec3( -cos( g ), .88, -sin( g ) ) );
            d = reflect( d, N );
            light += pow( h, 2.6 ) * ( d.y > 0. ? 1. : .35 ) / float( n + 1 );
          }
          return light;
        }`).replace("#include <opaque_fragment>",`{
          vec3 N = normalize( cross( dFdx( vIn ), dFdy( vIn ) ) ), V = normalize( vEye - vIn ); if ( dot( N, V ) < 0. ) N = -N;
          vec3 d = refract( -V, N, .413 ), f = vec3( facet( vIn, d, .0 ), facet( vIn, d, .035 ), facet( vIn, d, .07 ) );
          outgoingLight = outgoingLight * .85 + vec3( .012, .018, .028 ) + f * f * vec3( 1.25, 1.3, 1.4 );
        }
        #include <opaque_fragment>`)};let f=new Zt(u,d);f.position.y=.0405,f.castShadow=!0;let g=Un({color:Ei(.045,.012,.075),roughness:1}),x=Un({color:Ei(.83,.58,.24),metalness:1,roughness:.22});return r.add(f,In([[0,0],[.036,0],[.038,.002],[.038,.0045],[.0365,.006],[.034,.006]],x),In([[.0352,.0055],[.034,.013],[.028,.019],[.018,.0205],[.012,.0185],[0,.016]],g),In([[.0125,.0185],[.0155,.0265],[.0168,.0268],[.0142,.0185]],x)),r.userData.shine=f,r}},$v={coffee:.064,beer:.046,whisky:.04,pizza:.087,cake:.087,diamond:.039},Np={coffee:[.052,.03],beer:[.03,.065],whisky:[.04,.04],pizza:[.078,.022],cake:[.078,.02],diamond:[.03,.02]},jv={p1:[[.2,-.45],[.43,-.29],[.23,-.17]],p2:[[.24,-.44],[.32,-.29],[.21,-.17]],p3:[[.25,-.42],[.4,-.34],[.28,-.22]],p4:[[.22,-.45],[.42,-.31],[.51,-.17]],p5:[[.24,-.44],[.36,-.32],[.25,-.18]],you:[[.19,-.36],[.31,-.24],[.34,-.44]]},$c=class{constructor(t,e){this.scene=t,this.sources=e,this.made={},this.all=[]}make(t){var i;let e=(i=this.made)[t]||(i[t]=Jv[t](this.sources)),n=e.clone();return n.userData={key:t,round:$v[t],shine:e.userData.shine&&n.children[0]},n}place(t){let e=this.all.filter(n=>n.userData.who===t);if(e.length>=3){let n=e[0];return this.remove(n),n.userData.spot}return[0,1,2].find(n=>!e.some(i=>i.userData.spot===n))}add(t,e){let n=this.place(e),i=this.make(t);return Object.assign(i.userData,{who:e,spot:n,to:jv[e][n]}),this.all.push(i),this.scene.add(i),i}remove(t){this.all=this.all.filter(e=>e!==t),t.userData.gone=!0,ge(.35,e=>{t.scale.setScalar(1-e*.999)},ie.in).then(()=>t.removeFromParent())}clear(t){for(let e of this.all.filter(n=>n.userData.who===t))this.remove(e)}tick(t){for(let e of this.all)e.userData.shine&&(e.userData.shine.rotation.y=t*.5)}way(t,e,n,i){let h=new Float32Array(3071),u=new Float32Array(3071).fill(1e9),d=new Int32Array(3071).fill(-1),f=new Uint8Array(3071);for(let b=0;b<37;b+=1)for(let w=0;w<83;w+=1){let S=-1.23+w*.03,M=-.54+b*.03,_=1+(Math.hypot(Math.max(0,Math.abs(S)-.6),M)>.49?6:0);for(let[v,E,A]of i){let P=Math.hypot(S-v,M-E)-A-n;P<.03&&(_+=P<0?14:2.5*(1-P/.03))}h[b*83+w]=_}let g=b=>Math.min(36,Math.max(0,Math.round((b.z- -.54)/.03)))*83+Math.min(82,Math.max(0,Math.round((b.x- -1.23)/.03))),x=g(t),m=g(e),p=[[0,x]];for(u[x]=0;p.length;){let b=0;for(let _=1;_<p.length;_+=1)p[_][0]<p[b][0]&&(b=_);let[,w]=p[b];if(p[b]=p[p.length-1],p.pop(),f[w])continue;if(f[w]=1,w===m)break;let S=w%83,M=(w-S)/83;for(let _=-1;_<=1;_+=1)for(let v=-1;v<=1;v+=1){let E=(M+_)*83+S+v;if(!v&&!_||S+v<0||S+v>=83||M+_<0||M+_>=37||f[E])continue;let A=u[w]+Math.hypot(v,_)*(h[w]+h[E])*.5;A<u[E]&&(u[E]=A,d[E]=w,p.push([A,E]))}}let y=[];for(let b=m;b>=0&&y.length<400;b=d[b])y.unshift(new I(-1.23+b%83*.03,Bt,-.54+Math.floor(b/83)*.03));y[0]=t.clone().setY(Bt),y.length<2&&y.push(e.clone()),y[y.length-1]=e.clone().setY(Bt);for(let b=0;b<12;b+=1)for(let w=1;w<y.length-1;w+=1)y[w].x=y[w].x*.5+(y[w-1].x+y[w+1].x)*.25,y[w].z=y[w].z*.5+(y[w-1].z+y[w+1].z)*.25;return new zi(y)}};var kt=(r,t,e)=>new I(r,t,e),Dp={you:{stack:[-.2,-.43],bet:[-.14,-.28],cards:[[.067,-.385],[.02,-.388]],show:[.02,-.27]},other:{stack:[-.195,-.44],bet:[-.135,-.28],cards:[[.09,-.39],[.043,-.393]],show:[.14,-.3]}},ea=["p1","p2","p3","p4","p5"],cn=["you",...ea],_e=r=>Dp[r]||Dp.other,We=[0,-.458],oi={x:-.142,step:.071,z:.045},Pn=[.17,-.165],wo={curl:[24,24,27,32],thumb:6,spread:.6,pace:22},jc={curl:[38,40,45,52],thumb:34,spread:.25,pace:22},Up={curl:[40,46,54,60],thumb:34,spread:0},ta={curl:[10,12,14,18],thumb:0,spread:.12},na=class{constructor({scene:t,chips:e,materials:n,people:i,camera:s,sound:a,gifts:o,seats:l={},chairs:c={}}){Object.assign(this,{scene:t,chips:e,materials:n,people:i,cam:s,sound:a,gifts:o,seats:l,chairs:c}),this.hole=Object.fromEntries(cn.map(h=>[h,[]])),this.frames=Object.fromEntries([...cn,"dealer"].map(h=>{let u=new Ue,d=l[h];return d?(u.position.set(d.x+Math.sin(d.yaw),0,d.z+Math.cos(d.yaw)),u.rotation.y=d.yaw):(i[h].root.updateWorldMatrix(!0,!1),u.applyMatrix4(i[h].root.matrixWorld)),u.updateMatrixWorld(!0),[h,u]})),this.cast=Object.fromEntries(ea.filter(h=>i[h]).map(h=>[i[h].guest,i[h]])),this.board=[],this.shown=new Set,this.shine=null,this.actor=null,this.pool=[],this.moves=0,this.recorded=!0,this.time=0,this.quick=1,this.until=Object.fromEntries([...ea,"dealer"].map(h=>[h,0]));for(let h of cn){let u=this.at(h,..._e(h).stack),d=this.at(h,..._e(h).bet),f=h==="you"?-1:1;e.pile("stack-"+h,u.x,u.z,f),e.pile("bet-"+h,d.x,d.z,f),e.set("stack-"+h,500)}e.pile("pot",...Pn),this.deckAt=this.at("dealer",...We),this.deckYaw=i.dealer.yawOfSeat()+.1,i.dealer.floor=(h,u)=>Bt+.0185*Math.min(1,Math.max(0,Math.min((.041-Math.abs(h-this.deckAt.x))/.013,(.054-Math.abs(u-this.deckAt.z))/.013)));for(let h=0;h<11;h+=1){let u=this.card();u.position.copy(this.deckAt).setY(Bt+h*.0015),u.rotation.set(0,this.deckYaw,Math.PI)}}at(t,e,n,i=Bt){return this.frames[t].localToWorld(kt(e,i,n)).setY(i)}seat(t,e){return this.frames[t].worldToLocal(e.clone())}get live(){return this.quick>1}get others(){return ea.filter(t=>this.people[t])}card(t){let e=this.pool.pop()||new Xc(this.materials);return t&&e.set(t),e.bend(0),e.visible=!0,this.scene.add(e),e}recycle(t){t.visible=!1,this.scene.remove(t),this.pool.push(t)}watch(t,e,n=1.6){this.people[t]&&(this.people[t].look.copy(this.seat(t,e)),this.until[t]=this.time+n)}eyes(t){if(t==="you")return this.cam.position().clone();let e=this.people[t],n=kt(0,0,0);return e?(e.bones.head.getWorldPosition(n),n.add(kt(0,.1,.05))):this.at(t,0,-.95,1.2)}tick(t){this.time=t;let{dealer:e}=this.people;ea.forEach((n,i)=>{if(!this.people[n]||t<this.until[n])return;let s=Math.sin(t*(.23+i*.031)+i*2.1),a=this.actor&&this.actor!==n&&s>-.35?this.actor:null;this.people[n].look.copy(this.seat(n,a?this.eyes(a):s<-.7?kt(0,Bt,0):this.cam.position()))}),t>this.until.dealer&&e.look.copy(this.seat("dealer",this.actor&&this.actor!=="you"&&Math.sin(t*.31)>-.3?this.eyes(this.actor):this.cam.position())),this.chips.draw(),this.sound.moving("you",this.people.you.speed),this.sound.moving("bot",Math.max(e.speed,...this.others.map(n=>this.people[n].speed)))}say(t){let e=this.sound.voice("dealer_"+t,.12,-.5);e&&(this.people.dealer.talkUntil=this.time+e)}async slide(t,e,n,{flip:i=null,lift:s=.012,yaw:a=null,curve:o=ie.io}={}){let l=t.position.clone(),c=t.rotation.y,h=t.rotation.z,u=a===null?c:a,d=i===null?h:i;await ge(n,f=>{t.position.lerpVectors(l,e,f),t.position.y+=Math.sin(f*Math.PI)*(h===d?s:Math.max(s,.045)),t.rotation.y=c+(u-c)*f,t.rotation.z=h+(d-h)*f},o)}take(t,e,n,i){let s=this.chips.piles.get(t),a="move-"+(this.moves+=1),o=this.chips.pile(a,n,i,s.flip);return this.chips.set(t,s.amount-e),this.chips.set(a,e),o.at.y=Bt,{id:a,m:o}}join(t,e,n){this.chips.drop(t),this.chips.set(e,this.chips.piles.get(e).amount+n)}async glide({id:t,m:e},n,i,s){let a=e.at.clone(),o=this.chips.piles.get(n).at;await ge(s,l=>{e.at.lerpVectors(a,o,l),this.chips.dirty=!0},l=>1-(1-l)**2.2),this.join(t,n,i)}async chipsTo(t,e,n,i){if(n<=0)return;let s=this.chips.piles.get(t).at;await this.glide(this.take(t,n,s.x,s.z),e,n,i)}async carry(t,e,n,i,s,{side:a="R",seconds:o=.6,into:l=null,slide:c=0,haste:h=1}={}){let u=this.people[t],d=this.at(t,...i),f=a==="L"?-1:1;await u.hand(a,this.over(u,a,i[0],i[1],.858,wo),.42*h,.045),await u.settle(a,.012);let g=this.take(e,n,d.x,d.z);u.hold(a,this.chips.feel(g.id)),await u.hand(a,this.over(u,a,i[0],i[1],.824,jc),.17,0),await u.settle(a),this.sound.play(["chips_bet_1","chips_bet_2"],d.x,d.z,.3);let x=u.inHand(a,g.m.at),m=!0,p=()=>{if(!m)return;let b=u.fromHand(a,x);g.m.at.set(b.x,Bt,b.z),this.chips.dirty=!0};p.side=a,u.carrying=p,await u.hand(a,this.over(u,a,s[0],s[1],.824,jc),o,0),c||await Et(.1),m=!1,u.carrying=null,u.letGo(a);let y=c?[s[0],s[1]]:[s[0]-.012*f,s[1]-.02];if(u.hand(a,this.over(u,a,y[0],y[1],.862,wo),.2,.012).then(b=>b&&u.goHome(a,.55)),c)await this.glide(g,l,n,c);else{let b=this.chips.piles.get(l).at,w=g.m.at.clone();await ge(.12,S=>{g.m.at.lerpVectors(w,b,S),this.chips.dirty=!0}),this.join(g.id,l,n)}}over(t,e,n,i,s,a){let o=e==="L"?-1:1;return{at:kt(n-.021*o,s,i-t.grip),aim:kt(n-.013*o,s-.024,i),roll:-4*o,...a}}async push(t,e,n){let{stack:i,bet:s}=_e(t),a=this.at(t,...s),o=this.chips.piles.get("stack-"+t).amount;if(await this.people[t].ready(...e>=o?["R","L"]:["R"]),Et((n?1.1:.95)/this.quick).then(()=>this.sound.play(n?"chips_allin":["chips_bet_1","chips_bet_2"],a.x,a.z,n?.95:.7)),this.recorded){let l=e>=o;await this.pushFilm(t,"stack-"+t,e,l?i:[i[0],i[1]+.055],s,{both:l,into:"bet-"+t}),await Et(.12);return}await this.carry(t,"stack-"+t,e,e>=o?i:[i[0],i[1]+.055],s,{seconds:n?.72:.55,into:"bet-"+t}),await Et(.12)}async pushFilm(t,e,n,i,s,{both:a=!1,into:o,slide:l=0,rate:c=(.94+Math.random()*.14)*this.quick}={}){let h=this.people[t],u=a?.05:0,d=[];await h.ready(...a?["R","L"]:["R"]);for(let[S,M]of a?[["R",-1],["L",1]]:[["R",-1]])d.push(h.film(S,"push",[{f:13,to:[i[0]+u*M,i[1]]},{f:26,to:[s[0]+u*M,s[1]]}],{from:1,till:34,rate:c,blend:.4}));this.ground(h,[e]);let f=d[0];f.done.then(S=>S&&this.ground(h,[]));for(let[S,M]of(a?["R","L"]:["R"]).entries())d[S].done.then(_=>_&&h.goHome(M,.6));await Et(f.until(12.5));let g=this.at(t,...i),x=this.chips.piles.get(e).amount,m=this.take(e,n,g.x,g.z),p=f.now().grip;this.ground(h,n<x?[e,m.id]:[m.id]),this.sound.play(["chips_bet_1","chips_bet_2"],g.x,g.z,.3);let y=()=>{let S=f.now().grip;m.m.at.copy(this.at(t,i[0]+S.x-p.x,i[1]+S.z-p.z)),this.chips.dirty=!0};if(y.side="R",h.carrying=y,await Et(f.until(l?23:26)),h.carrying===y&&(h.carrying=null),l){await this.glide(m,o,n,l);return}let b=this.chips.piles.get(o).at,w=m.m.at.clone();await ge(.14,S=>{m.m.at.lerpVectors(w,b,S),this.chips.dirty=!0},ie.out),this.join(m.id,o,n)}ground(t,e){let n=t.flat||(t.flat=t.floor),i=e.map(s=>this.chips.feel(s));t.floor=i.length?(s,a)=>{let o=n(s,a);for(let l of i)for(let c of l.columns)o=Math.max(o,Bt+c.h*Math.min(1,Math.max(0,(c.r+.007-Math.hypot(s-l.at.x-c.x,a-l.at.z-c.z))/.013)));return o}:n}async rakeFilm(t,e,n,i,s,a,o=["R","L"]){let l=this.people[t];await l.ready(...o);let c=o.map(y=>l.film(y,"rake",[{f:7,to:i},{f:26,to:s},{f:47,to:[s[0]+(y==="R"?-.05:.05),s[1]-.03]}],{from:1,till:27,rate:(y==="R"?.95:.93)*this.quick,blend:.45})),h=c[0];if(c.forEach((y,b)=>{y.run(38,3.2),y.run(45,1.1),y.done.then(w=>w&&l.goHome(o[b],.6))}),await Et(h.until(7.5)),!e)return;let u=this.take(e,n,0,0),d=h.now().grip,f=this.chips.piles.get(e).at.clone(),g=this.seat(t,f),x=()=>{let y=h.now().grip;u.m.at.copy(this.at(t,g.x+y.x-d.x,g.z+y.z-d.z)),this.chips.dirty=!0};x(),x.side="R",l.carrying=x,await Et(h.until(26)),l.carrying===x&&(l.carrying=null);let m=this.chips.piles.get(a).at,p=u.m.at.clone();await ge(.2,y=>{u.m.at.lerpVectors(p,m,y),this.chips.dirty=!0},ie.out),this.join(u.id,a,n),this.live||await h.done}async gather(){let t=cn.filter(s=>this.chips.piles.get("bet-"+s).amount>0);if(!t.length)return;let e=kt(Pn[0],Bt,Pn[1]),n=this.people.dealer;this.watch("dealer",e,2),await Promise.all(t.map((s,a)=>Et(a*.09).then(()=>this.people[s].ready("R")).then(()=>{let o=_e(s).bet,l=this.seat(s,e),c=l.x-o[0],h=l.z-o[1],u=Math.hypot(c,h)||1,d=Math.min(.075,u*.4);return Et(.75).then(()=>this.sound.play(["chips_pot_1","chips_pot_2"],Pn[0],Pn[1],.4,.2)),this.recorded?this.pushFilm(s,"bet-"+s,this.chips.piles.get("bet-"+s).amount,o,[o[0]+c/u*d,o[1]+h/u*d],{into:"pot",slide:.5,rate:1.15}):this.carry(s,"bet-"+s,this.chips.piles.get("bet-"+s).amount,o,[o[0]+c/u*d,o[1]+h/u*d],{seconds:.3,into:"pot",slide:.5,haste:.9})})));let i=this.seat("dealer",e);if(this.recorded){this.ground(n,["pot"]);let s=n.film("R","push",[{f:13,to:[i.x,i.z-.012]},{f:26,to:[i.x,i.z+.004]}],{from:1,till:32,rate:1.2,blend:.4});s.done.then(a=>{a&&(this.ground(n,[]),n.goHome("R",.55))}),await s.done;return}await n.hand("R",this.over(n,"R",i.x,i.z,.858,wo),.4,.045),n.hold("R",this.chips.feel("pot")),await n.hand("R",this.over(n,"R",i.x,i.z,.838,jc),.2,0),await Et(.12),n.letGo("R"),n.hand("R",this.over(n,"R",i.x,i.z-.02,.87,wo),.2,.01).then(s=>s&&n.goHome("R",.5))}async lift(t,{rate:e=1,top:n=72,till:i=40,unless:s=null}={}){let a=this.people[t],o=this.hole[t],l=_e(t).cards,c=[l[1][0]-.026,l[1][1]-.012];if(await a.ready("R"),s?.())return null;let h=a.film("R","peek",[{f:14,to:c},{f:40,to:[c[0]-.012,c[1]+.012]}],{from:1,till:i,rate:e,blend:.4,stay:!0});if(await Et(h.until(17)),s&&(h.over||this.hole[t]!==o))return h.stay=!1,h.done.then(p=>p&&a.goHome("R",.5)),null;let u=h.now().grip,d=kt(1,0,0).applyQuaternion(a.root.getWorldQuaternion(new te)),f=new te,g=o.map(p=>({at:p.position.clone(),turn:p.quaternion.clone(),off:p.position.clone().sub(this.at(t,u.x,u.z)).setY(0)})),x={film:h,angle:null},m=()=>{if(this.hole[t]!==o)return;let p=a.films.R;p&&(x.film=p);let y=x.film.now().grip,b=Math.min(1,Math.max(0,(x.film.frame-17)/19)),w=x.angle===null?n*b*b*(3-2*b):x.angle,S=this.at(t,y.x,y.z);f.setFromAxisAngle(d,w*Math.PI/180);let M=.0445*Math.sin(w*Math.PI/180);g.forEach((_,v)=>{let E=_.off.clone().applyQuaternion(f);o[v].position.set(S.x+E.x,Math.max(_.at.y+M,_.at.y+(y.y-u.y)*.85+E.y),S.z+E.z),o[v].quaternion.copy(f).multiply(_.turn)})};return m.side="R",a.carrying=m,x.drop=p=>{a.carrying===m&&(a.carrying=null),p&&this.hole[t]===o&&g.forEach((y,b)=>{o[b].position.copy(y.at),o[b].quaternion.copy(y.turn)})},x}async peekFilm(t,e){let n=t==="you",i=this.people[t],s=_e(t).cards,a=this.at(t,...s[0]);n||(this.watch(t,a,e+2.4),i.leanTo(.05,.5));let o=await this.lift(t,{rate:(n?1.25:1+Math.random()*.2)*this.quick,top:n?112:80,unless:()=>this.moving?.has(t)});if(!o){n||i.leanTo(0,.5);return}let l=o.film;this.sound.flex(a.x,a.z),l.run(37.5,.12+2.5/24/Math.max(.6,e));let c=l.run(14,1.5*this.quick);l.run(4,1.2),await c,o.drop(!0),this.sound.snap(a.x,a.z),l.stay=!1,n||i.leanTo(0,.5),l.done.then(h=>h&&i.goHome("R",.55)),await Et(.2)}async peek(t,e=1.5){if(this.recorded){await this.peekFilm(t,e);return}let n=this.people[t],i=this.hole[t],s=_e(t).cards[0][0]-.0235,a=this.at(t,s,-.4),o={curl:[26,32,44,52],thumb:8,spread:.1},l=n.root,c=[n.hand("L",{at:kt(s+.116,.797,-.527),aim:kt(s+.08,.774,-.4),roll:4,...o},.45),n.hand("R",{at:kt(s-.116,.797,-.527),aim:kt(s-.08,.774,-.4),roll:-4,...o},.45)],h=0,u=f=>({tips:(g,x,m,p)=>g>2?null:l.localToWorld(g?kt(s+f*(g===1?.044:.058),Bt+.0016+p,-.372-(g===1?0:.012)):kt(s+f*.05,Bt+.002+p*.4+h*.011,-.4345+h*.012))});Et(.28).then(()=>{n.hold("L",u(1)),n.hold("R",u(-1))}),t!=="you"&&(this.watch(t,a,e+1),n.leanTo(.07,.4)),await Promise.all(c),await Et(.08),this.sound.flex(a.x,a.z);let d=t==="you"?1:.62;await ge(.42,f=>{h=f*d,i.forEach((g,x)=>g.bend(d*f*(x?.95:1)))}),await Et(e),await ge(.22,f=>{h=d*(1-f),i.forEach(g=>g.bend(d*(1-f)))},ie.in),n.letGo("L"),n.letGo("R"),this.sound.snap(a.x,a.z),t!=="you"&&n.leanTo(0,.5),n.goHome("L",.5),n.goHome("R",.5)}onCard(t,e=0){return{tips:(n,i,s,a)=>{if(n===4)return null;let[o,l,c]=n?[(n-2)*.0165+e,.014-(n===3?.006:0),8e-4]:[-.037,-.016,0];return t.position.clone().addScaledVector(s,o).addScaledVector(i,l).setY(t.position.y+c+a)}}}async send(t,e,{step:n=.1,seconds:i=.14,slide:s=.34,yaw:a=null,flip:o=null,lift:l=.003,pace:c=34}={}){let h=this.people.dealer,u=kt(We[0],0,We[1]),d=this.seat("dealer",e).sub(u).setY(0),f=d.length()||1,g=Math.min(n,f*.7),x=kt(0,0,0),m=t.position.y;d.normalize(),h.hold("R",this.onCard(t));let p=h.held("R",kt(0,0,0)).setY(0),y=t.position.clone().setY(0).sub(p),b=!0,w=()=>{if(!b)return;h.held("R",x),t.position.x=x.x+y.x,t.position.z=x.z+y.z;let S=Math.hypot(t.position.x-this.deckAt.x,t.position.z-this.deckAt.z);t.position.y=Math.max(Bt+.0012,m-Math.max(0,S-.05)*.5)};return w.side="R",h.carrying=w,this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5),await h.hand("R",{...this.over(h,"R",u.x+d.x*g,u.z+d.z*g,.826,ta),pace:c},i,n>.15?.02:0),b=!1,h.carrying=null,h.letGo("R"),h.hand("R",{...this.over(h,"R",We[0],We[1],.838,Up),pace:26},.15,.012),this.slide(t,e,s,{yaw:a,flip:o,lift:l})}async dealFilm(t,e,{go:n=.2,rate:i=1.6,slide:s=.4,yaw:a=null,flip:o=null,lift:l=.003,first:c=!1,from:h=c?20:22,more:u=[],lay:d=null,early:f=!1}={}){let g=this.people.dealer,x=this.seat("dealer",e),m=x.x-We[0],p=x.z-We[1],y=Math.hypot(m,p)||1,b=Math.min(n,y),w=Math.atan2(m,p)*.45,S=[We[0]-.016,We[1]+.012],M=[S[0]+m/y*b,S[1]+p/y*b],_=g.film("R","deal",[{f:24,to:S,high:.006},{f:32,to:M,yaw:w},{f:40,to:S,high:.006}],{from:h,till:40,rate:i,blend:c?.3:.12});await Et(_.until(24.5)),this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5);let v=_.now().grip,E=t.position.clone(),A=t.rotation.y,P=kt(0,0,0),F=()=>{let B=_.now().grip,q=Math.min(1,Math.max(0,(_.frame-24.5)/7)),H=this.at("dealer",We[0]+B.x-v.x,We[1]+B.z-v.z),W=g.palms.R.digits[1];P.copy(W.pts[2]).applyMatrix4(g.palms.R.root.matrixWorld),t.position.set(H.x,E.y+(Math.max(Bt+.0012,P.y-W.r-.001)-E.y)*Math.min(1,q*3),H.z),t.rotation.y=A+w*q,u.forEach((O,V)=>{O.position.copy(t.position).setY(t.position.y+(V+1)*8e-4),O.rotation.copy(t.rotation)})};F.side="R",g.carrying=F,await Et(_.until(31.6)),g.carrying===F&&(g.carrying=null);let N=d?d():this.slide(t,e,s,{yaw:a,flip:o,lift:l,curve:ie.out});await(f?N:_.done)}holdDeck(){let t=this.people.dealer;return Promise.all([t.hand("L",{at:kt(We[0]+.108,.794,We[1]-.105),aim:kt(We[0]+.03,.772,We[1]+.015),roll:14,curl:[24,28,34,40],thumb:16,spread:.1},.42),this.recorded?null:t.hand("R",this.over(t,"R",We[0],We[1],.838,Up),.42)])}rest(){let t=this.people.dealer;t.goHome("L",.55),t.goHome("R",.55)}fromDeck(t){let e=this.card(t);return e.position.copy(this.deckAt).setY(Bt+.017),e.rotation.set(0,this.deckYaw,Math.PI),e}async deal(t,e){await this.holdDeck();for(let n=0;n<2;n+=1)for(let i of e){let s=_e(i).cards[n],a=this.at(i,s[0],s[1],Bt+n*7e-4),o=this.fromDeck(i==="you"?t[n]:"AS");this.hole[i].push(o),this.watch("dealer",a,.5);let l=i==="you"?0:Math.PI+this.people[i].yawOfSeat(),c={yaw:Math.atan2(Math.sin(l-this.deckYaw),Math.cos(l-this.deckYaw))+this.deckYaw+(n?-.07:.06)};this.recorded?await this.dealFilm(o,a,{...c,go:.17,first:!n&&i===e[0]}):(this.send(o,a,c),await Et(.29))}await Et(.3),this.rest()}async street(t,e){let n=this.people.dealer;await this.gather(),this.say(e.toLowerCase()),await this.holdDeck();for(let i of t){let s=kt(oi.x+this.board.length*oi.step,Bt,oi.z),a=this.fromDeck(i);this.board.push(a),this.watch("dealer",s,.9);for(let o of this.others)this.watch(o,s,1+Math.random()*.8);Et(.62).then(()=>this.sound.play(["card_board_1","card_board_2"],s.x,s.z,.7)),this.recorded?await this.dealFilm(a,s,{go:.3,rate:1.05,slide:.4,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,first:i===t[0]}):await this.send(a,s,{step:.24,seconds:.36,slide:.36,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,pace:22}),await Et(.2)}this.rest(),await Et(.2)}async clear({lead:t=.35,gap:e=.025,seconds:n=.45}={}){let i=[...this.board,...cn.flatMap(o=>this.hole[o])];if(this.hole=Object.fromEntries(cn.map(o=>[o,[]])),this.board=[],!i.length)return;let s=this.people.dealer,a=this.seat("dealer",kt(-.02,Bt,0));this.recorded?this.rakeFilm("dealer",null,0,[a.x*.85,-.3],[We[0]-.03,We[1]+.02],null,["R"]):s.hand("R",{at:kt(a.x-.1,.81,-.36),aim:kt(a.x-.16,.772,-.2),roll:-8,...ta},.5,.04).then(()=>s.hand("R",this.over(s,"R",We[0]-.02,We[1],.806,jc),.55,.01)).then(o=>o&&s.goHome("R",.5)),this.sound.play("card_shuffle",this.deckAt.x,this.deckAt.z,.5,.75),await Et(t),await Promise.all(i.map((o,l)=>Et(l*e).then(()=>this.slide(o,this.deckAt.clone().setY(Bt+.017),n,{flip:Math.PI,yaw:this.deckYaw})).then(()=>this.recycle(o))))}async show(t,e){let n=this.people[t],i=this.hole[t],s=_e(t).cards[0][0]-.0235,a=this.at(t,..._e(t).show);if(this.recorded){i.forEach((g,x)=>g.set(e[x]));let o=await this.lift(t,{rate:1.5*this.quick,top:80,till:34});await Et(o.film.until(33.5));let l=o.film.now().grip,c=_e(t).show,h=o.angle=80*.97,u=n.film("R","deal",[{f:28,to:[l.x,l.z],high:.05},{f:33,to:[c[0]-.05,c[1]-.02]},{f:40,to:[c[0]-.09,c[1]-.08]}],{from:28,till:38,rate:.62,blend:.2}),d=u.until(32.5);this.sound.play(["card_board_1","card_board_2"],a.x,a.z,.8,d),await ge(d,g=>{o.angle=h+(180-h)*g},ie.line),o.drop(),u.done.then(g=>g&&n.goHome("R",.55));let f=new te;await Promise.all(i.map((g,x)=>{let m=g.position.clone(),p=kt(a.x+(x?.036:-.036),Bt,a.z),y=g.quaternion.clone();return ge(.3,b=>{g.position.lerpVectors(m,p,b),g.quaternion.copy(y).slerp(f,b)},ie.out).then(()=>g.rotation.set(0,0,0))}));return}await n.hand("R",{at:kt(s-.045,.8,-.535),aim:kt(s,.765,-.385),roll:-6,...ta},.32),i.forEach((o,l)=>o.set(e[l])),this.sound.play(["card_board_1","card_board_2"],a.x,a.z,.8,.28),n.hand("R",{at:kt(-.045,.804,-.44),aim:kt(0,.768,-.29),...ta},.42,.035).then(o=>o&&n.goHome("R",.55)),await Promise.all(i.map((o,l)=>this.slide(o,kt(a.x+(l?.036:-.036),Bt,a.z),.46,{flip:0,yaw:0})))}open(){return[...this.board,...cn.flatMap(t=>this.shown.has(t)?this.hole[t]:[])]}goodbye(){this.actor=null,this.left=!0,this.shine?.best([]),this.people.you.place.visible=!1,this.cam.shot("odejscie");let{dealer:t}=this.people;t.mood={smile:1,frown:0,browUp:.2},this.others.forEach((e,n)=>{this.watch(e,kt(0,1.7,1.75),9),Et(.7+n*.45).then(()=>{let i=this.people[e];i&&Pd(i,n%2?"thanks":"hello",!1,{clap:()=>{},tap:()=>{}}).catch(()=>{})})}),this.watch("dealer",kt(0,1.7,1.75),9)}celebrate(t){if(!this.shine||!t)return;let e=this.at(t.who,..._e(t.who).bet);t.who==="you"&&e.set(0,e.y,e.z*.6),this.shine.burst(e,t.who==="you"?1:.4)}sync(t){if(t.stacks)for(let e of cn)this.chips.set("stack-"+e,t.stacks[e])}async play(t){switch(t.type){case"seats":this.seated(t.seated),this.sync(t);break;case"leave":await this.leave(t);break;case"join":await this.arrive(t);break;case"hand":{this.actor=null,this.folded=new Set,this.shown.clear(),this.shine?.winning(null);for(let e of this.others)this.people[e].mood={smile:0,frown:0,browUp:0};this.cam.shot("gracz"),this.say(t.handNo===1?"welcome":"next_hand"),await this.clear();for(let e of[...cn.map(n=>"bet-"+n),"pot"])this.chips.set(e,0);this.sync(t);break}case"rebuy":this.chips.set("stack-"+t.who,t.stacks[t.who]);break;case"blind":{let e=this.at(t.who,..._e(t.who).bet);this.sound.play(["chips_bet_1","chips_bet_2"],e.x,e.z,.45,.9),await this.push(t.who,t.amount,!1);break}case"deal":this.cam.shot("caly"),await this.deal(t.you,t.order),this.others.forEach(e=>{Et(.2+Math.random()*2.4).then(()=>this.peek(e,.7+Math.random()*.8))}),await this.look();break;case"turn":this.actor=t.who,this.cam.shot(this.shotOf(t.who));break;case"think":{let e=Math.random(),n=this.people[t.who];n.mood={smile:0,frown:e<.5?.45:0,browUp:e>=.5?.4:0},this.watch(t.who,e<.4&&this.board.length?kt(0,Bt,oi.z):e<.75?this.at(t.who,..._e(t.who).stack):this.cam.position(),t.ms/1e3),this.watch("dealer",this.eyes(t.who),t.ms/1e3+.6),await Et(t.ms/1e3);break}case"action":await this.action(t);break;case"refund":await this.chipsTo(this.chips.piles.get("bet-"+t.who).amount>=t.amount?"bet-"+t.who:"pot","stack-"+t.who,t.amount,.45);break;case"street":this.actor=null,this.cam.shot("stol"),await this.street(t.cards,t.street||"FLOP");break;case"showdown":this.actor=null,this.cam.shot("caly"),await this.gather(),await Promise.all(Object.keys(t.hands).map((e,n)=>Et(n*.3).then(()=>this.show(e,t.hands[e])).then(()=>{this.shown.add(e),t.shown?.(e)}))),this.best=t.best||null,await Et(1.4);break;case"award":this.shown.size&&this.best&&this.shine?.winning([...new Set(t.winners.flatMap(e=>this.best[e]?.cards||[]))]),await this.award(t);break;default:break}}react(t,e){let n=this.people[t];if(!n)return Promise.resolve();let i=this.at(t,0,-.45),s=this.eyes(t);t!=="you"&&this.watch(t,this.actor&&this.actor!==t&&Math.random()<.4?this.eyes(this.actor):this.cam.position(),2.2);for(let a of this.others)a!==t&&this.time>=this.until[a]&&Math.random()<.7&&this.watch(a,s,1.2+Math.random());return Pd(n,e,t==="you",{clap:()=>this.sound.clap(i.x,i.z),tap:()=>this.sound.burst(900,1.4,.035,.1,i.x,i.z,.001)})}things(t){let e=[...this.board,...cn.flatMap(i=>this.hole[i])].map(i=>[i.position.x,i.position.z,.05]),n=[...this.chips.piles.values()].filter(i=>i.amount>0).map(i=>[i.at.x,i.at.z,.05]);return[...e,...n,...this.gifts.all.filter(i=>i!==t).map(i=>[i.position.x,i.position.z,i.userData.round]),[this.deckAt.x,this.deckAt.z,.06],[.315,-.53,.13]]}async purse(t,e,n,i){let s="stack-"+e,[a,o]=_e(e).stack,l="move-"+(this.moves+=1),c=.072,h=.034,u=(y,b,w)=>{let S=kt(a-c,Bt+h+b,y-.085);return{R:{at:S,aim:S.clone().add(kt(.05,-.006,.125)),roll:-66,tip:0,curl:w?[20,22,26,31]:[35,38,42,47],thumb:w?8:24,spread:.15,pace:20}}},d=new En(t,["R"]),f=t.palms.R.group.position,g=this.at(e,a,o),x=null,m=()=>{if(!x)return;let y=this.at(e,f.x+c,f.z+.085);x.at.set(y.x,Math.max(f.z>-.85&&f.z<-.6?.812:f.z>=-.6?Bt:0,f.y-h),y.z),this.chips.dirty=!0};i&&(x=this.chips.pile(l,g.x,g.z),this.chips.set(l,n),m(),t.keep=m);let p=await d.to(u(o,.05,!i),i?.6:.45,.04)&&await d.to(u(o,0,!i),.2,0);if(p&&await t.settle("R",.008),this.sound.play(["chips_bet_1","chips_bet_2"],g.x,g.z,.6),i){t.keep=null;let y=x.at.clone();await ge(.12,b=>{x.at.lerpVectors(y,g,b),this.chips.dirty=!0}),this.join(l,s,n),p&&d.on&&await d.to(u(o,.03,!0),.16,0),d.home(.6);return}p&&(p=await d.to(u(o,0,!1),.16,0)),x=this.chips.pile(l,g.x,g.z),this.chips.set(l,n),this.chips.set(s,0),x.at.y=Bt,p&&(t.keep=m,await d.to(u(o-.1,.05,!1),.35,.02),d.home(.7),await Et(1)),t.keep=null,this.chips.drop(l)}seated(t){for(let e of Object.values(this.cast))e.walker.place.visible=!1;for(let e of ea){let n=this.people[e]=t[e]?this.cast[t[e]]:null;this.chairs[e]?.put(n?0:.14,n?0:.22),n&&n.walker.sit(this.seats[e]),this.chips.set("stack-"+e,n?500:0)}}async leave({who:t,amount:e,up:n}){let i=this.people[t],s=i.walker,a=this.seats[t],o=this.chairs[t];this.live||(this.actor=null,this.cam.shot(t)),await Et(.4);for(let c=0;c<4&&(i.films.R||i.films.L||i.carrying||!i.resting("R")||!i.resting("L"));c+=.2)await Et(.2);this.watch("dealer",this.eyes(t),3);for(let c of this.others)c!==t&&this.watch(c,this.eyes(t),2+Math.random()*1.5);this.until[t]=this.time+9,i.look.set(0,1.1,.9),i.mood={smile:e>500?1.4:e?.5:0,frown:e?0:.6,browUp:0},e>0&&(i.look.set(-.2,.75,-.4),await this.purse(i,t,e,!1)),this.gifts.clear(t),this.people[t]=null,n&&n(),this.chips.set("stack-"+t,0),this.sound.chair?.(a.x,a.z),await s.rise(a,o);let l=s.way(t,a).getLength();i.away=s.walk(t,a,0,l,{step:(c,h)=>this.sound.step?.(c,h)}).then(()=>{s.free(!1),s.place.visible=!1,i.away=null,this.gone?.(i.guest)}),Et(1.7).then(()=>{this.people[t]||o.move(.14,.22,.9)}),await Et(1.3)}async arrive({who:t,guest:e,amount:n}){let i=this.cast[e],s=i.walker,a=this.seats[t],o=this.chairs[t];this.live||(this.actor=null),i.away&&await i.away,this.live||this.cam.shot(t);for(let h of["L","R"])i.hands[h].token={};i.keep=null,i.carrying=null,i.mood={smile:1,frown:0,browUp:.3};let l=Math.min(2.7,s.way(t,a).getLength());Et(1).then(()=>o.move(.36,0,.8));let c=s.walk(t,a,l,0,{speed:1.12*this.quick,eyes:this.eyes("dealer"),step:(h,u)=>this.sound.step?.(h,u)});s.place.visible=!0,this.watch("dealer",this.at(t,0,-.95,1.5),3);for(let h of this.others)this.watch(h,this.at(t,0,-.95,1.5),2.2+Math.random());await c,this.sound.chair?.(a.x,a.z),await s.rise(a,o,!0),this.people[t]=i,this.until[t]=0,n>0&&await this.purse(i,t,n,!0)}async give(t,e,n){let i=this.people[t],s=this.people[e],a=()=>this.people[t]===i&&this.people[e]===s&&!this.going?.[t]&&!this.going?.[e],o=()=>a()&&!i.keep&&!i.films.R&&!i.carrying&&i.resting("R");if(!i||!s)return;for(let v=0;v<6&&a()&&!o();v+=.25)await Et(.25);if(!a())return;let l=t==="you"||e==="you",c=this.cam.name(),h=this.gifts.add(n,e),u=this.at(e,...h.userData.to),[d,f]=Np[n],g=this.people[e].yawOfSeat()+Math.PI;l&&c!=="karty"&&!(this.live&&this.actor==="you")&&this.cam.shot("caly"),h.rotation.y=i.yawOfSeat(),h.visible=!1;let x=f<.03,m=(v,E)=>{let A=kt(-.06-d-(x?.012:.02),Bt+f+E,v-.085);return{R:{at:A,aim:A.clone().add(kt(.035,x?-.012:-.004,.13)),roll:x?-28:-78,tip:0,curl:x?[16,18,22,26]:[34,37,41,46],thumb:x?30:24,spread:.15,pace:20}}};if(o()){let v=new En(i,["R"]),E=i.palms.R.group.position,A=kt(0,0,0);t==="you"&&(i.upright=!1);let P=i.keep=()=>{A.set(E.x+d+(x?.012:.02)+.008,0,E.z+.085),h.position.copy(this.at(t,A.x,A.z,Math.max(A.z>-.76&&A.z<-.56?.815:A.z>=-.56?Bt:0,E.y-f))),h.visible=!0};await v.to(m(-.42,.05),.5,.05)&&await v.to(m(-.42,0),.22,0)&&await i.settle("R",.008).then(()=>v.on)&&(this.sound.touch(n,h.position.x,h.position.z,.7),await v.hold(.1),v.on&&await v.to(m(-.33,0),.24,0,ie.in)),i.keep===P&&(i.keep=null),v.home(.6)}let p=this.seat(t,h.position);if(!h.visible||p.z<-.52){let v=h.visible?h.position.clone():this.at(t,-.06,-.66,.82),E=this.at(t,-.06,-.45);h.visible=!0,await ge(.35,A=>{h.position.lerpVectors(v,E,A),h.position.y=Math.max(h.position.y,A<.6?.815:Bt)})}let y=h.position.clone(),b=this.gifts.way(y,u,h.userData.round,this.things(h)),w=b.getLength(),S=.5+w*1.05,M=h.rotation.y,_=Math.atan2(Math.sin(g-M),Math.cos(g-M));this.watch(e,y,S*.6);for(let v of[...this.others,"dealer"])v!==e&&v!==t&&this.time>=this.until[v]&&Math.random()<.7&&this.watch(v,u,S+.6);t!=="you"&&this.watch(t,this.eyes(e),S+1.2),this.sound.slide(S,y.x,y.z),await ge(S,v=>{h.userData.gone||(b.getPointAt(Math.min(1,v),h.position),h.position.y=Bt+Math.max(0,y.y-Bt)*Math.max(0,1-v*8),h.rotation.y=M+_*v)},v=>1-(1-v)**2.1),this.sound.touch(n,u.x,u.z,.35),e!=="you"&&(this.watch(e,this.eyes(t),2),this.people[e]&&(this.people[e].mood={smile:2,frown:0,browUp:n==="diamond"||n==="cake"?1.5:.5})),await Et(l?.9:.2),l&&this.cam.name()==="caly"&&c!=="caly"&&c!=="karty"&&this.cam.shot(this.actor&&this.actor!=="you"?this.actor:"gracz")}shotOf(t){return t==="you"?"gracz":t}async look(t=1.9){this.peeking||!this.hole.you.length||(this.peeking=!0,this.cam.shot("karty"),await Et(.25),await this.peek("you",t),this.peeking=!1,!(this.live&&this.cam.name()!=="karty")&&this.cam.shot(this.live&&this.actor&&this.people[this.actor]?this.shotOf(this.actor):"gracz"))}async action(t){let e=this.people[t.who],n=t.who==="you";if(n||(e.mood={smile:0,frown:0,browUp:0}),t.action==="CHECK"){await e.ready("R");let i={fist:1,curl:[68,72,75,76],thumb:36,roll:-10,spread:0},s=-.075,a=n?-.05:.005,o=this.at(t.who,s+.02,-.36),l={at:kt(s-.03,.832,-.485),aim:kt(s+a,.812,-.345),...i},c={at:kt(s-.03,.806,-.475),aim:kt(s+a,.748,-.345),...i};await e.hand("R",{...l,pace:20*this.quick},.36/this.quick,.03),await e.settle("R",.012);for(let h=0;h<2;h+=1)await e.hand("R",{...c,pace:40},.09,0,ie.in),await Et(.03),this.sound.knock(o.x,o.z,h?.36:.46),await e.hand("R",{...l,pace:28},.15,0,ie.out);e.goHome("R",.45),await Et(.15)}else if(t.action==="FOLD"&&this.recorded){this.folded.add(t.who);let i=this.hole[t.who],s=_e(t.who).cards[1],a=[s[0]-.02,s[1]+.01],o=this.at(t.who,0,-.25);await e.ready("R");let l=e.film("R","deal",[{f:24,to:a,high:-.012},{f:32,to:[a[0]+.02,a[1]+.13]},{f:40,to:[a[0]-.05,a[1]-.03]}],{from:20,till:38,rate:1.05*this.quick,blend:.35});l.done.then(d=>d&&e.goHome("R",.5)),await Et(l.until(24.5));let c=l.now().grip,h=i.map(d=>d.position.clone()),u=()=>{let d=l.now().grip,f=this.at(t.who,d.x,d.z).sub(this.at(t.who,c.x,c.z)),g=Math.sin(Math.min(1,Math.max(0,(l.frame-24.5)/6.5))*Math.PI)*.018;i.forEach((x,m)=>x.position.set(h[m].x+f.x,h[m].y+g,h[m].z+f.z))};u.side="R",e.carrying=u,this.sound.play("card_fold",o.x,o.z,.7,.2),await Et(l.until(31)),e.carrying===u&&(e.carrying=null),await Promise.all(i.map((d,f)=>this.slide(d,kt(.4+f*.012+Math.random()*.03,Bt+f*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.5/this.quick,{yaw:d.rotation.y+.5+f*.4,lift:.002,curve:ie.out}))),n||(e.mood={smile:0,frown:.5,browUp:0})}else if(t.action==="FOLD"){this.folded.add(t.who);let i=_e(t.who).cards[0][0]-.0235,s=this.at(t.who,0,-.25),a=this.hole[t.who],o=_e(t.who).cards[0],l=kt(0,0,0),c=e.desk.L;e.hand("L",{at:c.at.clone().add(kt(.035,0,0)),aim:c.aim.clone().add(kt(.045,0,0))},.35,.01).then(g=>g&&Et(.7)).then(()=>e.goHome("L",.6)),await e.hand("R",this.over(e,"R",i,o[1],.83,ta),.36),e.hold("R",this.onCard(a[1])),await Et(.08);let h=e.held("R",kt(0,0,0)),u=a.map(g=>g.position.clone().sub(h).setY(0)),d=!0,f=()=>{d&&(e.held("R",l),a.forEach((g,x)=>{g.position.x=l.x+u[x].x,g.position.z=l.z+u[x].z}))};f.side="R",e.carrying=f,this.sound.play("card_fold",s.x,s.z,.7,.08),await e.hand("R",this.over(e,"R",i+.02,o[1]+.1,.83,ta),.3,0),d=!1,e.carrying=null,e.letGo("R"),e.hand("R",this.over(e,"R",i+.02,o[1]+.09,.865,wo),.2,.01).then(g=>g&&e.goHome("R",.55)),await Promise.all(a.map((g,x)=>this.slide(g,kt(.4+x*.012+Math.random()*.03,Bt+x*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.42,{yaw:g.rotation.y+.5+x*.4,lift:.002}))),n||(e.mood={smile:0,frown:.5,browUp:0})}else{!n&&t.allIn&&(e.mood={smile:0,frown:.35,browUp:.3});let i=this.at(t.who,..._e(t.who).bet);for(let s of this.others)s!==t.who&&Math.random()<.6&&this.watch(s,i,1.2);this.watch("dealer",i,1.6),t.allIn&&Et(.9).then(()=>this.say("all_in")),await this.push(t.who,t.amount,t.allIn)}}async award(t){let{dealer:e}=this.people;this.actor=null,await this.gather();let n=this.chips.piles.get("pot").amount;for(let s of this.others)this.people[s].mood=t.winners.includes(s)?{smile:2,frown:0,browUp:.4}:this.folded.has(s)?{smile:0,frown:0,browUp:.2}:{smile:0,frown:1.5,browUp:0};e.mood={smile:.6,frown:0,browUp:.2},n>150&&this.say("winner");for(let s of t.pots){let a=s.winners[0],o=this.seat("dealer",kt(Pn[0],Bt,Pn[1]));this.watch("dealer",this.eyes(a),2.4);for(let l of this.others)this.watch(l,l===a?this.at(l,..._e(l).bet):this.eyes(a),2);for(let l of s.winners){let c=this.seat("dealer",this.at(l,..._e(l).bet)),h=c.x-o.x,u=c.z-o.z,d=Math.hypot(h,u)||1,f=Math.min(.1,d*.4);this.recorded?await this.pushFilm("dealer","pot",s.shares[l],[o.x,o.z],[o.x+h/d*f,o.z+u/d*f],{into:"bet-"+l,slide:.55,rate:1.1}):await this.carry("dealer","pot",s.shares[l],[o.x,o.z],[o.x+h/d*f,o.z+u/d*f],{seconds:.36,into:"bet-"+l,slide:.55})}this.sound.play(s.amount>150?"chips_win":"chips_payout",0,a==="you"?.25:-.25,.85,.45),await Promise.all(s.winners.map(l=>this.rake(l,s.shares[l])))}this.sync(t);let i=t.winners.find(s=>s!=="you");i&&!t.winners.includes("you")&&(this.cam.shot(i),await Et(1.6)),this.cam.shot("gracz"),await Et(.4),e.mood={smile:.25,frown:0,browUp:0}}async rake(t,e){let{stack:n,bet:i}=_e(t);if(this.recorded){await this.rakeFilm(t,"bet-"+t,e,i,n,"stack-"+t);return}await this.carry(t,"bet-"+t,e,i,n,{seconds:.75,into:"stack-"+t})}};var Nd=.07,Qc=class extends na{constructor(t){super(t),this.quick=1.22,this.owed={},this.coming={},this.walking={},this.going={},this.acted=new Set,this.moving=new Set,this.stay=0,this.trouble=null,this.lag=0}sync(t){if(t.stacks)for(let e of cn)!this.coming[e]&&!this.going[e]&&this.chips.set("stack-"+e,t.stacks[e])}async play(t){switch(t.type){case"leave":{t.up?.();let e=Promise.resolve(this.owed[t.who]).then(()=>{let i=this.chips.piles.get("bet-"+t.who).amount;return i>0?this.chipsTo("bet-"+t.who,"pot",i,.6):null}),n=Promise.all([this.coming[t.who],this.walking[t.who]]).then(()=>this.people[t.who]?this.leave({...t,up:null}):this.chips.set("stack-"+t.who,0)).finally(()=>{this.going[t.who]===n&&delete this.going[t.who]});n.catch(i=>this.trouble?.(i)),this.going[t.who]=n,await e;return}case"join":{let e=Promise.resolve(this.going[t.who]).then(()=>t.guest?this.arrive(t):this.chips.set("stack-"+t.who,t.amount)).finally(()=>{this.coming[t.who]===e&&delete this.coming[t.who]});e.catch(n=>this.trouble?.(n)),this.coming[t.who]=e;return}case"hand":{this.actor=null,this.folded=new Set,this.acted.clear(),this.shown.clear(),this.shine?.winning(null);for(let n of this.others)this.people[n].mood={smile:0,frown:0,browUp:0};this.cam.shot("caly"),this.say(t.handNo===1?"welcome":"next_hand");let e=this.board.length+this.hole.you.length>0;this.clear({lead:.3,gap:.012,seconds:.32});for(let n of[...cn.map(i=>"bet-"+i),"pot"])this.chips.set(n,0);this.sync(t),e&&await Et(.72);return}case"blind":{let e=this.at(t.who,..._e(t.who).bet);this.owed[t.who]=Promise.resolve(this.coming[t.who]).then(()=>(this.sound.play(["chips_bet_1","chips_bet_2"],e.x,e.z,.45,.9),this.push(t.who,t.amount,!1)));return}case"deal":await this.dealAll(t);return;case"turn":this.actor=t.who,this.follow(t.who);return;case"think":this.people[t.who]?await super.play(t):await Et(t.ms/1e3);return;case"refund":await Promise.all([this.coming[t.who],this.owed[t.who]]),await super.play(t);return;case"action":await Promise.all([this.coming[t.who],this.owed[t.who]]),this.acted.add(t.who),this.moving.add(t.who);try{await this.action(t)}finally{this.moving.delete(t.who)}return;case"street":this.actor=null,this.cam.shot("stol"),await this.streetLive(t.cards,t.street||"FLOP");return;case"showdown":{this.actor=null,this.cam.shot("caly");let e=await this.bets();await Promise.all(Object.keys(t.hands).map((n,i)=>Et(i*Nd).then(()=>Promise.all([e[n]&&Promise.race([e[n],Et(1.15-i*Nd)]),this.coming[n]])).then(()=>this.show(n,t.hands[n])).then(()=>{this.shown.add(n),t.shown?.(n)}))),await Promise.all(Object.values(e)),this.best=t.best||null,await Et(.35);return}default:await super.play(t)}}empty(t){let e=this.people[t];this.people[t]=null,e.walker.free(!1),e.walker.place.visible=!1,this.gifts.clear(t),this.chairs[t].put(.14,.22)}async give(t,e,n){let i=s=>!this.people[s]||this.going[s]||this.coming[s]||this.walking[s];!i(t)&&!i(e)&&await super.give(t,e,n)}keepGifts(t,e){let n=e.slice(),i=this.at(t,0,0),s=this.at(t,0,1);for(let a of this.gifts.all.filter(o=>o.userData.who===t).reverse()){let o=n.indexOf(a.userData.key);o>=0?n.splice(o,1):this.gifts.remove(a)}for(let a of n.reverse()){let o=this.gifts.add(a,t);o.position.copy(this.at(t,...o.userData.to)),o.rotation.y=Math.atan2(s.x-i.x,s.z-i.z)+Math.PI}}late(t,e){let n=Promise.resolve(this.going[t]).then(()=>this.arrive({who:t,guest:e,amount:0})).finally(()=>{this.walking[t]===n&&delete this.walking[t]});return this.walking[t]=n,n}async push(t,e,n){if(this.people[t]){await super.push(t,e,n);return}let i=this.at(t,..._e(t).bet);this.sound.play(n?"chips_allin":["chips_bet_1","chips_bet_2"],i.x,i.z,.7),await this.chipsTo("stack-"+t,"bet-"+t,e,.5)}async rake(t,e){this.people[t]?await super.rake(t,e):await this.chipsTo("bet-"+t,"stack-"+t,e,.6)}async show(t,e){if(this.people[t]){await super.show(t,e);return}let n=this.at(t,..._e(t).show);this.hole[t].forEach((i,s)=>i.set(e[s])),this.sound.play(["card_board_1","card_board_2"],n.x,n.z,.8,.2),await Promise.all(this.hole[t].map((i,s)=>this.slide(i,kt(n.x+(s?.036:-.036),Bt,n.z),.46,{flip:0,yaw:0})))}async action(t){if(this.people[t.who]){await super.action(t);return}if(t.action==="FOLD")this.folded.add(t.who),await Promise.all(this.hole[t.who].map((e,n)=>this.slide(e,kt(.4+n*.012,Bt+n*6e-4+this.folded.size*.001,-.24),.5,{yaw:e.rotation.y+.5+n*.4,lift:.002})));else if(t.action!=="CHECK")await this.push(t.who,t.amount,t.allIn);else{let e=this.at(t.who,-.055,-.36);this.sound.knock(e.x,e.z,.46),await Et(.3)}}follow(t){if(!this.peeking){if(t==="you"||this.time>=this.stay){this.cam.shot(this.shotOf(t));return}Et(this.stay-this.time).then(()=>{this.actor===t&&!this.peeking&&this.cam.shot(this.shotOf(t))})}}async dealAll({you:t,order:e}){this.holdDeck();let n=e[2]||e[1],i=this.lag<1.5;for(let s of e){let a=[0,1].map(h=>this.fromDeck(s==="you"?t[h]:"AS")),o=this.frames[s].rotation.y,l=s==="you"?0:Math.PI+o,c=a.map((h,u)=>{let d=_e(s).cards[u];return this.at(s,d[0],d[1],Bt+u*7e-4)});this.hole[s].push(...a),this.watch("dealer",c[0],.6),await this.dealFilm(a[0],c[0],{go:.17,rate:1.7,first:s===e[0],more:[a[1]],lay:()=>Promise.all(a.map((h,u)=>Et(u*.07).then(()=>this.slide(h,c[u],.36,{yaw:Math.atan2(Math.sin(l-this.deckYaw),Math.cos(l-this.deckYaw))+this.deckYaw+(u?-.07:.06),lift:.003,curve:ie.out})))).then(()=>{s!=="you"&&i&&this.glance(s,s===n)})})}this.rest(),await Et(.15),this.hole.you.length&&this.look(.8)}async glance(t,e){await Et(e?.05:.2+Math.random()*1.4),await this.owed[t];let n=this.people[t];!n||this.coming[t]||this.acted.has(t)||this.hole[t].length<2||n.films.R||n.carrying||n.keep||await this.peek(t,e?.3:.4+Math.random()*.5)}async bets(){await Promise.all(Object.values(this.owed)),this.owed={};let t=kt(Pn[0],Bt,Pn[1]),e={};return cn.filter(n=>this.chips.piles.get("bet-"+n).amount>0).forEach((n,i)=>{let s=_e(n).bet,a=this.seat(n,t),o=a.x-s[0],l=a.z-s[1],c=Math.hypot(o,l)||1,h=Math.min(.075,c*.4);e[n]=Et(i*Nd*.6).then(()=>this.people[n]?(Et(.75).then(()=>this.sound.play(["chips_pot_1","chips_pot_2"],Pn[0],Pn[1],.4,.2)),this.pushFilm(n,"bet-"+n,this.chips.piles.get("bet-"+n).amount,s,[s[0]+o/c*h,s[1]+l/c*h],{into:"pot",slide:.4,rate:1.3})):this.chipsTo("bet-"+n,"pot",this.chips.piles.get("bet-"+n).amount,.5))}),e}async streetLive(t,e){let n=this.bets();this.say(e.toLowerCase()),this.holdDeck();let i=t.map(o=>this.fromDeck(o)),s=this.board.length,a=i.map((o,l)=>kt(oi.x+(s+l)*oi.step,Bt,oi.z));this.board.push(...i),this.stay=this.time+2.1,this.watch("dealer",a[0],1.2);for(let o of this.others)this.watch(o,a[0],1.2+Math.random()*.8);Object.keys(await n).length&&await Et(.3),await this.dealFilm(i[0],a[0],{go:.3,rate:1.25,first:!0,more:i.slice(1),early:!0,lay:async()=>{this.sound.play(["card_board_1","card_board_2"],a[0].x,a[0].z,.7,.2);let o=()=>(Math.random()-.5)*.03;await Promise.all(i.map((l,c)=>this.slide(l,a[0].clone().setY(Bt+(i.length-1-c)*8e-4),.34,{flip:0,lift:.03,yaw:o(),curve:ie.out}))),i.length>1&&await Promise.all(i.map((l,c)=>this.slide(l,a[c],.16+c*.07,{lift:0,curve:ie.out})))}}),this.rest(),await Promise.all(Object.values(await n))}async award(t){let{dealer:e}=this.people;this.actor=null,await Promise.all(Object.values(await this.bets()));let n=this.chips.piles.get("pot").amount,i={};for(let l of t.pots)for(let c of l.winners)i[c]=(i[c]||0)+l.shares[c];let s=Object.keys(i),a=s[0];for(let l of this.others)this.people[l].mood=t.winners.includes(l)?{smile:2,frown:0,browUp:.4}:this.folded.has(l)?{smile:0,frown:0,browUp:.2}:{smile:0,frown:1.5,browUp:0};if(e.mood={smile:.6,frown:0,browUp:.2},n>150&&this.say("winner"),a){let l=this.seat("dealer",kt(Pn[0],Bt,Pn[1]));this.watch("dealer",this.eyes(a),2.4);for(let c of this.others)this.watch(c,c===a?this.at(c,..._e(c).bet):this.eyes(a),2);this.sound.play(n>150?"chips_win":"chips_payout",0,a==="you"?.25:-.25,.85,.8),await Promise.all(s.map(async(c,h)=>{let u=this.seat("dealer",this.at(c,..._e(c).bet)),d=u.x-l.x,f=u.z-l.z,g=Math.hypot(d,f)||1,x=Math.min(.1,g*.4);h?(await Et(.8+h*.1),await this.chipsTo("pot","bet-"+c,i[c],.6)):await this.pushFilm("dealer","pot",i[c],[l.x,l.z],[l.x+d/g*x,l.z+f/g*x],{into:"bet-"+c,slide:.45,rate:1.25}),await this.coming[c],await this.rake(c,i[c])}))}this.sync(t);let o=s.find(l=>l!=="you"&&this.people[l]);this.cam.shot(o&&!s.includes("you")?o:"gracz"),Et(1.8).then(()=>{e.mood={smile:.25,frown:0,browUp:0}})}jump({stacks:t,bets:e={},pot:n=0,board:i=[],hole:s={},shown:a={},folded:o=[],actor:l=null}){for(let c of[...this.board,...cn.flatMap(h=>this.hole[h])])this.recycle(c);this.owed={},this.coming={},this.going={},this.walking={},this.acted.clear(),this.moving.clear(),this.best=null,this.peeking=!1,this.shine?.winning(null),this.board=i.map((c,h)=>{let u=this.card(c);return u.position.set(oi.x+h*oi.step,Bt,oi.z),u.rotation.set(0,0,0),u}),this.folded=new Set(o),this.shown=new Set(Object.keys(a)),this.hole=Object.fromEntries(cn.map(c=>[c,!s[c]&&!a[c]?[]:[0,1].map(h=>{let u=a[c],d=this.card(u?u[h]:c==="you"?s.you[h]:"AS"),f=_e(c).cards[h],g=this.at(c,..._e(c).show);return u?(d.position.set(g.x+(h?.036:-.036),Bt,g.z),d.rotation.set(0,0,0)):(d.position.copy(this.at(c,f[0],f[1],Bt+h*7e-4)),d.rotation.set(0,(c==="you"?0:Math.PI+this.frames[c].rotation.y)+(h?-.07:.06),Math.PI)),d})])),this.sync({stacks:t});for(let c of cn)this.chips.set("bet-"+c,e[c]||0);this.chips.set("pot",n),this.actor=l,this.cam.shot(l?this.shotOf(l):"gracz")}};var Qv=["card_board_1","card_board_2","card_deal_1","card_deal_2","card_fold","card_shuffle","chips_allin","chips_bet_1","chips_bet_2","chips_payout","chips_pot_1","chips_pot_2","chips_win","dealer_flop","dealer_turn","dealer_river","dealer_all_in","dealer_winner","dealer_next_hand","dealer_welcome"],tM=r=>r[Math.floor(Math.random()*r.length)],th=class{constructor(){this.buffers={},this.on=!0,this.ctx=null}async start(){let t=window.AudioContext||window.webkitAudioContext;if(!t||this.ctx)return;let e=this.ctx=new t;this.master=e.createGain(),this.master.gain.value=this.on?1:0;let n=e.createDynamicsCompressor();n.threshold.value=-14,n.ratio.value=4,this.master.connect(n).connect(e.destination);let i=Math.floor(e.sampleRate*.42),s=e.createBuffer(2,i,e.sampleRate);for(let l=0;l<2;l+=1){let c=s.getChannelData(l),h=0;for(let u=0;u<i;u+=1)h+=(Math.random()*2-1-h)*.35,c[u]=h*Math.exp(-u/i*6.5)*(u<200?u/200:1)}this.room=e.createConvolver(),this.room.buffer=s;let a=e.createGain();a.gain.value=.32,this.room.connect(a).connect(this.master),this.noise=e.createBuffer(1,e.sampleRate*2,e.sampleRate);let o=this.noise.getChannelData(0);for(let l=0;l<o.length;l+=1)o[l]=Math.random()*2-1;this.air=this.bed("lowpass",170,.02),this.sleeve={bot:this.bed("bandpass",1500,0),you:this.bed("bandpass",1150,0)},this.away=()=>e.suspend(),this.back=()=>e.resume(),window.addEventListener("blur",this.away),window.addEventListener("focus",this.back),await e.resume(),await Promise.all(Qv.map(async l=>{try{this.buffers[l]=await e.decodeAudioData(await(await fetch(An("snd/"+l+".wav"))).arrayBuffer())}catch{}}))}close(){this.ctx&&(window.removeEventListener("blur",this.away),window.removeEventListener("focus",this.back),this.ctx.close(),this.ctx=null)}bed(t,e,n){let i=this.ctx,s=i.createBufferSource(),a=i.createBiquadFilter(),o=i.createGain();return s.buffer=this.noise,s.loop=!0,a.type=t,a.frequency.value=e,a.Q.value=.7,o.gain.value=n,s.connect(a).connect(o).connect(this.master),s.start(0,Math.random()),o.gain}toggle(){return this.on=!this.on,this.ctx&&this.master.gain.setTargetAtTime(this.on?1:0,this.ctx.currentTime,.03),this.on}out(t,e,n){let i=this.ctx,s=i.createGain(),a=i.createStereoPanner?i.createStereoPanner():i.createGain();return s.gain.value=n*1.35*(.62+.75*Math.max(0,e+.45)),a.pan&&(a.pan.value=Math.max(-.8,Math.min(.8,t*2.1))),s.connect(a),a.connect(this.master),a.connect(this.room),s}play(t,e=0,n=0,i=.6,s=0){let a=this.ctx&&this.buffers[Array.isArray(t)?tM(t):t];if(!a)return;let o=this.ctx.createBufferSource();o.buffer=a,o.playbackRate.value=.94+Math.random()*.12,o.connect(this.out(e,n,i)),o.start(this.ctx.currentTime+s)}voice(t,e,n){let i=this.ctx&&this.buffers[t];if(!i)return 0;let s=this.ctx.createBufferSource();return s.buffer=i,s.connect(this.out(e,n,.62)),s.start(),i.duration}burst(t,e,n,i,s,a,o=.004){if(!this.ctx)return;let l=this.ctx,c=l.currentTime,h=l.createBufferSource(),u=l.createBiquadFilter(),d=l.createGain();h.buffer=this.noise,u.type="bandpass",u.frequency.value=t,u.Q.value=e,d.gain.setValueAtTime(0,c),d.gain.linearRampToValueAtTime(i,c+o),d.gain.exponentialRampToValueAtTime(1e-4,c+n),h.connect(u).connect(d).connect(this.out(s,a,1)),h.start(c,Math.random()),h.stop(c+n+.02)}knock(t,e,n=.8){if(!this.ctx)return;let i=this.ctx,s=i.currentTime,a=i.createOscillator(),o=i.createGain();a.frequency.setValueAtTime(165,s),a.frequency.exponentialRampToValueAtTime(72,s+.07),o.gain.setValueAtTime(n,s),o.gain.exponentialRampToValueAtTime(1e-4,s+.13),a.connect(o).connect(this.out(t,e,1)),a.start(s),a.stop(s+.15),this.burst(620,1.2,.05,n*.5,t,e,.001)}touch(t,e,n,i){if(!this.ctx)return;let s=this.ctx,a=s.currentTime;({coffee:[2350,3870,5200],beer:[1240,2710,4100],whisky:[1900,3300,5100],cake:[1700,2950],pizza:[],diamond:[3136,4186,6272]}[t]||[]).forEach((l,c)=>{let h=s.createOscillator(),u=s.createGain(),d=t==="diamond"?c*.07:0;h.frequency.value=l*(.99+Math.random()*.02),u.gain.setValueAtTime(1e-4,a),u.gain.setValueAtTime(i*.055/(c+1),a+d),u.gain.exponentialRampToValueAtTime(1e-4,a+d+(t==="diamond"?.7:.2)),h.connect(u).connect(this.out(e,n,1)),h.start(a),h.stop(a+d+.75)}),this.burst(t==="pizza"?380:260,.9,.09,i*.4,e,n,.001)}slide(t,e,n){this.burst(720,.6,t,.1,e,n,.06)}chair(t,e){this.burst(210,1.6,.75,.2,t,e,.12),this.burst(520,3,.5,.05,t,e,.2)}step(t,e){this.burst(150+Math.random()*40,1.2,.1,.24,t,e,.002),this.burst(1400,.8,.03,.03,t,e,.001)}clap(t,e){let n=1050+Math.random()*350;this.burst(n,1.1,.07,.34,t,e,.001),this.burst(n*2.4,.8,.035,.16,t,e,.001)}tick(t){if(!this.ctx)return;let e=this.ctx,n=e.currentTime,i=e.createOscillator(),s=e.createGain();i.type="triangle",i.frequency.value=t?1180:880,s.gain.setValueAtTime(.09,n),s.gain.exponentialRampToValueAtTime(1e-4,n+.07),i.connect(s).connect(this.out(0,.3,1)),i.start(n),i.stop(n+.09)}flex(t,e){this.burst(2600,.9,.22,.05,t,e,.09),this.burst(5200,1.4,.03,.05,t,e)}snap(t,e){this.burst(3100,.8,.05,.16,t,e,.001)}moving(t,e){let n=this.sleeve&&this.sleeve[t];n&&n.setTargetAtTime(Math.min(.03,e*.028)*(t==="you"?1.15:.8),this.ctx.currentTime,.05)}};var rn=(r,t,e)=>new I(r,t,e),li=r=>{let t=Math.min(1,Math.max(0,r));return t*t*(3-2*t)},Dd=.355,Ud=.4,eh=.085,Fp=.62,Fn=14,ia=17,eM={grandma:724236,student:1053466,marek:987419,red:789519,young:789776,bruno:1118741,nadia:789520,wiera:855312,omar:1052687},nM={grandma:1511437,student:12170410,marek:2759186,red:854795,young:11052965,bruno:2299150,nadia:854795,wiera:854795,omar:2759186},nr=null;function iM(){if(nr)return nr;let r=[[-.075,.012,.035],[-.07,.03,.075],[-.045,.037,.1],[0,.039,.1],[.04,.042,.078],[.09,.047,.058],[.135,.046,.048],[.165,.036,.04],[.182,.014,.026]],t=[],e=[],n=16;r.forEach(([i,s,a])=>{for(let o=0;o<n;o+=1){let l=o/n*Math.PI*2,c=Math.cos(l),h=Math.sin(l);t.push(Math.sign(c)*Math.abs(c)**.7*s,(h>0?h**.8*(a-.02)+.02:.02-Math.abs(h)**.35*.02)-eh,i)}});for(let i=0;i+1<r.length;i+=1)for(let s=0;s<n;s+=1){let a=i*n+s,o=i*n+(s+1)%n;e.push(a,o,a+n,o,o+n,a+n)}for(let[i,s]of[[0,1],[r.length-1,0]])for(let a=1;a+1<n;a+=1){let o=i*n;e.push(o,...s?[o+a+1,o+a]:[o+a,o+a+1])}return nr=new ee,nr.setAttribute("position",new Kt(t,3)),nr.setIndex(e),nr.computeVertexNormals(),nr}var Fd=class{constructor(t,e){this.person=t;let n=this.geometry=new ee,i=[];this.pos=new Float32Array(2*ia*Fn*3),n.setAttribute("position",new $t(this.pos,3)),n.setAttribute("normal",new $t(new Float32Array(this.pos.length),3));for(let s=0;s<2;s+=1)for(let a=0;a+1<ia;a+=1)for(let o=0;o<Fn;o+=1){let l=s*ia*Fn,c=l+a*Fn+o,h=l+a*Fn+(o+1)%Fn;i.push(c,h,c+Fn,h,h+Fn,c+Fn)}n.setIndex(i),this.mesh=new Zt(n,new me({color:eM[e]||1052948,roughness:.92,envMapIntensity:1.2,side:Fe})),this.shoes=[1,-1].map(()=>{let s=new Zt(iM(),new me({color:nM[e]||1511437,roughness:.55}));return s.userData.shared=!0,s}),this.group=new fe,this.group.add(this.mesh,...this.shoes),this.group.traverse(s=>{s.isMesh&&(s.castShadow=s.receiveShadow=!0)}),n.boundingSphere=new nn(rn(0,.4,-.95),.85),t.root.add(this.group),this.feet=[1,-1].map(s=>({at:rn(s*.1,eh,-.8),pitch:0,turn:0})),this.rest()}rest(){this.feet.forEach((t,e)=>{let n=e?-1:1;t.at.set(n*.085,eh,-.86),t.turn=n*.12,t.pitch=0}),this.draw()}draw(){this.feet.forEach((t,e)=>{let n=e?-1:1,i=rn(n*.084,.53,-1.04),s=t.at,a=s.clone().sub(i),o=Math.min(a.length(),Ud*2*.999);a.normalize();let l=rn(Math.sin(t.turn)*.5,0,1);l.addScaledVector(a,-l.dot(a)).normalize();let c=i.clone().addScaledVector(a,o/2).addScaledVector(l,Math.sqrt(Math.max(0,Ud*Ud-o*o/4))),h=s.clone().add(rn(0,-.012,0)),u=f=>f<.5?i.clone().lerp(c,f*2):c.clone().lerp(h,f*2-1),d=f=>{let x=Math.max(0,f-.13),m=Math.min(1,f+.13);return f<.02||f>.98?u(f):u(x).add(u(m)).add(u(f)).divideScalar(3).lerp(u(f),Math.abs(f-.5)>.3?1:li((Math.abs(f-.5)-.1)/.2))};for(let f=0;f<ia;f+=1){let g=f/(ia-1),x=d(g),m=d(Math.min(1,g+.04)).sub(d(Math.max(0,g-.04))).normalize(),p=rn(1,0,0).applyAxisAngle(rn(0,1,0),t.turn*g),y=m.clone().cross(p).normalize();p.crossVectors(y,m).normalize();let b=.079-.022*li(g/.5)+.004*Math.sin(Math.max(0,g-.5)*6),w=.09-.03*li(g/.5)+.006*Math.sin(Math.max(0,g-.5)*6);for(let S=0;S<Fn;S+=1){let M=S/Fn*Math.PI*2,_=1+.03*Math.sin(g*34+M*2+e)*li((g-.35)*4)+.018*Math.sin(g*61+M*3),v=(e*ia*Fn+f*Fn+S)*3;this.pos[v]=x.x+p.x*Math.cos(M)*b*_+y.x*Math.sin(M)*w*_,this.pos[v+1]=x.y+p.y*Math.cos(M)*b*_+y.y*Math.sin(M)*w*_,this.pos[v+2]=x.z+p.z*Math.cos(M)*b*_+y.z*Math.sin(M)*w*_}}this.shoes[e].position.copy(s),this.shoes[e].rotation.set(t.pitch,t.turn,0,"YXZ")}),this.geometry.attributes.position.needsUpdate=!0,this.geometry.computeVertexNormals()}};function Op(r,t){let e={},n=rn(0,0,0),i=rn(0,0,0),s=[];r.updateMatrixWorld(!0),r.traverse(a=>{a.isMesh&&/leather|wood/.test(a.userData.kind)&&a.geometry.index&&s.push(a)});for(let[a,,o,l,c]of t){if(a==="dealer")continue;let h=e[a]=new fe,u=Math.sin(c),d=Math.cos(c);h.userData={x:o,z:l,s:u,c:d};for(let f of s){let g=f.geometry,x=g.attributes.position,m=g.index.array,p=[],y=[];for(let S=0;S<m.length;S+=3){i.set(0,0,0);for(let A=0;A<3;A+=1)i.add(n.fromBufferAttribute(x,m[S+A]).applyMatrix4(f.matrixWorld));i.divideScalar(3);let M=i.x-o,_=i.z-l,v=M*d-_*u,E=-(M*u+_*d);(Math.abs(v)<.32&&E>-.33&&E<.45&&i.y>.004&&(i.y<.55||E>-.12)?p:y).push(m[S],m[S+1],m[S+2])}if(!p.length)continue;g.setIndex(y);let b=new ee;for(let[S,M]of Object.entries(g.attributes))b.setAttribute(S,M);b.setIndex(p);let w=new Zt(b,f.material);w.castShadow=w.receiveShadow=!0,w.applyMatrix4(f.matrixWorld),w.frustumCulled=!1,h.add(w)}r.add(h),h.put=(f,g=0)=>{h.userData.back=f,h.userData.turn=g;let x=Math.sin(g),m=Math.cos(g);h.rotation.y=g,h.position.set(o-(o*m+l*x)-u*f,0,l-(-o*x+l*m)-d*f)},h.move=(f,g,x)=>{let m=h.userData.back,p=h.userData.turn;return ge(x,y=>h.put(m+(f-m)*y,p+(g-p)*y))},h.put(0)}return e}var So={p1:[[-1,1.02],[-1.2,1.42],[-1.55,1.85],[-1.75,2.35]],p2:[[-1.83,-.1],[-2.12,.28],[-2.14,1.1],[-1.95,1.8],[-1.8,2.35]],p3:[[-.93,-1],[-1.03,-1.42],[-1.55,-1.68],[-2.06,-1.3],[-2.15,-.5],[-2.14,1],[-1.95,1.8],[-1.8,2.35]]};So.p5=So.p1.map(([r,t])=>[-r,t]);So.p4=So.p2.map(([r,t])=>[-r,t]);var nh=class{constructor(t,e,n){Object.assign(this,{person:t,place:e}),this.legs=new Fd(t,n),this.on=!1}put(t,e,n,i){Object.assign(this,{x:t,z:e,yaw:n,up:i}),this.place.position.set(t+Math.sin(n),i,e+Math.cos(n)),this.place.rotation.y=n,this.place.updateMatrixWorld(!0)}own(t,e,n){return this.person.root.worldToLocal(rn(t,e,n))}foot(t,e,n,i,s=0,a=0){let o=this.legs.feet[t];o.at.copy(this.own(e,eh+s,n)),o.turn=Math.atan2(Math.sin(i-this.yaw),Math.cos(i-this.yaw)),o.pitch=a}arms(t,e=14){for(let[n,i]of[["L",1],["R",-1]]){let s=this.person.hands[n],a=t*i;s.token={},s.fist=0,s.pace=e,s.at.set(i*.235,.515+.03*Math.abs(a),-1+.15*a),s.aim.set(i*.225,.38+.03*Math.abs(a),-.965+.2*a),s.roll=i*80,s.tip=0,s.curl=[28,31,35,40],s.thumb=16,s.spread=.1}}free(t){this.on=t,this.person.afoot=t,t||this.legs.rest()}sit(t){this.free(!1),this.put(t.x,t.z,t.yaw,0),this.place.visible=!0;let e=this.person;for(let n of["L","R"]){let i=e.copy(e.home[n]);Object.assign(e.hands[n],i,{token:{}})}e.lean=0,e.look.set(0,1.15,1)}async rise(t,e,n=!1){let i=this.person,s=Math.sin(t.yaw),a=Math.cos(t.yaw),o=[a,-s];if(this.free(!0),!n)for(let u of["L","R"])i.hands[u].token={};let l=Object.fromEntries(["L","R"].map(u=>[u,i.copy(i.hands[u])])),c=u=>{let d=li((u-.22)/.72),f=Math.sin(Math.min(1,u/.92)*Math.PI)**1.2,g=.05*li(u),x=.14-.05*d;this.put(t.x+s*g,t.z+a*g,t.yaw,Dd*d),i.lean=.42*f;for(let[y,b]of[[0,1],[1,-1]])this.foot(y,t.x+s*x+o[0]*b*.085,t.z+a*x+o[1]*b*.085,t.yaw+b*.12*(1-d));let m=li(u/.2)*(1-li((u-.55)/.35)),p=li((u-.55)/.4);for(let[y,b]of[["L",1],["R",-1]]){let w=i.hands[y],S=n?i.home[y]:l[y],M=Dd*d,_=rn(b*.2,.845-M,-.7-g),v=rn(b*.16,.825-M,-.57-g),E=rn(b*.235,.515,-1),A=rn(b*.225,.38,-.965);w.pace=20,w.fist=0,w.tip=0,w.at.copy(S.at).lerp(_,m).lerp(E,p),w.aim.copy(S.aim).lerp(v,m).lerp(A,p),m>.02&&m<.98&&p<.02&&(w.at.y+=Math.sin(m*Math.PI)*.05),w.roll=S.roll*(1-m)*(1-p)+b*80*p,w.curl=[22,24,28,33],w.thumb=12}i.look.set(0,1.1-.35*f,.4)},h=1.35;if(n){e.move(0,0,h*.95),await ge(h,u=>c(1-u),ie.line),this.sit(t);return}Et(.18).then(()=>e.move(.36,0,.75)),await ge(h,c,ie.line)}way(t,e){let n=Math.sin(e.yaw),i=Math.cos(e.yaw);return new zi([[e.x+n*.05,e.z+i*.05],...So[t]].map(([s,a])=>rn(s,0,a)),!1,"centripetal")}async walk(t,e,n,i,{speed:s=1.12,eyes:a=null,step:o=()=>{}}={}){let l=this.way(t,e),c=i<n,h=Math.abs(i-n),u=this.person,d=rn(0,0,0),f=rn(0,0,0);l.arcLengthDivisions=300;let g=l.getLength(),x=M=>l.getPointAt(Math.min(1,Math.max(0,M/g)),rn(0,0,0)),m=M=>{l.getTangentAt(Math.min(1,Math.max(0,M/g)),f),c&&f.negate();let _=Math.atan2(f.x,f.z),v=li(M/.55);return e.yaw+Math.atan2(Math.sin(_-e.yaw),Math.cos(_-e.yaw))*v},p=M=>n+(c?-M:M),y=M=>Math.min(h,Math.max(0,M)),b=(M,_)=>{let v=y(_*Fp),E=x(p(v)),A=m(p(v)),P=M?-1:1;return{x:E.x+Math.cos(A)*P*.085+Math.sin(A)*.04,z:E.z-Math.sin(A)*P*.085+Math.cos(A)*.04,yaw:A}};this.free(!0);let w=h/s+.35,S=0;await ge(w,M=>{let _=.35/w,v=h*(M<_?M*M/(2*_):M>1-_?1-_-(1-M)**2/(2*_):M-_/2)/(1-_),E=v/Fp,A=x(p(v)),P=m(p(v)),F=Math.min(1,v/.3,(h-v)/.3);this.put(A.x,A.z,P,Dd-.022*F+.016*F*Math.cos(E*Math.PI*2)),Math.floor(E+.55)>S&&(S=Math.floor(E+.55),o(A.x,A.z)),u.lean=.05*F;for(let N of[0,1]){let B=N+2*Math.floor((E-N+1.4)/2),q=E-B,H=b(N,q<-.6?B-2:B),W=b(N,B),O=q<-.6?(q+1.4)/.8:0,V=li(O),J=Math.hypot(W.x-H.x,W.z-H.z),ot=Math.min(1,J/.5);this.foot(N,H.x+(W.x-H.x)*V,H.z+(W.z-H.z)*V,H.yaw+Math.atan2(Math.sin(W.yaw-H.yaw),Math.cos(W.yaw-H.yaw))*V,(.075*Math.sin(O*Math.PI)+(O>0&&O<.4?.03*Math.sin(O/.4*Math.PI):0))*ot,O>0?(O<.5?.55*Math.sin(O/.5*Math.PI):-.28*Math.sin((O-.5)/.5*Math.PI))*ot:0)}this.arms(-Math.cos(E*Math.PI)*F),a&&v>h*.35?u.look.copy(u.root.worldToLocal(d.copy(a))):u.look.set(0,1.08,1.4)},ie.line)}draw(){this.on&&this.legs.draw()}};var Bp={push:{fps:24,first:0,R:{at:[[-.1427,.1051,-.8145],[-.1438,.1015,-.8166],[-.146,.0959,-.8196],[-.1497,.0895,-.8228],[-.1549,.0824,-.826],[-.1611,.0749,-.829],[-.1674,.0671,-.8317],[-.1731,.0597,-.834],[-.1776,.0534,-.8358],[-.1806,.0489,-.8366],[-.1817,.0465,-.8359],[-.1801,.0455,-.8324],[-.175,.0444,-.8246],[-.1663,.0417,-.8113],[-.155,.037,-.7925],[-.1448,.0323,-.7692],[-.1396,.0307,-.7443],[-.138,.0324,-.7203],[-.1359,.036,-.6983],[-.1325,.0406,-.6779],[-.1301,.0461,-.6599],[-.1299,.0519,-.6469],[-.1311,.0572,-.64],[-.1329,.0603,-.6378],[-.134,.0603,-.6368],[-.1328,.0582,-.6318],[-.1306,.0573,-.6198],[-.1288,.0622,-.6043],[-.1249,.0735,-.5908],[-.1199,.0865,-.5795],[-.1174,.0968,-.5719],[-.1181,.1031,-.5708],[-.1216,.1056,-.5783],[-.128,.1028,-.5952],[-.135,.0938,-.6189],[-.1397,.0815,-.6463],[-.1395,.0703,-.6739],[-.1364,.0634,-.6934]],turn:[[.065,-.7424,-.6434,.175],[.057,-.7337,-.6466,.2008],[.046,-.72,-.6511,.2357],[.0358,-.7046,-.6564,.2672],[.0271,-.6893,-.6625,.292],[.0181,-.6751,-.669,.3105],[.0066,-.6628,-.6748,.3245],[-.0082,-.6525,-.6792,.3359],[-.0239,-.6429,-.6829,.3461],[-.0365,-.6329,-.6865,.3562],[-.0434,-.6247,-.6881,.3667],[-.0447,-.6243,-.6835,.3755],[-.0417,-.6369,-.6708,.3777],[-.0355,-.6628,-.6518,.3669],[-.0274,-.6947,-.6326,.3412],[-.022,-.7195,-.6184,.3152],[-.0237,-.7304,-.6085,.3092],[-.0302,-.7305,-.6055,.3143],[-.0368,-.7265,-.6096,.315],[-.0385,-.7214,-.6178,.3106],[-.0335,-.7124,-.631,.3052],[-.0263,-.6976,-.6489,.3026],[-.0219,-.6805,-.6675,.3014],[-.0207,-.6676,-.68,.3024],[-.0249,-.6655,-.6797,.3073],[-.0349,-.6765,-.6662,.3119],[-.0528,-.6916,-.6465,.3177],[-.0793,-.6999,-.6333,.3206],[-.0954,-.7036,-.6362,.3017],[-.0858,-.7045,-.6478,.2771],[-.0563,-.7012,-.6574,.2701],[-.0277,-.6983,-.6615,.2722],[-.0151,-.7026,-.6578,.271],[-.0156,-.7147,-.6457,.2682],[-.0189,-.7329,-.626,.2657],[-.0038,-.7485,-.6065,.2682],[.0208,-.7585,-.5937,.2679],[.0305,-.7639,-.5901,.2594]],digits:[[.768,.696,.001,-.039,-.149,.075,.065,-.022,.135,.238,.116,.243,.361,.214,.279],[.777,.72,.002,-.038,-.161,.065,.075,-.047,.12,.266,.091,.219,.339,.157,.241],[.785,.748,.005,-.041,-.178,.051,.083,-.08,.101,.306,.056,.187,.318,.082,.191],[.778,.755,.014,-.056,-.19,.041,.078,-.107,.085,.342,.025,.161,.327,.025,.152],[.751,.733,.037,-.084,-.19,.039,.058,-.121,.079,.369,.007,.149,.374,-.002,.133],[.707,.687,.075,-.124,-.174,.048,.028,-.123,.081,.389,.002,.151,.444,-.008,.127],[.659,.628,.121,-.168,-.143,.067,-0,-.117,.088,.406,.01,.165,.511,-.009,.123],[.616,.569,.165,-.209,-.102,.091,-.001,-.108,.098,.422,.03,.185,.552,-.014,.114],[.585,.519,.2,-.238,-.059,.115,-.001,-.096,.106,.425,.057,.203,.552,-.013,.105],[.566,.484,.222,-.238,-.026,.135,-.001,-.082,.111,.425,.088,.212,.552,.01,.109],[.557,.468,.231,-.238,-.005,.145,-.001,-.061,.113,.425,.123,.208,.524,.068,.133],[.553,.473,.23,-.238,.012,.143,-.001,-.026,.113,.425,.171,.195,.476,.157,.177],[.545,.497,.223,-.238,.045,.13,.003,.032,.115,.425,.242,.184,.431,.271,.238],[.525,.538,.216,-.227,.119,.115,.031,.123,.128,.409,.336,.183,.394,.397,.311],[.483,.591,.216,-.191,.259,.108,.094,.244,.164,.343,.438,.199,.355,.525,.393],[.418,.646,.226,-.169,.45,.113,.157,.37,.224,.267,.526,.241,.316,.635,.475],[.349,.689,.247,-.187,.633,.115,.164,.458,.287,.221,.577,.316,.307,.712,.536],[.306,.711,.272,-.224,.757,.104,.131,.488,.33,.21,.58,.418,.307,.764,.56],[.304,.726,.291,-.238,.819,.087,.125,.479,.345,.207,.555,.532,.307,.824,.543],[.327,.745,.295,-.238,.833,.077,.157,.458,.331,.199,.537,.645,.307,.906,.509],[.336,.757,.286,-.238,.808,.078,.182,.447,.286,.192,.542,.74,.307,.996,.497],[.315,.759,.267,-.238,.745,.083,.186,.458,.211,.194,.567,.809,.307,1.081,.533],[.286,.767,.236,-.237,.666,.087,.196,.488,.124,.206,.601,.853,.307,1.156,.599],[.258,.789,.211,-.218,.613,.095,.215,.523,.056,.218,.636,.882,.307,1.212,.644],[.233,.812,.22,-.176,.588,.107,.233,.542,.025,.213,.675,.903,.307,1.234,.632],[.243,.796,.235,-.139,.545,.119,.234,.53,.029,.208,.71,.9,.334,1.206,.565],[.293,.714,.227,-.149,.453,.129,.196,.475,.057,.238,.714,.831,.414,1.128,.457],[.341,.616,.205,-.194,.339,.135,.135,.384,.089,.288,.66,.666,.504,1.02,.327],[.376,.565,.182,-.221,.238,.134,.091,.289,.105,.324,.566,.438,.552,.914,.199],[.421,.55,.148,-.209,.158,.133,.069,.229,.103,.335,.482,.229,.552,.829,.097],[.463,.531,.103,-.176,.106,.141,.062,.204,.1,.321,.436,.103,.552,.775,.036],[.479,.509,.063,-.142,.084,.157,.067,.189,.109,.305,.416,.06,.552,.755,.01],[.458,.483,.044,-.12,.076,.174,.077,.172,.135,.318,.415,.06,.552,.76,.004],[.407,.443,.06,-.112,.073,.185,.093,.157,.164,.356,.427,.071,.552,.765,.007],[.363,.41,.1,-.096,.065,.192,.113,.156,.172,.394,.44,.071,.552,.748,.013],[.364,.387,.141,-.053,.056,.199,.132,.18,.15,.414,.449,.055,.552,.704,.017],[.425,.366,.165,-.002,.054,.208,.146,.217,.111,.411,.457,.031,.552,.641,.02],[.501,.36,.171,.006,.055,.211,.153,.244,.082,.403,.465,.015,.552,.589,.023]],grip:[[-.1002,.104,-.6645],[-.0959,.1008,-.6693],[-.0906,.0958,-.6761],[-.0869,.0894,-.6829],[-.0855,.0817,-.6886],[-.0856,.0726,-.6932],[-.0862,.0628,-.6973],[-.0862,.0531,-.7015],[-.0854,.0443,-.7058],[-.0837,.0372,-.7095],[-.081,.033,-.7115],[-.0771,.0323,-.7098],[-.0719,.0335,-.7021],[-.0663,.0332,-.6868],[-.0622,.028,-.664],[-.0594,.0192,-.638],[-.0557,.014,-.6147],[-.0521,.0137,-.5941],[-.0494,.0146,-.5746],[-.0473,.0154,-.5561],[-.0468,.0163,-.5397],[-.0479,.0166,-.5286],[-.0498,.0156,-.5245],[-.0518,.0137,-.5255],[-.0533,.0124,-.5268],[-.0514,.0148,-.5224],[-.0438,.024,-.5093],[-.0349,.039,-.49],[-.0315,.0547,-.4676],[-.032,.0692,-.4475],[-.0339,.0818,-.435],[-.0375,.0905,-.4314],[-.0443,.0954,-.437],[-.0543,.0973,-.4511],[-.0657,.0952,-.4722],[-.0759,.0906,-.4974],[-.0807,.0856,-.5237],[-.0792,.0807,-.5436]]},L:{at:[[.1679,.0805,-.8792],[.1623,.0729,-.8717],[.1541,.0651,-.859],[.1454,.0617,-.8433],[.1377,.061,-.8277],[.1324,.0598,-.8159],[.1284,.0569,-.8091],[.1237,.0534,-.8054],[.1183,.051,-.8015],[.1139,.05,-.7957],[.112,.0493,-.7885],[.1123,.0484,-.7818],[.1147,.0475,-.7763],[.119,.0464,-.7717],[.125,.0456,-.7668],[.1329,.0474,-.7607],[.143,.0534,-.7526],[.154,.0624,-.742],[.1636,.0708,-.7298],[.1705,.0762,-.7171],[.1745,.0784,-.7048],[.1767,.0785,-.6938],[.1777,.0775,-.6848],[.1778,.076,-.6783],[.1768,.074,-.6743],[.1742,.0715,-.6717],[.1702,.0686,-.6675],[.1651,.0666,-.6583],[.1594,.0684,-.6425],[.1535,.0763,-.6213],[.1475,.0888,-.5975],[.1419,.1018,-.5757],[.1369,.112,-.5632],[.1332,.1177,-.5688],[.1311,.1175,-.5967],[.1311,.1101,-.6436],[.1325,.0981,-.6968],[.134,.0886,-.7341]],turn:[[-.0273,.7868,.5523,.274],[-.0448,.7918,.5547,.2518],[-.0621,.7888,.5656,.2326],[-.0565,.77,.5887,.2395],[-.0282,.742,.6152,.2651],[.0019,.7171,.6339,.2896],[.0167,.7028,.6434,.303],[.0104,.701,.6471,.2997],[-.0174,.7085,.6459,.2838],[-.0602,.7188,.639,.2672],[-.0987,.7285,.629,.253],[-.1177,.7365,.6206,.2421],[-.1129,.7404,.6183,.2383],[-.0817,.7372,.6251,.2431],[-.0304,.7244,.6406,.2528],[.0156,.7018,.6623,.2617],[.0295,.675,.6874,.2663],[.007,.6506,.7115,.2652],[-.0374,.6325,.7296,.2575],[-.0865,.6226,.7386,.2436],[-.1301,.6209,.7392,.2261],[-.1638,.6239,.7349,.2093],[-.1851,.6279,.7299,.1969],[-.1919,.633,.725,.1918],[-.1823,.6404,.72,.1953],[-.1551,.6512,.7143,.2041],[-.1119,.6671,.7064,.2087],[-.0594,.6862,.6964,.2016],[-.0111,.7008,.6878,.189],[.0211,.7042,.6846,.187],[.0338,.6985,.6861,.2006],[.0286,.6922,.6865,.2208],[.0163,.6918,.6815,.2382],[.0126,.6956,.6743,.2476],[.0211,.6999,.6681,.2515],[.0315,.7043,.6618,.2551],[.0319,.7092,.6548,.2595],[.0248,.7128,.6499,.2627]],digits:[[.603,.572,.101,.006,-.179,.412,.226,.044,.353,.382,.444,.115,.514,.782,.014],[.49,.543,.154,-.009,-.153,.374,.225,.032,.341,.336,.379,.116,.474,.705,.017],[.364,.506,.2,-.045,-.116,.312,.208,.015,.307,.285,.291,.105,.441,.589,.018],[.322,.477,.185,-.098,-.085,.243,.163,.001,.252,.268,.228,.077,.455,.482,.015],[.358,.459,.12,-.135,-.059,.182,.102,-.003,.19,.279,.205,.045,.505,.409,.011],[.388,.437,.06,-.127,-.019,.142,.051,.013,.143,.29,.215,.02,.547,.376,.006],[.375,.393,.038,-.089,.037,.125,.036,.048,.123,.297,.245,.01,.552,.385,.003],[.347,.335,.052,-.074,.086,.128,.06,.081,.132,.321,.289,.015,.552,.44,.002],[.343,.29,.084,-.111,.11,.148,.094,.09,.167,.364,.344,.037,.552,.541,.002],[.374,.273,.118,-.178,.109,.183,.104,.071,.218,.406,.403,.072,.552,.665,.006],[.432,.279,.135,-.235,.089,.223,.095,.049,.268,.425,.454,.109,.552,.779,.015],[.511,.304,.128,-.238,.065,.254,.089,.046,.297,.425,.491,.131,.552,.852,.027],[.601,.348,.099,-.238,.045,.271,.086,.066,.298,.425,.509,.131,.552,.861,.038],[.685,.405,.068,-.223,.029,.27,.075,.093,.27,.4,.501,.11,.552,.807,.042],[.743,.462,.056,-.155,.012,.26,.049,.11,.224,.357,.47,.083,.529,.714,.038],[.764,.506,.071,-.077,-.008,.243,.016,.108,.173,.324,.43,.066,.497,.622,.032],[.749,.526,.104,-.032,-.031,.221,-.001,.091,.132,.329,.402,.064,.488,.565,.033],[.71,.528,.143,-.038,-.054,.191,-.001,.066,.11,.369,.394,.075,.511,.56,.043],[.657,.516,.179,-.085,-.077,.155,-.001,.041,.108,.414,.403,.089,.546,.598,.059],[.598,.497,.207,-.146,-.097,.116,.032,.021,.122,.425,.423,.103,.552,.66,.072],[.539,.472,.225,-.203,-.112,.082,.078,.008,.144,.425,.447,.116,.552,.727,.078],[.482,.446,.231,-.238,-.117,.058,.119,-0,.168,.425,.469,.129,.552,.785,.08],[.431,.421,.226,-.238,-.11,.047,.139,-.003,.187,.425,.486,.142,.552,.826,.08],[.387,.398,.209,-.238,-.089,.052,.129,.002,.198,.425,.495,.158,.552,.842,.081],[.352,.38,.184,-.238,-.054,.07,.095,.017,.2,.425,.493,.177,.552,.831,.085],[.328,.37,.155,-.217,-.007,.096,.057,.045,.192,.425,.476,.193,.552,.79,.091],[.314,.369,.126,-.183,.053,.121,.048,.088,.176,.425,.439,.196,.552,.716,.094],[.311,.378,.103,-.156,.123,.134,.083,.144,.15,.425,.383,.176,.552,.616,.088],[.318,.394,.084,-.145,.194,.13,.141,.197,.116,.388,.321,.135,.552,.508,.07],[.335,.412,.068,-.143,.251,.109,.179,.228,.079,.343,.267,.085,.534,.418,.045],[.367,.428,.052,-.143,.272,.081,.176,.225,.045,.307,.229,.041,.511,.363,.022],[.425,.444,.039,-.142,.249,.054,.146,.202,.025,.299,.213,.015,.513,.338,.008],[.516,.459,.03,-.127,.202,.036,.121,.179,.019,.326,.216,.004,.539,.328,.002],[.615,.461,.02,-.089,.158,.031,.124,.163,.022,.371,.222,.001,.552,.318,.001],[.663,.443,.012,-.049,.128,.036,.144,.154,.024,.409,.219,0,.552,.3,.002],[.632,.415,.01,-.03,.11,.047,.161,.155,.022,.424,.212,0,.552,.279,.005],[.559,.395,.011,-.033,.107,.064,.168,.161,.022,.419,.21,0,.552,.265,.012],[.506,.387,.011,-.04,.113,.079,.168,.168,.024,.411,.212,0,.552,.261,.018]],grip:[[.0967,.1031,-.7434],[.0962,.0973,-.7309],[.092,.0894,-.7129],[.0817,.0828,-.6955],[.0691,.0773,-.6811],[.0598,.0718,-.6705],[.0542,.0656,-.6634],[.0506,.0589,-.6585],[.0456,.0532,-.655],[.0374,.0501,-.6523],[.0302,.0487,-.6493],[.0276,.0473,-.646],[.0295,.0456,-.6429],[.0357,.0435,-.6388],[.0454,.0407,-.6321],[.0569,.0376,-.6238],[.0676,.035,-.6156],[.0763,.033,-.6079],[.0832,.0309,-.5994],[.0887,.0282,-.5893],[.0934,.0256,-.5777],[.0971,.0236,-.5659],[.0994,.0222,-.5557],[.0998,.022,-.5481],[.0981,.0234,-.5429],[.0959,.0262,-.5381],[.0968,.0305,-.5293],[.103,.0362,-.513],[.1102,.044,-.4904],[.1106,.0556,-.4655],[.1021,.0707,-.4418],[.0886,.0863,-.4229],[.0755,.0997,-.415],[.0684,.109,-.4241],[.0683,.1124,-.4524],[.0716,.1086,-.4968],[.074,.0994,-.5476],[.0741,.0914,-.5841]]}},deal:{fps:24,first:20,R:{at:[[-.1702,.0945,-.6435],[-.1548,.0912,-.6617],[-.1392,.0879,-.68],[-.1287,.0862,-.6862],[-.1223,.0861,-.6798],[-.1173,.0854,-.6632],[-.1128,.083,-.6368],[-.1093,.0839,-.599],[-.1067,.0886,-.5499],[-.1022,.0908,-.4974],[-.0971,.0901,-.4525],[-.094,.0883,-.424],[-.0936,.086,-.4141],[-.096,.0849,-.42],[-.1005,.0853,-.4377],[-.105,.0885,-.4627],[-.1071,.0949,-.4917],[-.105,.1,-.5255],[-.098,.1,-.5651],[-.0876,.0988,-.6078],[-.0786,.0986,-.6453],[-.0738,.0992,-.6702],[-.0693,.0999,-.6827],[-.0602,.1016,-.6868],[-.0462,.102,-.686],[-.0347,.102,-.6841]],turn:[[.3383,-.274,-.7783,.4524],[.344,-.2555,-.7819,.4528],[.346,-.262,-.7842,.4435],[.3426,-.2759,-.7869,.4328],[.3447,-.2762,-.7892,.4268],[.3572,-.2814,-.7829,.4246],[.3625,-.3251,-.7662,.4193],[.3397,-.4143,-.7481,.3914],[.2769,-.5146,-.7397,.3338],[.2149,-.5888,-.7364,.2545],[.1692,-.6314,-.7341,.1839],[.1373,-.6488,-.7342,.1452],[.1204,-.6475,-.7408,.1326],[.1177,-.6426,-.7442,.1394],[.1264,-.6385,-.7428,.1571],[.145,-.6271,-.7389,.1994],[.1688,-.5992,-.7326,.2752],[.1842,-.553,-.7316,.3536],[.1912,-.4936,-.7481,.4001],[.2105,-.4293,-.777,.4095],[.2148,-.3839,-.8013,.4054],[.2132,-.3599,-.8124,.4063],[.2139,-.3548,-.8141,.4069],[.204,-.371,-.8148,.396],[.1701,-.4026,-.8119,.387],[.1322,-.4256,-.8031,.3954]],digits:[[.07,1.08,.108,.006,.597,.299,.1,.629,.782,.181,.813,.68,.307,1.27,.242],[.071,1.058,.257,.006,.582,.426,.152,.708,.803,.181,.848,.715,.307,1.296,.284],[.07,1.001,.396,.006,.57,.552,.212,.811,.865,.181,.914,.791,.307,1.332,.357],[.07,.935,.441,.006,.565,.612,.243,.882,.93,.181,.974,.858,.307,1.348,.432],[.07,.879,.423,.006,.571,.634,.243,.926,.951,.181,1.014,.861,.307,1.335,.467],[.072,.809,.359,.006,.606,.655,.221,.963,.903,.181,1.052,.792,.307,1.314,.445],[.075,.704,.239,.006,.669,.645,.139,1.004,.802,.181,1.107,.675,.307,1.327,.397],[.076,.578,.112,.006,.756,.577,.044,1.035,.696,.181,1.17,.55,.307,1.35,.342],[.083,.465,.046,.006,.898,.506,-.001,1.038,.675,.181,1.226,.474,.307,1.353,.292],[.095,.381,.045,.006,1.087,.488,-.001,1.002,.777,.181,1.27,.461,.307,1.338,.251],[.106,.329,.083,.006,1.252,.507,.007,.913,.938,.199,1.302,.492,.329,1.317,.219],[.108,.311,.137,.006,1.337,.517,.016,.751,1.082,.216,1.322,.544,.357,1.297,.196],[.102,.332,.189,.006,1.355,.49,.032,.522,1.201,.228,1.327,.596,.386,1.283,.183],[.091,.396,.225,.006,1.343,.431,.038,.293,1.318,.233,1.311,.629,.415,1.276,.179],[.083,.501,.237,.006,1.312,.348,.011,.143,1.409,.229,1.271,.635,.443,1.277,.187],[.09,.634,.223,.006,1.264,.255,-.001,.11,1.39,.218,1.211,.622,.465,1.286,.211],[.12,.774,.189,.006,1.194,.175,-.001,.196,1.221,.202,1.144,.612,.476,1.3,.258],[.184,.903,.137,.006,1.089,.147,-.001,.378,1.001,.186,1.085,.632,.468,1.32,.34],[.287,1.001,.074,.006,.944,.212,.003,.598,.867,.181,1.049,.709,.437,1.34,.467],[.392,1.057,.028,.006,.786,.388,.081,.787,.875,.181,1.053,.86,.384,1.355,.647],[.412,1.075,.07,.006,.686,.668,.154,.935,.989,.181,1.092,1.054,.325,1.36,.86],[.321,1.075,.244,.006,.683,.975,.2,1.044,1.139,.181,1.122,1.206,.307,1.357,1.032],[.229,1.065,.46,.006,.735,1.154,.211,1.087,1.237,.181,1.123,1.279,.307,1.348,1.115],[.242,1.019,.598,.006,.767,1.07,.193,1.101,1.275,.181,1.121,1.313,.307,1.346,1.153],[.342,.945,.673,.006,.818,.831,.159,1.04,1.214,.181,1.108,1.335,.314,1.355,1.177],[.426,.893,.739,.006,.943,.701,.123,.893,1.067,.194,1.071,1.339,.369,1.361,1.179]],grip:[[-.0424,.0525,-.5954],[-.0293,.0458,-.6202],[-.0189,.0371,-.6384],[-.0118,.0315,-.6416],[-.0058,.03,-.6332],[-.0016,.0316,-.6117],[-9e-4,.0346,-.5707],[-.0076,.0395,-.5117],[-.0188,.0446,-.4487],[-.0309,.0437,-.3914],[-.0405,.0399,-.3465],[-.0456,.0353,-.3194],[-.0478,.0277,-.3111],[-.0487,.0218,-.3182],[-.0487,.0189,-.3363],[-.0419,.0223,-.3632],[-.0243,.0356,-.3989],[-.0017,.0501,-.4453],[.0192,.055,-.5012],[.0351,.0539,-.558],[.0421,.0505,-.6089],[.0376,.0476,-.6439],[.0305,.0458,-.6595],[.0361,.042,-.6591],[.0539,.0366,-.6513],[.0661,.0381,-.651]]}},rake:{fps:24,first:0,R:{at:[[-.1137,.0719,-.3596],[-.1152,.0694,-.3619],[-.1169,.0657,-.3653],[-.1173,.0621,-.37],[-.1163,.0593,-.3764],[-.1161,.0577,-.383],[-.1177,.0571,-.3884],[-.1201,.0571,-.3927],[-.1218,.0574,-.3993],[-.1223,.0576,-.4104],[-.1212,.057,-.4245],[-.1191,.0558,-.4396],[-.1174,.0549,-.4547],[-.1167,.055,-.4696],[-.116,.0546,-.4846],[-.1149,.053,-.501],[-.1134,.0501,-.5196],[-.1118,.0464,-.5393],[-.1105,.0433,-.5582],[-.1098,.0414,-.5754],[-.1088,.04,-.5908],[-.1071,.0381,-.6047],[-.1054,.0359,-.6171],[-.1039,.0339,-.6278],[-.1026,.0323,-.6367],[-.1018,.0309,-.6437],[-.1016,.0301,-.6485],[-.1025,.03,-.6509],[-.1038,.0306,-.6507],[-.1056,.0317,-.6489],[-.1078,.0334,-.6462],[-.1102,.0354,-.6432],[-.1123,.0374,-.6401],[-.1141,.0391,-.6373],[-.1151,.0395,-.6352],[-.115,.038,-.6348],[-.114,.0361,-.636],[-.1128,.035,-.6385],[-.1116,.0351,-.6422],[-.111,.0355,-.6473],[-.1116,.0362,-.6533],[-.1147,.0377,-.6599],[-.1212,.0411,-.6667],[-.1303,.0463,-.6748],[-.1404,.0521,-.6865],[-.1519,.0575,-.7026],[-.1657,.0625,-.7226],[-.1811,.0671,-.7458],[-.1966,.0709,-.7734],[-.2114,.0724,-.8064],[-.2246,.0712,-.844],[-.2371,.0687,-.8831],[-.2514,.067,-.9199]],turn:[[.2587,-.6192,-.5649,.4801],[.2273,-.603,-.575,.5041],[.183,-.5791,-.5878,.5344],[.1485,-.5591,-.5978,.5549],[.1353,-.5484,-.6039,.5625],[.1336,-.5397,-.608,.5668],[.1315,-.5281,-.6134,.5724],[.1262,-.5155,-.6212,.5765],[.1207,-.5054,-.6298,.5774],[.1167,-.5008,-.6359,.5755],[.1177,-.5048,-.6375,.5701],[.1248,-.5124,-.6356,.5638],[.1333,-.5164,-.6348,.5591],[.1378,-.5153,-.6385,.5548],[.1402,-.5131,-.6428,.5513],[.1422,-.5152,-.643,.5485],[.1452,-.524,-.6364,.5471],[.1496,-.5351,-.6259,.5473],[.1565,-.54,-.6198,.5475],[.1677,-.5369,-.6189,.5482],[.1798,-.534,-.6178,.5485],[.1891,-.5368,-.6127,.5483],[.1932,-.5426,-.6056,.549],[.1935,-.5479,-.6003,.5495],[.1935,-.5517,-.5968,.5495],[.1937,-.5551,-.5935,.5496],[.1919,-.5586,-.5914,.549],[.1852,-.5605,-.5917,.549],[.1736,-.5594,-.5942,.5512],[.163,-.5542,-.5987,.5548],[.1572,-.5449,-.6048,.5591],[.1579,-.5325,-.6112,.5638],[.165,-.5187,-.6172,.5682],[.174,-.5069,-.6219,.571],[.1805,-.5028,-.6215,.573],[.1812,-.5098,-.615,.5736],[.1746,-.5242,-.6069,.5713],[.1638,-.5397,-.6016,.5656],[.1555,-.5551,-.5981,.5568],[.1546,-.5692,-.5936,.5475],[.1614,-.5795,-.5884,.5402],[.1718,-.5876,-.5851,.5318],[.1795,-.5933,-.5865,.5213],[.1851,-.5956,-.5907,.512],[.1918,-.5986,-.5938,.5023],[.1982,-.6055,-.5947,.4903],[.1998,-.6117,-.5982,.4776],[.1983,-.6117,-.607,.467],[.194,-.6096,-.6186,.4561],[.1821,-.614,-.6286,.4412],[.1657,-.6275,-.6344,.4199],[.1518,-.6409,-.6398,.396],[.1399,-.6466,-.6512,.3718]],digits:[[.364,.033,.334,.004,1.191,.547,.052,1.001,.067,.278,1.25,.04,.321,1.268,.033],[.417,.038,.412,.006,1.212,.52,.081,1.039,.147,.321,1.232,.087,.309,1.265,.03],[.495,.042,.525,.006,1.24,.484,.123,1.088,.287,.379,1.197,.173,.307,1.252,.031],[.564,.038,.627,.006,1.264,.46,.157,1.118,.447,.421,1.155,.282,.307,1.228,.045],[.604,.019,.697,.006,1.284,.446,.17,1.11,.582,.425,1.119,.38,.307,1.205,.074],[.618,.003,.739,.006,1.294,.429,.168,1.064,.672,.416,1.095,.445,.307,1.194,.108],[.622,.008,.761,.006,1.286,.408,.154,.995,.733,.384,1.075,.471,.307,1.183,.125],[.628,.025,.766,.006,1.259,.388,.125,.907,.775,.341,1.054,.463,.307,1.155,.113],[.628,.043,.759,.006,1.23,.367,.09,.817,.809,.287,1.035,.439,.307,1.117,.085],[.619,.057,.747,.006,1.22,.35,.067,.746,.846,.236,1.029,.425,.307,1.09,.065],[.604,.067,.734,.006,1.24,.34,.059,.706,.884,.207,1.035,.426,.307,1.082,.058],[.59,.072,.722,.006,1.27,.334,.059,.693,.905,.197,1.043,.429,.307,1.09,.057],[.578,.074,.71,.006,1.285,.326,.063,.698,.898,.192,1.046,.428,.307,1.112,.061],[.572,.074,.704,.006,1.283,.324,.066,.716,.872,.191,1.044,.433,.307,1.141,.065],[.574,.07,.704,.006,1.275,.335,.068,.747,.851,.197,1.042,.451,.307,1.167,.068],[.578,.068,.71,.006,1.28,.355,.073,.784,.846,.209,1.043,.476,.307,1.187,.066],[.575,.07,.715,.006,1.297,.374,.084,.82,.848,.217,1.053,.495,.307,1.204,.063],[.566,.076,.716,.006,1.311,.394,.098,.856,.844,.213,1.071,.501,.307,1.221,.062],[.559,.083,.71,.006,1.313,.425,.102,.893,.825,.201,1.089,.49,.307,1.232,.06],[.555,.098,.695,.006,1.301,.467,.091,.932,.794,.19,1.102,.468,.307,1.235,.055],[.552,.122,.677,.006,1.284,.508,.079,.968,.761,.183,1.115,.446,.307,1.236,.047],[.545,.149,.661,.006,1.272,.539,.078,.997,.74,.182,1.127,.431,.307,1.244,.04],[.535,.168,.652,.006,1.272,.553,.087,1.014,.736,.185,1.139,.429,.307,1.262,.036],[.527,.172,.65,.006,1.281,.55,.1,1.021,.749,.19,1.149,.442,.307,1.284,.037],[.525,.165,.654,.006,1.29,.545,.116,1.018,.768,.193,1.156,.461,.307,1.301,.041],[.526,.156,.663,.006,1.297,.543,.136,1.006,.784,.194,1.156,.476,.307,1.311,.049],[.525,.15,.673,.006,1.301,.538,.159,.987,.796,.198,1.149,.487,.307,1.314,.057],[.517,.149,.679,.006,1.309,.516,.183,.965,.809,.206,1.14,.501,.307,1.309,.064],[.499,.153,.678,.006,1.322,.476,.203,.942,.824,.212,1.128,.517,.307,1.298,.07],[.477,.164,.666,.006,1.336,.432,.211,.913,.837,.211,1.113,.525,.307,1.28,.072],[.457,.178,.647,.006,1.341,.392,.201,.872,.842,.204,1.097,.518,.307,1.26,.069],[.44,.188,.626,.006,1.331,.355,.174,.824,.841,.194,1.082,.502,.307,1.244,.064],[.427,.193,.613,.006,1.307,.323,.137,.783,.839,.188,1.07,.48,.307,1.231,.059],[.419,.204,.609,.006,1.287,.302,.105,.755,.836,.195,1.063,.456,.307,1.223,.055],[.413,.227,.61,.006,1.286,.296,.091,.746,.837,.212,1.064,.435,.307,1.218,.054],[.399,.27,.606,.006,1.309,.304,.098,.748,.849,.231,1.075,.421,.307,1.217,.057],[.374,.328,.59,.006,1.336,.32,.118,.755,.871,.244,1.096,.413,.307,1.217,.061],[.344,.384,.563,.006,1.35,.345,.135,.765,.889,.252,1.123,.403,.307,1.218,.063],[.32,.418,.529,.006,1.347,.378,.137,.784,.883,.258,1.154,.385,.307,1.219,.059],[.297,.423,.488,.006,1.335,.408,.118,.817,.833,.264,1.184,.352,.307,1.22,.052],[.27,.416,.441,.006,1.319,.414,.08,.861,.723,.271,1.209,.31,.345,1.217,.045],[.254,.413,.399,.006,1.304,.393,.037,.911,.562,.276,1.23,.276,.401,1.211,.043],[.273,.417,.371,.006,1.294,.367,.004,.962,.392,.276,1.253,.261,.446,1.211,.05],[.308,.424,.359,.006,1.293,.358,-.001,1.01,.262,.272,1.275,.26,.465,1.231,.063],[.323,.434,.354,.006,1.295,.378,-.001,1.044,.192,.266,1.29,.265,.465,1.264,.076],[.31,.46,.345,.006,1.295,.418,-.001,1.059,.173,.259,1.296,.276,.464,1.29,.086],[.295,.506,.34,.006,1.284,.461,-.001,1.057,.187,.251,1.29,.297,.472,1.301,.095],[.294,.555,.344,.006,1.257,.495,-.001,1.042,.219,.247,1.271,.319,.493,1.302,.103],[.305,.587,.349,.006,1.216,.531,-.001,1.02,.258,.248,1.245,.341,.518,1.299,.111],[.309,.593,.347,.006,1.16,.574,-.001,.996,.295,.25,1.22,.366,.537,1.298,.119],[.301,.585,.344,.006,1.085,.611,-.001,.965,.32,.246,1.198,.388,.542,1.302,.132],[.292,.582,.353,.006,.984,.61,.003,.923,.326,.233,1.17,.385,.538,1.306,.148],[.297,.59,.372,.006,.875,.552,.016,.88,.314,.214,1.123,.343,.535,1.29,.158]],grip:[[-.0174,.1304,-.2708],[-.0087,.1267,-.2901],[-5e-4,.1208,-.319],[.0023,.1151,-.346],[.0021,.1111,-.3631],[.0019,.108,-.3725],[.0015,.1048,-.3786],[.0019,.1021,-.3822],[.0032,.0999,-.3867],[.0038,.0974,-.396],[.0033,.0951,-.408],[.0029,.0935,-.4203],[.0036,.0923,-.433],[.0048,.0909,-.4469],[.0052,.0895,-.4629],[.0048,.088,-.4809],[.004,.0859,-.4997],[.0036,.0839,-.5187],[.0037,.082,-.5375],[.0043,.0804,-.5551],[.0053,.0789,-.5705],[.0062,.0772,-.5835],[.0067,.0755,-.5953],[.007,.0744,-.606],[.007,.0738,-.6149],[.0072,.0734,-.6211],[.0072,.0729,-.6245],[.0068,.0719,-.6264],[.0064,.0704,-.6275],[.0063,.0691,-.6269],[.0066,.0685,-.6244],[.0072,.0687,-.6205],[.0074,.0691,-.6165],[.0072,.069,-.6128],[.0065,.068,-.6102],[.0052,.0653,-.6091],[.0038,.0608,-.61],[.0029,.0565,-.612],[.0022,.0551,-.6145],[.0019,.0568,-.6169],[.0021,.0597,-.6175],[.0011,.0629,-.6156],[-.0038,.0679,-.6138],[-.0125,.0744,-.6163],[-.0242,.0793,-.6244],[-.0387,.0812,-.6377],[-.0552,.08,-.6561],[-.0721,.0773,-.6794],[-.0887,.075,-.7077],[-.1054,.0724,-.7408],[-.1223,.0676,-.7756],[-.1396,.0602,-.8088],[-.1584,.0507,-.8395]]}},peek:{fps:24,first:0,R:{at:[[-.1354,.0824,.5317],[-.1327,.0688,.5445],[-.1287,.049,.5634],[-.1246,.0305,.5813],[-.1212,.018,.5935],[-.1193,.013,.5993],[-.1184,.0142,.6003],[-.1169,.0197,.597],[-.1136,.0268,.5908],[-.1088,.0324,.5836],[-.1044,.0345,.5767],[-.1013,.0339,.5716],[-.0988,.0317,.5695],[-.097,.0284,.57],[-.0959,.0236,.5726],[-.0952,.0178,.5769],[-.0941,.0123,.5824],[-.0924,.0088,.5881],[-.0899,.0084,.5935],[-.0875,.0112,.5976],[-.0862,.0162,.5988],[-.0864,.0217,.5981],[-.0875,.0256,.5983],[-.0888,.027,.6016],[-.0894,.0259,.6073],[-.0885,.0235,.6131],[-.0863,.0216,.6165],[-.0843,.0215,.6163],[-.0841,.0234,.6116],[-.0853,.0272,.6044],[-.0867,.0328,.5981],[-.0876,.0384,.5941],[-.088,.0428,.593],[-.0874,.045,.5942],[-.0864,.0447,.596],[-.0864,.0435,.5976],[-.0873,.0425,.5985],[-.0884,.0417,.599],[-.0896,.0409,.5994],[-.0904,.0402,.6004],[-.0906,.0397,.6015]],turn:[[-.0507,-.8339,-.5198,.1783],[-.0593,-.8297,-.5227,.1868],[-.0753,-.8223,-.5263,.203],[-.095,-.8143,-.5281,.2214],[-.1128,-.809,-.5264,.2358],[-.1262,-.8039,-.5246,.2502],[-.1381,-.7953,-.5263,.2672],[-.1487,-.7847,-.5361,.2735],[-.159,-.7752,-.5514,.264],[-.1679,-.7709,-.5623,.2477],[-.1742,-.7729,-.5635,.234],[-.1804,-.778,-.5574,.2269],[-.1852,-.7835,-.5496,.2229],[-.1878,-.79,-.5395,.2226],[-.1903,-.7996,-.5229,.2256],[-.1948,-.8122,-.5003,.2283],[-.2055,-.8235,-.4772,.2279],[-.2223,-.8303,-.4606,.2215],[-.2327,-.8337,-.4525,.2144],[-.221,-.8338,-.4573,.2165],[-.1857,-.8278,-.4771,.2293],[-.1447,-.8173,-.5007,.2456],[-.1138,-.8086,-.5176,.2555],[-.0947,-.8072,-.5219,.259],[-.0802,-.8143,-.5108,.2638],[-.0642,-.8264,-.4874,.2744],[-.0452,-.8382,-.4639,.2832],[-.0317,-.8488,-.446,.2821],[-.0301,-.86,-.4275,.277],[-.0347,-.8698,-.4026,.2832],[-.0356,-.8739,-.3771,.3047],[-.0214,-.8721,-.3646,.3256],[.0122,-.8641,-.3676,.3435],[.0589,-.8487,-.3769,.3662],[.1034,-.832,-.3837,.3872],[.1265,-.8204,-.3833,.405],[.128,-.8117,-.3781,.4263],[.1261,-.8009,-.37,.4536],[.1296,-.7903,-.3634,.476],[.1348,-.7854,-.3584,.4863],[.1377,-.7854,-.3547,.4882]],digits:[[.648,.751,.222,-.176,.391,.756,.06,.551,.753,.343,.552,.733,.389,.709,.637],[.683,.749,.193,-.187,.353,.728,.039,.518,.732,.347,.505,.725,.426,.674,.637],[.725,.741,.155,-.193,.31,.674,.017,.484,.69,.343,.453,.697,.464,.613,.623],[.752,.718,.128,-.184,.292,.611,.009,.471,.632,.324,.43,.642,.482,.546,.589],[.757,.687,.119,-.161,.31,.566,.018,.483,.58,.303,.444,.572,.475,.502,.541],[.744,.668,.123,-.116,.356,.564,.048,.513,.559,.287,.49,.515,.438,.503,.493],[.722,.668,.134,-.064,.417,.611,.087,.551,.578,.276,.548,.489,.38,.542,.455],[.701,.67,.149,-.034,.477,.685,.111,.586,.617,.269,.598,.492,.339,.589,.436],[.681,.662,.17,-.038,.521,.75,.109,.612,.651,.261,.63,.508,.334,.613,.437],[.658,.647,.196,-.062,.538,.783,.092,.626,.667,.249,.641,.52,.349,.604,.449],[.63,.627,.224,-.084,.539,.787,.075,.63,.668,.237,.64,.525,.362,.577,.466],[.603,.608,.25,-.096,.542,.789,.065,.634,.664,.231,.641,.531,.363,.561,.485],[.586,.594,.272,-.102,.562,.804,.064,.644,.665,.237,.651,.544,.353,.58,.507],[.583,.588,.291,-.111,.595,.828,.065,.655,.67,.249,.668,.563,.339,.625,.528],[.594,.587,.313,-.124,.629,.846,.062,.657,.671,.262,.687,.581,.326,.682,.547],[.609,.578,.343,-.139,.653,.847,.051,.645,.669,.272,.708,.598,.319,.748,.572],[.608,.541,.381,-.152,.668,.84,.035,.643,.682,.275,.74,.618,.321,.822,.611],[.58,.479,.421,-.166,.677,.836,.023,.675,.724,.274,.788,.645,.329,.89,.654],[.537,.415,.44,-.185,.666,.834,.019,.733,.779,.273,.847,.677,.34,.944,.692],[.5,.369,.423,-.207,.622,.821,.014,.791,.823,.273,.914,.707,.35,.996,.731],[.476,.334,.377,-.225,.551,.79,.004,.838,.841,.271,.979,.726,.353,1.045,.77],[.454,.301,.331,-.238,.472,.746,-.001,.866,.838,.271,1.02,.728,.354,1.068,.799],[.423,.274,.309,-.238,.402,.696,-.001,.87,.824,.275,1.023,.719,.352,1.053,.81],[.371,.26,.326,-.238,.341,.648,-.001,.842,.805,.28,.997,.717,.343,1.015,.805],[.293,.269,.383,-.237,.287,.606,-.001,.78,.782,.279,.956,.736,.324,.981,.796],[.222,.3,.453,-.206,.251,.584,.001,.688,.754,.272,.92,.775,.307,.967,.792],[.205,.343,.504,-.174,.24,.591,.001,.593,.733,.263,.892,.816,.307,.972,.793],[.254,.397,.534,-.147,.248,.624,.004,.527,.733,.258,.863,.839,.307,.98,.788],[.338,.469,.57,-.12,.263,.672,.014,.494,.75,.256,.82,.832,.307,.976,.768],[.408,.546,.623,-.096,.283,.725,.026,.484,.771,.252,.764,.803,.315,.957,.73],[.437,.604,.676,-.088,.306,.773,.038,.494,.791,.252,.71,.768,.325,.928,.681],[.439,.63,.705,-.103,.311,.797,.053,.515,.8,.274,.681,.743,.329,.903,.628],[.442,.628,.699,-.133,.28,.782,.08,.539,.791,.32,.682,.723,.328,.888,.577],[.463,.616,.663,-.159,.23,.736,.118,.562,.764,.373,.693,.696,.323,.88,.531],[.497,.61,.605,-.174,.212,.689,.147,.582,.731,.407,.7,.667,.318,.87,.497],[.521,.618,.538,-.186,.269,.665,.147,.604,.707,.407,.704,.657,.313,.851,.481],[.519,.634,.479,-.2,.377,.659,.123,.631,.702,.377,.709,.671,.308,.822,.482],[.502,.653,.436,-.211,.472,.651,.093,.649,.706,.34,.714,.694,.307,.794,.495],[.487,.671,.409,-.217,.524,.639,.07,.651,.709,.312,.714,.71,.307,.771,.513],[.486,.682,.389,-.22,.541,.631,.056,.644,.712,.299,.706,.719,.307,.753,.527],[.49,.685,.378,-.221,.544,.627,.051,.637,.714,.296,.697,.723,.307,.742,.535]],grip:[[-.0477,.081,.6453],[-.0395,.0678,.6549],[-.0272,.0487,.6687],[-.015,.0311,.6809],[-.0062,.0195,.6885],[-.0017,.0134,.6904],[0,.0101,.6865],[2e-4,.008,.6792],[6e-4,.0068,.6719],[.0022,.0069,.6667],[.0044,.008,.6633],[.0063,.0088,.6609],[.0073,.008,.6596],[.008,.0064,.6594],[.0089,.0048,.6606],[.0102,.0039,.6639],[.0122,.0039,.6688],[.0139,.0049,.6747],[.0158,.0084,.6814],[.0186,.0155,.6875],[.0214,.0256,.6918],[.0224,.0362,.6945],[.0208,.0447,.6988],[.0167,.051,.7066],[.01,.0566,.7168],[.0034,.0623,.7253],[0,.067,.7295],[-6e-4,.0698,.7288],[-5e-4,.0721,.7219],[-.0011,.0767,.7101],[-.0019,.0843,.6976],[-.0038,.0929,.6905],[-.0064,.1018,.6904],[-.0083,.1105,.6938],[-.009,.116,.6972],[-.0074,.1168,.697],[-.0034,.1151,.6925],[1e-4,.1148,.6866],[.0011,.1157,.6828],[6e-4,.1169,.6818],[2e-4,.118,.6822]]}}};var ir=(r=0,t=0,e=0)=>new I(r,t,e),Od=ir(0,1,0),rM=r=>{let t=Math.min(1,Math.max(0,r));return t*t*(3-2*t)},aM=r=>r.other||(r.other={at:r.at.map(([t,e,n])=>[-t,e,n]),grip:r.grip.map(([t,e,n])=>[-t,e,n]),turn:r.turn.map(([t,e,n,i])=>[t,-e,-n,i]),digits:r.digits}),ih=class{constructor(t,e,n,{from:i,till:s,rate:a=1,blend:o=.22,stay:l=!1}={}){let c=Bp[t];this.first=c.first,this.fps=c.fps,this.data=c[e]||aM(c.R),this.stay=l,this.next=[],this.speed=0,this.frame=i,this.till=s,this.rate=a,this.blend=o,this.age=0,this.keys=n.map(h=>{let u=this.read("at",h.f,ir()),d=this.read("grip",h.f,ir()).sub(u).applyAxisAngle(Od,h.yaw||0);return{f:h.f,yaw:h.yaw||0,off:ir(h.to[0]-u.x-d.x,h.high||0,h.to[1]-u.z-d.z)}}),this.done=new Promise(h=>{this.finish=u=>{this.over=!0,h(u);for(let d of[this,...this.next])d.there&&d.there();this.there=null,this.next=[]}})}row(t,e){let n=this.data[t],i=Math.min(n.length-1,Math.max(0,e-this.first)),s=Math.min(n.length-2,Math.floor(i));return[n[s],n[s+1],i-s]}read(t,e,n){let[i,s,a]=this.row(t,e);return n.set(i[0]+(s[0]-i[0])*a,i[1]+(s[1]-i[1])*a,i[2]+(s[2]-i[2])*a)}now(){let t=this.frame,e=this.keys,n=0;for(;n<e.length-2&&t>e[n+1].f;)n+=1;let i=e[n],s=e[n+1]||i,a=i===s?0:rM((t-i.f)/(s.f-i.f)),o=i.yaw+(s.yaw-i.yaw)*a,l=this.read("at",t,ir()).add(i.off.clone().lerp(s.off,a)),c=this.read("grip",t,ir()).sub(this.read("at",t,ir())).applyAxisAngle(Od,o).add(l),[h,u,d]=this.row("turn",t),f=new te(...h).slerp(new te(...u),d).premultiply(new te().setFromAxisAngle(Od,o)),[g,x,m]=this.row("digits",t),p=[0,1,2,3,4].map(y=>[0,1,2].map(b=>g[y*3+b]+(x[y*3+b]-g[y*3+b])*m));return{at:l,turn:f,digits:p,grip:c}}until(t){return Math.max(0,(t-this.frame)/this.fps/this.rate)}run(t,e=1){return new Promise(n=>{this.over?n():this.next.push({till:t,rate:e,there:n})})}step(t){this.age+=t;let e=Math.sign(this.till-this.frame)||1;if(this.speed+=(e*this.rate-this.speed)*(this.age<.03?1:1-Math.exp(-t*22)),this.frame+=t*this.fps*this.speed,(this.till-this.frame)*e>0)return!1;this.there&&(this.there(),this.there=null);let n=this.next.shift();return n?(this.till=n.till,this.rate=n.rate,this.there=n.there,!1):(this.frame=this.till,this.stay?(this.speed=0,!1):!0)}};function rh(r,t,e=null){let n=new me({map:r.map,normalMap:r.normalMap,normalScale:r.normalScale.clone().multiplyScalar(t[0]>.2?.55:.8),roughnessMap:r.roughnessMap,roughness:1,metalness:0,envMapIntensity:1.7});return n.onBeforeCompile=i=>{i.uniforms.wrap={value:new I(...t)};let s=Gt.lights_physical_pars_fragment.replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );",`vec3 softIrradiance = clamp( ( vec3( dot( geometryNormal, directLight.direction ) ) + wrap ) / ( 1. + wrap ), 0., 1. ) * directLight.color;
	reflectedLight.directDiffuse += softIrradiance * diffuseBRDF * ( 1.0 - F );`);i.fragmentShader=i.fragmentShader.replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
 float shine = `+(t[0]>.2?"mix(.2, .55, smoothstep(.03, .10, dot(diffuseColor.rgb, vec3(.3333))))":".55")+"; material.roughness = max( material.roughness, .34 ); material.specularColor *= shine; material.specularColorBlended *= shine;"),i.fragmentShader=i.fragmentShader.replace("#include <opaque_fragment>",`{
      vec3 V = normalize( vViewPosition ), up = normalize( ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz );
      float edge = pow( 1. - saturate( dot( normal, V ) ), 3. ), high = dot( normal, up );
      outgoingLight += diffuseColor.rgb * ( vec3( 1., .62, .36 ) * edge * ( .55 + .45 * high ) * 1.5 + vec3( ${t[0]>.2?".26, .17, .13":".10, .20, .13"} ) * saturate( -high ) * .8 );
    }
    #include <opaque_fragment>`),i.fragmentShader=i.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
    #ifdef USE_MAP
    { vec3 calm = texture2D( map, vMapUv, 4.5 ).rgb; float l = dot( diffuseColor.rgb, vec3( .3333 ) ), m = dot( calm, vec3( .3333 ) );
      diffuseColor.rgb = mix( diffuseColor.rgb, calm, ${t[0]>.2?".22":".6"} * smoothstep( .35, .85, 1. - l / max( m, .001 ) ) * smoothstep( .02, .08, m ) * ( 1. - smoothstep( .06, .16, distance( diffuseColor.rgb / max( l, .004 ), calm / max( m, .004 ) ) * .33 ) ) ); } // only from the same cloth: further away in the picture lies something else
    #endif`),e!==null&&(i.vertexShader=`varying float high0;
`+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 high0 = position.y;`),i.fragmentShader=`varying float high0;
`+i.fragmentShader.replace("#include <lights_physical_fragment>",`diffuseColor.rgb = mix( diffuseColor.rgb, min( diffuseColor.rgb, vec3( .013, .0135, .016 ) ), 1. - smoothstep( ${(e-.006).toFixed(4)}, ${(e+.002).toFixed(4)}, high0 ) );
      #include <lights_physical_fragment>`)),s.includes("softIrradiance")&&(i.fragmentShader=i.fragmentShader.replace("#include <lights_physical_pars_fragment>",`uniform vec3 wrap;
`+s))},n.customProgramCacheKey=()=>`skin ${t[0]>.2} ${e}`,n}var kp=r=>Math.min(1,Math.max(0,r)),Eo=r=>{let t=Math.min(1,Math.max(0,r));return t*t*(3-2*t)},Ti=(r,t)=>Math.sin(r*.61+t)*.5+Math.sin(r*1.13+t*2.3)*.3+Math.sin(r*2.17+t*4.1)*.2;function ys(r,t,e,n,i){let s=n*i,a=1/(1+s+.48*s*s+.235*s*s*s),o=r-e,l=(t+n*o)*i;return[e+(o+l)*a,(t-n*l)*a]}var zp=.22,To=.7415,Ai={near:-.735,far:-.59,top:.806},be=(r,t,e)=>new I(r,t,e),Tn=()=>new te,Hp=(r,t)=>{let e=r.clone().normalize(),n=e.clone().cross(t).normalize(),i=n.clone().cross(e).normalize();return new Ft().makeBasis(n,e,i)},sh=class{constructor(t,e,{home:n,lap:i=!1}={}){this.lap=i,this.root=t,this.bones={},this.bind={},t.updateMatrixWorld(!0),t.traverse(o=>{o.isBone&&(this.bones[o.name]=o),o.morphTargetInfluences&&(this.head=o)});for(let[o,l]of Object.entries(this.bones))this.bind[o]={q:l.getWorldQuaternion(Tn()),p:l.getWorldPosition(be()),local:l.quaternion.clone()};let s=new eo(t);for(let o of e)s.clipAction(o).play();s.setTime(0),this.rest={};for(let[o,l]of Object.entries(this.bones))this.rest[o]=l.quaternion.clone();this.arms={};for(let o of["L","R"]){let l=f=>this.bind[f+o].p,c=f=>l(f+"c").clone().lerp(l(f+"b"),-.85),h=l("hand"),u=c("f2").add(c("f3")).multiplyScalar(.5).sub(h),d=c("f1").sub(h).cross(c("f4").sub(h)).normalize();d.z<0&&d.negate(),this.arms[o]={upper:l("upper").distanceTo(l("lower")),lower:l("lower").distanceTo(h),dUpper:l("lower").clone().sub(l("upper")).normalize(),dLower:h.clone().sub(l("lower")).normalize(),back:d,frame:Hp(u,d)}}this.grip=.105,this.floor=()=>To,this.touch={L:null,R:null},this.firm={L:0,R:0};let a=(o,l,c,h,u,d)=>({at:be(o,.806,l),aim:be(c,.752,h),roll:u,tip:0,curl:d,thumb:8,spread:.25,pace:15,elbow:be(Math.sign(o)*.3,.5,-.9)});this.home=n?n(a):{L:a(.215,-.55,.17,-.385,6,[20,23,27,32]),R:a(-.1,-.56,-.078,-.41,-5,[17,21,26,32])},this.desk=this.home,i&&(this.home=Object.fromEntries([["L",1],["R",-1]].map(([o,l])=>[o,{...this.copy(this.desk[o]),at:be(l*.13,.63,-.83),aim:be(l*.1,.5,-.78),roll:0,elbow:be(l*.28,.72,-1.15)}]))),this.hands={L:this.copy(this.home.L),R:this.copy(this.home.R)},this.live={};for(let o of["L","R"])this.live[o]={...this.copy(this.home[o]),v:{at:be(0,0,0),aim:be(0,0,0),elbow:be(0,0,0),roll:0,tip:0,thumb:0,spread:0,curl:[0,0,0,0]}};this.films={L:null,R:null},this.speed=0,this.reach=0,this.extra=0,this.lack=0,this.sway=0,this.body={bend:2.6,turn:.45,most:.14,back:0,wrist:46},this.drum=0,this.face={smile:0,frown:0,browUp:0},this.mood={smile:0,frown:0,browUp:0},this.talkUntil=0,this.lean=0,this.gesture={yaw:0,pitch:0,heave:0},this.shoulders=0,this.upright=!1,this.look=be(0,1.2,.8),this.yaw=this.pitch=0,this.seed=Math.random()*20,this.afoot=!1}copy(t){return{at:t.at.clone(),aim:t.aim.clone(),roll:t.roll,tip:t.tip,curl:[...t.curl],thumb:t.thumb,spread:t.spread,pace:t.pace,elbow:t.elbow.clone()}}hand(t,e,n,i=.03,s=ie.io){let a=this.hands[t],o=this.copy(a),l={...this.copy(a),tip:0,...e};a.token={},a.pace=e.pace||15,a.fist=e.fist||0;let c=a.token;return ge(n,h=>{a.token===c&&(a.at.lerpVectors(o.at,l.at,h),a.at.y+=Math.sin(h*Math.PI)*i,a.aim.lerpVectors(o.aim,l.aim,h),a.aim.y+=Math.sin(h*Math.PI)*i*.8,a.elbow.lerpVectors(o.elbow,l.elbow,h),a.roll=o.roll+(l.roll-o.roll)*h,a.tip=o.tip+(l.tip-o.tip)*h,a.thumb=o.thumb+(l.thumb-o.thumb)*h,a.spread=o.spread+(l.spread-o.spread)*h,a.curl=o.curl.map((u,d)=>u+(l.curl[d]-u)*h))},s).then(()=>a.token===c)}yawOfSeat(){return this.root.updateWorldMatrix(!0,!1),new Vn().setFromQuaternion(this.root.getWorldQuaternion(Tn()),"YXZ").y}held(t,e=be()){let n=this.rootPos(this.bones["hand"+t],be()),i=this.live[t].aim.clone().sub(n).setY(0).normalize();return this.root.localToWorld(e.copy(n).addScaledVector(i,this.grip))}inHand(t,e){let n=this.held(t),i=this.root.localToWorld(this.rootPos(this.bones["hand"+t],be())),s=n.clone().sub(i).setY(0).normalize(),a=e.clone().sub(n);return[a.x*s.x+a.z*s.z,a.x*s.z-a.z*s.x]}fromHand(t,[e,n]){let i=this.held(t),s=this.root.localToWorld(this.rootPos(this.bones["hand"+t],be())),a=i.clone().sub(s).setY(0).normalize();return i.set(i.x+a.x*e+a.z*n,i.y,i.z+a.z*e-a.x*n)}async settle(t,e=.006,n=.3){let i=this.hands[t],s=i.token;for(let a=0;a<n&&i.token===s&&this.live[t].at.distanceTo(i.at)>e;a+=.03)await Et(.03)}film(t,e,n,i){let s=this.hands[t],a=this.live[t],o=new ih(e,t,n,i),l=o.now(),c=this.palms[t].digits;return s.token={},o.token=s.token,o.offAt=a.at.clone().sub(be(l.at.x,l.at.y+To,l.at.z)),o.offTurn=(a.drawn||l.turn).clone().multiply(l.turn.clone().invert()),o.offDigits=l.digits.map((h,u)=>h.map((d,f)=>c[u].q[f]-d)),this.films[t]&&this.films[t].finish(!1),this.films[t]=o,o}project(t,e){let n=this.films[t],i=this.hands[t],s=this.live[t];if(!n)return s.taken=Math.max(0,(s.taken||0)-e/.3),!1;if(i.token!==n.token)return this.films[t]=null,n.finish(!1),!1;let a=n.step(e),o=n.now(),l=1-Eo(n.age/n.blend),c=s.at.clone(),h=s.aim.clone();this.clock=(this.clock||this.seed)+e*.5,s.at.set(o.at.x+Ti(this.clock,5)*.0012,o.at.y+To+Ti(this.clock,8)*8e-4,o.at.z+Ti(this.clock,2)*.0012).addScaledVector(n.offAt,l),s.turn=Tn().slerp(n.offTurn,l).multiply(o.turn),s.digits=o.digits.map((g,x)=>g.map((m,p)=>m+n.offDigits[x][p]*l)),s.taken=1;let u=be(0,1,0).applyQuaternion(s.turn),d=be(0,0,1).applyQuaternion(s.turn),f=d.multiplyScalar(u.z).addScaledVector(u,-d.z/(u.z||1));return s.aim.copy(s.at).addScaledVector(u,.14),s.roll=Ee.radToDeg(Math.atan2(f.x,f.y)),e>0&&(s.v.at.copy(s.at).sub(c).divideScalar(e),s.v.aim.copy(s.aim).sub(h).divideScalar(e),s.v.roll=0),s.curl=s.digits.slice(1).map(g=>Ee.clamp(Ee.radToDeg(g[1]+g[2])/1.75,0,70)),s.tip=i.tip=s.v.tip=0,i.at.copy(s.at),i.aim.copy(s.aim),i.roll=s.roll,i.curl=[...s.curl],a&&(this.films[t]=null,n.finish(!0)),!0}goHome(t,e=.5){let n=this.copy(this.home[t]),i=s=>(Math.random()-.5)*s;return n.at.x+=i(.03),n.at.z+=i(.024),n.aim.x+=i(.04),n.aim.z+=i(.02),n.roll+=i(8),n.curl=n.curl.map(s=>s+i(9)),this.lap?this.resting(t)?this.hand(t,n,.4,0):this.hand(t,this.edge(t),e*.8,.03,ie.in).then(s=>s&&this.hand(t,n,.4,0,ie.out)):this.hand(t,n,e,.045)}edge(t){let e=t==="L"?1:-1,n=this.desk[t];return{...this.copy(n),at:be(e*.15,.89,-.785),aim:be(e*.12,.85,-.65),roll:0}}resting(t){let e=this.live[t].at;return e.y<.83&&e.z<Ai.near}async ready(...t){this.lap&&await Promise.all(t.filter(e=>this.resting(e)).map(e=>this.hand(e,{...this.edge(e),pace:24},.3,0,ie.in)))}ease(t,e){let n=0;for(let a of["L","R"]){let o=this.hands[a],l=this.live[a],c=l.v,h=o.pace,u=a==="L"?3:9;if(this.project(a,e)){this.squeeze(a,e);for(let d of["x","y","z"])[l.elbow[d],c.elbow[d]]=ys(l.elbow[d],c.elbow[d],o.elbow[d],h*.6,e);n=Math.max(n,c.at.length());continue}for(let[d,f,g]of[["at",h,.0016],["aim",h*.8,.003],["elbow",h*.6,.012]])for(let[x,m]of["x","y","z"].entries()){let p=o[d][m]+Ti(t*1.3,u+x*5+this.seed)*g*(m==="y"&&d!=="elbow"?.3:1);[l[d][m],c[d][m]]=ys(l[d][m],c[d][m],p,f,e)}[l.roll,c.roll]=ys(l.roll,c.roll,o.roll+Ti(t,u+2)*1.5,h*.8,e),[l.tip,c.tip]=ys(l.tip,c.tip,o.tip,h*.8,e),[l.thumb,c.thumb]=ys(l.thumb,c.thumb,o.thumb,h,e),[l.spread,c.spread]=ys(l.spread,c.spread,o.spread,h,e),l.fist=(l.fist||0)+((o.fist||0)-(l.fist||0))*(1-Math.exp(-e*40));for(let d=0;d<4;d+=1){let f=o.curl[d]+Ti(t*.9,u*2+d*3+this.seed)*2.2;if(a==="L"&&this.drum>t){let g=(t*1.55-(3-d)*.13)%1;g>0&&g<.34&&(f-=Math.sin(g/.34*Math.PI)*15)}[l.curl[d],c.curl[d]]=ys(l.curl[d],c.curl[d],f,h*(1.25-d*.1),e)}this.squeeze(a,e),n=Math.max(n,c.at.length())}this.speed=n;let i=Math.max(this.live.L.at.z,this.live.R.at.z),s=1-Math.exp(-e*6);this.extra=this.afoot?0:Ee.clamp(this.extra+(this.upright?-1.2*e:this.lack>.003?this.lack*28*e:i<-.47?-1.2*e:-this.body.back*e),0,.42),this.lack=0,this.reach+=((this.upright||this.afoot?0:Ee.clamp((i+.52)*this.body.bend,0,.5))+this.extra-this.reach)*(1-Math.exp(-e*9)),this.sway+=(Ee.clamp((this.live.L.at.z-this.live.R.at.z)*this.body.turn,-this.body.most,this.body.most)-this.sway)*s}squeeze(t,e){let n=this.closing&&this.closing[t];this.firm[t]+=((n?1:0)-this.firm[t])*(1-Math.exp(-e*16)),this.firm[t]<.01&&!n&&(this.touch[t]=null)}leaning(t){let e=this.bones.head.getWorldPosition(new I);return(this.reach<.004||!this.restAt)&&(this.restAt=e.clone()),t.lerp(e.sub(this.restAt),.5)}leanTo(t,e=.5){let n=this.lean;return ge(e,i=>{this.lean=n+(t-n)*i})}rootQuat(t,e){return t.getWorldQuaternion(e),e.premultiply(this.inv)}rootPos(t,e){return t.getWorldPosition(e),this.root.worldToLocal(e)}setQuat(t,e){t.quaternion.copy(this.rootQuat(t.parent,Tn()).invert().multiply(e)),t.updateWorldMatrix(!1,!0)}turn(t,e,n){let i=this.bones[t];if(!i||!n)return;let s=Tn().setFromAxisAngle(e,n).multiply(this.rootQuat(i,Tn()));this.setQuat(i,s)}arm(t){let e=this.live[t],n=this.arms[t],i=this.bones["upper"+t],s=this.bones["lower"+t],a=this.bones["hand"+t],o=this.rootPos(i,be()),l=e.at.clone();this.afoot||(l.y=Math.max(l.y,To+.034,l.z<Ai.far?Ai.top+.034:0)),!this.afoot&&l.z<Ai.near&&(l.y=Math.max(e.at.y,Ai.top+.034-(Ai.near-l.z)*6)),l.y+=e.rise||0;let c=n.upper+n.lower,h=t==="L"?1:-1,u=(H,W)=>{let O=H.clone().sub(o),V=O.length()-c*.99,J=Math.min(O.length(),c*.995);O.normalize();let ot=o.clone().addScaledVector(O,J),lt=(n.upper**2+J**2-n.lower**2)/(2*n.upper*J),k=be(0,-.6,-.8);k.addScaledVector(O,-k.dot(O)).normalize();let D=k.clone().cross(O).multiplyScalar(h).normalize();D.x*h<0&&D.negate();let j=o.clone().addScaledVector(O,n.upper*lt).addScaledVector(k.multiplyScalar(Math.cos(W)).addScaledVector(D,Math.sin(W)),n.upper*Math.sqrt(Math.max(0,1-lt*lt)));return{T:ot,E:j,need:V}},d=({T:H,E:W})=>{if(this.afoot||H.z<=Ai.near)return .02;let O=kp((-.665-H.z)/Math.min(-.001,W.z-H.z)),V=kp((W.z+.64)/.14);return H.y+(W.y-H.y)*O-Ai.top-.046+V*V*(3-2*V)*(Ai.top-To)},f=zp,g=d(u(l,zp));for(;g<0&&f<1.7;){let H=d(u(l,f+.15));if(H>=0){f+=.15*g/(g-H);break}f+=.15,g=H}[e.wing,e.wingV]=e.wing===void 0?[f,0]:ys(e.wing,e.wingV,f,f>e.wing?12:7,this.dt);let{T:x,E:m,need:p}=u(l,e.wing);this.lack=Math.max(this.lack,p);let y=Ee.degToRad(e.roll),b=Ee.degToRad(e.tip),w=Tn().setFromRotationMatrix(Hp(e.aim.clone().sub(x),be(Math.sin(y),Math.cos(y)*Math.cos(b),-Math.cos(y)*Math.sin(b))));e.taken>0&&e.turn&&w.slerp(e.turn,Eo(e.taken)),e.drawn=w.clone();for(let H=0;H<2;H+=1){let W=x.clone().sub(m).normalize(),O=be(0,1,0).applyQuaternion(w),V=W.angleTo(O),J=this.body.wrist*Math.PI/180,ot=J*.7,lt=J-ot;if(V<=ot)break;let k=V-ot,D=Tn().setFromAxisAngle(O.clone().cross(W).normalize(),k-lt*(1-Math.exp(-k/lt))),j=x.clone().addScaledVector(O,.13);w.premultiply(D),{T:x,E:m}=u(j.addScaledVector(O.applyQuaternion(D),-.13),e.wing)}let S=(H,W,O,V,J)=>{let ot=this.rootQuat(H.parent,Tn()).multiply(Tn().copy(this.bindParent(W)).invert()).multiply(this.bind[W].q),lt=O.clone().applyQuaternion(ot.clone().multiply(this.bind[W].q.clone().invert())),k=Tn().setFromUnitVectors(lt,J.clone().sub(V).normalize()).multiply(ot);return this.setQuat(H,k),k};S(i,"upper"+t,n.dUpper,o,m);let M=S(s,"lower"+t,n.dLower,m,x),_=w.clone().multiply(Tn().setFromRotationMatrix(n.frame).invert()),v=x.clone().sub(m).normalize(),E=H=>H.addScaledVector(v,-H.dot(v)).normalize(),A=E(n.back.clone().applyQuaternion(M.clone().multiply(this.bind["lower"+t].q.clone().invert()))),P=E(n.back.clone().applyQuaternion(_)),F=Math.atan2(v.dot(A.clone().cross(P)),A.dot(P));if(M=Tn().setFromAxisAngle(v,F*.55).multiply(M),this.setQuat(s,M),this.setQuat(a,_.multiply(this.bind["hand"+t].q)),!this.palms)return;this.carrying&&this.carrying.side===t&&this.carrying();let N=this.palms[t],B=this.touch[t];N.group.position.copy(x),N.group.quaternion.copy(w),N.group.updateWorldMatrix(!0,!0),N.update({curl:e.curl,thumb:e.thumb,spread:e.spread,fist:e.fist,film:e.taken>0?{q:e.digits,w:Eo(e.taken)}:null},N.ground=this.afoot||x.z<Ai.near?()=>-9:this.floor,B,this.firm[t],this.root.localToWorld(m.clone()).sub(this.root.localToWorld(x.clone())));let q=N.group.position.y-x.y;e.rise=Ee.clamp((e.rise||0)+(q>4e-4?q*.8:-.0012),0,.04)}giveHands(t,e){this.palms={L:t,R:e},this.root.add(t.group,e.group)}hold(t,e){this.touch[t]=e,this.closing={...this.closing,[t]:!0}}letGo(t){this.closing={...this.closing,[t]:!1}}bindParent(t){let e=this.bones[t].parent;return this.bind[e.name]?this.bind[e.name].q:Tn()}blink(t){let e=(t+this.seed)%9.7,n=0;for(let i of[1.3,4.9,5.25,8.4]){let s=e-i;s>0&&s<.24&&(n=Math.max(n,s<.08?Eo(s/.08):1-Eo((s-.08)/.16)))}return n}update(t,e){this.inv=this.root.getWorldQuaternion(Tn()).invert();for(let[c,h]of Object.entries(this.bones))h.quaternion.copy(/^(hips|spine|chest|head|clav|root|rig)/.test(c)?this.rest[c]:this.bind[c].local);this.root.updateMatrixWorld(!0),this.dt=e,this.ease(t,e);let n=this.lean+this.reach,i=be(1,0,0),s=be(0,1,0),a=be(0,0,1),o=Math.sin(t*1.45+this.seed);this.turn("spine",i,o*.006+Ti(t*.5,1+this.seed)*.006+n*.5),this.turn("chest",i,-o*.009+n*.5+this.gesture.heave*.03),this.turn("chest",s,-this.sway),this.turn("clavL",a,o*.012+this.shoulders*.16),this.turn("clavR",a,-o*.012-this.shoulders*.16);let l=this.bones.head;if(l){let c=this.look.clone().sub(this.rootPos(l,be())),h=1-Math.exp(-e*5);this.yaw+=(Ee.clamp(Math.atan2(c.x,c.z),-.8,.8)*.85-this.yaw)*h,this.pitch+=(Ee.clamp(-Math.atan2(c.y-.1,Math.hypot(c.x,c.z)),-.3,.52)*.8-n-this.pitch)*h,this.turn("chest",s,this.yaw*.12),this.turn("head",s,this.yaw*.88+this.sway*.8+this.gesture.yaw+Ti(t,3+this.seed)*.018),this.turn("head",be(Math.cos(this.yaw),0,-Math.sin(this.yaw)),this.pitch+this.gesture.pitch+Ti(t,7+this.seed)*.014),this.turn("head",a,Ti(t*.8,11+this.seed)*.02)}if(this.arm("L"),this.arm("R"),this.walker&&this.walker.draw(),this.keep&&this.keep(),this.head){let c=1-Math.exp(-e*4),h=this.head.morphTargetInfluences,u=this.head.morphTargetDictionary||{};for(let d of Object.keys(this.face))this.face[d]+=(this.mood[d]-this.face[d])*c,u[d]!==void 0&&(h[u[d]]=this.face[d]);u.talk!==void 0&&(h[u.talk]=t<this.talkUntil?.35+.65*Math.abs(Math.sin(t*13)*Math.sin(t*7.3+1)):h[u.talk]*.7),h[u.blink===void 0?0:u.blink]=Math.max(this.blink(t),Ee.clamp((this.pitch+n-.12)*1.1,0,.42))}}};var Xe=(r=0,t=0,e=0)=>new I(r,t,e),oM=["t","f1","f2","f3","f4"],lM=Xe(.62,0,-.78).normalize(),cM=[-86,0,24,54,88].map(r=>r*Math.PI/180),Bd=(r,t)=>{let e=r.clone().normalize(),n=t.clone().addScaledVector(e,-t.dot(e)).normalize();return new Ft().makeBasis(n,e,n.clone().cross(e))},sr=Ee.clamp,Vp=r=>{let t=sr(r,0,1);return t*t*(3-2*t)},vs=Math.PI/180,sa=[[4,46,-4,62,0,48],...[1,2,3,4].map(()=>[-7,7,-10,78,4,96])].map(r=>r.map(t=>t*vs)),hM=[0,.05,-.02,-.12,-.22],uM=r=>[sr(r*.75*vs,sa[1][2],sa[1][3]),sr(r*(.82+.0062*Math.max(0,r))*vs,sa[1][4],sa[1][5])],ah=class{constructor(t,e,n){let{joints:i,thick:s,thumb:a}=t.data;this.group=new fe,this.root=t.copy(),e==="L"&&(this.root.scale.x=-1),this.group.add(this.root),this.mirror=e==="L"?-1:1,this.bones={},this.root.traverse(l=>{l.isBone&&(this.bones[l.name]=l),l.isMesh&&(this.mesh=l,l.material=l.material.clone(),l.material.color.setRGB(...n))}),this.root.updateMatrixWorld(!0),this.rest={};for(let[l,c]of Object.entries(this.bones)){let h=c.quaternion.clone();for(let u=c.parent;u&&u!==this.root;u=u.parent)h.premultiply(u.quaternion);this.rest[l]=h}let o=i.map(l=>Xe(...l));this.digits=oM.map((l,c)=>{let h=1+4*c,u=[o[h],o[h+1],o[h+2],o[h+3]],d=[0,1,2].map(m=>u[m+1].clone().sub(u[m])),f=u[3].clone().sub(u[0]).normalize(),g=c?Xe(hM[c],0,-1).normalize():Xe(...a).lerp(lM,.3).normalize(),x=f.clone().cross(g).normalize();return{name:l,i:c,at:u[0],l:d.map(m=>m.length()),palm:g,tilt:Math.atan2(f.x,f.y),inverse:d.map(m=>Bd(m,x).invert()),r:Math.min(.0085,Math.max(.0055,s[h+3]/2)),q:[0,0,0],d:Xe(),p:Xe(),pts:[Xe(),Xe(),Xe()],turn:[0,0,0]}}),this.foreInverse=Bd(Xe(0,-1,0),Xe(1,0,0)).invert(),this.wrist=s[0],this.palmSpots=[0,1,2,5,9,13,17].map(l=>({at:Xe(...i[l]),r:s[l]/2+.002})),this.palmSpots.push({at:Xe(...i[0]).lerp(Xe(...i[17]),.4),r:s[17]/2+.006}),this.tmp=Xe(),this.bones.fore.scale.set(.8,.6,.8)}wear(t){this.worn=t,this.bones.fore.scale.set(.88,.6,.88),this.root.add(t)}aim(t,e,n,i){let s=new te().setFromRotationMatrix(Bd(n,i).multiply(e)).multiply(this.rest[t]),a=this.bones[t];a.userData.abs=s;let o=a.parent.userData.abs||this.rest[a.parent.name]||new te;a.quaternion.copy(o.clone().invert().multiply(s))}bendTo(t,[e,n,i]){t.i?(t.d.set(Math.sin(e),Math.cos(e),0),t.turn[0]=n,t.turn[1]=n+i,t.turn[2]=n+i*1.55):(t.d.set(-Math.sin(e)*Math.cos(n),Math.cos(e)*Math.cos(n),-Math.sin(n)),t.turn[0]=0,t.turn[1]=i*.6,t.turn[2]=i*1.5),t.p.copy(t.palm).addScaledVector(t.d,-t.palm.dot(t.d)).normalize();for(let s=0;s<3;s+=1)t.pts[s].copy(s?t.pts[s-1]:t.at).addScaledVector(t.d,Math.cos(t.turn[s])*t.l[s]).addScaledVector(t.p,Math.sin(t.turn[s])*t.l[s]);return t.pts[2]}room(t,e,n){this.bendTo(t,e);let i=1;for(let s=0;s<3;s+=1){let a=this.tmp.copy(t.pts[s]).applyMatrix4(this.root.matrixWorld);i=Math.min(i,a.y-n(a.x,a.z)-t.r-(s<2?.0015:0))}return i}lay(t,e,n,i=0){let s=this.room(t,e,n),a=sa[t.i],o=s<0?1:(1-Vp((s-.022)/.02))*(1-i);if(o<=0)return e;let l=i>.5?Math.max(a[2],e[1]-14*vs):a[2],c=Math.min(a[3],e[1]+(t.i?38:45)*vs);s<0?c=e[1]:l=e[1];let h=g=>this.room(t,[e[0],g,e[2]],n),u=s<0?h(l):s,d=s<0?s:h(c);if(d>0)l=c;else for(let g=0;g<5&&u>4e-4;g+=1){let x=l+(c-l)*sr(u/(u-d),.05,.95),m=h(x);m>0?(l=x,u=m):(c=x,d=m)}let f=[e[0],e[1]+(l-e[1])*o,e[2]];for(let g=0;g<6&&i<=.5&&this.room(t,f,n)<-8e-4;g+=1)f[2]=Math.max(a[4],f[2]*.75);return f}touch(t,e,n){let i=sa[t.i],s=[...e],a=[t.i?.02:.008,.005,.005],o=.004;for(let l=0;l<9;l+=1){let c=this.bendTo(t,s).clone().sub(n),h=[0,1,2].map(g=>{let x=[...s];return x[g]+=o,this.bendTo(t,x).clone().sub(n).sub(c).divideScalar(o)}),u=new Xt,d=Xe(),f=[];for(let g=0;g<3;g+=1){for(let x=0;x<3;x+=1)f.push(h[g].dot(h[x])+(g===x?a[g]**2+2e-6:0));d.setComponent(g,-(h[g].dot(c)+a[g]**2*(s[g]-e[g])))}d.applyMatrix3(u.set(...f).invert());for(let g=0;g<3;g+=1)s[g]=sr(s[g]+sr(d.getComponent(g),-.5,.5),i[2*g]+(g?0:t.i?t.tilt:0),i[2*g+1]+(g?0:t.i?t.tilt:0))}return t.miss=this.bendTo(t,s).distanceTo(n),s}update(t,e,n,i,s){this.group.updateMatrixWorld(!0);let a=0;for(let x of this.palmSpots){let m=this.tmp.copy(x.at).applyMatrix4(this.root.matrixWorld);a=Math.max(a,e(m.x,m.z)+x.r-m.y)}a>0&&(this.group.position.y+=a,this.group.updateMatrixWorld(!0));let o=x=>{let[m,p]=uM(t.curl[x-1]);return[this.digits[x].tilt*(.25+.75*t.spread),m,p]},l=(t.fist||0)*(1-(t.film?t.film.w:0));if(l>0){let x=0;for(let m=1;m<5;m+=1)x=Math.max(x,-this.room(this.digits[m],o(m),e));x>0&&(this.group.position.y+=(x+5e-4)*l,this.group.updateMatrixWorld(!0))}let c=this.root.matrixWorld,h=c.clone().invert(),u=Xe(0,1,0).transformDirection(c).setY(0).normalize(),d=Xe(1,0,0).transformDirection(c).setY(0).normalize(),f=(x,m)=>{let p=e(x,m);for(let y of n.columns)Math.hypot(x-n.at.x-y.x,m-n.at.z-y.z)<y.r&&(p=Math.max(p,n.at.y+y.h));return p};this.digits.forEach((x,m)=>{let p=t.thumb,y=m?o(m):[(24+t.spread*14-Math.max(0,p)*.3)*vs,(16+p*.75)*vs,(12+Math.max(0,p)*.4)*vs],b=t.film;b&&(y=y.map((_,v)=>_+(b.q[m][v]-_)*b.w));let w=this.lay(x,y,i>.3&&n&&n.columns?f:e,Math.max(l,b?b.w:0)),S=null;if(i>.001&&n)if(n.tips)S=n.tips(m,u,d,x.r);else{let _=this.bendTo(x,y).clone().applyMatrix4(c),v=9;for(let E=-2;E<=2;E+=1){let A=cM[m]+E*(m?.07:.3),P=u.clone().multiplyScalar(Math.cos(A)).addScaledVector(d,Math.sin(A)),F=.012,N=.004;for(let H of n.columns){let W=H.x*P.x+H.z*P.z,O=Math.abs(H.x*P.z-H.z*P.x),V=H.r+x.r;if(O<V){let J=W+Math.sqrt(V*V-O*O);J>F&&(F=J,N=H.h)}}let B=Xe(n.at.x+P.x*F,n.at.y+sr(N*.55,x.r,.022),n.at.z+P.z*F),q=B.distanceTo(_);q<v&&(v=q,S=B)}}if(x.miss=0,S){let _=this.touch(x,y,S.applyMatrix4(h)),v=i*(1-Vp((x.miss-.012)/.02));y=w.map((E,A)=>E+(_[A]-E)*v),this.room(x,y,e)<0&&(y=this.lay(x,y,e))}else y=w;x.q=y,this.bendTo(x,y);let M=x.d.clone().cross(x.p).normalize();x.turn.forEach((_,v)=>this.aim(x.name+"abc"[v],x.inverse[v],x.d.clone().multiplyScalar(Math.cos(_)).addScaledVector(x.p,Math.sin(_)),M))});let g=0;for(let x of this.digits)g=Math.max(g,-this.room(x,x.q,e));if(g>0&&(this.group.position.y+=Math.min(g,.03),this.group.updateMatrixWorld(!0)),s){let x=s.clone().normalize().transformDirection(h);this.aim("fore",this.foreInverse,x,Xe(1,0,0)),this.worn&&this.worn.quaternion.setFromUnitVectors(Xe(0,-1,0),x)}}};var Ri=7,aa={grandma:["#77757a","#bdbcc0"],student:["#0b0908","#2a201b"],marek:["#231a14","#6f5a48"],red:["#4a2312","#98532c"],young:["#060607","#25201f"],vegas:["#100a0a","#3d2723"],bruno:["#51473f","#b9b0a8"],nadia:["#070607","#241d1b"],wiera:["#8d8476","#e6dfd0"],omar:["#0a0909","#2a2422"]},dM=[0,1,2],ra=null;function fM(){if(ra)return ra;let r=1024,t=512,e=r/4,n=document.createElement("canvas");n.width=r,n.height=t;let i=n.getContext("2d");i.fillStyle="rgb(110,0,0)",i.fillRect(0,0,r,t);let s=5,a=()=>(s=s*16807%2147483647,s/2147483647);for(let[o,l,c,h]of[[0,9,15,2.6],[1,7,10,2.4],[2,6,2,2.2],[3,12,4,3.4]]){i.save(),i.beginPath(),i.rect(o*e,0,e,t),i.clip();for(let u=0;u<l;u+=1){let d=.09+.82*((u+.5+(a()-.5)*.7)/l),f=40+150*a(),g=.5+.5*Math.sqrt(a()),x=(a()-.5)*50,m=a()*.14,p=a()*6.28;for(let y=0;y<c;y+=1){let b=(a()-.5)*(.95/l)*e,w=t*(o===3?.55+.45*a():g*(.8+.2*a())),S=t*(o===3?0:m+.06*a()),M=Math.round(Math.min(255,Math.max(0,f+90*(a()-.5)))),_=o===3?14+10*a():4,v=a()*6.28,E=o===3?10:24,A=null;for(let P=S;P<=w;P+=E){let F=P/t,N=P/w,B=[o*e+d*e+b*(1-.75*N*N)+x*F*F+Math.sin((o===3?v:p)+F*(o===3?26:5))*_,P];A&&(i.strokeStyle=`rgb(${M},255,0)`,i.lineWidth=h*Math.max(.35,1-Math.max(0,N-.6)*1.6),i.lineCap="round",i.beginPath(),i.moveTo(...A),i.lineTo(...B),i.stroke()),A=B}}}i.restore()}return ra=new Wn(n),ra.flipY=!1,ra.anisotropy=8,ra}function pM(r){let t=new me({map:fM(),roughness:.75,metalness:0,side:Fe,alphaTest:.42,envMapIntensity:1.2});return t.alphaToCoverage=!0,t.userData.keep=!0,t.onBeforeCompile=e=>{e.uniforms.rootTint={value:new wt(aa[r][0])},e.uniforms.endTint={value:new wt(aa[r][1])},e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 strand; attribute vec3 kind; varying vec3 vStrand; varying vec3 vKind;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
 vStrand = normalMatrix * strand; vKind = kind;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 rootTint, endTint; varying vec3 vStrand; varying vec3 vKind; vec3 hairs = vec3( .45 );`).replace("#include <map_fragment>",`hairs = texture2D( map, vMapUv ).rgb;
        float along = vKind.x, one = vKind.y, top = vKind.z, far_ = max( 0., log2( max( length( dFdx( vMapUv * vec2( 1024., 512. ) ) ), length( dFdy( vMapUv * vec2( 1024., 512. ) ) ) ) + .001 ) );
        diffuseColor.rgb = mix( rootTint, endTint, clamp( .25 + .35 * along + .75 * ( hairs.r - .45 ) + .14 * ( one - .5 ), 0., 1. ) ) * mix( .72, 1., smoothstep( 0., .35, along ) ) * mix( .72, 1.04, top );
        diffuseColor.a = hairs.g * ( 1. + .1 * far_ );`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
 normal = normalize( vNormal ); nonPerturbedNormal = normal;`).replace("#include <lights_physical_pars_fragment>",Gt.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;","vec3 irradiance = saturate( ( dot( geometryNormal, directLight.direction ) + .35 ) / 1.35 ) * directLight.color;").replace("vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );",`vec3 T_ = normalize( vStrand ), H_ = normalize( directLight.direction + geometryViewDir );
          float a_ = dot( normalize( T_ + geometryNormal * ( .10 + .04 * ( vKind.y - .5 ) + .16 * ( hairs.r - .45 ) ) ), H_ ), b_ = dot( normalize( T_ - geometryNormal * ( .16 - .04 * ( vKind.y - .5 ) - .2 * ( hairs.r - .45 ) ) ), H_ );
          float open_ = smoothstep( -.1, .5, dotNL ) * mix( .25, 1., vKind.z ) * smoothstep( .0, .35, vKind.x ) * ( .6 + .8 * hairs.r );
          vec3 specularBRDF = open_ * ( vec3( .022 ) * pow( max( 0., 1. - a_ * a_ ), 60. ) + material.diffuseColor * .75 * pow( max( 0., 1. - b_ * b_ ), 14. ) );`).replace("reflectedLight.directSpecular += irradiance *","reflectedLight.directSpecular += directLight.color *"))},t.customProgramCacheKey=()=>"hair",t}function Gp(r,t,e,n){let i=new DataView(e),[s,a,o,l,c]=[0,4,8,12,16].map(M=>i.getUint32(M,!0)),h=20;for(let[M,_]of[[r,s],[t,a]]){let v=new Set;for(let A=0;A<_;A+=1)v.add(i.getUint32(h,!0)),h+=4;let E=M.geometry=M.geometry.clone();_&&E.setIndex([...E.index.array].filter((A,P)=>!v.has(Math.floor(P/3))))}if(!l)return null;let u=t.geometry.attributes,d=new Float32Array(o*3),f=new Float32Array(o*3),g=new Uint16Array(o*4),x=new Float32Array(o*4),m=new wt,p=t.skeleton.bones.findIndex(M=>M.name==="head");for(let M=0;M<o;M+=1){let _=i.getUint32(h,!0);for(let E=0;E<3;E+=1)d[M*3+E]=u.position.getComponent(_,E)+i.getInt16(h+4+E*2,!0)/1e5;m.setRGB(...[10,11,12].map(E=>i.getUint8(h+E)/255),De).toArray(f,M*3);for(let E=0;E<4;E+=1)g[M*4+E]=u.skinIndex.getComponent(_,E),x[M*4+E]=u.skinWeight.getComponent(_,E);let v=i.getUint8(h+13)/255;if(v){for(let A=0;A<3;A+=1)x[M*4+A]*=1-v;g[M*4+3]=p,x[M*4+3]=v;let E=x[M*4]+x[M*4+1]+x[M*4+2];for(let A=0;A<3&&E;A+=1)x[M*4+A]*=(1-v)/E}h+=14}let y=new ee,b=[];for(let M=0;M<l;M+=1)b.push(i.getUint16(h,!0)),h+=2;for(let[M,_,v]of[["position",d,3],["color",f,3],["skinIndex",g,4],["skinWeight",x,4]])y.setAttribute(M,new $t(_,v));y.setIndex(b),y.computeVertexNormals();let w=(M,_,v)=>Object.assign(n({map:null,normalMap:null,normalScale:new gt(1,1),roughnessMap:null},M),{vertexColors:!0,side:Fe,roughness:_,customProgramCacheKey:()=>v});y.addGroup(0,l-c,0),y.addGroup(l-c,c,1);let S=new ks(y,[w([.07,.06,.06],.9,"lining"),w([.3,.22,.18],.6,"neck")]);return S.name="lining",S.receiveShadow=!0,S.position.copy(t.position),S.quaternion.copy(t.quaternion),S.scale.copy(t.scale),t.parent.add(S),S.bind(t.skeleton,t.bindMatrix),S}function Wp(r,t,e){let n=new DataView(t),i=n.getUint32(0,!0),s=n.getUint32(4,!0),a=r.geometry=r.geometry.clone(),o=a.attributes.position,l=new $t(new Float32Array(o.count*3),3),c=a.attributes.normal,h=new Float32Array(i),u=new I,d=new I;if(i!==l.count)return;for(let E=0;E<i;E+=1)l.setXYZ(E,o.getX(E),o.getY(E),o.getZ(E));for(let E=0;E<i;E+=1){h[E]=n.getUint8(8+E)/255;let A=n.getInt8(8+i+E)/1e4;A&&l.setXYZ(E,...u.fromBufferAttribute(l,E).addScaledVector(d.fromBufferAttribute(c,E),A).toArray())}a.attributes.position=l,a.setAttribute("cover",new $t(h,1));let f=r.material,g=f.onBeforeCompile;f.onBeforeCompile=E=>{g(E),E.uniforms.cushion={value:new wt(aa[e][0]).lerp(new wt(aa[e][1]),.3).multiplyScalar(.85)},E.vertexShader=E.vertexShader.replace("#include <common>",`#include <common>
attribute float cover; varying float vCover;`).replace("#include <begin_vertex>",`#include <begin_vertex>
 vCover = cover;`),E.fragmentShader=E.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 cushion; varying float vCover;`).replace("#include <color_fragment>",`#include <color_fragment>
 diffuseColor.rgb = mix( diffuseColor.rgb, cushion, smoothstep( .35, .9, vCover ) );`)},f.customProgramCacheKey=()=>"dressed";let x=new Float32Array(s*Ri*6),m=new Float32Array(x.length),p=new Float32Array(x.length),y=new Float32Array(x.length),b=new Float32Array(s*Ri*4),w=new Uint32Array(s*(Ri-1)*6),S=8+i*2,M=0;for(let E=0;E<s;E+=1){let A=[],P=[],F=[],N=S;S+=Ri*12;let B=n.getUint8(S)/1e4,q=n.getUint8(S+1)/255,H=n.getUint8(S+2);S+=4;for(let V=0;V<Ri;V+=1){let J=N+V*12,ot=lt=>n.getInt8(J+lt)/127;A.push([0,2,4].map(lt=>n.getInt16(J+lt,!0)/1e5)),P.push([6,7,8].map(ot)),F.push([9,10,11].map(ot))}let W=e==="student"?3:dM[H],O=q*97%1<.5;for(let V=0;V<Ri;V+=1){let J=V/(Ri-1),ot=A[Math.max(0,V-1)],lt=A[Math.min(Ri-1,V+1)],k=B*.5*(1-.25*J*J);for(let D of[-1,1]){let j=(E*Ri+V)*2+(D>0?1:0);for(let tt=0;tt<3;tt+=1)x[j*3+tt]=A[V][tt]+F[V][tt]*k*D-P[V][tt]*6e-4,m[j*3+tt]=P[V][tt]+F[V][tt]*.18*D,p[j*3+tt]=lt[tt]-ot[tt];y[j*3]=J,y[j*3+1]=q,y[j*3+2]=[.1,.75,1][H],b[j*2]=(W+(D>0!==O?.98:.02))/4,b[j*2+1]=J}if(V){let D=(E*Ri+V)*2;w.set([D-2,D-1,D,D-1,D+1,D],M),M+=6}}}let _=new ee;_.setAttribute("position",new $t(x,3)),_.setAttribute("normal",new $t(m,3)),_.setAttribute("strand",new $t(p,3)),_.setAttribute("kind",new $t(y,3)),_.setAttribute("uv",new $t(b,2)),_.setIndex(new $t(w,1));let v=new Zt(_,pM(e));v.name="hair",v.receiveShadow=!0,r.skeleton.bones.find(E=>E.name==="head").add(v)}var Ms=[["p1","grandma",-1.375,.53,2.18],["p2","student",-1.44,-.57,.96],["p3","marek",-.37,-1,.16],["p4","red",1.44,-.57,-.96],["p5","young",1.375,.53,-2.18],["dealer","vegas",.33,-.905,-.1]],Xp=.045,kd={vegas:[1.1,.8,1.235,.09],red:[1.17,.84,1.15,-.06],grandma:[1.13,.87,1.12,-.06],young:[1.06,.92,1.12,-.03],wiera:[1.09,.92,1.13,-.04]},mM={young:-.4},gM={grandma:["h_old",[1,.96,.93],[1196074,.8,!1]],student:["h_dark",[1,1,1],[11895599,.85,!0,1.08,1.12]],marek:["h_man",[1,.95,.92],[2829366,.95,!0]],red:["h_lady",[1,.97,.96],[1907224,.5,!1]],young:["h_man",[1.06,.98,.92],[9348024,.9,!1]],vegas:["h_lady",[1,.93,.86],[5973104,.42,!1,.98]],bruno:["h_man",[1,.94,.9],[5904930,.95,!0,1.04]],nadia:["h_lady",[.86,.72,.6],[1003351,.45,!1]],wiera:["h_lady",[1,.94,.92],[2043781,.85,!1]],omar:["h_man",[.95,.85,.77],[3555112,.88,!1]]},Yp=["h_man","h_lady","h_old","h_dark"];function _M(r){let t=r.geometry=r.geometry.clone(),e=r.skeleton.bones.findIndex(l=>l.name==="head"),n=t.attributes.skinIndex,i=t.attributes.skinWeight,s=[...t.index.array],a=[],o=l=>{let c=0;for(let h=0;h<4;h+=1)n.getComponent(l,h)===e&&(c+=i.getComponent(l,h));return c>.12};for(let l=0;l<s.length;l+=3)!o(s[l])&&!o(s[l+1])&&!o(s[l+2])&&a.push(s[l],s[l+1],s[l+2]);t.setIndex(a)}function xM(r,t,e,n=.13){let i=r.geometry,s=r.skeleton.bones.map(h=>h.name),a=i.attributes.skinIndex=i.attributes.skinIndex.clone(),o=i.attributes.skinWeight,l=i.attributes.position=i.attributes.position.clone(),c=new I;for(let h of["L","R"]){let u=r.skeleton.boneInverses[s.indexOf("hand"+h)],d=u.clone().invert(),f=[],g=s.indexOf("hand"+h),x=s.indexOf("lower"+h),m=c.setFromMatrixPosition(r.skeleton.boneInverses[s.indexOf("lower"+h)].clone().invert()).applyMatrix4(u).clone().normalize();for(let S=0;S<l.count;S+=1){let M=0;for(let A=0;A<4;A+=1)(a.getComponent(S,A)===g||a.getComponent(S,A)===x)&&(M+=o.getComponent(S,A));let _=c.fromBufferAttribute(l,S).applyMatrix4(u).clone(),v=_.dot(m),E=_.lengthSq()-v*v<e*e;if(M>.5&&E&&v>0&&v<.06)for(let A=0;A<4;A+=1)a.getComponent(S,A)===g&&a.setComponent(S,A,x);M>.5&&E&&v>-.03&&v<n&&f.push([S,_.addScaledVector(m,-v),v])}let p=new bn;for(let[,S,M]of f)M>.034&&M<.055&&p.expandByPoint(S);let y=p.getCenter(new I);y.addScaledVector(m,-y.dot(m));let b=p.getSize(new I),w=Math.min(1,2*t/Math.max(b.x,b.z));for(let[S,M,_]of f){let v=Math.min(1,Math.max(0,1-_/n)),E=v*v*(3-2*v);M.addScaledVector(y,-E).multiplyScalar(1-(1-w)*E);let A=t*1.05+Math.max(0,_-.042)*1.2;_<.07&&M.length()>A&&M.setLength(A),M.addScaledVector(m,_).applyMatrix4(d),l.setXYZ(S,M.x,M.y,M.z)}}}function yM(r,t){let e=r.geometry,n=r.skeleton.bones.map(m=>m.name),i=Object.keys(e.attributes),s=i.map(m=>e.attributes[m].itemSize),a=e.index.array,o=i.map(()=>[]),l=new I,c=e.attributes.skinIndex,h=e.attributes.skinWeight,u=new Float32Array(c.count).fill(1),d=[],f=["L","R"].map(m=>({back:r.skeleton.boneInverses[n.indexOf("hand"+m)],arm:n.map(p=>new RegExp("^(lower|hand|thumb.|f..)"+m+"$").test(p)),finger:n.map(p=>new RegExp("^(thumb.|f..)"+m+"$").test(p))}));for(let m=0;m<c.count;m+=1){i.forEach((p,y)=>{for(let b=0;b<s[y];b+=1)o[y].push(e.attributes[p].getComponent(m,b))});for(let p of f){let y=0,b=0;for(let w=0;w<4;w+=1){let S=c.getComponent(m,w),M=h.getComponent(m,w);p.arm[S]&&(y+=M),p.finger[S]&&(b+=M)}y>.5&&(u[m]=t-l.fromBufferAttribute(e.attributes.position,m).applyMatrix4(p.back).y),b>.2&&(u[m]=Math.min(u[m],-.004))}}let g=new Map,x=(m,p)=>{let y=m<p?m*1e6+p:p*1e6+m;if(g.has(y))return g.get(y);let b=u[m]/(u[m]-u[p]),w=o[0].length/s[0];return i.forEach((S,M)=>{for(let _=0;_<s[M];_+=1){let v=o[M][m*s[M]+_];o[M].push(/^skin/.test(S)?v:v+(o[M][p*s[M]+_]-v)*b)}}),g.set(y,w),w};for(let m=0;m<a.length;m+=3){let p=[a[m],a[m+1],a[m+2]],y=[];p.forEach((b,w)=>{let S=p[(w+1)%3];u[b]>0&&y.push(b),u[b]>0!=u[S]>0&&y.push(u[b]>0?x(b,S):x(S,b))});for(let b=2;b<y.length;b+=1)d.push(y[0],y[b-1],y[b])}r.geometry=new ee,i.forEach((m,p)=>r.geometry.setAttribute(m,new $t(m==="skinIndex"?new Uint16Array(o[p]):new Float32Array(o[p]),s[p]))),r.geometry.setIndex(d)}function vM([r,t,e,n=1,i=1]){let s=new _i([[.024,-.058],[.0305,-.06],[.0318,-.056],[.0308,-.03],[.0298,-.012],[.0288,-.0085],[.0265,-.009],[.0255,-.016]].map(([l,c])=>new gt(l,c)),60),a=s.attributes.position;if(e)for(let l=0;l<a.count;l+=1){let c=Math.round(l/8),h=1+(c%2?.014:-.014);a.setX(l,a.getX(l)*h),a.setZ(l,a.getZ(l)*h)}s.computeVertexNormals();let o=new Zt(s,new me({color:r,roughness:t}));return o.castShadow=o.receiveShadow=!0,o.scale.set(1.07*n,i,1.02*n),o}function MM(r){let t=new _i([[.0195,-.036],[.021,-.0365],[.0218,-.035],[.0221,-.025],[.0218,-.015],[.021,-.0135],[.0195,-.014]].map(([n,i])=>new gt(n,i)),60),e=new Zt(t,new me({color:r,roughness:.42}));return e.castShadow=e.receiveShadow=!0,e.scale.set(1.17,1,1.15),e}function bM(r,t){let e=kd[t],n=new fe;if(n.add(r),!e)return r.position.y+=Xp,n;let[i,,s,a=0]=e,o=r.getObjectByName("head"),l=new I;return r.updateMatrixWorld(!0),o.getWorldPosition(l),r.scale.multiplyScalar(i),r.position.set(0,s+(t==="vegas"?0:Xp)-l.y*i,l.z-l.z*i+a),n}var wM=r=>{let t={L:r(.138,-.53,.066,-.395,8,[16,18,22,28]),R:r(-.15,-.555,-.085,-.415,-8,[24,27,32,38])};return t.L.elbow.set(.2,.45,-.95),t.R.elbow.set(-.21,.45,-.95),t};async function zd(r,t){let e=a=>fetch(An("crew/"+t+"_"+a+".bin")).then(o=>{if(!o.ok)throw new Error("No "+a+" for "+t);return o.arrayBuffer()}),[n,i,s]=await Promise.all([r.loadAsync(An("crew/"+t+".gltf")),aa[t]?e("hair"):null,e("mend")]);return Object.assign(n,{name:t,hair:i,mend:s})}function*oh(r,t,e,n,i,s,a,o){let l=o?"marek":e.name,c=o?$r(e.scene):bM(e.scene,e.name),h=new fe,u=[];c.traverse(p=>{p.isMesh&&u.push(p)});let d=new Set(u.flatMap(p=>[p.material.map,p.material.normalMap,p.material.roughnessMap]).filter(Boolean));!o&&e.mend&&Gp(u.find(p=>p.morphTargetInfluences),u.find(p=>!p.morphTargetInfluences),e.mend,rh),yield;for(let p of u){let y=!!p.morphTargetInfluences;if(y||xM(p,l==="vegas"?.0215:.0255,l==="vegas"?.05:.08),yield,y||yM(p,-.022),o){y?p.visible=!1:_M(p);continue}p.castShadow=p.receiveShadow=!0;for(let b of[p.material.map,p.material.normalMap])b&&(b.anisotropy=8);p.material=rh(p.material,y?[.3,.22,.18]:[.07,.06,.06],y?null:mM[l]??null),y&&e.hair&&Wp(p,e.hair,l),yield}let f=new sh(c,e.animations,t==="dealer"?{home:wM}:{lap:!0});yield,!o&&kd[e.name]&&f.bones.head.scale.setScalar(kd[e.name][1]);let[g,x,m]=gM[l];return f.giveHands(...["L","R"].map(p=>{let y=new ah(n[g],p,x);return y.mesh.castShadow=y.mesh.receiveShadow=!0,y.mesh.material=Object.assign(rh(y.mesh.material,[.3,.22,.18]),{roughness:.55}),y.mesh.material.color.setRGB(...x),y.wear(l==="vegas"?MM(m[0]):vM(m)),y})),h.rotation.y=a,h.position.set(i+Math.sin(a),0,s+Math.cos(a)),h.add(c),r.add(h),h.updateMatrixWorld(!0),f.chin=l==="marek"||l==="red"?-.075:-.113,f.guest=l,f.pictures=d,f.place=h,!o&&t!=="dealer"&&(f.walker=new nh(f,h,l)),c.traverse(p=>{p.isSkinnedMesh&&p.name!=="hand_mesh"&&(p.boundingSphere=new nn(p.worldToLocal(new I(i+Math.sin(a)*.2,.95,s+Math.cos(a)*.2)),.85/p.getWorldScale(new I).x))}),f}var qp=async(r,t)=>{for(;;){let e=r.next();if(e.done)return e.value;t&&await t()}};function Kp(r,t=new Set){r.place.removeFromParent(),r.place.traverse(e=>{if(e.isSkinnedMesh&&e.skeleton.dispose(),!!e.isMesh){e.name!=="hand_mesh"&&!e.userData.shared&&e.geometry.dispose();for(let n of[e.material].flat())n.dispose()}});for(let e of r.pictures)t.has(e)||(e.dispose(),e.source.data?.close?.())}async function Zp(r,t,e,n,i=null){let s={you:await qp(oh(r,"you",t.marek,e,0,1,Math.PI,!0),i)};for(let[a,,o,l,c]of Ms)n[a]&&(s[a]=await qp(oh(r,a,t[n[a]],e,o,l,c),i));return s.dealer.lean=.03,Object.assign(s.dealer.body,{bend:.7,turn:1.3,most:.42,back:.5}),s.dealer.mood={smile:.25,frown:0,browUp:0},s}function Jp(r,t,e){r.forEach((n,i)=>{let s=Math.floor(t/1.3+i*.37);if(n.beat===s)return;n.beat=s;let a=o=>{let l=Math.sin((s*7+i*13+o)*12.9898)*43758.5;return l-Math.floor(l)};if(a(1)<.55){let o=a(2)<.5?"L":"R",l=o==="L"?1:-1;n.hand(o,{at:new I(l*(.05+a(3)*.16),.8,-.38-a(4)*.14),aim:new I(l*a(3)*.1,.768,-.2-a(4)*.14),curl:[30,34,38,44],thumb:20},.6,.06).then(()=>n.goHome(o,.6))}n.look.copy(n.root.worldToLocal(a(5)<.5?e.position.clone():new I((a(6)-.5)*1.6,.8,(a(7)-.5)*.6))),n.mood={smile:a(8)<.3?1:0,frown:a(8)>.8?.8:0,browUp:a(9)*.5}})}var lh=class{constructor({load:t,free:e,next:n,most:i=5}={}){this._load=typeof t=="function"?t:()=>Promise.resolve(),this._free=typeof e=="function"?e:()=>{},this._next=typeof n=="function"?n:()=>null,this._most=Math.max(0,Math.floor(i)),this._seated=new Set,this._leaving=new Set,this._waiting=null,this._loading=null,this._failed=new Set,this._failuresInRow=0,this._gen=0,this._loadToken=0}_count(){return this._seated.size+this._leaving.size+(this._waiting!==null?1:0)+(this._loading!==null?1:0)}_has(t){return this._seated.has(t)||this._leaving.has(t)||this._waiting===t||this._loading===t}_safeFree(t){try{this._free(t)}catch{}}_pump(){if(this._loading!==null||this._waiting!==null||this._count()>=this._most||this._failuresInRow>=3)return;let t=this.loaded;for(let a of this._failed)t.add(a);let e=this._next(t);if(e==null&&this._failed.size>0&&(e=this._next(this.loaded)),e==null||this._has(e))return;let n=this._gen,i=++this._loadToken;this._loading=e;let s;try{s=Promise.resolve(this._load(e))}catch(a){s=Promise.reject(a)}s.then(()=>{n!==this._gen||i!==this._loadToken||this._loading!==e||(this._loading=null,this._waiting=e,this._failed.delete(e),this._failuresInRow=0)},()=>{n!==this._gen||i!==this._loadToken||this._loading!==e||(this._loading=null,this._safeFree(e),this._failed.add(e),this._failuresInRow+=1,this._failuresInRow<3&&this._pump())})}begin(t=[]){this._gen+=1,this._seated.clear(),this._leaving.clear(),this._waiting=null,this._loading=null,this._failed.clear(),this._failuresInRow=0;for(let e of t)e!=null&&this._seated.add(e);this._pump()}again(){this._failuresInRow=0,this._pump()}ready(t){return t==null?!1:this._seated.has(t)||this._waiting===t}sat(t){t!=null&&(this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._leaving.delete(t),this._failed.delete(t),this._seated.add(t),this._failuresInRow=0,this._pump())}leaving(t){t==null||!this._has(t)||(this._seated.delete(t),this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._leaving.add(t))}out(t){t==null||!this._has(t)||(this._seated.delete(t),this._leaving.delete(t),this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._safeFree(t),this._failuresInRow=0,this._pump())}other(){let t=this._waiting;t!==null&&(this._waiting=null,this._safeFree(t),this._pump())}get waiting(){return this._waiting}get loaded(){let t=new Set(this._seated);for(let e of this._leaving)t.add(e);return this._waiting!==null&&t.add(this._waiting),this._loading!==null&&t.add(this._loading),t}};var $p=r=>{let t=document.createElement("canvas"),e=t.getContext("2d"),n=e.createRadialGradient(64,64,0,64,64,64);t.width=t.height=128;for(let[i,s]of r)n.addColorStop(i,`rgba(255,255,255,${s})`);return e.fillStyle=n,e.fillRect(0,0,128,128),new Wn(t)};function jp(r,t){let e=[],n=[],i=new I;t.updateMatrixWorld(!0),t.traverse(a=>{if(!a.isMesh||!a.userData.shade)return;let o=a.geometry.attributes.position;for(let l=0;l<o.count;l+=1){i.fromBufferAttribute(o,l).applyMatrix4(a.matrixWorld);let c=e.find(h=>h.sum.clone().divideScalar(h.n).distanceTo(i)<.4);c?(c.sum.add(i),c.n+=1):e.push({sum:i.clone(),n:1})}});let s=$p([[0,.5],[.18,.26],[.45,.07],[1,0]]);for(let a of e){let o=new Fa(new Dr({map:s,color:new wt().setRGB(1,.62,.32),blending:no,depthWrite:!1,transparent:!0}));o.position.copy(a.sum.divideScalar(a.n)),o.position.multiplyScalar(.9).setY(a.sum.y),o.scale.setScalar(1.15),r.add(o),n.push(o)}return n}var SM=new Ft,EM=new te,TM=new I,AM=new I,Ao=new I,RM=new I(0,1,0),ch=class{constructor(t,e,n,i){this.gifts=i,this.crowd=e,this.chips=n;let s=new Hi(1,1).rotateX(-Math.PI/2);this.mesh=new Gn(s,new Ve({map:$p([[0,.85],[.35,.62],[.7,.18],[1,0]]),color:0,transparent:!0,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-2}),72),this.mesh.frustumCulled=!1,this.mesh.renderOrder=1,t.add(this.mesh)}put(t,e,n,i,s){this.n<72&&this.mesh.setMatrixAt(this.n++,SM.compose(TM.set(t,Bt+4e-4,e),EM.setFromAxisAngle(RM,s),AM.set(n,1,i)))}update(){this.n=0;for(let t of this.crowd.flatMap(e=>[e.palms.L,e.palms.R])){let e=t.digits[2].pts[2];if(Ao.copy(e).applyMatrix4(t.root.matrixWorld),Ao.y<Bt-.03)continue;let n=t.group.getWorldPosition(new I),i=Math.max(0,(n.y+Ao.y)/2-Bt-.02),s=Math.max(0,1-i/.11),a=Ao.x-n.x,o=Ao.z-n.z;s>.05&&this.put(n.x+a*.6,n.z+o*.6,.15*(.5+.5*s),(Math.hypot(a,o)+.08)*(.5+.5*s),Math.atan2(a,o))}for(let t of this.chips.piles.values())t.amount>0&&this.put(t.at.x,t.at.z,.17,.17,0);for(let t of this.gifts?this.gifts.all:[]){let e=t.position.y-Bt,n=1-e/.08,i=t.userData.round*2.7;n>.05&&this.put(t.position.x,t.position.z,i*n,i*n,0)}this.mesh.count=this.n,this.mesh.instanceMatrix.needsUpdate=!0}};var rr=Math.PI/180,tm=[-.01,1.34,.96],Qp=74*rr,CM=7*rr,IM=-50*rr,PM=-76*rr,LM=2.2,oa=Ee.clamp,NM=r=>{let t=oa(r,0,1);return t*t*(3-2*t)},hh=class{constructor(t,e,n){this.camera=t,this.canvas=e,this.begin=n,this.place=new I,this.target=new I(0,.8,0),this.lean=new I,this.shut=!1,this.free=!1,this.yaw=this.pitch=0,this.goal={yaw:0,pitch:0,zoom:1},this.fingers=new Map,this.touched=0,e.addEventListener("pointerdown",i=>{this.fingers.set(i.pointerId,[i.clientX,i.clientY]),e.setPointerCapture?.(i.pointerId)}),e.addEventListener("pointermove",i=>{let s=this.fingers.get(i.pointerId);if(!s||this.shut)return;let a=this.apart(),o=this.fingers.size;this.fingers.set(i.pointerId,[i.clientX,i.clientY]),o>1&&a>0&&this.closer(this.apart()/a);let l=t.fov*rr/t.zoom/Math.max(1,e.clientHeight)/o;this.turn((i.clientX-s[0])*l,(i.clientY-s[1])*l)});for(let i of["pointerup","pointercancel"])e.addEventListener(i,s=>{this.fingers.delete(s.pointerId)});e.addEventListener("wheel",i=>{i.preventDefault(),this.closer(Math.exp(-oa(i.deltaY,-120,120)*.0016))},{passive:!1})}apart(){let[t,e]=[...this.fingers.values()];return e?Math.hypot(t[0]-e[0],t[1]-e[1]):0}get active(){return this.fingers.size>0||performance.now()-this.touched<700}take(){if(this.touched=performance.now(),this.free)return;let t=this.camera.getWorldDirection(new I);this.yaw=this.goal.yaw=Math.atan2(-t.x,-t.z),this.pitch=this.goal.pitch=Math.asin(oa(t.y,-1,1)),this.free=!0,this.begin()}turn(t,e){this.take();let n=Math.max(IM,PM+this.camera.fov/2*rr);this.goal.yaw=oa(this.goal.yaw+t,-Qp,Qp),this.goal.pitch=oa(this.goal.pitch+e,n,CM)}closer(t){this.shut||(this.take(),this.goal.zoom=oa(this.goal.zoom*t,1,LM))}release(){this.free=!1,this.goal.zoom=1}update(t){let e=this.camera,n=1-Math.exp(-t*16);if(Math.abs(e.zoom-this.goal.zoom)>1e-4&&(e.zoom+=(this.goal.zoom-e.zoom)*n,e.updateProjectionMatrix()),e.position.copy(this.place).add(this.lean),!this.free){e.lookAt(this.target);return}this.yaw+=(this.goal.yaw-this.yaw)*n,this.pitch+=(this.goal.pitch-this.pitch)*n,e.position.z-=.18*NM((-this.pitch/rr-17)/20);let i=Math.cos(this.pitch);this.target.set(-Math.sin(this.yaw)*i,Math.sin(this.pitch),-Math.cos(this.yaw)*i).add(e.position),e.lookAt(this.target)}};var em=[{id:"classic",pl:"Klasyczna ziele\u0144",en:"Classic green",dot:"#1f6b45"},{id:"royal-gold",pl:"Kr\xF3lewskie z\u0142oto",en:"Royal Gold",dot:"#c8ad71",felt:["#2f2d2a",.0085],leather:["#8a6326",.022],wood:["#9b7434",.14],line:"#c8ad71",ink:"#e6cf98"},{id:"neon-vegas",pl:"Neonowe Vegas",en:"Neon Vegas",dot:"#8f4fe0",felt:["#35195a",.017],leather:["#4a2f66",.013],wood:["#514061",.1],line:"#42dbe9",ink:"#9feaf2"},{id:"midnight-sapphire",pl:"Nocny szafir",en:"Midnight Sapphire",dot:"#2b62ab",felt:["#143a68",.02],leather:["#273a58",.013],wood:["#394d68",.1],line:"#83aed9",ink:"#c4dcf5"},{id:"crimson-velvet",pl:"Karmazynowy aksamit",en:"Crimson Velvet",dot:"#a32a41",felt:["#641a2b",.019],leather:["#4d2018",.012],wood:["#693524",.1],line:"#c19b55",ink:"#ecd3a0"},{id:"emerald-palace",pl:"Szmaragdowy pa\u0142ac",en:"Emerald Palace",dot:"#1d8a68",felt:["#0a4f50",.016],leather:["#6b4f22",.013],wood:["#34684b",.1],line:"#c6b06b",ink:"#e8dca8"}],uh=[.3,.6,.1],DM={felt:.0191,leather:.0129,wood:.1133},dh=[1,1,1,0];function UM(r,t){if(!r[t])return dh;let[e,n]=r[t],i=new wt(e),s=n/(i.r*uh[0]+i.g*uh[1]+i.b*uh[2])/DM[t];return[i.r*s,i.g*s,i.b*s,1]}var la={felt:{value:new ae(...dh)},leather:{value:new ae(...dh)},wood:{value:new ae(...dh)},ink:{value:new wt(.86,.9,.78)}},nm=`
{ float bright = dot( diffuseColor.rgb, vec3( ${uh.join(", ")} ) ); diffuseColor.rgb = mix( diffuseColor.rgb, dye.rgb * bright, dye.a ); }`,fh=class{constructor(t){this.lines=t.filter(e=>e.userData.kind==="line").map(e=>({material:e.material,own:e.material.color.clone()})),this.id="classic"}use(t){let e=em.find(n=>n.id===t)||em[0];this.id=e.id;for(let n of["felt","leather","wood"])la[n].value.set(...UM(e,n));e.ink?la.ink.value.set(e.ink):la.ink.value.setRGB(.86,.9,.78);for(let n of this.lines)e.line?n.material.color.set(e.line):n.material.color.copy(n.own)}};var FM=.0635,OM=.0889,im=1.6,sm=1.43,BM=new wt(1.7,.6,.05),Hd=new wt(2.6,.95,.08);function kM(){let r=document.createElement("canvas"),t=r.getContext("2d"),e=192,n=256;r.width=e,r.height=n;let i=e/im,s=n/sm,a=(e-i)/2,o=(n-s)/2,l=i*.07;t.strokeStyle="#fff";for(let[h,u]of[[40,.08],[30,.1],[21,.16]])t.globalAlpha=u,t.lineWidth=h,t.beginPath(),t.roundRect(a,o,i,s,l),t.stroke();t.globalAlpha=1,t.globalCompositeOperation="destination-out",t.beginPath(),t.roundRect(a+2,o+2,i-4,s-4,l),t.fill(),t.globalCompositeOperation="source-over",t.lineWidth=9,t.beginPath(),t.roundRect(a,o,i,s,l),t.stroke();let c=new Wn(r);return c.anisotropy=8,c}var Vd=84,ph=class{constructor(t){let e=new Hi(FM*im,OM*sm).rotateX(-Math.PI/2),n=kM();this.marks=Array.from({length:7},()=>{let l=new Zt(e,new Ve({map:n,color:BM,transparent:!0,opacity:0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));return l.renderOrder=2,l.visible=!1,t.add(l),l}),this.own=[],this.won=null,this.level=new Map;let i=new ee;i.setAttribute("position",new $t(new Float32Array(Vd*3),3)),i.setAttribute("color",new $t(new Float32Array(Vd*4),4));let s=document.createElement("canvas"),a=s.getContext("2d");s.width=s.height=32;let o=a.createRadialGradient(16,16,0,16,16,16);o.addColorStop(0,"#fff"),o.addColorStop(.35,"rgba(255,255,255,.7)"),o.addColorStop(1,"rgba(255,255,255,0)"),a.fillStyle=o,a.fillRect(0,0,32,32),this.sparks=new Hs(i,new as({map:new Wn(s),size:.02,vertexColors:!0,transparent:!0,depthWrite:!1})),this.sparks.frustumCulled=!1,this.sparks.visible=!1,this.sparks.renderOrder=3,t.add(this.sparks),this.flight=0}best(t){this.own=t||[]}winning(t){this.won=t}tick(t,e){let n=new Set(this.won||this.own),i=e.filter(a=>n.has(a.code));for(let a of i)this.level.has(a)||this.level.set(a,0);let s=0;for(let[a,o]of this.level){let l=i.includes(a)?1:0,c=o+Math.sign(l-o)*Math.min(Math.abs(l-o),t/.3),h=this.marks[s];if(!l&&c<=0||!e.includes(a)||!h){this.level.delete(a);continue}this.level.set(a,c),h.visible=!0,h.material.opacity=c,h.position.copy(a.position).y+=8e-4,h.rotation.y=a.rotation.y,s+=1}for(;s<this.marks.length;s+=1)this.marks[s].visible=!1}burst(t,e=1){let n=this.flight+=1,i=Math.round(Vd*(.45+.55*e)),s=this.sparks.geometry.attributes.position,a=this.sparks.geometry.attributes.color,o=Array.from({length:i},()=>{let l=Math.random()*Math.PI*2,c=.12+Math.random()*.34;return{x:Math.cos(l)*c,z:Math.sin(l)*c,y:.55+Math.random()*.75,late:Math.random()*.35,glow:.5+Math.random()*1.6,beat:9+Math.random()*14}});return this.sparks.geometry.setDrawRange(0,i),this.sparks.visible=!0,ge(1.9,l=>{n===this.flight&&(o.forEach((c,h)=>{let u=Math.max(0,l*1.9-c.late),d=Math.max(.004,c.y*u-1.05*u*u),f=u>0?c.glow*Math.max(0,1-l)*(.65+.35*Math.sin(u*c.beat)):0;s.setXYZ(h,t.x+c.x*u,Bt+d,t.z+c.z*u),a.setXYZW(h,Hd.r,Hd.g,Hd.b,Math.min(1,f))}),s.needsUpdate=!0,a.needsUpdate=!0,l>=1&&(this.sparks.visible=!1))},ie.line)}};var rm=[{id:"classic",pl:"Gabinet",en:"Study",dot:"#5a3420"},{id:"royal-gold",pl:"Z\u0142ota sala",en:"Golden hall",dot:"#c8ad71",floor:"#1d1812",ceiling:"#1c140b",rim:[1,.66,.34,1.6]},{id:"neon-vegas",pl:"Vegas noc\u0105",en:"Vegas by night",dot:"#8f4fe0",floor:"#17111d",ceiling:"#120b18",rim:[.72,.36,1,2.1]},{id:"midnight-sapphire",pl:"Nad miastem",en:"Above the city",dot:"#2b62ab",floor:"#141a26",ceiling:"#0e131c",rim:[.42,.62,1,1.9]},{id:"crimson-velvet",pl:"Salon karmazynowy",en:"Crimson salon",dot:"#a32a41",floor:"#1e120c",ceiling:"#1c0d07",rim:[1,.5,.3,1.7]},{id:"emerald-palace",pl:"Pa\u0142acowy ogr\xF3d",en:"Palace garden",dot:"#1d8a68",floor:"#141c16",ceiling:"#1b1f14",rim:[1,.86,.6,1.9]}],ca=6.5,bs=3.97,zM=Ee.degToRad(160),Gd=-.6,am=`uniform sampler2D wall; uniform float gain;
vec3 wallAt(vec3 p, float soft) { float a = atan(p.x, -p.z); vec2 q = vec2(a / ${zM.toFixed(5)} + .5, clamp(p.y / ${bs.toFixed(3)}, .004, .996)); return texture2D(wall, q, soft).rgb * gain; }`,om=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,HM={vertexShader:"varying vec3 at; void main(){ at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`#include <common>
varying vec3 at; ${am}
void main(){ vec3 c = wallAt(at, -.4); c *= mix(.55, 1., smoothstep(0., .5, at.y)); gl_FragColor = vec4(c, 1.);${om}`},VM={vertexShader:"varying vec3 at, eye; void main(){ at = position; eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`#include <common>
varying vec3 at, eye; uniform vec3 stone; ${am}
float noise2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rand(i), rand(i + vec2(1., 0.)), f.x), mix(rand(i + vec2(0., 1.)), rand(i + 1.), f.x), f.y); }
void main(){
  vec3 r = normalize(at - eye); float flat_ = 1. - abs(r.y); r.y = -r.y;
  float a = dot(r.xz, r.xz), b = dot(at.xz, r.xz), c = dot(at.xz, at.xz) - ${(ca*ca).toFixed(3)}, t = (-b + sqrt(max(0., b * b - a * c))) / max(a, 1e-4);
  vec3 hit = at + r * t; float cloud = noise2(at.xz * 1.7) * .6 + noise2(at.xz * 5.3) * .4, vein = smoothstep(.02, .0, abs(noise2(at.xz * 1.3 + 7.) - .5)) * .22;
  vec3 mirror = wallAt(hit, 3.4) * smoothstep(${(bs*1.25).toFixed(2)}, ${(bs*.8).toFixed(2)}, hit.y);
  vec3 col = stone * (.75 + .4 * cloud + vein) + mirror * (.10 + .55 * pow(flat_, 3.)) * (.88 + .24 * cloud);
  // the table keeps the light away from the floor under it
  col *= mix(.12, 1., smoothstep(.9, 2.1, length((at.xz - vec2(0., ${(-Gd).toFixed(2)})) * vec2(.8, 1.15))));
  gl_FragColor = vec4(col, 1.);${om}`},mh=class{constructor(t,e,n,i,s){Object.assign(this,{scene:t,own:e,brass:n,rim:i,tex:s,id:"classic",turn:0}),this.old={color:i.color.clone(),power:i.intensity}}build(){let t=this.hall=new fe,e=this.uniforms={wall:{value:null},gain:{value:1},stone:{value:new wt}},n=(i,s,a)=>{let o=new Zt(i,new wn({...s,uniforms:e,side:a}));return o.matrixAutoUpdate=!1,t.add(o),o};n(new ls(ca,ca,bs,72,1,!0).translate(0,bs/2,0),HM,on),n(new Or(ca,48).rotateX(-Math.PI/2),VM,qn),this.ceiling=new Zt(new Or(ca,48).rotateX(Math.PI/2).translate(0,bs,0),new Ve),t.add(this.ceiling),this.lamps(),t.position.z=Gd,t.traverse(i=>{i.castShadow=!1,i.receiveShadow=!1}),this.scene.add(t)}lamps(){let{brass:t}=this,e=t.geometry,n=e.attributes.position,i=new I,s=[],a=new Map;t.updateWorldMatrix(!0,!1);let o=Array.from({length:n.count},(u,d)=>i.fromBufferAttribute(n,d).applyMatrix4(t.matrixWorld).toArray()),l=([u,,d])=>Math.abs(u)<1.35&&d>-1.1,c=e.index.array;for(let u=0;u<c.length;u+=3)l(o[c[u]])&&s.push(c[u],c[u+1],c[u+2]);this.full=e.index,this.part=new $t(new c.constructor(s),1);let h=Math.max(...o.filter(l).map(u=>u[1]));for(let u of o)if(l(u)&&u[1]>h-.02){let d=Math.round(u[0]/.4),f=a.get(d)||a.set(d,[0,0,0]).get(d);f[0]+=u[0],f[1]+=u[2],f[2]+=1}for(let[u,d,f]of a.values())this.hall.add(new Zt(new ls(.006,.006,bs-h+.02,8).translate(u/f,(bs+h)/2,d/f-Gd),t.material))}async use(t){let e=rm.find(s=>s.id===t)||rm[0],n=this.turn+=1,i=null;if(this.id=e.id,e.floor){try{i=await this.tex("rooms/"+e.id+".webp")}catch{return this.use("classic")}if(n!==this.turn)return i.dispose(),this.id;this.hall||this.build(),i.wrapS=is,i.wrapT=mn,i.anisotropy=4,this.uniforms.wall.value?.dispose(),this.uniforms.wall.value=i,this.uniforms.gain.value=e.gain||1,this.uniforms.stone.value.set(e.floor),this.ceiling.material.color.set(e.ceiling),this.rim.color.setRGB(e.rim[0],e.rim[1],e.rim[2]),this.rim.intensity=e.rim[3]}else this.rim.color.copy(this.old.color),this.rim.intensity=this.old.power;this.hall&&(this.hall.visible=!!e.floor,this.brass.geometry.setIndex(e.floor?this.part:this.full));for(let s of this.own)s.visible=!e.floor;return e.id}};var gh={gracz:{from:[-.01,1.33,.98],to:[-.02,.91,-.42],fov:38,wide:.342},karty:{from:[-.02,1.08,.76],to:[-.025,.815,.39],fov:25},stol:{from:[-.03,1.42,.6],to:[-.03,.76,-.05],fov:42,wide:.29},caly:{from:[0,1.72,.56],to:[0,.72,-.34],fov:66,wide:.72},krupierka:{from:[.16,1.2,.36],to:[.24,.79,-.28],fov:34,wide:.27},marek:{from:[-.2,1.2,.14],to:[-.42,.8,-.52],fov:34,wide:.27},odejscie:{from:[0,1.74,1.72],to:[0,.98,-.5],fov:52,wide:.56},p1:{from:[.12,1.36,.46],to:[-1.05,.98,.4],fov:40,wide:.42},p2:{from:[.3,1.3,.72],to:[-1.05,.95,-.36],fov:38,wide:.36},p3:{from:[.08,1.3,.72],to:[-.27,.96,-.75],fov:36,wide:.33},p4:{from:[-.3,1.3,.72],to:[1.05,.95,-.36],fov:38,wide:.36},p5:{from:[-.12,1.36,.46],to:[1.05,.98,.4],fov:40,wide:.42}},cm=`
    vec3 agxContrast(vec3 x){ vec3 a = x * x, b = a * a; return 15.5 * b * a - 40.14 * b * x + 31.96 * b - 6.868 * a * x + .4298 * a + .1191 * x - .00232; }
    vec3 agx(vec3 c){
      c = mat3(.6274, .0691, .0164, .3293, .9195, .0880, .0433, .0113, .8956) * c;
      c = mat3(.856627153315983, .137318972929847, .11189821299995, .0951212405381588, .761241990602591, .0767994186031903, .0482516061458583, .101439036467562, .811302368396859) * c;
      c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.);
      c = agxContrast(c);
      float l = dot(c, vec3(.2126, .7152, .0722)); c = pow(max(c, 0.), vec3(1.13)); c = l + 1.09 * (c - l);
      c = mat3(1.1271005818144368, -.1413297634984383, -.14132976349843826, -.11060664309660323, 1.157823702216272, -.11060664309660294, -.016493938717834573, -.016493938717834257, 1.2519364065950405) * c;
      c = pow(max(c, 0.), vec3(2.2));
      c = mat3(1.6605, -.1246, -.0182, -.5876, 1.1329, -.1006, -.0728, -.0083, 1.1187) * c;
      return clamp(c, 0., 1.);
    }
`;Gt.tonemapping_pars_fragment=Gt.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }",cm+"vec3 CustomToneMapping( vec3 color ) { return agx( color * toneMappingExposure ); }");var lm=1.32;Gt.shadowmap_pars_fragment=Gt.shadowmap_pars_fragment.replace(/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([\s\S]*?\) \* 0\.2;/,"shadow = 0.; for ( int i = 0; i < 5; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 5, .6 ) * radius, shadowCoord.z ) ); shadow *= .2;");function hm(r){let{canvas:t,live:e=!1,still:n=!1,plain:i=!1}=r,s=1,a=1,o=r.hd?"high":"low",l=1.75,c=gh[r.shot]?r.shot:"gracz",h=new Uc({canvas:t,antialias:!0,powerPreference:"high-performance"});h.toneMapping=io,h.toneMappingExposure=lm,h.shadowMap.enabled=!0,h.shadowMap.type=Xs;let u=new Ua,d=new Ze(40,1,.05,12),f=new hh(d,t,()=>{G=!1,r.free?.(!0),c="gracz",M.a.copy(f.place),M.b.fromArray(tm),M.ta.copy(f.target),M.tb.copy(f.target),M.fa=b.uniforms.focus.value,M.fb=1.5,M.t=0,S()}),g=new Ws(new wt().setRGB(1,.82,.64),17,0,Ee.degToRad(66),.3,2);g.position.set(0,2.62,.12),g.castShadow=!0,g.shadow.mapSize.set(1024,1024),g.shadow.camera.near=.6,g.shadow.camera.far=3.6,g.shadow.radius=2.2,g.shadow.bias=-.0016,g.shadow.normalBias=.02,g.shadow.autoUpdate=!1,g.shadow.needsUpdate=!0,u.add(g,g.target);let x=new us(new wt().setRGB(1,.62,.34),1.5),m=new us(new wt().setRGB(.86,.92,1),.3);x.position.set(.4,1.7,-2.2),m.position.set(-.6,1.1,2.4),u.add(x,m);let p=0,y=new Mn(4,4,{type:ln,samples:4,depthTexture:new ni(4,4)}),b=new Gc({uniforms:{tDiffuse:{value:null},tDepth:{value:null},size:{value:new gt},near:{value:.05},far:{value:12},focus:{value:1.6},blur:{value:1},time:{value:0},exposure:{value:1.32}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",fragmentShader:`
    #include <common>
    varying vec2 vUv; uniform sampler2D tDiffuse, tDepth; uniform vec2 size; uniform float near, far, focus, blur, time, exposure;
    float dist(vec2 p){ float z = texture2D(tDepth, p).x; return near * far / (far - z * (far - near)); }
    float coc(float d){ return clamp((1. / focus - 1. / d) * .62 - .14, 0., 1.); }
    ${cm}
    void main(){
      float d = dist(vUv), r = coc(d) * blur * size.y * .016; vec3 c = texture2D(tDiffuse, vUv).rgb; float w = 1.;
      float a0 = rand(gl_FragCoord.xy) * 1.3;
      for (int i = 1; i <= TAPS; i++) {
        float f = sqrt(float(i) / float(TAPS)), a = a0 + float(i) * 2.39996; float R = max(r, blur * size.y * .010) * f; vec2 q = vUv + vec2(cos(a), sin(a)) * R / size;
        float dq = dist(q), k = coc(dq) * blur * size.y * .016; float m = dq > d - .03 ? min(k, r) : k; m = smoothstep(R - 1., R + .5, m); c += min(texture2D(tDiffuse, q).rgb, vec3(6.)) * m; w += m;
      }
      c /= w; vec2 v = vUv - .5; c *= 1. - dot(v, v) * .75; c = agx(c * exposure);
      c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
      c += (rand(vUv + fract(time)) - .5) * .008; gl_FragColor = vec4(c, 1.);
    }`,defines:{TAPS:18}});b.renderToScreen=!0,b.material.toneMapped=!1;function w(){s=t.clientWidth||innerWidth,a=t.clientHeight||innerHeight;let U=s,X=a,K=Math.min(devicePixelRatio||1,o==="high"?2.2:l);h.setPixelRatio(K),h.setSize(U,X,!1),o==="high"&&y.setSize(Math.round(U*K),Math.round(X*K)),b.uniforms.size.value.set(U*K,X*K),d.aspect=U/X,S(!0)}function S(U){let X=gh[c].fov,K=gh[c].wide,st=d.aspect<1&&K?Ee.radToDeg(2*Math.atan(K/d.aspect)):d.aspect<1?Math.min(72,Ee.radToDeg(2*Math.atan(Math.tan(Ee.degToRad(X)/2)/Math.max(.62,d.aspect)))):X,at=s,vt=a,rt=i?0:c==="karty"?.1:.115;d.aspect<1?d.setViewOffset(at,vt,0,vt*rt,at,vt):d.setViewOffset(at,vt,0,vt*(i?0:.07),at,vt),U&&(d.fov=st),M.va=d.fov,M.vb=st,d.updateProjectionMatrix()}let M={t:1,va:40,vb:40,a:new I,b:new I,ta:new I,tb:new I,fa:1.6,fb:1.6};function _(U,X){c=U;let K=gh[U];f.release(),M.a.copy(d.position).sub(f.lean),M.b.fromArray(K.from),M.ta.copy(f.target),M.tb.fromArray(K.to),U==="odejscie"&&d.aspect>1.2&&(M.tb.x-=.7),M.fa=b.uniforms.focus.value,M.fb=K.focus||M.b.distanceTo(M.tb),M.t=X?.999:0,S(X)}let v=new Br,E=new Promise((U,X)=>{v.onLoad=U,v.onError=K=>X(new Error("Not loaded: "+K))});E.catch(()=>{}),v.onProgress=(U,X,K)=>{D||r.progress?.(X/K)};let A=new hs(v),P=(U,X,K)=>{let st=A.load(An(U));return st.colorSpace=X?De:ai,st.flipY=!1,st.anisotropy=8,K&&(st.wrapS=st.wrapT=Hn,st.repeat.set(K,K)),st},F=(U,X,K)=>new wt().setRGB(U,X,K),N=(U,X,K,st)=>new me({map:P(U+"_diff.webp",!0,X),normalMap:P(U+"_nor.webp",!1,X),roughnessMap:st&&st.roughness?null:P(U+"_rough.webp",!1,X),color:F(...K),...st});function B(U){return U.name="wall",U}let q=U=>{U.fragmentShader=U.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = mix( vec3( dot( outgoingLight, vec3( .3, .55, .15 ) ) ) * vec3( 1.16, .94, .66 ), outgoingLight, .38 ) * .72 + vec3( .0030, .0023, .0017 );
#include <opaque_fragment>`)};function H(U){let X=U.materials;return{felt:new Ka({name:"pool",map:P("scuba_suede_diff.webp",!0,X.felt.scale),normalMap:P("scuba_suede_nor.webp",!1,X.felt.scale),normalScale:new gt(1.6,1.6),color:F(.045,.25,.12)}),leather:N("brown_leather",X.leather.scale,X.leather.tint,{normalScale:new gt(1.5,1.5)}),wood:N("sapele_veneer",X.wood.scale,X.wood.tint,{roughness:.28}),wall:B(new Ve({map:P("sapele_veneer_diff.webp",!0,X.wall.scale),color:F(...X.wall.tint)})),floor:new Ve({map:P("herringbone_parquet_diff.webp",!0,X.floor.scale),color:F(...X.floor.tint)}),brass:new me({color:F(.78,.53,.24),metalness:1,roughness:.24}),lampin:new me({color:F(.9,.85,.75),roughness:.5,side:Fe}),bulb:new Ve({color:F(30,21.6,12.6)}),shade:new Ve({color:F(3.2,2,1)}),line:new me({color:F(.62,.52,.3),roughness:.8}),thread:new me({color:F(.55,.42,.3),roughness:.8}),dark:new me({color:F(.02,.02,.02),roughness:.5}),cards:new Ve}}function W(U){let X=U.clone();return X.onBeforeCompile=K=>{K.vertexShader=K.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <project_vertex>",`#include <project_vertex>
vN = normalMatrix * normal; vE = -mvPosition.xyz;`),K.fragmentShader=K.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <opaque_fragment>",`float mid = pow( abs( dot( normalize( vN ), normalize( vE ) ) ), 1.6 ); outgoingLight *= mix( vec3( .30, .17, .09 ), vec3( .85, .74, .55 ), mid );
#include <opaque_fragment>`)},X}let O={x:0,z:.205,w:.44,h:.269},V=null;function J(U){U.uniforms.mark={value:V||(V=P("felt_mark.webp",!1))},U.uniforms.inkColor=la.ink,U.vertexShader=U.vertexShader.replace("#include <common>",`#include <common>
varying vec2 onTable;`).replace("#include <project_vertex>",`#include <project_vertex>
onTable = ( modelMatrix * vec4( transformed, 1. ) ).xz;`),U.fragmentShader=U.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 onTable; uniform sampler2D mark; uniform vec3 inkColor;`).replace("#include <map_fragment>",`#include <map_fragment>
{ vec2 q = ( onTable - vec2( ${O.x.toFixed(3)}, ${O.z.toFixed(3)} ) ) / vec2( ${O.w.toFixed(3)}, ${O.h.toFixed(3)} ) + .5; vec2 in2 = step( abs( q - .5 ), vec2( .5 ) ); float ink = texture2D( mark, q ).r * in2.x * in2.y; float weave = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, inkColor * ( .06 + weave * 1.5 ), ink * .52 ); }
{ float d = length( onTable * vec2( .72, 1.15 ) ); diffuseColor.rgb *= mix( 1.3, .3, smoothstep( .0, 1.0, d ) ); }`)}function ot(U,X,K,st=null){if(U.isMeshBasicMaterial&&!U.map)return U;let at=U.clone();return at.lightMap=X,at.lightMapIntensity=K*Math.PI,at.isMeshBasicMaterial?(at.onBeforeCompile=q,at):(at.onBeforeCompile=vt=>{U.name==="pool"&&J(vt),st&&(vt.uniforms.dye=st,vt.fragmentShader=vt.fragmentShader.replace("#include <common>",`#include <common>
uniform vec4 dye;`).replace("#include <map_fragment>","#include <map_fragment>"+nm)),vt.fragmentShader=vt.fragmentShader.replace("#include <lights_fragment_maps>",Gt.lights_fragment_maps.replace("irradiance += getIBLIrradiance( geometryNormal );","")+`
#if defined(USE_LIGHTMAP) && defined(RE_IndirectSpecular)
 float lmL = clamp(dot(lightMapIrradiance, vec3(.33)) * 14., .06, 1.); radiance *= lmL;
 #ifdef USE_CLEARCOAT
 clearcoatRadiance *= lmL;
 #endif
#endif`)},at.customProgramCacheKey=()=>"baked-"+U.name+(st?"-dye":""),at)}let lt=null,k=[],D=null,j=new th,tt=null,ut=null,ct=null,Ct=null,re=null,It=null,jt=null,oe=!1,Ot=()=>{if(oe)throw new Error("The table was closed")};async function Re(U,{next:X=null,look:K=null,breathe:st=null}={}){v.itemStart("scene");let at=new vo(v),vt=await(await fetch(An("scene.json"))).json();Ot();let[rt,pt,yt,...dt]=await Promise.all([new zc(v).loadAsync(An("env.hdr")),at.loadAsync(An("scene.glb")),at.loadAsync(An("gifts/cake.gltf")),...[...new Set(["marek",...Object.values(U)])].filter(Boolean).map(Pt=>zd(at,Pt))]);Ot();let At=Object.fromEntries(await Promise.all(Yp.map(async Pt=>{let[Ge,Ji]=await Promise.all([at.loadAsync(An("hands/"+Pt+".gltf")),fetch(An("hands/"+Pt+".json")).then(Ii=>Ii.json())]);return[Pt,{data:Ji,copy:()=>$r(Ge.scene)}]})));Ot(),rt.mapping=Ks;let Yt=new Kr(h);u.environment=Yt.fromEquirectangular(rt).texture,rt.dispose();let Ne=H(vt),Ln=[],ze=Object.assign([],{room:[]}),On=null;pt.scene.traverse(Pt=>{var Ii;if(!Pt.isMesh)return;let Ge=["props",...Object.keys(vt.lightmaps)].find(Ss=>Pt.name.startsWith(Ss)||Pt.parent&&Pt.parent.name.startsWith(Ss));if(Ge==="props"){Ln.push(Pt);return}let Ji=Ne[Ii="lm_"+Ge]||(Ne[Ii]=Object.assign(P("lm_"+Ge+".webp",!0),{channel:1}));Pt.userData.kind=Pt.material.name,Pt.userData.shade=Pt.material.name==="shade"||Pt.material.name==="lampshade",Pt.material=ot(Ne[Pt.material.name]||Ne.dark,Ji,vt.lightmaps[Ge],Ge==="table"?la[Pt.userData.kind]:null),Ge==="table"&&ze.push(Pt),(Ge==="room"||Pt.userData.shade)&&ze.room.push(Pt),Pt.userData.kind==="brass"&&(On=Pt),Pt.receiveShadow=!0,Pt.castShadow=Ge==="table"&&Pt.material.name!=="felt"}),pt.scene.traverse(Pt=>{Pt.isMesh&&Pt.userData.shade&&(Pt.material=W(Pt.material))});for(let Pt of Ln)Pt.removeFromParent();u.add(pt.scene);let hi=jp(u,pt.scene);Ct=new fh(ze),re=new mh(u,[...ze.room,...hi],On,x,Pt=>new hs().loadAsync(An(Pt)).then(Ge=>(Ge.colorSpace=De,Ge))),K&&(Ct.use(K.table),await re.use(K.room)),Ot(),It=new ph(u),lt=await Zp(u,Object.fromEntries(dt.map(Pt=>[Pt.name,Pt])),At,U,st),Ot(),tt=new qc(P),u.add(tt),ct=new $c(u,{tex:P,cake:yt.scene});let Ro=Object.fromEntries(Ms.map(([Pt,,Ge,Ji,Ii])=>[Pt,{x:Ge,z:Ji,yaw:Ii}]));if(k=Object.values(lt),ut=new ch(u,k,tt,ct),D=new(e?Qc:na)({scene:u,chips:tt,materials:Ep(P),people:lt,sound:j,gifts:ct,seats:Ro,chairs:Op(pt.scene,Ms),camera:{position:()=>d.position,name:()=>c,shot:Pt=>{if(Pt==="odejscie")f.shut=!0,G=!0,r.free?.(!1);else if(f.shut)return;G&&_(Pt)}}}),D.shine=It,v.itemEnd("scene"),await E,Ot(),st?await h.compileAsync(u,d):h.compile(u,d),Ot(),!!X){for(let[Pt]of Ms)U[Pt]||D.chairs[Pt].put(.14,.22);jt=new lh({load:Pt=>pe(Pt,At),free:ue,next:X}),D.gone=Pt=>jt.out(Pt),jt.begin(Object.entries(U).filter(([Pt,Ge])=>Ge&&Pt!=="dealer").map(([,Pt])=>Pt))}}let le=new vo,Me=()=>new Promise(U=>{setTimeout(U,40)});async function pe(U,X){Ot();let K=await zd(le,U);Ot();let st=oh(u,"guest",K,X,0,3,0),at=null;for(;!at;){await Me(),Ot();let vt=st.next();vt.done&&(at=vt.value)}at.place.visible=!1,D.cast[U]=at,await h.compileAsync(at.place,d,u);for(let vt of at.pictures)await Me(),Ot(),h.initTexture(vt);Ot(),k.push(at)}function ue(U){let X=D.cast[U];if(!X)return;delete D.cast[U];let K=k.indexOf(X);K>=0&&k.splice(K,1),Kp(X,lt.you.pictures)}let he=new I,Be=new Map;function tn(){let U=L.plates;if(!U||!lt)return;let X=s,K=a,st=c==="karty",at=X<520?134:74,vt=[],rt=D&&D.shown.size>0&&["caly","stol","gracz","odejscie"].includes(c);for(let[pt]of Ms){if(pt==="dealer")continue;if(lt[pt])lt[pt].bones.head.getWorldPosition(he);else if(U.head)he.set(Ms.find(Yt=>Yt[0]===pt)[2],1.24,Ms.find(Yt=>Yt[0]===pt)[3]);else{U.plate(pt,0,0,!1),Be.delete(pt);continue}he.y+=X>K?-.3:.33,he.project(d);let yt=(he.x*.5+.5)*X,dt=(.5-he.y*.5)*K,At=he.z<1;if(U.head?.(pt,At?yt:X-yt,dt,At),D&&D.shown.has(pt)){let Yt=U.size(pt),Ne=Yt[0]||96,Ln=Yt[1]||96;if(At&&(rt||yt>-30&&yt<X+30&&dt<K*.62)){vt.push({id:pt,x:yt,y:dt,sw:Ne+6,sh:Ln+6});continue}Be.delete(pt)}U.plate(pt,Math.min(X-52,Math.max(52,yt)),Math.max(at,dt),!st&&At&&yt>-30&&yt<X+30&&dt<K*.62)}vt.length?Ye(vt,X,K,at-22):Be.clear(),U.arrange?.(X,K,at)}function Ye(U,X,K,st){let at=K*(X<K?.6:.66),vt=pt=>{pt.x=Math.min(X-pt.sw/2,Math.max(pt.sw/2,pt.x)),pt.y=Math.min(at-pt.sh/2,Math.max(st+pt.sh/2,pt.y))},rt=!1;U.forEach(vt);for(let pt=0;pt<24&&!rt;pt+=1){rt=!0;for(let yt=0;yt<U.length;yt+=1)for(let dt=yt+1;dt<U.length;dt+=1){let At=U[yt],Yt=U[dt],Ne=Yt.x-At.x,Ln=Yt.y-At.y,ze=(At.sw+Yt.sw)/2-Math.abs(Ne),On=(At.sh+Yt.sh)/2-Math.abs(Ln);if(!(ze<=.5||On<=.5)){if(rt=!1,ze<On||at-st<At.sh+Yt.sh){let hi=(Ne<0?-1:1)*ze/2;At.x-=hi,Yt.x+=hi}else{let hi=(Ln<0?-1:1)*On/2;At.y-=hi,Yt.y+=hi}vt(At),vt(Yt)}}}if(!rt){let pt=Math.max(1,Math.floor((at-st)/Math.max(...U.map(At=>At.sh)))),yt=Math.ceil(U.length/pt),dt=U.slice().sort((At,Yt)=>At.y-Yt.y);for(let At=0;At<pt;At+=1){let Yt=dt.slice(At*yt,(At+1)*yt).sort((ze,On)=>ze.x-On.x),Ne=Math.max(0,X-Yt.reduce((ze,On)=>ze+On.sw,0))/Math.max(1,Yt.length-1),Ln=Yt.length>1?0:X/2-(Yt[0]?.sw||0)/2;for(let ze of Yt)ze.x=Ln+ze.sw/2,ze.y=st+ze.sh*(At+.5),Ln+=ze.sw+Ne}}for(let pt of U){let yt=Be.get(pt.id);yt&&(pt.x=yt.x+(pt.x-yt.x)*.25,pt.y=yt.y+(pt.y-yt.y)*.25),Be.set(pt.id,{x:pt.x,y:pt.y}),L.plates.plate(pt.id,pt.x,pt.y,c!=="karty")}}let G=!0,hn=0,Te=0,we={triangles:0},ft=0,ke=0,Ht=new gi,qt=new Ft;function C(U,X=!1){if(ft+=U,r.afterStep?.(U,X),M.t<1){M.t=Math.min(1,M.t+U/1.1);let K=M.t*M.t*(3-2*M.t);f.place.lerpVectors(M.a,M.b,K),f.free||f.target.lerpVectors(M.ta,M.tb,K),d.fov!==M.vb&&(d.fov=M.va+(M.vb-M.va)*K,d.updateProjectionMatrix()),b.uniforms.focus.value=M.fa+(M.fb-M.fa)*K,h.toneMappingExposure+=((c==="karty"?1.75:1)*lm-h.toneMappingExposure)*K,b.uniforms.exposure.value=h.toneMappingExposure}lt&&lt.you.leaning(f.lean),f.update(U),Tp(U),L.everyFrame?.(U),D&&!L.meter?D.tick(ft):lt&&Jp(Object.values(lt),ft,d),lt&&(ke+=1,d.updateMatrixWorld(),Ht.setFromProjectionMatrix(qt.multiplyMatrices(d.projectionMatrix,d.matrixWorldInverse)),k.forEach((K,st)=>{K.walker&&!K.walker.place.visible||(K.late=(K.late||0)+U,!(!n&&!Ht.intersectsObject(K.head)&&(ke+st)%4)&&(K.update(ft,K.late),K.late=0))})),It&&D&&It.tick(U,D.open()),ct&&ct.tick(ft),ut&&ut.update(),b.uniforms.time.value=ft}function T(U){let X=performance.now();C(U),Te=performance.now()-X,p+=1;let K=k.some(st=>st.speed>.12);(n||p>=(K?2:8))&&(g.shadow.needsUpdate=!0,p=0),o==="high"?(b.uniforms.tDepth.value=y.depthTexture,h.setRenderTarget(y),h.render(u,d),we={triangles:h.info.render.triangles},h.autoClear=!1,b.render(h,null,y),h.autoClear=!0):(h.setRenderTarget(null),h.render(u,d),we={triangles:h.info.render.triangles}),tn()}let Y=0;function ht(U,X){X||(Y=Math.max(0,Y+(U>44?1:-.5)),Y>45&&l>1.25&&(l-=.25,Y=0,w()))}let it=!1,mt=()=>r.behind?.()||0;async function xt(){it=!0;try{for(let U=0;U<400&&mt()>1&&!L.yourTurn&&!oe&&!L.paused;U+=1)C(.05,!0),await new Promise(X=>{let K=new MessageChannel;K.port1.onmessage=X,K.port2.postMessage(0)});r.caughtUp?.(L.yourTurn)}finally{it=!1}}function et(U){if(!oe){if(!r.failed)throw U;r.failed(U)}}function nt(U){if(oe||(requestAnimationFrame(nt),document.hidden||it||L.paused))return;if(mt()>4&&!L.yourTurn){xt().catch(et);return}let X=U-hn,K=f.active||L.meter,st=L.yourTurn&&M.t>=1&&U-L.waiting>3e3;if(!(X<(K?13:st?46:30))){try{T(Math.min(.05,Math.max(0,X/1e3))*L.tempo)}catch(at){et(at);return}X>50&&X<1e3&&r.afterStep?.(X/1e3-.05,!1),o==="low"&&!L.meter&&X<500&&ht(X,st),hn=U,L.meter&&X<1e3&&L.meter.frame(X,Te,we)}}async function _t(U,X=12,K=!0){let st=Math.max(1,Math.round(U*X));for(let at=0;at<st;at+=1)K&&at===st-1?T(1/X):C(1/X),await null,await null,await null,await new Promise(vt=>{let rt=new MessageChannel;rt.port1.onmessage=vt,rt.port2.postMessage(0)})}function Rt(){oe=!0,j.close(),Ap(),u.traverse(U=>{if(U.isMesh){U.geometry.dispose();for(let X of[U.material].flat()){for(let K of Object.values(X))K?.isTexture&&K.dispose();X.dispose()}}}),u.environment?.dispose(),y.dispose(),h.dispose(),h.forceContextLoss()}w(),_(c,!0);let L={yourTurn:!1,waiting:0,tempo:1,paused:!1,meter:null,plates:r.plates||null,everyFrame:r.everyFrame||null,start:Re,close:Rt,resize:w,go:_,step:C,frame:T,catchUp:xt,run:_t,sound:j,renderer:h,camera:d,controls:f,scene:u,busy:()=>Rp()>0||k.some(U=>U.keep||U.carrying||U.films?.R||U.films?.L),play:()=>{hn=performance.now(),requestAnimationFrame(nt)},cut:()=>{M.t=Math.max(M.t,.999)},home:()=>{G=!0,r.free?.(!1),_("gracz")},setQuality:U=>{o=U,w()},focus:U=>{b.uniforms.focus.value=U},get quality(){return o},get shot(){return c},get still(){return n},get director(){return D},get people(){return lt},get crowd(){return k},get chips(){return tt},get gifts(){return ct},get shine(){return It},get themes(){return Ct},get rooms(){return re},get foyer(){return jt}};return L}var ve=(r,t,e)=>{let n=document.createElement(r);return n.className=t,e!==void 0&&(n.textContent=e),n},Ci=["you","p1","p2","p3","p4","p5"],GM={S:"\u2660",H:"\u2665",D:"\u2666",C:"\u2663"},um={pl:{FOLD:"Pas",CHECK:"Czeka",CALL:"Sprawdza",BET:"Stawia",RAISE:"Podbija",allIn:"All in",blind:"Blind",pot:"Pula",you:"Ty",sound:"D\u017Awi\u0119k",camera:"Wr\xF3\u0107 na swoje miejsce"},en:{FOLD:"Fold",CHECK:"Check",CALL:"Call",BET:"Bet",RAISE:"Raise",allIn:"All in",blind:"Blind",pot:"Pot",you:"You",sound:"Sound",camera:"Back to your seat"}};function dm(r,{lang:t="en",onSound:e,onCamera:n,onTap:i}={}){let s=um[t]||um.en,a=new Intl.NumberFormat(t),o=ve("div","table3d-plates"),l={};o.hidden=!0;let c=ve("div","table3d-pot");o.append(c);let h=ve("div","table3d-own"),u=ve("div","table3d-hint"),d=ve("span","table3d-hint__name"),f=ve("div","table3d-hint__cards");u.append(d,f),u.hidden=!0,o.append(h);for(let k of Ci){let D=ve("div","table3d-plate"+(k==="you"?" table3d-plate--you":"")),j=ve("div","table3d-plate__head"),tt=ve("img","table3d-plate__photo"),ut=ve("span","table3d-plate__name"),ct=ve("img","table3d-plate__badge"),Ct=ve("span","table3d-plate__nice","\u{1F44D}"),re=ve("div","table3d-plate__note"),It=ve("span","table3d-plate__dealer","D"),jt=ve("div","table3d-plate__line"),oe=ve("strong","table3d-plate__stack"),Ot=ve("span","table3d-plate__act"),Re=ve("div","table3d-plate__open"),le=ve("div","table3d-plate__hand"),Me=ve("div","table3d-plate__clock"),pe=ve("i","table3d-plate__bar");tt.alt="",tt.decoding=ct.decoding="async";for(let ue of[tt,ct])ue.addEventListener("error",()=>{ue.hidden=!0}),ue.addEventListener("load",()=>{ue.hidden=!ue.dataset.url,w(l[k])});j.append(tt,ut,ct,It),jt.append(oe,Ot),Me.append(pe),D.append(j,jt,re,Re,le,Me,Ct),tt.hidden=ct.hidden=Ct.hidden=re.hidden=It.hidden=Ot.hidden=Re.hidden=le.hidden=Me.hidden=D.hidden=!0,k==="you"?h.append(u,D):(o.append(D),D.tabIndex=0,D.setAttribute("role","button"),D.addEventListener("click",()=>i?.(k)),D.addEventListener("keydown",ue=>{(ue.key==="Enter"||ue.key===" ")&&(ue.preventDefault(),i?.(k))})),l[k]={box:D,name:ut,photo:tt,badge:ct,nice:Ct,note:re,head:null,dealer:It,stack:oe,act:Ot,open:Re,hand:le,track:Me,bar:pe,user:null,seen:!1,x:0,y:0,size:null}}let g=(k,D)=>{let j=ve("button","table3d-button");return j.type="button",j.setAttribute("aria-label",D),j.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+k+'"/></svg>',j},x=ve("div","table3d-tools"),m=g("M4 9v6h4l5 4V5L8 9H4Zm12-1a5 5 0 0 1 0 8m2.5-10.5a9 9 0 0 1 0 13",s.sound),p=g("M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5",s.camera),y={sound:!0};try{y.sound=localStorage.getItem("poker:table3d:sound")!=="off"}catch{}m.setAttribute("aria-pressed",String(y.sound)),m.addEventListener("click",()=>{y.sound=!y.sound,m.setAttribute("aria-pressed",String(y.sound));try{localStorage.setItem("poker:table3d:sound",y.sound?"on":"off")}catch{}e?.(y.sound)}),p.hidden=!0,p.addEventListener("click",()=>n?.()),x.append(p,m),o.append(x),r.append(o);let b=(k,D)=>{k.textContent!==D&&(k.textContent=D)},w=k=>{k.size=null},S=(k,D)=>k.size?.[0]?k.size:k.size=[D.offsetWidth,D.offsetHeight],M=k=>{let D=!!k.user&&(k.seen||k===l.you);k.box.hidden===D&&(k.box.hidden=!D,w(k))},_=(k,D,j="")=>{b(k.act,D||""),k.act.hidden=!D,k.act.dataset.kind=j,w(k)},v=k=>{for(let D of Ci)k&&l[D].user&&(b(l[D].stack,a.format(k[D]||0)),w(l[D]))},E=k=>{c.hidden=!(k>0),k>0&&b(c,s.pot+" "+a.format(k))},A=k=>{for(let D of Ci)l[D].box.classList.toggle("is-turn",D===k),D!==k&&(l[D].track.hidden=!0)},P=k=>{for(let D of Ci)l[D].dealer.hidden=D!==k},F=k=>{let D=ve("span","table3d-card"+("HD".includes(k[1])?" is-red":""));return D.append(ve("b","",k[0]==="T"?"10":k[0]),ve("i","",GM[k[1]]||"")),D},N=null,B=(k=N)=>{if(N=k,u.hidden=!k||!l.you.open.hidden,u.hidden)return;b(d,k.name||"");let D=k.cards.join();u.dataset.cards!==D&&(u.dataset.cards=D,f.replaceChildren(...k.cards.map(F)))},q=(k,D,j)=>{let tt=l[k];tt.open.replaceChildren(...(D||[]).map(F)),tt.open.hidden=!D,b(tt.hand,j?.name||""),tt.hand.hidden=!j?.name,D&&_(tt,""),w(tt),k==="you"&&B()},H=(k,D,j="")=>{k.dataset.url!==(D||"")&&(k.dataset.url=D||"",k.hidden=!0,D?k.src=D:k.removeAttribute("src")),k.title=k.alt=j},W=new Map,O=(k,D=()=>!1)=>{for(let[j,tt]of W)!D(tt.chair,tt.user)&&(k.some(ut=>ut.id===j)||tt.to&&performance.now()-tt.since<3e3)||(tt.node.remove(),W.delete(j));for(let j of k){if(W.has(j.id))continue;let tt=ve("div","table3d-bubble"+(j.chair==="you"?" table3d-bubble--you":"")),ut=ve("b","table3d-bubble__who",l[j.chair].name.textContent);tt.setAttribute("role","status"),tt.append(ut,ve("span","table3d-bubble__emoji",j.emoji),ve("span","table3d-bubble__text",j.text+(j.to?" \u2192 "+j.to:""))),ut.hidden=!0,j.chair==="you"?h.prepend(tt):o.append(tt),W.set(j.id,{node:tt,who:ut,chair:j.chair,user:j.user,to:j.to,since:performance.now(),size:null,far:null})}},V=(k,D,j)=>{if(!W.size)return;let tt=[],ut={right:h.offsetLeft+h.offsetWidth,top:h.offsetTop};for(let ct of W.values()){let Ct=l[ct.chair];if(ct.chair==="you")continue;if(!Ct.user||!Ct.head){ct.node.hidden=!0;continue}let re=Ct.box.hidden,[It,jt,oe]=Ct.head,Ot=!oe||It<0||It>k,Re=re&&Ot?It<k/2?"left":"right":"";ct.node.dataset.side!==Re&&(ct.node.dataset.side=Re,ct.size=null),(ct.far!==re||ct.node.hidden)&&(ct.far=re,ct.node.hidden=!1,ct.who.hidden=!re,ct.size=null);let[le,Me]=S(ct,ct.node),pe=re?[0,0]:S(Ct,Ct.box),ue=re?Ot?It<k/2?0:k:It:Ct.x,he=re?oe?jt:D*.4:Ct.y-pe[1]/2-Me/2-5;!re&&he-Me/2<j-30&&(he=Ct.y+pe[1]/2+Me/2+5,ue+=(ue<k/2?1:-1)*(le/2+48)),ue=Math.min(k-le/2-8,Math.max(le/2+8,ue)),he=Math.min(D*.56,Math.max(j-30+Me/2,he)),he+Me/2>ut.top-4&&ue-le/2<ut.right+6&&(ue=ut.right+8+le/2);for(let Be=0;Be<6;Be+=1){let tn=tt.find(Ye=>Math.abs(Ye.x-ue)<(Ye.w+le)/2+4&&Math.abs(Ye.y-he)<(Ye.h+Me)/2+4);if(!tn)break;he=tn.y+(tn.h+Me)/2+5}tt.push({x:ue,y:he,w:le,h:Me}),ct.node.style.transform="translate("+Math.round(ue)+"px,"+Math.round(he)+"px) translate(-50%,-50%)"}},J=k=>{_(l[k],""),q(k,null,null),l[k].box.classList.remove("is-folded","is-winner")},ot=()=>Ci.forEach(J),lt=k=>l[k].box.classList.add("is-folded");return{buttons:y,free(k){p.hidden=!k},show(k){o.hidden=!k},seats(k){Ci.forEach((D,j)=>{l[D].box.dataset.seatNo=k[j]||""})},people(k,D){for(let j of Ci){let tt=l[j],ut=k[j]?D(k[j]):null;tt.user!==(k[j]||null)&&(J(j),tt.box.classList.remove("is-turn"),tt.track.hidden=tt.dealer.hidden=!0),tt.user=k[j]||null;let ct=[tt.name.textContent,tt.photo.dataset.url,tt.badge.dataset.url,tt.note.textContent].join("|");b(tt.name,j==="you"?s.you:ut?.name||""),H(tt.photo,ut&&!ut.isBot?ut.avatar:null),H(tt.badge,ut?.badge?"/img/supporter/supporter-"+ut.badge.tier+"-small.svg":null,ut?.badge?.label),b(tt.note,ut?.note||""),tt.note.hidden=!ut?.note,M(tt),ct!==[tt.name.textContent,tt.photo.dataset.url,tt.badge.dataset.url,tt.note.textContent].join("|")&&w(tt)}},away(k,D){let j=l[k];j.user===D&&(j.user=null,j.box.classList.remove("is-turn","is-folded","is-winner"),M(j))},state(k){ot(),v(k.stacks),P(k.button),k.folded.forEach(D=>D&&lt(D)),A(k.actor);for(let[D,j]of Object.entries(k.shown))q(D,j,null);E(k.pot)},hand(k){ot(),P(k.button),v(k.stacks),A(null),E(0)},turn:A,best:k=>B(k),bubbles:O,arrange:V,head(k,D,j,tt){l[k].head=[D,j,tt]},offers(k){for(let D of Ci)l[D].nice.hidden=!k.includes(D)},street(){A(null);for(let k of Ci)!l[k].box.classList.contains("is-folded")&&l[k].act.dataset.kind!=="allin"&&_(l[k],"")},stacks:v,reveal:q,event(k){if(k.stacks&&v(k.stacks),k.pot!==void 0&&E(k.pot),k.type==="blind"&&_(l[k.who],s.blind+" "+a.format(k.amount)),k.type!=="action")return;A(null);let D=k.amount>0?" "+a.format(k.amount):"";_(l[k.who],(k.allIn?s.allIn:s[k.action])+D,k.allIn?"allin":k.action.toLowerCase()),k.action==="FOLD"&&lt(k.who)},award(k,D){A(null);for(let j of D)l[j].box.classList.add("is-winner"),_(l[j],"+"+a.format(k[j]||0),"win")},clock(k,D){let j=k&&D(k.userId),tt=j&&l[j];if(!tt||!(k.totalMs>0)){for(let ut of Ci)l[ut].track.hidden=!0;return}tt.track.hidden=!1,tt.track.classList.toggle("is-short",k.leftMs<5e3),tt.bar.style.transform="scaleX("+Math.max(0,Math.min(1,k.leftMs/k.totalMs)).toFixed(3)+")"},plate(k,D,j,tt){let ut=l[k];if(k==="you"||(ut.seen!==tt&&(ut.seen=tt,M(ut)),!tt||!ut.user))return;let ct=Math.round(D),Ct=Math.round(j);ct===ut.x&&Ct===ut.y||(ut.x=ct,ut.y=Ct,ut.box.style.transform="translate("+ct+"px,"+Ct+"px) translate(-50%,-50%)")},size(k){let D=l[k];return D.box.hidden?[0,0]:S(D,D.box)},close(){o.remove()}}}var WM={PREFLOP:"FLOP",FLOP:"TURN",TURN:"RIVER"},fm=new Set(["PREFLOP","FLOP","TURN","RIVER"]);function Qe(r){return!!r&&typeof r=="object"&&!Array.isArray(r)}function ua(r,t){return Object.prototype.hasOwnProperty.call(r,t)}function ha(r,t){return r.length===t.length&&r.every((e,n)=>e===t[n])}function _h(r,t,e){return Object.keys(r).length===e.length&&e.every(n=>ua(r,n)&&r[n]===t[n])}function Zi(r){return typeof r=="number"?r:typeof r=="string"&&r.trim()?Number(r):NaN}function Wd(r){return Object.fromEntries(Object.entries(r).filter(([,t])=>t===null||["string","number","boolean"].includes(typeof t)))}function xh(r){if(!Qe(r))return null;let t={};return typeof r.handle=="string"&&(t.handle=r.handle),typeof r.displayName=="string"&&(t.displayName=r.displayName),Qe(r.avatar)&&(t.avatar=Wd(r.avatar)),typeof r.supporterBadge=="string"&&(t.supporterBadge=r.supporterBadge),t}function XM(r){return r.map(t=>({userId:t.userId,seatNo:t.seatNo,status:t.status,isBot:t.isBot,profile:xh(t.profile),botProfile:t.botProfile}))}function pm(r){let t={};for(let[e,n]of Object.entries(r))t[e]=Array.isArray(n)?n.slice():null;return t}function gm(r){return{handId:r.handId,phase:r.phase,button:r.button,seats:XM(r.seats),stacks:{...r.stacks},bets:{...r.bets},pot:r.pot,board:r.board.slice(),hole:pm(r.hole),shown:pm(r.shown),folded:r.folded.slice(),actor:r.actor}}function qM(r){return{...gm(r),tableId:r.tableId,stateVersion:r.stateVersion,viewerId:r.viewerId,dealerSeatNo:r.dealerSeatNo,potTotal:r.potTotal,turn:{...r.turn},lastActions:{...r.lastActions},showdown:r.showdown?{...r.showdown,winners:r.showdown.winners.slice(),potsAwarded:r.showdown.potsAwarded.map(t=>({amount:t.amount,winners:t.winners.slice(),eligibleUserIds:t.eligibleUserIds.slice()})),...r.showdown.revealedShowdownParticipants?{revealedShowdownParticipants:r.showdown.revealedShowdownParticipants.map(t=>({userId:t.userId,holeCards:t.holeCards.slice()}))}:{}}:null,handSettlement:r.handSettlement?{...r.handSettlement,...r.handSettlement.uncalledReturn?{uncalledReturn:{...r.handSettlement.uncalledReturn}}:{},payouts:Qe(r.handSettlement.payouts)?{...r.handSettlement.payouts}:r.handSettlement.payouts}:null}}function YM(r){if(!Qe(r)||!Qe(r.public)||!Qe(r.public.hand))return null;let t=r.public,e=t.hand,n=typeof r.table?.tableId=="string"?r.table.tableId:"",i=Number.isInteger(r.stateVersion)?r.stateVersion:0,s=typeof r.you?.userId=="string"&&r.you.userId?r.you.userId:null,a=typeof e.handId=="string"&&e.handId?e.handId:null,o=typeof e.status=="string"&&e.status?e.status.trim().toUpperCase():null,l=Number.isInteger(e.dealerSeatNo)?e.dealerSeatNo:null,c=Array.isArray(t.board?.cards)?t.board.cards.filter(O=>typeof O=="string"):[],h=[],u=new Set,d=O=>Qe(r.tournament)&&O!==s&&!(Zi(t.stacks?.[O])>0)&&!(Qe(t.betThisRoundByUserId)&&ua(t.betThisRoundByUserId,O));for(let O of Array.isArray(t.seats)?t.seats:[])!Qe(O)||typeof O.userId!="string"||!O.userId||!Number.isInteger(O.seatNo)||u.has(O.userId)||d(O.userId)||(u.add(O.userId),h.push({userId:O.userId,seatNo:O.seatNo,status:typeof O.status=="string"&&O.status?O.status.trim().toUpperCase():"ACTIVE",isBot:O.isBot===!0,profile:xh(O.profile),botProfile:typeof O.botProfile=="string"&&O.botProfile?O.botProfile:null}));h.sort((O,V)=>O.seatNo-V.seatNo||O.userId.localeCompare(V.userId));let f=Qe(t.stacks)?t.stacks:{},g=Qe(t.betThisRoundByUserId)?t.betThisRoundByUserId:{},x={},m={},p=new Set,y=[],b=0;for(let O of h){let V=O.userId,J=Zi(f[V]);x[V]=Number.isFinite(J)&&J>=0?J:0,ua(g,V)&&O.status!=="WAITING_NEXT_HAND"&&O.status!=="OUT_OF_CHIPS"&&p.add(V),O.status==="FOLDED"&&y.push(V);let ot=o!=="SETTLED"&&ua(g,V)?Zi(g[V]):0;m[V]=Number.isFinite(ot)&&ot>=0?ot:0,b+=m[V]}let w=o==="SETTLED"?0:Math.max(0,...Object.values(g).map(Zi).filter(Number.isFinite)),S=Zi(t.pot?.total),M=Number.isFinite(S)&&S>=0?S:0,_=!a||o==="SETTLED"?0:M-b,v=(l!==null?h.find(O=>O.seatNo===l)?.userId:null)??null,E=Qe(t.turn)?t.turn:{},A={userId:typeof E.userId=="string"&&E.userId?E.userId:null,startedAt:Number.isFinite(E.startedAt)?E.startedAt:null,deadlineAt:Number.isFinite(E.deadlineAt)?E.deadlineAt:null},P={};if(Qe(t.lastBettingRoundActionByUserId))for(let[O,V]of Object.entries(t.lastBettingRoundActionByUserId))typeof V=="string"&&V&&(P[O]=V);let F=null,N={};if(Qe(t.showdown)){let O=t.showdown,V=typeof O.reason=="string"?O.reason:null;if(F={handId:typeof O.handId=="string"?O.handId:null,reason:V,potAwardedTotal:Number.isFinite(Zi(O.potAwardedTotal))?Zi(O.potAwardedTotal):0,winners:Array.isArray(O.winners)?O.winners.filter(J=>typeof J=="string"):[],potsAwarded:Array.isArray(O.potsAwarded)?O.potsAwarded.filter(Qe).map(J=>({amount:Number.isFinite(Zi(J.amount))?Zi(J.amount):0,winners:Array.isArray(J.winners)?J.winners.filter(ot=>typeof ot=="string"):[],eligibleUserIds:Array.isArray(J.eligibleUserIds)?J.eligibleUserIds.filter(ot=>typeof ot=="string"):[]})):[]},V!=="all_folded"&&Array.isArray(O.revealedShowdownParticipants)){let J=[];for(let ot of O.revealedShowdownParticipants){if(!Qe(ot)||typeof ot.userId!="string"||!Array.isArray(ot.holeCards))continue;let lt=ot.holeCards.filter(k=>typeof k=="string");lt.length===2&&(J.push({userId:ot.userId,holeCards:lt}),N[ot.userId]=lt.slice())}J.length&&(F.revealedShowdownParticipants=J)}}let B=null;if(Qe(t.handSettlement)){let O=t.handSettlement;B={handId:typeof O.handId=="string"?O.handId:null,settledAt:typeof O.settledAt=="string"?O.settledAt:null,payouts:Qe(O.payouts)?Wd(O.payouts):null,...Qe(O.uncalledReturn)?{uncalledReturn:Wd(O.uncalledReturn)}:{}}}let q=Array.isArray(r.private?.holeCards)?r.private.holeCards.filter(O=>typeof O=="string"):[],H=s&&p.has(s)&&q.length===2?q.slice():[],W={};for(let O of h)p.has(O.userId)&&O.status!=="FOLDED"&&(W[O.userId]=O.userId===s&&H.length===2?H.slice():null);return{tableId:n,stateVersion:i,viewerId:s,handId:a,phase:o,dealerSeatNo:l,button:v,seats:h,stacks:x,bets:m,pot:_,potTotal:M,board:c,hole:W,shown:N,folded:y,actor:A.userId,turn:A,lastActions:P,showdown:F,handSettlement:B,_dealtIn:p,_viewerCards:H,_topBet:w}}function mm(r,t,e,n,i,s,a){let o=t.showdown?.reason==="all_folded"?{extra:!0}:{};for(let[u,d,f]of[["FLOP",3,0],["TURN",4,3],["RIVER",5,4]])r.board.length<d&&t.board.length>=d&&a.push({type:"street",street:u,cards:t.board.slice(f,d),board:t.board.slice(0,d),pot:e,...o});if(t.showdown?.reason!=="all_folded"){let u={},d={};for(let[f,g]of Object.entries(t.shown)){u[f]=g.slice();try{d[f]=s(g.slice(),t.board.slice())}catch{d[f]=null}}a.push({type:"showdown",hands:u,best:d})}for(let u of i.pots){if(u.kind!=="return")continue;let d=u.recipients[0].userId;n[d]=(n[d]??0)+u.amount,a.push({type:"refund",who:d,amount:u.amount})}let l=[],c={};for(let u of i.pots){if(u.kind==="return")continue;let d=u.recipients.map(x=>x.userId),f={};for(let x of u.recipients)f[x.userId]=x.amount,c[x.userId]=(c[x.userId]||0)+x.amount,n[x.userId]=(n[x.userId]??0)+x.amount;let g=l[l.length-1];if(g&&ha(g.winners,d)){g.amount+=u.amount;for(let x of d)g.shares[x]+=f[x]}else l.push({amount:u.amount,winners:d,shares:f})}let h=t.showdown?.winners?.length?t.showdown.winners.filter(u=>ua(c,u)):Object.keys(c);a.push({type:"award",pots:l,winners:h,amounts:c,stacks:{...n}}),a.push({type:"end",handId:t.handId,stacks:{...n}})}function KM(r,t){if(r.handId!==null&&r.phase!=="SETTLED"||t.phase!=="PREFLOP"||t.board.length>0||Object.keys(t.lastActions).length>0)return null;let e=t.seats.filter(p=>t._dealtIn.has(p.userId)),n=e.findIndex(p=>p.userId===t.button);if(n===-1||e.length<2)return null;let i=e.map((p,y)=>e[(n+1+y)%e.length].userId),[s,a]=i.length===2?[t.button,i[0]]:[i[0],i[1]],o=t.bets[s]??0,l=t.bets[a]??0;if(o<=0||l<=0||t.potTotal!==o+l||t.seats.some(p=>p.userId!==s&&p.userId!==a&&t.bets[p.userId]!==0))return null;let c=[],h=new Map(r.seats.map(p=>[p.userId,p])),u=new Map(t.seats.map(p=>[p.userId,p])),d={...r.stacks},f={};for(let p of r.seats)if(!u.has(p.userId)){let y=d[p.userId]??0;delete d[p.userId],c.push({type:"leave",who:p.userId,amount:y,stacks:{...d}})}let g=p=>t.stacks[p]+(p===s?o:p===a?l:0);for(let p of t.seats)if(f[p.userId]=0,!h.has(p.userId)){let y=g(p.userId);d[p.userId]=y,c.push({type:"join",who:p.userId,seatNo:p.seatNo,isBot:p.isBot,profile:xh(p.profile),amount:y,stacks:{...d}})}for(let p of t.seats){if(!h.has(p.userId))continue;let y=g(p.userId),b=d[p.userId]??0;if(y<b)return null;y>b&&(d[p.userId]=y,c.push({type:"rebuy",who:p.userId,amount:y-b,stacks:{...d}}))}c.push({type:"hand",handId:t.handId,button:t.button,order:i.slice(),stacks:{...d}});let x=0;for(let[p,y]of[[s,o],[a,l]])d[p]-=y,f[p]+=y,x+=y,c.push({type:"blind",who:p,amount:y,bets:{...f},stacks:{...d},pot:x});let m=t.viewerId&&t._dealtIn.has(t.viewerId)&&t._viewerCards.length===2?t._viewerCards.slice():null;if(c.push({type:"deal",order:i.slice(),you:m}),t.turn.userId){if(!t._dealtIn.has(t.turn.userId)||t.stacks[t.turn.userId]<=0)return null;c.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt})}else if(i.length!==2||t.stacks[s]>0&&t.stacks[a]>0)return null;return c}function ZM(r,t,e,n){if(t.dealerSeatNo!==r.dealerSeatNo)return null;let i=new Map(r.seats.map(v=>[v.userId,v])),s=new Map(t.seats.map(v=>[v.userId,v])),a={...r.stacks},o={...r.bets},l=[],c=r.turn.userId,h=!1,u=!1;for(let v of r.seats)if(!s.has(v.userId))if(!r._dealtIn.has(v.userId)||v.status==="FOLDED"){let E=a[v.userId]??0;delete a[v.userId],delete o[v.userId],l.push({type:"leave",who:v.userId,amount:E,stacks:{...a}})}else if(v.userId===c&&fm.has(r.phase)&&!h)h=!0;else if(fm.has(r.phase)&&c){u=!0;let E=a[v.userId]??0;l.push({type:"action",who:v.userId,action:"FOLD",allIn:!1,amount:0,bets:{...o},stacks:{...a},pot:r.potTotal}),delete a[v.userId],delete o[v.userId],l.push({type:"leave",who:v.userId,amount:E,stacks:{...a}})}else return null;for(let v of t.seats)if(!i.has(v.userId)){if(t._dealtIn.has(v.userId))return null;a[v.userId]=t.stacks[v.userId],o[v.userId]=0,l.push({type:"join",who:v.userId,seatNo:v.seatNo,isBot:v.isBot,profile:xh(v.profile),amount:t.stacks[v.userId],stacks:{...a}})}if(r.phase==="SETTLED"){if(t.phase!=="SETTLED"||t.potTotal!==r.potTotal||!ha(r.board,t.board))return null;for(let v of t.seats)if(i.has(v.userId)){if(t.stacks[v.userId]<a[v.userId])return null;if(t.stacks[v.userId]>a[v.userId]){let E=t.stacks[v.userId]-a[v.userId];a[v.userId]=t.stacks[v.userId],l.push({type:"rebuy",who:v.userId,amount:E,stacks:{...a}})}}return l}let d={};if(t.phase==="SETTLED")for(let[v,E]of Object.entries(e.byUserId))d[v]=E.reduce((A,P)=>A+P.amount,0);let f=h||t.phase!==r.phase||!ha(r.board,t.board)||t.potTotal!==r.potTotal;for(let v of t.seats){if(!i.has(v.userId))continue;let E=v.userId,A=v.status==="FOLDED"==(i.get(E).status==="FOLDED"),P=t.phase!==r.phase||t.bets[E]===o[E]&&t.lastActions[E]===r.lastActions[E],F=t.stacks[E]===a[E]+(d[E]||0);if(E===c){(!F||!A||!P)&&(f=!0);continue}if(!F||!A||!P)return null}if(!f)return t.turn.userId!==r.turn.userId?null:(t.turn.userId&&(u||t.turn.startedAt!==r.turn.startedAt||t.turn.deadlineAt!==r.turn.deadlineAt)&&l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l);if(r.turn.userId===null)return r.phase!=="PREFLOP"||t.phase!=="SETTLED"||r._dealtIn.size!==2||t.board.length!==5||e.totalAmount!==r.potTotal?null:(mm(r,t,r.potTotal,a,e,n,l),l);if(!c||!r._dealtIn.has(c))return null;let g=r._topBet,x=r.bets[c]??0,m=t.phase==="SETTLED"?e.totalAmount-r.potTotal:a[c]-(h?a[c]:t.stacks[c]);if(m<0||m>a[c]||!h&&t.stacks[c]!==a[c]-m+(d[c]||0)||h&&(m!==0||(d[c]||0)!==0))return null;let p=h||s.get(c)?.status==="FOLDED",y;if(m===0)if(p){if(i.get(c).status==="FOLDED")return null;y="FOLD"}else{if(g!==x)return null;y="CHECK"}else{if(p)return null;let v=x+m;if(g===0)y="BET";else if(v<=g){if(v<g&&a[c]-m>0)return null;y="CALL"}else y="RAISE"}let b=r.potTotal+m;if(a[c]-=m,o[c]+=m,l.push({type:"action",who:c,action:y,allIn:m>0&&a[c]===0,amount:m,bets:{...o},stacks:{...a},pot:b}),h){let v=a[c];delete a[c],delete o[c],l.push({type:"leave",who:c,amount:v,stacks:{...a}})}let w=Math.max(g,x+m),S=r.seats.map(v=>v.userId).filter(v=>r._dealtIn.has(v)&&i.get(v).status!=="FOLDED"&&!(v===c&&y==="FOLD")&&(a[v]??0)>0),M=()=>{if(S.length===0)return!0;let v=E=>E===c?x+m:r.bets[E]??0;return S.some(E=>v(E)!==w)?!1:S.length===1||w>0||S.every(E=>E===c||r.lastActions[E]!=null)};if(t.phase==="SETTLED")return b!==e.totalAmount||t.showdown?.reason!=="all_folded"&&(!M()||r.phase!=="RIVER"&&S.length>1)?null:(mm(r,t,b,a,e,n,l),l);if(t.phase===r.phase)return!ha(r.board,t.board)||t.potTotal!==b||!t.turn.userId||t.turn.userId===c?null:(l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l);if(Object.keys(t.lastActions).length>0)return null;let _=r.board.length+(t.phase==="FLOP"?3:1);return t.phase!==WM[r.phase]||!M()||!t.turn.userId||t.potTotal!==b||t.board.length!==_||!ha(r.board,t.board.slice(0,r.board.length))?null:(l.push({type:"street",street:t.phase,cards:t.board.slice(r.board.length),board:t.board.slice(),pot:b}),l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l)}function JM(r,t,e){let{handId:n,phase:i,button:s,pot:a,actor:o}=r,l=new Map(r.seats.map(p=>[p.userId,p.seatNo])),c={...r.stacks},h={...r.bets},u=r.board.slice(),d=new Set(r.folded),f=()=>{for(let p of Object.keys(h))a+=h[p],h[p]=0},g=()=>a+Object.values(h).reduce((p,y)=>p+y,0);for(let p of e){if(p.type==="leave"){if(!l.has(p.who)||p.amount!==c[p.who])return!1;a+=h[p.who]||0,s===p.who&&(s=null),l.delete(p.who),delete c[p.who],delete h[p.who],d.delete(p.who)}else if(p.type==="join"){if(l.has(p.who))return!1;l.set(p.who,p.seatNo),c[p.who]=p.amount,h[p.who]=0}else if(p.type==="rebuy")c[p.who]+=p.amount;else if(p.type==="hand"){n=p.handId,i="PREFLOP",s=p.button,o=null,d.clear(),u=[],a=0;for(let b of Object.keys(h))h[b]=0}else if(p.type==="blind")c[p.who]-=p.amount,h[p.who]=(h[p.who]||0)+p.amount;else if(p.type==="turn")o=p.who;else if(p.type==="action")o=null,p.action==="FOLD"?d.add(p.who):p.amount>0&&(c[p.who]-=p.amount,h[p.who]=(h[p.who]||0)+p.amount);else if(p.type==="street")o=null,i=p.street,f(),u=u.concat(p.cards);else if(p.type==="showdown")o=null;else if(p.type==="refund")f(),c[p.who]+=p.amount,a-=p.amount;else if(p.type==="award"){o=null,f();for(let b of p.pots){for(let[w,S]of Object.entries(b.shares))c[w]+=S;a-=b.amount}}else if(p.type==="end"){i="SETTLED",o=null,a=0;for(let b of Object.keys(h))h[b]=0}let y=[...l.keys()];if(p.stacks&&!_h(p.stacks,c,y)||p.bets&&!_h(p.bets,h,y)||ua(p,"pot")&&p.pot!==g())return!1}let x=t.seats.map(p=>p.userId),m=new Set(t.folded);return l.size===t.seats.length&&t.seats.every(p=>l.get(p.userId)===p.seatNo)&&n===t.handId&&i===t.phase&&s===t.button&&o===t.actor&&a===t.pot&&ha(u,t.board)&&_h(c,t.stacks,x)&&_h(h,t.bets,x)&&d.size===m.size&&[...d].every(p=>m.has(p))}function _m({settlement:r,bestHand:t=()=>null}){let e=null,n=(s,a)=>(e=s,[{type:"sync",why:a,view:gm(s)}]);function i(s,a={}){let o=YM(s);if(!o)return[];if(!e)return n(o,"first");if(a?.initial===!0)return n(o,"initial");if(o.tableId!==e.tableId||o.viewerId!==e.viewerId)return n(o,"table");if(o.stateVersion<e.stateVersion)return[];let l=new Map(e.seats.map(u=>[u.userId,u.seatNo]));if(o.seats.some(u=>l.has(u.userId)&&l.get(u.userId)!==u.seatNo))return n(o,"seat");let c=null;if(o.phase==="SETTLED"){try{c=r({showdown:o.showdown,handSettlement:o.handSettlement})}catch{c=null}if(!c||c.valid!==!0||c.handId!==o.handId)return n(o,"settlement")}let h=o.handId!==e.handId?KM(e,o):ZM(e,o,c,t);return h?JM(e,o,h)?(e=o,h):n(o,"mismatch"):n(o,"gap")}return{push:i,view:()=>e?qM(e):null}}var ws=["you","p1","p2","p3","p4","p5"],xm=new Set(["grandma","red","nadia","wiera"]),$M=new Set(["join","leave","rebuy"]),jM=12,QM=1.5,tb=20,eb=r=>String(r).toUpperCase().replace(/^10/,"T"),ci=r=>Array.isArray(r)?r.map(eb):null,yh=class{constructor(t){this.o=t,this.queue=[],this.playing=null,this.frames=0,this.at={},this.guests=new Map,this.absent=new Map,this.fetched=new Set,this.opened=!1,this.opening=!1,this.asleep=!1,this.closed=!1,this.hurry=null,this.failures=0,this.actor=null,this.presents=[],this.seen=null,this.now=t.now||(()=>performance.now()/1e3),this.rest()}rest(){this.calm=new Promise(t=>{this.calmed=t})}attach(t){this.tools=t,this.feed=_m({settlement:t.settlement,bestHand:(e,n)=>{let i=t.bestHand?.(e,n);return i?{...i,cards:ci(i.cards)||[]}:null}})}frame({payload:t,initial:e}={}){if(this.closed||!this.feed)return;let n=this.feed.push(t,{initial:e}),i=t?.table?.maxSeats??t?.maxSeats;if(Number.isInteger(i)&&i>1&&(this.size=i),this.cup=!!t?.tournament,!this.opened){this.open();return}if(this.asleep||!n.length||this.hurry!==null)return;if(n[0].type==="sync"){this.jump();return}this.frames+=1;let s=this.now();for(let a of n)this.queue.push({e:a,at:s,frame:this.frames});this.waited()>jM?this.jump():this.run()}visible(t){this.asleep!==!t&&(this.asleep=!t,this.o.stage.paused=!t,t&&this.opened&&this.jump())}waited(){let t=this.queue.find(e=>e.frame!==this.playing?.frame);return t?this.now()-t.at:0}behind(){if(this.hurry!==null)return 99;let t=this.waited();return t>QM&&this.mine(this.feed.view()?.actor)?Math.max(t,4.5):t}mine(t){return!!t&&t===this.at.you}chair(t){return ws.find(e=>this.at[e]===t)||null}tick(t){if(!(this.closed||!this.opened)){if(this.hurry!==null){this.hurry+=t,this.quiet=this.o.stage.busy()?0:this.quiet+1,this.quiet>1?this.calmed():this.hurry>tb&&this.fail(new Error("The scene does not come to rest"));return}this.o.stage.director.lag=this.waited(),this.fill(),this.company(),this.o.plates.clock(this.tools.turnClock?.()||null,e=>e===this.actor?this.chair(e):null)}}chairAt(t){let e=this.size||6;return ws[((t-this.seatNo)%e+e)%e]}places(t){let e=t.seats.find(i=>i.userId===t.viewerId);if(!e)throw new Error("The player has no seat");this.seatNo=e.seatNo;let n={};for(let i of t.seats){let s=this.chairAt(i.seatNo);if(!s||n[s])throw new Error("A table of this size cannot be shown");n[s]=i.userId}return n}pick(t,e){let n=t?this.tools.seat?.(t):null;if(n?.isBot===!1){let a=[...this.o.crew].sort(),o=7;for(let l of t)o=o*31+l.charCodeAt(0)>>>0;return a.map((l,c)=>a[(o+c)%a.length]).find(l=>!e.has(l))||null}let i=n?.gender,s=this.o.crew.filter(a=>!e.has(a));return s.find(a=>i==="female"?xm.has(a):i==="male"?!xm.has(a):!0)||s[0]||null}next(t){let e=this.absent.values().next().value;return!e&&this.cup?null:this.pick(e,t)}suits(t,e){if(this.tools.seat?.(t)?.isBot!==!1||this.fetched.has(t))return!0;let n=this.o.stage.foyer.loaded;return n.delete(e),this.pick(t,n)===e}async open(){if(this.opening||this.closed)return;let t=this.feed.view();if(!t?.seats.some(i=>i.userId===t.viewerId))return;this.opening=!0;let{stage:e,plates:n}=this.o;try{let i=this.places(t),s={dealer:"vegas"},a=l=>this.tools.seat?.(i[l])?.isBot===!1;for(let l of ws.slice(1).filter(c=>i[c]).sort((c,h)=>a(h)-a(c))){let c=this.pick(i[l],new Set(this.guests.values()));this.guests.set(i[l],c),s[l]=c}this.at={...i};let o=this.size||6;if(n.seats(ws.map((l,c)=>c<o?(this.seatNo-1+c)%o+1:null)),await e.start(s,{next:l=>this.next(l),look:this.o.look?.(this.tools.theme?.())||null,breathe:this.o.breathe}),this.closed)return;this.opened=!0,e.director.trouble=l=>{this.o.onTrouble?.(l),this.jump()},this.sync(),e.frame(.001),e.play(),n.show(!0),this.o.onReady?.()}catch(i){this.fail(i)}}fill(){let{foyer:t,director:e}=this.o.stage;if(!this.absent.size||!t.waiting)return;let[n,i]=this.absent.entries().next().value,s=t.waiting;if(!this.suits(i,s)){this.fetched.add(i),t.other();return}this.absent.delete(n),this.guests.set(i,s),t.sat(s),e.late(n,s).catch(()=>this.jump())}company(t=!1){let e=this.now();if(!this.tools.social||!t&&e-(this.asked??-1)<.14)return;this.asked=e;let n=this.tools.social(),{stage:i,plates:s}=this.o,{director:a}=i;if(!n)return;s.bubbles(n.bubbles.map(h=>({id:h.id,chair:this.chair(h.who),user:h.who,emoji:h.emoji,text:h.text,to:h.to&&this.tools.seat?.(h.to)?.name||""})).filter(h=>h.chair),(h,u)=>this.at[h]!==u||this.tools.seat?.(u)?.blocked===!0),s.offers(n.offers.map(h=>this.chair(h)));let o=h=>Math.max(0,...h.map(u=>u.seq)),l=this.seen,c=this.hurry===null&&this.waited()<4;if(this.seen={gesture:Math.max(l?.gesture||0,o(n.gestures)),move:Math.max(l?.move||0,o(n.moves))},l&&c){for(let h of n.gestures){let u=h.seq>l.gesture&&this.chair(h.who);u&&a.react(u,h.key).catch(d=>this.o.onTrouble?.(d))}for(let h of n.moves)h.seq>l.move&&this.presents.push(h);this.deliver()}if(!(!t&&e-(this.looked??-1)<1)){this.looked=e,s.people(this.at,h=>this.tools.seat?.(h));for(let h of ws){let u=this.at[h];u&&(this.heading===u||this.presents.some(d=>d.to===u))||a.going?.[h]||a.keepGifts(h,(u&&n.gifts[u]?n.gifts[u]:[]).map(d=>d.key))}}}async deliver(){if(!this.delivering){this.delivering=!0;try{for(;this.presents.length&&!this.closed&&this.hurry===null;){let t=this.presents.shift(),e=this.chair(t.from),n=this.chair(t.to);!e||!n||this.presents.length>2||this.tools.seat?.(t.from)?.blocked||(this.heading=t.to,await this.o.stage.director.give(e,n,t.key))}}catch(t){this.o.onTrouble?.(t),this.jump()}finally{this.delivering=!1,this.heading=null}}}tap(t){let e=this.at[t];e&&!this.closed&&this.tools.pick?.(e)}gone(t){this.fetched.delete(t);let e=this.guests.get(t);return this.guests.delete(t),e||null}async run(){if(!this.running){for(this.running=!0;this.queue.length&&!this.closed;){let t=this.playing=this.queue.shift();try{if(t.e.type==="sync"){if(await this.calm,this.closed)break;this.sync()}else await Promise.race([this.play(t.e),this.calm]);t.e.type==="end"&&(this.failures=0),this.hurry===null&&this.rest()}catch(e){if(this.failures+=1,this.o.onTrouble?.(e),this.failures>2){this.fail(e);break}this.jump()}}this.playing=null,this.running=!1,this.idle()}}idle(){let{stage:t}=this.o;t.yourTurn=!this.queue.length&&this.mine(this.actor),t.waiting=performance.now()}jump(){this.closed||!this.opened||this.hurry!==null||(this.queue.length=0,this.presents.length=0,this.queue.push({e:{type:"sync"},at:this.now(),frame:-1}),this.o.stage.yourTurn=!1,this.hurry=0,this.quiet=0,this.run())}sync(){let{stage:t,plates:e}=this.o,{director:n,foyer:i}=t,s=this.feed.view();this.hurry=null,this.rest();let a=this.places(s);for(let u of ws.slice(1)){if(a[u]===this.at[u]&&(n.people[u]||this.absent.has(u)))continue;let d=n.people[u],f=this.at[u],g=f&&(f!==a[u]||!d)?this.gone(f):null;g&&!d&&i.out(g),this.absent.delete(u);let x=d&&a[u]!==f;x&&n.empty(u),a[u]&&!n.people[u]&&this.absent.set(u,a[u]),x&&i.out(d.guest)}for(let u of ws)a[u]?this.at[u]=a[u]:delete this.at[u];let o=(u,d=f=>f)=>Object.fromEntries(Object.entries(u||{}).map(([f,g])=>[this.chair(f),d(g,f)]).filter(([f,g])=>f&&g!==void 0)),l=o(s.hole,(u,d)=>this.mine(d)?ci(u)||void 0:!0),c=this.stacks(s.stacks),h=o(s.shown,ci);this.unit(s.stacks,s.bets,s.pot),this.actor=s.actor,n.jump({stacks:c,bets:o(s.bets),pot:s.pot,board:ci(s.board),hole:l,shown:h,folded:s.folded.map(u=>this.chair(u)).filter(Boolean),actor:this.chair(s.actor)}),t.cut?.(),e.people(this.at,u=>this.tools.seat?.(u)),e.state({stacks:c,button:this.chair(s.button),folded:s.folded.map(u=>this.chair(u)),actor:this.chair(s.actor),shown:h,pot:s.pot+Object.values(s.bets).reduce((u,d)=>u+d,0)}),this.hand=l.you||null,this.best(ci(s.board)),this.company(!0),s.phase==="SETTLED"&&this.o.onResult?.(),this.idle()}best(t){let e=null;try{e=this.hand&&t?.length&&this.tools.bestHand?.(this.hand,t)||null}catch{}let n=ci(e?.cards)||[];this.o.stage.shine?.best(n),this.o.plates.best(n.length?{name:e.name,cards:n}:null)}stacks(t){return Object.fromEntries(ws.map(e=>[e,this.at[e]&&t?.[this.at[e]]||0]))}unit(...t){let e=t.flatMap(i=>typeof i=="number"?[i]:Object.values(i||{})).reduce((i,s)=>i+s,0),n=1;for(;e/n>3e4;)n*=10;this.o.stage.chips.unit=n}async play(t){let{stage:e,plates:n}=this.o,{director:i,foyer:s}=e,a=t.who?this.chair(t.who):null;e.waiting=performance.now(),t.type!=="turn"&&(e.yourTurn=!1,$M.has(t.type)||(this.actor=null));let o={...t,who:a};switch(t.stacks&&(o.stacks=this.stacks(t.stacks)),t.type){case"leave":{let l=this.gone(t.who),c=t.who;this.absent.delete(a),delete this.at[a],l&&s.leaving(l),await i.play({...o,up:()=>{this.at[a]||n.away(a,c)}});return}case"join":{let l=this.chairAt(t.seatNo),c=s.waiting&&this.suits(t.who,s.waiting)?s.waiting:null;if(!l||this.at[l])throw new Error("No chair for a newcomer");this.at[l]=t.who,c?(this.guests.set(t.who,c),s.sat(c)):this.absent.set(l,t.who),n.people(this.at,h=>this.tools.seat?.(h)),n.stacks(this.stacks(t.stacks)),await i.play({...o,who:l,guest:c});return}case"hand":s.again(),this.hand=null,this.best(null),this.unit(t.stacks),n.hand({button:this.chair(t.button),stacks:o.stacks}),await i.play({type:"hand",handNo:2,stacks:o.stacks});return;case"deal":this.hand=ci(t.you),await i.play({type:"deal",you:ci(t.you),order:t.order.map(l=>this.chair(l)).filter(l=>l&&(l!=="you"||t.you))});return;case"turn":this.actor=t.who,n.turn(a),!this.queue.length&&a==="you"&&(e.yourTurn=!0),await i.play({type:"turn",who:a}),a!=="you"&&i.people[a]&&i.play({type:"think",who:a,ms:1600}).catch(()=>{});return;case"street":if(t.extra)return;n.street(),await i.play({type:"street",street:t.street,cards:ci(t.cards)}),this.best(ci(t.board));return;case"showdown":{let l={},c={};for(let[h,u]of Object.entries(t.hands)){let d=this.chair(h);d&&(l[d]=ci(u),c[d]=t.best[h])}n.turn(null),await i.play({type:"showdown",hands:l,best:c,shown:h=>n.reveal(h,l[h],c[h])});return}case"award":{let l=t.pots.map(u=>({amount:u.amount,winners:u.winners.map(d=>this.chair(d)).filter(Boolean),shares:this.stacks(u.shares)})),c=this.stacks(t.amounts),h=t.winners.map(u=>this.chair(u)).filter(Boolean);n.award(c,h),h[0]&&i.celebrate({who:h[0]}),await i.play({type:"award",pots:l,winners:h,stacks:o.stacks}),n.stacks(o.stacks),this.o.onResult?.();return}default:if(!a&&t.who)return;n.event(o),t.action==="FOLD"&&a==="you"&&(this.hand=null,this.best(null)),await i.play(o)}}fail(t){this.closed||(this.close(),this.o.onFail?.(t))}close(){this.closed=!0,this.queue.length=0,this.calmed()}};function nb({canvas:r,layer:t,base:e="/poker/table3d/",lang:n="en",crew:i=[],onReady:s,onResult:a,onFail:o,onTrouble:l}){jd(e+"assets/"),document.querySelector('link[href$="table3d/table3d.css"]')||document.head.append(Object.assign(document.createElement("link"),{rel:"stylesheet",href:e+"table3d.css"}));let c=dm(t,{lang:n,onSound:y=>{d.sound.on!==y&&d.sound.toggle()},onCamera:()=>d.home(),onTap:y=>h.tap(y)}),h=null,u=!1,d=hm({canvas:r,live:!0,plates:c,free:y=>c.free(y),behind:()=>h?.behind()||0,everyFrame:y=>h?.tick(y),failed:y=>g(y)}),f=()=>{u||(u=!0,h.close(),r.removeEventListener("webglcontextlost",x),document.removeEventListener("pointerdown",m,!0),c.close(),d.close())},g=y=>{u||(f(),o?.(y))},x=y=>{y.preventDefault(),g(new Error("The picture was lost"))},m=()=>{document.removeEventListener("pointerdown",m,!0),d.sound.start().catch(()=>{})},p=(y="classic")=>{let b=y==="classic-casino"?"classic":y;return{table:b,room:b}};return h=new yh({stage:d,plates:c,crew:i.filter(y=>y!=="vegas"),look:p,breathe:()=>new Promise(y=>{setTimeout(y,0)}),onReady:s,onResult:a,onFail:g,onTrouble:l}),c.buttons.sound||d.sound.toggle(),r.addEventListener("webglcontextlost",x),document.addEventListener("pointerdown",m,!0),{attach:y=>h.attach(y),frame:y=>{try{h.frame(y)}catch(b){g(b)}},link:()=>{},visible:y=>h.visible(!!y),resize:()=>d.resize(),close:f,stage:d,live:h}}window.PokerTable3DScene={open:nb};})();
