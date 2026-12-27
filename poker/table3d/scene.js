/*! three.js 0.188.0, MIT License, Copyright (c) 2010-2026 three.js authors */
(()=>{var $d="assets/",jd=r=>{$d=r},Tn=r=>$d+r;var Y0=0,su=1,K0=2;var ks=1,Z0=2,Or=3,Xn=0,tn=1,Pe=2,zs=0,Br=1,Qa=2,ru=3,au=4,J0=5;var Hs=100,$0=101,j0=102,Q0=103,tf=104,ef=200,nf=201,sf=202,rf=203,ou=204,lu=205,af=206,of=207,lf=208,cf=209,hf=210,uf=211,df=212,ff=213,pf=214,cl=0,hl=1,ul=2,vr=3,dl=4,fl=5,pl=6,ml=7,Hl=0,mf=1,gf=2,yi=0,cu=1,hu=2,uu=3,du=4,to=5,fu=6,pu=7,Zh="attached",_f="detached",mu=300,qi=301,cs=302,Vs=303,eo=304,zn=1e3,cn=1001,Qi=1002,Se=1003,kr=1004;var no=1005;var Ae=1006,Vl=1007;var si=1008;var Rn=1009,gu=1010,_u=1011,zr=1012,Gl=1013,ri=1014,Je=1015,en=1016,Wl=1017,Xl=1018,Gs=1020,xu=35902,yu=35899,vu=1021,Mu=1022,qn=1023,mi=1026,vi=1027,ql=1028,Yl=1029,hs=1030,Kl=1031;var Zl=1033,io=33776,so=33777,ro=33778,ao=33779,Jl=35840,$l=35841,jl=35842,Ql=35843,tc=36196,ec=37492,nc=37496,ic=37488,sc=37489,oo=37490,rc=37491,ac=37808,oc=37809,lc=37810,cc=37811,hc=37812,uc=37813,dc=37814,fc=37815,pc=37816,mc=37817,gc=37818,_c=37819,xc=37820,yc=37821,vc=36492,Mc=36494,bc=36495,wc=36283,Sc=36284,lo=36285,Ec=36286,xf=2200,yf=2201,vf=2202,Rs=2300,Cs=2301,ol=2302,Jh=2303,Ts=2400,As=2401,Aa=2402,Tc=2500,Mf=2501,bu=0,co=1,Hr=2,bf=3200;var ho=0,wf=1,ai="",Ce="srgb",Qe="srgb-linear",Ra="linear",me="srgb";var ll=7680;var Sf=519,Ef=512,Tf=513,Af=514,wu=515,Rf=516,Cf=517,Su=518,Eu=519,Tu=35044;var Au="300 es",Bn=2e3,Mr=2001;function bm(r){for(let t=r.length-1;t>=0;--t)if(r[t]>=65535)return!0;return!1}var wm={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(wm.Float16Array=Float16Array);function Sm(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}function br(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function If(){let r=br("canvas");return r.style.display="block",r}var Qd={},wr=null;function Ca(...r){let t="THREE."+r.shift();wr?wr("log",t,...r):console.log(t,...r)}function Pf(r){let t=r[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=r[1];e&&e.isStackTrace?r[0]+=" "+e.getLocation():r[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return r}function Ct(...r){r=Pf(r);let t="THREE."+r.shift();if(wr)wr("warn",t,...r);else{let e=r[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...r)}}function zt(...r){r=Pf(r);let t="THREE."+r.shift();if(wr)wr("error",t,...r);else{let e=r[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...r)}}function kn(...r){let t=r.join(" ");t in Qd||(Qd[t]=!0,Ct(...r))}function Lf(r,t,e){return new Promise(function(n,i){function s(){switch(r.clientWaitSync(t,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:i();break;case r.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:n()}}setTimeout(s,e)})}var Nf={[cl]:cl,[ul]:pl,[dl]:dl,[vr]:fl,[hl]:hl,[pl]:ul,[ml]:ml,[fl]:vr},ei=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,a=i.length;s<a;s++)i[s].call(this,t);t.target=null}}},on=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],t0=1234567,wa=Math.PI/180,Is=180/Math.PI;function Mi(){let r=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(on[r&255]+on[r>>8&255]+on[r>>16&255]+on[r>>24&255]+"-"+on[t&255]+on[t>>8&255]+"-"+on[t>>16&15|64]+on[t>>24&255]+"-"+on[e&63|128]+on[e>>8&255]+"-"+on[e>>16&255]+on[e>>24&255]+on[n&255]+on[n>>8&255]+on[n>>16&255]+on[n>>24&255]).toLowerCase()}function Kt(r,t,e){return Math.max(t,Math.min(e,r))}function Ru(r,t){return(r%t+t)%t}function Em(r,t,e,n,i){return n+(r-t)*(i-n)/(e-t)}function Tm(r,t,e){return r!==t?(e-r)/(t-r):0}function Sa(r,t,e){return(1-e)*r+e*t}function Am(r,t,e,n){return Sa(r,t,1-Math.exp(-e*n))}function Rm(r,t=1){return t-Math.abs(Ru(r,t*2)-t)}function Cm(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*(3-2*r))}function Im(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*r*(r*(r*6-15)+10))}function Pm(r,t){return r+Math.floor(Math.random()*(t-r+1))}function Lm(r,t){return r+Math.random()*(t-r)}function Nm(r){return r*(.5-Math.random())}function Dm(r){r!==void 0&&(t0=r);let t=t0+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Um(r){return r*wa}function Fm(r){return r*Is}function Om(r){return r>0&&Number.isInteger(r)&&2**Math.round(Math.log2(r))===r}function Bm(r){return Math.pow(2,Math.ceil(Math.log2(r)))}function uo(r){return Math.pow(2,Math.floor(Math.log2(r)))}function km(r,t,e,n,i){let s=Math.cos,a=Math.sin,o=s(e/2),l=a(e/2),c=s((t+n)/2),h=a((t+n)/2),u=s((t-n)/2),d=a((t-n)/2),f=s((n-t)/2),m=a((n-t)/2);switch(i){case"XYX":r.set(o*h,l*u,l*d,o*c);break;case"YZY":r.set(l*d,o*h,l*u,o*c);break;case"ZXZ":r.set(l*u,l*d,o*h,o*c);break;case"XZX":r.set(o*h,l*m,l*f,o*c);break;case"YXY":r.set(l*f,o*h,l*m,o*c);break;case"ZYZ":r.set(l*m,l*f,o*h,o*c);break;default:Ct("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Ac(r){switch(r.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Cu(r,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return r;let e=Ac(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(r/e,-1)}function Iu(r,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return r;let e=Ac(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(r*e)}var ve={DEG2RAD:wa,RAD2DEG:Is,generateUUID:Mi,clamp:Kt,euclideanModulo:Ru,mapLinear:Em,inverseLerp:Tm,lerp:Sa,damp:Am,pingpong:Rm,smoothstep:Cm,smootherstep:Im,randInt:Pm,randFloat:Lm,randFloatSpread:Nm,seededRandom:Dm,degToRad:Um,radToDeg:Fm,isPowerOfTwo:Om,ceilPowerOfTwo:Bm,floorPowerOfTwo:uo,setQuaternionFromProperEuler:km,normalize:Iu,denormalize:Cu},Fu=class Fu{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Kt(this.x,t.x,e.x),this.y=Kt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Kt(this.x,t,e),this.y=Kt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Kt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,a=this.y-t.y;return this.x=s*n-a*i+t.x,this.y=s*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Fu.prototype.isVector2=!0;var ft=Fu,$t=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=s[a+0],f=s[a+1],m=s[a+2],y=s[a+3];if(u!==y||l!==d||c!==f||h!==m){let g=l*d+c*f+h*m+u*y;g<0&&(d=-d,f=-f,m=-m,y=-y,g=-g);let p=1-o;if(g<.9995){let x=Math.acos(g),w=Math.sin(x);p=Math.sin(p*x)/w,o=Math.sin(o*x)/w,l=l*p+d*o,c=c*p+f*o,h=h*p+m*o,u=u*p+y*o}else{l=l*p+d*o,c=c*p+f*o,h=h*p+m*o,u=u*p+y*o;let x=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=x,c*=x,h*=x,u*=x}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,s,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=s[a],d=s[a+1],f=s[a+2],m=s[a+3];return t[e]=o*m+h*u+l*f-c*d,t[e+1]=l*m+h*d+c*u-o*f,t[e+2]=c*m+h*f+o*d-l*u,t[e+3]=h*m-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,s=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(s/2),d=l(n/2),f=l(i/2),m=l(s/2);switch(a){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:Ct("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(s-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(s+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(s-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(s+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Kt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,s=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-s*l,this._y=i*h+a*l+s*o-n*c,this._z=s*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-s*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,s=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,s=-s,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+s*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+s*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Ou=class Ou{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(e0.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(e0.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,a=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*a,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*a,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,s=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-s*i),u=2*(s*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-s*u,this.z=i+l*u+s*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Kt(this.x,t.x,e.x),this.y=Kt(this.y,t.y,e.y),this.z=Kt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Kt(this.x,t,e),this.y=Kt(this.y,t,e),this.z=Kt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,s=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-s*o,this.y=s*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return yh.copy(this).projectOnVector(t),this.sub(yh)}reflect(t){return this.sub(yh.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Kt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Ou.prototype.isVector3=!0;var P=Ou,yh=new P,e0=new $t,Bu=class Bu{constructor(t,e,n,i,s,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,a,o,l,c)}set(t,e,n,i,s,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=s,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],y=i[0],g=i[3],p=i[6],x=i[1],w=i[4],b=i[7],S=i[2],v=i[5],_=i[8];return s[0]=a*y+o*x+l*S,s[3]=a*g+o*w+l*v,s[6]=a*p+o*b+l*_,s[1]=c*y+h*x+u*S,s[4]=c*g+h*w+u*v,s[7]=c*p+h*b+u*_,s[2]=d*y+f*x+m*S,s[5]=d*g+f*w+m*v,s[8]=d*p+f*b+m*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*s*h+n*o*l+i*s*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*s,f=c*s-a*l,m=e*u+n*d+i*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/m;return t[0]=u*y,t[1]=(i*c-h*n)*y,t[2]=(o*n-i*a)*y,t[3]=d*y,t[4]=(h*e-i*l)*y,t[5]=(i*s-o*e)*y,t[6]=f*y,t[7]=(n*l-c*e)*y,t[8]=(a*e-n*s)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,a,o){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return kn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(vh.makeScale(t,e)),this}rotate(t){return kn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(vh.makeRotation(-t)),this}translate(t,e){return kn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(vh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Bu.prototype.isMatrix3=!0;var Wt=Bu,vh=new Wt,n0=new Wt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),i0=new Wt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function zm(){let r={enabled:!0,workingColorSpace:Qe,spaces:{},convert:function(i,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===me&&(i.r=Fi(i.r),i.g=Fi(i.g),i.b=Fi(i.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===me&&(i.r=yr(i.r),i.g=yr(i.g),i.b=yr(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ai?Ra:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[Qe]:{primaries:t,whitePoint:n,transfer:Ra,toXYZ:n0,fromXYZ:i0,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ce},outputColorSpaceConfig:{drawingBufferColorSpace:Ce}},[Ce]:{primaries:t,whitePoint:n,transfer:me,toXYZ:n0,fromXYZ:i0,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ce}}}),r}var Jt=zm();function Fi(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function yr(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var er,gl=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{er===void 0&&(er=br("canvas")),er.width=t.width,er.height=t.height;let i=er.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=er}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=br("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let a=0;a<s.length;a++)s[a]=Fi(s[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Fi(e[n]/255)*255):e[n]=Fi(e[n]);return{data:e,width:t.width,height:t.height}}else return Ct("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Hm=0,Sr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Hm++}),this.uuid=Mi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?s.push(Mh(i[a].image)):s.push(Mh(i[a]))}else s=Mh(i);n.url=s}return e||(t.images[this.uuid]=n),n}};function Mh(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?gl.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(Ct("Texture: Unable to serialize Texture."),{})}var Vm=0,bh=new P,We=class r extends ei{constructor(t=r.DEFAULT_IMAGE,e=r.DEFAULT_MAPPING,n=cn,i=cn,s=Ae,a=si,o=qn,l=Rn,c=r.DEFAULT_ANISOTROPY,h=ai){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Vm++}),this.uuid=Mi(),this.name="",this.source=new Sr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ft(0,0),this.repeat=new ft(1,1),this.center=new ft(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(bh).x}get height(){return this.source.getSize(bh).y}get depth(){return this.source.getSize(bh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ct(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ct(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==mu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case zn:t.x=t.x-Math.floor(t.x);break;case cn:t.x=t.x<0?0:1;break;case Qi:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case zn:t.y=t.y-Math.floor(t.y);break;case cn:t.y=t.y<0?0:1;break;case Qi:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};We.DEFAULT_IMAGE=null;We.DEFAULT_MAPPING=mu;We.DEFAULT_ANISOTROPY=1;var ku=class ku{constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*s,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*s,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*s,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=Kt(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],y=l[2],g=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(m+g)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let w=(c+1)/2,b=(f+1)/2,S=(p+1)/2,v=(h+d)/4,_=(u+y)/4,M=(m+g)/4;return w>b&&w>S?w<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(w),i=v/n,s=_/n):b>S?b<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(b),n=v/i,s=M/i):S<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(S),n=_/s,i=M/s),this.set(n,i,s,e),this}let x=Math.sqrt((g-m)*(g-m)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(g-m)/x,this.y=(u-y)/x,this.z=(d-h)/x,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Kt(this.x,t.x,e.x),this.y=Kt(this.y,t.y,e.y),this.z=Kt(this.z,t.z,e.z),this.w=Kt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Kt(this.x,t,e),this.y=Kt(this.y,t,e),this.z=Kt(this.z,t,e),this.w=Kt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};ku.prototype.isVector4=!0;var ie=ku,_l=class extends ei{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ae,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ie(0,0,t,e),this.scissorTest=!1,this.viewport=new ie(0,0,t,e),this.textures=[];let i=n.count;for(let s=0;s<i;s++)this.textures[s]=new We({width:t,height:e,depth:n.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Ae,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,a=this.textures.length;s<a;s++){let o=this.textures[s],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=t,i.image.height=e,i.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new Sr(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},xn=class extends _l{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ia=class extends We{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Se,this.minFilter=Se,this.wrapR=cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var xl=class extends We{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Se,this.minFilter=Se,this.wrapR=cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var zl=class zl{constructor(t,e,n,i,s,a,o,l,c,h,u,d,f,m,y,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,a,o,l,c,h,u,d,f,m,y,g)}set(t,e,n,i,s,a,o,l,c,h,u,d,f,m,y,g){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=s,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=m,p[11]=y,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new zl().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/nr.setFromMatrixColumn(t,0).length(),s=1/nr.setFromMatrixColumn(t,1).length(),a=1/nr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,s=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let d=a*h,f=a*u,m=o*h,y=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+m*c,e[5]=d-y*c,e[9]=-o*l,e[2]=y-d*c,e[6]=m+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,m=c*h,y=c*u;e[0]=d+y*o,e[4]=m*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-m,e[6]=y+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,m=c*h,y=c*u;e[0]=d-y*o,e[4]=-a*u,e[8]=m+f*o,e[1]=f+m*o,e[5]=a*h,e[9]=y-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,m=o*h,y=o*u;e[0]=l*h,e[4]=m*c-f,e[8]=d*c+y,e[1]=l*u,e[5]=y*c+d,e[9]=f*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,m=o*l,y=o*c;e[0]=l*h,e[4]=y-d*u,e[8]=m*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+m,e[10]=d-y*u}else if(t.order==="XZY"){let d=a*l,f=a*c,m=o*l,y=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+y,e[5]=a*h,e[9]=f*u-m,e[2]=m*u-f,e[6]=o*h,e[10]=y*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Gm,t,Wm)}lookAt(t,e,n){let i=this.elements;return Nn.subVectors(t,e),Nn.lengthSq()===0&&(Nn.z=1),Nn.normalize(),Ki.crossVectors(n,Nn),Ki.lengthSq()===0&&(Math.abs(n.z)===1?Nn.x+=1e-4:Nn.z+=1e-4,Nn.normalize(),Ki.crossVectors(n,Nn)),Ki.normalize(),Ro.crossVectors(Nn,Ki),i[0]=Ki.x,i[4]=Ro.x,i[8]=Nn.x,i[1]=Ki.y,i[5]=Ro.y,i[9]=Nn.y,i[2]=Ki.z,i[6]=Ro.z,i[10]=Nn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],y=n[6],g=n[10],p=n[14],x=n[3],w=n[7],b=n[11],S=n[15],v=i[0],_=i[4],M=i[8],T=i[12],R=i[1],L=i[5],U=i[9],D=i[13],F=i[2],V=i[6],N=i[10],k=i[14],W=i[3],H=i[7],Z=i[11],lt=i[15];return s[0]=a*v+o*R+l*F+c*W,s[4]=a*_+o*L+l*V+c*H,s[8]=a*M+o*U+l*N+c*Z,s[12]=a*T+o*D+l*k+c*lt,s[1]=h*v+u*R+d*F+f*W,s[5]=h*_+u*L+d*V+f*H,s[9]=h*M+u*U+d*N+f*Z,s[13]=h*T+u*D+d*k+f*lt,s[2]=m*v+y*R+g*F+p*W,s[6]=m*_+y*L+g*V+p*H,s[10]=m*M+y*U+g*N+p*Z,s[14]=m*T+y*D+g*k+p*lt,s[3]=x*v+w*R+b*F+S*W,s[7]=x*_+w*L+b*V+S*H,s[11]=x*M+w*U+b*N+S*Z,s[15]=x*T+w*D+b*k+S*lt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],m=t[3],y=t[7],g=t[11],p=t[15],x=l*f-c*d,w=o*f-c*u,b=o*d-l*u,S=a*f-c*h,v=a*d-l*h,_=a*u-o*h;return e*(y*x-g*w+p*b)-n*(m*x-g*S+p*v)+i*(m*w-y*S+p*_)-s*(m*b-y*v+g*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(s*h-o*l)+i*(s*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],m=t[12],y=t[13],g=t[14],p=t[15],x=e*o-n*a,w=e*l-i*a,b=e*c-s*a,S=n*l-i*o,v=n*c-s*o,_=i*c-s*l,M=h*y-u*m,T=h*g-d*m,R=h*p-f*m,L=u*g-d*y,U=u*p-f*y,D=d*p-f*g,F=x*D-w*U+b*L+S*R-v*T+_*M;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let V=1/F;return t[0]=(o*D-l*U+c*L)*V,t[1]=(i*U-n*D-s*L)*V,t[2]=(y*_-g*v+p*S)*V,t[3]=(d*v-u*_-f*S)*V,t[4]=(l*R-a*D-c*T)*V,t[5]=(e*D-i*R+s*T)*V,t[6]=(g*b-m*_-p*w)*V,t[7]=(h*_-d*b+f*w)*V,t[8]=(a*U-o*R+c*M)*V,t[9]=(n*R-e*U-s*M)*V,t[10]=(m*v-y*b+p*x)*V,t[11]=(u*b-h*v-f*x)*V,t[12]=(o*T-a*L-l*M)*V,t[13]=(e*L-n*T+i*M)*V,t[14]=(y*w-m*S-g*x)*V,t[15]=(h*S-u*w+d*x)*V,this}scale(t){let e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,a=t.x,o=t.y,l=t.z,c=s*a,h=s*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,s*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,a){return this.set(1,n,s,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,s=e._x,a=e._y,o=e._z,l=e._w,c=s+s,h=a+a,u=o+o,d=s*c,f=s*h,m=s*u,y=a*h,g=a*u,p=o*u,x=l*c,w=l*h,b=l*u,S=n.x,v=n.y,_=n.z;return i[0]=(1-(y+p))*S,i[1]=(f+b)*S,i[2]=(m-w)*S,i[3]=0,i[4]=(f-b)*v,i[5]=(1-(d+p))*v,i[6]=(g+x)*v,i[7]=0,i[8]=(m+w)*_,i[9]=(g-x)*_,i[10]=(1-(d+y))*_,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let s=this.determinantAffine();if(s===0)return n.set(1,1,1),e.identity(),this;let a=nr.set(i[0],i[1],i[2]).length(),o=nr.set(i[4],i[5],i[6]).length(),l=nr.set(i[8],i[9],i[10]).length();s<0&&(a=-a),Jn.copy(this);let c=1/a,h=1/o,u=1/l;return Jn.elements[0]*=c,Jn.elements[1]*=c,Jn.elements[2]*=c,Jn.elements[4]*=h,Jn.elements[5]*=h,Jn.elements[6]*=h,Jn.elements[8]*=u,Jn.elements[9]*=u,Jn.elements[10]*=u,e.setFromRotationMatrix(Jn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,i,s,a,o=Bn,l=!1){let c=this.elements,h=2*s/(e-t),u=2*s/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i),m,y;if(l)m=s/(a-s),y=a*s/(a-s);else if(o===Bn)m=-(a+s)/(a-s),y=-2*a*s/(a-s);else if(o===Mr)m=-a/(a-s),y=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,s,a,o=Bn,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i),m,y;if(l)m=1/(a-s),y=a/(a-s);else if(o===Bn)m=-2/(a-s),y=-(a+s)/(a-s);else if(o===Mr)m=-1/(a-s),y=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};zl.prototype.isMatrix4=!0;var Pt=zl,nr=new P,Jn=new Pt,Gm=new P(0,0,0),Wm=new P(1,1,1),Ki=new P,Ro=new P,Nn=new P,s0=new Pt,r0=new $t,Hn=class r{constructor(t=0,e=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(Kt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Kt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(Kt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Kt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Kt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Kt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ct("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return s0.makeRotationFromQuaternion(t),this.setFromRotationMatrix(s0,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return r0.setFromEuler(this),this.setFromQuaternion(r0,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Hn.DEFAULT_ORDER="XYZ";var Pa=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Xm=0,a0=new P,ir=new $t,Ci=new Pt,Co=new P,ha=new P,qm=new P,Ym=new $t,o0=new P(1,0,0),l0=new P(0,1,0),c0=new P(0,0,1),h0={type:"added"},Km={type:"removed"},sr={type:"childadded",child:null},wh={type:"childremoved",child:null},Sh=!0,Eh=!0,Ie=class r extends ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Xm++}),this.uuid=Mi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let t=new P,e=new Hn,n=new $t,i=new P(1,1,1);function s(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Pt},normalMatrix:{value:new Wt}}),this.matrix=new Pt,this.matrixWorld=new Pt,this.matrixAutoUpdate=Sh,this.matrixWorldAutoUpdate=Eh,this.matrixWorldNeedsUpdate=!1,this.layers=new Pa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ir.setFromAxisAngle(t,e),this.quaternion.multiply(ir),this}rotateOnWorldAxis(t,e){return ir.setFromAxisAngle(t,e),this.quaternion.premultiply(ir),this}rotateX(t){return this.rotateOnAxis(o0,t)}rotateY(t){return this.rotateOnAxis(l0,t)}rotateZ(t){return this.rotateOnAxis(c0,t)}translateOnAxis(t,e){return a0.copy(t).applyQuaternion(this.quaternion),this.position.add(a0.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(o0,t)}translateY(t){return this.translateOnAxis(l0,t)}translateZ(t){return this.translateOnAxis(c0,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ci.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Co.copy(t):Co.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),ha.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ci.lookAt(ha,Co,this.up):Ci.lookAt(Co,ha,this.up),this.quaternion.setFromRotationMatrix(Ci),i&&(Ci.extractRotation(i.matrixWorld),ir.setFromRotationMatrix(Ci),this.quaternion.premultiply(ir.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(zt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(h0),sr.child=t,this.dispatchEvent(sr),sr.child=null):zt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Km),wh.child=t,this.dispatchEvent(wh),wh.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ci.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ci.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ci),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(h0),sr.child=t,this.dispatchEvent(sr),sr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ha,t,qm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ha,Ym,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,s=this.matrix.elements;s[12]+=e-s[0]*e-s[4]*n-s[8]*i,s[13]+=n-s[1]*e-s[5]*n-s[9]*i,s[14]+=i-s[2]*e-s[6]*n-s[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(t.shapes,u)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(t.materials,this.material[l]));i.material=o}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(s(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return kn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Sh}static set DEFAULT_MATRIX_AUTO_UPDATE(t){kn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Sh=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return kn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Eh}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){kn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Eh=t}};Ie.DEFAULT_UP=new P(0,1,0);var oe=class extends Ie{constructor(){super(),this.isGroup=!0,this.type="Group"}},Zm={type:"move"},Er=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new oe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new oe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new oe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,s=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let y of t.hand.values()){let g=e.getJointPose(y,n),p=this._getHandJoint(c,y);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Zm)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new oe;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Df={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},$n={h:0,s:0,l:0},Ms={h:0,s:0,l:0};function Th(r,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?r+(t-r)*6*e:e<1/2?t:e<2/3?r+(t-r)*6*(2/3-e):r}var Mt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ce){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Jt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=Jt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Jt.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=Jt.workingColorSpace){if(t=Ru(t,1),e=Kt(e,0,1),n=Kt(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,a=2*n-s;this.r=Th(a,s,t+1/3),this.g=Th(a,s,t),this.b=Th(a,s,t-1/3)}return Jt.colorSpaceToWorking(this,i),this}setStyle(t,e=Ce){function n(s){s!==void 0&&parseFloat(s)<1&&Ct("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,e);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:Ct("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=i[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(s,16),e);Ct("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ce){let n=Df[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ct("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Fi(t.r),this.g=Fi(t.g),this.b=Fi(t.b),this}copyLinearToSRGB(t){return this.r=yr(t.r),this.g=yr(t.g),this.b=yr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ce){return Jt.workingToColorSpace(ln.copy(this),t),Math.round(Kt(ln.r*255,0,255))*65536+Math.round(Kt(ln.g*255,0,255))*256+Math.round(Kt(ln.b*255,0,255))}getHexString(t=Ce){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Jt.workingColorSpace){Jt.workingToColorSpace(ln.copy(this),e);let n=ln.r,i=ln.g,s=ln.b,a=Math.max(n,i,s),o=Math.min(n,i,s),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-s)/u+(i<s?6:0);break;case i:l=(s-n)/u+2;break;case s:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Jt.workingColorSpace){return Jt.workingToColorSpace(ln.copy(this),e),t.r=ln.r,t.g=ln.g,t.b=ln.b,t}getStyle(t=Ce){Jt.workingToColorSpace(ln.copy(this),t);let e=ln.r,n=ln.g,i=ln.b;return t!==Ce?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL($n),this.setHSL($n.h+t,$n.s+e,$n.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL($n),t.getHSL(Ms),$n.s===0&&($n.h=Ms.h),Ms.s===0&&(Ms.h=$n.h);let n=Sa($n.h,Ms.h,e),i=Sa($n.s,Ms.s,e),s=Sa($n.l,Ms.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ln=new Mt;Mt.NAMES=Df;var La=class extends Ie{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Hn,this.environmentIntensity=1,this.environmentRotation=new Hn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},jn=new P,Ii=new P,Ah=new P,Pi=new P,rr=new P,ar=new P,u0=new P,Rh=new P,Ch=new P,Ih=new P,Ph=new ie,Lh=new ie,Nh=new ie,Tr=class r{constructor(t=new P,e=new P,n=new P){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),jn.subVectors(t,e),i.cross(jn);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(t,e,n,i,s){jn.subVectors(i,e),Ii.subVectors(n,e),Ah.subVectors(t,e);let a=jn.dot(jn),o=jn.dot(Ii),l=jn.dot(Ah),c=Ii.dot(Ii),h=Ii.dot(Ah),u=a*c-o*o;if(u===0)return s.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,m=(a*h-o*l)*d;return s.set(1-f-m,m,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Pi)===null?!1:Pi.x>=0&&Pi.y>=0&&Pi.x+Pi.y<=1}static getInterpolation(t,e,n,i,s,a,o,l){return this.getBarycoord(t,e,n,i,Pi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Pi.x),l.addScaledVector(a,Pi.y),l.addScaledVector(o,Pi.z),l)}static getInterpolatedAttribute(t,e,n,i,s,a){return Ph.setScalar(0),Lh.setScalar(0),Nh.setScalar(0),Ph.fromBufferAttribute(t,e),Lh.fromBufferAttribute(t,n),Nh.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(Ph,s.x),a.addScaledVector(Lh,s.y),a.addScaledVector(Nh,s.z),a}static isFrontFacing(t,e,n,i){return jn.subVectors(n,e),Ii.subVectors(t,e),jn.cross(Ii).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return jn.subVectors(this.c,this.b),Ii.subVectors(this.a,this.b),jn.cross(Ii).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return r.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return r.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,s){return r.getInterpolation(t,this.a,this.b,this.c,e,n,i,s)}containsPoint(t){return r.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return r.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,s=this.c,a,o;rr.subVectors(i,n),ar.subVectors(s,n),Rh.subVectors(t,n);let l=rr.dot(Rh),c=ar.dot(Rh);if(l<=0&&c<=0)return e.copy(n);Ch.subVectors(t,i);let h=rr.dot(Ch),u=ar.dot(Ch);if(h>=0&&u<=h)return e.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(rr,a);Ih.subVectors(t,s);let f=rr.dot(Ih),m=ar.dot(Ih);if(m>=0&&f<=m)return e.copy(s);let y=f*c-l*m;if(y<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(ar,o);let g=h*m-f*u;if(g<=0&&u-h>=0&&f-m>=0)return u0.subVectors(s,i),o=(u-h)/(u-h+(f-m)),e.copy(i).addScaledVector(u0,o);let p=1/(g+y+d);return a=y*p,o=d*p,e.copy(n).addScaledVector(rr,a).addScaledVector(ar,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},yn=class{constructor(t=new P(1/0,1/0,1/0),e=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Qn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Qn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Qn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=s.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Qn):Qn.fromBufferAttribute(s,a),Qn.applyMatrix4(t.matrixWorld),this.expandByPoint(Qn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Io.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Io.copy(n.boundingBox)),Io.applyMatrix4(t.matrixWorld),this.union(Io)}let i=t.children;for(let s=0,a=i.length;s<a;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Qn),Qn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(ua),Po.subVectors(this.max,ua),or.subVectors(t.a,ua),lr.subVectors(t.b,ua),cr.subVectors(t.c,ua),!Dh(Jm,or,lr,cr,Po)))return!1;Zi.subVectors(lr,or),Ji.subVectors(cr,lr),bs.subVectors(or,cr);let e=[0,-Zi.z,Zi.y,0,-Ji.z,Ji.y,0,-bs.z,bs.y,Zi.z,0,-Zi.x,Ji.z,0,-Ji.x,bs.z,0,-bs.x,-Zi.y,Zi.x,0,-Ji.y,Ji.x,0,-bs.y,bs.x,0];return Dh(e,or,lr,cr,Po)?(Lo.crossVectors(Zi,Ji),e=[Lo.x,Lo.y,Lo.z],Dh(e,or,lr,cr,Po)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Qn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Qn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Li[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Li[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Li[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Li[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Li[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Li[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Li[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Li[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Li),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Li=[new P,new P,new P,new P,new P,new P,new P,new P],Qn=new P,Io=new yn,or=new P,lr=new P,cr=new P,Zi=new P,Ji=new P,bs=new P,ua=new P,Po=new P,Lo=new P,ws=new P,Jm=[1,0,0,0,1,0,0,0,1];function Dh(r,t,e,n,i){for(let s=0,a=r.length-3;s<=a;s+=3){ws.fromArray(r,s);let o=i.x*Math.abs(ws.x)+i.y*Math.abs(ws.y)+i.z*Math.abs(ws.z),l=t.dot(ws),c=e.dot(ws),h=n.dot(ws);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var ze=new P,No=new ft,$m=0,Zt=class extends ei{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:$m++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Tu,this.updateRanges=[],this.gpuType=Je,this.version=0,this._normalizationScale=t!==void 0?Ac(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)No.fromBufferAttribute(this,e),No.applyMatrix3(t),this.setXY(e,No.x,No.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix3(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix4(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyNormalMatrix(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.transformDirection(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Cu(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Iu(t,this.array)}};var Ar=class extends Zt{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Rr=class extends Zt{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var qt=class extends Zt{constructor(t,e,n){super(new Float32Array(t),e,n)}},jm=new yn,da=new P,Uh=new P,Ze=class{constructor(t=new P,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):jm.setFromPoints(t).getCenter(n);let i=0;for(let s=0,a=t.length;s<a;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;da.subVectors(t,this.center);let e=da.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(da,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Uh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(da.copy(t.center).add(Uh)),this.expandByPoint(da.copy(t.center).sub(Uh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Qm=0,On=new Pt,Fh=new Ie,hr=new P,Dn=new yn,fa=new yn,di=new P,Do=new P,Uo=new P,jt=class r extends ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Qm++}),this.uuid=Mi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(bm(t)?Rr:Ar)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new Wt().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return On.makeRotationFromQuaternion(t),this.applyMatrix4(On),this}rotateX(t){return On.makeRotationX(t),this.applyMatrix4(On),this}rotateY(t){return On.makeRotationY(t),this.applyMatrix4(On),this}rotateZ(t){return On.makeRotationZ(t),this.applyMatrix4(On),this}translate(t,e,n){return On.makeTranslation(t,e,n),this.applyMatrix4(On),this}scale(t,e,n){return On.makeScale(t,e,n),this.applyMatrix4(On),this}lookAt(t){return Fh.lookAt(t),Fh.updateMatrix(),this.applyMatrix4(Fh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hr).negate(),this.translate(hr.x,hr.y,hr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,s=t.length;i<s;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new qt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&Ct("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new yn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){zt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let s=e[n];Dn.setFromBufferAttribute(s),this.morphTargetsRelative?(Do.addVectors(this.boundingBox.min,Dn.min),Uo.addVectors(this.boundingBox.max,Dn.max),this.boundingBox.expandByPoint(Do),this.boundingBox.expandByPoint(Uo)):(this.boundingBox.expandByPoint(Dn.min),this.boundingBox.expandByPoint(Dn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&zt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ze);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){zt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(t){let n=this.boundingSphere.center;if(Dn.setFromBufferAttribute(t),e)for(let s=0,a=e.length;s<a;s++){let o=e[s];fa.setFromBufferAttribute(o),this.morphTargetsRelative?(Do.addVectors(Dn.min,fa.min),Uo.addVectors(Dn.max,fa.max),Dn.expandByPoint(Do),Dn.expandByPoint(Uo)):(Dn.expandByPoint(fa.min),Dn.expandByPoint(fa.max))}Dn.getCenter(n);let i=0;for(let s=0,a=t.count;s<a;s++)di.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(di));if(e)for(let s=0,a=e.length;s<a;s++){let o=e[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)di.fromBufferAttribute(o,c),l&&(hr.fromBufferAttribute(t,c),di.add(hr)),i=Math.max(i,n.distanceToSquared(di))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&zt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){zt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,s=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Zt(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let T=0;T<n.count;T++)o[T]=new P,l[T]=new P;let h=new P,u=new P,d=new P,f=new ft,m=new ft,y=new ft,g=new P,p=new P;function x(T,R,L){c[T]=c[R]=c[L]=1,h.fromBufferAttribute(n,T),u.fromBufferAttribute(n,R),d.fromBufferAttribute(n,L),f.fromBufferAttribute(s,T),m.fromBufferAttribute(s,R),y.fromBufferAttribute(s,L),u.sub(h),d.sub(h),m.sub(f),y.sub(f);let U=1/(m.x*y.y-y.x*m.y);isFinite(U)&&(g.copy(u).multiplyScalar(y.y).addScaledVector(d,-m.y).multiplyScalar(U),p.copy(d).multiplyScalar(m.x).addScaledVector(u,-y.x).multiplyScalar(U),o[T].add(g),o[R].add(g),o[L].add(g),l[T].add(p),l[R].add(p),l[L].add(p))}let w=this.groups;w.length===0&&(w=[{start:0,count:t.count}]);for(let T=0,R=w.length;T<R;++T){let L=w[T],U=L.start,D=L.count;for(let F=U,V=Math.min(t.count,U+D);F<V;F+=3)x(t.getX(F+0),t.getX(F+1),t.getX(F+2))}let b=new P,S=new P,v=new P,_=new P;function M(T){v.fromBufferAttribute(i,T),_.copy(v);let R=o[T];b.copy(R),b.sub(v.multiplyScalar(v.dot(R))).normalize(),b.lengthSq()===0&&(Math.abs(_.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(_,b).normalize()),S.crossVectors(_,R);let U=S.dot(l[T])<0?-1:1;a.setXYZW(T,b.x,b.y,b.z,U)}for(let T=0,R=n.count;T<R;++T)c[T]&&M(T);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Zt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new P,s=new P,a=new P,o=new P,l=new P,c=new P,h=new P,u=new P;if(t)for(let d=0,f=t.count;d<f;d+=3){let m=t.getX(d+0),y=t.getX(d+1),g=t.getX(d+2);i.fromBufferAttribute(e,m),s.fromBufferAttribute(e,y),a.fromBufferAttribute(e,g),h.subVectors(a,s),u.subVectors(i,s),h.cross(u),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),s.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,s),u.subVectors(i,s),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)di.fromBufferAttribute(t,e),di.normalize(),t.setXYZ(e,di.x,di.y,di.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,m=0;for(let y=0,g=l.length;y<g;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*h;for(let p=0;p<h;p++)d[m++]=c[f++]}return new Zt(d,h,u)}if(this.index===null)return Ct("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new r,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,s=!0)}s&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let s=t.morphAttributes;for(let c in s){let h=[],u=s[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ps=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Tu,this.updateRanges=[],this.version=0,this.uuid=Mi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,s=this.stride;i<s;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=d0(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=d0(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function d0(r){return r.buffer._uuid===void 0&&(r.buffer._uuid=Mi()),r.byteOffset===0&&r.byteLength===r.buffer.byteLength?r.buffer._uuid:r.buffer._uuid+":"+r.byteOffset+":"+r.byteLength}var _n=new P,ts=class r{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i,this._normalizationScale=t!==void 0?Ac(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)_n.fromBufferAttribute(this,e),_n.applyMatrix4(t),this.setXYZ(e,_n.x,_n.y,_n.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)_n.fromBufferAttribute(this,e),_n.applyNormalMatrix(t),this.setXYZ(e,_n.x,_n.y,_n.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)_n.fromBufferAttribute(this,e),_n.transformDirection(t),this.setXYZ(e,_n.x,_n.y,_n.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=s,this}clone(t){if(t===void 0){Ca("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return new Zt(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new r(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Ca("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Cu(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Iu(t,this.data.array)}},Oh=new P,tg=new P,eg=new Wt,ti=class{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Oh.subVectors(n,e).cross(tg.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Oh),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/s;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||eg.getNormalMatrix(t),i=this.coplanarPoint(Oh).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},ng=0,hn=class extends ei{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ng++}),this.uuid=Mi(),this.name="",this.type="Material",this.blending=Br,this.side=Xn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ou,this.blendDst=lu,this.blendEquation=Hs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Mt(0,0,0),this.blendAlpha=0,this.depthFunc=vr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Sf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ll,this.stencilZFail=ll,this.stencilZPass=ll,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ct(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ct(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let a=[];for(let o in s){let l=s[o];delete l.metadata,a.push(l)}return a}if(e){let s=i(t.textures),a=i(t.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Mt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new ti().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ft().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ft().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Cr=class extends hn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Mt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ur,pa=new P,dr=new P,fr=new P,pr=new ft,ma=new ft,Uf=new Pt,Fo=new P,ga=new P,Oo=new P,f0=new ft,Bh=new ft,p0=new ft,Na=class extends Ie{constructor(t=new Cr){if(super(),this.isSprite=!0,this.type="Sprite",ur===void 0){ur=new jt;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Ps(e,5);ur.setIndex([0,1,2,0,2,3]),ur.setAttribute("position",new ts(n,3,0,!1)),ur.setAttribute("uv",new ts(n,2,3,!1))}this.geometry=ur,this.material=t,this.center=new ft(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&zt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),dr.setFromMatrixScale(this.matrixWorld),Uf.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),fr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&dr.multiplyScalar(-fr.z);let n=this.material.rotation,i,s;n!==0&&(s=Math.cos(n),i=Math.sin(n));let a=this.center;Bo(Fo.set(-.5,-.5,0),fr,a,dr,i,s),Bo(ga.set(.5,-.5,0),fr,a,dr,i,s),Bo(Oo.set(.5,.5,0),fr,a,dr,i,s),f0.set(0,0),Bh.set(1,0),p0.set(1,1);let o=t.ray.intersectTriangle(Fo,ga,Oo,!1,pa);if(o===null&&(Bo(ga.set(-.5,.5,0),fr,a,dr,i,s),Bh.set(0,1),o=t.ray.intersectTriangle(Fo,Oo,ga,!1,pa),o===null))return;let l=t.ray.origin.distanceTo(pa);l<t.near||l>t.far||e.push({distance:l,point:pa.clone(),uv:Tr.getInterpolation(pa,Fo,ga,Oo,f0,Bh,p0,new ft),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function Bo(r,t,e,n,i,s){pr.subVectors(r,e).addScalar(.5).multiply(n),i!==void 0?(ma.x=s*pr.x-i*pr.y,ma.y=i*pr.x+s*pr.y):ma.copy(pr),r.copy(t),r.x+=ma.x,r.y+=ma.y,r.applyMatrix4(Uf)}var Ni=new P,kh=new P,ko=new P,zo=new P,Ls=class{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ni)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ni.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ni.copy(this.origin).addScaledVector(this.direction,e),Ni.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){kh.copy(t).add(e).multiplyScalar(.5),ko.copy(e).sub(t).normalize(),zo.copy(this.origin).sub(kh);let s=t.distanceTo(e)*.5,a=-this.direction.dot(ko),o=zo.dot(this.direction),l=-zo.dot(ko),c=zo.lengthSq(),h=Math.abs(1-a*a),u,d,f,m;if(h>0)if(u=a*l-o,d=a*o-l,m=s*h,u>=0)if(d>=-m)if(d<=m){let y=1/h;u*=y,d*=y,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-a*s+o)),d=u>0?-s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-s,-l),s),f=d*(d+2*l)+c):(u=Math.max(0,-(a*s+o)),d=u>0?s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c);else d=a>0?-s:s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(kh).addScaledVector(ko,d),f}intersectSphere(t,e){if(t.radius<0)return null;Ni.subVectors(t.center,this.origin);let n=Ni.dot(this.direction),i=Ni.dot(Ni)-n*n,s=t.radius*t.radius;if(i>s)return null;let a=Math.sqrt(s-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(s=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(s=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||s>i||((s>n||isNaN(n))&&(n=s),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Ni)!==null}intersectTriangle(t,e,n,i,s){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,f=t.z-a.z,m=e.x-a.x,y=e.y-a.y,g=e.z-a.z,p=n.x-a.x,x=n.y-a.y,w=n.z-a.z,b=Math.abs(l),S=Math.abs(c),v=Math.abs(h),_,M,T,R,L,U,D,F,V,N,k,W;if(b>=S&&b>=v?(T=l,U=u,V=m,W=p,l>=0?(_=c,M=h,R=d,L=f,D=y,F=g,N=x,k=w):(_=h,M=c,R=f,L=d,D=g,F=y,N=w,k=x)):S>=v?(T=c,U=d,V=y,W=x,c>=0?(_=h,M=l,R=f,L=u,D=g,F=m,N=w,k=p):(_=l,M=h,R=u,L=f,D=m,F=g,N=p,k=w)):(T=h,U=f,V=g,W=w,h>=0?(_=l,M=c,R=u,L=d,D=m,F=y,N=p,k=x):(_=c,M=l,R=d,L=u,D=y,F=m,N=x,k=p)),T===0)return null;let H=_/T,Z=M/T,lt=1/T,rt=R-H*U,Et=L-Z*U,Y=D-H*V,ut=F-Z*V,_t=N-H*W,Nt=k-Z*W,xt=_t*ut-Nt*Y,Xt=rt*Nt-Et*_t,Re=Y*Et-ut*rt;if(i){if(xt<0||Xt<0||Re<0)return null}else if((xt<0||Xt<0||Re<0)&&(xt>0||Xt>0||Re>0))return null;let Dt=xt+Xt+Re;if(Dt===0)return null;let re=lt*(xt*U+Xt*V+Re*W);return(Dt>0?re<0:re>0)?null:this.at(re/Dt,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Fe=class extends hn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Mt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Hn,this.combine=Hl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},m0=new Pt,Ss=new Ls,Ho=new Ze,g0=new P,Vo=new P,Go=new P,Wo=new P,_0=new P,x0=new P,y0=new P,Xo=new ft,qo=new ft,Yo=new ft,zh=new ie,Ko=new ie,v0=new P,Zo=new P,Yt=class extends Ie{constructor(t=new jt,e=new Fe){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let i=this.geometry,s=i.attributes[t],a=i.morphAttributes[t],o=i.morphTargetsRelative;n.fromBufferAttribute(s,e);let l=this.morphTargetInfluences;if(a&&l){Ko.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(zh.fromBufferAttribute(a[c],e),o?Ko.addScaledVector(zh,u):Ko.addScaledVector(zh.sub(n),u))}n.add(Ko)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ho.copy(n.boundingSphere),Ho.applyMatrix4(s),Ss.copy(t.ray).recast(t.near),!(Ho.containsPoint(Ss.origin)===!1&&(Ss.intersectSphere(Ho,g0)===null||Ss.origin.distanceToSquared(g0)>(t.far-t.near)**2))&&(m0.copy(s).invert(),Ss.copy(t.ray).applyMatrix4(m0),!(n.boundingBox!==null&&Ss.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ss)))}_computeIntersections(t,e,n){let i,s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,y=d.length;m<y;m++){let g=d[m],p=a[g.materialIndex],x=Math.max(g.start,f.start),w=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let b=x,S=w;b<S;b+=3){let v=o.getX(b),_=o.getX(b+1),M=o.getX(b+2);i=Jo(this,p,t,n,c,h,u,v,_,M),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let g=m,p=y;g<p;g+=3){let x=o.getX(g),w=o.getX(g+1),b=o.getX(g+2);i=Jo(this,a,t,n,c,h,u,x,w,b),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,y=d.length;m<y;m++){let g=d[m],p=a[g.materialIndex],x=Math.max(g.start,f.start),w=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let b=x,S=w;b<S;b+=3){let v=b,_=b+1,M=b+2;i=Jo(this,p,t,n,c,h,u,v,_,M),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let g=m,p=y;g<p;g+=3){let x=g,w=g+1,b=g+2;i=Jo(this,a,t,n,c,h,u,x,w,b),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function ig(r,t,e,n,i,s,a,o){let l;if(t.side===tn?l=n.intersectTriangle(a,s,i,!0,o):l=n.intersectTriangle(i,s,a,t.side===Xn,o),l===null)return null;Zo.copy(o),Zo.applyMatrix4(r.matrixWorld);let c=e.ray.origin.distanceTo(Zo);return c<e.near||c>e.far?null:{distance:c,point:Zo.clone(),object:r}}function Jo(r,t,e,n,i,s,a,o,l,c){r.getVertexAttribute("position",o,Vo),r.getVertexAttribute("position",l,Go),r.getVertexAttribute("position",c,Wo);let h=ig(r,t,e,n,Vo,Go,Wo,v0);if(h){let u=new P;Tr.getBarycoord(v0,Vo,Go,Wo,u),i&&(r.getVertexAttribute("uv",o,Xo),r.getVertexAttribute("uv",l,qo),r.getVertexAttribute("uv",c,Yo),h.uv=new ft().addScaledVector(Xo,u.x).addScaledVector(qo,u.y).addScaledVector(Yo,u.z)),s&&(r.getVertexAttribute("uv1",o,Xo),r.getVertexAttribute("uv1",l,qo),r.getVertexAttribute("uv1",c,Yo),h.uv1=new ft().addScaledVector(Xo,u.x).addScaledVector(qo,u.y).addScaledVector(Yo,u.z)),a&&(r.getVertexAttribute("normal",o,_0),r.getVertexAttribute("normal",l,x0),r.getVertexAttribute("normal",c,y0),h.normal=new P().addScaledVector(_0,u.x).addScaledVector(x0,u.y).addScaledVector(y0,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new P,materialIndex:0};Tr.getNormal(Vo,Go,Wo,d.normal),h.face=d,h.barycoord=u}return h}var _a=new ie,M0=new ie,b0=new ie,w0=new ie,xa=new ie,$o=new P,Hh=new Ze,S0=new Pt,Vh=new Ls,Ns=class extends Yt{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Zh,this.bindMatrix=new Pt,this.bindMatrixInverse=new Pt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new yn),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,$o),this.boundingBox.expandByPoint($o)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Ze),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,$o),this.boundingSphere.expandByPoint($o)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Hh.copy(this.boundingSphere),Hh.applyMatrix4(i),t.ray.intersectsSphere(Hh)!==!1&&(S0.copy(i).invert(),Vh.copy(t.ray).applyMatrix4(S0),!(this.boundingBox!==null&&Vh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Vh)))}getVertexAttribute(t,e,n){return super.getVertexAttribute(t,e,n),t==="position"?this.applyBoneTransform(e,n):(t==="normal"||t==="tangent")&&(xa.set(n.x,n.y,n.z,0),this.applyBoneTransform(e,xa),n.x=xa.x,n.y=xa.y,n.z=xa.z),n}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new ie,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let s=1/t.manhattanLength();s!==1/0?t.multiplyScalar(s):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Zh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===_f?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ct("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;M0.fromBufferAttribute(i.attributes.skinIndex,t),b0.fromBufferAttribute(i.attributes.skinWeight,t),e.isVector4?(_a.copy(e),e.set(0,0,0,0)):(_a.set(e.x,e.y,e.z,1),e.set(0,0,0)),_a.applyMatrix4(this.bindMatrix);for(let s=0;s<4;s++){let a=b0.getComponent(s);if(a!==0){let o=M0.getComponent(s);w0.copy(_a).applyMatrix4(n.boneInverses[o]).applyMatrix4(n.bones[o].matrixWorld),e.addScaledVector(w0,a)}}return e.isVector4&&(e.w=_a.w),e.applyMatrix4(this.bindMatrixInverse)}},Ir=class extends Ie{constructor(){super(),this.isBone=!0,this.type="Bone"}},es=class extends We{constructor(t=null,e=1,n=1,i,s,a,o,l,c=Se,h=Se,u,d){super(null,a,o,l,c,h,i,s,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},E0=new Pt,sg=new Pt,Da=class r{constructor(t=[],e=[]){this.uuid=Mi(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Ct("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Pt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new Pt;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,a=t.length;s<a;s++){let o=t[s]?t[s].matrixWorld:sg;E0.multiplyMatrices(o,e[s]),E0.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new r(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new es(e,t,t,qn,Je);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let s=t.bones[n],a=e[s];a===void 0&&(Ct("Skeleton: No bone found with UUID:",s),a=new Ir),this.bones.push(a),this.boneInverses.push(new Pt().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,s=e.length;i<s;i++){let a=e[i];t.bones.push(a.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},Oi=class extends Zt{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},mr=new Pt,T0=new Pt,jo=[],A0=new yn,rg=new Pt,ya=new Yt,va=new Ze,Vn=class extends Yt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Oi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,rg)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new yn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,mr),A0.copy(t.boundingBox).applyMatrix4(mr),this.boundingBox.union(A0)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ze),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,mr),va.copy(t.boundingSphere).applyMatrix4(mr),this.boundingSphere.union(va)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,a=t*s+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(ya.geometry=this.geometry,ya.material=this.material,ya.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),va.copy(this.boundingSphere),va.applyMatrix4(n),t.ray.intersectsSphere(va)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,mr),T0.multiplyMatrices(n,mr),ya.matrixWorld=T0,ya.raycast(t,jo);for(let a=0,o=jo.length;a<o;a++){let l=jo[a];l.instanceId=s,l.object=this,e.push(l)}jo.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Oi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new es(new Float32Array(i*this.count),i,this.count,ql,Je));let s=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;return s[l]=o,s.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Es=new Ze,ag=new ft(.5,.5),Qo=new P,gi=class{constructor(t=new ti,e=new ti,n=new ti,i=new ti,s=new ti,a=new ti){this.planes=[t,e,n,i,s,a]}set(t,e,n,i,s,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Bn,n=!1){let i=this.planes,s=t.elements,a=s[0],o=s[1],l=s[2],c=s[3],h=s[4],u=s[5],d=s[6],f=s[7],m=s[8],y=s[9],g=s[10],p=s[11],x=s[12],w=s[13],b=s[14],S=s[15];if(i[0].setComponents(c-a,f-h,p-m,S-x).normalize(),i[1].setComponents(c+a,f+h,p+m,S+x).normalize(),i[2].setComponents(c+o,f+u,p+y,S+w).normalize(),i[3].setComponents(c-o,f-u,p-y,S-w).normalize(),n)i[4].setComponents(l,d,g,b).normalize(),i[5].setComponents(c-l,f-d,p-g,S-b).normalize();else if(i[4].setComponents(c-l,f-d,p-g,S-b).normalize(),e===Bn)i[5].setComponents(c+l,f+d,p+g,S+b).normalize();else if(e===Mr)i[5].setComponents(l,d,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Es.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Es.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Es)}intersectsSprite(t){Es.center.set(0,0,0);let e=ag.distanceTo(t.center);return Es.radius=.7071067811865476+e,Es.applyMatrix4(t.matrixWorld),this.intersectsSphere(Es)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(Qo.x=i.normal.x>0?t.max.x:t.min.x,Qo.y=i.normal.y>0?t.max.y:t.min.y,Qo.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Qo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},R0=new Pt,yl=class r{constructor(){this.coordinateSystem=Bn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let s=e[i];R0.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n[i]===void 0&&(n[i]=new gi),n[i].setFromProjectionMatrix(R0,s.coordinateSystem,s.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new gi),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new r().copy(this)}};var Pr=class extends hn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Mt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},vl=new P,Ml=new P,C0=new Pt,Ma=new Ls,tl=new Ze,Gh=new P,I0=new P,Ds=class extends Ie{constructor(t=new jt,e=new Pr){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,s=e.count;i<s;i++)vl.fromBufferAttribute(e,i-1),Ml.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=vl.distanceTo(Ml);t.setAttribute("lineDistance",new qt(n,1))}else Ct("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,s=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),tl.copy(n.boundingSphere),tl.applyMatrix4(i),tl.radius+=s,t.ray.intersectsSphere(tl)===!1)return;C0.copy(i).invert(),Ma.copy(t.ray).applyMatrix4(C0);let o=s/i.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let y=f,g=m-1;y<g;y+=c){let p=h.getX(y),x=h.getX(y+1),w=el(this,t,Ma,l,p,x,y);w&&e.push(w)}if(this.isLineLoop){let y=h.getX(m-1),g=h.getX(f),p=el(this,t,Ma,l,y,g,m-1);p&&e.push(p)}}else{let f=Math.max(0,a.start),m=Math.min(d.count,a.start+a.count);for(let y=f,g=m-1;y<g;y+=c){let p=el(this,t,Ma,l,y,y+1,y);p&&e.push(p)}if(this.isLineLoop){let y=el(this,t,Ma,l,m-1,f,m-1);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function el(r,t,e,n,i,s,a){let o=r.geometry.attributes.position;if(vl.fromBufferAttribute(o,i),Ml.fromBufferAttribute(o,s),e.distanceSqToSegment(vl,Ml,Gh,I0)>n)return;Gh.applyMatrix4(r.matrixWorld);let c=t.ray.origin.distanceTo(Gh);if(!(c<t.near||c>t.far))return{distance:c,point:I0.clone().applyMatrix4(r.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:r}}var P0=new P,L0=new P,Ua=class extends Ds{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,s=e.count;i<s;i+=2)P0.fromBufferAttribute(e,i),L0.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+P0.distanceTo(L0);t.setAttribute("lineDistance",new qt(n,1))}else Ct("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Fa=class extends Ds{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},ns=class extends hn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Mt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},N0=new Pt,$h=new Ls,nl=new Ze,il=new P,Us=class extends Ie{constructor(t=new jt,e=new ns){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,s=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),nl.copy(n.boundingSphere),nl.applyMatrix4(i),nl.radius+=s,t.ray.intersectsSphere(nl)===!1)return;N0.copy(i).invert(),$h.copy(t.ray).applyMatrix4(N0);let o=s/i.getMaxScaleOnAxis(),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let m=d,y=f;m<y;m++){let g=c.getX(m);il.fromBufferAttribute(u,g),D0(il,g,l,i,t,e,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let m=d,y=f;m<y;m++)il.fromBufferAttribute(u,m),D0(il,m,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function D0(r,t,e,n,i,s,a){let o=$h.distanceSqToPoint(r);if(o<e){let l=new P;$h.closestPointToPoint(r,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Oa=class extends We{constructor(t=[],e=qi,n,i,s,a,o,l,c,h){super(t,e,n,i,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Gn=class extends We{constructor(t,e,n,i,s,a,o,l,c){super(t,e,n,i,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ni=class extends We{constructor(t,e,n=ri,i,s,a,o=Se,l=Se,c,h=mi,u=1){if(h!==mi&&h!==vi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,i,s,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Sr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Ba=class extends ni{constructor(t,e=ri,n=qi,i,s,a=Se,o=Se,l,c=mi){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,i,s,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},ka=class extends We{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},is=class r extends jt{constructor(t=1,e=1,n=1,i=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:s,depthSegments:a};let o=this;i=Math.floor(i),s=Math.floor(s),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,n,e,t,a,s,0),m("z","y","x",1,-1,n,e,-t,a,s,1),m("x","z","y",1,1,t,n,e,i,a,2),m("x","z","y",1,-1,t,n,-e,i,a,3),m("x","y","z",1,-1,t,e,n,i,s,4),m("x","y","z",-1,-1,t,e,-n,i,s,5),this.setIndex(l),this.setAttribute("position",new qt(c,3)),this.setAttribute("normal",new qt(h,3)),this.setAttribute("uv",new qt(u,2));function m(y,g,p,x,w,b,S,v,_,M,T){let R=b/_,L=S/M,U=b/2,D=S/2,F=v/2,V=_+1,N=M+1,k=0,W=0,H=new P;for(let Z=0;Z<N;Z++){let lt=Z*L-D;for(let rt=0;rt<V;rt++){let Et=rt*R-U;H[y]=Et*x,H[g]=lt*w,H[p]=F,c.push(H.x,H.y,H.z),H[y]=0,H[g]=0,H[p]=v>0?1:-1,h.push(H.x,H.y,H.z),u.push(rt/_),u.push(1-Z/M),k+=1}}for(let Z=0;Z<M;Z++)for(let lt=0;lt<_;lt++){let rt=d+lt+V*Z,Et=d+lt+V*(Z+1),Y=d+(lt+1)+V*(Z+1),ut=d+(lt+1)+V*Z;l.push(rt,Et,ut),l.push(Et,Y,ut),W+=6}o.addGroup(f,W,T),f+=W,d+=k}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},za=class r extends jt{constructor(t=1,e=1,n=4,i=8,s=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:s},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),s=Math.max(1,Math.floor(s));let a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,m=n*2+s,y=i+1,g=new P,p=new P;for(let x=0;x<=m;x++){let w=0,b=0,S=0,v=0;if(x<=n){let T=x/n,R=T*Math.PI/2;b=-h-t*Math.cos(R),S=t*Math.sin(R),v=-t*Math.cos(R),w=T*u}else if(x<=n+s){let T=(x-n)/s;b=-h+T*e,S=t,v=0,w=u+T*d}else{let T=(x-n-s)/n,R=T*Math.PI/2;b=h+t*Math.sin(R),S=t*Math.cos(R),v=t*Math.sin(R),w=u+d+T*u}let _=Math.max(0,Math.min(1,w/f)),M=0;x===0?M=-.5/i:x===m&&(M=.5/i);for(let T=0;T<=i;T++){let R=T/i,L=R*Math.PI*2,U=Math.sin(L),D=Math.cos(L);p.x=-S*D,p.y=b,p.z=S*U,o.push(p.x,p.y,p.z),g.set(-S*D,v,S*U),g.normalize(),l.push(g.x,g.y,g.z),c.push(R+M,_)}if(x>0){let T=(x-1)*y;for(let R=0;R<i;R++){let L=T+R,U=T+R+1,D=x*y+R,F=x*y+R+1;a.push(L,U,D),a.push(U,F,D)}}}this.setIndex(a),this.setAttribute("position",new qt(o,3)),this.setAttribute("normal",new qt(l,3)),this.setAttribute("uv",new qt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Lr=class r extends jt{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let s=[],a=[],o=[],l=[],c=new P,h=new ft;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let f=n+u/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new qt(a,3)),this.setAttribute("normal",new qt(o,3)),this.setAttribute("uv",new qt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ss=class r extends jt{constructor(t=1,e=1,n=1,i=32,s=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),s=Math.floor(s);let h=[],u=[],d=[],f=[],m=0,y=[],g=n/2,p=0;x(),a===!1&&(t>0&&w(!0),e>0&&w(!1)),this.setIndex(h),this.setAttribute("position",new qt(u,3)),this.setAttribute("normal",new qt(d,3)),this.setAttribute("uv",new qt(f,2));function x(){let b=new P,S=new P,v=0,_=(e-t)/n;for(let M=0;M<=s;M++){let T=[],R=M/s,L=R*(e-t)+t;for(let U=0;U<=i;U++){let D=U/i,F=D*l+o,V=Math.sin(F),N=Math.cos(F);S.x=L*V,S.y=-R*n+g,S.z=L*N,u.push(S.x,S.y,S.z),b.set(V,_,N).normalize(),d.push(b.x,b.y,b.z),f.push(D,1-R),T.push(m++)}y.push(T)}for(let M=0;M<i;M++)for(let T=0;T<s;T++){let R=y[T][M],L=y[T+1][M],U=y[T+1][M+1],D=y[T][M+1];(t>0||T!==0)&&(h.push(R,L,D),v+=3),(e>0||T!==s-1)&&(h.push(L,U,D),v+=3)}c.addGroup(p,v,0),p+=v}function w(b){let S=m,v=new ft,_=new P,M=0,T=b===!0?t:e,R=b===!0?1:-1;for(let U=1;U<=i;U++)u.push(0,g*R,0),d.push(0,R,0),f.push(.5,.5),m++;let L=m;for(let U=0;U<=i;U++){let F=U/i*l+o,V=Math.cos(F),N=Math.sin(F);_.x=T*N,_.y=g*R,_.z=T*V,u.push(_.x,_.y,_.z),d.push(0,R,0),v.x=V*.5+.5,v.y=N*.5*R+.5,f.push(v.x,v.y),m++}for(let U=0;U<i;U++){let D=S+U,F=L+U;b===!0?h.push(F,F+1,D):h.push(F+1,F,D),M+=3}c.addGroup(p,M,b===!0?1:2),p+=M}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Wn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ct("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),s=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),s+=n.distanceTo(i),e.push(s),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,s=n.length,a;e?a=e:a=t*n[s-1];let o=0,l=s-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(s-1);let h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(s-1)}getTangent(t,e){let i=t-1e-4,s=t+1e-4;i<0&&(i=0),s>1&&(s=1);let a=this.getPoint(i),o=this.getPoint(s),l=e||(a.isVector2?new ft:new P);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new P,i=[],s=[],a=[],o=new P,l=new Pt;for(let f=0;f<=t;f++){let m=f/t;i[f]=this.getTangentAt(m,new P)}s[0]=new P,a[0]=new P;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],o),a[0].crossVectors(i[0],s[0]);for(let f=1;f<=t;f++){if(s[f]=s[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(Kt(i[f-1].dot(i[f]),-1,1));s[f].applyMatrix4(l.makeRotationAxis(o,m))}a[f].crossVectors(i[f],s[f])}if(e===!0){let f=Math.acos(Kt(s[0].dot(s[t]),-1,1));f/=t,i[0].dot(o.crossVectors(s[0],s[t]))>0&&(f=-f);for(let m=1;m<=t;m++)s[m].applyMatrix4(l.makeRotationAxis(i[m],f*m)),a[m].crossVectors(i[m],s[m])}return{tangents:i,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Ha=class extends Wn{constructor(t=0,e=0,n=1,i=1,s=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new ft){let n=e,i=Math.PI*2,s=this.aEndAngle-this.aStartAngle,a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(a?s=0:s=i),this.aClockwise===!0&&!a&&(s===i?s=-i:s=s-i);let o=this.aStartAngle+t*s,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},bl=class extends Ha{constructor(t,e,n,i,s,a){super(t,e,n,n,i,s,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Pu(){let r=0,t=0,e=0,n=0;function i(s,a,o,l){r=s,t=o,e=-3*s+3*a-2*o-l,n=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){i(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,u){let d=(a-s)/c-(o-s)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(s){let a=s*s,o=a*s;return r+t*s+e*a+n*o}}}var U0=new P,F0=new P,Wh=new Pu,Xh=new Pu,qh=new Pu,Bi=class extends Wn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new P){let n=e,i=this.points,s=i.length,a=(s-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%s]:(F0.subVectors(i[0],i[1]).add(i[0]),c=F0);let u=i[o%s],d=i[(o+1)%s];if(this.closed||o+2<s?h=i[(o+2)%s]:(U0.subVectors(i[s-1],i[s-2]).add(i[s-1]),h=U0),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),f),y=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);y<1e-4&&(y=1),m<1e-4&&(m=y),g<1e-4&&(g=y),Wh.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,m,y,g),Xh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,m,y,g),qh.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,m,y,g)}else this.curveType==="catmullrom"&&(Wh.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Xh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),qh.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Wh.calc(l),Xh.calc(l),qh.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new P().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function O0(r,t,e,n,i){let s=(n-t)*.5,a=(i-e)*.5,o=r*r,l=r*o;return(2*e-2*n+s+a)*l+(-3*e+3*n-2*s-a)*o+s*r+e}function og(r,t){let e=1-r;return e*e*t}function lg(r,t){return 2*(1-r)*r*t}function cg(r,t){return r*r*t}function Ea(r,t,e,n){return og(r,t)+lg(r,e)+cg(r,n)}function hg(r,t){let e=1-r;return e*e*e*t}function ug(r,t){let e=1-r;return 3*e*e*r*t}function dg(r,t){return 3*(1-r)*r*r*t}function fg(r,t){return r*r*r*t}function Ta(r,t,e,n,i){return hg(r,t)+ug(r,e)+dg(r,n)+fg(r,i)}var wl=class extends Wn{constructor(t=new ft,e=new ft,n=new ft,i=new ft){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new ft){let n=e,i=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(Ta(t,i.x,s.x,a.x,o.x),Ta(t,i.y,s.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Sl=class extends Wn{constructor(t=new P,e=new P,n=new P,i=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new P){let n=e,i=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(Ta(t,i.x,s.x,a.x,o.x),Ta(t,i.y,s.y,a.y,o.y),Ta(t,i.z,s.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},El=class extends Wn{constructor(t=new ft,e=new ft){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ft){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ft){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Tl=class extends Wn{constructor(t=new P,e=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new P){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new P){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Al=class extends Wn{constructor(t=new ft,e=new ft,n=new ft){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ft){let n=e,i=this.v0,s=this.v1,a=this.v2;return n.set(Ea(t,i.x,s.x,a.x),Ea(t,i.y,s.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Va=class extends Wn{constructor(t=new P,e=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new P){let n=e,i=this.v0,s=this.v1,a=this.v2;return n.set(Ea(t,i.x,s.x,a.x),Ea(t,i.y,s.y,a.y),Ea(t,i.z,s.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Rl=class extends Wn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ft){let n=e,i=this.points,s=(i.length-1)*t,a=Math.floor(s),o=s-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(O0(o,l.x,c.x,h.x,u.x),O0(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new ft().fromArray(i))}return this}},pg=Object.freeze({__proto__:null,ArcCurve:bl,CatmullRomCurve3:Bi,CubicBezierCurve:wl,CubicBezierCurve3:Sl,EllipseCurve:Ha,LineCurve:El,LineCurve3:Tl,QuadraticBezierCurve:Al,QuadraticBezierCurve3:Va,SplineCurve:Rl});var _i=class r extends jt{constructor(t=[new ft(0,-.5),new ft(.5,0),new ft(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=Kt(i,0,Math.PI*2);let s=[],a=[],o=[],l=[],c=[],h=1/e,u=new P,d=new ft,f=new P,m=new P,y=new P,g=0,p=0;for(let x=0;x<=t.length-1;x++)switch(x){case 0:g=t[x+1].x-t[x].x,p=t[x+1].y-t[x].y,f.x=p*1,f.y=-g,f.z=p*0,y.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:y.normalize(),l.push(y.x,y.y,y.z);break;default:g=t[x+1].x-t[x].x,p=t[x+1].y-t[x].y,f.x=p*1,f.y=-g,f.z=p*0,m.copy(f),f.x+=y.x,f.y+=y.y,f.z+=y.z,f.normalize(),l.push(f.x,f.y,f.z),y.copy(m)}for(let x=0;x<=e;x++){let w=n+x*h*i,b=Math.sin(w),S=Math.cos(w);for(let v=0;v<=t.length-1;v++){u.x=t[v].x*b,u.y=t[v].y,u.z=t[v].x*S,a.push(u.x,u.y,u.z),d.x=x/e,d.y=v/(t.length-1),o.push(d.x,d.y);let _=l[3*v+0]*b,M=l[3*v+1],T=l[3*v+0]*S;c.push(_,M,T)}}for(let x=0;x<e;x++)for(let w=0;w<t.length-1;w++){let b=w+x*t.length,S=b,v=b+t.length,_=b+t.length+1,M=b+1;s.push(S,v,M),s.push(_,M,v)}this.setIndex(s),this.setAttribute("position",new qt(a,3)),this.setAttribute("uv",new qt(o,2)),this.setAttribute("normal",new qt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.points,t.segments,t.phiStart,t.phiLength)}};var ki=class r extends jt{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let s=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,d=e/l,f=[],m=[],y=[],g=[];for(let p=0;p<h;p++){let x=p*d-a;for(let w=0;w<c;w++){let b=w*u-s;m.push(b,-x,0),y.push(0,0,1),g.push(w/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let x=0;x<o;x++){let w=x+c*p,b=x+c*(p+1),S=x+1+c*(p+1),v=x+1+c*p;f.push(w,b,v),f.push(b,S,v)}this.setIndex(f),this.setAttribute("position",new qt(m,3)),this.setAttribute("normal",new qt(y,3)),this.setAttribute("uv",new qt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.width,t.height,t.widthSegments,t.heightSegments)}};var Ga=class r extends jt{constructor(t=1,e=32,n=16,i=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:s,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new P,d=new P,f=[],m=[],y=[],g=[];for(let p=0;p<=n;p++){let x=[],w=p/n,b=a+w*o,S=t*Math.cos(b),v=Math.sqrt(t*t-S*S),_=0;p===0&&a===0?_=.5/e:p===n&&l===Math.PI&&(_=-.5/e);for(let M=0;M<=e;M++){let T=M/e,R=i+T*s;u.x=-v*Math.cos(R),u.y=S,u.z=v*Math.sin(R),m.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),g.push(T+_,1-w),x.push(c++)}h.push(x)}for(let p=0;p<n;p++)for(let x=0;x<e;x++){let w=h[p][x+1],b=h[p][x],S=h[p+1][x],v=h[p+1][x+1];(p!==0||a>0)&&f.push(w,b,v),(p!==n-1||l<Math.PI)&&f.push(b,S,v)}this.setIndex(f),this.setAttribute("position",new qt(m,3)),this.setAttribute("normal",new qt(y,3)),this.setAttribute("uv",new qt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Wa=class r extends jt{constructor(t=new Va(new P(-1,-1,0),new P(-1,1,0),new P(1,1,0)),e=64,n=1,i=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:s};let a=t.computeFrenetFrames(e,s);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new P,l=new P,c=new ft,h=new P,u=[],d=[],f=[],m=[];y(),this.setIndex(m),this.setAttribute("position",new qt(u,3)),this.setAttribute("normal",new qt(d,3)),this.setAttribute("uv",new qt(f,2));function y(){for(let w=0;w<e;w++)g(w);g(s===!1?e:0),x(),p()}function g(w){h=t.getPointAt(w/e,h);let b=a.normals[w],S=a.binormals[w];for(let v=0;v<=i;v++){let _=v/i*Math.PI*2,M=Math.sin(_),T=-Math.cos(_);l.x=T*b.x+M*S.x,l.y=T*b.y+M*S.y,l.z=T*b.z+M*S.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let w=1;w<=e;w++)for(let b=1;b<=i;b++){let S=(i+1)*(w-1)+(b-1),v=(i+1)*w+(b-1),_=(i+1)*w+b,M=(i+1)*(w-1)+b;m.push(S,v,M),m.push(v,_,M)}}function x(){for(let w=0;w<=e;w++)for(let b=0;b<=i;b++)c.x=w/e,c.y=b/i,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new r(new pg[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Ws(r){let t={};for(let e in r){t[e]={};for(let n in r[e]){let i=r[e][n];if(B0(i))i.isRenderTargetTexture?(Ct("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(B0(i[0])){let s=[];for(let a=0,o=i.length;a<o;a++)s[a]=i[a].clone();t[e][n]=s}else t[e][n]=i.slice();else t[e][n]=i}}return t}function un(r){let t={};for(let e=0;e<r.length;e++){let n=Ws(r[e]);for(let i in n)t[i]=n[i]}return t}function B0(r){return r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)}function mg(r){let t=[];for(let e=0;e<r.length;e++)t.push(r[e].clone());return t}function Lu(r){let t=r.getRenderTarget();return t===null?r.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Jt.workingColorSpace}var Rc={clone:Ws,merge:un},gg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_g=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,vn=class extends hn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=gg,this.fragmentShader=_g,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ws(t.uniforms),this.uniformsGroups=mg(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new Mt().setHex(i.value);break;case"v2":this.uniforms[n].value=new ft().fromArray(i.value);break;case"v3":this.uniforms[n].value=new P().fromArray(i.value);break;case"v4":this.uniforms[n].value=new ie().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Wt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new Pt().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Cl=class extends vn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},le=class extends hn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Mt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Mt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ho,this.normalScale=new ft(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Hn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Mn=class extends le{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ft(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Mt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Mt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Mt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get reflectivity(){return Kt(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(t){this.ior=(1+.4*t)/(1-.4*t)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return kn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){kn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};var Xa=class extends hn{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Mt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Mt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ho,this.normalScale=new ft(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Hn,this.combine=Hl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Il=class extends hn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=bf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Pl=class extends hn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function ji(r,t){return!r||r.constructor===t?r:typeof t.BYTES_PER_ELEMENT=="number"?new t(r):Array.prototype.slice.call(r)}function ba(r){return r!==void 0&&r.inTangents!==void 0&&r.outTangents!==void 0}function xg(r){function t(i,s){return r[i]-r[s]}let e=r.length,n=new Array(e);for(let i=0;i!==e;++i)n[i]=i;return n.sort(t),n}function k0(r,t,e){let n=r.length,i=new r.constructor(n);for(let s=0,a=0;a!==n;++s){let o=e[s]*t;for(let l=0;l!==t;++l)i[a++]=r[o+l]}return i}function yg(r,t,e,n){let i=1,s=r[0];for(;s!==void 0&&s[n]===void 0;)s=r[i++];if(s===void 0)return;let a=s[n];if(a!==void 0)if(Array.isArray(a))do a=s[n],a!==void 0&&(t.push(s.time),e.push(...a)),s=r[i++];while(s!==void 0);else if(a.toArray!==void 0)do a=s[n],a!==void 0&&(t.push(s.time),a.toArray(e,e.length)),s=r[i++];while(s!==void 0);else do a=s[n],a!==void 0&&(t.push(s.time),e.push(a)),s=r[i++];while(s!==void 0)}var xi=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];t:{e:{let a;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=e[++n],t<i)break e}a=e.length;break n}if(!(t>=s)){let o=e[1];t<o&&(n=2,s=o);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=s,s=e[--n-1],t>=s)break e}a=n,n=0;break n}break t}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let a=0;a!==i;++a)e[a]=n[s+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ll=class extends xi{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ts,endingEnd:Ts}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,a=t+1,o=i[s],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case As:s=t,o=2*e-n;break;case Aa:s=i.length-2,o=e+i[s]-i[s+1];break;default:s=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case As:a=t,l=2*n-e;break;case Aa:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-e)/(i-e),y=m*m,g=y*m,p=-d*g+2*d*y-d*m,x=(1+d)*g+(-1.5-2*d)*y+(-.5+d)*m+1,w=(-1-f)*g+(1.5+f)*y+.5*m,b=f*g-f*y;for(let S=0;S!==o;++S)s[S]=p*a[h+S]+x*a[c+S]+w*a[l+S]+b*a[u+S];return s}},qa=class extends xi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),u=1-h;for(let d=0;d!==o;++d)s[d]=a[c+d]*u+a[l+d]*h;return s}},Nl=class extends xi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},Dl=class extends xi{interpolate_(t,e,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let m=(n-e)/(i-e),y=1-m;for(let g=0;g!==o;++g)s[g]=a[c+g]*y+a[l+g]*m;return s}let d=o*2,f=t-1;for(let m=0;m!==o;++m){let y=a[c+m],g=a[l+m],p=f*d+m*2,x=u[p],w=u[p+1],b=t*d+m*2,S=h[b],v=h[b+1],_=Mg(n,e,x,S,i);s[m]=Ff(_,y,w,v,g)}return s}};function Ff(r,t,e,n,i){let s=1-r;return s*s*s*t+3*s*s*r*e+3*s*r*r*n+r*r*r*i}function vg(r,t,e,n,i){let s=1-r;return 3*s*s*(e-t)+6*s*r*(n-e)+3*r*r*(i-n)}function Mg(r,t,e,n,i){let s=(r-t)/(i-t);for(let a=0;a<8;a++){let o=Ff(s,t,e,n,i)-r;if(Math.abs(o)<1e-10)break;let l=vg(s,t,e,n,i);if(Math.abs(l)<1e-10)break;s=Math.max(0,Math.min(1,s-o/l))}return s}var An=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ji(e,this.TimeBufferType),this.values=ji(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:ji(t.times,Array),values:ji(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),ba(t.settings)&&(n.settings={inTangents:ji(t.settings.inTangents,Array),outTangents:ji(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Nl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new qa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ll(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Dl(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Rs:e=this.InterpolantFactoryMethodDiscrete;break;case Cs:e=this.InterpolantFactoryMethodLinear;break;case ol:e=this.InterpolantFactoryMethodSmooth;break;case Jh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ct("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Rs;case this.InterpolantFactoryMethodLinear:return Cs;case this.InterpolantFactoryMethodSmooth:return ol;case this.InterpolantFactoryMethodBezier:return Jh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;ba(this.settings)&&(z0(this.settings.inTangents,t),z0(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;ba(this.settings)&&(H0(this.settings.inTangents,t),H0(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,s=0,a=i-1;for(;s!==i&&n[s]<t;)++s;for(;a!==-1&&n[a]>e;)--a;if(++a,s!==0||a!==i){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=n.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(zt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,s=n.length;s===0&&(zt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==s;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){zt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){zt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&Sm(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){zt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===ol,s=t.length-1,a=1;for(let o=1;o<s;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let m=0;m!==n;++m){let y=e[u+m];if(y!==e[d+m]||y!==e[f+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++a}}if(s>0){t[a]=t[s];for(let o=s*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,ba(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function z0(r,t){for(let e=0,n=r.length;e!==n;e+=2)r[e]+=t}function H0(r,t){for(let e=0,n=r.length;e!==n;e+=2)r[e]*=t}An.prototype.ValueTypeName="";An.prototype.TimeBufferType=Float32Array;An.prototype.ValueBufferType=Float32Array;An.prototype.DefaultInterpolation=Cs;var zi=class extends An{constructor(t,e,n){super(t,e,n)}};zi.prototype.ValueTypeName="bool";zi.prototype.ValueBufferType=Array;zi.prototype.DefaultInterpolation=Rs;zi.prototype.InterpolantFactoryMethodLinear=void 0;zi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ya=class extends An{constructor(t,e,n,i){super(t,e,n,i)}};Ya.prototype.ValueTypeName="color";var Hi=class extends An{constructor(t,e,n,i){super(t,e,n,i)}};Hi.prototype.ValueTypeName="number";var Ul=class extends xi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)$t.slerpFlat(s,0,a,c-o,a,c,l);return s}},Vi=class extends An{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Ul(this.times,this.values,this.getValueSize(),t)}};Vi.prototype.ValueTypeName="quaternion";Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var Gi=class extends An{constructor(t,e,n){super(t,e,n)}};Gi.prototype.ValueTypeName="string";Gi.prototype.ValueBufferType=Array;Gi.prototype.DefaultInterpolation=Rs;Gi.prototype.InterpolantFactoryMethodLinear=void 0;Gi.prototype.InterpolantFactoryMethodSmooth=void 0;var rs=class extends An{constructor(t,e,n,i){super(t,e,n,i)}};rs.prototype.ValueTypeName="vector";var Fs=class{constructor(t="",e=-1,n=[],i=Tc){this.name=t,this.tracks=n,this.duration=e,this.blendMode=i,this.uuid=Mi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],n=t.tracks,i=1/(t.fps||1);for(let a=0,o=n.length;a!==o;++a)e.push(wg(n[a]).scale(i));let s=new this(t.name,t.duration,e,t.blendMode);return s.uuid=t.uuid,s.userData=JSON.parse(t.userData||"{}"),s}static toJSON(t){let e=[],n=t.tracks,i={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let s=0,a=n.length;s!==a;++s)e.push(An.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(t,e,n,i){let s=e.length,a=[];for(let o=0;o<s;o++){let l=[],c=[];l.push((o+s-1)%s,o,(o+1)%s),c.push(0,1,0);let h=xg(l);l=k0(l,1,h),c=k0(c,1,h),!i&&l[0]===0&&(l.push(s),c.push(c[0])),a.push(new Hi(".morphTargetInfluences["+e[o].name+"]",l,c).scale(1/n))}return new this(t,-1,a)}static findByName(t,e){let n=t;if(!Array.isArray(t)){let i=t;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===e)return n[i];return null}static CreateClipsFromMorphTargetSequences(t,e,n){let i={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,l=t.length;o<l;o++){let c=t[o],h=c.name.match(s);if(h&&h.length>1){let u=h[1],d=i[u];d||(i[u]=d=[]),d.push(c)}}let a=[];for(let o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],e,n));return a}resetDuration(){let t=this.tracks,e=0;for(let n=0,i=t.length;n!==i;++n){let s=this.tracks[n];e=Math.max(e,s.times[s.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let n=0;n<this.tracks.length;n++)t.push(this.tracks[n].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};function bg(r){switch(r.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Hi;case"vector":case"vector2":case"vector3":case"vector4":return rs;case"color":return Ya;case"quaternion":return Vi;case"bool":case"boolean":return zi;case"string":return Gi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+r)}function wg(r){if(r.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=bg(r.type);if(r.times===void 0){let n=[],i=[];yg(r.keys,n,i,"value"),r.times=n,r.values=i}let e;return t.parse!==void 0?e=t.parse(r):e=new t(r.name,r.times,r.values,r.interpolation),ba(r.settings)&&(e.settings={inTangents:ji(r.settings.inTangents,Float32Array),outTangents:ji(r.settings.outTangents,Float32Array)}),e}var pi={enabled:!1,files:{},add:function(r,t){this.enabled!==!1&&(V0(r)||(this.files[r]=t))},get:function(r){if(this.enabled!==!1&&!V0(r))return this.files[r]},remove:function(r){delete this.files[r]},clear:function(){this.files={}}};function V0(r){try{let t=r.slice(r.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var Nr=class{constructor(t,e,n){let i=this,s=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,s===!1&&i.onStart!==void 0&&i.onStart(h,a,o),s=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],m=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Of=new Nr,ii=class{constructor(t){this.manager=t!==void 0?t:Of,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};ii.DEFAULT_MATERIAL_NAME="__DEFAULT";var Di={},jh=class extends Error{constructor(t,e){super(t),this.response=e}},Os=class extends ii{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=pi.get(`file:${t}`);if(s!==void 0){this.manager.itemStart(t),setTimeout(()=>{e&&e(s),this.manager.itemEnd(t)},0);return}if(Di[t]!==void 0){Di[t].push({onLoad:e,onProgress:n,onError:i});return}Di[t]=[],Di[t].push({onLoad:e,onProgress:n,onError:i});let a=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Ct("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Di[t],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,m=f!==0,y=0,g=new ReadableStream({start(p){x();function x(){u.read().then(({done:w,value:b})=>{if(w)p.close();else{y+=b.byteLength;let S=new ProgressEvent("progress",{lengthComputable:m,loaded:y,total:f});for(let v=0,_=h.length;v<_;v++){let M=h[v];M.onProgress&&M.onProgress(S)}p.enqueue(b),x()}},w=>{p.error(w)})}}});return new Response(g)}else throw new jh(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(m=>f.decode(m))}}}).then(c=>{pi.add(`file:${t}`,c);let h=Di[t];delete Di[t];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=Di[t];if(h===void 0)throw this.manager.itemError(t),c;delete Di[t];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var gr=new WeakMap,Fl=class extends ii{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=this,a=pi.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)s.manager.itemStart(t),setTimeout(function(){e&&e(a),s.manager.itemEnd(t)},0);else{let u=gr.get(a);u===void 0&&(u=[],gr.set(a,u)),u.push({onLoad:e,onError:i})}return a}let o=br("img");function l(){h(),e&&e(this);let u=gr.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}gr.delete(this),s.manager.itemEnd(t)}function c(u){h(),i&&i(u),pi.remove(`image:${t}`);let d=gr.get(this)||[];for(let f=0;f<d.length;f++){let m=d[f];m.onError&&m.onError(u)}gr.delete(this),s.manager.itemError(t),s.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),pi.add(`image:${t}`,o),s.manager.itemStart(t),o.fetchPriority=this.priority,o.src=t,o}};var Ka=class extends ii{constructor(t){super(t)}load(t,e,n,i){let s=this,a=new es,o=new Os(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(s.withCredentials),o.load(t,function(l){let c;try{c=s.parse(l)}catch(h){i!==void 0?i(h):zt(h);return}s._applyTexData(a,c),e&&e(a,c)},n,i),a}createDataTexture(t){let e=new es;return this._applyTexData(e,this.parse(t)),e}_applyTexData(t,e){e.image!==void 0?t.image=e.image:e.data!==void 0&&(t.image.width=e.width,t.image.height=e.height,t.image.data=e.data),t.wrapS=e.wrapS!==void 0?e.wrapS:cn,t.wrapT=e.wrapT!==void 0?e.wrapT:cn,t.magFilter=e.magFilter!==void 0?e.magFilter:Ae,t.minFilter=e.minFilter!==void 0?e.minFilter:Ae,t.anisotropy=e.anisotropy!==void 0?e.anisotropy:1,e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.mipmaps!==void 0&&(t.mipmaps=e.mipmaps,t.minFilter=si),e.mipmapCount===1&&(t.minFilter=Ae),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),t.needsUpdate=!0}},as=class extends ii{constructor(t){super(t)}load(t,e,n,i){let s=new We,a=new Fl(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){s.image=o,s.needsUpdate=!0,e!==void 0&&e(s)},n,i),s}},Dr=class extends Ie{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Mt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}};var Yh=new Pt,G0=new P,W0=new P,Ur=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ft(512,512),this.mapType=Rn,this.map=null,this.mapPass=null,this.matrix=new Pt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new gi,this._frameExtents=new ft(1,1),this._viewportCount=1,this._viewports=[new ie(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;G0.setFromMatrixPosition(t.matrixWorld),e.position.copy(G0),W0.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(W0),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){Yh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Yh,t.coordinateSystem,t.reversedDepth);let s=this._frameExtents,a=i?i.z/s.x:1,o=i?i.w/s.y:1,l=i?i.x/s.x:0,c=i?i.y/s.y:0;t.coordinateSystem===Mr||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Yh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},sl=new P,rl=new $t,fi=new P,Za=class extends Ie{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Pt,this.projectionMatrix=new Pt,this.projectionMatrixInverse=new Pt,this.coordinateSystem=Bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(sl,rl,fi),fi.x===1&&fi.y===1&&fi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(sl,rl,fi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let i=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(sl,rl,fi),fi.x===1&&fi.y===1&&fi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(sl,rl,fi.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}},$i=new P,X0=new ft,q0=new ft,Ge=class extends Za{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Is*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(wa*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Is*2*Math.atan(Math.tan(wa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){$i.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set($i.x,$i.y).multiplyScalar(-t/$i.z),$i.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set($i.x,$i.y).multiplyScalar(-t/$i.z)}getViewSize(t,e){return this.getViewBounds(t,X0,q0),e.subVectors(q0,X0)}setViewOffset(t,e,n,i,s,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(wa*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,s=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Qh=class extends Ur{constructor(){super(new Ge(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=Is*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,s=t.distance||e.far;(n!==e.fov||i!==e.aspect||s!==e.far)&&(e.fov=n,e.aspect=i,e.far=s,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},Bs=class extends Dr{constructor(t,e,n=0,i=Math.PI/3,s=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ie.DEFAULT_UP),this.updateMatrix(),this.target=new Ie,this.distance=n,this.angle=i,this.penumbra=s,this.decay=a,this.map=null,this.shadow=new Qh}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},tu=class extends Ur{constructor(){super(new Ge(90,1,.5,500)),this.isPointLightShadow=!0}},Ja=class extends Dr{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new tu}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Wi=class extends Za{constructor(t=-1,e=1,n=1,i=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},eu=class extends Ur{constructor(){super(new Wi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},os=class extends Dr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ie.DEFAULT_UP),this.updateMatrix(),this.target=new Ie,this.shadow=new eu}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Xi=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}};var Kh=new WeakMap,$a=class extends ii{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Ct("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Ct("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=this,a=pi.get(`image-bitmap:${t}`);if(a!==void 0){if(s.manager.itemStart(t),a.then){a.then(c=>{Kh.has(a)===!0?(i&&i(Kh.get(a)),s.manager.itemError(t),s.manager.itemEnd(t)):(e&&e(c),s.manager.itemEnd(t))});return}setTimeout(function(){e&&e(a),s.manager.itemEnd(t)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(t,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},s.options,{colorSpaceConversion:"none"}))}).then(function(c){return pi.add(`image-bitmap:${t}`,c),e&&e(c),s.manager.itemEnd(t),c}).catch(function(c){i&&i(c),Kh.set(l,c),pi.remove(`image-bitmap:${t}`),s.manager.itemError(t),s.manager.itemEnd(t)});pi.add(`image-bitmap:${t}`,l),s.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var _r=-90,xr=1,Fr=class extends Ie{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Ge(_r,xr,t,e);i.layers=this.layers,this.add(i);let s=new Ge(_r,xr,t,e);s.layers=this.layers,this.add(s);let a=new Ge(_r,xr,t,e);a.layers=this.layers,this.add(a);let o=new Ge(_r,xr,t,e);o.layers=this.layers,this.add(o);let l=new Ge(_r,xr,t,e);l.layers=this.layers,this.add(l);let c=new Ge(_r,xr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,s,a,o,l]=e;for(let c of e)this.remove(c);if(t===Bn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Mr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,s),t.setRenderTarget(n,1,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=y,t.setRenderTarget(n,5,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},Ol=class extends Ge{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Bl=class{constructor(t,e,n){this.binding=t,this.valueSize=n;let i,s,a;switch(e){case"quaternion":i=this._slerp,s=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,s=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,s=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=s,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){let n=this.buffer,i=this.valueSize,s=t*i+i,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==i;++o)n[s+o]=n[o];a=e}else{a+=e;let o=e/a;this._mixBufferRegion(n,s,0,o,i)}this.cumulativeWeight=a}accumulateAdditive(t){let e=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,i,0,t,n),this.cumulativeWeightAdditive+=t}apply(t){let e=this.valueSize,n=this.buffer,i=t*e+e,s=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){let l=e*this._origIndex;this._mixBufferRegion(n,i,l,1-s,e)}a>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*e,1,e);for(let l=e,c=e+e;l!==c;++l)if(n[l]!==n[l+e]){o.setValue(n,i);break}}saveOriginalState(){let t=this.binding,e=this.buffer,n=this.valueSize,i=n*this._origIndex;t.getValue(e,i);for(let s=n,a=i;s!==a;++s)e[s]=e[i+s%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){let t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let n=t;n<e;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[e+n]=this.buffer[t+n]}_select(t,e,n,i,s){if(i>=.5)for(let a=0;a!==s;++a)t[e+a]=t[n+a]}_slerp(t,e,n,i){$t.slerpFlat(t,e,t,e,t,n,i)}_slerpAdditive(t,e,n,i,s){let a=this._workIndex*s;$t.multiplyQuaternionsFlat(t,a,t,e,t,n),$t.slerpFlat(t,e,t,e,t,a,i)}_lerp(t,e,n,i,s){let a=1-i;for(let o=0;o!==s;++o){let l=e+o;t[l]=t[l]*a+t[n+o]*i}}_lerpAdditive(t,e,n,i,s){for(let a=0;a!==s;++a){let o=e+a;t[o]=t[o]+t[n+a]*i}}},Nu="\\[\\]\\.:\\/",Sg=new RegExp("["+Nu+"]","g"),Du="[^"+Nu+"]",Eg="[^"+Nu.replace("\\.","")+"]",Tg=/((?:WC+[\/:])*)/.source.replace("WC",Du),Ag=/(WCOD+)?/.source.replace("WCOD",Eg),Rg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Du),Cg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Du),Ig=new RegExp("^"+Tg+Ag+Rg+Cg+"$"),Pg=["material","materials","bones","map"],al=["__proto__","constructor","prototype"],nu=class{constructor(t,e,n){let i=n||ye.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ye=class r{constructor(t,e,n){this.path=e,this.parsedPath=n||r.parseTrackName(e),this.node=r.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new r.Composite(t,e,n):new r(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Sg,"")}static parseTrackName(t){let e=Ig.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);Pg.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,s=e.propertyIndex;if(t||(t=r.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ct("PropertyBinding: No target node found for track: "+this.path+".");return}if(al.includes(n)||al.includes(e.objectIndex)||al.includes(i)||al.includes(s)){zt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){zt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){zt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){zt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){zt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){zt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;zt("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}if(a[s]===void 0){zt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ye.Composite=nu;ye.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ye.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ye.prototype.GetterByBindingType=[ye.prototype._getValue_direct,ye.prototype._getValue_array,ye.prototype._getValue_arrayElement,ye.prototype._getValue_toArray];ye.prototype.SetterByBindingTypeAndVersioning=[[ye.prototype._setValue_direct,ye.prototype._setValue_direct_setNeedsUpdate,ye.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_array,ye.prototype._setValue_array_setNeedsUpdate,ye.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_arrayElement,ye.prototype._setValue_arrayElement_setNeedsUpdate,ye.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_fromArray,ye.prototype._setValue_fromArray_setNeedsUpdate,ye.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var kl=class{constructor(t,e,n=null,i=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=n,this.blendMode=i;let s=e.tracks,a=s.length,o=new Array(a),l={endingStart:Ts,endingEnd:Ts};for(let c=0;c!==a;++c){let h=s[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=yf,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,n=!1){if(t.fadeOut(e),this.fadeIn(e),n===!0){let i=this._clip.duration,s=t._clip.duration,a=s/i,o=i/s;t._restoreTimeScale=t.timeScale,this._restoreTimeScale=this.timeScale,t.warp(1,a,e),this.warp(o,1,e)}return this}crossFadeTo(t,e,n=!1){return t.crossFadeFrom(this,e,n)}stopFading(){let t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,n){let i=this._mixer,s=i.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=s,l[1]=s+n,c[0]=t/a,c[1]=e/a,this}stopWarping(){let t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,n,i){if(!this.enabled){this._updateWeight(t);return}let s=this._startTime;if(s!==null){let l=(t-s)*n;l<0||n===0?e=0:(this._startTime=null,e=n*l)}e*=this._updateTimeScale(t);let a=this._updateTime(e),o=this._updateWeight(t);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Mf:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case Tc:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulate(i,o)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(e===0?this.paused=!0:(this._restoreTimeScale!==null&&(e=this._restoreTimeScale),this.timeScale=e),this.stopWarping())}}return this._effectiveTimeScale=e,e}_updateTime(t){let e=this._clip.duration,n=this.loop,i=this.time+t,s=this._loopCount,a=n===vf;if(t===0)return s===-1?i:a&&(s&1)===1?e-i:i;if(n===xf){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(i>=e)i=e;else if(i<0)i=0;else{this.time=i;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(s===-1&&(t>=0?(s=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),i>=e||i<0){let o=Math.floor(i/e);i-=e*o,s+=Math.abs(o);let l=this.repetitions-s;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=t>0?e:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(l===1){let c=t<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=s,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this._loopCount=s,this.time=i;if(a&&(s&1)===1)return e-i}return i}_setEndings(t,e,n){let i=this._interpolantSettings,s=i.endingStart,a=i.endingEnd;if(n?(i.endingStart=As,i.endingEnd=As):(t?i.endingStart=this.zeroSlopeAtStart?As:Ts:i.endingStart=Aa,e?i.endingEnd=this.zeroSlopeAtEnd?As:Ts:i.endingEnd=Aa),i.endingStart!==s||i.endingEnd!==a){let o=this._interpolants;for(let l=0,c=o.length;l!==c;++l)o[l]._cachedIndex=0}}_scheduleFading(t,e,n){let i=this._mixer,s=i.time,a=this._weightInterpolant;a===null&&(a=i._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=s,l[0]=e,o[1]=s+t,l[1]=n,this}},Lg=new Float32Array(1),ja=class extends ei{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(t,e){let n=t._localRoot||this._root,i=t._clip.tracks,s=i.length,a=t._propertyBindings,o=t._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c.get(l);h===void 0&&(h=new Map,c.set(l,h));for(let u=0;u!==s;++u){let d=i[u],f=d.name,m=h.get(f);if(m!==void 0)++m.referenceCount,a[u]=m;else{if(m=a[u],m!==void 0){m._cacheIndex===null&&(++m.referenceCount,this._addInactiveBinding(m,l,f));continue}let y=e&&e._propertyBindings[u].binding.parsedPath;m=new Bl(ye.create(n,f,y),d.ValueTypeName,d.getValueSize()),++m.referenceCount,this._addInactiveBinding(m,l,f),a[u]=m}o[u].resultBuffer=m.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){let n=(t._localRoot||this._root).uuid,i=t._clip.uuid,s=this._actionsByClip.get(i);this._bindAction(t,s&&s.knownActions[0]),this._addInactiveAction(t,i,n)}let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip=new Map,this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName=new Map,this._controlInterpolants=[],this._nActiveControlInterpolants=0;let t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){let e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,n){let i=this._actions,s=this._actionsByClip,a=s.get(e);if(a===void 0)a={knownActions:[t],actionByRoot:new Map},t._byClipCacheIndex=0,s.set(e,a);else{let o=a.knownActions;t._byClipCacheIndex=o.length,o.push(t)}t._cacheIndex=i.length,i.push(t),a.actionByRoot.set(n,t)}_removeInactiveAction(t){let e=this._actions,n=e[e.length-1],i=t._cacheIndex;n._cacheIndex=i,e[i]=n,e.pop(),t._cacheIndex=null;let s=t._clip.uuid,a=this._actionsByClip,o=a.get(s),l=o.knownActions,c=l[l.length-1],h=t._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),t._byClipCacheIndex=null;let u=o.actionByRoot,d=(t._localRoot||this._root).uuid;u.delete(d),l.length===0&&a.delete(s),this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let s=e[n];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(t){let e=this._actions,n=t._cacheIndex,i=this._nActiveActions++,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_takeBackAction(t){let e=this._actions,n=t._cacheIndex,i=--this._nActiveActions,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_addInactiveBinding(t,e,n){let i=this._bindingsByRootAndName,s=this._bindings,a=i.get(e);a===void 0&&(a=new Map,i.set(e,a)),a.set(n,t),t._cacheIndex=s.length,s.push(t)}_removeInactiveBinding(t){let e=this._bindings,n=t.binding,i=n.rootNode.uuid,s=n.path,a=this._bindingsByRootAndName,o=a.get(i),l=e[e.length-1],c=t._cacheIndex;l._cacheIndex=c,e[c]=l,e.pop(),o.delete(s),o.size===0&&a.delete(i)}_lendBinding(t){let e=this._bindings,n=t._cacheIndex,i=this._nActiveBindings++,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_takeBackBinding(t){let e=this._bindings,n=t._cacheIndex,i=--this._nActiveBindings,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_lendControlInterpolant(){let t=this._controlInterpolants,e=this._nActiveControlInterpolants++,n=t[e];return n===void 0&&(n=new qa(new Float32Array(2),new Float32Array(2),1,Lg),n.__cacheIndex=e,t[e]=n),n}_takeBackControlInterpolant(t){let e=this._controlInterpolants,n=t.__cacheIndex,i=--this._nActiveControlInterpolants,s=e[i];t.__cacheIndex=i,e[i]=t,s.__cacheIndex=n,e[n]=s}clipAction(t,e,n){let i=e||this._root,s=i.uuid,a=typeof t=="string"?Fs.findByName(i,t):t,o=a!==null?a.uuid:t,l=this._actionsByClip.get(o),c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=Tc),l!==void 0){let u=l.actionByRoot.get(s);if(u!==void 0&&u.blendMode===n)return u;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new kl(this,a,e,n);return this._bindAction(h,c),this._addInactiveAction(h,o,s),h}existingAction(t,e){let n=e||this._root,i=n.uuid,s=typeof t=="string"?Fs.findByName(n,t):t,a=s?s.uuid:t,o=this._actionsByClip.get(a);return o!==void 0&&o.actionByRoot.get(i)||null}stopAllAction(){let t=this._actions,e=this._nActiveActions;for(let n=e-1;n>=0;--n)t[n].stop();return this}update(t){t*=this.timeScale;let e=this._actions,n=this._nActiveActions,i=this.time+=t,s=Math.sign(t),a=this._accuIndex^=1;for(let c=0;c!==n;++c)e[c]._update(i,t,s,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0,this._actions[e]._loopCount=-1;return this.update(t)}getRoot(){return this._root}uncacheClip(t){let e=this._actions,n=t.uuid,i=this._actionsByClip,s=i.get(n);if(s!==void 0){let a=s.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,u=e[e.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,e[h]=u,e.pop(),this._removeInactiveBindingsForAction(c)}i.delete(n)}}uncacheRoot(t){let e=t.uuid,n=this._actionsByClip;for(let a of n.values()){let o=a.actionByRoot.get(e);o!==void 0&&(this._deactivateAction(o),this._removeInactiveAction(o))}let i=this._bindingsByRootAndName,s=i.get(e);if(s!==void 0)for(let a of s.values())a.restoreOriginalState(),this._removeInactiveBinding(a)}uncacheAction(t,e){let n=this.existingAction(t,e);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var zu=class zu{constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let s=this.elements;return s[0]=t,s[2]=e,s[1]=n,s[3]=i,this}};zu.prototype.isMatrix2=!0;var iu=zu;var Ui=Ng();function Ng(){let r=new ArrayBuffer(4),t=new Float32Array(r),e=new Uint32Array(r),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,i[l]=-c-1,i[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,i[l]=13,i[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}let s=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,s[l]=c|h}for(let l=1024;l<2048;++l)s[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:i,mantissaTable:s,exponentTable:a,offsetTable:o}}function Dg(r){Math.abs(r)>65504&&Ct("DataUtils.toHalfFloat(): Value out of range."),r=Kt(r,-65504,65504),Ui.floatView[0]=r;let t=Ui.uint32View[0],e=t>>23&511;return Ui.baseTable[e]+((t&8388607)>>Ui.shiftTable[e])}function Ug(r){let t=r>>10;return Ui.uint32View[0]=Ui.mantissaTable[Ui.offsetTable[t]+(r&1023)]+Ui.exponentTable[t],Ui.floatView[0]}var ls=class{static toHalfFloat(t){return Dg(t)}static fromHalfFloat(t){return Ug(t)}};function Uu(r,t,e,n){let i=Fg(n);switch(e){case vu:return r*t;case ql:return r*t/i.components*i.byteLength;case Yl:return r*t/i.components*i.byteLength;case hs:return r*t*2/i.components*i.byteLength;case Kl:return r*t*2/i.components*i.byteLength;case Mu:return r*t*3/i.components*i.byteLength;case qn:return r*t*4/i.components*i.byteLength;case Zl:return r*t*4/i.components*i.byteLength;case io:case so:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case ro:case ao:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case $l:case Ql:return Math.max(r,16)*Math.max(t,8)/4;case Jl:case jl:return Math.max(r,8)*Math.max(t,8)/2;case tc:case ec:case ic:case sc:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case nc:case oo:case rc:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case ac:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case oc:return Math.floor((r+4)/5)*Math.floor((t+3)/4)*16;case lc:return Math.floor((r+4)/5)*Math.floor((t+4)/5)*16;case cc:return Math.floor((r+5)/6)*Math.floor((t+4)/5)*16;case hc:return Math.floor((r+5)/6)*Math.floor((t+5)/6)*16;case uc:return Math.floor((r+7)/8)*Math.floor((t+4)/5)*16;case dc:return Math.floor((r+7)/8)*Math.floor((t+5)/6)*16;case fc:return Math.floor((r+7)/8)*Math.floor((t+7)/8)*16;case pc:return Math.floor((r+9)/10)*Math.floor((t+4)/5)*16;case mc:return Math.floor((r+9)/10)*Math.floor((t+5)/6)*16;case gc:return Math.floor((r+9)/10)*Math.floor((t+7)/8)*16;case _c:return Math.floor((r+9)/10)*Math.floor((t+9)/10)*16;case xc:return Math.floor((r+11)/12)*Math.floor((t+9)/10)*16;case yc:return Math.floor((r+11)/12)*Math.floor((t+11)/12)*16;case vc:case Mc:case bc:return Math.ceil(r/4)*Math.ceil(t/4)*16;case wc:case Sc:return Math.ceil(r/4)*Math.ceil(t/4)*8;case lo:case Ec:return Math.ceil(r/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Fg(r){switch(r){case Rn:case gu:return{byteLength:1,components:1};case zr:case _u:case en:return{byteLength:2,components:1};case Wl:case Xl:return{byteLength:2,components:4};case ri:case Gl:case Je:return{byteLength:4,components:1};case xu:case yu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${r}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ct("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function rp(){let r=null,t=!1,e=null,n=null;function i(s,a){n=r.requestAnimationFrame(i),e(s,a)}return{start:function(){t!==!0&&e!==null&&r!==null&&(n=r.requestAnimationFrame(i),t=!0)},stop:function(){r!==null&&r.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){r=s}}}function Bg(r){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,d=h.byteLength,f=r.createBuffer();r.bindBuffer(c,f),r.bufferData(c,h,u),l.onUploadCallback();let m;if(h instanceof Float32Array)m=r.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)m=r.HALF_FLOAT;else if(h instanceof Uint16Array)m=r.UNSIGNED_SHORT;else if(h instanceof Int16Array)m=r.SHORT;else if(h instanceof Uint32Array)m=r.UNSIGNED_INT;else if(h instanceof Int32Array)m=r.INT;else if(h instanceof Int8Array)m=r.BYTE;else if(h instanceof Uint8Array)m=r.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)m=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:m,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){let u=c.array,d=c.updateRanges;if(r.bindBuffer(h,l),d.length===0)r.bufferSubData(h,0,u);else{d.sort(i);let f=0;for(let m=1;m<d.length;m++){let y=d[f],g=d[m];g.start<=y.start+y.count+1?y.count=Math.max(y.count,g.start+g.count-y.start):(++f,d[f]=g)}d.length=f+1;for(let m=0,y=d.length;m<y;m++){let g=d[m];r.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(l,c){return l.start-c.start}function s(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(r.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:s,remove:a,update:o}}var kg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,zg=`#ifdef USE_ALPHAHASH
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
#endif`,Hg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Vg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Gg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Wg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Xg=`#ifdef USE_AOMAP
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
#endif`,qg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Yg=`#ifdef USE_BATCHING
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
#endif`,Kg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Zg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Jg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,$g=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,jg=`#ifdef USE_IRIDESCENCE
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
#endif`,Qg=`#ifdef USE_BUMPMAP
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
#endif`,t1=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,e1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,n1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,i1=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,s1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,r1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,a1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,o1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,l1=`#define PI 3.141592653589793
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
} // validated`,c1=`vec3 transformedNormal = objectNormal;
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
#endif`,h1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,u1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,d1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,f1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,p1="gl_FragColor = linearToOutputTexel( gl_FragColor );",m1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,g1=`#ifdef USE_ENVMAP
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
#endif`,_1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,x1=`#ifdef USE_ENVMAP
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
#endif`,y1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,v1=`#ifdef USE_ENVMAP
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
#endif`,M1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,b1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,w1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,S1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,E1=`#ifdef USE_GRADIENTMAP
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
}`,T1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,A1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,R1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,C1=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,I1=`#ifdef USE_ANISOTROPY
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
#endif`,P1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,L1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,N1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,D1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,U1=`PhysicalMaterial material;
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
#endif`,F1=`uniform sampler2D dfgLUT;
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
}`,O1=`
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
#endif`,B1=`#if defined( RE_IndirectDiffuse )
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
#endif`,k1=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,z1=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,H1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,V1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,G1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,W1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,X1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,q1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Y1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,K1=`#if defined( USE_POINTS_UV )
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
#endif`,Z1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,J1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,$1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,j1=`#if defined( USE_MORPHCOLORS )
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
#endif`,Q1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,t_=`#ifdef USE_MORPHTARGETS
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
#endif`,e_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,n_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,i_=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,s_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,r_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,a_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,o_=`#ifdef USE_NORMALMAP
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
#endif`,l_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,c_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,h_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,u_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,d_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,f_=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,p_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,m_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,g_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,__=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,x_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,y_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,v_=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,M_=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,b_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,w_=`float getShadowMask() {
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
}`,S_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,E_=`#ifdef USE_SKINNING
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
#endif`,T_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,A_=`#ifdef USE_SKINNING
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
#endif`,R_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,C_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,I_=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,P_=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,L_=`#ifdef USE_TRANSMISSION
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
#endif`,N_=`#ifdef USE_TRANSMISSION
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
#endif`,D_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,U_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,F_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,O_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,B_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,k_=`uniform sampler2D t2D;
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
}`,z_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,H_=`uniform float backgroundBlurriness;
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
}`,V_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,G_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,W_=`#include <common>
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
}`,X_=`#if DEPTH_PACKING == 3200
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
}`,q_=`#define DISTANCE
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
}`,Y_=`#define DISTANCE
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
}`,K_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Z_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,J_=`uniform float scale;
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
}`,$_=`uniform vec3 diffuse;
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
}`,j_=`#include <common>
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
}`,Q_=`uniform vec3 diffuse;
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
}`,tx=`#define LAMBERT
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
}`,ex=`#define LAMBERT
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
}`,nx=`#define MATCAP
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
}`,ix=`#define MATCAP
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
}`,sx=`#define NORMAL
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
}`,rx=`#define NORMAL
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
}`,ax=`#define PHONG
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
}`,ox=`#define PHONG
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
}`,lx=`#define STANDARD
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
}`,cx=`#define STANDARD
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
}`,hx=`#define TOON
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
}`,ux=`#define TOON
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
}`,dx=`uniform float size;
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
}`,fx=`uniform vec3 diffuse;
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
}`,px=`#include <common>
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
}`,mx=`uniform vec3 color;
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
}`,gx=`uniform float rotation;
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
}`,_x=`uniform vec3 diffuse;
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
}`,Vt={alphahash_fragment:kg,alphahash_pars_fragment:zg,alphamap_fragment:Hg,alphamap_pars_fragment:Vg,alphatest_fragment:Gg,alphatest_pars_fragment:Wg,aomap_fragment:Xg,aomap_pars_fragment:qg,batching_pars_vertex:Yg,batching_vertex:Kg,begin_vertex:Zg,beginnormal_vertex:Jg,bsdfs:$g,iridescence_fragment:jg,bumpmap_pars_fragment:Qg,clipping_planes_fragment:t1,clipping_planes_pars_fragment:e1,clipping_planes_pars_vertex:n1,clipping_planes_vertex:i1,color_fragment:s1,color_pars_fragment:r1,color_pars_vertex:a1,color_vertex:o1,common:l1,defaultnormal_vertex:c1,displacementmap_pars_vertex:h1,displacementmap_vertex:u1,emissivemap_fragment:d1,emissivemap_pars_fragment:f1,colorspace_fragment:p1,colorspace_pars_fragment:m1,envmap_fragment:g1,envmap_common_pars_fragment:_1,envmap_pars_fragment:x1,envmap_pars_vertex:y1,envmap_physical_pars_fragment:I1,envmap_vertex:v1,fog_vertex:M1,fog_pars_vertex:b1,fog_fragment:w1,fog_pars_fragment:S1,gradientmap_pars_fragment:E1,lightmap_pars_fragment:T1,lights_lambert_fragment:A1,lights_lambert_pars_fragment:R1,lights_pars_begin:C1,lights_toon_fragment:P1,lights_toon_pars_fragment:L1,lights_phong_fragment:N1,lights_phong_pars_fragment:D1,lights_physical_fragment:U1,lights_physical_pars_fragment:F1,lights_fragment_begin:O1,lights_fragment_maps:B1,lights_fragment_end:k1,lightprobes_pars_fragment:z1,logdepthbuf_fragment:H1,logdepthbuf_pars_fragment:V1,logdepthbuf_pars_vertex:G1,logdepthbuf_vertex:W1,map_fragment:X1,map_pars_fragment:q1,map_particle_fragment:Y1,map_particle_pars_fragment:K1,metalnessmap_fragment:Z1,metalnessmap_pars_fragment:J1,morphinstance_vertex:$1,morphcolor_vertex:j1,morphnormal_vertex:Q1,morphtarget_pars_vertex:t_,morphtarget_vertex:e_,normal_fragment_begin:n_,normal_fragment_maps:i_,normal_pars_fragment:s_,normal_pars_vertex:r_,normal_vertex:a_,normalmap_pars_fragment:o_,clearcoat_normal_fragment_begin:l_,clearcoat_normal_fragment_maps:c_,clearcoat_pars_fragment:h_,iridescence_pars_fragment:u_,opaque_fragment:d_,packing:f_,premultiplied_alpha_fragment:p_,project_vertex:m_,dithering_fragment:g_,dithering_pars_fragment:__,roughnessmap_fragment:x_,roughnessmap_pars_fragment:y_,shadowmap_pars_fragment:v_,shadowmap_pars_vertex:M_,shadowmap_vertex:b_,shadowmask_pars_fragment:w_,skinbase_vertex:S_,skinning_pars_vertex:E_,skinning_vertex:T_,skinnormal_vertex:A_,specularmap_fragment:R_,specularmap_pars_fragment:C_,tonemapping_fragment:I_,tonemapping_pars_fragment:P_,transmission_fragment:L_,transmission_pars_fragment:N_,uv_pars_fragment:D_,uv_pars_vertex:U_,uv_vertex:F_,worldpos_vertex:O_,background_vert:B_,background_frag:k_,backgroundCube_vert:z_,backgroundCube_frag:H_,cube_vert:V_,cube_frag:G_,depth_vert:W_,depth_frag:X_,distance_vert:q_,distance_frag:Y_,equirect_vert:K_,equirect_frag:Z_,linedashed_vert:J_,linedashed_frag:$_,meshbasic_vert:j_,meshbasic_frag:Q_,meshlambert_vert:tx,meshlambert_frag:ex,meshmatcap_vert:nx,meshmatcap_frag:ix,meshnormal_vert:sx,meshnormal_frag:rx,meshphong_vert:ax,meshphong_frag:ox,meshphysical_vert:lx,meshphysical_frag:cx,meshtoon_vert:hx,meshtoon_frag:ux,points_vert:dx,points_frag:fx,shadow_vert:px,shadow_frag:mx,sprite_vert:gx,sprite_frag:_x},mo=class extends xn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Oa(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new is(5,5,5),s=new vn({name:"CubemapFromEquirect",uniforms:Ws(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:tn,blending:zs});s.uniforms.tEquirect.value=e;let a=new Yt(i,s),o=e.minFilter;return e.minFilter===si&&(e.minFilter=Ae),new Fr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let s=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(s)}},Pc=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Fr(1,10,null),this._boxMesh=new Yt(new is(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===qi||t.mapping===cs?(this._cubemapMaterial===null&&(this._cubemapMaterial=kf(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Bf(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let i=this._boxMesh,s=this._cubeCamera;i.material=n,s.renderTarget=t,s.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),s.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=kf(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Bf(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Lc(r,t,e){return new mo(r,{minFilter:si,generateMipmaps:t,type:en,colorSpace:Qe,depthBuffer:e})}function Wr(r,t,e){return new vn({name:r,uniforms:t,vertexShader:Vt.cube_vert,fragmentShader:e,side:tn,blending:zs,depthTest:!1,depthWrite:!1})}function Bf(r){return Wr(r+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function kf(r){return Wr(r+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var xx=256,zf=256,yx=512,Gu=class{constructor(t){this._cubeMapGenerator=new Pc(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let i=e*9-1,s=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,a=Math.min(Math.max(uo(6/s),16),xx),o=Math.min(2*a,zf),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(s*s-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Lc(a,!1,!1),n.texture.minFilter=Ae);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=vx());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,i=t.mapping===qi||t.mapping===cs?e[0].width||e[0].image.width:e.width/8,s=Math.min(Math.max(uo(i),zf),yx);return this._sourceTarget!==null&&this._sourceTarget.width!==s&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Lc(s,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function vx(){return Wr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var bt={common:{diffuse:{value:new Mt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},envMapRotation:{value:new Wt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new ft(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Mt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Mt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new Mt(16777215)},opacity:{value:1},center:{value:new ft(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},wi={basic:{uniforms:un([bt.common,bt.specularmap,bt.envmap,bt.aomap,bt.lightmap,bt.fog]),vertexShader:Vt.meshbasic_vert,fragmentShader:Vt.meshbasic_frag},lambert:{uniforms:un([bt.common,bt.specularmap,bt.envmap,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.fog,bt.lights,{emissive:{value:new Mt(0)},envMapIntensity:{value:1}}]),vertexShader:Vt.meshlambert_vert,fragmentShader:Vt.meshlambert_frag},phong:{uniforms:un([bt.common,bt.specularmap,bt.envmap,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.fog,bt.lights,{emissive:{value:new Mt(0)},specular:{value:new Mt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphong_vert,fragmentShader:Vt.meshphong_frag},standard:{uniforms:un([bt.common,bt.envmap,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.roughnessmap,bt.metalnessmap,bt.fog,bt.lights,{emissive:{value:new Mt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag},toon:{uniforms:un([bt.common,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.gradientmap,bt.fog,bt.lights,{emissive:{value:new Mt(0)}}]),vertexShader:Vt.meshtoon_vert,fragmentShader:Vt.meshtoon_frag},matcap:{uniforms:un([bt.common,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.fog,{matcap:{value:null}}]),vertexShader:Vt.meshmatcap_vert,fragmentShader:Vt.meshmatcap_frag},points:{uniforms:un([bt.points,bt.fog]),vertexShader:Vt.points_vert,fragmentShader:Vt.points_frag},dashed:{uniforms:un([bt.common,bt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Vt.linedashed_vert,fragmentShader:Vt.linedashed_frag},depth:{uniforms:un([bt.common,bt.displacementmap]),vertexShader:Vt.depth_vert,fragmentShader:Vt.depth_frag},normal:{uniforms:un([bt.common,bt.bumpmap,bt.normalmap,bt.displacementmap,{opacity:{value:1}}]),vertexShader:Vt.meshnormal_vert,fragmentShader:Vt.meshnormal_frag},sprite:{uniforms:un([bt.sprite,bt.fog]),vertexShader:Vt.sprite_vert,fragmentShader:Vt.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Vt.background_vert,fragmentShader:Vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Wt}},vertexShader:Vt.backgroundCube_vert,fragmentShader:Vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Vt.cube_vert,fragmentShader:Vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Vt.equirect_vert,fragmentShader:Vt.equirect_frag},distance:{uniforms:un([bt.common,bt.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Vt.distance_vert,fragmentShader:Vt.distance_frag},shadow:{uniforms:un([bt.lights,bt.fog,{color:{value:new Mt(0)},opacity:{value:1}}]),vertexShader:Vt.shadow_vert,fragmentShader:Vt.shadow_frag}};wi.physical={uniforms:un([wi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new ft(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Wt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new Mt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new ft},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new Mt(0)},specularColor:{value:new Mt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new ft},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag};var Cc={r:0,b:0,g:0},Mx=new Pt,ap=new Wt;ap.set(-1,0,0,0,1,0,0,0,1);function bx(r,t,e,n,i,s){let a=new Mt(0),o=i===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,m=null;function y(S){let v=S.isScene===!0?S.background:null;if(v&&v.isTexture){let _=v.mapping;(_===qi||_===cs||_===Vs||_===eo)&&S.backgroundBlurriness>0&&v.isPMREMTexture===!1?v=g(S):v=t.get(v)}return v}function g(S){let v=S.background,_=f.get(S);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},f.set(S,_));let M=S.backgroundBlurriness;if(_.texture!==v||_.version!==v.pmremVersion||_.blurriness!==M){let T=v.image;if(!(T&&(v.isCubeTexture===!0?T.length===6&&T.includes(void 0)===!1:T.height>0)))return null;m===null&&(m=new Gu(r)),_.renderTarget=m.fromTexture(v,M,_.renderTarget),_.texture!==v&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),v.addEventListener("dispose",_.onTextureDispose),_.texture=v),_.version=v.pmremVersion,_.blurriness=M}return _.renderTarget.texture}function p(S){let v=!1,_=y(S);_===null?w(a,o):_&&_.isColor&&(w(_,1),v=!0);let M=r.xr.getEnvironmentBlendMode();M==="additive"?e.buffers.color.setClear(0,0,0,1,s):M==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,s),(r.autoClear||v)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function x(S,v){let _=y(v);_&&_.isCubeTexture?(c===void 0&&(c=new Yt(new is(1,1,1),new vn({name:"BackgroundCubeMaterial",uniforms:Ws(wi.backgroundCube.uniforms),vertexShader:wi.backgroundCube.vertexShader,fragmentShader:wi.backgroundCube.fragmentShader,side:tn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(M,T,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Mx.makeRotationFromEuler(v.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(ap),c.material.toneMapped=Jt.getTransfer(_.colorSpace)!==me,(h!==_||u!==_.version||d!==r.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,d=r.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Yt(new ki(2,2),new vn({name:"BackgroundMaterial",uniforms:Ws(wi.background.uniforms),vertexShader:wi.background.vertexShader,fragmentShader:wi.background.fragmentShader,side:Xn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=Jt.getTransfer(_.colorSpace)!==me,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||d!==r.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,d=r.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function w(S,v){S.getRGB(Cc,Lu(r)),e.buffers.color.setClear(Cc.r,Cc.g,Cc.b,v,s)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return a},setClearColor:function(S,v=1){a.set(S),o=v,w(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(S){o=S,w(a,o)},render:p,addToRenderList:x,dispose:b}}function wx(r,t){let e=r.getParameter(r.MAX_VERTEX_ATTRIBS),n={},i=d(null),s=i,a=!1;function o(L,U,D,F,V){let N=!1,k=u(L,F,D,U);s!==k&&(s=k,c(s.object)),N=f(L,F,D,V),N&&m(L,F,D,V),V!==null&&t.update(V,r.ELEMENT_ARRAY_BUFFER),(N||a)&&(a=!1,b(L,U,D,F),V!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return r.createVertexArray()}function c(L){return r.bindVertexArray(L)}function h(L){return r.deleteVertexArray(L)}function u(L,U,D,F){let V=F.wireframe===!0,N=n[U.id];N===void 0&&(N={},n[U.id]=N);let k=L.isInstancedMesh===!0?L.id:0,W=N[k];W===void 0&&(W={},N[k]=W);let H=W[D.id];H===void 0&&(H={},W[D.id]=H);let Z=H[V];return Z===void 0&&(Z=d(l()),H[V]=Z),Z}function d(L){let U=[],D=[],F=[];for(let V=0;V<e;V++)U[V]=0,D[V]=0,F[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:D,attributeDivisors:F,object:L,attributes:{},index:null}}function f(L,U,D,F){let V=s.attributes,N=U.attributes,k=0,W=D.getAttributes();for(let H in W)if(W[H].location>=0){let lt=V[H],rt=N[H];if(rt===void 0&&(H==="instanceMatrix"&&L.instanceMatrix&&(rt=L.instanceMatrix),H==="instanceColor"&&L.instanceColor&&(rt=L.instanceColor)),lt===void 0||lt.attribute!==rt||rt&&lt.data!==rt.data)return!0;k++}return s.attributesNum!==k||s.index!==F}function m(L,U,D,F){let V={},N=U.attributes,k=0,W=D.getAttributes();for(let H in W)if(W[H].location>=0){let lt=N[H];lt===void 0&&(H==="instanceMatrix"&&L.instanceMatrix&&(lt=L.instanceMatrix),H==="instanceColor"&&L.instanceColor&&(lt=L.instanceColor));let rt={};rt.attribute=lt,lt&&lt.data&&(rt.data=lt.data),V[H]=rt,k++}s.attributes=V,s.attributesNum=k,s.index=F}function y(){let L=s.newAttributes;for(let U=0,D=L.length;U<D;U++)L[U]=0}function g(L){p(L,0)}function p(L,U){let D=s.newAttributes,F=s.enabledAttributes,V=s.attributeDivisors;D[L]=1,F[L]===0&&(r.enableVertexAttribArray(L),F[L]=1),V[L]!==U&&(r.vertexAttribDivisor(L,U),V[L]=U)}function x(){let L=s.newAttributes,U=s.enabledAttributes;for(let D=0,F=U.length;D<F;D++)U[D]!==L[D]&&(r.disableVertexAttribArray(D),U[D]=0)}function w(L,U,D,F,V,N,k){k===!0?r.vertexAttribIPointer(L,U,D,V,N):r.vertexAttribPointer(L,U,D,F,V,N)}function b(L,U,D,F){y();let V=F.attributes,N=D.getAttributes(),k=U.defaultAttributeValues;for(let W in N){let H=N[W];if(H.location>=0){let Z=V[W];if(Z===void 0&&(W==="instanceMatrix"&&L.instanceMatrix&&(Z=L.instanceMatrix),W==="instanceColor"&&L.instanceColor&&(Z=L.instanceColor)),Z!==void 0){let lt=Z.normalized,rt=Z.itemSize,Et=t.get(Z);if(Et===void 0)continue;let Y=Et.buffer,ut=Et.type,_t=Et.bytesPerElement,Nt=ut===r.INT||ut===r.UNSIGNED_INT||Z.gpuType===Gl;if(Z.isInterleavedBufferAttribute){let xt=Z.data,Xt=xt.isInterleavedBuffer===!0?xt.stride:xt.itemSize,Re=Z.offset;if(xt.isInstancedInterleavedBuffer||xt.isInstancedBufferAttribute){for(let Dt=0;Dt<H.locationSize;Dt++)p(H.location+Dt,xt.meshPerAttribute);L.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=xt.meshPerAttribute*xt.count)}else for(let Dt=0;Dt<H.locationSize;Dt++)g(H.location+Dt);r.bindBuffer(r.ARRAY_BUFFER,Y);for(let Dt=0;Dt<H.locationSize;Dt++)w(H.location+Dt,rt/H.locationSize,ut,lt,Xt*_t,(Re+rt/H.locationSize*Dt)*_t,Nt)}else{if(Z.isInstancedBufferAttribute){for(let xt=0;xt<H.locationSize;xt++)p(H.location+xt,Z.meshPerAttribute);L.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let xt=0;xt<H.locationSize;xt++)g(H.location+xt);r.bindBuffer(r.ARRAY_BUFFER,Y);for(let xt=0;xt<H.locationSize;xt++)w(H.location+xt,rt/H.locationSize,ut,lt,rt*_t,rt/H.locationSize*xt*_t,Nt)}}else if(k!==void 0){let lt=k[W];if(lt!==void 0)switch(lt.length){case 2:r.vertexAttrib2fv(H.location,lt);break;case 3:r.vertexAttrib3fv(H.location,lt);break;case 4:r.vertexAttrib4fv(H.location,lt);break;default:r.vertexAttrib1fv(H.location,lt)}}}}x()}function S(){T();for(let L in n){let U=n[L];for(let D in U){let F=U[D];for(let V in F){let N=F[V];for(let k in N)h(N[k].object),delete N[k];delete F[V]}}delete n[L]}}function v(L){if(n[L.id]===void 0)return;let U=n[L.id];for(let D in U){let F=U[D];for(let V in F){let N=F[V];for(let k in N)h(N[k].object),delete N[k];delete F[V]}}delete n[L.id]}function _(L){for(let U in n){let D=n[U];for(let F in D){let V=D[F];if(V[L.id]===void 0)continue;let N=V[L.id];for(let k in N)h(N[k].object),delete N[k];delete V[L.id]}}}function M(L){for(let U in n){let D=n[U],F=L.isInstancedMesh===!0?L.id:0,V=D[F];if(V!==void 0){for(let N in V){let k=V[N];for(let W in k)h(k[W].object),delete k[W];delete V[N]}delete D[F],Object.keys(D).length===0&&delete n[U]}}}function T(){R(),a=!0,s!==i&&(s=i,c(s.object))}function R(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:T,resetDefaultState:R,dispose:S,releaseStatesOfGeometry:v,releaseStatesOfObject:M,releaseStatesOfProgram:_,initAttributes:y,enableAttribute:g,disableUnusedAttributes:x}}function Sx(r,t,e){let n;function i(l){n=l}function s(l,c){r.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(r.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,n,1)}this.setMode=i,this.render=s,this.renderInstances=a,this.renderMultiDraw=o}function Ex(r,t,e,n){let i;function s(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");i=r.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(_){return!(_!==qn&&n.convert(_)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let M=_===en&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==Rn&&_!==Je&&!M&&n.convert(_)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Ct("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Ct("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Ct("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),m=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=r.getParameter(r.MAX_TEXTURE_SIZE),g=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),p=r.getParameter(r.MAX_VERTEX_ATTRIBS),x=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),w=r.getParameter(r.MAX_VARYING_VECTORS),b=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),S=r.getParameter(r.MAX_SAMPLES),v=r.getParameter(r.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:m,maxTextureSize:y,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:x,maxVaryings:w,maxFragmentUniforms:b,maxSamples:S,samples:v}}function Tx(r){let t=this,e=null,n=0,i=!1,s=!1,a=new ti,o=new Wt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,y=u.clipIntersection,g=u.clipShadows,p=r.get(u);if(!i||m===null||m.length===0||s&&!g)s?h(null):c();else{let x=s?0:n,w=x*4,b=p.clippingState||null;l.value=b,b=h(m,d,w,f);for(let S=0;S!==w;++S)b[S]=e[S];p.clippingState=b,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,m){let y=u!==null?u.length:0,g=null;if(y!==0){if(g=l.value,m!==!0||g===null){let p=f+y*4,x=d.matrixWorldInverse;o.getNormalMatrix(x),(g===null||g.length<p)&&(g=new Float32Array(p));for(let w=0,b=f;w!==y;++w,b+=4)a.copy(u[w]).applyMatrix4(x,o),a.normal.toArray(g,b),g[b+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,g}}var Hf=256,Ax=3,Rx=20,op=256,lp=16,Cx=3,Ix=new P,Px=new Mt,Gr=class r{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Pc(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,s={}){let{size:a=256,position:o=Ix}=s,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,m=l.autoClearStencil,y=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(t.background=l.getClearColor(Px));let g=new Fr(n,i,h);return g.position.copy(o),g.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=m,t.background=y,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Hf,uo(t))}_fromTexture(t,e){t.mapping===qi||t.mapping===cs?this._setSize(t.image.length===0?Hf:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Lc(t,!1,!1),n=Math.log2(t)-Ax;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Lc(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Lx(),this._integrationMaterial=Nx());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(e/lp);for(let a=0;a<=n;a++){let o=r.lodToRoughness(a,n);if(a>n-Cx)s.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(op*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Dx());let n=this._blurMaterial,i=n.uniforms,s=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=s.texture,this._cubeMapGenerator.render(t,0,n),i.envMap.value=t.texture,this._cubeMapGenerator.render(s,0,n)}};function Lx(){return Wr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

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
	`)}function Nx(){return Wr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:lp}},`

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
	`)}function Dx(){return Wr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Rx}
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
	`)}function Ux(r){let t=new WeakMap,e=new WeakMap,n=null;function i(d,f=!1){return d==null?null:f?a(d):s(d)}function s(d){if(d&&d.isTexture){let f=d.mapping;if(f===Vs||f===eo)if(t.has(d)){let m=t.get(d).texture;return o(m,d.mapping)}else{let m=d.image;if(m&&m.height>0){let y=new mo(m.height);return y.fromEquirectangularTexture(r,d),t.set(d,y),d.addEventListener("dispose",c),o(y.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,m=f===Vs||f===eo,y=f===qi||f===cs;if(m||y){let g=e.get(d),p=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return n===null&&(n=new Gr(r)),g=m?n.fromEquirectangular(d,g):n.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),g.texture;if(g!==void 0)return g.texture;{let x=d.image;return m&&x&&x.height>0||y&&x&&l(x)?(n===null&&(n=new Gr(r)),g=m?n.fromEquirectangular(d):n.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,f){return f===Vs?d.mapping=qi:f===eo&&(d.mapping=cs),d}function l(d){let f=0,m=6;for(let y=0;y<m;y++)d[y]!==void 0&&f++;return f===m}function c(d){let f=d.target;f.removeEventListener("dispose",c);let m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function Fx(r){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=r.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&kn("WebGLRenderer: "+n+" extension not supported."),i}}}function Ox(r,t,e,n){let i={},s=new WeakMap,a=new FinalizationRegistry(m=>delete i[m]);function o(m){l(m.target)}function l(m){m.index!==null&&t.remove(m.index);for(let g in m.attributes)t.remove(m.attributes[g]);m.removeEventListener("dispose",o),delete i[m.id],a.unregister(m);let y=s.get(m);y&&(t.remove(y),s.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function c(m,y){return i[y.id]!==void 0||(y.addEventListener("dispose",o),i[y.id]=new WeakRef(y),a.register(y,y.id,y),e.memory.geometries++),y}function h(m){let y=m.attributes;for(let g in y)t.update(y[g],r.ARRAY_BUFFER)}function u(m){let y=m.index,g=m.attributes.position,p=0;if(g===void 0)return;let x=y!==null?y.count:g.count-1,w=g.count>=65535?Rr:Ar,b=new w(Math.ceil(x/3)*6,1),S=b.array;if(y!==null){let _=y.array;p=y.version;for(let M=0,T=0;M<x;M+=3){let R=_[M+0],L=_[M+1],U=_[M+2];S[T++]=R,S[T++]=L,S[T++]=L,S[T++]=U,S[T++]=U,S[T++]=R}}else{p=g.version;for(let _=0,M=0;_<x;_+=3){let T=_+0,R=_+1,L=_+2;S[M++]=T,S[M++]=R,S[M++]=R,S[M++]=L,S[M++]=L,S[M++]=T}}b.version=p;let v=s.get(m);v&&t.remove(v),s.set(m,b)}function d(m){let y=s.get(m);if(y){let g=m.index;g!==null&&y.version<g.version&&u(m)}else u(m);return s.get(m)}function f(){for(let m in i){let y=i[m].deref();y!==void 0&&l(y)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function Bx(r,t,e){let n;function i(u){n=u}let s,a;function o(u){s=u.type,a=u.bytesPerElement}function l(u,d){r.drawElements(n,d,s,u*a),e.update(d,n,1)}function c(u,d,f){f!==0&&(r.drawElementsInstanced(n,d,s,u*a,f),e.update(d,n,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,s,u,0,f);let y=0;for(let g=0;g<f;g++)y+=d[g];e.update(y,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function kx(r){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,a,o){switch(e.calls++,a){case r.TRIANGLES:e.triangles+=o*(s/3);break;case r.LINES:e.lines+=o*(s/2);break;case r.LINE_STRIP:e.lines+=o*(s-1);break;case r.LINE_LOOP:e.lines+=o*s;break;case r.POINTS:e.points+=o*s;break;default:zt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function zx(r,t,e){let n=new WeakMap,i=new ie;function s(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let T=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",T)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],x=o.morphAttributes.color||[],w=0;f===!0&&(w=1),m===!0&&(w=2),y===!0&&(w=3);let b=o.attributes.position.count*w,S=1;b>t.maxTextureSize&&(S=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let v=new Float32Array(b*S*4*u),_=new Ia(v,b,S,u);_.type=Je,_.needsUpdate=!0;let M=w*4;for(let R=0;R<u;R++){let L=g[R],U=p[R],D=x[R],F=b*S*4*R;for(let V=0;V<L.count;V++){let N=V*M;f===!0&&(i.fromBufferAttribute(L,V),v[F+N+0]=i.x,v[F+N+1]=i.y,v[F+N+2]=i.z,v[F+N+3]=0),m===!0&&(i.fromBufferAttribute(U,V),v[F+N+4]=i.x,v[F+N+5]=i.y,v[F+N+6]=i.z,v[F+N+7]=0),y===!0&&(i.fromBufferAttribute(D,V),v[F+N+8]=i.x,v[F+N+9]=i.y,v[F+N+10]=i.z,v[F+N+11]=D.itemSize===4?i.w:1)}}d={count:u,texture:_,size:new ft(b,S)},n.set(o,d),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(r,"morphTexture",a.morphTexture,e);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let m=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(r,"morphTargetBaseInfluence",m),l.getUniforms().setValue(r,"morphTargetInfluences",c)}l.getUniforms().setValue(r,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(r,"morphTargetsTextureSize",d.size)}return{update:s}}function Hx(r,t,e,n,i){let s=new WeakMap;function a(c){let h=i.render.frame,u=c.geometry,d=t.get(c,u);if(s.get(d)!==h&&(t.update(d),s.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==h&&(e.update(c.instanceMatrix,r.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,r.ARRAY_BUFFER),s.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==h&&(f.update(),s.set(f,h))}return d}function o(){s=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var Vx={[cu]:"LINEAR_TONE_MAPPING",[hu]:"REINHARD_TONE_MAPPING",[uu]:"CINEON_TONE_MAPPING",[du]:"ACES_FILMIC_TONE_MAPPING",[fu]:"AGX_TONE_MAPPING",[pu]:"NEUTRAL_TONE_MAPPING",[to]:"CUSTOM_TONE_MAPPING"};function Gx(r,t,e,n,i,s){let a=new xn(t,e,{type:r,depthBuffer:i,stencilBuffer:s,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new jt;h.setAttribute("position",new qt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new qt([0,2,0,0,2,0],2));let u=new Cl({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Yt(h,u),f=new Wi(-1,1,1,-1,0,1),m=null,y=null,g=!1,p,x=null,w=[],b=!1,S=performance.now();this.setSize=function(v,_){a.setSize(v,_),o!==null&&o.setSize(v,_),l!==null&&l.setSize(v,_);for(let M=0;M<w.length;M++){let T=w[M];T.setSize&&T.setSize(v,_)}},this.setEffects=function(v){w=v,b=w.length>0&&w[0].isRenderPass===!0;let _=a.width,M=a.height;w.length>0&&o===null&&(o=new xn(_,M,{type:en,depthBuffer:!1,stencilBuffer:!1}),l=new xn(_,M,{type:en,depthBuffer:!1,stencilBuffer:!1}));let T=i===!0&&w.some(R=>R.needsDepthTexture===!0);T!==(a.depthTexture!==null)&&(T===!0&&c===null&&(c=new ni(_,M),s===!0&&(c.format=vi,c.type=Gs)),a.dispose(),a.depthTexture=T?c:null,a.resolveDepthBuffer=T,a.storeMultisampledDepthBuffer=T);for(let R=0;R<w.length;R++){let L=w[R];L.setSize&&L.setSize(_,M),T&&L.needsDepthTexture===!0&&L.setDepthTexture&&L.setDepthTexture(c)}},this.begin=function(v,_){if(g||v.toneMapping===yi&&w.length===0)return!1;if(x=_,_!==null){let M=_.width,T=_.height;(a.width!==M||a.height!==T)&&this.setSize(M,T)}return b===!1&&v.setRenderTarget(a),p=v.toneMapping,v.toneMapping=yi,!0},this.hasRenderPass=function(){return b},this.end=function(v){v.toneMapping=p,g=!0;let _=performance.now(),M=(_-S)/1e3;S=_;let T=a,R=o;for(let L=0;L<w.length;L++){let U=w[L];U.enabled!==!1&&(U.render(v,R,T,M),U.needsSwap!==!1&&(T=R,R=R===o?l:o))}if(m!==v.outputColorSpace||y!==v.toneMapping){m=v.outputColorSpace,y=v.toneMapping,u.defines={},Jt.getTransfer(m)===me&&(u.defines.SRGB_TRANSFER="");let L=Vx[y];L&&(u.defines[L]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=T.texture,v.setRenderTarget(x),v.render(d,f),x=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var cp=new We,hp=new ni(1,1),up=new Ba(1),dp=new Ia,fp=new xl,pp=new Oa,Vf=[],Gf=[],Wf=new Float32Array(16),Xf=new Float32Array(9),qf=new Float32Array(4);function Xr(r,t,e){let n=r[0];if(n<=0||n>0)return r;let i=t*e,s=Vf[i];if(s===void 0&&(s=new Float32Array(i),Vf[i]=s),t!==0){n.toArray(s,0);for(let a=1,o=0;a!==t;++a)o+=e,r[a].toArray(s,o)}return s}function Xe(r,t){if(r.length!==t.length)return!1;for(let e=0,n=r.length;e<n;e++)if(r[e]!==t[e])return!1;return!0}function qe(r,t){for(let e=0,n=t.length;e<n;e++)r[e]=t[e]}function Dc(r,t){let e=Gf[t];e===void 0&&(e=new Int32Array(t),Gf[t]=e);for(let n=0;n!==t;++n)e[n]=r.allocateTextureUnit();return e}function Wx(r,t){let e=this.cache;e[0]!==t&&(r.uniform1f(this.addr,t),e[0]=t)}function Xx(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;r.uniform2fv(this.addr,t),qe(e,t)}}function qx(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(r.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Xe(e,t))return;r.uniform3fv(this.addr,t),qe(e,t)}}function Yx(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;r.uniform4fv(this.addr,t),qe(e,t)}}function Kx(r,t){let e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;r.uniformMatrix2fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;qf.set(n),r.uniformMatrix2fv(this.addr,!1,qf),qe(e,n)}}function Zx(r,t){let e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;r.uniformMatrix3fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;Xf.set(n),r.uniformMatrix3fv(this.addr,!1,Xf),qe(e,n)}}function Jx(r,t){let e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;r.uniformMatrix4fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;Wf.set(n),r.uniformMatrix4fv(this.addr,!1,Wf),qe(e,n)}}function $x(r,t){let e=this.cache;t=Number(t),e[0]!==t&&(r.uniform1i(this.addr,t),e[0]=t)}function jx(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;r.uniform2iv(this.addr,t),qe(e,t)}}function Qx(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Xe(e,t))return;r.uniform3iv(this.addr,t),qe(e,t)}}function ty(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;r.uniform4iv(this.addr,t),qe(e,t)}}function ey(r,t){let e=this.cache;e[0]!==t&&(r.uniform1ui(this.addr,t),e[0]=t)}function ny(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;r.uniform2uiv(this.addr,t),qe(e,t)}}function iy(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Xe(e,t))return;r.uniform3uiv(this.addr,t),qe(e,t)}}function sy(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;r.uniform4uiv(this.addr,t),qe(e,t)}}function Uc(r){return r.version===0&&(r.compareFunction=Eu,r.needsUpdate=!0),r}function ry(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let s;this.type===r.SAMPLER_2D_SHADOW?s=Uc(hp):s=cp,e.setTexture2D(t||s,i)}function ay(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||fp,i)}function oy(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let s;this.type===r.SAMPLER_CUBE_SHADOW?s=Uc(up):s=pp,e.setTextureCube(t||s,i)}function ly(r,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||dp,i)}function cy(r){switch(r){case 5126:return Wx;case 35664:return Xx;case 35665:return qx;case 35666:return Yx;case 35674:return Kx;case 35675:return Zx;case 35676:return Jx;case 5124:case 35670:return $x;case 35667:case 35671:return jx;case 35668:case 35672:return Qx;case 35669:case 35673:return ty;case 5125:return ey;case 36294:return ny;case 36295:return iy;case 36296:return sy;case 35678:case 36198:case 36298:case 36306:case 35682:return ry;case 35679:case 36299:case 36307:return ay;case 35680:case 36300:case 36308:case 36293:return oy;case 36289:case 36303:case 36311:case 36292:return ly}}function hy(r,t){r.uniform1fv(this.addr,t)}function uy(r,t){let e=Xr(t,this.size,2);r.uniform2fv(this.addr,e)}function dy(r,t){let e=Xr(t,this.size,3);r.uniform3fv(this.addr,e)}function fy(r,t){let e=Xr(t,this.size,4);r.uniform4fv(this.addr,e)}function py(r,t){let e=Xr(t,this.size,4);r.uniformMatrix2fv(this.addr,!1,e)}function my(r,t){let e=Xr(t,this.size,9);r.uniformMatrix3fv(this.addr,!1,e)}function gy(r,t){let e=Xr(t,this.size,16);r.uniformMatrix4fv(this.addr,!1,e)}function _y(r,t){r.uniform1iv(this.addr,t)}function xy(r,t){r.uniform2iv(this.addr,t)}function yy(r,t){r.uniform3iv(this.addr,t)}function vy(r,t){r.uniform4iv(this.addr,t)}function My(r,t){r.uniform1uiv(this.addr,t)}function by(r,t){r.uniform2uiv(this.addr,t)}function wy(r,t){r.uniform3uiv(this.addr,t)}function Sy(r,t){r.uniform4uiv(this.addr,t)}function Ey(r,t,e){let n=this.cache,i=t.length,s=Dc(e,i);Xe(n,s)||(r.uniform1iv(this.addr,s),qe(n,s));let a;this.type===r.SAMPLER_2D_SHADOW?a=Uc(hp):a=cp;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,s[o])}function Ty(r,t,e){let n=this.cache,i=t.length,s=Dc(e,i);Xe(n,s)||(r.uniform1iv(this.addr,s),qe(n,s));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||fp,s[a])}function Ay(r,t,e){let n=this.cache,i=t.length,s=Dc(e,i);Xe(n,s)||(r.uniform1iv(this.addr,s),qe(n,s));let a;this.type===r.SAMPLER_CUBE_SHADOW?a=Uc(up):a=pp;for(let o=0;o!==i;++o)e.setTextureCube(t[o]||a,s[o])}function Ry(r,t,e){let n=this.cache,i=t.length,s=Dc(e,i);Xe(n,s)||(r.uniform1iv(this.addr,s),qe(n,s));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||dp,s[a])}function Cy(r){switch(r){case 5126:return hy;case 35664:return uy;case 35665:return dy;case 35666:return fy;case 35674:return py;case 35675:return my;case 35676:return gy;case 5124:case 35670:return _y;case 35667:case 35671:return xy;case 35668:case 35672:return yy;case 35669:case 35673:return vy;case 5125:return My;case 36294:return by;case 36295:return wy;case 36296:return Sy;case 35678:case 36198:case 36298:case 36306:case 35682:return Ey;case 35679:case 36299:case 36307:return Ty;case 35680:case 36300:case 36308:case 36293:return Ay;case 36289:case 36303:case 36311:case 36292:return Ry}}var Wu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=cy(e.type)}},Xu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Cy(e.type)}},qu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let s=0,a=i.length;s!==a;++s){let o=i[s];o.setValue(t,e[o.id],n)}}},Hu=/(\w+)(\])?(\[|\.)?/g;function Yf(r,t){r.seq.push(t),r.map[t.id]=t}function Iy(r,t,e){let n=r.name,i=n.length;for(Hu.lastIndex=0;;){let s=Hu.exec(n),a=Hu.lastIndex,o=s[1],l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){Yf(e,c===void 0?new Wu(o,r,t):new Xu(o,r,t));break}else{let u=e.map[o];u===void 0&&(u=new qu(o),Yf(e,u)),e=u}}}var Vr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Iy(o,l,this)}let i=[],s=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):s.push(a);i.length>0&&(this.seq=i.concat(s))}setValue(t,e,n,i){let s=this.map[e];s!==void 0&&s.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let s=0,a=e.length;s!==a;++s){let o=e[s],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,s=t.length;i!==s;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function Kf(r,t,e){let n=r.createShader(t);return r.shaderSource(n,e),r.compileShader(n),n}var Py=37297,Ly=0;function Ny(r,t){let e=r.split(`
`),n=[],i=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let a=i;a<s;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Zf=new Wt;function Dy(r){Jt._getMatrix(Zf,Jt.workingColorSpace,r);let t=`mat3( ${Zf.elements.map(e=>e.toFixed(4))} )`;switch(Jt.getTransfer(r)){case Ra:return[t,"LinearTransferOETF"];case me:return[t,"sRGBTransferOETF"];default:return Ct("WebGLProgram: Unsupported color space: ",r),[t,"LinearTransferOETF"]}}function Jf(r,t,e){let n=r.getShaderParameter(t,r.COMPILE_STATUS),s=(r.getShaderInfoLog(t)||"").trim();if(n&&s==="")return"";let a=/ERROR: 0:(\d+)/.exec(s);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+s+`

`+Ny(r.getShaderSource(t),o)}else return s}function Uy(r,t){let e=Dy(t);return[`vec4 ${r}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Fy={[cu]:"Linear",[hu]:"Reinhard",[uu]:"Cineon",[du]:"ACESFilmic",[fu]:"AgX",[pu]:"Neutral",[to]:"Custom"};function Oy(r,t){let e=Fy[t];return e===void 0?(Ct("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+r+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+r+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Ic=new P;function By(){Jt.getLuminanceCoefficients(Ic);let r=Ic.x.toFixed(4),t=Ic.y.toFixed(4),e=Ic.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${r}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ky(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(po).join(`
`)}function zy(r){let t=[];for(let e in r){let n=r[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Hy(r,t){let e={},n=r.getProgramParameter(t,r.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let s=r.getActiveAttrib(t,i),a=s.name,o=1;s.type===r.FLOAT_MAT2&&(o=2),s.type===r.FLOAT_MAT3&&(o=3),s.type===r.FLOAT_MAT4&&(o=4),e[a]={type:s.type,location:r.getAttribLocation(t,a),locationSize:o}}return e}function po(r){return r!==""}function $f(r,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return r.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function jf(r,t){return r.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Vy=/^[ \t]*#include +<([\w\d./]+)>/gm;function Yu(r){return r.replace(Vy,Gy)}function Gy(r,t){let e=Vt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Yu(e)}var Wy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Qf(r){return r.replace(Wy,Xy)}function Xy(r,t,e,n){let i="";for(let s=parseInt(t);s<parseInt(e);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function tp(r){let t=`precision ${r.precision} float;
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
#define LOW_PRECISION`),t}var qy={[ks]:"SHADOWMAP_TYPE_PCF",[Or]:"SHADOWMAP_TYPE_VSM"};function Yy(r){return qy[r.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Ky={[cs]:"ENVMAP_MODE_REFRACTION"};function Zy(r){return r.envMap===!1?"ENVMAP_MODE_REFLECTION":Ky[r.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Jy={[Hl]:"ENVMAP_BLENDING_MULTIPLY",[mf]:"ENVMAP_BLENDING_MIX",[gf]:"ENVMAP_BLENDING_ADD"};function $y(r){return r.envMap===!1?"ENVMAP_BLENDING_NONE":Jy[r.combine]||"ENVMAP_BLENDING_NONE"}function jy(r,t,e,n){let i=r.getContext(),s=e.defines,a=e.vertexShader,o=e.fragmentShader,l=Yy(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Zy(e),u=$y(e),d=ky(e),f=zy(s),m=i.createProgram(),y,g,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(y=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(po).join(`
`),y.length>0&&(y+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(po).join(`
`),g.length>0&&(g+=`
`)):(y=[tp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(po).join(`
`),g=[tp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==yi?"#define TONE_MAPPING":"",e.toneMapping!==yi?Vt.tonemapping_pars_fragment:"",e.toneMapping!==yi?Oy("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Vt.colorspace_pars_fragment,Uy("linearToOutputTexel",e.outputColorSpace),By(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(po).join(`
`)),a=Yu(a),a=$f(a,e),a=jf(a,e),o=Yu(o),o=$f(o,e),o=jf(o,e),a=Qf(a),o=Qf(o),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,y=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,g=["#define varying in",e.glslVersion===Au?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Au?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let x=p+y+a,w=p+g+o,b=Kf(i,i.VERTEX_SHADER,x),S=Kf(i,i.FRAGMENT_SHADER,w);i.attachShader(m,b),i.attachShader(m,S),e.index0AttributeName!==void 0?i.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,"position"),i.linkProgram(m);function v(R){if(r.debug.checkShaderErrors){let L=i.getProgramInfoLog(m)||"",U=i.getShaderInfoLog(b)||"",D=i.getShaderInfoLog(S)||"",F=L.trim(),V=U.trim(),N=D.trim(),k=!0,W=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1)if(k=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,m,b,S);else{let H=Jf(i,b,"vertex"),Z=Jf(i,S,"fragment");zt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+F+`
`+H+`
`+Z)}else F!==""?Ct("WebGLProgram: Program Info Log:",F):(V===""||N==="")&&(W=!1);W&&(R.diagnostics={runnable:k,programLog:F,vertexShader:{log:V,prefix:y},fragmentShader:{log:N,prefix:g}})}i.deleteShader(b),i.deleteShader(S),_=new Vr(i,m),M=Hy(i,m)}let _;this.getUniforms=function(){return _===void 0&&v(this),_};let M;this.getAttributes=function(){return M===void 0&&v(this),M};let T=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,Py)),T},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Ly++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=S,this}var Qy=0,Ku=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Zu(t),e.set(t,n)),n}},Zu=class{constructor(t){this.id=Qy++,this.code=t,this.usedTimes=0}};function tv(r){return r===hs||r===oo||r===lo}function ev(r,t,e,n,i,s){let a=new Pa,o=new Ku,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function m(_,M,T,R,L,U){let D=R.fog,F=L.geometry,V=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?R.environment:null,N=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,k=t.get(_.envMap||V,N),W=d[_.type],H=n.precision;_.precision!==null&&(H=n.getMaxPrecision(_.precision),H!==_.precision&&Ct("WebGLProgram.getParameters:",_.precision,"not supported, using",H,"instead."));let Z=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,lt=Z!==void 0?Z.length:0,rt=0;F.morphAttributes.position!==void 0&&(rt=1),F.morphAttributes.normal!==void 0&&(rt=2),F.morphAttributes.color!==void 0&&(rt=3);let Et,Y,ut,_t;if(W){let ot=wi[W];Et=ot.vertexShader,Y=ot.fragmentShader}else{Et=_.vertexShader,Y=_.fragmentShader;let ot=o.getVertexShaderStage(_),Bt=o.getFragmentShaderStage(_);o.update(_,ot,Bt),ut=ot.id,_t=Bt.id}let Nt=r.getRenderTarget(),xt=r.state.buffers.depth.getReversed(),Xt=L.isInstancedMesh===!0,Re=L.isBatchedMesh===!0,Dt=!!_.map,re=!!_.matcap,_e=!!k,ee=_e&&k.isPMREMTexture===!0,He=!!_.aoMap,Ee=!!_.lightMap,Sn=!!_.bumpMap&&_.wireframe===!1,be=!!_.normalMap,Ye=!!_.displacementMap,Le=!!_.emissiveMap,pn=!!_.metalnessMap,En=!!_.roughnessMap,je=_.anisotropy>0,z=_.clearcoat>0,mn=_.diffuseRoughness>0,xe=_.dispersion>0,ue=_.retroreflectivity>0,pt=_.iridescence>0,De=_.sheen>0,kt=_.transmission>0,Ht=je&&!!_.anisotropyMap,I=z&&!!_.clearcoatMap,E=z&&!!_.clearcoatNormalMap,X=z&&!!_.clearcoatRoughnessMap,st=mn&&!!_.diffuseRoughnessMap,nt=pt&&!!_.iridescenceMap,dt=pt&&!!_.iridescenceThicknessMap,mt=De&&!!_.sheenColorMap,j=De&&!!_.sheenRoughnessMap,Q=!!_.specularMap,at=!!_.specularColorMap,G=!!_.specularIntensityMap,C=kt&&!!_.transmissionMap,O=kt&&!!_.thicknessMap,$=!!_.gradientMap,tt=!!_.alphaMap,it=_.alphaTest>0,ht=!!_.alphaHash,ct=!!_.extensions,et=yi;_.toneMapped&&(Nt===null||Nt.isXRRenderTarget===!0)&&(et=r.toneMapping);let Ft=ee?k.isCompressedCubeTexture?k.image[0].mipmaps:k.mipmaps:null,gt={shaderID:W,shaderType:_.type,shaderName:_.name,vertexShader:Et,fragmentShader:Y,defines:_.defines,customVertexShaderID:ut,customFragmentShaderID:_t,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:H,batching:Re,batchingColor:Re&&L._colorsTexture!==null,instancing:Xt,instancingColor:Xt&&L.instanceColor!==null,instancingMorph:Xt&&L.morphTexture!==null,outputColorSpace:Nt===null?r.outputColorSpace:Nt.isXRRenderTarget===!0?Nt.texture.colorSpace:Jt.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Dt,matcap:re,envMap:_e,envMapMode:_e&&k.mapping,envMapPMREM:ee,envMapMaxLod:ee?Ft.length-1:null,envMapSize:ee?Ft[0].width:null,aoMap:He,lightMap:Ee,bumpMap:Sn,normalMap:be,displacementMap:Ye,emissiveMap:Le,normalMapObjectSpace:be&&_.normalMapType===wf,normalMapTangentSpace:be&&_.normalMapType===ho,packedNormalMap:be&&_.normalMapType===ho&&tv(_.normalMap.format),metalnessMap:pn,roughnessMap:En,anisotropy:je,anisotropyMap:Ht,clearcoat:z,clearcoatMap:I,clearcoatNormalMap:E,clearcoatRoughnessMap:X,diffuseRoughness:mn,diffuseRoughnessMap:st,dispersion:xe,retroreflection:ue,iridescence:pt,iridescenceMap:nt,iridescenceThicknessMap:dt,sheen:De,sheenColorMap:mt,sheenRoughnessMap:j,specularMap:Q,specularColorMap:at,specularIntensityMap:G,transmission:kt,transmissionMap:C,thicknessMap:O,gradientMap:$,opaque:_.transparent===!1&&_.blending===Br&&_.alphaToCoverage===!1,alphaMap:tt,alphaTest:it,alphaHash:ht,combine:_.combine,mapUv:Dt&&f(_.map.channel),aoMapUv:He&&f(_.aoMap.channel),lightMapUv:Ee&&f(_.lightMap.channel),bumpMapUv:Sn&&f(_.bumpMap.channel),normalMapUv:be&&f(_.normalMap.channel),displacementMapUv:Ye&&f(_.displacementMap.channel),emissiveMapUv:Le&&f(_.emissiveMap.channel),metalnessMapUv:pn&&f(_.metalnessMap.channel),roughnessMapUv:En&&f(_.roughnessMap.channel),anisotropyMapUv:Ht&&f(_.anisotropyMap.channel),clearcoatMapUv:I&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:E&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:X&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:st&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:nt&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:dt&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:mt&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:j&&f(_.sheenRoughnessMap.channel),specularMapUv:Q&&f(_.specularMap.channel),specularColorMapUv:at&&f(_.specularColorMap.channel),specularIntensityMapUv:G&&f(_.specularIntensityMap.channel),transmissionMapUv:C&&f(_.transmissionMap.channel),thicknessMapUv:O&&f(_.thicknessMap.channel),alphaMapUv:tt&&f(_.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(be||je),vertexNormals:!!F.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!F.attributes.uv&&(Dt||tt),fog:!!D,useFog:_.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||F.attributes.normal===void 0&&be===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:xt,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:F.attributes.position!==void 0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:lt,morphTextureStride:rt,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbeGrids:U.filter(ot=>ot.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:_.dithering,shadowMapEnabled:r.shadowMap.enabled&&T.length>0,shadowMapType:r.shadowMap.type,toneMapping:et,decodeVideoTexture:Dt&&_.map.isVideoTexture===!0&&Jt.getTransfer(_.map.colorSpace)===me,decodeVideoTextureEmissive:Le&&_.emissiveMap.isVideoTexture===!0&&Jt.getTransfer(_.emissiveMap.colorSpace)===me,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Pe,flipSided:_.side===tn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:ct&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ct&&_.extensions.multiDraw===!0||Re)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return gt.vertexUv1s=l.has(1),gt.vertexUv2s=l.has(2),gt.vertexUv3s=l.has(3),l.clear(),gt}function y(_){let M=[];if(_.shaderID?M.push(_.shaderID):(M.push(_.customVertexShaderID),M.push(_.customFragmentShaderID)),_.defines!==void 0)for(let T in _.defines)M.push(T),M.push(_.defines[T]);return _.isRawShaderMaterial===!1&&(g(M,_),p(M,_)),M.push(_.customProgramCacheKey),M.join()}function g(_,M){_.push(M.precision),_.push(M.outputColorSpace),_.push(M.envMapMode),_.push(M.envMapPMREM),_.push(M.envMapMaxLod),_.push(M.envMapSize),_.push(M.mapUv),_.push(M.alphaMapUv),_.push(M.lightMapUv),_.push(M.aoMapUv),_.push(M.bumpMapUv),_.push(M.normalMapUv),_.push(M.displacementMapUv),_.push(M.emissiveMapUv),_.push(M.metalnessMapUv),_.push(M.roughnessMapUv),_.push(M.anisotropyMapUv),_.push(M.clearcoatMapUv),_.push(M.clearcoatNormalMapUv),_.push(M.clearcoatRoughnessMapUv),_.push(M.diffuseRoughnessMapUv),_.push(M.iridescenceMapUv),_.push(M.iridescenceThicknessMapUv),_.push(M.sheenColorMapUv),_.push(M.sheenRoughnessMapUv),_.push(M.specularMapUv),_.push(M.specularColorMapUv),_.push(M.specularIntensityMapUv),_.push(M.transmissionMapUv),_.push(M.thicknessMapUv),_.push(M.combine),_.push(M.fogExp2),_.push(M.sizeAttenuation),_.push(M.morphTargetsCount),_.push(M.numSunLights),_.push(M.numDirLights),_.push(M.numPointLights),_.push(M.numSpotLights),_.push(M.numSpotLightMaps),_.push(M.numHemiLights),_.push(M.numRectAreaLights),_.push(M.numSunLightShadows),_.push(M.numDirLightShadows),_.push(M.numPointLightShadows),_.push(M.numSpotLightShadows),_.push(M.numSpotLightShadowsWithMaps),_.push(M.numLightProbeGrids),_.push(M.shadowMapType),_.push(M.toneMapping),_.push(M.numClippingPlanes),_.push(M.numClipIntersection),_.push(M.depthPacking)}function p(_,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.diffuseRoughness&&a.enable(25),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function x(_){let M=d[_.type],T;if(M){let R=wi[M];T=Rc.clone(R.uniforms)}else T=_.uniforms;return T}function w(_,M){let T=h.get(M);return T!==void 0?++T.usedTimes:(T=new jy(r,M,_,i),c.push(T),h.set(M,T)),T}function b(_){if(--_.usedTimes===0){let M=c.indexOf(_);c[M]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function S(_){o.remove(_)}function v(){o.dispose()}return{getParameters:m,getProgramCacheKey:y,getUniforms:x,acquireProgram:w,releaseProgram:b,releaseShaderCache:S,programs:c,dispose:v}}function nv(){let r=new WeakMap;function t(a){return r.has(a)}function e(a){let o=r.get(a);return o===void 0&&(o={},r.set(a,o)),o}function n(a){r.delete(a)}function i(a,o,l){r.get(a)[o]=l}function s(){r=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:s}}function iv(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.material.id!==t.material.id?r.material.id-t.material.id:r.materialVariant!==t.materialVariant?r.materialVariant-t.materialVariant:r.z!==t.z?r.z-t.z:r.id-t.id}function ep(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.z!==t.z?t.z-r.z:r.id-t.id}function np(){let r=[],t=0,e=[],n=[],i=[];function s(){t=0,e.length=0,n.length=0,i.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,m,y,g,p){let x=r[t];return x===void 0?(x={id:d.id,object:d,geometry:f,material:m,materialVariant:a(d),groupOrder:y,renderOrder:d.renderOrder,z:g,group:p},r[t]=x):(x.id=d.id,x.object=d,x.geometry=f,x.material=m,x.materialVariant=a(d),x.groupOrder=y,x.renderOrder=d.renderOrder,x.z=g,x.group=p),t++,x}function l(d,f,m,y,g,p,x){x.reversedDepth===!0&&(g=-g);let w=o(d,f,m,y,g,p);m.transmission>0?n.push(w):m.transparent===!0?i.push(w):e.push(w)}function c(d,f,m,y,g,p){let x=o(d,f,m,y,g,p);m.transmission>0?n.unshift(x):m.transparent===!0?i.unshift(x):e.unshift(x)}function h(d,f){e.length>1&&e.sort(d||iv),n.length>1&&n.sort(f||ep),i.length>1&&i.sort(f||ep)}function u(){for(let d=t,f=r.length;d<f;d++){let m=r[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:i,init:s,push:l,unshift:c,finish:u,sort:h}}function sv(){let r=new WeakMap;function t(n,i){let s=r.get(n),a;return s===void 0?(a=new np,r.set(n,[a])):i>=s.length?(a=new np,s.push(a)):a=s[i],a}function e(){r=new WeakMap}return{get:t,dispose:e}}function rv(){let r={};return{get:function(t){if(r[t.id]!==void 0)return r[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new P,color:new Mt};break;case"SpotLight":e={position:new P,direction:new P,color:new Mt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new P,color:new Mt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new P,skyColor:new Mt,groundColor:new Mt};break;case"RectAreaLight":e={color:new Mt,position:new P,halfWidth:new P,halfHeight:new P};break}return r[t.id]=e,e}}}function av(){let r={};return{get:function(t){if(r[t.id]!==void 0)return r[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ft};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ft};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ft,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[t.id]=e,e}}}var ov=0;function lv(r,t){return(t.castShadow?2:0)-(r.castShadow?2:0)+(t.map?1:0)-(r.map?1:0)}function cv(r){let t=new rv,e=av(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new P,s=new Pt,a=new Pt;function o(c){let h=0,u=0,d=0,f=0,m=0,y=0,g=0,p=0,x=0,w=0,b=0,S=0,v=0,_=0,M=0,T=0;c.sort(lv);for(let L=0,U=c.length;L<U;L++){let D=c[L],F=D.color,V=D.intensity,N=D.distance,k=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===hs?k=D.shadow.map.texture:k=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)h+=F.r*V,u+=F.g*V,d+=F.b*V;else if(D.isSunLight){let W=t.get(D);if(W.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let H=D.shadow,Z=e.get(D);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize.copy(H.mapSize).multiply(H.getFrameExtents()),n.sunShadow[m]=Z,n.sunShadowMap[m]=k;let lt=H.getViewportCount();for(let rt=0;rt<lt;rt++)n.sunShadowMatrix[y+rt]=H.getMatrix(rt),n.sunShadowCascade[y+rt]=H._cascadeData[rt];y+=lt,m++}n.sun[f]=W,f++}else if(D.isDirectionalLight){let W=t.get(D);if(W.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let H=D.shadow,Z=e.get(D);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize=H.mapSize,n.directionalShadow[g]=Z,n.directionalShadowMap[g]=k,n.directionalShadowMatrix[g]=D.shadow.matrix,S++}n.directional[g]=W,g++}else if(D.isSpotLight){let W=t.get(D);W.position.setFromMatrixPosition(D.matrixWorld),W.color.copy(F).multiplyScalar(V),W.distance=N,W.coneCos=Math.cos(D.angle),W.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),W.decay=D.decay,n.spot[x]=W;let H=D.shadow;if(D.map&&(n.spotLightMap[M]=D.map,M++,H.updateMatrices(D),D.castShadow&&T++),n.spotLightMatrix[x]=H.matrix,D.castShadow){let Z=e.get(D);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize=H.mapSize,n.spotShadow[x]=Z,n.spotShadowMap[x]=k,_++}x++}else if(D.isRectAreaLight){let W=t.get(D);W.color.copy(F).multiplyScalar(V),W.halfWidth.set(D.width*.5,0,0),W.halfHeight.set(0,D.height*.5,0),n.rectArea[w]=W,w++}else if(D.isPointLight){let W=t.get(D);if(W.color.copy(D.color).multiplyScalar(D.intensity),W.distance=D.distance,W.decay=D.decay,D.castShadow){let H=D.shadow,Z=e.get(D);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize=H.mapSize,Z.shadowCameraNear=H.camera.near,Z.shadowCameraFar=H.camera.far,n.pointShadow[p]=Z,n.pointShadowMap[p]=k,n.pointShadowMatrix[p]=D.shadow.matrix,v++}n.point[p]=W,p++}else if(D.isHemisphereLight){let W=t.get(D);W.skyColor.copy(D.color).multiplyScalar(V),W.groundColor.copy(D.groundColor).multiplyScalar(V),n.hemi[b]=W,b++}}w>0&&(r.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=bt.LTC_FLOAT_1,n.rectAreaLTC2=bt.LTC_FLOAT_2):(n.rectAreaLTC1=bt.LTC_HALF_1,n.rectAreaLTC2=bt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let R=n.hash;(R.sunLength!==f||R.directionalLength!==g||R.pointLength!==p||R.spotLength!==x||R.rectAreaLength!==w||R.hemiLength!==b||R.numSunShadows!==m||R.numDirectionalShadows!==S||R.numPointShadows!==v||R.numSpotShadows!==_||R.numSpotMaps!==M)&&(n.sun.length=f,n.directional.length=g,n.spot.length=x,n.rectArea.length=w,n.point.length=p,n.hemi.length=b,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.directionalShadowMatrix.length=S,n.pointShadow.length=v,n.pointShadowMap.length=v,n.pointShadowMatrix.length=v,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+M-T,n.spotLightMap.length=M,n.numSpotLightShadowsWithMaps=T,R.sunLength=f,R.directionalLength=g,R.pointLength=p,R.spotLength=x,R.rectAreaLength=w,R.hemiLength=b,R.numSunShadows=m,R.numDirectionalShadows=S,R.numPointShadows=v,R.numSpotShadows=_,R.numSpotMaps=M,n.version=ov++)}function l(c,h){let u=0,d=0,f=0,m=0,y=0,g=0,p=h.matrixWorldInverse;for(let x=0,w=c.length;x<w;x++){let b=c[x];if(b.isSunLight){let S=n.sun[u];S.direction.setFromMatrixPosition(b.matrixWorld),S.direction.transformDirection(p),u++}else if(b.isDirectionalLight){let S=n.directional[d];S.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(p),d++}else if(b.isSpotLight){let S=n.spot[m];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(p),S.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(p),m++}else if(b.isRectAreaLight){let S=n.rectArea[y];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(p),a.identity(),s.copy(b.matrixWorld),s.premultiply(p),a.extractRotation(s),S.halfWidth.set(b.width*.5,0,0),S.halfHeight.set(0,b.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),y++}else if(b.isPointLight){let S=n.point[f];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(p),f++}else if(b.isHemisphereLight){let S=n.hemi[g];S.direction.setFromMatrixPosition(b.matrixWorld),S.direction.transformDirection(p),g++}}}return{setup:o,setupView:l,state:n}}function ip(r){let t=new cv(r),e=[],n=[],i=[];function s(u){h.camera=u,e.length=0,n.length=0,i.length=0}function a(u){u.isLightProbeGrid?i.push(u):e.push(u)}function o(u){n.push(u)}function l(){t.setup(e),i.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function hv(r){let t=new WeakMap;function e(i,s=0){let a=t.get(i),o;return a===void 0?(o=new ip(r),t.set(i,[o])):s>=a.length?(o=new ip(r),a.push(o)):o=a[s],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var uv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,dv=`uniform sampler2D shadow_pass;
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
}`,fv=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],pv=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],sp=new Pt,fo=new P,Vu=new P;function mv(r,t,e){let n=new gi,i=new ft,s=new ft,a=new ie,o=new Il,l=new Pl,c={},h=e.maxTextureSize,u={[Xn]:tn,[tn]:Xn,[Pe]:Pe},d=new vn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ft},radius:{value:4}},vertexShader:uv,fragmentShader:dv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new jt;m.setAttribute("position",new Zt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Yt(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ks;let p=this.type;this.render=function(v,_,M){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||v.length===0)return;this.type===Z0&&(Ct("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ks);let T=r.getRenderTarget(),R=r.getActiveCubeFace(),L=r.getActiveMipmapLevel(),U=r.state;U.setBlending(zs),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let D=p!==this.type;D&&_.traverse(function(F){F.material&&(Array.isArray(F.material)?F.material.forEach(V=>V.needsUpdate=!0):F.material.needsUpdate=!0)});for(let F=0,V=v.length;F<V;F++){let N=v[F],k=N.shadow;if(k===void 0){Ct("WebGLShadowMap:",N,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;i.copy(k.mapSize);let W=k.getFrameExtents();i.multiply(W),s.copy(k.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(s.x=Math.floor(h/W.x),i.x=s.x*W.x,k.mapSize.x=s.x),i.y>h&&(s.y=Math.floor(h/W.y),i.y=s.y*W.y,k.mapSize.y=s.y));let H=r.state.buffers.depth.getReversed();if(k.camera._reversedDepth=H,k.map===null||D===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===Or){if(N.isPointLight){Ct("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new xn(i.x,i.y,{format:hs,type:en,minFilter:Ae,magFilter:Ae,generateMipmaps:!1}),k.map.texture.name=N.name+".shadowMap",k.map.depthTexture=new ni(i.x,i.y,Je),k.map.depthTexture.name=N.name+".shadowMapDepth",k.map.depthTexture.format=mi,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=Se,k.map.depthTexture.magFilter=Se}else N.isPointLight?(k.map=new mo(i.x),k.map.depthTexture=new Ba(i.x,ri)):(k.map=new xn(i.x,i.y),k.map.depthTexture=new ni(i.x,i.y,ri)),k.map.depthTexture.name=N.name+".shadowMap",k.map.depthTexture.format=mi,this.type===ks?(k.map.depthTexture.compareFunction=H?Su:wu,k.map.depthTexture.minFilter=Ae,k.map.depthTexture.magFilter=Ae):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=Se,k.map.depthTexture.magFilter=Se);k.camera.updateProjectionMatrix()}k.map.isWebGLCubeRenderTarget!==!0&&(k.map.width!==i.x||k.map.height!==i.y)&&k.map.setSize(i.x,i.y);let Z=k.map.isWebGLCubeRenderTarget?6:k.getViewportCount();N.isPointLight!==!0&&k.updateMatrices(N,M);let lt=(k.camera.layers.mask&4294967294)!==0?k.camera.layers:M.layers;for(let rt=0;rt<Z;rt++){let Et=k.getCamera(rt);if(N.isPointLight){let Y=k.camera,ut=k.matrix,_t=N.distance||Y.far;_t!==Y.far&&(Y.far=_t,Y.updateProjectionMatrix()),fo.setFromMatrixPosition(N.matrixWorld),Y.position.copy(fo),Vu.copy(Y.position),Vu.add(fv[rt]),Y.up.copy(pv[rt]),Y.lookAt(Vu),Y.updateMatrixWorld(),ut.makeTranslation(-fo.x,-fo.y,-fo.z),sp.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),k._frustum.setFromProjectionMatrix(sp,Y.coordinateSystem,Y.reversedDepth)}if(k.map.isWebGLCubeRenderTarget)r.setRenderTarget(k.map,rt),r.clear();else{rt===0&&(r.setRenderTarget(k.map),r.clear());let Y=k.getViewport(rt);a.set(s.x*Y.x,s.y*Y.y,s.x*Y.z,s.y*Y.w),U.viewport(a)}n=k.getFrustum(rt),b(_,M,Et,N,lt,this.type)}k.isPointLightShadow!==!0&&this.type===Or&&x(k,M),k.needsUpdate=!1}p=this.type,g.needsUpdate=!1,r.setRenderTarget(T,R,L)};function x(v,_){let M=t.update(y);d.defines.VSM_SAMPLES!==v.blurSamples&&(d.defines.VSM_SAMPLES=v.blurSamples,f.defines.VSM_SAMPLES=v.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),v.mapPass===null?v.mapPass=new xn(i.x,i.y,{format:hs,type:en}):(v.mapPass.width!==v.map.width||v.mapPass.height!==v.map.height)&&v.mapPass.setSize(v.map.width,v.map.height),d.uniforms.shadow_pass.value=v.map.depthTexture,d.uniforms.resolution.value.set(v.map.width,v.map.height),d.uniforms.radius.value=v.radius,r.setRenderTarget(v.mapPass),r.clear(),r.renderBufferDirect(_,null,M,d,y,null),f.uniforms.shadow_pass.value=v.mapPass.texture,f.uniforms.resolution.value.set(v.map.width,v.map.height),f.uniforms.radius.value=v.radius,r.setRenderTarget(v.map),r.clear(),r.renderBufferDirect(_,null,M,f,y,null)}function w(v,_,M,T){let R=null,L=M.isPointLight===!0?v.customDistanceMaterial:v.customDepthMaterial;if(L!==void 0)R=L;else if(R=M.isPointLight===!0?l:o,r.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let U=R.uuid,D=_.uuid,F=c[U];F===void 0&&(F={},c[U]=F);let V=F[D];V===void 0&&(V=R.clone(),F[D]=V,_.addEventListener("dispose",S)),R=V}if(R.visible=_.visible,R.wireframe=_.wireframe,T===Or?R.side=_.shadowSide!==null?_.shadowSide:_.side:R.side=_.shadowSide!==null?_.shadowSide:u[_.side],R.alphaMap=_.alphaMap,R.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,R.map=_.map,R.clipShadows=_.clipShadows,R.clippingPlanes=_.clippingPlanes,R.clipIntersection=_.clipIntersection,R.displacementMap=_.displacementMap,R.displacementScale=_.displacementScale,R.displacementBias=_.displacementBias,R.wireframeLinewidth=_.wireframeLinewidth,R.linewidth=_.linewidth,M.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let U=r.properties.get(R);U.light=M}return R}function b(v,_,M,T,R,L){if(v.visible===!1)return;if(v.layers.test(R)&&(v.isMesh||v.isLine||v.isPoints)&&(v.castShadow||v.receiveShadow&&L===Or)&&(!v.frustumCulled||v.intersectsFrustum(n))){v.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,v.matrixWorld);let F=t.update(v),V=v.material;if(Array.isArray(V)){let N=F.groups;for(let k=0,W=N.length;k<W;k++){let H=N[k],Z=V[H.materialIndex];if(Z&&Z.visible){let lt=w(v,Z,T,L);v.onBeforeShadow(r,v,_,M,F,lt,H),r.renderBufferDirect(M,null,F,lt,v,H),v.onAfterShadow(r,v,_,M,F,lt,H)}}}else if(V.visible){let N=w(v,V,T,L);v.onBeforeShadow(r,v,_,M,F,N,null),r.renderBufferDirect(M,null,F,N,v,null),v.onAfterShadow(r,v,_,M,F,N,null)}}let D=v.children;for(let F=0,V=D.length;F<V;F++)b(D[F],_,M,T,R,L)}function S(v){v.target.removeEventListener("dispose",S);for(let M in c){let T=c[M],R=v.target.uuid;R in T&&(T[R].dispose(),delete T[R])}}}function gv(r,t){function e(){let C=!1,O=new ie,$=null,tt=new ie(0,0,0,0);return{setMask:function(it){$!==it&&!C&&(r.colorMask(it,it,it,it),$=it)},setLocked:function(it){C=it},setClear:function(it,ht,ct,et,Ft){Ft===!0&&(it*=et,ht*=et,ct*=et),O.set(it,ht,ct,et),tt.equals(O)===!1&&(r.clearColor(it,ht,ct,et),tt.copy(O))},reset:function(){C=!1,$=null,tt.set(-1,0,0,0)}}}function n(){let C=!1,O=!1,$=null,tt=null,it=null;return{setReversed:function(ht){if(O!==ht){let ct=t.get("EXT_clip_control");ht?ct.clipControlEXT(ct.LOWER_LEFT_EXT,ct.ZERO_TO_ONE_EXT):ct.clipControlEXT(ct.LOWER_LEFT_EXT,ct.NEGATIVE_ONE_TO_ONE_EXT),O=ht;let et=it;it=null,this.setClear(et)}},getReversed:function(){return O},setTest:function(ht){ht?xt(r.DEPTH_TEST):Xt(r.DEPTH_TEST)},setMask:function(ht){$!==ht&&!C&&(r.depthMask(ht),$=ht)},setFunc:function(ht){if(O&&(ht=Nf[ht]),tt!==ht){switch(ht){case cl:r.depthFunc(r.NEVER);break;case hl:r.depthFunc(r.ALWAYS);break;case ul:r.depthFunc(r.LESS);break;case vr:r.depthFunc(r.LEQUAL);break;case dl:r.depthFunc(r.EQUAL);break;case fl:r.depthFunc(r.GEQUAL);break;case pl:r.depthFunc(r.GREATER);break;case ml:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}tt=ht}},setLocked:function(ht){C=ht},setClear:function(ht){it!==ht&&(it=ht,O&&(ht=1-ht),r.clearDepth(ht))},reset:function(){C=!1,$=null,tt=null,it=null,O=!1}}}function i(){let C=!1,O=null,$=null,tt=null,it=null,ht=null,ct=null,et=null,Ft=null;return{setTest:function(gt){C||(gt?xt(r.STENCIL_TEST):Xt(r.STENCIL_TEST))},setMask:function(gt){O!==gt&&!C&&(r.stencilMask(gt),O=gt)},setFunc:function(gt,ot,Bt){($!==gt||tt!==ot||it!==Bt)&&(r.stencilFunc(gt,ot,Bt),$=gt,tt=ot,it=Bt)},setOp:function(gt,ot,Bt){(ht!==gt||ct!==ot||et!==Bt)&&(r.stencilOp(gt,ot,Bt),ht=gt,ct=ot,et=Bt)},setLocked:function(gt){C=gt},setClear:function(gt){Ft!==gt&&(r.clearStencil(gt),Ft=gt)},reset:function(){C=!1,O=null,$=null,tt=null,it=null,ht=null,ct=null,et=null,Ft=null}}}let s=new e,a=new n,o=new i,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,m=[],y=null,g=!1,p=null,x=null,w=null,b=null,S=null,v=null,_=null,M=new Mt(0,0,0),T=0,R=!1,L=null,U=null,D=null,F=null,V=null,N=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,W=0,H=r.getParameter(r.VERSION);H.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(H)[1]),k=W>=1):H.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),k=W>=2);let Z=null,lt={},rt=r.getParameter(r.SCISSOR_BOX),Et=r.getParameter(r.VIEWPORT),Y=new ie().fromArray(rt),ut=new ie().fromArray(Et);function _t(C,O,$,tt){let it=new Uint8Array(4),ht=r.createTexture();r.bindTexture(C,ht),r.texParameteri(C,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(C,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let ct=0;ct<$;ct++)C===r.TEXTURE_3D||C===r.TEXTURE_2D_ARRAY?r.texImage3D(O,0,r.RGBA,1,1,tt,0,r.RGBA,r.UNSIGNED_BYTE,it):r.texImage2D(O+ct,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,it);return ht}let Nt={};Nt[r.TEXTURE_2D]=_t(r.TEXTURE_2D,r.TEXTURE_2D,1),Nt[r.TEXTURE_CUBE_MAP]=_t(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),Nt[r.TEXTURE_2D_ARRAY]=_t(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),Nt[r.TEXTURE_3D]=_t(r.TEXTURE_3D,r.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),xt(r.DEPTH_TEST),a.setFunc(vr),be(!1),Ye(su),xt(r.CULL_FACE),Ee(zs);function xt(C){h[C]!==!0&&(r.enable(C),h[C]=!0)}function Xt(C){h[C]!==!1&&(r.disable(C),h[C]=!1)}function Re(C,O){return C===r.FRAMEBUFFER?d[r.DRAW_FRAMEBUFFER]===O&&d[r.READ_FRAMEBUFFER]===O?!1:(r.bindFramebuffer(r.FRAMEBUFFER,O),d[r.DRAW_FRAMEBUFFER]=O,d[r.READ_FRAMEBUFFER]=O,!0):d[C]===O?!1:(r.bindFramebuffer(C,O),d[C]=O,!0)}function Dt(C){return C===r.FRAMEBUFFER&&(C=r.DRAW_FRAMEBUFFER),d[C]||null}function re(C,O){let $=m,tt=!1;if(C){$=f.get(O),$===void 0&&($=[],f.set(O,$));let it=C.textures;if($.length!==it.length||$[0]!==r.COLOR_ATTACHMENT0){for(let ht=0,ct=it.length;ht<ct;ht++)$[ht]=r.COLOR_ATTACHMENT0+ht;$.length=it.length,tt=!0}}else $[0]!==r.BACK&&($[0]=r.BACK,tt=!0);tt&&r.drawBuffers($)}function _e(C){return y!==C?(r.useProgram(C),y=C,!0):!1}let ee={[Hs]:r.FUNC_ADD,[$0]:r.FUNC_SUBTRACT,[j0]:r.FUNC_REVERSE_SUBTRACT};ee[Q0]=r.MIN,ee[tf]=r.MAX;let He={[ef]:r.ZERO,[nf]:r.ONE,[sf]:r.SRC_COLOR,[ou]:r.SRC_ALPHA,[hf]:r.SRC_ALPHA_SATURATE,[lf]:r.DST_COLOR,[af]:r.DST_ALPHA,[rf]:r.ONE_MINUS_SRC_COLOR,[lu]:r.ONE_MINUS_SRC_ALPHA,[cf]:r.ONE_MINUS_DST_COLOR,[of]:r.ONE_MINUS_DST_ALPHA,[uf]:r.CONSTANT_COLOR,[df]:r.ONE_MINUS_CONSTANT_COLOR,[ff]:r.CONSTANT_ALPHA,[pf]:r.ONE_MINUS_CONSTANT_ALPHA};function Ee(C,O,$,tt,it,ht,ct,et,Ft,gt){if(C===zs){g===!0&&(Xt(r.BLEND),g=!1);return}if(g===!1&&(xt(r.BLEND),g=!0),C!==J0){if(C!==p||gt!==R){if((x!==Hs||S!==Hs)&&(r.blendEquation(r.FUNC_ADD),x=Hs,S=Hs),gt)switch(C){case Br:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Qa:r.blendFunc(r.ONE,r.ONE);break;case ru:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case au:r.blendFuncSeparate(r.DST_COLOR,r.ONE_MINUS_SRC_ALPHA,r.ZERO,r.ONE);break;default:zt("WebGLState: Invalid blending: ",C);break}else switch(C){case Br:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Qa:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE,r.ONE,r.ONE);break;case ru:zt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case au:zt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:zt("WebGLState: Invalid blending: ",C);break}w=null,b=null,v=null,_=null,M.set(0,0,0),T=0,p=C,R=gt}return}it=it||O,ht=ht||$,ct=ct||tt,(O!==x||it!==S)&&(r.blendEquationSeparate(ee[O],ee[it]),x=O,S=it),($!==w||tt!==b||ht!==v||ct!==_)&&(r.blendFuncSeparate(He[$],He[tt],He[ht],He[ct]),w=$,b=tt,v=ht,_=ct),(et.equals(M)===!1||Ft!==T)&&(r.blendColor(et.r,et.g,et.b,Ft),M.copy(et),T=Ft),p=C,R=!1}function Sn(C,O){C.side===Pe?Xt(r.CULL_FACE):xt(r.CULL_FACE);let $=C.side===tn;O&&($=!$),be($),C.blending===Br&&C.transparent===!1?Ee(zs):Ee(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),a.setFunc(C.depthFunc),a.setTest(C.depthTest),a.setMask(C.depthWrite),s.setMask(C.colorWrite);let tt=C.stencilWrite;o.setTest(tt),tt&&(o.setMask(C.stencilWriteMask),o.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),o.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),pn(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?xt(r.SAMPLE_ALPHA_TO_COVERAGE):Xt(r.SAMPLE_ALPHA_TO_COVERAGE)}function be(C){L!==C&&(C?r.frontFace(r.CW):r.frontFace(r.CCW),L=C)}function Ye(C){C!==Y0?(xt(r.CULL_FACE),C!==U&&(C===su?r.cullFace(r.BACK):C===K0?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):Xt(r.CULL_FACE),U=C}function Le(C){C!==D&&(k&&r.lineWidth(C),D=C)}function pn(C,O,$){C?(xt(r.POLYGON_OFFSET_FILL),(F!==O||V!==$)&&(F=O,V=$,a.getReversed()&&(O=-O,$=-$),r.polygonOffset(O,$))):Xt(r.POLYGON_OFFSET_FILL)}function En(C){C?xt(r.SCISSOR_TEST):Xt(r.SCISSOR_TEST)}function je(C){C===void 0&&(C=r.TEXTURE0+N-1),Z!==C&&(r.activeTexture(C),Z=C)}function z(C,O,$){$===void 0&&(Z===null?$=r.TEXTURE0+N-1:$=Z);let tt=lt[$];tt===void 0&&(tt={type:void 0,texture:void 0},lt[$]=tt),(tt.type!==C||tt.texture!==O)&&(Z!==$&&(r.activeTexture($),Z=$),r.bindTexture(C,O||Nt[C]),tt.type=C,tt.texture=O)}function mn(){let C=lt[Z];C!==void 0&&C.type!==void 0&&(r.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function xe(){try{r.compressedTexImage2D(...arguments)}catch(C){zt("WebGLState:",C)}}function ue(){try{r.compressedTexImage3D(...arguments)}catch(C){zt("WebGLState:",C)}}function pt(){try{r.texSubImage2D(...arguments)}catch(C){zt("WebGLState:",C)}}function De(){try{r.texSubImage3D(...arguments)}catch(C){zt("WebGLState:",C)}}function kt(){try{r.compressedTexSubImage2D(...arguments)}catch(C){zt("WebGLState:",C)}}function Ht(){try{r.compressedTexSubImage3D(...arguments)}catch(C){zt("WebGLState:",C)}}function I(){try{r.texStorage2D(...arguments)}catch(C){zt("WebGLState:",C)}}function E(){try{r.texStorage3D(...arguments)}catch(C){zt("WebGLState:",C)}}function X(){try{r.texImage2D(...arguments)}catch(C){zt("WebGLState:",C)}}function st(){try{r.texImage3D(...arguments)}catch(C){zt("WebGLState:",C)}}function nt(C){return u[C]!==void 0?u[C]:r.getParameter(C)}function dt(C,O){u[C]!==O&&(r.pixelStorei(C,O),u[C]=O)}function mt(C){Y.equals(C)===!1&&(r.scissor(C.x,C.y,C.z,C.w),Y.copy(C))}function j(C){ut.equals(C)===!1&&(r.viewport(C.x,C.y,C.z,C.w),ut.copy(C))}function Q(C,O){let $=c.get(O);$===void 0&&($=new WeakMap,c.set(O,$));let tt=$.get(C);tt===void 0&&(tt=r.getUniformBlockIndex(O,C.name),r.uniformBlockBinding(O,tt,tt),$.set(C,tt))}function at(C,O,$){let it=c.get(O).get(C);l[it]!==$&&(r.bindBufferBase(r.UNIFORM_BUFFER,it,$),l[it]=$)}function G(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),a.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),r.pixelStorei(r.PACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.BROWSER_DEFAULT_WEBGL),r.pixelStorei(r.PACK_ROW_LENGTH,0),r.pixelStorei(r.PACK_SKIP_PIXELS,0),r.pixelStorei(r.PACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_ROW_LENGTH,0),r.pixelStorei(r.UNPACK_IMAGE_HEIGHT,0),r.pixelStorei(r.UNPACK_SKIP_PIXELS,0),r.pixelStorei(r.UNPACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_SKIP_IMAGES,0),h={},u={},Z=null,lt={},d={},l={},f=new WeakMap,m=[],y=null,g=!1,p=null,x=null,w=null,b=null,S=null,v=null,_=null,M=new Mt(0,0,0),T=0,R=!1,L=null,U=null,D=null,F=null,V=null,Y.set(0,0,r.canvas.width,r.canvas.height),ut.set(0,0,r.canvas.width,r.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:xt,disable:Xt,bindFramebuffer:Re,getBoundFramebuffer:Dt,drawBuffers:re,useProgram:_e,setBlending:Ee,setMaterial:Sn,setFlipSided:be,setCullFace:Ye,setLineWidth:Le,setPolygonOffset:pn,setScissorTest:En,activeTexture:je,bindTexture:z,unbindTexture:mn,compressedTexImage2D:xe,compressedTexImage3D:ue,texImage2D:X,texImage3D:st,pixelStorei:dt,getParameter:nt,updateUBOMapping:Q,uniformBlockBinding:at,texStorage2D:I,texStorage3D:E,texSubImage2D:pt,texSubImage3D:De,compressedTexSubImage2D:kt,compressedTexSubImage3D:Ht,scissor:mt,viewport:j,reset:G}}function _v(r,t,e,n,i,s,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ft,h=new WeakMap,u=new Set,d,f=new WeakMap,m=new Set,y=new FinalizationRegistry(I=>m.delete(I)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(I,E){return g?new OffscreenCanvas(I,E):br("canvas")}function x(I,E,X){let st=1,nt=Ht(I);if((nt.width>X||nt.height>X)&&(st=X/Math.max(nt.width,nt.height)),st<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let dt=Math.floor(st*nt.width),mt=Math.floor(st*nt.height);d===void 0&&(d=p(dt,mt));let j=E?p(dt,mt):d;return j.width=dt,j.height=mt,j.getContext("2d").drawImage(I,0,0,dt,mt),Ct("WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+dt+"x"+mt+")."),j}else return"data"in I&&Ct("WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),I;return I}function w(I){return I.type===Je&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:I.generateMipmaps}function b(I){r.generateMipmap(I)}function S(I){return I.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?r.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function v(I,E,X,st,nt,dt=!1){if(I!==null){if(r[I]!==void 0)return r[I];Ct("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let mt;st&&(mt=t.get("EXT_texture_norm16"),mt||Ct("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=E;if(E===r.RED&&(X===r.FLOAT&&(j=r.R32F),X===r.HALF_FLOAT&&(j=r.R16F),X===r.UNSIGNED_BYTE&&(j=r.R8),X===r.UNSIGNED_SHORT&&mt&&(j=mt.R16_EXT),X===r.SHORT&&mt&&(j=mt.R16_SNORM_EXT)),E===r.RED_INTEGER&&(X===r.UNSIGNED_BYTE&&(j=r.R8UI),X===r.UNSIGNED_SHORT&&(j=r.R16UI),X===r.UNSIGNED_INT&&(j=r.R32UI),X===r.BYTE&&(j=r.R8I),X===r.SHORT&&(j=r.R16I),X===r.INT&&(j=r.R32I)),E===r.RG&&(X===r.FLOAT&&(j=r.RG32F),X===r.HALF_FLOAT&&(j=r.RG16F),X===r.UNSIGNED_BYTE&&(j=r.RG8),X===r.UNSIGNED_SHORT&&mt&&(j=mt.RG16_EXT),X===r.SHORT&&mt&&(j=mt.RG16_SNORM_EXT)),E===r.RG_INTEGER&&(X===r.UNSIGNED_BYTE&&(j=r.RG8UI),X===r.UNSIGNED_SHORT&&(j=r.RG16UI),X===r.UNSIGNED_INT&&(j=r.RG32UI),X===r.BYTE&&(j=r.RG8I),X===r.SHORT&&(j=r.RG16I),X===r.INT&&(j=r.RG32I)),E===r.RGB_INTEGER&&(X===r.UNSIGNED_BYTE&&(j=r.RGB8UI),X===r.UNSIGNED_SHORT&&(j=r.RGB16UI),X===r.UNSIGNED_INT&&(j=r.RGB32UI),X===r.BYTE&&(j=r.RGB8I),X===r.SHORT&&(j=r.RGB16I),X===r.INT&&(j=r.RGB32I)),E===r.RGBA_INTEGER&&(X===r.UNSIGNED_BYTE&&(j=r.RGBA8UI),X===r.UNSIGNED_SHORT&&(j=r.RGBA16UI),X===r.UNSIGNED_INT&&(j=r.RGBA32UI),X===r.BYTE&&(j=r.RGBA8I),X===r.SHORT&&(j=r.RGBA16I),X===r.INT&&(j=r.RGBA32I)),E===r.RGB&&(X===r.UNSIGNED_SHORT&&mt&&(j=mt.RGB16_EXT),X===r.SHORT&&mt&&(j=mt.RGB16_SNORM_EXT),X===r.UNSIGNED_INT_5_9_9_9_REV&&(j=r.RGB9_E5),X===r.UNSIGNED_INT_10F_11F_11F_REV&&(j=r.R11F_G11F_B10F)),E===r.RGBA){let Q=dt?Ra:Jt.getTransfer(nt);X===r.FLOAT&&(j=r.RGBA32F),X===r.HALF_FLOAT&&(j=r.RGBA16F),X===r.UNSIGNED_BYTE&&(j=Q===me?r.SRGB8_ALPHA8:r.RGBA8),X===r.UNSIGNED_SHORT&&mt&&(j=mt.RGBA16_EXT),X===r.SHORT&&mt&&(j=mt.RGBA16_SNORM_EXT),X===r.UNSIGNED_SHORT_4_4_4_4&&(j=r.RGBA4),X===r.UNSIGNED_SHORT_5_5_5_1&&(j=r.RGB5_A1)}return(j===r.R16F||j===r.R32F||j===r.RG16F||j===r.RG32F||j===r.RGBA16F||j===r.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function _(I,E){let X;return I?E===null||E===ri||E===Gs?X=r.DEPTH24_STENCIL8:E===Je?X=r.DEPTH32F_STENCIL8:E===zr&&(X=r.DEPTH24_STENCIL8,Ct("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===ri||E===Gs?X=r.DEPTH_COMPONENT24:E===Je?X=r.DEPTH_COMPONENT32F:E===zr&&(X=r.DEPTH_COMPONENT16),X}function M(I,E){return w(I)===!0||I.isFramebufferTexture&&I.minFilter!==Se&&I.minFilter!==Ae?Math.log2(Math.max(E.width,E.height))+1:I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?E.mipmaps.length:1}function T(I){let E=new WeakRef(I);n.get(I).__ref=E,m.add(E),y.register(I,E,E)}function R(I){let E=n.get(I).__ref;E!==void 0&&(m.delete(E),y.unregister(E))}function L(I){D(I.target)}function U(I){F(I.target)}function D(I){I.removeEventListener("dispose",L),R(I),N(I),I.isVideoTexture&&h.delete(I),I.isHTMLTexture&&u.delete(I)}function F(I){I.removeEventListener("dispose",U),R(I),W(I)}function V(){for(let I of m){let E=I.deref();E!==void 0&&(E.isRenderTarget===!0?F(E):D(E))}m.clear(),u.clear()}function N(I){let E=n.get(I);if(E.__webglInit===void 0)return;let X=I.source,st=f.get(X);if(st){let nt=st[E.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&k(I),Object.keys(st).length===0&&f.delete(X)}n.remove(I)}function k(I){let E=n.get(I);r.deleteTexture(E.__webglTexture);let X=I.source,st=f.get(X);delete st[E.__cacheKey],a.memory.textures--}function W(I){let E=n.get(I);E.__depthDisposeCallback&&E.__depthDisposeCallback();let X=I.depthTexture;if(X&&X.renderTarget===I&&D(X),I.isWebGLCubeRenderTarget)for(let nt=0;nt<6;nt++){if(Array.isArray(E.__webglFramebuffer[nt]))for(let dt=0;dt<E.__webglFramebuffer[nt].length;dt++)r.deleteFramebuffer(E.__webglFramebuffer[nt][dt]);else r.deleteFramebuffer(E.__webglFramebuffer[nt]);E.__webglDepthbuffer&&r.deleteRenderbuffer(E.__webglDepthbuffer[nt])}else{if(Array.isArray(E.__webglFramebuffer))for(let nt=0;nt<E.__webglFramebuffer.length;nt++)r.deleteFramebuffer(E.__webglFramebuffer[nt]);else r.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&r.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&r.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let nt=0;nt<E.__webglColorRenderbuffer.length;nt++)E.__webglColorRenderbuffer[nt]&&r.deleteRenderbuffer(E.__webglColorRenderbuffer[nt]);E.__webglDepthRenderbuffer&&r.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let st=I.textures;for(let nt=0,dt=st.length;nt<dt;nt++){let mt=n.get(st[nt]);mt.__webglTexture&&(r.deleteTexture(mt.__webglTexture),a.memory.textures--),n.remove(st[nt])}n.remove(I)}let H=0;function Z(){H=0}function lt(){return H}function rt(I){H=I}function Et(){let I=H;return I>=i.maxTextures&&Ct("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+i.maxTextures),H+=1,I}function Y(I){let E=[];return E.push(I.wrapS),E.push(I.wrapT),E.push(I.wrapR||0),E.push(I.magFilter),E.push(I.minFilter),E.push(I.anisotropy),E.push(I.internalFormat),E.push(I.format),E.push(I.type),E.push(I.generateMipmaps),E.push(I.mipmapsAutoUpdate),E.push(I.premultiplyAlpha),E.push(I.flipY),E.push(I.unpackAlignment),E.push(I.colorSpace),E.join()}function ut(I,E){let X=n.get(I);if(I.isVideoTexture&&De(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&X.__version!==I.version){let st=I.image;if(st===null)Ct("WebGLRenderer: Texture marked for update but no image data found.");else if(st.complete===!1)Ct("WebGLRenderer: Texture marked for update but image is incomplete");else{Ee(X,I,E);return}}else I.isExternalTexture&&(X.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(r.TEXTURE_2D,X.__webglTexture,r.TEXTURE0+E)}function _t(I,E){let X=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&X.__version!==I.version){Ee(X,I,E);return}else I.isExternalTexture&&(X.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(r.TEXTURE_2D_ARRAY,X.__webglTexture,r.TEXTURE0+E)}function Nt(I,E){let X=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&X.__version!==I.version){Ee(X,I,E);return}e.bindTexture(r.TEXTURE_3D,X.__webglTexture,r.TEXTURE0+E)}function xt(I,E){let X=n.get(I);if(I.version>0&&X.__version!==I.version){Sn(X,I,E);return}e.bindTexture(r.TEXTURE_CUBE_MAP,X.__webglTexture,r.TEXTURE0+E)}let Xt={[zn]:r.REPEAT,[cn]:r.CLAMP_TO_EDGE,[Qi]:r.MIRRORED_REPEAT},Re={[Se]:r.NEAREST,[kr]:r.NEAREST_MIPMAP_NEAREST,[no]:r.NEAREST_MIPMAP_LINEAR,[Ae]:r.LINEAR,[Vl]:r.LINEAR_MIPMAP_NEAREST,[si]:r.LINEAR_MIPMAP_LINEAR},Dt={[Ef]:r.NEVER,[Eu]:r.ALWAYS,[Tf]:r.LESS,[wu]:r.LEQUAL,[Af]:r.EQUAL,[Su]:r.GEQUAL,[Rf]:r.GREATER,[Cf]:r.NOTEQUAL};function re(I,E){let X=E.magFilter,st=E.minFilter;if(E.type===Je&&E.format!==mi&&E.format!==vi&&t.has("OES_texture_float_linear")===!1&&((X!==Se||st!==Se&&st!==kr)&&kn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),X=Se,st=st!==Se&&st!==Ae&&E.mipmaps.length>0?kr:Se),r.texParameteri(I,r.TEXTURE_WRAP_S,Xt[E.wrapS]),r.texParameteri(I,r.TEXTURE_WRAP_T,Xt[E.wrapT]),(I===r.TEXTURE_3D||I===r.TEXTURE_2D_ARRAY)&&r.texParameteri(I,r.TEXTURE_WRAP_R,Xt[E.wrapR]),r.texParameteri(I,r.TEXTURE_MAG_FILTER,Re[X]),r.texParameteri(I,r.TEXTURE_MIN_FILTER,Re[st]),E.compareFunction&&(r.texParameteri(I,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(I,r.TEXTURE_COMPARE_FUNC,Dt[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===Se||E.minFilter!==no&&E.minFilter!==si||E.type===Je&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let nt=t.get("EXT_texture_filter_anisotropic");r.texParameterf(I,nt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,i.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function _e(I,E){let X=!1;I.__webglInit===void 0&&(I.__webglInit=!0,E.addEventListener("dispose",L),T(E));let st=E.source,nt=f.get(st);nt===void 0&&(nt={},f.set(st,nt));let dt=Y(E);if(dt!==I.__cacheKey){nt[dt]===void 0&&(nt[dt]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,X=!0),nt[dt].usedTimes++;let mt=nt[I.__cacheKey];mt!==void 0&&(nt[I.__cacheKey].usedTimes--,mt.usedTimes===0&&k(E)),I.__cacheKey=dt,I.__webglTexture=nt[dt].texture}return X}function ee(I,E,X){return Math.floor(Math.floor(I/X)/E)}function He(I,E,X,st){let dt=I.updateRanges;if(dt.length===0)e.texSubImage2D(r.TEXTURE_2D,0,0,0,E.width,E.height,X,st,E.data);else{dt.sort((G,C)=>G.start-C.start);let mt=0;for(let G=1;G<dt.length;G++){let C=dt[mt],O=dt[G],$=C.start+C.count,tt=ee(O.start,E.width,4),it=ee(C.start,E.width,4);O.start<=$+1&&tt===it&&ee(O.start+O.count-1,E.width,4)===tt?C.count=Math.max(C.count,O.start+O.count-C.start):(++mt,dt[mt]=O)}dt.length=mt+1;let j=e.getParameter(r.UNPACK_ROW_LENGTH),Q=e.getParameter(r.UNPACK_SKIP_PIXELS),at=e.getParameter(r.UNPACK_SKIP_ROWS);e.pixelStorei(r.UNPACK_ROW_LENGTH,E.width);for(let G=0,C=dt.length;G<C;G++){let O=dt[G],$=Math.floor(O.start/4),tt=Math.ceil(O.count/4),it=$%E.width,ht=Math.floor($/E.width),ct=tt,et=1;e.pixelStorei(r.UNPACK_SKIP_PIXELS,it),e.pixelStorei(r.UNPACK_SKIP_ROWS,ht),e.texSubImage2D(r.TEXTURE_2D,0,it,ht,ct,et,X,st,E.data)}I.clearUpdateRanges(),e.pixelStorei(r.UNPACK_ROW_LENGTH,j),e.pixelStorei(r.UNPACK_SKIP_PIXELS,Q),e.pixelStorei(r.UNPACK_SKIP_ROWS,at)}}function Ee(I,E,X){let st=r.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(st=r.TEXTURE_2D_ARRAY),E.isData3DTexture&&(st=r.TEXTURE_3D);let nt=_e(I,E),dt=E.source;e.bindTexture(st,I.__webglTexture,r.TEXTURE0+X);let mt=n.get(dt);if(dt.version!==mt.__version||nt===!0){if(e.activeTexture(r.TEXTURE0+X),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let et=Jt.getPrimaries(Jt.workingColorSpace),Ft=E.colorSpace===ai?null:Jt.getPrimaries(E.colorSpace),gt=E.colorSpace===ai||et===Ft?r.NONE:r.BROWSER_DEFAULT_WEBGL;e.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,gt)}e.pixelStorei(r.UNPACK_ALIGNMENT,E.unpackAlignment);let Q=x(E.image,!1,i.maxTextureSize);Q=kt(E,Q);let at=s.convert(E.format,E.colorSpace),G=s.convert(E.type),C=v(E.internalFormat,at,G,E.normalized,E.colorSpace,E.isVideoTexture);re(st,E);let O,$=E.mipmaps,tt=E.isVideoTexture!==!0,it=mt.__version===void 0||nt===!0,ht=dt.dataReady,ct=M(E,Q);if(E.isDepthTexture)C=_(E.format===vi,E.type),it&&(tt?e.texStorage2D(r.TEXTURE_2D,1,C,Q.width,Q.height):e.texImage2D(r.TEXTURE_2D,0,C,Q.width,Q.height,0,at,G,null));else if(E.isDataTexture)if($.length>0){tt&&it&&e.texStorage2D(r.TEXTURE_2D,ct,C,$[0].width,$[0].height);for(let et=0,Ft=$.length;et<Ft;et++)O=$[et],tt?ht&&e.texSubImage2D(r.TEXTURE_2D,et,0,0,O.width,O.height,at,G,O.data):e.texImage2D(r.TEXTURE_2D,et,C,O.width,O.height,0,at,G,O.data);E.generateMipmaps=!1}else tt?(it&&e.texStorage2D(r.TEXTURE_2D,ct,C,Q.width,Q.height),ht&&He(E,Q,at,G)):e.texImage2D(r.TEXTURE_2D,0,C,Q.width,Q.height,0,at,G,Q.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){tt&&it&&e.texStorage3D(r.TEXTURE_2D_ARRAY,ct,C,$[0].width,$[0].height,Q.depth);for(let et=0,Ft=$.length;et<Ft;et++)if(O=$[et],E.format!==qn)if(at!==null)if(tt){if(ht)if(E.layerUpdates.size>0){let gt=Uu(O.width,O.height,E.format,E.type);for(let ot of E.layerUpdates){let Bt=O.data.subarray(ot*gt/O.data.BYTES_PER_ELEMENT,(ot+1)*gt/O.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,et,0,0,ot,O.width,O.height,1,at,Bt)}}else e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,et,0,0,0,O.width,O.height,Q.depth,at,O.data)}else e.compressedTexImage3D(r.TEXTURE_2D_ARRAY,et,C,O.width,O.height,Q.depth,0,O.data,0,0);else Ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else tt?ht&&e.texSubImage3D(r.TEXTURE_2D_ARRAY,et,0,0,0,O.width,O.height,Q.depth,at,G,O.data):e.texImage3D(r.TEXTURE_2D_ARRAY,et,C,O.width,O.height,Q.depth,0,at,G,O.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{tt&&it&&e.texStorage2D(r.TEXTURE_2D,ct,C,$[0].width,$[0].height);for(let et=0,Ft=$.length;et<Ft;et++)O=$[et],E.format!==qn?at!==null?tt?ht&&e.compressedTexSubImage2D(r.TEXTURE_2D,et,0,0,O.width,O.height,at,O.data):e.compressedTexImage2D(r.TEXTURE_2D,et,C,O.width,O.height,0,O.data):Ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):tt?ht&&e.texSubImage2D(r.TEXTURE_2D,et,0,0,O.width,O.height,at,G,O.data):e.texImage2D(r.TEXTURE_2D,et,C,O.width,O.height,0,at,G,O.data)}else if(E.isDataArrayTexture)if(tt){if(it&&e.texStorage3D(r.TEXTURE_2D_ARRAY,ct,C,Q.width,Q.height,Q.depth),ht)if(E.layerUpdates.size>0){let et=Uu(Q.width,Q.height,E.format,E.type);for(let Ft of E.layerUpdates){let gt=Q.data.subarray(Ft*et/Q.data.BYTES_PER_ELEMENT,(Ft+1)*et/Q.data.BYTES_PER_ELEMENT);e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,Ft,Q.width,Q.height,1,at,G,gt)}E.clearLayerUpdates()}else e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,at,G,Q.data)}else e.texImage3D(r.TEXTURE_2D_ARRAY,0,C,Q.width,Q.height,Q.depth,0,at,G,Q.data);else if(E.isData3DTexture)tt?(it&&e.texStorage3D(r.TEXTURE_3D,ct,C,Q.width,Q.height,Q.depth),ht&&e.texSubImage3D(r.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,at,G,Q.data)):e.texImage3D(r.TEXTURE_3D,0,C,Q.width,Q.height,Q.depth,0,at,G,Q.data);else if(E.isFramebufferTexture){if(it)if(tt)e.texStorage2D(r.TEXTURE_2D,ct,C,Q.width,Q.height);else{let et=Q.width,Ft=Q.height;for(let gt=0;gt<ct;gt++)e.texImage2D(r.TEXTURE_2D,gt,C,et,Ft,0,at,G,null),et>>=1,Ft>>=1}}else if(E.isHTMLTexture){if(typeof r.texElementSubImage2D=="function"){let et=r.canvas;if(et.getAttribute("content")!=="drawable"&&et.setAttribute("content","drawable"),Q.hasAttribute("drawable")||Q.setAttribute("drawable",""),Q.parentNode!==et){et.appendChild(Q),u.add(E),et.onpaint=Bt=>{let de=Bt.changedElements;for(let pe of u)de.includes(pe.image)&&(pe.needsUpdate=!0)},et.requestPaint();return}let Ft;try{Ft=et.getElementImageDefaultSize(Q)}catch(Bt){if(Bt.name!=="InvalidStateError")throw Bt;et.requestPaint();return}let gt=Math.ceil(Ft.width),ot=Math.ceil(Ft.height);if(gt===0||ot===0)return;(it||I.__width!==gt||I.__height!==ot)&&(e.texImage2D(r.TEXTURE_2D,0,r.RGBA8,gt,ot,0,r.RGBA,r.UNSIGNED_BYTE,null),I.__width=gt,I.__height=ot),r.texElementSubImage2D(r.TEXTURE_2D,0,0,0,Q,{width:gt,height:ot}),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE)}}else if($.length>0){if(tt&&it){let et=Ht($[0]);e.texStorage2D(r.TEXTURE_2D,ct,C,et.width,et.height)}for(let et=0,Ft=$.length;et<Ft;et++)O=$[et],tt?ht&&e.texSubImage2D(r.TEXTURE_2D,et,0,0,at,G,O):e.texImage2D(r.TEXTURE_2D,et,C,at,G,O);E.generateMipmaps=!1}else if(tt){if(it){let et=Ht(Q);e.texStorage2D(r.TEXTURE_2D,ct,C,et.width,et.height)}ht&&e.texSubImage2D(r.TEXTURE_2D,0,0,0,at,G,Q)}else e.texImage2D(r.TEXTURE_2D,0,C,at,G,Q);w(E)&&E.mipmapsAutoUpdate===!0&&b(st),mt.__version=dt.version,E.onUpdate&&E.onUpdate(E)}I.__version=E.version}function Sn(I,E,X){if(E.image.length!==6)return;let st=_e(I,E),nt=E.source;e.bindTexture(r.TEXTURE_CUBE_MAP,I.__webglTexture,r.TEXTURE0+X);let dt=n.get(nt);if(nt.version!==dt.__version||st===!0){e.activeTexture(r.TEXTURE0+X);let mt=Jt.getPrimaries(Jt.workingColorSpace),j=E.colorSpace===ai?null:Jt.getPrimaries(E.colorSpace),Q=E.colorSpace===ai||mt===j?r.NONE:r.BROWSER_DEFAULT_WEBGL;e.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(r.UNPACK_ALIGNMENT,E.unpackAlignment),e.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);let at=E.isCompressedTexture||E.image[0].isCompressedTexture,G=E.image[0]&&E.image[0].isDataTexture,C=[];for(let ot=0;ot<6;ot++)!at&&!G?C[ot]=x(E.image[ot],!0,i.maxCubemapSize):C[ot]=G?E.image[ot].image:E.image[ot],C[ot]=kt(E,C[ot]);let O=C[0],$=s.convert(E.format,E.colorSpace),tt=s.convert(E.type),it=v(E.internalFormat,$,tt,E.normalized,E.colorSpace),ht=E.isVideoTexture!==!0,ct=dt.__version===void 0||st===!0,et=nt.dataReady,Ft=M(E,O);re(r.TEXTURE_CUBE_MAP,E);let gt;if(E.isDepthTexture){if(it=_(E.format===vi,E.type),ct)if(ht)e.texStorage2D(r.TEXTURE_CUBE_MAP,1,it,O.width,O.height);else for(let ot=0;ot<6;ot++)e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0,it,O.width,O.height,0,$,tt,null)}else if(at){ht&&ct&&e.texStorage2D(r.TEXTURE_CUBE_MAP,Ft,it,O.width,O.height);for(let ot=0;ot<6;ot++){gt=C[ot].mipmaps;for(let Bt=0;Bt<gt.length;Bt++){let de=gt[Bt];E.format!==qn?$!==null?ht?et&&e.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,Bt,0,0,de.width,de.height,$,de.data):e.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,Bt,it,de.width,de.height,0,de.data):Ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ht?et&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,Bt,0,0,de.width,de.height,$,tt,de.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,Bt,it,de.width,de.height,0,$,tt,de.data)}}}else{if(gt=E.mipmaps,ht&&ct){gt.length>0&&Ft++;let ot=Ht(C[0]);e.texStorage2D(r.TEXTURE_CUBE_MAP,Ft,it,ot.width,ot.height)}for(let ot=0;ot<6;ot++)if(G){ht?et&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0,0,0,C[ot].width,C[ot].height,$,tt,C[ot].data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0,it,C[ot].width,C[ot].height,0,$,tt,C[ot].data);for(let Bt=0;Bt<gt.length;Bt++){let pe=gt[Bt].image[ot].image;ht?et&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,Bt+1,0,0,pe.width,pe.height,$,tt,pe.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,Bt+1,it,pe.width,pe.height,0,$,tt,pe.data)}}else{ht?et&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0,0,0,$,tt,C[ot]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0,it,$,tt,C[ot]);for(let Bt=0;Bt<gt.length;Bt++){let de=gt[Bt];ht?et&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,Bt+1,0,0,$,tt,de.image[ot]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ot,Bt+1,it,$,tt,de.image[ot])}}}w(E)&&E.mipmapsAutoUpdate===!0&&b(r.TEXTURE_CUBE_MAP),dt.__version=nt.version,E.onUpdate&&E.onUpdate(E)}I.__version=E.version}function be(I,E,X,st,nt,dt){let mt=s.convert(X.format,X.colorSpace),j=s.convert(X.type),Q=v(X.internalFormat,mt,j,X.normalized,X.colorSpace),at=n.get(E),G=n.get(X);if(G.__renderTarget=E,!at.__hasExternalTextures){let C=Math.max(1,E.width>>dt),O=Math.max(1,E.height>>dt);nt===r.TEXTURE_3D||nt===r.TEXTURE_2D_ARRAY?e.texImage3D(nt,dt,Q,C,O,E.depth,0,mt,j,null):e.texImage2D(nt,dt,Q,C,O,0,mt,j,null)}e.bindFramebuffer(r.FRAMEBUFFER,I),pt(E)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,st,nt,G.__webglTexture,0,ue(E)):(nt===r.TEXTURE_2D||nt>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,st,nt,G.__webglTexture,dt),e.bindFramebuffer(r.FRAMEBUFFER,null)}function Ye(I,E,X){if(r.bindRenderbuffer(r.RENDERBUFFER,I),E.depthBuffer){let st=E.depthTexture,nt=st&&st.isDepthTexture?st.type:null,dt=_(E.stencilBuffer,nt),mt=E.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;pt(E)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,ue(E),dt,E.width,E.height):X?r.renderbufferStorageMultisample(r.RENDERBUFFER,ue(E),dt,E.width,E.height):r.renderbufferStorage(r.RENDERBUFFER,dt,E.width,E.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,mt,r.RENDERBUFFER,I)}else{let st=E.textures;for(let nt=0;nt<st.length;nt++){let dt=st[nt],mt=s.convert(dt.format,dt.colorSpace),j=s.convert(dt.type),Q=v(dt.internalFormat,mt,j,dt.normalized,dt.colorSpace);pt(E)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,ue(E),Q,E.width,E.height):X?r.renderbufferStorageMultisample(r.RENDERBUFFER,ue(E),Q,E.width,E.height):r.renderbufferStorage(r.RENDERBUFFER,Q,E.width,E.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function Le(I,E,X){let st=E.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(r.FRAMEBUFFER,I),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let nt=n.get(E.depthTexture);nt.__renderTarget=E;let dt=st?E.depthTexture.image[0]:E.depthTexture.image;(!nt.__webglTexture||dt.width!==E.width||dt.height!==E.height)&&(dt.width=E.width,dt.height=E.height,E.depthTexture.needsUpdate=!0),st?xt(E.depthTexture,0):ut(E.depthTexture,0);let mt=nt.__webglTexture,j=ue(E),Q=st?r.TEXTURE_CUBE_MAP_POSITIVE_X+X:r.TEXTURE_2D,at=E.depthTexture.format===vi?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;if(E.depthTexture.format===mi)pt(E)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,at,Q,mt,0,j):r.framebufferTexture2D(r.FRAMEBUFFER,at,Q,mt,0);else if(E.depthTexture.format===vi)pt(E)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,at,Q,mt,0,j):r.framebufferTexture2D(r.FRAMEBUFFER,at,Q,mt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function pn(I){let E=n.get(I),X=I.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==I.depthTexture){let st=I.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),st){let nt=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,st.removeEventListener("dispose",nt)};st.addEventListener("dispose",nt),E.__depthDisposeCallback=nt}E.__boundDepthTexture=st}if(I.depthTexture&&!E.__autoAllocateDepthBuffer)if(X)for(let st=0;st<6;st++)Le(E.__webglFramebuffer[st],I,st);else I.texture.mipmaps.length>0?Le(E.__webglFramebuffer[0],I,0):Le(E.__webglFramebuffer,I,0);else if(X){E.__webglDepthbuffer=[];for(let st=0;st<6;st++)if(e.bindFramebuffer(r.FRAMEBUFFER,E.__webglFramebuffer[st]),E.__webglDepthbuffer[st]===void 0)E.__webglDepthbuffer[st]=r.createRenderbuffer(),Ye(E.__webglDepthbuffer[st],I,!1);else{let nt=I.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,dt=E.__webglDepthbuffer[st];r.bindRenderbuffer(r.RENDERBUFFER,dt),r.framebufferRenderbuffer(r.FRAMEBUFFER,nt,r.RENDERBUFFER,dt)}}else if(I.texture.mipmaps.length>0?e.bindFramebuffer(r.FRAMEBUFFER,E.__webglFramebuffer[0]):e.bindFramebuffer(r.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=r.createRenderbuffer(),Ye(E.__webglDepthbuffer,I,!1);else{let nt=I.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,dt=E.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,dt),r.framebufferRenderbuffer(r.FRAMEBUFFER,nt,r.RENDERBUFFER,dt)}e.bindFramebuffer(r.FRAMEBUFFER,null)}function En(I,E,X){let st=n.get(I);E!==void 0&&be(st.__webglFramebuffer,I,I.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),X!==void 0&&pn(I)}function je(I){let E=I.texture,X=n.get(I),st=n.get(E);I.addEventListener("dispose",U),T(I);let nt=I.textures,dt=I.isWebGLCubeRenderTarget===!0,mt=nt.length>1;if(mt||(st.__webglTexture===void 0&&(st.__webglTexture=r.createTexture()),st.__version=E.version,a.memory.textures++),dt){X.__webglFramebuffer=[];for(let j=0;j<6;j++)if(E.mipmaps.length>0){X.__webglFramebuffer[j]=[];for(let Q=0;Q<E.mipmaps.length;Q++)X.__webglFramebuffer[j][Q]=r.createFramebuffer()}else X.__webglFramebuffer[j]=r.createFramebuffer()}else{if(E.mipmaps.length>0){X.__webglFramebuffer=[];for(let j=0;j<E.mipmaps.length;j++)X.__webglFramebuffer[j]=r.createFramebuffer()}else X.__webglFramebuffer=r.createFramebuffer();if(mt)for(let j=0,Q=nt.length;j<Q;j++){let at=n.get(nt[j]);at.__webglTexture===void 0&&(at.__webglTexture=r.createTexture(),a.memory.textures++)}if(I.samples>0&&pt(I)===!1){X.__webglMultisampledFramebuffer=r.createFramebuffer(),X.__webglColorRenderbuffer=[],e.bindFramebuffer(r.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let j=0;j<nt.length;j++){let Q=nt[j];X.__webglColorRenderbuffer[j]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,X.__webglColorRenderbuffer[j]);let at=s.convert(Q.format,Q.colorSpace),G=s.convert(Q.type),C=v(Q.internalFormat,at,G,Q.normalized,Q.colorSpace,I.isXRRenderTarget===!0),O=ue(I);r.renderbufferStorageMultisample(r.RENDERBUFFER,O,C,I.width,I.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+j,r.RENDERBUFFER,X.__webglColorRenderbuffer[j])}r.bindRenderbuffer(r.RENDERBUFFER,null),I.depthBuffer&&(X.__webglDepthRenderbuffer=r.createRenderbuffer(),Ye(X.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(r.FRAMEBUFFER,null)}}if(dt){e.bindTexture(r.TEXTURE_CUBE_MAP,st.__webglTexture),re(r.TEXTURE_CUBE_MAP,E);for(let j=0;j<6;j++)if(E.mipmaps.length>0)for(let Q=0;Q<E.mipmaps.length;Q++)be(X.__webglFramebuffer[j][Q],I,E,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+j,Q);else be(X.__webglFramebuffer[j],I,E,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);w(E)?b(r.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&r.texParameteri(r.TEXTURE_CUBE_MAP,r.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}else if(mt){for(let j=0,Q=nt.length;j<Q;j++){let at=nt[j],G=n.get(at),C=r.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(C=I.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(C,G.__webglTexture),re(C,at),be(X.__webglFramebuffer,I,at,r.COLOR_ATTACHMENT0+j,C,0),w(at)&&b(C)}e.unbindTexture()}else{let j=r.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(j=I.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(j,st.__webglTexture),re(j,E),E.mipmaps.length>0)for(let Q=0;Q<E.mipmaps.length;Q++)be(X.__webglFramebuffer[Q],I,E,r.COLOR_ATTACHMENT0,j,Q);else be(X.__webglFramebuffer,I,E,r.COLOR_ATTACHMENT0,j,0);w(E)?b(j):E.mipmaps.length>0&&r.texParameteri(j,r.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}I.depthBuffer&&pn(I)}function z(I){let E=I.textures;for(let X=0,st=E.length;X<st;X++){let nt=E[X];if(w(nt)&&nt.mipmapsAutoUpdate===!0){let dt=S(I),mt=n.get(nt).__webglTexture;e.bindTexture(dt,mt),b(dt),e.unbindTexture()}}}let mn=[];function xe(I){if(I.samples>0){if(pt(I)===!1){let E=I.textures,X=I.width,st=I.height,nt=r.COLOR_BUFFER_BIT,dt=I.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,mt=n.get(I),j=E.length>1;if(j)for(let at=0;at<E.length;at++)e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+at,r.RENDERBUFFER,null),e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+at,r.TEXTURE_2D,null,0);e.bindFramebuffer(r.READ_FRAMEBUFFER,mt.__webglMultisampledFramebuffer),I.texture.mipmaps.length>0?e.bindFramebuffer(r.DRAW_FRAMEBUFFER,mt.__webglFramebuffer[0]):e.bindFramebuffer(r.DRAW_FRAMEBUFFER,mt.__webglFramebuffer);for(let at=0;at<E.length;at++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(nt|=r.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(nt|=r.STENCIL_BUFFER_BIT)),j){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,mt.__webglColorRenderbuffer[at]);let G=n.get(E[at]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,G,0)}r.blitFramebuffer(0,0,X,st,0,0,X,st,nt,r.NEAREST),l===!0&&(mn.length=0,mn.push(r.COLOR_ATTACHMENT0+at),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&mn.push(dt),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,mn))}if(e.bindFramebuffer(r.READ_FRAMEBUFFER,null),e.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),j)for(let at=0;at<E.length;at++){e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+at,r.RENDERBUFFER,mt.__webglColorRenderbuffer[at]);let G=n.get(E[at]).__webglTexture;e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+at,r.TEXTURE_2D,G,0)}e.bindFramebuffer(r.DRAW_FRAMEBUFFER,mt.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&l){let E=I.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[E])}}}function ue(I){return Math.min(i.maxSamples,I.samples)}function pt(I){let E=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function De(I){let E=a.render.frame;h.get(I)!==E&&(h.set(I,E),I.update())}function kt(I,E){let X=I.colorSpace,st=I.format,nt=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||X!==Qe&&X!==ai&&(Jt.getTransfer(X)===me?(st!==qn||nt!==Rn)&&Ct("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):zt("WebGLTextures: Unsupported texture color space:",X)),E}function Ht(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=Et,this.resetTextureUnits=Z,this.getTextureUnits=lt,this.setTextureUnits=rt,this.setTexture2D=ut,this.setTexture2DArray=_t,this.setTexture3D=Nt,this.setTextureCube=xt,this.rebindTextures=En,this.setupRenderTarget=je,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=xe,this.setupDepthRenderbuffer=pn,this.setupFrameBufferTexture=be,this.useMultisampledRTT=pt,this.dispose=V}function xv(r,t){function e(n,i=ai){let s,a=Jt.getTransfer(i);if(n===Rn)return r.UNSIGNED_BYTE;if(n===Wl)return r.UNSIGNED_SHORT_4_4_4_4;if(n===Xl)return r.UNSIGNED_SHORT_5_5_5_1;if(n===xu)return r.UNSIGNED_INT_5_9_9_9_REV;if(n===yu)return r.UNSIGNED_INT_10F_11F_11F_REV;if(n===gu)return r.BYTE;if(n===_u)return r.SHORT;if(n===zr)return r.UNSIGNED_SHORT;if(n===Gl)return r.INT;if(n===ri)return r.UNSIGNED_INT;if(n===Je)return r.FLOAT;if(n===en)return r.HALF_FLOAT;if(n===vu)return r.ALPHA;if(n===Mu)return r.RGB;if(n===qn)return r.RGBA;if(n===mi)return r.DEPTH_COMPONENT;if(n===vi)return r.DEPTH_STENCIL;if(n===ql)return r.RED;if(n===Yl)return r.RED_INTEGER;if(n===hs)return r.RG;if(n===Kl)return r.RG_INTEGER;if(n===Zl)return r.RGBA_INTEGER;if(n===io||n===so||n===ro||n===ao)if(a===me)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===io)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===so)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ro)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ao)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===io)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===so)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ro)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ao)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Jl||n===$l||n===jl||n===Ql)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===Jl)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===$l)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===jl)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ql)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===tc||n===ec||n===nc||n===ic||n===sc||n===oo||n===rc)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(n===tc||n===ec)return a===me?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===nc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(n===ic)return s.COMPRESSED_R11_EAC;if(n===sc)return s.COMPRESSED_SIGNED_R11_EAC;if(n===oo)return s.COMPRESSED_RG11_EAC;if(n===rc)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ac||n===oc||n===lc||n===cc||n===hc||n===uc||n===dc||n===fc||n===pc||n===mc||n===gc||n===_c||n===xc||n===yc)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(n===ac)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===oc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===lc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===cc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===hc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===uc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===dc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===fc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===pc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===mc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===gc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===_c)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===xc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===yc)return a===me?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===vc||n===Mc||n===bc)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(n===vc)return a===me?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Mc)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===bc)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===wc||n===Sc||n===lo||n===Ec)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(n===wc)return s.COMPRESSED_RED_RGTC1_EXT;if(n===Sc)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===lo)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ec)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Gs?r.UNSIGNED_INT_24_8:r[n]!==void 0?r[n]:null}return{convert:e}}var yv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,vv=`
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

}`,Ju=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new ka(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new vn({vertexShader:yv,fragmentShader:vv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Yt(new ki(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},$u=class extends ei{constructor(t,e){super();let n=this,i=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null,y=typeof XRWebGLBinding<"u",g=new Ju,p={},x=e.getContextAttributes(),w=null,b=null,S=[],v=[],_=new ft,M=null,T=null,R=new Ge;R.viewport=new ie;let L=new Ge;L.viewport=new ie;let U=[R,L],D=new Ol,F=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let ut=S[Y];return ut===void 0&&(ut=new Er,S[Y]=ut),ut.getTargetRaySpace()},this.getControllerGrip=function(Y){let ut=S[Y];return ut===void 0&&(ut=new Er,S[Y]=ut),ut.getGripSpace()},this.getHand=function(Y){let ut=S[Y];return ut===void 0&&(ut=new Er,S[Y]=ut),ut.getHandSpace()};function N(Y){let ut=v.indexOf(Y.inputSource);if(ut===-1)return;let _t=S[ut];_t!==void 0&&(_t.update(Y.inputSource,Y.frame,c||a),_t.dispatchEvent({type:Y.type,data:Y.inputSource}))}function k(){i.removeEventListener("select",N),i.removeEventListener("selectstart",N),i.removeEventListener("selectend",N),i.removeEventListener("squeeze",N),i.removeEventListener("squeezestart",N),i.removeEventListener("squeezeend",N),i.removeEventListener("end",k),i.removeEventListener("inputsourceschange",W);for(let Y=0;Y<S.length;Y++){let ut=v[Y];ut!==null&&(v[Y]=null,S[Y].disconnect(ut))}F=null,V=null,g.reset();for(let Y in p)delete p[Y];if(t.setRenderTarget(w),f=null,d=null,u=null,i=null,b=null,Et.stop(),n.isPresenting=!1,t.setPixelRatio(M),t.setSize(_.width,_.height,!1),T!==null){let Y=T.camera;Y.fov=T.fov,Y.zoom=T.zoom,Y.updateProjectionMatrix(),T=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){s=Y,n.isPresenting===!0&&Ct("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&Ct("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(Y){if(i=Y,i!==null){if(w=t.getRenderTarget(),i.addEventListener("select",N),i.addEventListener("selectstart",N),i.addEventListener("selectend",N),i.addEventListener("squeeze",N),i.addEventListener("squeezestart",N),i.addEventListener("squeezeend",N),i.addEventListener("end",k),i.addEventListener("inputsourceschange",W),x.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(_),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let _t=null,Nt=null,xt=null;x.depth&&(xt=x.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,_t=x.stencil?vi:mi,Nt=x.stencil?Gs:ri);let Xt={colorFormat:e.RGBA8,depthFormat:xt,scaleFactor:s};u=this.getBinding(),d=u.createProjectionLayer(Xt),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),b=new xn(d.textureWidth,d.textureHeight,{format:qn,type:Rn,depthTexture:new ni(d.textureWidth,d.textureHeight,Nt,void 0,void 0,void 0,void 0,void 0,void 0,_t),stencilBuffer:x.stencil,colorSpace:t.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let _t={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(i,e,_t),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new xn(f.framebufferWidth,f.framebufferHeight,{format:qn,type:Rn,colorSpace:t.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),Et.setContext(i),Et.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function W(Y){for(let ut=0;ut<Y.removed.length;ut++){let _t=Y.removed[ut],Nt=v.indexOf(_t);Nt>=0&&(v[Nt]=null,S[Nt].disconnect(_t))}for(let ut=0;ut<Y.added.length;ut++){let _t=Y.added[ut],Nt=v.indexOf(_t);if(Nt===-1){for(let Xt=0;Xt<S.length;Xt++)if(Xt>=v.length){v.push(_t),Nt=Xt;break}else if(v[Xt]===null){v[Xt]=_t,Nt=Xt;break}if(Nt===-1)break}let xt=S[Nt];xt&&xt.connect(_t)}}function H(Y,ut){ut===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(ut.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(i===null)return;let ut=Y.near,_t=Y.far;g.texture!==null&&(g.depthNear>0&&(ut=g.depthNear),g.depthFar>0&&(_t=g.depthFar)),D.near=L.near=R.near=ut,D.far=L.far=R.far=_t,(F!==D.near||V!==D.far)&&(i.updateRenderState({depthNear:D.near,depthFar:D.far}),F=D.near,V=D.far),D.layers.mask=Y.layers.mask|6,R.layers.mask=D.layers.mask&-5,L.layers.mask=D.layers.mask&-3;let Nt=Y.parent,xt=D.cameras;H(D,Nt);for(let Xt=0;Xt<xt.length;Xt++)H(xt[Xt],Nt);D.projectionMatrix.copy(R.projectionMatrix),D.projectionMatrixInverse.copy(R.projectionMatrixInverse),T===null&&Y.isPerspectiveCamera&&(T={camera:Y,fov:Y.fov,zoom:Y.zoom}),Z(Y,D,Nt)};function Z(Y,ut,_t){_t===null?Y.matrix.copy(ut.matrixWorld):(Y.matrix.copy(_t.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(ut.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(ut.projectionMatrix),Y.projectionMatrixInverse.copy(ut.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Is*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(D)},this.getCameraTexture=function(Y){return p[Y]};let lt=null;function rt(Y,ut){if(h=ut.getViewerPose(c||a),m=ut,h!==null){let _t=h.views;f!==null&&(t.setRenderTargetFramebuffer(b,f.framebuffer),t.setRenderTarget(b));let Nt=!1;_t.length!==D.cameras.length&&(D.cameras.length=0,Nt=!0);for(let Dt=0;Dt<_t.length;Dt++){let re=_t[Dt],_e=null;if(f!==null)_e=f.getViewport(re);else{let He=u.getViewSubImage(d,re);_e=He.viewport,Dt===0&&(t.setRenderTargetTextures(b,He.colorTexture,He.depthStencilTexture),t.setRenderTarget(b))}let ee=U[Dt];ee===void 0&&(ee=new Ge,ee.layers.enable(Dt),ee.viewport=new ie,U[Dt]=ee),ee.matrix.fromArray(re.transform.matrix),ee.matrix.decompose(ee.position,ee.quaternion,ee.scale),ee.projectionMatrix.fromArray(re.projectionMatrix),ee.projectionMatrixInverse.copy(ee.projectionMatrix).invert(),ee.viewport.set(_e.x,_e.y,_e.width,_e.height),Dt===0&&(D.matrix.copy(ee.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Nt===!0&&D.cameras.push(ee)}let xt=i.enabledFeatures;if(xt&&xt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&y){u=n.getBinding();let Dt=u.getDepthInformation(_t[0]);Dt&&Dt.isValid&&Dt.texture&&g.init(Dt,i.renderState)}if(xt&&xt.includes("camera-access")&&y){t.state.unbindTexture(),u=n.getBinding();for(let Dt=0;Dt<_t.length;Dt++){let re=_t[Dt].camera;if(re){let _e=p[re];_e||(_e=new ka,p[re]=_e);let ee=u.getCameraImage(re);_e.sourceTexture=ee}}}}for(let _t=0;_t<S.length;_t++){let Nt=v[_t],xt=S[_t];Nt!==null&&xt!==void 0&&xt.update(Nt,ut,c||a)}lt&&lt(Y,ut),ut.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ut}),m=null}let Et=new rp;Et.setAnimationLoop(rt),this.setAnimationLoop=function(Y){lt=Y},this.dispose=function(){}}},Mv=new Pt,mp=new Wt;mp.set(-1,0,0,0,1,0,0,0,1);function bv(r,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,Lu(r)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function i(g,p,x,w,b){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?s(g,p):p.isMeshLambertMaterial?(s(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(s(g,p),u(g,p)):p.isMeshPhongMaterial?(s(g,p),h(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(s(g,p),d(g,p),p.isMeshPhysicalMaterial&&f(g,p,b)):p.isMeshMatcapMaterial?(s(g,p),m(g,p)):p.isMeshDepthMaterial?s(g,p):p.isMeshDistanceMaterial?(s(g,p),y(g,p)):p.isMeshNormalMaterial?s(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,x,w):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===tn&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===tn&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let x=t.get(p),w=x.envMap,b=x.envMapRotation;w&&(g.envMap.value=w,g.envMapRotation.value.setFromMatrix4(Mv.makeRotationFromEuler(b)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(mp),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,x,w){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*x,g.scale.value=w*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,x){g.ior.value=p.ior,p.diffuseRoughness>0&&(g.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=p.diffuseRoughnessMap,e(p.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===tn&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.retroreflectivity>0&&(g.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=x.texture,g.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function y(g,p){let x=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(x.matrixWorld),g.nearDistance.value=x.shadow.camera.near,g.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function wv(r,t,e,n){let i={},s={};function a(x,w){let b=w.program;n.uniformBlockBinding(x,b,i[x.id])}function o(x,w){let b=i[x.id];b===void 0&&(m(x),b=l(x),i[x.id]=b,x.addEventListener("dispose",g));let S=w.program;n.updateUBOMapping(x,S);let v=t.render.frame;s[x.id]!==v&&(c(x),s[x.id]=v)}function l(x){let w=r.createBuffer(),b=x.__size,S=x.usage;return r.bindBuffer(r.UNIFORM_BUFFER,w),r.bufferData(r.UNIFORM_BUFFER,b,S),r.bindBuffer(r.UNIFORM_BUFFER,null),w}function c(x){let w=i[x.id],b=x.uniforms,S=x.__cache;r.bindBuffer(r.UNIFORM_BUFFER,w);for(let v=0,_=b.length;v<_;v++){let M=b[v];if(Array.isArray(M))for(let T=0,R=M.length;T<R;T++)h(M[T],v,T,S);else h(M,v,0,S)}r.bindBuffer(r.UNIFORM_BUFFER,null)}function h(x,w,b,S){if(d(x,w,b,S)===!0){let v=x.__offset,_=x.value;if(Array.isArray(_)){let M=0;for(let T=0;T<_.length;T++){let R=_[T],L=y(R,!0);u(R,x.__data,M),M+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,x.__data,0);r.bufferSubData(r.UNIFORM_BUFFER,v,x.__data)}}function u(x,w,b){typeof x=="number"||typeof x=="boolean"?w[b]=x:x.isMatrix3?(w[b]=x.elements[0],w[b+1]=x.elements[1],w[b+2]=x.elements[2],w[b+3]=0,w[b+4]=x.elements[3],w[b+5]=x.elements[4],w[b+6]=x.elements[5],w[b+7]=0,w[b+8]=x.elements[6],w[b+9]=x.elements[7],w[b+10]=x.elements[8],w[b+11]=0):ArrayBuffer.isView(x)?w.set(x.subarray(0,w.length-b),b):x.toArray(w,b)}function d(x,w,b,S){let v=x.value,_=w+"_"+b;if(Array.isArray(v)){S[_]===void 0&&(S[_]=[]);let M=S[_],T=!1;for(let R=0;R<v.length;R++)f(v[R],M,R)===!0&&(T=!0);return T}return f(v,S,_)}function f(x,w,b){if(w[b]===void 0)return typeof x=="number"||typeof x=="boolean"?w[b]=x:ArrayBuffer.isView(x)?w[b]=x.slice():w[b]=x.clone(),!0;{let S=w[b];if(typeof x=="number"||typeof x=="boolean"){if(S!==x)return w[b]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(S.equals(x)===!1)return S.copy(x),!0}}return!1}function m(x){let w=x.uniforms,b=0,S=16;for(let _=0,M=w.length;_<M;_++){let T=Array.isArray(w[_])?w[_]:[w[_]];for(let R=0,L=T.length;R<L;R++){let U=T[R],D=Array.isArray(U.value)?U.value:[U.value],F=Array.isArray(w[_])||Array.isArray(U.value),V=b;for(let k=0,W=D.length;k<W;k++){let H=D[k],Z=y(H,F),lt=b%S,rt=lt%Z.boundary,Et=lt+rt;b+=rt,Et!==0&&S-Et<Z.storage&&(b+=S-Et),k===0&&(V=b),b+=Z.storage}let N=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new N((b-V)/Float32Array.BYTES_PER_ELEMENT),U.__offset=V}}let v=b%S;return v>0&&(b+=S-v),x.__size=b,x.__cache={},this}function y(x,w){let b={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(b.boundary=4,b.storage=4):x.isVector2?(b.boundary=8,b.storage=8):x.isVector3||x.isColor?(b.boundary=16,b.storage=12):x.isVector4?(b.boundary=16,b.storage=16):x.isMatrix3?(b.boundary=16,b.storage=48):x.isMatrix4?(b.boundary=16,b.storage=64):x.isTexture?Ct("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(b.boundary=16,b.storage=x.byteLength):Ct("WebGLRenderer: Unsupported uniform value type.",x),w===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function g(x){let w=x.target;w.removeEventListener("dispose",g),r.deleteBuffer(i[w.id]),delete i[w.id],delete s[w.id]}function p(){for(let x in i)r.deleteBuffer(i[x]);i={},s={}}return{bind:a,update:o,dispose:p}}var Sv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),bi=null;function Ev(){return bi===null&&(bi=new es(Sv,16,16,hs,en),bi.name="DFG_LUT",bi.minFilter=Ae,bi.magFilter=Ae,bi.wrapS=cn,bi.wrapT=cn,bi.generateMipmaps=!1,bi.needsUpdate=!0),bi}var Nc=class{constructor(t={}){let{canvas:e=If(),context:n=null,depth:i=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Rn}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;let y=f,g=new Set([Zl,Kl,Yl]),p=new Set([Rn,ri,zr,Gs,Wl,Xl]),x=new Uint32Array(4),w=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]},S=null,v=null,_=[],M=[],T=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=yi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,L=!1,U=null,D=null,F=null,V=null;this._outputColorSpace=Ce;let N=0,k=0,W=null,H=-1,Z=null,lt=new ie,rt=new ie,Et=null,Y=new Mt(0),ut=0,_t=e.width,Nt=e.height,xt=1,Xt=null,Re=null,Dt=new ie(0,0,_t,Nt),re=new ie(0,0,_t,Nt),_e=!1,ee=new gi,He=new yl,Ee=!1,Sn=!1,be=new Pt,Ye=new P,Le=new ie,pn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},En=!1;function je(){return W===null?xt:1}let z=n;function mn(A,B){return e.getContext(A,B)}let xe,ue,pt,De,kt,Ht,I,E,X,st,nt,dt,mt,j,Q,at,G,C,O,$,tt,it,ht;try{let A={alpha:!0,depth:i,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",Ft,!1),e.addEventListener("webglcontextrestored",gt,!1),e.addEventListener("webglcontextcreationerror",ot,!1),z===null){let B="webgl2";if(z=mn(B,A),z===null)throw mn(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ct()}catch(A){throw e.removeEventListener("webglcontextlost",Ft,!1),e.removeEventListener("webglcontextrestored",gt,!1),e.removeEventListener("webglcontextcreationerror",ot,!1),zt("WebGLRenderer: "+A.message),A}function ct(){xe=new Fx(z),xe.init(),tt=new xv(z,xe),ue=new Ex(z,xe,t,tt),pt=new gv(z,xe),ue.reversedDepthBuffer&&d&&pt.buffers.depth.setReversed(!0),D=z.createFramebuffer(),F=z.createFramebuffer(),V=z.createFramebuffer(),De=new kx(z),kt=new nv,Ht=new _v(z,xe,pt,kt,ue,tt,De),I=new Ux(R),E=new Bg(z),it=new wx(z,E),X=new Ox(z,E,De,it),st=new Hx(z,X,E,it,De),C=new zx(z,ue,Ht),Q=new Tx(kt),nt=new ev(R,I,xe,ue,it,Q),dt=new bv(R,kt),mt=new sv,j=new hv(xe),G=new bx(R,I,pt,st,m,l),at=new mv(R,st,ue),ht=new wv(z,De,ue,pt),O=new Sx(z,xe,De),$=new Bx(z,xe,De),De.programs=nt.programs,R.capabilities=ue,R.extensions=xe,R.properties=kt,R.renderLists=mt,R.shadowMap=at,R.state=pt,R.info=De}y!==Rn&&(T=new Gx(y,e.width,e.height,o,i,s));let et=new $u(R,z);this.xr=et,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let A=xe.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=xe.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return xt},this.setPixelRatio=function(A){A===void 0||A===xt||(xt=A,this.setSize(_t,Nt,!1))},this.getSize=function(A){return A.set(_t,Nt)},this.setSize=function(A,B,J=!0){if(et.isPresenting){Ct("WebGLRenderer: Can't change size while VR device is presenting.");return}_t=A,Nt=B,e.width=Math.floor(A*xt),e.height=Math.floor(B*xt),J===!0&&(e.style.width=A+"px",e.style.height=B+"px"),T!==null&&T.setSize(e.width,e.height),this.setViewport(0,0,A,B)},this.getDrawingBufferSize=function(A){return A.set(_t*xt,Nt*xt).floor()},this.setDrawingBufferSize=function(A,B,J){_t=A,Nt=B,xt=J,e.width=Math.floor(A*J),e.height=Math.floor(B*J),T!==null&&T.setSize(e.width,e.height),this.setViewport(0,0,A,B)},this.setEffects=function(A){if(y===Rn){zt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let B=0;B<A.length;B++)if(A[B].isOutputPass===!0){Ct("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}T.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(lt)},this.getViewport=function(A){return A.copy(Dt)},this.setViewport=function(A,B,J,q){A.isVector4?Dt.set(A.x,A.y,A.z,A.w):Dt.set(A,B,J,q),pt.viewport(lt.copy(Dt).multiplyScalar(je()).round())},this.getScissor=function(A){return A.copy(re)},this.setScissor=function(A,B,J,q){A.isVector4?re.set(A.x,A.y,A.z,A.w):re.set(A,B,J,q),pt.scissor(rt.copy(re).multiplyScalar(je()).round())},this.getScissorTest=function(){return _e},this.setScissorTest=function(A){pt.setScissorTest(_e=A)},this.setOpaqueSort=function(A){Xt=A},this.setTransparentSort=function(A){Re=A},this.getClearColor=function(A){return A.copy(G.getClearColor())},this.setClearColor=function(){G.setClearColor(...arguments)},this.getClearAlpha=function(){return G.getClearAlpha()},this.setClearAlpha=function(){G.setClearAlpha(...arguments)},this.clear=function(A=!0,B=!0,J=!0){let q=0;if(A){let K=!1;if(W!==null){let yt=W.texture.format;K=g.has(yt)}if(K){let yt=W.texture.type,Tt=p.has(yt),vt=G.getClearColor(),St=G.getClearAlpha(),Ot=vt.r,Gt=vt.g,se=vt.b;Tt?(x[0]=Ot,x[1]=Gt,x[2]=se,x[3]=St,z.clearBufferuiv(z.COLOR,0,x)):(w[0]=Ot,w[1]=Gt,w[2]=se,w[3]=St,z.clearBufferiv(z.COLOR,0,w))}else q|=z.COLOR_BUFFER_BIT}B&&(q|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),J&&(q|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),q!==0&&z.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),U=A},this.dispose=function(){e.removeEventListener("webglcontextlost",Ft,!1),e.removeEventListener("webglcontextrestored",gt,!1),e.removeEventListener("webglcontextcreationerror",ot,!1),T!==null&&T.dispose(),G.dispose(),mt.dispose(),j.dispose(),Ht.dispose(),kt.dispose(),I.dispose(),st.dispose(),X.dispose(),it.dispose(),ht.dispose(),nt.dispose(),et.dispose(),et.removeEventListener("sessionstart",It),et.removeEventListener("sessionend",ke),Ln.stop()};function Ft(A){A.preventDefault(),Ca("WebGLRenderer: Context Lost."),L=!0}function gt(){Ca("WebGLRenderer: Context Restored."),L=!1;let A=De.autoReset,B=at.enabled,J=at.autoUpdate,q=at.needsUpdate,K=at.type;ct(),De.autoReset=A,at.enabled=B,at.autoUpdate=J,at.needsUpdate=q,at.type=K}function ot(A){zt("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Bt(A){let B=A.target;B.removeEventListener("dispose",Bt),de(B)}function de(A){pe(A),kt.remove(A)}function pe(A){let B=kt.get(A).programs;B!==void 0&&(B.forEach(function(J){nt.releaseProgram(J)}),(A.isShaderMaterial||A.isNodeMaterial)&&nt.releaseShaderCache(A))}this.renderBufferDirect=function(A,B,J,q,K,yt){B===null&&(B=pn);let Tt=K.isMesh&&K.matrixWorld.determinantAffine()<0,vt=ym(A,B,J,q,K);pt.setMaterial(q,Tt);let St=J.index,Ot=1;if(q.wireframe===!0){if(St=X.getWireframeAttribute(J),St===void 0)return;Ot=2}let Gt=J.drawRange,se=J.attributes.position,Rt=Gt.start*Ot,ne=(Gt.start+Gt.count)*Ot;yt!==null&&(Rt=Math.max(Rt,yt.start*Ot),ne=Math.min(ne,(yt.start+yt.count)*Ot)),St!==null?(Rt=Math.max(Rt,0),ne=Math.min(ne,St.count)):se!=null&&(Rt=Math.max(Rt,0),ne=Math.min(ne,se.count));let Ue=ne-Rt;if(Ue<0||Ue===1/0)return;it.setup(K,q,vt,J,St);let we,Me=O;if(St!==null&&(we=E.get(St),Me=$,Me.setIndex(we)),K.isMesh)q.wireframe===!0?(pt.setLineWidth(q.wireframeLinewidth*je()),Me.setMode(z.LINES)):Me.setMode(z.TRIANGLES);else if(K.isLine){let rn=q.linewidth;rn===void 0&&(rn=1),pt.setLineWidth(rn*je()),K.isLineSegments?Me.setMode(z.LINES):K.isLineLoop?Me.setMode(z.LINE_LOOP):Me.setMode(z.LINE_STRIP)}else K.isPoints?Me.setMode(z.POINTS):K.isSprite&&Me.setMode(z.TRIANGLES);if(K.isBatchedMesh)if(xe.get("WEBGL_multi_draw"))Me.renderMultiDraw(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount);else{let rn=K._multiDrawStarts,At=K._multiDrawCounts,gn=K._multiDrawCount,fe=St?E.get(St).bytesPerElement:1,ys=kt.get(q).currentProgram.getUniforms();for(let an=0;an<gn;an++)ys.setValue(z,"_gl_DrawID",an),Me.render(rn[an]/fe,At[an])}else if(K.isInstancedMesh)Me.renderInstances(Rt,Ue,K.count);else if(J.isInstancedBufferGeometry){let rn=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,At=Math.min(J.instanceCount,rn);Me.renderInstances(Rt,Ue,At)}else Me.render(Rt,Ue)};function Pn(A,B,J,q){U!==null&&A.isNodeMaterial&&U.setObject(q,A),Ee===!0&&Q.setState(A,J,!1),A.transparent===!0&&A.side===Pe&&A.forceSinglePass===!1?(A.side=tn,A.needsUpdate=!0,ca(A,B,q),A.side=Xn,A.needsUpdate=!0,ca(A,B,q),A.side=Pe):ca(A,B,q)}this.compile=function(A,B,J=null){J===null&&(J=A),U!==null&&U.renderStart(A,B,J),v=j.get(J),v.init(B),M.push(v),J.traverseVisible(function(K){K.isLight&&K.layers.test(B.layers)&&(v.pushLight(K),K.castShadow&&v.pushShadow(K))}),A!==J&&A.traverseVisible(function(K){K.isLight&&K.layers.test(B.layers)&&(v.pushLight(K),K.castShadow&&v.pushShadow(K))}),v.setupLights(),U!==null&&U.updateLights(v.state.lightsArray),Sn=this.localClippingEnabled,Ee=Q.init(this.clippingPlanes,Sn),Ee===!0&&Q.setGlobalState(this.clippingPlanes,B),U!==null&&at.render(v.state.shadowsArray,J,B);let q=new Set;return A.traverse(function(K){if(!(K.isMesh||K.isPoints||K.isLine||K.isSprite))return;let yt=K.material;if(yt)if(Array.isArray(yt))for(let Tt=0;Tt<yt.length;Tt++){let vt=yt[Tt];Pn(vt,J,B,K),q.add(vt)}else Pn(yt,J,B,K),q.add(yt)}),v=M.pop(),U!==null&&U.renderEnd(),q},this.compileAsync=function(A,B,J=null){let q=this.compile(A,B,J);return new Promise(K=>{function yt(){if(q.forEach(function(Tt){let St=kt.get(Tt).currentProgram;(St===void 0||St.isReady())&&q.delete(Tt)}),q.size===0){K(A);return}setTimeout(yt,10)}xe.get("KHR_parallel_shader_compile")!==null?yt():setTimeout(yt,10)})};let Kn=null;function xh(A){Kn&&Kn(A)}function It(){Ln.stop()}function ke(){Ln.start()}let Ln=new rp;Ln.setAnimationLoop(xh),typeof self<"u"&&Ln.setContext(self),this.setAnimationLoop=function(A){Kn=A,et.setAnimationLoop(A),A===null?Ln.stop():Ln.start()},et.addEventListener("sessionstart",It),et.addEventListener("sessionend",ke),this.render=function(A,B){if(B!==void 0&&B.isCamera!==!0){zt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;U!==null&&U.renderStart(A,B);let J=et.enabled===!0&&et.isPresenting===!0,q=T!==null&&(W===null||J)&&T.begin(R,W);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),et.enabled===!0&&et.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(et.cameraAutoUpdate===!0&&et.updateCamera(B),B=et.getCamera()),A.isScene===!0&&A.onBeforeRender(R,A,B,W),v=j.get(A,M.length),v.init(B),v.state.textureUnits=Ht.getTextureUnits(),M.push(v),be.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),B.isArrayCamera?He.setFromArrayCamera(B):ee.setFromProjectionMatrix(be,Bn,B.reversedDepth),Sn=this.localClippingEnabled,Ee=Q.init(this.clippingPlanes,Sn),S=mt.get(A,_.length),S.init(),_.push(S),this.info.render.frame++,et.enabled===!0&&et.isPresenting===!0){let Tt=R.xr.getDepthSensingMesh();Tt!==null&&hi(Tt,B,-1/0,R.sortObjects)}hi(A,B,0,R.sortObjects),S.finish(),U!==null&&U.updateLights(v.state.lightsArray),R.sortObjects===!0&&S.sort(Xt,Re),En=et.enabled===!1||et.isPresenting===!1||et.hasDepthSensing()===!1,En&&G.addToRenderList(S,A),this.info.autoReset===!0&&this.info.reset(),Ee===!0&&Q.beginShadows();let K=v.state.shadowsArray;if(at.render(K,A,B),Ee===!0&&Q.endShadows(),(q&&T.hasRenderPass())===!1){let Tt=S.opaque,vt=S.transmissive;if(v.setupLights(),B.isArrayCamera){let St=B.cameras;if(vt.length>0)for(let Ot=0,Gt=St.length;Ot<Gt;Ot++){let se=St[Ot];Wd(Tt,vt,A,se)}En&&G.render(A);for(let Ot=0,Gt=St.length;Ot<Gt;Ot++){let se=St[Ot];la(S,A,se,se.viewport)}}else vt.length>0&&Wd(Tt,vt,A,B),En&&G.render(A),la(S,A,B)}W!==null&&k===0&&(Ht.updateMultisampleRenderTarget(W),Ht.updateRenderTargetMipmap(W)),q&&T.end(R),A.isScene===!0&&A.onAfterRender(R,A,B),it.resetDefaultState(),H=-1,Z=null,M.pop(),M.length>0?(v=M[M.length-1],Ht.setTextureUnits(v.state.textureUnits),Ee===!0&&Q.setGlobalState(R.clippingPlanes,v.state.camera)):v=null,_.pop(),_.length>0?S=_[_.length-1]:S=null,U!==null&&U.renderEnd()};function hi(A,B,J,q){if(A.visible===!1)return;if(A.layers.test(B.layers)){if(A.isGroup)J=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(B);else if(A.isLight)v.pushLight(A),A.castShadow&&v.pushShadow(A);else if(A.isSprite){let Tt=B.isArrayCamera?He:ee;if(!A.frustumCulled||A.intersectsFrustum(Tt)){q&&Le.setFromMatrixPosition(A.matrixWorld).applyMatrix4(be);let vt=st.update(A),St=A.material;St.visible&&S.push(A,vt,St,J,Le.z,null,B)}}else if(A.isMesh||A.isLine||A.isPoints){let Tt=B.isArrayCamera?He:ee;if(!A.frustumCulled||A.intersectsFrustum(Tt)){let vt=st.update(A),St=A.material;if(q&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Le.copy(A.boundingSphere.center)):(vt.boundingSphere===null&&vt.computeBoundingSphere(),Le.copy(vt.boundingSphere.center)),Le.applyMatrix4(A.matrixWorld).applyMatrix4(be)),Array.isArray(St)){let Ot=vt.groups;for(let Gt=0,se=Ot.length;Gt<se;Gt++){let Rt=Ot[Gt],ne=St[Rt.materialIndex];ne&&ne.visible&&S.push(A,vt,ne,J,Le.z,Rt,B)}}else St.visible&&S.push(A,vt,St,J,Le.z,null,B)}}}let yt=A.children;for(let Tt=0,vt=yt.length;Tt<vt;Tt++)hi(yt[Tt],B,J,q)}function la(A,B,J,q){let{opaque:K,transmissive:yt,transparent:Tt}=A;v.setupLightsView(J),Ee===!0&&Q.setGlobalState(R.clippingPlanes,J),q&&pt.viewport(lt.copy(q)),K.length>0&&To(K,B,J),yt.length>0&&To(yt,B,J),Tt.length>0&&To(Tt,B,J),pt.buffers.depth.setTest(!0),pt.buffers.depth.setMask(!0),pt.buffers.color.setMask(!0),pt.setPolygonOffset(!1)}function Wd(A,B,J,q){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;if(v.state.transmissionRenderTarget[q.id]===void 0){let Rt=xe.has("EXT_color_buffer_half_float")||xe.has("EXT_color_buffer_float");v.state.transmissionRenderTarget[q.id]=new xn(1,1,{generateMipmaps:!0,type:Rt?en:Rn,minFilter:si,samples:Math.max(4,ue.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Jt.workingColorSpace})}let yt=v.state.transmissionRenderTarget[q.id],Tt=q.viewport||lt;yt.setSize(Tt.z*R.transmissionResolutionScale,Tt.w*R.transmissionResolutionScale);let vt=R.getRenderTarget(),St=R.getActiveCubeFace(),Ot=R.getActiveMipmapLevel();R.setRenderTarget(yt),R.getClearColor(Y),ut=R.getClearAlpha(),ut<1&&R.setClearColor(16777215,.5),R.clear(),En&&G.render(J);let Gt=R.toneMapping;R.toneMapping=yi;let se=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),v.setupLightsView(q),Ee===!0&&Q.setGlobalState(R.clippingPlanes,q),To(A,J,q),Ht.updateMultisampleRenderTarget(yt),Ht.updateRenderTargetMipmap(yt),xe.has("WEBGL_multisampled_render_to_texture")===!1){let Rt=!1;for(let ne=0,Ue=B.length;ne<Ue;ne++){let we=B[ne],{object:Me,geometry:rn,material:At,group:gn}=we;if(At.side===Pe&&Me.layers.test(q.layers)){let fe=At.side;At.side=tn,At.needsUpdate=!0,Xd(Me,J,q,rn,At,gn),At.side=fe,At.needsUpdate=!0,Rt=!0}}Rt===!0&&(Ht.updateMultisampleRenderTarget(yt),Ht.updateRenderTargetMipmap(yt))}R.setRenderTarget(vt,St,Ot),R.setClearColor(Y,ut),se!==void 0&&(q.viewport=se),R.toneMapping=Gt}function To(A,B,J){let q=B.isScene===!0?B.overrideMaterial:null;for(let K=0,yt=A.length;K<yt;K++){let Tt=A[K],{object:vt,geometry:St,group:Ot}=Tt,Gt=Tt.material;Gt.allowOverride===!0&&q!==null&&(Gt=q),vt.layers.test(J.layers)&&Xd(vt,B,J,St,Gt,Ot)}}function Xd(A,B,J,q,K,yt){U!==null&&K.isNodeMaterial&&U.setObject(A,K),A.onBeforeRender(R,B,J,q,K,yt),A.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),K.onBeforeRender(R,B,J,q,A,yt),K.transparent===!0&&K.side===Pe&&K.forceSinglePass===!1?(K.side=tn,K.needsUpdate=!0,R.renderBufferDirect(J,B,q,K,A,yt),K.side=Xn,K.needsUpdate=!0,R.renderBufferDirect(J,B,q,K,A,yt),K.side=Pe):R.renderBufferDirect(J,B,q,K,A,yt),A.onAfterRender(R,B,J,q,K,yt)}function qd(A){let B=0;for(let J of A)J.texture!==null&&B++;return B}function ca(A,B,J){B.isScene!==!0&&(B=pn);let q=kt.get(A),K=v.state.lights,yt=v.state.shadowsArray,Tt=K.state.version,vt=nt.getParameters(A,K.state,yt,B,J,v.state.lightProbeGridArray),St=nt.getProgramCacheKey(vt),Ot=q.programs;q.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?B.environment:null,q.fog=B.fog;let Gt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;q.envMap=I.get(A.envMap||q.environment,Gt),q.envMapRotation=q.environment!==null&&A.envMap===null?B.environmentRotation:A.envMapRotation,Ot===void 0&&(A.addEventListener("dispose",Bt),Ot=new Map,q.programs=Ot,q.programVariants=new Map);let se=Ot.get(St);if(se!==void 0){if(q.currentProgram===se&&q.lightsStateVersion===Tt)return Kd(A,vt),se}else vt.uniforms=nt.getUniforms(A),U!==null&&A.isNodeMaterial&&U.build(A,J,vt),A.onBeforeCompile(vt,R),se=nt.acquireProgram(vt,St),Ot.set(St,se),q.uniforms=vt.uniforms;let Rt=q.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Rt.clippingPlanes=Q.uniform),Kd(A,vt),q.needsLights=Mm(A),q.lightsStateVersion=Tt,q.needsLights&&(Rt.ambientLightColor.value=K.state.ambient,Rt.sunLights.value=K.state.sun,Rt.sunLightShadows.value=K.state.sunShadow,Rt.directionalLights.value=K.state.directional,Rt.directionalLightShadows.value=K.state.directionalShadow,Rt.spotLights.value=K.state.spot,Rt.spotLightShadows.value=K.state.spotShadow,Rt.rectAreaLights.value=K.state.rectArea,Rt.ltc_1.value=K.state.rectAreaLTC1,Rt.ltc_2.value=K.state.rectAreaLTC2,Rt.pointLights.value=K.state.point,Rt.pointLightShadows.value=K.state.pointShadow,Rt.hemisphereLights.value=K.state.hemi,Rt.sunShadowMatrix.value=K.state.sunShadowMatrix,Rt.sunShadowCascade.value=K.state.sunShadowCascade,Rt.directionalShadowMatrix.value=K.state.directionalShadowMatrix,Rt.spotLightMatrix.value=K.state.spotLightMatrix,Rt.spotLightMap.value=K.state.spotLightMap,Rt.pointShadowMatrix.value=K.state.pointShadowMatrix),q.numLightProbeGrids=qd(v.state.lightProbeGridArray),q.currentProgram=se,q.uniformsList=null,se}function xm(A,B,J,q,K){let yt=kt.get(A),Tt=yt.currentProgram.id+","+q+","+K,vt=yt.programVariants.get(Tt);return vt===void 0?(vt=ca(A,B,J),yt.programVariants.set(Tt,vt)):(yt.currentProgram=vt,yt.uniformsList=null,yt.outputColorSpace=q,yt.toneMapping=K),vt}function Yd(A){if(A.uniformsList===null){let B=A.currentProgram.getUniforms();A.uniformsList=Vr.seqWithValue(B.seq,A.uniforms)}return A.uniformsList}function Kd(A,B){let J=kt.get(A);J.outputColorSpace=B.outputColorSpace,J.batching=B.batching,J.batchingColor=B.batchingColor,J.instancing=B.instancing,J.instancingColor=B.instancingColor,J.instancingMorph=B.instancingMorph,J.skinning=B.skinning,J.morphTargets=B.morphTargets,J.morphNormals=B.morphNormals,J.morphColors=B.morphColors,J.morphTargetsCount=B.morphTargetsCount,J.numClippingPlanes=B.numClippingPlanes,J.numIntersection=B.numClipIntersection,J.vertexAlphas=B.vertexAlphas,J.vertexTangents=B.vertexTangents,J.toneMapping=B.toneMapping}function ym(A,B,J,q,K){B.isScene!==!0&&(B=pn),Ht.resetTextureUnits();let yt=B.fog,Tt=q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial?B.environment:null,vt=W===null?R.outputColorSpace:W.isXRRenderTarget===!0?W.texture.colorSpace:Jt.workingColorSpace,St=q.isMeshStandardMaterial||q.isMeshLambertMaterial&&!q.envMap||q.isMeshPhongMaterial&&!q.envMap,Ot=I.get(q.envMap||Tt,St),Gt=q.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,se=!!J.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Rt=!!J.morphAttributes.position,ne=!!J.morphAttributes.normal,Ue=!!J.morphAttributes.color,we=yi;q.toneMapped&&(W===null||W.isXRRenderTarget===!0)&&(we=R.toneMapping);let Me=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,rn=Me!==void 0?Me.length:0,At=kt.get(q),gn=v.state.lights;if(Ee===!0&&(Sn===!0||A!==Z)){let Te=A===Z&&q.id===H;Q.setState(q,A,Te)}let fe=!1,ys=!1;q.version===At.__version?At.needsLights&&At.lightsStateVersion!==gn.state.version||K.isBatchedMesh&&At.batching===!1||!K.isBatchedMesh&&At.batching===!0||K.isBatchedMesh&&At.batchingColor===!0&&K._colorsTexture===null||K.isBatchedMesh&&At.batchingColor===!1&&K._colorsTexture!==null||K.isInstancedMesh&&At.instancing===!1||!K.isInstancedMesh&&At.instancing===!0||K.isSkinnedMesh&&At.skinning===!1||!K.isSkinnedMesh&&At.skinning===!0||K.isInstancedMesh&&At.instancingColor===!0&&K.instanceColor===null||K.isInstancedMesh&&At.instancingColor===!1&&K.instanceColor!==null||K.isInstancedMesh&&At.instancingMorph===!0&&K.morphTexture===null||K.isInstancedMesh&&At.instancingMorph===!1&&K.morphTexture!==null||At.envMap!==Ot||q.fog===!0&&At.fog!==yt||At.numClippingPlanes!==void 0&&(At.numClippingPlanes!==Q.numPlanes||At.numIntersection!==Q.numIntersection)||At.vertexAlphas!==Gt||At.vertexTangents!==se||At.morphTargets!==Rt||At.morphNormals!==ne||At.morphColors!==Ue||At.morphTargetsCount!==rn||At.numLightProbeGrids!==qd(v.state.lightProbeGridArray)?fe=!0:(At.outputColorSpace!==vt||At.toneMapping!==we)&&(ys=!0):(fe=!0,At.__version=q.version);let an=At.currentProgram;(fe===!0||ys===!0)&&(an=ys===!0?xm(q,B,K,vt,we):ca(q,B,K),U&&q.isNodeMaterial&&U.onUpdateProgram(q,an,At));let Ao=!1,Yi=!1,vs=!1,ae=an.getUniforms(),Ke=At.uniforms;if(pt.useProgram(an.program)&&(Ao=!0,Yi=!0,vs=!0),q.id!==H&&(H=q.id,Yi=!0),Ao||Z!==A){pt.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),ae.setValue(z,"projectionMatrix",A.projectionMatrix),ae.setValue(z,"viewMatrix",A.matrixWorldInverse);let Ve=ae.map.cameraPosition;Ve!==void 0&&Ve.setValue(z,Ye.setFromMatrixPosition(A.matrixWorld)),ue.logarithmicDepthBuffer&&ae.setValue(z,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&ae.setValue(z,"isOrthographic",A.isOrthographicCamera===!0),Z!==A&&(Z=A,Yi=!0,vs=!0)}if(At.needsLights&&(gn.state.sunShadowMap.length>0&&ae.setValue(z,"sunShadowMap",gn.state.sunShadowMap,Ht),gn.state.directionalShadowMap.length>0&&ae.setValue(z,"directionalShadowMap",gn.state.directionalShadowMap,Ht),gn.state.spotShadowMap.length>0&&ae.setValue(z,"spotShadowMap",gn.state.spotShadowMap,Ht),gn.state.pointShadowMap.length>0&&ae.setValue(z,"pointShadowMap",gn.state.pointShadowMap,Ht)),K.isSkinnedMesh){ae.setOptional(z,K,"bindMatrix"),ae.setOptional(z,K,"bindMatrixInverse");let Te=K.skeleton;Te&&(Te.boneTexture===null&&Te.computeBoneTexture(),ae.setValue(z,"boneTexture",Te.boneTexture,Ht))}K.isBatchedMesh&&(ae.setOptional(z,K,"batchingTexture"),ae.setValue(z,"batchingTexture",K._matricesTexture,Ht),ae.setOptional(z,K,"batchingIdTexture"),ae.setValue(z,"batchingIdTexture",K._indirectTexture,Ht),ae.setOptional(z,K,"batchingColorTexture"),K._colorsTexture!==null&&ae.setValue(z,"batchingColorTexture",K._colorsTexture,Ht));let Zn=J.morphAttributes;if((Zn.position!==void 0||Zn.normal!==void 0||Zn.color!==void 0)&&C.update(K,J,an),(Yi||At.receiveShadow!==K.receiveShadow)&&(At.receiveShadow=K.receiveShadow,ae.setValue(z,"receiveShadow",K.receiveShadow)),(q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial)&&q.envMap===null&&B.environment!==null&&(Ke.envMapIntensity.value=B.environmentIntensity),Ke.dfgLUT!==void 0&&(Ke.dfgLUT.value=Ev()),Yi){if(ae.setValue(z,"toneMappingExposure",R.toneMappingExposure),At.needsLights&&vm(Ke,vs),yt&&q.fog===!0&&dt.refreshFogUniforms(Ke,yt),dt.refreshMaterialUniforms(Ke,q,xt,Nt,v.state.transmissionRenderTarget[A.id]),At.needsLights&&At.numLightProbeGrids>0){let Te=b,Ve=0;for(let ui of v.state.lightProbeGridArray)ui.texture!==null&&(Te.textures[Ve]=ui.texture,Te.min[Ve]=ui.boundingBox.min,Te.max[Ve]=ui.boundingBox.max,Te.resolution[Ve]=ui.resolution,Te.intensity[Ve]=ui.intensity,Ve++);for(let ui in Te)Te[ui].length=Ve;Ke.probesSH.value=Te.textures,Ke.probesMin.value=Te.min,Ke.probesMax.value=Te.max,Ke.probesResolution.value=Te.resolution,Ke.probesIntensity.value=Te.intensity}Vr.upload(z,Yd(At),Ke,Ht)}if(q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(Vr.upload(z,Yd(At),Ke,Ht),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&ae.setValue(z,"center",K.center),ae.setValue(z,"modelViewMatrix",K.modelViewMatrix),ae.setValue(z,"normalMatrix",K.normalMatrix),ae.setValue(z,"modelMatrix",K.matrixWorld),q.uniformsGroups!==void 0){let Te=q.uniformsGroups;for(let Ve=0,ui=Te.length;Ve<ui;Ve++){let Jd=Te[Ve];ht.update(Jd,an),ht.bind(Jd,an)}}return an}function vm(A,B){A.ambientLightColor.needsUpdate=B,A.sunLights.needsUpdate=B,A.sunLightShadows.needsUpdate=B,A.directionalLights.needsUpdate=B,A.directionalLightShadows.needsUpdate=B,A.pointLights.needsUpdate=B,A.pointLightShadows.needsUpdate=B,A.spotLights.needsUpdate=B,A.spotLightShadows.needsUpdate=B,A.rectAreaLights.needsUpdate=B,A.hemisphereLights.needsUpdate=B}function Mm(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return N},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return W},this.setRenderTargetTextures=function(A,B,J){let q=kt.get(A);q.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),kt.get(A.texture).__webglTexture=B,kt.get(A.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:J,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,B){let J=kt.get(A);J.__webglFramebuffer=B,J.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(A,B=0,J=0){W=A,N=B,k=J;let q=null,K=!1,yt=!1;if(A){let vt=kt.get(A);if(vt.__useDefaultFramebuffer!==void 0){pt.bindFramebuffer(z.FRAMEBUFFER,vt.__webglFramebuffer),lt.copy(A.viewport),rt.copy(A.scissor),Et=A.scissorTest,pt.viewport(lt),pt.scissor(rt),pt.setScissorTest(Et),H=-1;return}else if(vt.__webglFramebuffer===void 0)Ht.setupRenderTarget(A);else if(vt.__hasExternalTextures)Ht.rebindTextures(A,kt.get(A.texture).__webglTexture,kt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let Gt=A.depthTexture;if(vt.__boundDepthTexture!==Gt){if(Gt!==null&&kt.has(Gt)&&(A.width!==Gt.image.width||A.height!==Gt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ht.setupDepthRenderbuffer(A)}}let St=A.texture;(St.isData3DTexture||St.isDataArrayTexture||St.isCompressedArrayTexture)&&(yt=!0);let Ot=kt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Ot[B])?q=Ot[B][J]:q=Ot[B],K=!0):A.samples>0&&Ht.useMultisampledRTT(A)===!1?q=kt.get(A).__webglMultisampledFramebuffer:Array.isArray(Ot)?q=Ot[J]:q=Ot,lt.copy(A.viewport),rt.copy(A.scissor),Et=A.scissorTest}else lt.copy(Dt).multiplyScalar(xt).round(),rt.copy(re).multiplyScalar(xt).round(),Et=_e;if(J!==0&&(q=D),pt.bindFramebuffer(z.FRAMEBUFFER,q)&&pt.drawBuffers(A,q),pt.viewport(lt),pt.scissor(rt),pt.setScissorTest(Et),K){let vt=kt.get(A.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+B,vt.__webglTexture,J)}else if(yt){let vt=B;for(let St=0;St<A.textures.length;St++){let Ot=kt.get(A.textures[St]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+St,Ot.__webglTexture,J,vt)}}else if(A!==null&&J!==0){let vt=kt.get(A.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,vt.__webglTexture,J)}H=-1};function Zd(A){let B=kt.get(A);return(B.__readFormat!==A.format||B.__readType!==A.type)&&(B.__readFormat=A.format,B.__readType=A.type,B.__formatReadable=ue.textureFormatReadable(A.format),B.__typeReadable=ue.textureTypeReadable(A.type)),B}this.readRenderTargetPixels=function(A,B,J,q,K,yt,Tt,vt=0){if(!(A&&A.isWebGLRenderTarget)){zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let St=kt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Tt!==void 0&&(St=St[Tt]),Array.isArray(St)&&(St=St[0]),St){let Ot=pt.getBoundFramebuffer(z.READ_FRAMEBUFFER);pt.bindFramebuffer(z.READ_FRAMEBUFFER,St);try{let Gt=A.textures[vt],se=Gt.format,Rt=Gt.type;A.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+vt);let ne=Zd(Gt);if(ne.__formatReadable===!1){zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ne.__typeReadable===!1){zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=A.width-q&&J>=0&&J<=A.height-K&&z.readPixels(B,J,q,K,tt.convert(se),tt.convert(Rt),yt)}finally{pt.bindFramebuffer(z.READ_FRAMEBUFFER,Ot)}}},this.readRenderTargetPixelsAsync=async function(A,B,J,q,K,yt,Tt,vt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let St=kt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Tt!==void 0&&(St=St[Tt]),Array.isArray(St)&&(St=St[0]),St)if(B>=0&&B<=A.width-q&&J>=0&&J<=A.height-K){let Ot=pt.getBoundFramebuffer(z.READ_FRAMEBUFFER);pt.bindFramebuffer(z.READ_FRAMEBUFFER,St);let Gt=A.textures[vt],se=Gt.format,Rt=Gt.type;A.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+vt);let ne=Zd(Gt);if(ne.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ne.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ue=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,Ue),z.bufferData(z.PIXEL_PACK_BUFFER,yt.byteLength,z.STREAM_READ),z.readPixels(B,J,q,K,tt.convert(se),tt.convert(Rt),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),pt.bindFramebuffer(z.READ_FRAMEBUFFER,Ot);let we=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await Lf(z,we,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,Ue),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,yt),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(Ue),z.deleteSync(we),yt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,B=null,J=0){let q=Math.pow(2,-J),K=Math.floor(A.image.width*q),yt=Math.floor(A.image.height*q),Tt=B!==null?B.x:0,vt=B!==null?B.y:0;Ht.setTexture2D(A,0),pt.activeTexture(z.TEXTURE0),z.copyTexSubImage2D(z.TEXTURE_2D,J,0,0,Tt,vt,K,yt),pt.unbindTexture()},this.copyTextureToTexture=function(A,B,J=null,q=null,K=0,yt=0){let Tt,vt,St,Ot,Gt,se,Rt,ne,Ue,we=A.isCompressedTexture?A.mipmaps[yt]:A.image;if(J!==null)Tt=J.max.x-J.min.x,vt=J.max.y-J.min.y,St=J.isBox3?J.max.z-J.min.z:1,Ot=J.min.x,Gt=J.min.y,se=J.isBox3?J.min.z:0;else{let ae=Math.pow(2,-K);Tt=Math.floor(A.width*ae),vt=Math.floor(A.height*ae),A.isDataArrayTexture?St=we.depth:A.isData3DTexture?St=Math.floor(we.depth*ae):St=1,Ot=0,Gt=0,se=0}q!==null?(Rt=q.x,ne=q.y,Ue=q.z):(Rt=0,ne=0,Ue=0);let Me=tt.convert(B.format),rn=tt.convert(B.type),At;B.isData3DTexture?(Ht.setTexture3D(B,0),At=z.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(Ht.setTexture2DArray(B,0),At=z.TEXTURE_2D_ARRAY):(Ht.setTexture2D(B,0),At=z.TEXTURE_2D),pt.activeTexture(z.TEXTURE0),pt.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,B.flipY),pt.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),pt.pixelStorei(z.UNPACK_ALIGNMENT,B.unpackAlignment);let gn=pt.getParameter(z.UNPACK_ROW_LENGTH),fe=pt.getParameter(z.UNPACK_IMAGE_HEIGHT),ys=pt.getParameter(z.UNPACK_SKIP_PIXELS),an=pt.getParameter(z.UNPACK_SKIP_ROWS),Ao=pt.getParameter(z.UNPACK_SKIP_IMAGES);pt.pixelStorei(z.UNPACK_ROW_LENGTH,we.width),pt.pixelStorei(z.UNPACK_IMAGE_HEIGHT,we.height),pt.pixelStorei(z.UNPACK_SKIP_PIXELS,Ot),pt.pixelStorei(z.UNPACK_SKIP_ROWS,Gt),pt.pixelStorei(z.UNPACK_SKIP_IMAGES,se);let Yi=A.isDataArrayTexture||A.isData3DTexture,vs=B.isDataArrayTexture||B.isData3DTexture;if(A.isDepthTexture){let ae=kt.get(A),Ke=kt.get(B),Zn=kt.get(ae.__renderTarget),Te=kt.get(Ke.__renderTarget);pt.bindFramebuffer(z.READ_FRAMEBUFFER,Zn.__webglFramebuffer),pt.bindFramebuffer(z.DRAW_FRAMEBUFFER,Te.__webglFramebuffer);for(let Ve=0;Ve<St;Ve++)Yi&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,kt.get(A).__webglTexture,K,se+Ve),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,kt.get(B).__webglTexture,yt,Ue+Ve)),z.blitFramebuffer(Ot,Gt,Ot+Tt,Gt+vt,Rt,ne,Rt+Tt,ne+vt,z.DEPTH_BUFFER_BIT,z.NEAREST);pt.bindFramebuffer(z.READ_FRAMEBUFFER,null),pt.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(K!==0||A.isRenderTargetTexture||kt.has(A)){let ae=kt.get(A),Ke=kt.get(B);pt.bindFramebuffer(z.READ_FRAMEBUFFER,F),pt.bindFramebuffer(z.DRAW_FRAMEBUFFER,V);for(let Zn=0;Zn<St;Zn++)Yi?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,ae.__webglTexture,K,se+Zn):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,ae.__webglTexture,K),vs?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Ke.__webglTexture,yt,Ue+Zn):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Ke.__webglTexture,yt),K!==0?z.blitFramebuffer(Ot,Gt,Ot+Tt,Gt+vt,Rt,ne,Rt+Tt,ne+vt,z.COLOR_BUFFER_BIT,z.NEAREST):vs?z.copyTexSubImage3D(At,yt,Rt,ne,Ue+Zn,Ot,Gt,Tt,vt):z.copyTexSubImage2D(At,yt,Rt,ne,Ot,Gt,Tt,vt);pt.bindFramebuffer(z.READ_FRAMEBUFFER,null),pt.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else vs?A.isDataTexture||A.isData3DTexture?z.texSubImage3D(At,yt,Rt,ne,Ue,Tt,vt,St,Me,rn,we.data):B.isCompressedArrayTexture?z.compressedTexSubImage3D(At,yt,Rt,ne,Ue,we.width,we.height,St,Me,we.data):z.texSubImage3D(At,yt,Rt,ne,Ue,Tt,vt,St,Me,rn,we):A.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,yt,Rt,ne,Tt,vt,Me,rn,we.data):A.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,yt,Rt,ne,we.width,we.height,Me,we.data):z.texSubImage2D(z.TEXTURE_2D,yt,Rt,ne,Tt,vt,Me,rn,we);pt.pixelStorei(z.UNPACK_ROW_LENGTH,gn),pt.pixelStorei(z.UNPACK_IMAGE_HEIGHT,fe),pt.pixelStorei(z.UNPACK_SKIP_PIXELS,ys),pt.pixelStorei(z.UNPACK_SKIP_ROWS,an),pt.pixelStorei(z.UNPACK_SKIP_IMAGES,Ao),yt===0&&B.generateMipmaps===!0&&B.mipmapsAutoUpdate===!0&&z.generateMipmap(At),pt.unbindTexture()},this.initRenderTarget=function(A){kt.get(A).__webglFramebuffer===void 0&&Ht.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Ht.setTextureCube(A,0):A.isData3DTexture?Ht.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Ht.setTexture2DArray(A,0):Ht.setTexture2D(A,0),pt.unbindTexture()},this.resetState=function(){N=0,k=0,W=null,pt.reset(),it.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Jt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Jt._getUnpackColorSpace()}};var Tv=new Float64Array(1),OS=new Int32Array(Tv.buffer);function ju(r,t){if(t===bu)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),r;if(t===Hr||t===co){let e=r.getIndex();if(e===null){let s=[],a=r.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)s.push(o);r.setIndex(s),e=r.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),r}let n=e.count-2,i=[];if(t===Hr)for(let s=1;s<=n;s++)i.push(e.getX(0)),i.push(e.getX(s)),i.push(e.getX(s+1));else for(let s=0;s<n;s++)s%2===0?(i.push(e.getX(s)),i.push(e.getX(s+1)),i.push(e.getX(s+2))):(i.push(e.getX(s+2)),i.push(e.getX(s+1)),i.push(e.getX(s)));return i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),r.setIndex(i),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",t),r}function qr(r){let t=new Map,e=new Map,n=r.clone();return gp(r,n,function(i,s){t.set(s,i),e.set(i,s)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let s=i,a=t.get(i),o=a.skeleton.bones;s.skeleton=a.skeleton.clone(),s.bindMatrix.copy(a.bindMatrix),s.skeleton.bones=o.map(function(l){return e.get(l)}),s.bind(s.skeleton,s.bindMatrix)}),n}function gp(r,t,e){e(r,t);for(let n=0;n<r.children.length;n++)gp(r.children[n],t.children[n],e)}var _o=class extends ii{constructor(t){super(t),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new rd(e)}),this.register(function(e){return new ad(e)}),this.register(function(e){return new od(e)}),this.register(function(e){return new gd(e)}),this.register(function(e){return new _d(e)}),this.register(function(e){return new xd(e)}),this.register(function(e){return new cd(e)}),this.register(function(e){return new hd(e)}),this.register(function(e){return new ud(e)}),this.register(function(e){return new dd(e)}),this.register(function(e){return new sd(e)}),this.register(function(e){return new fd(e)}),this.register(function(e){return new ld(e)}),this.register(function(e){return new md(e)}),this.register(function(e){return new pd(e)}),this.register(function(e){return new nd(e)}),this.register(function(e){return new Fc(e,Qt.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new Fc(e,Qt.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new yd(e)})}load(t,e,n,i){let s=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=Xi.extractUrlBase(t);a=Xi.resolveURL(c,this.path)}else a=Xi.extractUrlBase(t);this.manager.itemStart(t);let o=function(c){i?i(c):console.error(c),s.manager.itemError(t),s.manager.itemEnd(t)},l=new Os(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(t,function(c){try{s.parse(c,a,function(h){e(h),s.manager.itemEnd(t)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(t){return this.dracoLoader=t,this}setKTX2Loader(t){return this.ktx2Loader=t,this}setMeshoptDecoder(t){return this.meshoptDecoder=t,this}register(t){return this.pluginCallbacks.indexOf(t)===-1&&this.pluginCallbacks.push(t),this}unregister(t){return this.pluginCallbacks.indexOf(t)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t),1),this}parse(t,e,n,i){let s,a={},o={},l=new TextDecoder;if(typeof t=="string")s=JSON.parse(t);else if(t instanceof ArrayBuffer)if(l.decode(new Uint8Array(t,0,4))===Mp){try{a[Qt.KHR_BINARY_GLTF]=new vd(t)}catch(u){i&&i(u);return}s=JSON.parse(a[Qt.KHR_BINARY_GLTF].content)}else s=JSON.parse(l.decode(t));else s=t;if(s.asset===void 0||s.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Ad(s,{path:e||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(s.extensionsUsed)for(let h=0;h<s.extensionsUsed.length;++h){let u=s.extensionsUsed[h],d=s.extensionsRequired||[];switch(u){case Qt.KHR_MATERIALS_UNLIT:a[u]=new id;break;case Qt.KHR_DRACO_MESH_COMPRESSION:a[u]=new Md(s,this.dracoLoader);break;case Qt.KHR_TEXTURE_TRANSFORM:a[u]=new bd;break;case Qt.KHR_MESH_QUANTIZATION:a[u]=new wd;break;default:d.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,i)}parseAsync(t,e){let n=this;return new Promise(function(i,s){n.parse(t,e,i,s)})}};function Av(){let r={};return{get:function(t){return r[t]},add:function(t,e){r[t]=e},remove:function(t){delete r[t]},removeAll:function(){r={}}}}function Ne(r,t,e){let n=r.json.materials[t];return n.extensions&&n.extensions[e]?n.extensions[e]:null}var Qt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},nd=class{constructor(t){this.parser=t,this.name=Qt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let t=this.parser,e=this.parser.json.nodes||[];for(let n=0,i=e.length;n<i;n++){let s=e[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&t._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(t){let e=this.parser,n="light:"+t,i=e.cache.get(n);if(i)return i;let s=e.json,l=((s.extensions&&s.extensions[this.name]||{}).lights||[])[t],c,h=new Mt(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],Qe);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new os(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Ja(h),c.distance=u;break;case"spot":c=new Bs(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Si(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=e.createUniqueName(l.name||"light_"+t),i=Promise.resolve(c),e.cache.add(n,i),i}getDependency(t,e){if(t==="light")return this._loadLight(e)}createNodeAttachment(t){let e=this,n=this.parser,s=n.json.nodes[t],o=(s.extensions&&s.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(e.cache,o,l)})}},id=class{constructor(){this.name=Qt.KHR_MATERIALS_UNLIT}getMaterialType(){return Fe}extendParams(t,e,n){let i=[];t.color=new Mt(1,1,1),t.opacity=1;let s=e.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let a=s.baseColorFactor;t.color.setRGB(a[0],a[1],a[2],Qe),t.opacity=a[3]}s.baseColorTexture!==void 0&&i.push(n.assignTexture(t,"map",s.baseColorTexture,Ce))}return Promise.all(i)}},sd=class{constructor(t){this.parser=t,this.name=Qt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);return n===null||n.emissiveStrength!==void 0&&(e.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},rd=class{constructor(t){this.parser=t,this.name=Qt.KHR_MATERIALS_CLEARCOAT}getMaterialType(t){return Ne(this.parser,t,this.name)!==null?Mn:null}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];if(n.clearcoatFactor!==void 0&&(e.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&i.push(this.parser.assignTexture(e,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(e.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(e,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(i.push(this.parser.assignTexture(e,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let s=n.clearcoatNormalTexture.scale;e.clearcoatNormalScale=new ft(s,s)}return Promise.all(i)}},ad=class{constructor(t){this.parser=t,this.name=Qt.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(t){return Ne(this.parser,t,this.name)!==null?Mn:null}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return e.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(e,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(i)}},od=class{constructor(t){this.parser=t,this.name=Qt.KHR_MATERIALS_DISPERSION}getMaterialType(t){return Ne(this.parser,t,this.name)!==null?Mn:null}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);return n===null||(e.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},ld=class{constructor(t){this.parser=t,this.name=Qt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(t){return Ne(this.parser,t,this.name)!==null?Mn:null}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return n.iridescenceFactor!==void 0&&(e.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&i.push(this.parser.assignTexture(e,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(e.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(e.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(e.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&i.push(this.parser.assignTexture(e,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(i)}},cd=class{constructor(t){this.parser=t,this.name=Qt.KHR_MATERIALS_SHEEN}getMaterialType(t){return Ne(this.parser,t,this.name)!==null?Mn:null}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];if(e.sheenColor=new Mt(0,0,0),e.sheenRoughness=0,e.sheen=1,n.sheenColorFactor!==void 0){let s=n.sheenColorFactor;e.sheenColor.setRGB(s[0],s[1],s[2],Qe)}return n.sheenRoughnessFactor!==void 0&&(e.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&i.push(this.parser.assignTexture(e,"sheenColorMap",n.sheenColorTexture,Ce)),n.sheenRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(e,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(i)}},hd=class{constructor(t){this.parser=t,this.name=Qt.KHR_MATERIALS_TRANSMISSION}getMaterialType(t){return Ne(this.parser,t,this.name)!==null?Mn:null}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return n.transmissionFactor!==void 0&&(e.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&i.push(this.parser.assignTexture(e,"transmissionMap",n.transmissionTexture)),Promise.all(i)}},ud=class{constructor(t){this.parser=t,this.name=Qt.KHR_MATERIALS_VOLUME}getMaterialType(t){return Ne(this.parser,t,this.name)!==null?Mn:null}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];e.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&i.push(this.parser.assignTexture(e,"thicknessMap",n.thicknessTexture)),e.attenuationDistance=n.attenuationDistance||1/0;let s=n.attenuationColor||[1,1,1];return e.attenuationColor=new Mt().setRGB(s[0],s[1],s[2],Qe),Promise.all(i)}},dd=class{constructor(t){this.parser=t,this.name=Qt.KHR_MATERIALS_IOR}getMaterialType(t){return Ne(this.parser,t,this.name)!==null?Mn:null}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);return n===null||(e.ior=n.ior!==void 0?n.ior:1.5,e.ior===0&&(e.ior=1e3)),Promise.resolve()}},fd=class{constructor(t){this.parser=t,this.name=Qt.KHR_MATERIALS_SPECULAR}getMaterialType(t){return Ne(this.parser,t,this.name)!==null?Mn:null}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];e.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&i.push(this.parser.assignTexture(e,"specularIntensityMap",n.specularTexture));let s=n.specularColorFactor||[1,1,1];return e.specularColor=new Mt().setRGB(s[0],s[1],s[2],Qe),n.specularColorTexture!==void 0&&i.push(this.parser.assignTexture(e,"specularColorMap",n.specularColorTexture,Ce)),Promise.all(i)}},pd=class{constructor(t){this.parser=t,this.name=Qt.EXT_MATERIALS_BUMP}getMaterialType(t){return Ne(this.parser,t,this.name)!==null?Mn:null}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return e.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&i.push(this.parser.assignTexture(e,"bumpMap",n.bumpTexture)),Promise.all(i)}},md=class{constructor(t){this.parser=t,this.name=Qt.KHR_MATERIALS_ANISOTROPY}getMaterialType(t){return Ne(this.parser,t,this.name)!==null?Mn:null}extendMaterialParams(t,e){let n=Ne(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return n.anisotropyStrength!==void 0&&(e.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(e.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&i.push(this.parser.assignTexture(e,"anisotropyMap",n.anisotropyTexture)),Promise.all(i)}},gd=class{constructor(t){this.parser=t,this.name=Qt.KHR_TEXTURE_BASISU}loadTexture(t){let e=this.parser,n=e.json,i=n.textures[t];if(!i.extensions||!i.extensions[this.name])return null;let s=i.extensions[this.name],a=e.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return e.loadTextureImage(t,s.source,a)}},_d=class{constructor(t){this.parser=t,this.name=Qt.EXT_TEXTURE_WEBP}loadTexture(t){let e=this.name,n=this.parser,i=n.json,s=i.textures[t];if(!s.extensions||!s.extensions[e])return null;let a=s.extensions[e],o=i.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(t,a.source,l)}},xd=class{constructor(t){this.parser=t,this.name=Qt.EXT_TEXTURE_AVIF}loadTexture(t){let e=this.name,n=this.parser,i=n.json,s=i.textures[t];if(!s.extensions||!s.extensions[e])return null;let a=s.extensions[e],o=i.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(t,a.source,l)}},Fc=class{constructor(t,e){this.name=e,this.parser=t}loadBufferView(t){let e=this.parser.json,n=e.bufferViews[t];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(e.extensionsRequired&&e.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(o){let l=i.byteOffset||0,c=i.byteLength||0,h=i.count,u=i.byteStride,d=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,d,i.mode,i.filter).then(function(f){return f.buffer}):a.ready.then(function(){let f=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(f),h,u,d,i.mode,i.filter),f})})}else return null}},yd=class{constructor(t){this.name=Qt.EXT_MESH_GPU_INSTANCING,this.parser=t}createNodeMesh(t){let e=this.parser.json,n=e.nodes[t];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=e.meshes[n.mesh];for(let c of i.primitives)if(c.mode!==Yn.TRIANGLES&&c.mode!==Yn.TRIANGLE_STRIP&&c.mode!==Yn.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(t)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,f=[];for(let m of u){let y=new Pt,g=new P,p=new $t,x=new P(1,1,1),w=new Vn(m.geometry,m.material,d);for(let S=0;S<d;S++)l.TRANSLATION&&g.fromBufferAttribute(l.TRANSLATION,S),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,S),l.SCALE&&x.fromBufferAttribute(l.SCALE,S),w.setMatrixAt(S,y.compose(g,p,x));let b=null;for(let S in l)if(S==="_COLOR_0"){let v=l[S];w.instanceColor=new Oi(v.array,v.itemSize,v.normalized)}else if(S!=="TRANSLATION"&&S!=="ROTATION"&&S!=="SCALE"){if(b===null){let _=w.geometry;b=new jt,b.name=_.name;for(let M in _.attributes)b.setAttribute(M,_.attributes[M]);for(let M in _.morphAttributes)b.morphAttributes[M]=_.morphAttributes[M];_.index!==null&&b.setIndex(_.index),b.morphTargetsRelative=_.morphTargetsRelative;for(let M of _.groups)b.addGroup(M.start,M.count,M.materialIndex);_.boundingBox!==null&&(b.boundingBox=_.boundingBox.clone()),_.boundingSphere!==null&&(b.boundingSphere=_.boundingSphere.clone()),b.drawRange.start=_.drawRange.start,b.drawRange.count=_.drawRange.count,b.userData=Object.assign({},_.userData),w.geometry=b}let v=l[S];b.setAttribute(S,new Oi(v.array,v.itemSize,v.normalized))}Ie.prototype.copy.call(w,m),this.parser.assignFinalMaterial(w),f.push(w)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},Mp="glTF",go=12,_p={JSON:1313821514,BIN:5130562},vd=class{constructor(t){this.name=Qt.KHR_BINARY_GLTF,this.content=null,this.body=null;let e=new DataView(t,0,go),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(t.slice(0,4))),version:e.getUint32(4,!0),length:e.getUint32(8,!0)},this.header.magic!==Mp)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-go,s=new DataView(t,go),a=0;for(;a<i;){let o=s.getUint32(a,!0);a+=4;let l=s.getUint32(a,!0);if(a+=4,l===_p.JSON){let c=new Uint8Array(t,go+a,o);this.content=n.decode(c)}else if(l===_p.BIN){let c=go+a;this.body=t.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Md=class{constructor(t,e){if(!e)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Qt.KHR_DRACO_MESH_COMPRESSION,this.json=t,this.dracoLoader=e,this.dracoLoader.preload()}decodePrimitive(t,e){let n=this.json,i=this.dracoLoader,s=t.extensions[this.name].bufferView,a=t.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=Ed[h]||h.toLowerCase();o[u]=a[h]}for(let h in t.attributes){let u=Ed[h]||h.toLowerCase();if(a[h]!==void 0){let d=n.accessors[t.attributes[h]],f=Yr[d.componentType];c[u]=f.name,l[u]=d.normalized===!0}}return e.getDependency("bufferView",s).then(function(h){return new Promise(function(u,d){i.decodeDracoFile(h,function(f){for(let m in f.attributes){let y=f.attributes[m],g=l[m];g!==void 0&&(y.normalized=g)}u(f)},o,c,Qe,d)})})}},bd=class{constructor(){this.name=Qt.KHR_TEXTURE_TRANSFORM}extendTexture(t,e){if((e.texCoord===void 0||e.texCoord===t.channel)&&e.offset===void 0&&e.rotation===void 0&&e.scale===void 0)return t;if(t=t.clone(),e.texCoord!==void 0&&(t.channel=e.texCoord),e.offset!==void 0&&t.offset.fromArray(e.offset),e.rotation!==void 0&&(t.rotation=e.rotation),e.scale!==void 0&&t.repeat.fromArray(e.scale),e.rotation!==void 0){let n=Math.cos(t.rotation),i=Math.sin(t.rotation);t.matrix.set(t.repeat.x*n,t.repeat.y*i,t.offset.x,-t.repeat.x*i,t.repeat.y*n,t.offset.y,0,0,1),t.matrixAutoUpdate=!1}return t.needsUpdate=!0,t}},wd=class{constructor(){this.name=Qt.KHR_MESH_QUANTIZATION}},Oc=class extends xi{constructor(t,e,n,i){super(t,e,n,i)}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i*3+i;for(let a=0;a!==i;a++)e[a]=n[s+a];return e}interpolate_(t,e,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=i-e,u=(n-e)/h,d=u*u,f=d*u,m=t*c,y=m-c,g=-2*f+3*d,p=f-d,x=1-g,w=p-d+u;for(let b=0;b!==o;b++){let S=a[y+b+o],v=a[y+b+l]*h,_=a[m+b+o],M=a[m+b]*h;s[b]=x*S+w*v+g*_+p*M}return s}},Rv=new $t,Sd=class extends Oc{interpolate_(t,e,n,i){let s=super.interpolate_(t,e,n,i);return Rv.fromArray(s).normalize().toArray(s),s}},Yn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Yr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},xp={9728:Se,9729:Ae,9984:kr,9985:Vl,9986:no,9987:si},yp={33071:cn,33648:Qi,10497:zn},Qu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Ed={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},us={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Cv={CUBICSPLINE:void 0,LINEAR:Cs,STEP:Rs},td={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Iv(r){return r.DefaultMaterial===void 0&&(r.DefaultMaterial=new le({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Xn})),r.DefaultMaterial}function Xs(r,t,e){for(let n in e.extensions)r[n]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[n]=e.extensions[n])}function Si(r,t){t.extras!==void 0&&(typeof t.extras=="object"?Object.assign(r.userData,t.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+t.extras))}function Pv(r,t,e){let n=!1,i=!1,s=!1;for(let c=0,h=t.length;c<h;c++){let u=t[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(s=!0),n&&i&&s)break}if(!n&&!i&&!s)return Promise.resolve(r);let a=[],o=[],l=[];for(let c=0,h=t.length;c<h;c++){let u=t[c];if(n){let d=u.POSITION!==void 0?e.getDependency("accessor",u.POSITION):r.attributes.position;a.push(d)}if(i){let d=u.NORMAL!==void 0?e.getDependency("accessor",u.NORMAL):r.attributes.normal;o.push(d)}if(s){let d=u.COLOR_0!==void 0?e.getDependency("accessor",u.COLOR_0):r.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return n&&(r.morphAttributes.position=h),i&&(r.morphAttributes.normal=u),s&&(r.morphAttributes.color=d),r.morphTargetsRelative=!0,r})}function Lv(r,t){if(r.updateMorphTargets(),t.weights!==void 0)for(let e=0,n=t.weights.length;e<n;e++)r.morphTargetInfluences[e]=t.weights[e];if(t.extras&&Array.isArray(t.extras.targetNames)){let e=t.extras.targetNames;if(r.morphTargetInfluences.length===e.length){r.morphTargetDictionary={};for(let n=0,i=e.length;n<i;n++)r.morphTargetDictionary[e[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Nv(r){let t,e=r.extensions&&r.extensions[Qt.KHR_DRACO_MESH_COMPRESSION];if(e?t="draco:"+e.bufferView+":"+e.indices+":"+ed(e.attributes):t=r.indices+":"+ed(r.attributes)+":"+r.mode,r.targets!==void 0)for(let n=0,i=r.targets.length;n<i;n++)t+=":"+ed(r.targets[n]);return t}function ed(r){let t="",e=Object.keys(r).sort();for(let n=0,i=e.length;n<i;n++)t+=e[n]+":"+r[e[n]]+";";return t}function Td(r){switch(r){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Dv(r){return r.search(/\.jpe?g($|\?)/i)>0||r.search(/^data\:image\/jpeg/)===0?"image/jpeg":r.search(/\.webp($|\?)/i)>0||r.search(/^data\:image\/webp/)===0?"image/webp":r.search(/\.ktx2($|\?)/i)>0||r.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Uv=new Pt,Ad=class{constructor(t={},e={}){this.json=t,this.extensions={},this.plugins={},this.options=e,this.cache=new Av,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,i=-1,s=!1,a=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);i=n&&l?parseInt(l[1],10):-1,s=o.indexOf("Firefox")>-1,a=s?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||s&&a<98?(this.textureLoader=new as(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new $a(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Os(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(t){this.extensions=t}setPlugins(t){this.plugins=t}parse(t,e){let n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][i.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:i.asset,parser:n,userData:{}};return Xs(s,o,i),Si(o,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();t(o)})}).catch(e)}_markDefs(){let t=this.json.nodes||[],e=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=e.length;i<s;i++){let a=e[i].joints;for(let o=0,l=a.length;o<l;o++)t[a[o]].isBone=!0}for(let i=0,s=t.length;i<s;i++){let a=t[i];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(t,e){e!==void 0&&(t.refs[e]===void 0&&(t.refs[e]=t.uses[e]=0),t.refs[e]++)}_getNodeRef(t,e,n){if(t.refs[e]<=1)return n;let i=n.clone(),s=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())s(h,o.children[c])};return s(n,i),i.name+="_instance_"+t.uses[e]++,i}_invokeOne(t){let e=Object.values(this.plugins);e.push(this);for(let n=0;n<e.length;n++){let i=t(e[n]);if(i)return i}return null}_invokeAll(t){let e=Object.values(this.plugins);e.unshift(this);let n=[];for(let i=0;i<e.length;i++){let s=t(e[i]);s&&n.push(s)}return n}getDependency(t,e){let n=t+":"+e,i=this.cache.get(n);if(!i){switch(t){case"scene":i=this.loadScene(e);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(e)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(e)});break;case"accessor":i=this.loadAccessor(e);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(e)});break;case"buffer":i=this.loadBuffer(e);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(e)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(e)});break;case"skin":i=this.loadSkin(e);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(e)});break;case"camera":i=this.loadCamera(e);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(t,e)}),!i)throw new Error("Unknown type: "+t);break}this.cache.add(n,i)}return i}getDependencies(t){let e=this.cache.get(t);if(!e){let n=this,i=this.json[t+(t==="mesh"?"es":"s")]||[];e=Promise.all(i.map(function(s,a){return n.getDependency(t,a)})),this.cache.add(t,e)}return e}loadBuffer(t){let e=this.json.buffers[t],n=this.fileLoader;if(e.type&&e.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+e.type+" buffer type is not supported.");if(e.uri===void 0&&t===0)return Promise.resolve(this.extensions[Qt.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(s,a){n.load(Xi.resolveURL(e.uri,i.path),s,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+e.uri+'".'))})})}loadBufferView(t){let e=this.json.bufferViews[t];return this.getDependency("buffer",e.buffer).then(function(n){let i=e.byteLength||0,s=e.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(t){let e=this,n=this.json,i=this.json.accessors[t];if(i.bufferView===void 0&&i.sparse===void 0){let a=Qu[i.type],o=Yr[i.componentType],l=i.normalized===!0,c=new o(i.count*a);return Promise.resolve(new Zt(c,a,l))}let s=[];return i.bufferView!==void 0?s.push(this.getDependency("bufferView",i.bufferView)):s.push(null),i.sparse!==void 0&&(s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(s).then(function(a){let o=a[0],l=Qu[i.type],c=Yr[i.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=i.byteOffset||0,f=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,m=i.normalized===!0,y,g;if(f&&f!==u){let p=Math.floor(d/f),x="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+p+":"+i.count,w=e.cache.get(x);w||(y=new c(o,p*f,i.count*f/h),w=new Ps(y,f/h),e.cache.add(x,w)),g=new ts(w,l,d%f/h,m)}else o===null?y=new c(i.count*l):y=new c(o,d,i.count*l),g=new Zt(y,l,m);if(i.sparse!==void 0){let p=Qu.SCALAR,x=Yr[i.sparse.indices.componentType],w=i.sparse.indices.byteOffset||0,b=i.sparse.values.byteOffset||0,S=new x(a[1],w,i.sparse.count*p),v=new c(a[2],b,i.sparse.count*l);o!==null&&(g=new Zt(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let _=0,M=S.length;_<M;_++){let T=S[_];if(g.setX(T,v[_*l]),l>=2&&g.setY(T,v[_*l+1]),l>=3&&g.setZ(T,v[_*l+2]),l>=4&&g.setW(T,v[_*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=m}return g})}loadTexture(t){let e=this.json,n=this.options,s=e.textures[t].source,a=e.images[s],o=this.textureLoader;if(a.uri){let l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(t,s,o)}loadTextureImage(t,e,n){let i=this,s=this.json,a=s.textures[t],o=s.images[e],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(e,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let d=(s.samplers||{})[a.sampler]||{};return h.magFilter=xp[d.magFilter]||Ae,h.minFilter=xp[d.minFilter]||si,h.wrapS=yp[d.wrapS]||zn,h.wrapT=yp[d.wrapT]||zn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Se&&h.minFilter!==Ae,i.associations.set(h,{textures:t}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(t,e){let n=this,i=this.json,s=this.options;if(this.sourceCache[t]!==void 0)return this.sourceCache[t].then(d=>d.clone());let a=i.images[t],o=self.URL||self.webkitURL,l=a.uri||"",c=!1,h;if(e.isKTX2Loader===!0&&a.bufferView!==void 0)h=n.getDependency("bufferView",a.bufferView).then(function(d){return new Promise(function(f,m){e.parse(d,f,m)})});else{if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(d){c=!0;let f=new Blob([d],{type:a.mimeType});return l=o.createObjectURL(f),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+t+" is missing URI and bufferView");h=Promise.resolve(l).then(function(d){return new Promise(function(f,m){let y=f;e.isImageBitmapLoader===!0&&(y=function(g){let p=new We(g);p.needsUpdate=!0,f(p)}),e.load(Xi.resolveURL(d,s.path),y,void 0,m)})})}let u=h.then(function(d){return c===!0&&o.revokeObjectURL(l),Si(d,a),d.userData.mimeType=a.mimeType||Dv(a.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),d});return this.sourceCache[t]=u,u}assignTexture(t,e,n,i){let s=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),s.extensions[Qt.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[Qt.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=s.associations.get(a);a=s.extensions[Qt.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),s.associations.set(a,l)}}return i!==void 0&&(a.colorSpace=i),t[e]=a,a})}assignFinalMaterial(t){let e=t.geometry,n=t.material,i=e.attributes.tangent===void 0,s=e.attributes.color!==void 0,a=e.attributes.normal===void 0;if(t.isPoints){let o="PointsMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new ns,hn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(t.isLine){let o="LineBasicMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Pr,hn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(i||s||a){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),s&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),s&&(l.vertexColors=!0),a&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}t.material=n}getMaterialType(){return le}loadMaterial(t){let e=this,n=this.json,i=this.extensions,s=n.materials[t],a,o={},l=s.extensions||{},c=[];if(l[Qt.KHR_MATERIALS_UNLIT]){let u=i[Qt.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,s,e))}else{let u=s.pbrMetallicRoughness||{};if(o.color=new Mt(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],Qe),o.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(e.assignTexture(o,"map",u.baseColorTexture,Ce)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(e.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(e.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(t)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(t,o)})))}s.doubleSided===!0&&(o.side=Pe);let h=s.alphaMode||td.OPAQUE;if(h===td.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===td.MASK&&(o.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&a!==Fe&&(c.push(e.assignTexture(o,"normalMap",s.normalTexture)),o.normalScale=new ft(1,1),s.normalTexture.scale!==void 0)){let u=s.normalTexture.scale;o.normalScale.set(u,u)}if(s.occlusionTexture!==void 0&&a!==Fe&&(c.push(e.assignTexture(o,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&a!==Fe){let u=s.emissiveFactor;o.emissive=new Mt().setRGB(u[0],u[1],u[2],Qe)}return s.emissiveTexture!==void 0&&a!==Fe&&c.push(e.assignTexture(o,"emissiveMap",s.emissiveTexture,Ce)),Promise.all(c).then(function(){let u=new a(o);return s.name&&(u.name=s.name),Si(u,s),e.associations.set(u,{materials:t}),s.extensions&&Xs(i,u,s),u})}createUniqueName(t){let e=ye.sanitizeNodeName(t||"");if(this.nodeNamesUsed.has(e)){let n=this.nodeNamesUsed.get(e)+1;return this.nodeNamesUsed.set(e,n),e+"_"+n}else return this.nodeNamesUsed.set(e,0),e}loadGeometries(t){let e=this,n=this.extensions,i=this.primitiveCache;function s(o){return n[Qt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,e).then(function(l){return vp(l,o,e)})}let a=[];for(let o=0,l=t.length;o<l;o++){let c=t[o],h=Nv(c),u=i[h];if(u)a.push(u.promise);else{let d;c.extensions&&c.extensions[Qt.KHR_DRACO_MESH_COMPRESSION]?d=s(c):d=vp(new jt,c,e),c.mode===Yn.TRIANGLE_STRIP?d=d.then(f=>ju(f,co)):c.mode===Yn.TRIANGLE_FAN&&(d=d.then(f=>ju(f,Hr))),i[h]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(t){let e=this,n=this.json,i=this.extensions,s=n.meshes[t],a=s.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?Iv(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(e.loadGeometries(a)),Promise.all(o).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let f=0,m=h.length;f<m;f++){let y=h[f],g=a[f],p,x=c[f];if(g.mode===Yn.TRIANGLES||g.mode===Yn.TRIANGLE_STRIP||g.mode===Yn.TRIANGLE_FAN||g.mode===void 0){let w=s.isSkinnedMesh===!0,b=y.hasAttribute("skinIndex")&&y.hasAttribute("skinWeight");w&&b===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),p=w&&b?new Ns(y,x):new Yt(y,x),p.isSkinnedMesh===!0&&p.normalizeSkinWeights()}else if(g.mode===Yn.LINES)p=new Ua(y,x);else if(g.mode===Yn.LINE_STRIP)p=new Ds(y,x);else if(g.mode===Yn.LINE_LOOP)p=new Fa(y,x);else if(g.mode===Yn.POINTS)p=new Us(y,x);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(p.geometry.morphAttributes).length>0&&Lv(p,s),p.name=e.createUniqueName(s.name||"mesh_"+t),Si(p,s),g.extensions&&Xs(i,p,g),e.assignFinalMaterial(p),u.push(p)}for(let f=0,m=u.length;f<m;f++)e.associations.set(u[f],{meshes:t,primitives:f});if(u.length===1)return s.extensions&&Xs(i,u[0],s),u[0];let d=new oe;s.extensions&&Xs(i,d,s),e.associations.set(d,{meshes:t});for(let f=0,m=u.length;f<m;f++)d.add(u[f]);return d})}loadCamera(t){let e,n=this.json.cameras[t],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?e=new Ge(ve.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(e=new Wi(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(e.name=this.createUniqueName(n.name)),Si(e,n),Promise.resolve(e)}loadSkin(t){let e=this.json.skins[t],n=[];for(let i=0,s=e.joints.length;i<s;i++)n.push(this._loadNodeShallow(e.joints[i]));return e.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",e.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let s=i.pop(),a=i,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let d=new Pt;s!==null&&d.fromArray(s.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',e.joints[c])}return new Da(o,l)})}loadAnimation(t){let e=this.json,n=this,i=e.animations[t],s=i.name?i.name:"animation_"+t,a=[],o=[],l=[],c=[],h=[];for(let u=0,d=i.channels.length;u<d;u++){let f=i.channels[u],m=i.samplers[f.sampler],y=f.target,g=y.node,p=i.parameters!==void 0?i.parameters[m.input]:m.input,x=i.parameters!==void 0?i.parameters[m.output]:m.output;y.node!==void 0&&(a.push(this.getDependency("node",g)),o.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",x)),c.push(m),h.push(y))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],m=u[2],y=u[3],g=u[4],p=[];for(let w=0,b=d.length;w<b;w++){let S=d[w],v=f[w],_=m[w],M=y[w],T=g[w];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();let R=n._createAnimationTracks(S,v,_,M,T);if(R)for(let L=0;L<R.length;L++)p.push(R[L])}let x=new Fs(s,void 0,p);return Si(x,i),x})}createNodeMesh(t){let e=this.json,n=this,i=e.nodes[t];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(s){let a=n._getNodeRef(n.meshCache,i.mesh,s);return i.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=i.weights.length;l<c;l++)o.morphTargetInfluences[l]=i.weights[l]}),a})}loadNode(t){let e=this.json,n=this,i=e.nodes[t],s=n._loadNodeShallow(t),a=[],o=i.children||[];for(let c=0,h=o.length;c<h;c++)a.push(n.getDependency("node",o[c]));let l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,Uv)});for(let f=0,m=u.length;f<m;f++)h.add(u[f]);if(h.userData.pivot!==void 0&&u.length>0){let f=h.userData.pivot,m=u[0];h.pivot=new P().fromArray(f),h.position.x-=f[0],h.position.y-=f[1],h.position.z-=f[2],m.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(t){let e=this.json,n=this.extensions,i=this;if(this.nodeCache[t]!==void 0)return this.nodeCache[t];let s=e.nodes[t],a=s.name?i.createUniqueName(s.name):"",o=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(t)});return l&&o.push(l),s.camera!==void 0&&o.push(i.getDependency("camera",s.camera).then(function(c){return i._getNodeRef(i.cameraCache,s.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(t)}).forEach(function(c){o.push(c)}),this.nodeCache[t]=Promise.all(o).then(function(c){let h;if(s.isBone===!0?h=new Ir:c.length>1?h=new oe:c.length===1?h=c[0]:h=new Ie,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(s.name&&(h.userData.name=s.name,h.name=a),Si(h,s),s.extensions&&Xs(n,h,s),s.matrix!==void 0){let u=new Pt;u.fromArray(s.matrix),h.applyMatrix4(u)}else s.translation!==void 0&&h.position.fromArray(s.translation),s.rotation!==void 0&&h.quaternion.fromArray(s.rotation),s.scale!==void 0&&h.scale.fromArray(s.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(s.mesh!==void 0&&i.meshCache.refs[s.mesh]>1){let u=i.associations.get(h);i.associations.set(h,{...u})}return i.associations.get(h).nodes=t,h}),this.nodeCache[t]}loadScene(t){let e=this.extensions,n=this.json.scenes[t],i=this,s=new oe;n.name&&(s.name=i.createUniqueName(n.name)),Si(s,n),n.extensions&&Xs(e,s,n);let a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(i.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++){let d=l[h];d.parent!==null?s.add(qr(d)):s.add(d)}let c=h=>{let u=new Map;for(let[d,f]of i.associations)(d instanceof hn||d instanceof We)&&u.set(d,f);return h.traverse(d=>{let f=i.associations.get(d);f!=null&&u.set(d,f)}),u};return i.associations=c(s),s})}_createAnimationTracks(t,e,n,i,s){let a=[],o=t.name?t.name:t.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}us[s.path]===us.weights?(c(t),t.isGroup&&t.children.forEach(c)):l.push(o);let h;switch(us[s.path]){case us.weights:h=Hi;break;case us.rotation:h=Vi;break;case us.translation:case us.scale:h=rs;break;default:switch(n.itemSize){case 1:h=Hi;break;case 2:case 3:default:h=rs;break}break}let u=i.interpolation!==void 0?Cv[i.interpolation]:Cs,d=this._getArrayFromAccessor(n);for(let f=0,m=l.length;f<m;f++){let y=new h(l[f]+"."+us[s.path],e.array,d,u);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(y),a.push(y)}return a}_getArrayFromAccessor(t){let e=t.array;if(t.normalized){let n=Td(e.constructor),i=new Float32Array(e.length);for(let s=0,a=e.length;s<a;s++)i[s]=e[s]*n;e=i}return e}_createCubicSplineTrackInterpolant(t){t.createInterpolant=function(n){let i=this instanceof Vi?Sd:Oc;return new i(this.times,this.values,this.getValueSize()/3,n)},t.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Fv(r,t,e){let n=t.attributes,i=new yn;if(n.POSITION!==void 0){let o=e.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(i.set(new P(l[0],l[1],l[2]),new P(c[0],c[1],c[2])),o.normalized){let h=Td(Yr[o.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let s=t.targets;if(s!==void 0){let o=new P,l=new P;for(let c=0,h=s.length;c<h;c++){let u=s[c];if(u.POSITION!==void 0){let d=e.json.accessors[u.POSITION],f=d.min,m=d.max;if(f!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(m[2]))),d.normalized){let y=Td(Yr[d.componentType]);l.multiplyScalar(y)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}r.boundingBox=i;let a=new Ze;i.getCenter(a.center),a.radius=i.min.distanceTo(i.max)/2,r.boundingSphere=a}function vp(r,t,e){let n=t.attributes,i=[];function s(a,o){return e.getDependency("accessor",a).then(function(l){r.setAttribute(o,l)})}for(let a in n){let o=Ed[a]||a.toLowerCase();o in r.attributes||i.push(s(n[a],o))}if(t.indices!==void 0&&!r.index){let a=e.getDependency("accessor",t.indices).then(function(o){r.setIndex(o)});i.push(a)}return Jt.workingColorSpace!==Qe&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Jt.workingColorSpace}" not supported.`),Si(r,t),Fv(r,t,e),Promise.all(i).then(function(){return t.targets!==void 0?Pv(r,t.targets,e):r})}var Bc=class extends Ka{constructor(t){super(t),this.type=en}parse(t){let a=function(M,T){switch(M){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(T||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(T||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(T||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(T||""))}},u=function(M,T,R){T=T||1024;let U=M.pos,D=-1,F=0,V="",N=String.fromCharCode.apply(null,new Uint16Array(M.subarray(U,U+128)));for(;0>(D=N.indexOf(`
`))&&F<T&&U<M.byteLength;)V+=N,F+=N.length,U+=128,N=String.fromCharCode.apply(null,new Uint16Array(M.subarray(U,U+128)));return-1<D?(R!==!1&&(M.pos+=F+D+1),V+N.slice(0,D)):!1},d=function(M){let T=/^#\?(\S+)/,R=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,L=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,U=/^\s*FORMAT=(\S+)\s*$/,D=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,F={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},V,N;for((M.pos>=M.byteLength||!(V=u(M)))&&a(1,"no header found"),(N=V.match(T))||a(3,"bad initial token"),F.valid|=1,F.programtype=N[1],F.string+=V+`
`;V=u(M),V!==!1;){if(F.string+=V+`
`,V.charAt(0)==="#"){F.comments+=V+`
`;continue}if((N=V.match(R))&&(F.gamma=parseFloat(N[1])),(N=V.match(L))&&(F.exposure=parseFloat(N[1])),(N=V.match(U))&&(F.valid|=2,F.format=N[1]),(N=V.match(D))&&(F.valid|=4,F.height=parseInt(N[1],10),F.width=parseInt(N[2],10)),F.valid&2&&F.valid&4)break}return F.valid&2||a(3,"missing format specifier"),F.valid&4||a(3,"missing image size specifier"),F},f=function(M,T,R){let L=T;if(L<8||L>32767||M[0]!==2||M[1]!==2||M[2]&128)return new Uint8Array(M);L!==(M[2]<<8|M[3])&&a(3,"wrong scanline width");let U=new Uint8Array(4*T*R);U.length||a(4,"unable to allocate buffer space");let D=0,F=0,V=4*L,N=new Uint8Array(4),k=new Uint8Array(V),W=R;for(;W>0&&F<M.byteLength;){F+4>M.byteLength&&a(1),N[0]=M[F++],N[1]=M[F++],N[2]=M[F++],N[3]=M[F++],(N[0]!=2||N[1]!=2||(N[2]<<8|N[3])!=L)&&a(3,"bad rgbe scanline format");let H=0,Z;for(;H<V&&F<M.byteLength;){Z=M[F++];let rt=Z>128;if(rt&&(Z-=128),(Z===0||H+Z>V)&&a(3,"bad scanline data"),rt){let Et=M[F++];for(let Y=0;Y<Z;Y++)k[H++]=Et}else k.set(M.subarray(F,F+Z),H),H+=Z,F+=Z}let lt=L;for(let rt=0;rt<lt;rt++){let Et=0;U[D]=k[rt+Et],Et+=L,U[D+1]=k[rt+Et],Et+=L,U[D+2]=k[rt+Et],Et+=L,U[D+3]=k[rt+Et],D+=4}W--}return U},m=function(M,T,R,L){let U=M[T+3],D=Math.pow(2,U-128)/255;R[L+0]=M[T+0]*D,R[L+1]=M[T+1]*D,R[L+2]=M[T+2]*D,R[L+3]=1},y=function(M,T,R,L){let U=M[T+3],D=Math.pow(2,U-128)/255;R[L+0]=ls.toHalfFloat(Math.min(M[T+0]*D,65504)),R[L+1]=ls.toHalfFloat(Math.min(M[T+1]*D,65504)),R[L+2]=ls.toHalfFloat(Math.min(M[T+2]*D,65504)),R[L+3]=ls.toHalfFloat(1)},g=new Uint8Array(t);g.pos=0;let p=d(g),x=p.width,w=p.height,b=f(g.subarray(g.pos),x,w),S,v,_;switch(this.type){case Je:_=b.length/4;let M=new Float32Array(_*4);for(let R=0;R<_;R++)m(b,R*4,M,R*4);S=M,v=Je;break;case en:_=b.length/4;let T=new Uint16Array(_*4);for(let R=0;R<_;R++)y(b,R*4,T,R*4);S=T,v=en;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:x,height:w,data:S,header:p.string,gamma:p.gamma,exposure:p.exposure,type:v,colorSpace:Qe,minFilter:Ae,magFilter:Ae,generateMipmaps:!1,flipY:!0}}setDataType(t){return this.type=t,this}};var kc=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Ov=new Wi(-1,1,1,-1,0,1),Rd=class extends jt{constructor(){super(),this.setAttribute("position",new qt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new qt([0,2,0,0,2,0],2))}},Bv=new Rd,zc=class{constructor(t){this._mesh=new Yt(Bv,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Ov)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var Hc=class extends kc{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof vn?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Rc.clone(t.uniforms),this.material=new vn({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new zc(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Lt=.7404,kv=.063,zv=.088,ds=6,qs=18,Hv="A23456789TJQK",Vv="SHDC";function bp(r){return r.onBeforeCompile=t=>{t.vertexShader=`attribute vec2 cuv; varying vec2 vCuv;
`+t.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vCuv = cuv;`),t.fragmentShader=`varying vec2 vCuv;
`+t.fragmentShader.replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
vec2 cp = abs(vCuv) - vec2(.0315, .044) + .0034; if (length(max(cp, 0.)) > .0034) discard;`)},r}var Gc=class extends oe{constructor(t){super();let e=(ds+1)*(qs+1);this.pos=new Float32Array(e*3);let n=new Float32Array(e*3),i=new Float32Array(e*2),s=new Float32Array(e*2),a=new Float32Array(e*2),o=[],l=[];for(let h=0,u=0;h<=qs;h+=1)for(let d=0;d<=ds;d+=1,u+=1){let f=(d/ds-.5)*kv,m=(h/qs-.5)*zv;if(this.pos.set([f,0,m],u*3),n.set([0,1,0],u*3),a.set([f,m],u*2),s.set([d/ds,h/qs],u*2),d<ds&&h<qs){let y=u,g=u+1,p=u+ds+1,x=p+1;o.push(y,p,g,g,p,x),l.push(y,g,p,g,x,p)}}let c=(h,u,d)=>{let f=new jt;return f.setAttribute("position",new Zt(new Float32Array(this.pos),3)),f.setAttribute("normal",new Zt(n.map(m=>m*d),3)),f.setAttribute("uv",new Zt(u,2)),f.setAttribute("cuv",new Zt(a,2)),f.setIndex(h),f};this.face=new Yt(c(o,i,1),t.face),this.back=new Yt(c(l,s,-1),t.back);for(let h of[this.face,this.back])h.castShadow=h===this.back,h.receiveShadow=!0,h.frustumCulled=!1,this.add(h);this.curl=0,this.set("AS")}set(t){this.code=t;let e=Hv.indexOf(t[0]),n=Vv.indexOf(t[1]),i=this.face.geometry.attributes.uv;for(let s=0,a=0;s<=qs;s+=1)for(let o=0;o<=ds;o+=1,a+=1)i.setXY(a,(e+.004+o/ds*.992)/13,(n+.004+s/qs*.992)/4);i.needsUpdate=!0}bend(t,e=1.42,n=-.02){if(t===this.curl)return;this.curl=t;let i=.022;for(let s of[this.face,this.back]){let a=s.geometry.attributes.position,o=s.geometry.attributes.normal,l=s===this.face?1:-1;for(let c=0;c<a.count;c+=1){let h=this.pos[c*3],u=this.pos[c*3+2],d=u-n;if(d<=0){a.setXYZ(c,h,0,u),o.setXYZ(c,0,l,0);continue}let f=e*t,m=Math.min(1,d/i)*f,y=i/Math.max(f,1e-4),g=Math.max(0,d-i),p=-(y*(1-Math.cos(m))+g*Math.sin(f)),x=n+y*Math.sin(m)+g*Math.cos(f);a.setXYZ(c,h,p,x),o.setXYZ(c,0,Math.cos(m)*l,Math.sin(m)*l)}a.needsUpdate=!0,o.needsUpdate=!0}}};function Ep(r){let t={roughness:.4};return{face:bp(new le({...t,map:r("deck.webp",!0)})),back:bp(new le({...t,map:r("back.webp",!0)}))}}var wp=[500,100,25,5,1],Ks=.0195,Kr=.0033,Ys=28,Sp=150;function Gv(r){let t=[],e=[],n=[],i=[],s=[[Ks-9e-4,0,-.5],[Ks,7e-4,0],[Ks,Kr-7e-4,0],[Ks-9e-4,Kr,.5]];for(let o=0;o<=Ys;o+=1){let l=o/Ys*Math.PI*2,c=Math.cos(l),h=Math.sin(l);s.forEach(([u,d,f],m)=>{let y=Math.hypot(1,f);t.push(u*c,d,u*h),e.push(c/y,f/y,h/y),n.push((r+.004+o/Ys*.992)/5,.99-.18*(m/3))})}for(let o=0;o<Ys;o+=1)for(let l=0;l<3;l+=1){let c=o*4+l,h=c+4;i.push(c,c+1,h,h,c+1,h+1)}for(let[o,l]of[[Kr,1],[0,-1]]){let c=t.length/3;t.push(0,o,0),e.push(0,l,0),n.push((r+.5)/5,.4);for(let h=0;h<=Ys;h+=1){let u=h/Ys*Math.PI*2,d=Math.cos(u),f=Math.sin(u);t.push((Ks-9e-4)*d,o,(Ks-9e-4)*f),e.push(0,l,0),n.push((r+.5+.487*d)/5,.4+.39*f)}for(let h=1;h<=Ys;h+=1)l>0?i.push(c,c+h+1,c+h):i.push(c,c+h,c+h+1)}let a=new jt;return a.setAttribute("position",new qt(t,3)),a.setAttribute("normal",new qt(e,3)),a.setAttribute("uv",new qt(n,2)),a.setIndex(i),a}function Wv(r){let t=Math.max(0,Math.round(r)),e={};return e[1]=t%5+(t>=20?5:0),t-=e[1],e[5]=t/5%5+(t>=60?5:0),t-=e[5]*5,e[25]=t/25%4+(t>=250?4:0),t-=e[25]*25,e[500]=Math.floor(t/500)>1?Math.floor(t/500)-1:0,t-=e[500]*500,e[100]=t/100,e}var Vc=r=>{let t=Math.sin(r*127.1)*43758.5453;return t-Math.floor(t)},Wc=class extends oe{constructor(t){super();let e=new le({map:t("chips5.webp",!0),roughness:.52});this.meshes=wp.map((n,i)=>{let s=new Vn(Gv(i),e,Sp);return s.castShadow=s.receiveShadow=!0,s.frustumCulled=!1,s.count=0,this.add(s),s}),this.piles=new Map,this.dirty=!0,this.unit=1,this.tray(e)}tray(t){let e=[1,1,2,2,3,3],n=23,i=new Pt,s=new $t().setFromAxisAngle(new P(1,0,0),Math.PI/2),a=new $t,o=new P(0,1,0),l=new P(1,1,1);for(let c of[1,2,3]){let h=e.map((f,m)=>f===c?m:-1).filter(f=>f>=0),u=new Vn(this.meshes[c].geometry,t,h.length*n),d=0;for(let f of h)for(let m=0;m<n;m+=1)u.setMatrixAt(d++,i.compose(new P(.315+(f-2.5)*.0415,Lt+.0165,-.585+m*(Kr+5e-5)),s.clone().multiply(a.setFromAxisAngle(o,Vc(f*31+m)*6.283)),l));u.castShadow=u.receiveShadow=!0,u.frustumCulled=!1,this.add(u)}}pile(t,e,n,i=1){return this.piles.has(t)||this.piles.set(t,{amount:0,at:new P(e,Lt,n),flip:i,seed:this.piles.size*17+3}),this.piles.get(t)}set(t,e){this.piles.get(t).amount=Math.max(0,e),this.dirty=!0}drop(t){this.piles.delete(t),this.dirty=!0}layout(t){let e=Wv(Math.ceil(t.amount/this.unit)),n=[];wp.forEach((l,c)=>{for(let h=e[l];h>0;h-=12)n.push([c,Math.min(12,h)])});let i=Math.max(1,Math.ceil(n.length/2)),s=n.map(([l,c],h)=>{let u=h%2,d=Math.floor(h/2);return{kind:l,n:c,x:(d-(i-1)/2)*.0415+u*.0205,z:u*.0362}}),a=s.reduce((l,c)=>l+c.x,0)/(s.length||1),o=s.reduce((l,c)=>l+c.z,0)/(s.length||1);for(let l of s)l.x=t.flip*(l.x-a),l.z=t.flip*(l.z-o);return s}feel(t){let e=this.piles.get(t);return{at:e.at,columns:this.layout(e).map(n=>({x:n.x,z:n.z,r:Ks+6e-4,h:n.n*Kr}))}}draw(){if(!this.dirty)return;this.dirty=!1;let t=[0,0,0,0,0],e=new Pt,n=new $t,i=new P(0,1,0),s=new P,a=new P(1,1,1);for(let o of this.piles.values())this.layout(o).forEach(({kind:l,n:c,x:h,z:u},d)=>{for(let f=0;f<c&&t[l]<Sp;f+=1){let m=o.seed*31+d*13+f;s.set(o.at.x+h+(Vc(m)-.5)*.0016,o.at.y+f*Kr,o.at.z+u+(Vc(m+.5)-.5)*.0016),this.meshes[l].setMatrixAt(t[l]++,e.compose(s,n.setFromAxisAngle(i,Vc(m+.25)*6.283),a))}});this.meshes.forEach((o,l)=>{o.count=t[l],o.instanceMatrix.needsUpdate=!0})}};var te={io:r=>r*r*(3-2*r),out:r=>1-(1-r)**3,in:r=>r*r,line:r=>r},xo=new Set;function ce(r,t,e=te.io){return new Promise(n=>{if(r<=0){t(1),n();return}xo.add({t:0,seconds:r,step:t,curve:e,done:n})})}var wt=r=>ce(r,()=>{},te.line);function Tp(r){for(let t of[...xo])t.t=Math.min(1,t.t+r/t.seconds),t.step(t.curve(t.t)),t.t>=1&&(xo.delete(t),t.done())}var Ap=()=>xo.clear(),Rp=()=>xo.size;var fs=(r,t,e)=>new P(r,t,e),Xv={curl:[70,74,77,78],spread:0},qv={curl:[8,9,11,14],thumb:4,spread:.7},Cd={curl:[14,17,21,26],thumb:6,spread:.35},Xc=null;function Yv(){if(!Xc){let r=(t,e)=>new Yt(new _i(t.map(([n,i])=>new ft(n,i)),32),new le(e));Xc=new oe,Xc.add(r([[0,.002],[.029,.002],[.031,.008],[.0325,.033],[0,.033]],{color:new Mt().setRGB(.55,.2,.03),roughness:.1,transparent:!0,opacity:.86}),r([[0,0],[.031,0],[.033,.004],[.0365,.08],[.0345,.08],[.0325,.01]],{color:16777215,roughness:.04,metalness:.1,envMapIntensity:2.2,transparent:!0,opacity:.24,side:Pe,depthWrite:!1}))}return Xc.clone()}var bn=class{constructor(t,e){this.p=t,this.sides=e,this.tokens={};for(let n of e)this.tokens[n]=t.hands[n].token}mine(t){return this.p.hands[t].token===this.tokens[t]}get on(){return this.sides.every(t=>this.mine(t))}async to(t,e,n=0,i=te.io){if(!this.on)return!1;let s=Object.keys(t).filter(o=>this.p.resting(o)&&t[o].at.z>-.75);if(s.length&&!await this.to(Object.fromEntries(s.map(o=>[o,{...this.p.edge(o),pace:24}])),.3,0,te.in))return!1;let a=Object.entries(t).map(([o,l])=>{let c=this.p.hand(o,l,e,n,i);return this.tokens[o]=this.p.hands[o].token,c});return(await Promise.all(a)).every(Boolean)}async hold(t){return await wt(t),this.on}home(t=.6){for(let e of this.sides)this.mine(e)&&this.p.goHome(e,t)}},qc=r=>r==="L"?1:-1,yo=(r,t)=>r.rootPos(r.bones["upper"+t],fs(0,0,0)),Zs=(r,t,[e,n,i],s,a)=>{let o=yo(r,t).add(fs(e*qc(t),n,i));return{at:o,aim:o.clone().add(fs(s[0]*qc(t),s[1],s[2]).normalize().multiplyScalar(.14)),tip:0,pace:17,...a,roll:(a.roll||0)*qc(t)}},Yc={async wave(r,t){let e=new bn(r,["R"]),n=t?[-.07,-.01,.42]:[.09,.03,.27],i=s=>({R:Zs(r,"R",[n[0]+s*.035,n[1],n[2]],[s*.42,1,.16],{...qv,tip:82})});if(await e.to(i(0),.5,.02)){for(let s of[.9,-.7,.9,-.7,0])if(!await e.to(i(s),.19))break}e.home()},async thumb(r,t){let e=new bn(r,["R"]),n=t?[-.05,-.13,.44]:[0,-.08,.33],i=s=>({R:Zs(r,"R",[n[0],n[1]+s,n[2]],[-.3,.5,1],{...Xv,spread:2.3,thumb:-34,roll:84})});await e.to(i(0),.5,.02)&&await e.to(i(.025),.14)&&await e.to(i(0),.18)&&await e.hold(.9),e.home()},async clap(r,t,{clap:e}){let n=new bn(r,["L","R"]),i=yo(r,"L").x+yo(r,"R").x,s=t?-.16:-.11,a=t?.4:.29,o=l=>Object.fromEntries(["L","R"].map(c=>{let h=Zs(r,c,[0,s+(c==="L"?-.012:.012),a],[-.1,.62,.8],{curl:[4,5,6,8],thumb:4,spread:.1,roll:90,pace:60}),u=i/2+qc(c)*l-h.at.x;return h.at.x+=u,h.aim.x+=u,[c,h]}));if(await n.to(o(.085),.5,.02))for(let l=0;l<6&&!(!await n.to(o(.019),.11,0,te.in)||(e(),!await n.to(o(.07),.15,0,te.out)));l+=1);n.home()},async chin(r,t,e){if(t)return Yc.drum(r,t,e);let n=new bn(r,["R"]),i=r.rootPos(r.bones.head,fs(0,0,0)),s=fs(i.x-.035,i.y+r.chin,i.z+.135);await n.to({R:{at:s,aim:s.clone().add(fs(.05,.13,-.02)),tip:-78,roll:-14,curl:[44,62,68,72],thumb:14,spread:0,pace:13}},.65,.01)&&await n.hold(1.8),n.home(.7)},async point(r,t){let e=new bn(r,["R"]),n=t?[-.05,-.12,.44]:[0,-.06,.32],i=s=>({R:Zs(r,"R",[n[0],n[1]+s*.02,n[2]+s*.03],[-.12,.16+s*.1,1],{curl:[5,70,75,78],thumb:20,spread:0,roll:40})});if(await e.to(i(0),.5,.02)){for(let s of[1,0,1,0])if(!await e.to(i(s),.17))break}e.on&&await e.hold(.4),e.home()},async shrug(r,t){let e=new bn(r,["L","R"]),n=t?[-.03,-.15,.4]:[.1,-.13,.26],i=s=>Object.fromEntries(["L","R"].map(a=>[a,Zs(r,a,[n[0],n[1]+s*.03,n[2]],[.45,.3,1],{...Cd,spread:.6,roll:150})]));await e.to(i(0),.5,.01)&&(ce(.25,s=>{r.shoulders=s}),await e.to(i(1),.25)&&await e.hold(.7),ce(.35,s=>{r.shoulders=1-s})),e.home()},async heart(r,t){if(t)return Yc.thumb(r,t);let e=new bn(r,["R"]),n=yo(r,"R");n.set((n.x+yo(r,"L").x)/2-.035,n.y-.14,n.z+.2),await e.to({R:{at:n,aim:n.clone().add(fs(.13,.05,-.015)),tip:-88,roll:0,...Cd,spread:.15,pace:14}},.55,0)&&await e.hold(1.1),e.home()},async offer(r,t){let e=new bn(r,["R"]),n=t?[-.06,-.15,.43]:[.03,-.12,.31];await e.to({R:Zs(r,"R",n,[-.05,.14,1],{...Cd,roll:150})},.55,.02)&&await e.hold(.9),e.home()},async toast(r,t){let e=new bn(r,["R"]),n=r.palms.R,i=Yv(),s=t?[-.05,-.15,.42]:[.02,-.12,.28],a=new $t;i.userData.gone=!1,r.root.add(i),r.keep=()=>{if(!e.on){o();return}i.position.copy(fs(.004,.088,-.043)).applyQuaternion(n.group.quaternion).add(n.group.position),i.quaternion.copy(a),i.position.y-=.022};let o=()=>{i.removeFromParent(),r.keep=null},l=c=>({R:Zs(r,"R",[s[0],s[1]+c*.13,s[2]+c*.03],[-.42,.12,1],{curl:[44,46,48,52],thumb:30,spread:.1,roll:84})});await e.to(l(0),.55,.02)&&await e.to(l(1),.4)&&await e.hold(.9),e.on&&await e.to(l(0),.35),e.on&&(r.goHome("R",.6),e.tokens.R=r.hands.R.token,await wt(.55)),o()},async drum(r,t,{tap:e}){let n=new bn(r,["R"]),i=r.desk.R,s=a=>({R:{...r.copy(i),tip:0,curl:i.curl.map((o,l)=>o-(l===a?26:0)),pace:34}});if(await n.to(s(-1),.4,.02))t:for(let a=0;a<3;a+=1){for(let o of[3,2,1,0]){if(!await n.to(s(o),.055))break t;e()}if(!await n.to(s(-1),.2))break}n.home()}},Cp={hello:["wave",{smile:1,browUp:.4},"nod"],nice_hand:["thumb",{smile:.9,browUp:.3},"nod"],well_played:["clap",{smile:.9,browUp:.2}],thinking:["chin",{frown:.4,browUp:.3}],haha:[null,{smile:1,browUp:.5},"laugh"],wow:["shrug",{smile:.3,browUp:1}],bad_beat:[null,{frown:.9},"shake"],nice_bluff:["point",{smile:.9,browUp:.5},"nod"],good_luck:["offer",{smile:.8,browUp:.2},"nod"],thanks:["heart",{smile:1,browUp:.2},"nod"],cheers:["toast",{smile:1,browUp:.3},"nod"],gg:["clap",{smile:1,browUp:.3},"nod"],hurry_up:["drum",{frown:.6}],you_are_bluffing:["point",{smile:.4,browUp:.8}],i_was_bluffing:[null,{smile:1,browUp:.7},"nod"],lucky:["shrug",{smile:.5,browUp:.8}],congrats:["clap",{smile:.9,browUp:.3}],not_this_time:[null,{smile:.3,frown:.3},"shake"],all_in_oh_no:[null,{frown:1},"shake"],all_in_that_hurts:["heart",{frown:1},"shake"],all_in_no_way:["shrug",{frown:.8,browUp:.6},"shake"],all_in_come_on:["shrug",{frown:1}]},Kv={nod:r=>ce(1.1,t=>{r.gesture.pitch=Math.sin(t*Math.PI*4)*.075*Math.sin(t*Math.PI)},te.line),shake:r=>ce(1.7,t=>{r.gesture.yaw=Math.sin(t*Math.PI*5)*.17*Math.sin(t*Math.PI),r.gesture.pitch=.1*Math.sin(t*Math.PI)},te.line),laugh:r=>ce(1.9,t=>{let e=Math.sin(t*Math.PI);r.gesture.pitch=-.12*e,r.gesture.heave=Math.abs(Math.sin(t*Math.PI*8))*e,r.shoulders=r.gesture.heave*.55},te.line)};async function Id(r,t,e,n){let[i,s,a]=Cp[t]||[];if(!s)return;let o=r.mood,l=r.mood={smile:(s.smile||0)*2.4,frown:(s.frown||0)*2.4,browUp:(s.browUp||0)*1.5},c=["L","R"].every(u=>!r.films[u]&&r.resting(u))&&!r.carrying;a&&!e&&Kv[a](r);let h=c&&Yc[i||""]?Yc[i](r,e,n):null;if(e&&h){let u=r.upright={},d=()=>{r.upright===u&&(r.upright=!1)};h.then(d,d)}await Promise.all([h,wt(2.2)]),r.mood===l&&(r.mood=o)}var t2=Object.keys(Cp);var Ei=(r,t,e)=>new Mt().setRGB(r,t,e),Un=r=>new le(r),Cn=(r,t,e=48)=>{let n=new Yt(new _i(r.map(([i,s])=>new ft(i,s)),e),t);return n.castShadow=n.receiveShadow=!0,n},ps=r=>{let t=Math.sin(r*127.1)*43758.5453;return t-Math.floor(t)};function Kc(r=[.12,.13,.14],t=.03,e=.5){let n=Un({color:Ei(...r),roughness:.03,metalness:0,envMapIntensity:2.4,transparent:!0,depthWrite:!1,side:Pe});return n.onBeforeCompile=i=>{i.fragmentShader=i.fragmentShader.replace("#include <opaque_fragment>",`float rim = pow( 1. - abs( dot( normal, normalize( vViewPosition ) ) ), 2.2 ); diffuseColor.a = clamp( mix( ${t.toFixed(2)}, ${e.toFixed(2)}, rim ) + min( .6, dot( outgoingLight, vec3( .3 ) ) * smoothstep( .5, 1.6, outgoingLight.g ) ), 0., 1. );
#include <opaque_fragment>`)},n}function Ip(r,t){let e=Un({color:Ei(...r),roughness:.08,envMapIntensity:1.2});return e.onBeforeCompile=n=>{n.fragmentShader=n.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = outgoingLight * .3 + mix( vec3( ${r.map(i=>i.toFixed(3))} ), vec3( ${t.map(i=>i.toFixed(3))} ), pow( 1. - abs( dot( normal, normalize( vViewPosition ) ) ), 1.3 ) ) * .8;
#include <opaque_fragment>`)},e}var Pp=(r,t)=>{let e=document.createElement("canvas");e.width=e.height=r,t(e.getContext("2d"),r);let n=new Gn(e);return n.wrapS=n.wrapT=zn,n};function Pd(r,t,e){let n=r.geometry.attributes.position,i=r.geometry.attributes.uv;for(let s=0;s<n.count;s+=1)i.setXY(s,.5+n.getX(s)/t*.5*e,.5+n.getZ(s)/t*.5*e);return r}var Lp=(r,t,e)=>{let n=new Yt(new Wa(new Bi(r.map(([i,s])=>new P(i,s,0))),28,t,10),e);return n.castShadow=!0,n},Zv={coffee({tex:r}){let t=Un({color:Ei(.86,.84,.8),roughness:.16}),e=new oe,n=Cn([[0,.003],[.024,.003],[.026,0],[.03,.001],[.048,.006],[.0625,.0115],[.0632,.0128],[.062,.0135],[.046,.0085],[.029,.0052],[0,.0052]],t),i=Cn([[0,.006],[.02,.006],[.0215,.009],[.027,.014],[.0345,.026],[.0385,.042],[.0402,.0565],[.0398,.0575],[.0388,.0568],[.037,.043],[.033,.028],[.02,.016],[0,.015]],t),s=Pd(Cn([[.0381,.0512],[.037,.0508],[0,.0508]],Un({map:r("gifts/gift_coffee.webp",!0),roughness:.32})),.0381,.98);e.add(n,i,s,Lp([[.0365,.047],[.05,.0495],[.0585,.041],[.053,.028],[.034,.0225]],.0036,t));let a=new Yt(new Ga(.009,20,12),Un({color:Ei(.75,.74,.72),metalness:1,roughness:.18}));a.scale.set(1.5,.3,1),a.position.set(-.022,.0125,.046);let o=new Yt(new za(.0016,.055,4,8),a.material);return o.rotation.set(0,0,Math.PI/2+.05),o.position.set(.016,.0145,.046),a.castShadow=o.castShadow=!0,e.add(a,o),e},beer(){let r=new oe,t=Pp(256,(o,l)=>{o.fillStyle="#000",o.fillRect(0,0,l,l);for(let c=0;c<420;c+=1)o.fillStyle=`rgba(255,255,255,${.25+ps(c)*.6})`,o.beginPath(),o.arc(ps(c+.3)*l,ps(c+.6)*l,.5+ps(c+.9)*1.3,0,7),o.fill()}),e=Ip([.46,.13,.002],[.95,.36,.012]);e.emissive=Ei(1.6,.8,.2),e.emissiveMap=t;let n=Pp(256,(o,l)=>{o.fillStyle="#999",o.fillRect(0,0,l,l);for(let c=0;c<1500;c+=1){let h=Math.round(100+ps(c)*155);o.fillStyle=`rgb(${h},${h},${h})`,o.beginPath(),o.arc(ps(c+.3)*l,ps(c+.6)*l,1+ps(c+.9)*4,0,7),o.fill()}}),i=Kc();r.add(Cn([[0,.011],[.0325,.011],[.034,.02],[.034,.098],[0,.098]],e)),r.add(Cn([[.0343,.0965],[.0345,.112],[.0365,.12],[.036,.127],[.029,.1335],[.015,.136],[0,.1355]],Un({color:Ei(.93,.86,.7),roughness:.95,bumpMap:n,bumpScale:.6,emissive:Ei(.24,.2,.13)})));let s=Cn([[0,0],[.037,0],[.0395,.004],[.0385,.016],[.0382,.11],[.0388,.122],[.0375,.1235],[.0358,.121],[.0352,.014],[0,.011]],i,12);s.geometry=s.geometry.toNonIndexed(),s.geometry.computeVertexNormals(),s.castShadow=!1,s.renderOrder=3;let a=Lp([[.037,.1],[.062,.102],[.07,.085],[.069,.045],[.06,.027],[.037,.028]],.0056,Kc([.2,.21,.22],.12,.75));return a.castShadow=!1,a.renderOrder=2,r.add(s,a),r},whisky(){let r=new oe,t=Ip([.24,.045,.001],[.7,.19,.006]);r.add(Cn([[0,.012],[.03,.012],[.032,.016],[.0336,.042],[0,.042]],t));let e=new Yt(new is(.03,.03,.03,4,4,4),Kc([.5,.5,.5],.16,.7)),n=e.geometry.attributes.position;for(let h=0;h<n.count;h+=1){let u=new P().fromBufferAttribute(n,h),d=.0205/Math.max(.0205,u.length());n.setXYZ(h,u.x*d,u.y*d,u.z*d)}e.geometry.computeVertexNormals(),e.position.set(.003,.0405,-.002),e.rotation.set(.35,.6,.2),e.renderOrder=1;let i=Cn([[0,0],[.034,0],[.036,.003],[.0372,.045],[.0385,.084],[.0375,.0852],[.0362,.084],[.0345,.045],[.0325,.013],[0,.011]],Kc());i.castShadow=!1,i.renderOrder=3;let s=Un({color:16777215,roughness:.05,transparent:!0,opacity:.16,depthWrite:!1,envMapIntensity:2.5}),a=new ss(6e-4,6e-4,.036,5),o=new Vn(a,s,48),l=new Pt,c=new $t;for(let h=0;h<48;h+=1){let u=h/24*Math.PI*2,d=h<24?.5:-.5,f=new P(Math.cos(u),0,Math.sin(u));o.setMatrixAt(h,l.compose(f.clone().multiplyScalar(.0372).setY(.024),c.setFromAxisAngle(f,d),new P(1,1,1)))}return o.renderOrder=4,r.add(e,i,o),r},pizza({tex:r}){let t=new oe,e=r("gifts/gift_pizza.webp",!0),n=r("gifts/gift_board.webp",!0),i=.079;t.add(Pd(Cn([[0,0],[.084,0],[.0865,.002],[.0865,.0075],[.085,.009],[0,.009]],Un({map:n,roughness:.5})),.0865,.97));let s=Pd(Cn([[i-.004,.0092],[i,.0125],[i-.001,.0175],[i-.006,.0205],[i-.012,.0188],[i-.016,.0152],[i-.022,.0142],[i*.4,.0146],[0,.0146]],Un({map:e,bumpMap:e,bumpScale:2.2,roughness:.42}),72),i,.965),a=s.geometry.attributes.position;for(let o=0;o<a.count;o+=1){let l=Math.atan2(a.getZ(o),a.getX(o)),c=Math.hypot(a.getX(o),a.getZ(o))/i,h=Math.sin(l*5+1)*.4+Math.sin(l*9)*.35+Math.sin(l*14+2)*.25;a.setY(o,a.getY(o)+(c>.7?h*.0013:Math.sin(a.getX(o)*190)*Math.cos(a.getZ(o)*170)*6e-4))}return s.geometry.computeVertexNormals(),t.add(s),t},cake({cake:r}){let t=new oe,e=Cn([[0,.004],[.05,.004],[.052,0],[.056,.001],[.0855,.008],[.0865,.0092],[.085,.0102],[.057,.0058],[0,.0058]],Un({color:Ei(.84,.82,.78),roughness:.18}),64),n=r.clone();return n.scale.setScalar(.6),n.position.y=.0056,n.traverse(i=>{i.isMesh&&(i.castShadow=i.receiveShadow=!0)}),t.add(e,n),t},diamond(){let r=new oe,t=16,e=.026,n=(g,p,x,w=t)=>{let b=x/w*Math.PI*2;return[g*Math.cos(b),p,g*Math.sin(b)]},i=[],s=g=>n(.55*e,.0125,g,8),a=g=>n(.79*e,.0078,g+.5,8),o=g=>n(e,.001,g),l=g=>n(e,-5e-4,g),c=[0,-.0235,0],h=g=>n(.36*e,-.0155,g,8);for(let g=0;g<8;g+=1){i.push([0,.0125,0],s(g+1),s(g),s(g),s(g+1),a(g),s(g),a(g),a(g-1));for(let[p,x]of[[2*g,2*g+1],[2*g+1,2*g+2]])i.push(a(g),o(x),o(p),o(p),o(x),l(p),l(p),o(x),l(x));i.push(a(g-1),a(g),o(2*g)),i.push(h(g),l(2*g),l(2*g+1),h(g),l(2*g+1),h(g+1),h(g+1),l(2*g+1),l(2*g+2),c,h(g),h(g+1))}let u=new jt().setAttribute("position",new qt(i.flat(),3));u.computeVertexNormals();let d=Un({color:1119256,roughness:.02,envMapIntensity:1.6,flatShading:!0,side:Pe});d.onBeforeCompile=g=>{g.vertexShader=g.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vIn, vEye;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vIn = position; vEye = ( inverse( modelMatrix ) * vec4( cameraPosition, 1. ) ).xyz;`),g.fragmentShader=g.fragmentShader.replace("#include <common>",`#include <common>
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
        #include <opaque_fragment>`)};let f=new Yt(u,d);f.position.y=.0405,f.castShadow=!0;let m=Un({color:Ei(.045,.012,.075),roughness:1}),y=Un({color:Ei(.83,.58,.24),metalness:1,roughness:.22});return r.add(f,Cn([[0,0],[.036,0],[.038,.002],[.038,.0045],[.0365,.006],[.034,.006]],y),Cn([[.0352,.0055],[.034,.013],[.028,.019],[.018,.0205],[.012,.0185],[0,.016]],m),Cn([[.0125,.0185],[.0155,.0265],[.0168,.0268],[.0142,.0185]],y)),r.userData.shine=f,r}},Jv={coffee:.064,beer:.046,whisky:.04,pizza:.087,cake:.087,diamond:.039},Np={coffee:[.052,.03],beer:[.03,.065],whisky:[.04,.04],pizza:[.078,.022],cake:[.078,.02],diamond:[.03,.02]},$v={p1:[[.2,-.45],[.43,-.29],[.23,-.17]],p2:[[.24,-.44],[.32,-.29],[.21,-.17]],p3:[[.25,-.42],[.4,-.34],[.28,-.22]],p4:[[.22,-.45],[.42,-.31],[.51,-.17]],p5:[[.24,-.44],[.36,-.32],[.25,-.18]],you:[[.19,-.36],[.31,-.24],[.34,-.44]]},Zc=class{constructor(t,e){this.scene=t,this.sources=e,this.made={},this.all=[]}make(t){var i;let e=(i=this.made)[t]||(i[t]=Zv[t](this.sources)),n=e.clone();return n.userData={key:t,round:Jv[t],shine:e.userData.shine&&n.children[0]},n}place(t){let e=this.all.filter(n=>n.userData.who===t);if(e.length>=3){let n=e[0];return this.remove(n),n.userData.spot}return[0,1,2].find(n=>!e.some(i=>i.userData.spot===n))}add(t,e){let n=this.place(e),i=this.make(t);return Object.assign(i.userData,{who:e,spot:n,to:$v[e][n]}),this.all.push(i),this.scene.add(i),i}remove(t){this.all=this.all.filter(e=>e!==t),t.userData.gone=!0,ce(.35,e=>{t.scale.setScalar(1-e*.999)},te.in).then(()=>t.removeFromParent())}clear(t){for(let e of this.all.filter(n=>n.userData.who===t))this.remove(e)}tick(t){for(let e of this.all)e.userData.shine&&(e.userData.shine.rotation.y=t*.5)}way(t,e,n,i){let h=new Float32Array(3071),u=new Float32Array(3071).fill(1e9),d=new Int32Array(3071).fill(-1),f=new Uint8Array(3071);for(let w=0;w<37;w+=1)for(let b=0;b<83;b+=1){let S=-1.23+b*.03,v=-.54+w*.03,_=1+(Math.hypot(Math.max(0,Math.abs(S)-.6),v)>.49?6:0);for(let[M,T,R]of i){let L=Math.hypot(S-M,v-T)-R-n;L<.03&&(_+=L<0?14:2.5*(1-L/.03))}h[w*83+b]=_}let m=w=>Math.min(36,Math.max(0,Math.round((w.z- -.54)/.03)))*83+Math.min(82,Math.max(0,Math.round((w.x- -1.23)/.03))),y=m(t),g=m(e),p=[[0,y]];for(u[y]=0;p.length;){let w=0;for(let _=1;_<p.length;_+=1)p[_][0]<p[w][0]&&(w=_);let[,b]=p[w];if(p[w]=p[p.length-1],p.pop(),f[b])continue;if(f[b]=1,b===g)break;let S=b%83,v=(b-S)/83;for(let _=-1;_<=1;_+=1)for(let M=-1;M<=1;M+=1){let T=(v+_)*83+S+M;if(!M&&!_||S+M<0||S+M>=83||v+_<0||v+_>=37||f[T])continue;let R=u[b]+Math.hypot(M,_)*(h[b]+h[T])*.5;R<u[T]&&(u[T]=R,d[T]=b,p.push([R,T]))}}let x=[];for(let w=g;w>=0&&x.length<400;w=d[w])x.unshift(new P(-1.23+w%83*.03,Lt,-.54+Math.floor(w/83)*.03));x[0]=t.clone().setY(Lt),x.length<2&&x.push(e.clone()),x[x.length-1]=e.clone().setY(Lt);for(let w=0;w<12;w+=1)for(let b=1;b<x.length-1;b+=1)x[b].x=x[b].x*.5+(x[b-1].x+x[b+1].x)*.25,x[b].z=x[b].z*.5+(x[b-1].z+x[b+1].z)*.25;return new Bi(x)}};var Ut=(r,t,e)=>new P(r,t,e),Dp={you:{stack:[-.2,-.43],bet:[-.14,-.28],cards:[[.067,-.385],[.02,-.388]],show:[.02,-.27]},other:{stack:[-.195,-.44],bet:[-.135,-.28],cards:[[.09,-.39],[.043,-.393]],show:[.14,-.3]}},Jr=["p1","p2","p3","p4","p5"],nn=["you",...Jr],he=r=>Dp[r]||Dp.other,Oe=[0,-.458],oi={x:-.142,step:.071,z:.045},In=[.17,-.165],vo={curl:[24,24,27,32],thumb:6,spread:.6,pace:22},Jc={curl:[38,40,45,52],thumb:34,spread:.25,pace:22},Up={curl:[40,46,54,60],thumb:34,spread:0},Zr={curl:[10,12,14,18],thumb:0,spread:.12},$r=class{constructor({scene:t,chips:e,materials:n,people:i,camera:s,sound:a,gifts:o,seats:l={},chairs:c={}}){Object.assign(this,{scene:t,chips:e,materials:n,people:i,cam:s,sound:a,gifts:o,seats:l,chairs:c}),this.hole=Object.fromEntries(nn.map(h=>[h,[]])),this.frames=Object.fromEntries([...nn,"dealer"].map(h=>{let u=new Ie,d=l[h];return d?(u.position.set(d.x+Math.sin(d.yaw),0,d.z+Math.cos(d.yaw)),u.rotation.y=d.yaw):(i[h].root.updateWorldMatrix(!0,!1),u.applyMatrix4(i[h].root.matrixWorld)),u.updateMatrixWorld(!0),[h,u]})),this.cast=Object.fromEntries(Jr.filter(h=>i[h]).map(h=>[i[h].guest,i[h]])),this.board=[],this.shown=new Set,this.shine=null,this.actor=null,this.pool=[],this.moves=0,this.recorded=!0,this.time=0,this.quick=1,this.until=Object.fromEntries([...Jr,"dealer"].map(h=>[h,0]));for(let h of nn){let u=this.at(h,...he(h).stack),d=this.at(h,...he(h).bet),f=h==="you"?-1:1;e.pile("stack-"+h,u.x,u.z,f),e.pile("bet-"+h,d.x,d.z,f),e.set("stack-"+h,500)}e.pile("pot",...In),this.deckAt=this.at("dealer",...Oe),this.deckYaw=i.dealer.yawOfSeat()+.1,i.dealer.floor=(h,u)=>Lt+.0185*Math.min(1,Math.max(0,Math.min((.041-Math.abs(h-this.deckAt.x))/.013,(.054-Math.abs(u-this.deckAt.z))/.013)));for(let h=0;h<11;h+=1){let u=this.card();u.position.copy(this.deckAt).setY(Lt+h*.0015),u.rotation.set(0,this.deckYaw,Math.PI)}}at(t,e,n,i=Lt){return this.frames[t].localToWorld(Ut(e,i,n)).setY(i)}seat(t,e){return this.frames[t].worldToLocal(e.clone())}get live(){return this.quick>1}get others(){return Jr.filter(t=>this.people[t])}card(t){let e=this.pool.pop()||new Gc(this.materials);return t&&e.set(t),e.bend(0),e.visible=!0,this.scene.add(e),e}recycle(t){t.visible=!1,this.scene.remove(t),this.pool.push(t)}watch(t,e,n=1.6){this.people[t]&&(this.people[t].look.copy(this.seat(t,e)),this.until[t]=this.time+n)}eyes(t){if(t==="you")return this.cam.position().clone();let e=this.people[t],n=Ut(0,0,0);return e?(e.bones.head.getWorldPosition(n),n.add(Ut(0,.1,.05))):this.at(t,0,-.95,1.2)}tick(t){this.time=t;let{dealer:e}=this.people;Jr.forEach((n,i)=>{if(!this.people[n]||t<this.until[n])return;let s=Math.sin(t*(.23+i*.031)+i*2.1),a=this.actor&&this.actor!==n&&s>-.35?this.actor:null;this.people[n].look.copy(this.seat(n,a?this.eyes(a):s<-.7?Ut(0,Lt,0):this.cam.position()))}),t>this.until.dealer&&e.look.copy(this.seat("dealer",this.actor&&this.actor!=="you"&&Math.sin(t*.31)>-.3?this.eyes(this.actor):this.cam.position())),this.chips.draw(),this.sound.moving("you",this.people.you.speed),this.sound.moving("bot",Math.max(e.speed,...this.others.map(n=>this.people[n].speed)))}say(t){let e=this.sound.voice("dealer_"+t,.12,-.5);e&&(this.people.dealer.talkUntil=this.time+e)}async slide(t,e,n,{flip:i=null,lift:s=.012,yaw:a=null,curve:o=te.io}={}){let l=t.position.clone(),c=t.rotation.y,h=t.rotation.z,u=a===null?c:a,d=i===null?h:i;await ce(n,f=>{t.position.lerpVectors(l,e,f),t.position.y+=Math.sin(f*Math.PI)*(h===d?s:Math.max(s,.045)),t.rotation.y=c+(u-c)*f,t.rotation.z=h+(d-h)*f},o)}take(t,e,n,i){let s=this.chips.piles.get(t),a="move-"+(this.moves+=1),o=this.chips.pile(a,n,i,s.flip);return this.chips.set(t,s.amount-e),this.chips.set(a,e),o.at.y=Lt,{id:a,m:o}}join(t,e,n){this.chips.drop(t),this.chips.set(e,this.chips.piles.get(e).amount+n)}async glide({id:t,m:e},n,i,s){let a=e.at.clone(),o=this.chips.piles.get(n).at;await ce(s,l=>{e.at.lerpVectors(a,o,l),this.chips.dirty=!0},l=>1-(1-l)**2.2),this.join(t,n,i)}async chipsTo(t,e,n,i){if(n<=0)return;let s=this.chips.piles.get(t).at;await this.glide(this.take(t,n,s.x,s.z),e,n,i)}async carry(t,e,n,i,s,{side:a="R",seconds:o=.6,into:l=null,slide:c=0,haste:h=1}={}){let u=this.people[t],d=this.at(t,...i),f=a==="L"?-1:1;await u.hand(a,this.over(u,a,i[0],i[1],.858,vo),.42*h,.045),await u.settle(a,.012);let m=this.take(e,n,d.x,d.z);u.hold(a,this.chips.feel(m.id)),await u.hand(a,this.over(u,a,i[0],i[1],.824,Jc),.17,0),await u.settle(a),this.sound.play(["chips_bet_1","chips_bet_2"],d.x,d.z,.3);let y=u.inHand(a,m.m.at),g=!0,p=()=>{if(!g)return;let w=u.fromHand(a,y);m.m.at.set(w.x,Lt,w.z),this.chips.dirty=!0};p.side=a,u.carrying=p,await u.hand(a,this.over(u,a,s[0],s[1],.824,Jc),o,0),c||await wt(.1),g=!1,u.carrying=null,u.letGo(a);let x=c?[s[0],s[1]]:[s[0]-.012*f,s[1]-.02];if(u.hand(a,this.over(u,a,x[0],x[1],.862,vo),.2,.012).then(w=>w&&u.goHome(a,.55)),c)await this.glide(m,l,n,c);else{let w=this.chips.piles.get(l).at,b=m.m.at.clone();await ce(.12,S=>{m.m.at.lerpVectors(b,w,S),this.chips.dirty=!0}),this.join(m.id,l,n)}}over(t,e,n,i,s,a){let o=e==="L"?-1:1;return{at:Ut(n-.021*o,s,i-t.grip),aim:Ut(n-.013*o,s-.024,i),roll:-4*o,...a}}async push(t,e,n){let{stack:i,bet:s}=he(t),a=this.at(t,...s),o=this.chips.piles.get("stack-"+t).amount;if(await this.people[t].ready(...e>=o?["R","L"]:["R"]),wt((n?1.1:.95)/this.quick).then(()=>this.sound.play(n?"chips_allin":["chips_bet_1","chips_bet_2"],a.x,a.z,n?.95:.7)),this.recorded){let l=e>=o;await this.pushFilm(t,"stack-"+t,e,l?i:[i[0],i[1]+.055],s,{both:l,into:"bet-"+t}),await wt(.12);return}await this.carry(t,"stack-"+t,e,e>=o?i:[i[0],i[1]+.055],s,{seconds:n?.72:.55,into:"bet-"+t}),await wt(.12)}async pushFilm(t,e,n,i,s,{both:a=!1,into:o,slide:l=0,rate:c=(.94+Math.random()*.14)*this.quick}={}){let h=this.people[t],u=a?.05:0,d=[];await h.ready(...a?["R","L"]:["R"]);for(let[S,v]of a?[["R",-1],["L",1]]:[["R",-1]])d.push(h.film(S,"push",[{f:13,to:[i[0]+u*v,i[1]]},{f:26,to:[s[0]+u*v,s[1]]}],{from:1,till:34,rate:c,blend:.4}));this.ground(h,[e]);let f=d[0];f.done.then(S=>S&&this.ground(h,[]));for(let[S,v]of(a?["R","L"]:["R"]).entries())d[S].done.then(_=>_&&h.goHome(v,.6));await wt(f.until(12.5));let m=this.at(t,...i),y=this.chips.piles.get(e).amount,g=this.take(e,n,m.x,m.z),p=f.now().grip;this.ground(h,n<y?[e,g.id]:[g.id]),this.sound.play(["chips_bet_1","chips_bet_2"],m.x,m.z,.3);let x=()=>{let S=f.now().grip;g.m.at.copy(this.at(t,i[0]+S.x-p.x,i[1]+S.z-p.z)),this.chips.dirty=!0};if(x.side="R",h.carrying=x,await wt(f.until(l?23:26)),h.carrying===x&&(h.carrying=null),l){await this.glide(g,o,n,l);return}let w=this.chips.piles.get(o).at,b=g.m.at.clone();await ce(.14,S=>{g.m.at.lerpVectors(b,w,S),this.chips.dirty=!0},te.out),this.join(g.id,o,n)}ground(t,e){let n=t.flat||(t.flat=t.floor),i=e.map(s=>this.chips.feel(s));t.floor=i.length?(s,a)=>{let o=n(s,a);for(let l of i)for(let c of l.columns)o=Math.max(o,Lt+c.h*Math.min(1,Math.max(0,(c.r+.007-Math.hypot(s-l.at.x-c.x,a-l.at.z-c.z))/.013)));return o}:n}async rakeFilm(t,e,n,i,s,a,o=["R","L"]){let l=this.people[t];await l.ready(...o);let c=o.map(x=>l.film(x,"rake",[{f:7,to:i},{f:26,to:s},{f:47,to:[s[0]+(x==="R"?-.05:.05),s[1]-.03]}],{from:1,till:27,rate:(x==="R"?.95:.93)*this.quick,blend:.45})),h=c[0];if(c.forEach((x,w)=>{x.run(38,3.2),x.run(45,1.1),x.done.then(b=>b&&l.goHome(o[w],.6))}),await wt(h.until(7.5)),!e)return;let u=this.take(e,n,0,0),d=h.now().grip,f=this.chips.piles.get(e).at.clone(),m=this.seat(t,f),y=()=>{let x=h.now().grip;u.m.at.copy(this.at(t,m.x+x.x-d.x,m.z+x.z-d.z)),this.chips.dirty=!0};y(),y.side="R",l.carrying=y,await wt(h.until(26)),l.carrying===y&&(l.carrying=null);let g=this.chips.piles.get(a).at,p=u.m.at.clone();await ce(.2,x=>{u.m.at.lerpVectors(p,g,x),this.chips.dirty=!0},te.out),this.join(u.id,a,n),this.live||await h.done}async gather(){let t=nn.filter(s=>this.chips.piles.get("bet-"+s).amount>0);if(!t.length)return;let e=Ut(In[0],Lt,In[1]),n=this.people.dealer;this.watch("dealer",e,2),await Promise.all(t.map((s,a)=>wt(a*.09).then(()=>this.people[s].ready("R")).then(()=>{let o=he(s).bet,l=this.seat(s,e),c=l.x-o[0],h=l.z-o[1],u=Math.hypot(c,h)||1,d=Math.min(.075,u*.4);return wt(.75).then(()=>this.sound.play(["chips_pot_1","chips_pot_2"],In[0],In[1],.4,.2)),this.recorded?this.pushFilm(s,"bet-"+s,this.chips.piles.get("bet-"+s).amount,o,[o[0]+c/u*d,o[1]+h/u*d],{into:"pot",slide:.5,rate:1.15}):this.carry(s,"bet-"+s,this.chips.piles.get("bet-"+s).amount,o,[o[0]+c/u*d,o[1]+h/u*d],{seconds:.3,into:"pot",slide:.5,haste:.9})})));let i=this.seat("dealer",e);if(this.recorded){this.ground(n,["pot"]);let s=n.film("R","push",[{f:13,to:[i.x,i.z-.012]},{f:26,to:[i.x,i.z+.004]}],{from:1,till:32,rate:1.2,blend:.4});s.done.then(a=>{a&&(this.ground(n,[]),n.goHome("R",.55))}),await s.done;return}await n.hand("R",this.over(n,"R",i.x,i.z,.858,vo),.4,.045),n.hold("R",this.chips.feel("pot")),await n.hand("R",this.over(n,"R",i.x,i.z,.838,Jc),.2,0),await wt(.12),n.letGo("R"),n.hand("R",this.over(n,"R",i.x,i.z-.02,.87,vo),.2,.01).then(s=>s&&n.goHome("R",.5))}async lift(t,{rate:e=1,top:n=72,till:i=40,unless:s=null}={}){let a=this.people[t],o=this.hole[t],l=he(t).cards,c=[l[1][0]-.026,l[1][1]-.012];if(await a.ready("R"),s?.())return null;let h=a.film("R","peek",[{f:14,to:c},{f:40,to:[c[0]-.012,c[1]+.012]}],{from:1,till:i,rate:e,blend:.4,stay:!0});if(await wt(h.until(17)),s&&(h.over||this.hole[t]!==o))return h.stay=!1,h.done.then(p=>p&&a.goHome("R",.5)),null;let u=h.now().grip,d=Ut(1,0,0).applyQuaternion(a.root.getWorldQuaternion(new $t)),f=new $t,m=o.map(p=>({at:p.position.clone(),turn:p.quaternion.clone(),off:p.position.clone().sub(this.at(t,u.x,u.z)).setY(0)})),y={film:h,angle:null},g=()=>{if(this.hole[t]!==o)return;let p=a.films.R;p&&(y.film=p);let x=y.film.now().grip,w=Math.min(1,Math.max(0,(y.film.frame-17)/19)),b=y.angle===null?n*w*w*(3-2*w):y.angle,S=this.at(t,x.x,x.z);f.setFromAxisAngle(d,b*Math.PI/180);let v=.0445*Math.sin(b*Math.PI/180);m.forEach((_,M)=>{let T=_.off.clone().applyQuaternion(f);o[M].position.set(S.x+T.x,Math.max(_.at.y+v,_.at.y+(x.y-u.y)*.85+T.y),S.z+T.z),o[M].quaternion.copy(f).multiply(_.turn)})};return g.side="R",a.carrying=g,y.drop=p=>{a.carrying===g&&(a.carrying=null),p&&this.hole[t]===o&&m.forEach((x,w)=>{o[w].position.copy(x.at),o[w].quaternion.copy(x.turn)})},y}async peekFilm(t,e){let n=t==="you",i=this.people[t],s=he(t).cards,a=this.at(t,...s[0]);n||(this.watch(t,a,e+2.4),i.leanTo(.05,.5));let o=await this.lift(t,{rate:(n?1.25:1+Math.random()*.2)*this.quick,top:n?112:80,unless:()=>this.moving?.has(t)});if(!o){n||i.leanTo(0,.5);return}let l=o.film;this.sound.flex(a.x,a.z),l.run(37.5,.12+2.5/24/Math.max(.6,e));let c=l.run(14,1.5*this.quick);l.run(4,1.2),await c,o.drop(!0),this.sound.snap(a.x,a.z),l.stay=!1,n||i.leanTo(0,.5),l.done.then(h=>h&&i.goHome("R",.55)),await wt(.2)}async peek(t,e=1.5){if(this.recorded){await this.peekFilm(t,e);return}let n=this.people[t],i=this.hole[t],s=he(t).cards[0][0]-.0235,a=this.at(t,s,-.4),o={curl:[26,32,44,52],thumb:8,spread:.1},l=n.root,c=[n.hand("L",{at:Ut(s+.116,.797,-.527),aim:Ut(s+.08,.774,-.4),roll:4,...o},.45),n.hand("R",{at:Ut(s-.116,.797,-.527),aim:Ut(s-.08,.774,-.4),roll:-4,...o},.45)],h=0,u=f=>({tips:(m,y,g,p)=>m>2?null:l.localToWorld(m?Ut(s+f*(m===1?.044:.058),Lt+.0016+p,-.372-(m===1?0:.012)):Ut(s+f*.05,Lt+.002+p*.4+h*.011,-.4345+h*.012))});wt(.28).then(()=>{n.hold("L",u(1)),n.hold("R",u(-1))}),t!=="you"&&(this.watch(t,a,e+1),n.leanTo(.07,.4)),await Promise.all(c),await wt(.08),this.sound.flex(a.x,a.z);let d=t==="you"?1:.62;await ce(.42,f=>{h=f*d,i.forEach((m,y)=>m.bend(d*f*(y?.95:1)))}),await wt(e),await ce(.22,f=>{h=d*(1-f),i.forEach(m=>m.bend(d*(1-f)))},te.in),n.letGo("L"),n.letGo("R"),this.sound.snap(a.x,a.z),t!=="you"&&n.leanTo(0,.5),n.goHome("L",.5),n.goHome("R",.5)}onCard(t,e=0){return{tips:(n,i,s,a)=>{if(n===4)return null;let[o,l,c]=n?[(n-2)*.0165+e,.014-(n===3?.006:0),8e-4]:[-.037,-.016,0];return t.position.clone().addScaledVector(s,o).addScaledVector(i,l).setY(t.position.y+c+a)}}}async send(t,e,{step:n=.1,seconds:i=.14,slide:s=.34,yaw:a=null,flip:o=null,lift:l=.003,pace:c=34}={}){let h=this.people.dealer,u=Ut(Oe[0],0,Oe[1]),d=this.seat("dealer",e).sub(u).setY(0),f=d.length()||1,m=Math.min(n,f*.7),y=Ut(0,0,0),g=t.position.y;d.normalize(),h.hold("R",this.onCard(t));let p=h.held("R",Ut(0,0,0)).setY(0),x=t.position.clone().setY(0).sub(p),w=!0,b=()=>{if(!w)return;h.held("R",y),t.position.x=y.x+x.x,t.position.z=y.z+x.z;let S=Math.hypot(t.position.x-this.deckAt.x,t.position.z-this.deckAt.z);t.position.y=Math.max(Lt+.0012,g-Math.max(0,S-.05)*.5)};return b.side="R",h.carrying=b,this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5),await h.hand("R",{...this.over(h,"R",u.x+d.x*m,u.z+d.z*m,.826,Zr),pace:c},i,n>.15?.02:0),w=!1,h.carrying=null,h.letGo("R"),h.hand("R",{...this.over(h,"R",Oe[0],Oe[1],.838,Up),pace:26},.15,.012),this.slide(t,e,s,{yaw:a,flip:o,lift:l})}async dealFilm(t,e,{go:n=.2,rate:i=1.6,slide:s=.4,yaw:a=null,flip:o=null,lift:l=.003,first:c=!1,from:h=c?20:22,more:u=[],lay:d=null,early:f=!1}={}){let m=this.people.dealer,y=this.seat("dealer",e),g=y.x-Oe[0],p=y.z-Oe[1],x=Math.hypot(g,p)||1,w=Math.min(n,x),b=Math.atan2(g,p)*.45,S=[Oe[0]-.016,Oe[1]+.012],v=[S[0]+g/x*w,S[1]+p/x*w],_=m.film("R","deal",[{f:24,to:S,high:.006},{f:32,to:v,yaw:b},{f:40,to:S,high:.006}],{from:h,till:40,rate:i,blend:c?.3:.12});await wt(_.until(24.5)),this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5);let M=_.now().grip,T=t.position.clone(),R=t.rotation.y,L=Ut(0,0,0),U=()=>{let F=_.now().grip,V=Math.min(1,Math.max(0,(_.frame-24.5)/7)),N=this.at("dealer",Oe[0]+F.x-M.x,Oe[1]+F.z-M.z),k=m.palms.R.digits[1];L.copy(k.pts[2]).applyMatrix4(m.palms.R.root.matrixWorld),t.position.set(N.x,T.y+(Math.max(Lt+.0012,L.y-k.r-.001)-T.y)*Math.min(1,V*3),N.z),t.rotation.y=R+b*V,u.forEach((W,H)=>{W.position.copy(t.position).setY(t.position.y+(H+1)*8e-4),W.rotation.copy(t.rotation)})};U.side="R",m.carrying=U,await wt(_.until(31.6)),m.carrying===U&&(m.carrying=null);let D=d?d():this.slide(t,e,s,{yaw:a,flip:o,lift:l,curve:te.out});await(f?D:_.done)}holdDeck(){let t=this.people.dealer;return Promise.all([t.hand("L",{at:Ut(Oe[0]+.108,.794,Oe[1]-.105),aim:Ut(Oe[0]+.03,.772,Oe[1]+.015),roll:14,curl:[24,28,34,40],thumb:16,spread:.1},.42),this.recorded?null:t.hand("R",this.over(t,"R",Oe[0],Oe[1],.838,Up),.42)])}rest(){let t=this.people.dealer;t.goHome("L",.55),t.goHome("R",.55)}fromDeck(t){let e=this.card(t);return e.position.copy(this.deckAt).setY(Lt+.017),e.rotation.set(0,this.deckYaw,Math.PI),e}async deal(t,e){await this.holdDeck();for(let n=0;n<2;n+=1)for(let i of e){let s=he(i).cards[n],a=this.at(i,s[0],s[1],Lt+n*7e-4),o=this.fromDeck(i==="you"?t[n]:"AS");this.hole[i].push(o),this.watch("dealer",a,.5);let l=i==="you"?0:Math.PI+this.people[i].yawOfSeat(),c={yaw:Math.atan2(Math.sin(l-this.deckYaw),Math.cos(l-this.deckYaw))+this.deckYaw+(n?-.07:.06)};this.recorded?await this.dealFilm(o,a,{...c,go:.17,first:!n&&i===e[0]}):(this.send(o,a,c),await wt(.29))}await wt(.3),this.rest()}async street(t,e){let n=this.people.dealer;await this.gather(),this.say(e.toLowerCase()),await this.holdDeck();for(let i of t){let s=Ut(oi.x+this.board.length*oi.step,Lt,oi.z),a=this.fromDeck(i);this.board.push(a),this.watch("dealer",s,.9);for(let o of this.others)this.watch(o,s,1+Math.random()*.8);wt(.62).then(()=>this.sound.play(["card_board_1","card_board_2"],s.x,s.z,.7)),this.recorded?await this.dealFilm(a,s,{go:.3,rate:1.05,slide:.4,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,first:i===t[0]}):await this.send(a,s,{step:.24,seconds:.36,slide:.36,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,pace:22}),await wt(.2)}this.rest(),await wt(.2)}async clear({lead:t=.35,gap:e=.025,seconds:n=.45}={}){let i=[...this.board,...nn.flatMap(o=>this.hole[o])];if(this.hole=Object.fromEntries(nn.map(o=>[o,[]])),this.board=[],!i.length)return;let s=this.people.dealer,a=this.seat("dealer",Ut(-.02,Lt,0));this.recorded?this.rakeFilm("dealer",null,0,[a.x*.85,-.3],[Oe[0]-.03,Oe[1]+.02],null,["R"]):s.hand("R",{at:Ut(a.x-.1,.81,-.36),aim:Ut(a.x-.16,.772,-.2),roll:-8,...Zr},.5,.04).then(()=>s.hand("R",this.over(s,"R",Oe[0]-.02,Oe[1],.806,Jc),.55,.01)).then(o=>o&&s.goHome("R",.5)),this.sound.play("card_shuffle",this.deckAt.x,this.deckAt.z,.5,.75),await wt(t),await Promise.all(i.map((o,l)=>wt(l*e).then(()=>this.slide(o,this.deckAt.clone().setY(Lt+.017),n,{flip:Math.PI,yaw:this.deckYaw})).then(()=>this.recycle(o))))}async show(t,e){let n=this.people[t],i=this.hole[t],s=he(t).cards[0][0]-.0235,a=this.at(t,...he(t).show);if(this.recorded){i.forEach((m,y)=>m.set(e[y]));let o=await this.lift(t,{rate:1.5*this.quick,top:80,till:34});await wt(o.film.until(33.5));let l=o.film.now().grip,c=he(t).show,h=o.angle=80*.97,u=n.film("R","deal",[{f:28,to:[l.x,l.z],high:.05},{f:33,to:[c[0]-.05,c[1]-.02]},{f:40,to:[c[0]-.09,c[1]-.08]}],{from:28,till:38,rate:.62,blend:.2}),d=u.until(32.5);this.sound.play(["card_board_1","card_board_2"],a.x,a.z,.8,d),await ce(d,m=>{o.angle=h+(180-h)*m},te.line),o.drop(),u.done.then(m=>m&&n.goHome("R",.55));let f=new $t;await Promise.all(i.map((m,y)=>{let g=m.position.clone(),p=Ut(a.x+(y?.036:-.036),Lt,a.z),x=m.quaternion.clone();return ce(.3,w=>{m.position.lerpVectors(g,p,w),m.quaternion.copy(x).slerp(f,w)},te.out).then(()=>m.rotation.set(0,0,0))}));return}await n.hand("R",{at:Ut(s-.045,.8,-.535),aim:Ut(s,.765,-.385),roll:-6,...Zr},.32),i.forEach((o,l)=>o.set(e[l])),this.sound.play(["card_board_1","card_board_2"],a.x,a.z,.8,.28),n.hand("R",{at:Ut(-.045,.804,-.44),aim:Ut(0,.768,-.29),...Zr},.42,.035).then(o=>o&&n.goHome("R",.55)),await Promise.all(i.map((o,l)=>this.slide(o,Ut(a.x+(l?.036:-.036),Lt,a.z),.46,{flip:0,yaw:0})))}open(){return[...this.board,...nn.flatMap(t=>this.shown.has(t)?this.hole[t]:[])]}goodbye(){this.actor=null,this.left=!0,this.shine?.best([]),this.people.you.place.visible=!1,this.cam.shot("odejscie");let{dealer:t}=this.people;t.mood={smile:1,frown:0,browUp:.2},this.others.forEach((e,n)=>{this.watch(e,Ut(0,1.7,1.75),9),wt(.7+n*.45).then(()=>{let i=this.people[e];i&&Id(i,n%2?"thanks":"hello",!1,{clap:()=>{},tap:()=>{}}).catch(()=>{})})}),this.watch("dealer",Ut(0,1.7,1.75),9)}celebrate(t){if(!this.shine||!t)return;let e=this.at(t.who,...he(t.who).bet);t.who==="you"&&e.set(0,e.y,e.z*.6),this.shine.burst(e,t.who==="you"?1:.4)}sync(t){if(t.stacks)for(let e of nn)this.chips.set("stack-"+e,t.stacks[e])}async play(t){switch(t.type){case"seats":this.seated(t.seated),this.sync(t);break;case"leave":await this.leave(t);break;case"join":await this.arrive(t);break;case"hand":{this.actor=null,this.folded=new Set,this.shown.clear(),this.shine?.winning(null);for(let e of this.others)this.people[e].mood={smile:0,frown:0,browUp:0};this.cam.shot("gracz"),this.say(t.handNo===1?"welcome":"next_hand"),await this.clear();for(let e of[...nn.map(n=>"bet-"+n),"pot"])this.chips.set(e,0);this.sync(t);break}case"rebuy":this.chips.set("stack-"+t.who,t.stacks[t.who]);break;case"blind":{let e=this.at(t.who,...he(t.who).bet);this.sound.play(["chips_bet_1","chips_bet_2"],e.x,e.z,.45,.9),await this.push(t.who,t.amount,!1);break}case"deal":this.cam.shot("caly"),await this.deal(t.you,t.order),this.others.forEach(e=>{wt(.2+Math.random()*2.4).then(()=>this.peek(e,.7+Math.random()*.8))}),await this.look();break;case"turn":this.actor=t.who,this.cam.shot(this.shotOf(t.who));break;case"think":{let e=Math.random(),n=this.people[t.who];n.mood={smile:0,frown:e<.5?.45:0,browUp:e>=.5?.4:0},this.watch(t.who,e<.4&&this.board.length?Ut(0,Lt,oi.z):e<.75?this.at(t.who,...he(t.who).stack):this.cam.position(),t.ms/1e3),this.watch("dealer",this.eyes(t.who),t.ms/1e3+.6),await wt(t.ms/1e3);break}case"action":await this.action(t);break;case"refund":await this.chipsTo(this.chips.piles.get("bet-"+t.who).amount>=t.amount?"bet-"+t.who:"pot","stack-"+t.who,t.amount,.45);break;case"street":this.actor=null,this.cam.shot("stol"),await this.street(t.cards,t.street||"FLOP");break;case"showdown":this.actor=null,this.cam.shot("caly"),await this.gather(),await Promise.all(Object.keys(t.hands).map((e,n)=>wt(n*.3).then(()=>this.show(e,t.hands[e])).then(()=>{this.shown.add(e),t.shown?.(e)}))),this.best=t.best||null,await wt(1.4);break;case"award":this.shown.size&&this.best&&this.shine?.winning([...new Set(t.winners.flatMap(e=>this.best[e]?.cards||[]))]),await this.award(t);break;default:break}}react(t,e){let n=this.people[t];if(!n)return Promise.resolve();let i=this.at(t,0,-.45),s=this.eyes(t);t!=="you"&&this.watch(t,this.actor&&this.actor!==t&&Math.random()<.4?this.eyes(this.actor):this.cam.position(),2.2);for(let a of this.others)a!==t&&this.time>=this.until[a]&&Math.random()<.7&&this.watch(a,s,1.2+Math.random());return Id(n,e,t==="you",{clap:()=>this.sound.clap(i.x,i.z),tap:()=>this.sound.burst(900,1.4,.035,.1,i.x,i.z,.001)})}things(t){let e=[...this.board,...nn.flatMap(i=>this.hole[i])].map(i=>[i.position.x,i.position.z,.05]),n=[...this.chips.piles.values()].filter(i=>i.amount>0).map(i=>[i.at.x,i.at.z,.05]);return[...e,...n,...this.gifts.all.filter(i=>i!==t).map(i=>[i.position.x,i.position.z,i.userData.round]),[this.deckAt.x,this.deckAt.z,.06],[.315,-.53,.13]]}async purse(t,e,n,i){let s="stack-"+e,[a,o]=he(e).stack,l="move-"+(this.moves+=1),c=.072,h=.034,u=(x,w,b)=>{let S=Ut(a-c,Lt+h+w,x-.085);return{R:{at:S,aim:S.clone().add(Ut(.05,-.006,.125)),roll:-66,tip:0,curl:b?[20,22,26,31]:[35,38,42,47],thumb:b?8:24,spread:.15,pace:20}}},d=new bn(t,["R"]),f=t.palms.R.group.position,m=this.at(e,a,o),y=null,g=()=>{if(!y)return;let x=this.at(e,f.x+c,f.z+.085);y.at.set(x.x,Math.max(f.z>-.85&&f.z<-.6?.812:f.z>=-.6?Lt:0,f.y-h),x.z),this.chips.dirty=!0};i&&(y=this.chips.pile(l,m.x,m.z),this.chips.set(l,n),g(),t.keep=g);let p=await d.to(u(o,.05,!i),i?.6:.45,.04)&&await d.to(u(o,0,!i),.2,0);if(p&&await t.settle("R",.008),this.sound.play(["chips_bet_1","chips_bet_2"],m.x,m.z,.6),i){t.keep=null;let x=y.at.clone();await ce(.12,w=>{y.at.lerpVectors(x,m,w),this.chips.dirty=!0}),this.join(l,s,n),p&&d.on&&await d.to(u(o,.03,!0),.16,0),d.home(.6);return}p&&(p=await d.to(u(o,0,!1),.16,0)),y=this.chips.pile(l,m.x,m.z),this.chips.set(l,n),this.chips.set(s,0),y.at.y=Lt,p&&(t.keep=g,await d.to(u(o-.1,.05,!1),.35,.02),d.home(.7),await wt(1)),t.keep=null,this.chips.drop(l)}seated(t){for(let e of Object.values(this.cast))e.walker.place.visible=!1;for(let e of Jr){let n=this.people[e]=t[e]?this.cast[t[e]]:null;this.chairs[e]?.put(n?0:.14,n?0:.22),n&&n.walker.sit(this.seats[e]),this.chips.set("stack-"+e,n?500:0)}}async leave({who:t,amount:e,up:n}){let i=this.people[t],s=i.walker,a=this.seats[t],o=this.chairs[t];this.live||(this.actor=null,this.cam.shot(t)),await wt(.4);for(let c=0;c<4&&(i.films.R||i.films.L||i.carrying||!i.resting("R")||!i.resting("L"));c+=.2)await wt(.2);this.watch("dealer",this.eyes(t),3);for(let c of this.others)c!==t&&this.watch(c,this.eyes(t),2+Math.random()*1.5);this.until[t]=this.time+9,i.look.set(0,1.1,.9),i.mood={smile:e>500?1.4:e?.5:0,frown:e?0:.6,browUp:0},e>0&&(i.look.set(-.2,.75,-.4),await this.purse(i,t,e,!1)),this.gifts.clear(t),this.people[t]=null,n&&n(),this.chips.set("stack-"+t,0),this.sound.chair?.(a.x,a.z),await s.rise(a,o);let l=s.way(t,a).getLength();i.away=s.walk(t,a,0,l,{step:(c,h)=>this.sound.step?.(c,h)}).then(()=>{s.free(!1),s.place.visible=!1,i.away=null,this.gone?.(i.guest)}),wt(1.7).then(()=>{this.people[t]||o.move(.14,.22,.9)}),await wt(1.3)}async arrive({who:t,guest:e,amount:n}){let i=this.cast[e],s=i.walker,a=this.seats[t],o=this.chairs[t];this.live||(this.actor=null),i.away&&await i.away,this.live||this.cam.shot(t);for(let h of["L","R"])i.hands[h].token={};i.keep=null,i.carrying=null,i.mood={smile:1,frown:0,browUp:.3};let l=Math.min(2.7,s.way(t,a).getLength());wt(1).then(()=>o.move(.36,0,.8));let c=s.walk(t,a,l,0,{speed:1.12*this.quick,eyes:this.eyes("dealer"),step:(h,u)=>this.sound.step?.(h,u)});s.place.visible=!0,this.watch("dealer",this.at(t,0,-.95,1.5),3);for(let h of this.others)this.watch(h,this.at(t,0,-.95,1.5),2.2+Math.random());await c,this.sound.chair?.(a.x,a.z),await s.rise(a,o,!0),this.people[t]=i,this.until[t]=0,n>0&&await this.purse(i,t,n,!0)}async give(t,e,n){let i=this.people[t],s=()=>this.people[t]===i&&this.people[e],a=()=>s()&&!i.keep&&!i.films.R&&!i.carrying&&i.resting("R");if(!i)return;for(let _=0;_<6&&s()&&!a();_+=.25)await wt(.25);if(!s())return;let o=t==="you"||e==="you",l=this.cam.name(),c=this.gifts.add(n,e),h=this.at(e,...c.userData.to),[u,d]=Np[n],f=this.people[e].yawOfSeat()+Math.PI;o&&l!=="karty"&&this.cam.shot("caly"),c.rotation.y=i.yawOfSeat(),c.visible=!1;let m=d<.03,y=(_,M)=>{let T=Ut(-.06-u-(m?.012:.02),Lt+d+M,_-.085);return{R:{at:T,aim:T.clone().add(Ut(.035,m?-.012:-.004,.13)),roll:m?-28:-78,tip:0,curl:m?[16,18,22,26]:[34,37,41,46],thumb:m?30:24,spread:.15,pace:20}}};if(a()){let _=new bn(i,["R"]),M=i.palms.R.group.position,T=Ut(0,0,0);t==="you"&&(i.upright=!1);let R=i.keep=()=>{T.set(M.x+u+(m?.012:.02)+.008,0,M.z+.085),c.position.copy(this.at(t,T.x,T.z,Math.max(T.z>-.76&&T.z<-.56?.815:T.z>=-.56?Lt:0,M.y-d))),c.visible=!0};await _.to(y(-.42,.05),.5,.05)&&await _.to(y(-.42,0),.22,0)&&await i.settle("R",.008).then(()=>_.on)&&(this.sound.touch(n,c.position.x,c.position.z,.7),await _.hold(.1),_.on&&await _.to(y(-.33,0),.24,0,te.in)),i.keep===R&&(i.keep=null),_.home(.6)}let g=this.seat(t,c.position);if(!c.visible||g.z<-.52){let _=c.visible?c.position.clone():this.at(t,-.06,-.66,.82),M=this.at(t,-.06,-.45);c.visible=!0,await ce(.35,T=>{c.position.lerpVectors(_,M,T),c.position.y=Math.max(c.position.y,T<.6?.815:Lt)})}let p=c.position.clone(),x=this.gifts.way(p,h,c.userData.round,this.things(c)),w=x.getLength(),b=.5+w*1.05,S=c.rotation.y,v=Math.atan2(Math.sin(f-S),Math.cos(f-S));this.watch(e,p,b*.6);for(let _ of[...this.others,"dealer"])_!==e&&_!==t&&this.time>=this.until[_]&&Math.random()<.7&&this.watch(_,h,b+.6);t!=="you"&&this.watch(t,this.eyes(e),b+1.2),this.sound.slide(b,p.x,p.z),await ce(b,_=>{c.userData.gone||(x.getPointAt(Math.min(1,_),c.position),c.position.y=Lt+Math.max(0,p.y-Lt)*Math.max(0,1-_*8),c.rotation.y=S+v*_)},_=>1-(1-_)**2.1),this.sound.touch(n,h.x,h.z,.35),e!=="you"&&(this.watch(e,this.eyes(t),2),this.people[e]&&(this.people[e].mood={smile:2,frown:0,browUp:n==="diamond"||n==="cake"?1.5:.5})),await wt(o?.9:.2),o&&this.cam.name()==="caly"&&l!=="caly"&&l!=="karty"&&this.cam.shot(this.actor&&this.actor!=="you"?this.actor:"gracz")}shotOf(t){return t==="you"?"gracz":t}async look(t=1.9){this.peeking||!this.hole.you.length||(this.peeking=!0,this.cam.shot("karty"),await wt(.25),await this.peek("you",t),this.peeking=!1,!(this.live&&this.cam.name()!=="karty")&&this.cam.shot(this.live&&this.actor&&this.people[this.actor]?this.shotOf(this.actor):"gracz"))}async action(t){let e=this.people[t.who],n=t.who==="you";if(n||(e.mood={smile:0,frown:0,browUp:0}),t.action==="CHECK"){await e.ready("R");let i={fist:1,curl:[68,72,75,76],thumb:36,roll:-10,spread:0},s=-.075,a=n?-.05:.005,o=this.at(t.who,s+.02,-.36),l={at:Ut(s-.03,.832,-.485),aim:Ut(s+a,.812,-.345),...i},c={at:Ut(s-.03,.806,-.475),aim:Ut(s+a,.748,-.345),...i};await e.hand("R",{...l,pace:20*this.quick},.36/this.quick,.03),await e.settle("R",.012);for(let h=0;h<2;h+=1)await e.hand("R",{...c,pace:40},.09,0,te.in),await wt(.03),this.sound.knock(o.x,o.z,h?.36:.46),await e.hand("R",{...l,pace:28},.15,0,te.out);e.goHome("R",.45),await wt(.15)}else if(t.action==="FOLD"&&this.recorded){this.folded.add(t.who);let i=this.hole[t.who],s=he(t.who).cards[1],a=[s[0]-.02,s[1]+.01],o=this.at(t.who,0,-.25);await e.ready("R");let l=e.film("R","deal",[{f:24,to:a,high:-.012},{f:32,to:[a[0]+.02,a[1]+.13]},{f:40,to:[a[0]-.05,a[1]-.03]}],{from:20,till:38,rate:1.05*this.quick,blend:.35});l.done.then(d=>d&&e.goHome("R",.5)),await wt(l.until(24.5));let c=l.now().grip,h=i.map(d=>d.position.clone()),u=()=>{let d=l.now().grip,f=this.at(t.who,d.x,d.z).sub(this.at(t.who,c.x,c.z)),m=Math.sin(Math.min(1,Math.max(0,(l.frame-24.5)/6.5))*Math.PI)*.018;i.forEach((y,g)=>y.position.set(h[g].x+f.x,h[g].y+m,h[g].z+f.z))};u.side="R",e.carrying=u,this.sound.play("card_fold",o.x,o.z,.7,.2),await wt(l.until(31)),e.carrying===u&&(e.carrying=null),await Promise.all(i.map((d,f)=>this.slide(d,Ut(.4+f*.012+Math.random()*.03,Lt+f*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.5/this.quick,{yaw:d.rotation.y+.5+f*.4,lift:.002,curve:te.out}))),n||(e.mood={smile:0,frown:.5,browUp:0})}else if(t.action==="FOLD"){this.folded.add(t.who);let i=he(t.who).cards[0][0]-.0235,s=this.at(t.who,0,-.25),a=this.hole[t.who],o=he(t.who).cards[0],l=Ut(0,0,0),c=e.desk.L;e.hand("L",{at:c.at.clone().add(Ut(.035,0,0)),aim:c.aim.clone().add(Ut(.045,0,0))},.35,.01).then(m=>m&&wt(.7)).then(()=>e.goHome("L",.6)),await e.hand("R",this.over(e,"R",i,o[1],.83,Zr),.36),e.hold("R",this.onCard(a[1])),await wt(.08);let h=e.held("R",Ut(0,0,0)),u=a.map(m=>m.position.clone().sub(h).setY(0)),d=!0,f=()=>{d&&(e.held("R",l),a.forEach((m,y)=>{m.position.x=l.x+u[y].x,m.position.z=l.z+u[y].z}))};f.side="R",e.carrying=f,this.sound.play("card_fold",s.x,s.z,.7,.08),await e.hand("R",this.over(e,"R",i+.02,o[1]+.1,.83,Zr),.3,0),d=!1,e.carrying=null,e.letGo("R"),e.hand("R",this.over(e,"R",i+.02,o[1]+.09,.865,vo),.2,.01).then(m=>m&&e.goHome("R",.55)),await Promise.all(a.map((m,y)=>this.slide(m,Ut(.4+y*.012+Math.random()*.03,Lt+y*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.42,{yaw:m.rotation.y+.5+y*.4,lift:.002}))),n||(e.mood={smile:0,frown:.5,browUp:0})}else{!n&&t.allIn&&(e.mood={smile:0,frown:.35,browUp:.3});let i=this.at(t.who,...he(t.who).bet);for(let s of this.others)s!==t.who&&Math.random()<.6&&this.watch(s,i,1.2);this.watch("dealer",i,1.6),t.allIn&&wt(.9).then(()=>this.say("all_in")),await this.push(t.who,t.amount,t.allIn)}}async award(t){let{dealer:e}=this.people;this.actor=null,await this.gather();let n=this.chips.piles.get("pot").amount;for(let s of this.others)this.people[s].mood=t.winners.includes(s)?{smile:2,frown:0,browUp:.4}:this.folded.has(s)?{smile:0,frown:0,browUp:.2}:{smile:0,frown:1.5,browUp:0};e.mood={smile:.6,frown:0,browUp:.2},n>150&&this.say("winner");for(let s of t.pots){let a=s.winners[0],o=this.seat("dealer",Ut(In[0],Lt,In[1]));this.watch("dealer",this.eyes(a),2.4);for(let l of this.others)this.watch(l,l===a?this.at(l,...he(l).bet):this.eyes(a),2);for(let l of s.winners){let c=this.seat("dealer",this.at(l,...he(l).bet)),h=c.x-o.x,u=c.z-o.z,d=Math.hypot(h,u)||1,f=Math.min(.1,d*.4);this.recorded?await this.pushFilm("dealer","pot",s.shares[l],[o.x,o.z],[o.x+h/d*f,o.z+u/d*f],{into:"bet-"+l,slide:.55,rate:1.1}):await this.carry("dealer","pot",s.shares[l],[o.x,o.z],[o.x+h/d*f,o.z+u/d*f],{seconds:.36,into:"bet-"+l,slide:.55})}this.sound.play(s.amount>150?"chips_win":"chips_payout",0,a==="you"?.25:-.25,.85,.45),await Promise.all(s.winners.map(l=>this.rake(l,s.shares[l])))}this.sync(t);let i=t.winners.find(s=>s!=="you");i&&!t.winners.includes("you")&&(this.cam.shot(i),await wt(1.6)),this.cam.shot("gracz"),await wt(.4),e.mood={smile:.25,frown:0,browUp:0}}async rake(t,e){let{stack:n,bet:i}=he(t);if(this.recorded){await this.rakeFilm(t,"bet-"+t,e,i,n,"stack-"+t);return}await this.carry(t,"bet-"+t,e,i,n,{seconds:.75,into:"stack-"+t})}};var Ld=.07,$c=class extends $r{constructor(t){super(t),this.quick=1.22,this.owed={},this.coming={},this.walking={},this.going={},this.acted=new Set,this.moving=new Set,this.stay=0,this.lag=0}sync(t){if(t.stacks)for(let e of nn)!this.coming[e]&&!this.going[e]&&this.chips.set("stack-"+e,t.stacks[e])}async play(t){switch(t.type){case"leave":{t.up?.();let e=Promise.all([this.coming[t.who],this.walking[t.who]]).then(()=>this.people[t.who]?this.leave({...t,up:null}):this.chips.set("stack-"+t.who,0)).then(()=>{this.going[t.who]===e&&delete this.going[t.who]});this.going[t.who]=e;return}case"join":{let e=Promise.resolve(this.going[t.who]).then(()=>t.guest?this.arrive(t):this.chips.set("stack-"+t.who,t.amount)).then(()=>{this.coming[t.who]===e&&delete this.coming[t.who]});this.coming[t.who]=e;return}case"hand":{this.actor=null,this.folded=new Set,this.acted.clear(),this.shown.clear(),this.shine?.winning(null);for(let n of this.others)this.people[n].mood={smile:0,frown:0,browUp:0};this.cam.shot("caly"),this.say(t.handNo===1?"welcome":"next_hand");let e=this.board.length+this.hole.you.length>0;this.clear({lead:.3,gap:.012,seconds:.32});for(let n of[...nn.map(i=>"bet-"+i),"pot"])this.chips.set(n,0);this.sync(t),e&&await wt(.72);return}case"blind":{let e=this.at(t.who,...he(t.who).bet);this.owed[t.who]=Promise.resolve(this.coming[t.who]).then(()=>(this.sound.play(["chips_bet_1","chips_bet_2"],e.x,e.z,.45,.9),this.push(t.who,t.amount,!1)));return}case"deal":await this.dealAll(t);return;case"turn":this.actor=t.who,this.follow(t.who);return;case"think":this.people[t.who]?await super.play(t):await wt(t.ms/1e3);return;case"refund":await Promise.all([this.coming[t.who],this.owed[t.who]]),await super.play(t);return;case"action":await Promise.all([this.coming[t.who],this.owed[t.who]]),this.acted.add(t.who),this.moving.add(t.who);try{await this.action(t)}finally{this.moving.delete(t.who)}return;case"street":this.actor=null,this.cam.shot("stol"),await this.streetLive(t.cards,t.street||"FLOP");return;case"showdown":{this.actor=null,this.cam.shot("caly");let e=await this.bets();await Promise.all(Object.keys(t.hands).map((n,i)=>wt(i*Ld).then(()=>Promise.all([e[n]&&Promise.race([e[n],wt(1.15-i*Ld)]),this.coming[n]])).then(()=>this.show(n,t.hands[n])).then(()=>{this.shown.add(n),t.shown?.(n)}))),await Promise.all(Object.values(e)),this.best=t.best||null,await wt(.35);return}default:await super.play(t)}}empty(t){let e=this.people[t];this.people[t]=null,e.walker.free(!1),e.walker.place.visible=!1,this.gifts.clear(t),this.chairs[t].put(.14,.22)}late(t,e){let n=Promise.resolve(this.going[t]).then(()=>this.arrive({who:t,guest:e,amount:0})).then(()=>{this.walking[t]===n&&delete this.walking[t]});return this.walking[t]=n,n}async push(t,e,n){if(this.people[t]){await super.push(t,e,n);return}let i=this.at(t,...he(t).bet);this.sound.play(n?"chips_allin":["chips_bet_1","chips_bet_2"],i.x,i.z,.7),await this.chipsTo("stack-"+t,"bet-"+t,e,.5)}async rake(t,e){this.people[t]?await super.rake(t,e):await this.chipsTo("bet-"+t,"stack-"+t,e,.6)}async show(t,e){if(this.people[t]){await super.show(t,e);return}let n=this.at(t,...he(t).show);this.hole[t].forEach((i,s)=>i.set(e[s])),this.sound.play(["card_board_1","card_board_2"],n.x,n.z,.8,.2),await Promise.all(this.hole[t].map((i,s)=>this.slide(i,Ut(n.x+(s?.036:-.036),Lt,n.z),.46,{flip:0,yaw:0})))}async action(t){if(this.people[t.who]){await super.action(t);return}if(t.action==="FOLD")this.folded.add(t.who),await Promise.all(this.hole[t.who].map((e,n)=>this.slide(e,Ut(.4+n*.012,Lt+n*6e-4+this.folded.size*.001,-.24),.5,{yaw:e.rotation.y+.5+n*.4,lift:.002})));else if(t.action!=="CHECK")await this.push(t.who,t.amount,t.allIn);else{let e=this.at(t.who,-.055,-.36);this.sound.knock(e.x,e.z,.46),await wt(.3)}}follow(t){if(!this.peeking){if(t==="you"||this.time>=this.stay){this.cam.shot(this.shotOf(t));return}wt(this.stay-this.time).then(()=>{this.actor===t&&!this.peeking&&this.cam.shot(this.shotOf(t))})}}async dealAll({you:t,order:e}){this.holdDeck();let n=e[2]||e[1],i=this.lag<1.5;for(let s of e){let a=[0,1].map(h=>this.fromDeck(s==="you"?t[h]:"AS")),o=this.frames[s].rotation.y,l=s==="you"?0:Math.PI+o,c=a.map((h,u)=>{let d=he(s).cards[u];return this.at(s,d[0],d[1],Lt+u*7e-4)});this.hole[s].push(...a),this.watch("dealer",c[0],.6),await this.dealFilm(a[0],c[0],{go:.17,rate:1.7,first:s===e[0],more:[a[1]],lay:()=>Promise.all(a.map((h,u)=>wt(u*.07).then(()=>this.slide(h,c[u],.36,{yaw:Math.atan2(Math.sin(l-this.deckYaw),Math.cos(l-this.deckYaw))+this.deckYaw+(u?-.07:.06),lift:.003,curve:te.out})))).then(()=>{s!=="you"&&i&&this.glance(s,s===n)})})}this.rest(),await wt(.15),this.hole.you.length&&this.look(.8)}async glance(t,e){await wt(e?.05:.2+Math.random()*1.4),await this.owed[t];let n=this.people[t];!n||this.coming[t]||this.acted.has(t)||this.hole[t].length<2||n.films.R||n.carrying||n.keep||await this.peek(t,e?.3:.4+Math.random()*.5)}async bets(){await Promise.all(Object.values(this.owed)),this.owed={};let t=Ut(In[0],Lt,In[1]),e={};return nn.filter(n=>this.chips.piles.get("bet-"+n).amount>0).forEach((n,i)=>{let s=he(n).bet,a=this.seat(n,t),o=a.x-s[0],l=a.z-s[1],c=Math.hypot(o,l)||1,h=Math.min(.075,c*.4);e[n]=wt(i*Ld*.6).then(()=>this.people[n]?(wt(.75).then(()=>this.sound.play(["chips_pot_1","chips_pot_2"],In[0],In[1],.4,.2)),this.pushFilm(n,"bet-"+n,this.chips.piles.get("bet-"+n).amount,s,[s[0]+o/c*h,s[1]+l/c*h],{into:"pot",slide:.4,rate:1.3})):this.chipsTo("bet-"+n,"pot",this.chips.piles.get("bet-"+n).amount,.5))}),e}async streetLive(t,e){let n=this.bets();this.say(e.toLowerCase()),this.holdDeck();let i=t.map(o=>this.fromDeck(o)),s=this.board.length,a=i.map((o,l)=>Ut(oi.x+(s+l)*oi.step,Lt,oi.z));this.board.push(...i),this.stay=this.time+2.1,this.watch("dealer",a[0],1.2);for(let o of this.others)this.watch(o,a[0],1.2+Math.random()*.8);Object.keys(await n).length&&await wt(.3),await this.dealFilm(i[0],a[0],{go:.3,rate:1.25,first:!0,more:i.slice(1),early:!0,lay:async()=>{this.sound.play(["card_board_1","card_board_2"],a[0].x,a[0].z,.7,.2);let o=()=>(Math.random()-.5)*.03;await Promise.all(i.map((l,c)=>this.slide(l,a[0].clone().setY(Lt+(i.length-1-c)*8e-4),.34,{flip:0,lift:.03,yaw:o(),curve:te.out}))),i.length>1&&await Promise.all(i.map((l,c)=>this.slide(l,a[c],.16+c*.07,{lift:0,curve:te.out})))}}),this.rest(),await Promise.all(Object.values(await n))}async award(t){let{dealer:e}=this.people;this.actor=null,await Promise.all(Object.values(await this.bets()));let n=this.chips.piles.get("pot").amount,i={};for(let l of t.pots)for(let c of l.winners)i[c]=(i[c]||0)+l.shares[c];let s=Object.keys(i),a=s[0];for(let l of this.others)this.people[l].mood=t.winners.includes(l)?{smile:2,frown:0,browUp:.4}:this.folded.has(l)?{smile:0,frown:0,browUp:.2}:{smile:0,frown:1.5,browUp:0};if(e.mood={smile:.6,frown:0,browUp:.2},n>150&&this.say("winner"),a){let l=this.seat("dealer",Ut(In[0],Lt,In[1]));this.watch("dealer",this.eyes(a),2.4);for(let c of this.others)this.watch(c,c===a?this.at(c,...he(c).bet):this.eyes(a),2);this.sound.play(n>150?"chips_win":"chips_payout",0,a==="you"?.25:-.25,.85,.8),await Promise.all(s.map(async(c,h)=>{let u=this.seat("dealer",this.at(c,...he(c).bet)),d=u.x-l.x,f=u.z-l.z,m=Math.hypot(d,f)||1,y=Math.min(.1,m*.4);h?(await wt(.8+h*.1),await this.chipsTo("pot","bet-"+c,i[c],.6)):await this.pushFilm("dealer","pot",i[c],[l.x,l.z],[l.x+d/m*y,l.z+f/m*y],{into:"bet-"+c,slide:.45,rate:1.25}),await this.coming[c],await this.rake(c,i[c])}))}this.sync(t);let o=s.find(l=>l!=="you"&&this.people[l]);this.cam.shot(o&&!s.includes("you")?o:"gracz"),wt(1.8).then(()=>{e.mood={smile:.25,frown:0,browUp:0}})}jump({stacks:t,bets:e={},pot:n=0,board:i=[],hole:s={},shown:a={},folded:o=[],actor:l=null}){for(let c of[...this.board,...nn.flatMap(h=>this.hole[h])])this.recycle(c);this.owed={},this.coming={},this.going={},this.walking={},this.acted.clear(),this.moving.clear(),this.best=null,this.peeking=!1,this.shine?.winning(null),this.board=i.map((c,h)=>{let u=this.card(c);return u.position.set(oi.x+h*oi.step,Lt,oi.z),u.rotation.set(0,0,0),u}),this.folded=new Set(o),this.shown=new Set(Object.keys(a)),this.hole=Object.fromEntries(nn.map(c=>[c,!s[c]&&!a[c]?[]:[0,1].map(h=>{let u=a[c],d=this.card(u?u[h]:c==="you"?s.you[h]:"AS"),f=he(c).cards[h],m=this.at(c,...he(c).show);return u?(d.position.set(m.x+(h?.036:-.036),Lt,m.z),d.rotation.set(0,0,0)):(d.position.copy(this.at(c,f[0],f[1],Lt+h*7e-4)),d.rotation.set(0,(c==="you"?0:Math.PI+this.frames[c].rotation.y)+(h?-.07:.06),Math.PI)),d})])),this.sync({stacks:t});for(let c of nn)this.chips.set("bet-"+c,e[c]||0);this.chips.set("pot",n),this.actor=l,this.cam.shot(l?this.shotOf(l):"gracz")}};var jv=["card_board_1","card_board_2","card_deal_1","card_deal_2","card_fold","card_shuffle","chips_allin","chips_bet_1","chips_bet_2","chips_payout","chips_pot_1","chips_pot_2","chips_win","dealer_flop","dealer_turn","dealer_river","dealer_all_in","dealer_winner","dealer_next_hand","dealer_welcome"],Qv=r=>r[Math.floor(Math.random()*r.length)],jc=class{constructor(){this.buffers={},this.on=!0,this.ctx=null}async start(){let t=window.AudioContext||window.webkitAudioContext;if(!t||this.ctx)return;let e=this.ctx=new t;this.master=e.createGain(),this.master.gain.value=this.on?1:0;let n=e.createDynamicsCompressor();n.threshold.value=-14,n.ratio.value=4,this.master.connect(n).connect(e.destination);let i=Math.floor(e.sampleRate*.42),s=e.createBuffer(2,i,e.sampleRate);for(let l=0;l<2;l+=1){let c=s.getChannelData(l),h=0;for(let u=0;u<i;u+=1)h+=(Math.random()*2-1-h)*.35,c[u]=h*Math.exp(-u/i*6.5)*(u<200?u/200:1)}this.room=e.createConvolver(),this.room.buffer=s;let a=e.createGain();a.gain.value=.32,this.room.connect(a).connect(this.master),this.noise=e.createBuffer(1,e.sampleRate*2,e.sampleRate);let o=this.noise.getChannelData(0);for(let l=0;l<o.length;l+=1)o[l]=Math.random()*2-1;this.air=this.bed("lowpass",170,.02),this.sleeve={bot:this.bed("bandpass",1500,0),you:this.bed("bandpass",1150,0)},this.away=()=>e.suspend(),this.back=()=>e.resume(),window.addEventListener("blur",this.away),window.addEventListener("focus",this.back),await e.resume(),await Promise.all(jv.map(async l=>{try{this.buffers[l]=await e.decodeAudioData(await(await fetch(Tn("snd/"+l+".wav"))).arrayBuffer())}catch{}}))}close(){this.ctx&&(window.removeEventListener("blur",this.away),window.removeEventListener("focus",this.back),this.ctx.close(),this.ctx=null)}bed(t,e,n){let i=this.ctx,s=i.createBufferSource(),a=i.createBiquadFilter(),o=i.createGain();return s.buffer=this.noise,s.loop=!0,a.type=t,a.frequency.value=e,a.Q.value=.7,o.gain.value=n,s.connect(a).connect(o).connect(this.master),s.start(0,Math.random()),o.gain}toggle(){return this.on=!this.on,this.ctx&&this.master.gain.setTargetAtTime(this.on?1:0,this.ctx.currentTime,.03),this.on}out(t,e,n){let i=this.ctx,s=i.createGain(),a=i.createStereoPanner?i.createStereoPanner():i.createGain();return s.gain.value=n*1.35*(.62+.75*Math.max(0,e+.45)),a.pan&&(a.pan.value=Math.max(-.8,Math.min(.8,t*2.1))),s.connect(a),a.connect(this.master),a.connect(this.room),s}play(t,e=0,n=0,i=.6,s=0){let a=this.ctx&&this.buffers[Array.isArray(t)?Qv(t):t];if(!a)return;let o=this.ctx.createBufferSource();o.buffer=a,o.playbackRate.value=.94+Math.random()*.12,o.connect(this.out(e,n,i)),o.start(this.ctx.currentTime+s)}voice(t,e,n){let i=this.ctx&&this.buffers[t];if(!i)return 0;let s=this.ctx.createBufferSource();return s.buffer=i,s.connect(this.out(e,n,.62)),s.start(),i.duration}burst(t,e,n,i,s,a,o=.004){if(!this.ctx)return;let l=this.ctx,c=l.currentTime,h=l.createBufferSource(),u=l.createBiquadFilter(),d=l.createGain();h.buffer=this.noise,u.type="bandpass",u.frequency.value=t,u.Q.value=e,d.gain.setValueAtTime(0,c),d.gain.linearRampToValueAtTime(i,c+o),d.gain.exponentialRampToValueAtTime(1e-4,c+n),h.connect(u).connect(d).connect(this.out(s,a,1)),h.start(c,Math.random()),h.stop(c+n+.02)}knock(t,e,n=.8){if(!this.ctx)return;let i=this.ctx,s=i.currentTime,a=i.createOscillator(),o=i.createGain();a.frequency.setValueAtTime(165,s),a.frequency.exponentialRampToValueAtTime(72,s+.07),o.gain.setValueAtTime(n,s),o.gain.exponentialRampToValueAtTime(1e-4,s+.13),a.connect(o).connect(this.out(t,e,1)),a.start(s),a.stop(s+.15),this.burst(620,1.2,.05,n*.5,t,e,.001)}touch(t,e,n,i){if(!this.ctx)return;let s=this.ctx,a=s.currentTime;({coffee:[2350,3870,5200],beer:[1240,2710,4100],whisky:[1900,3300,5100],cake:[1700,2950],pizza:[],diamond:[3136,4186,6272]}[t]||[]).forEach((l,c)=>{let h=s.createOscillator(),u=s.createGain(),d=t==="diamond"?c*.07:0;h.frequency.value=l*(.99+Math.random()*.02),u.gain.setValueAtTime(1e-4,a),u.gain.setValueAtTime(i*.055/(c+1),a+d),u.gain.exponentialRampToValueAtTime(1e-4,a+d+(t==="diamond"?.7:.2)),h.connect(u).connect(this.out(e,n,1)),h.start(a),h.stop(a+d+.75)}),this.burst(t==="pizza"?380:260,.9,.09,i*.4,e,n,.001)}slide(t,e,n){this.burst(720,.6,t,.1,e,n,.06)}chair(t,e){this.burst(210,1.6,.75,.2,t,e,.12),this.burst(520,3,.5,.05,t,e,.2)}step(t,e){this.burst(150+Math.random()*40,1.2,.1,.24,t,e,.002),this.burst(1400,.8,.03,.03,t,e,.001)}clap(t,e){let n=1050+Math.random()*350;this.burst(n,1.1,.07,.34,t,e,.001),this.burst(n*2.4,.8,.035,.16,t,e,.001)}tick(t){if(!this.ctx)return;let e=this.ctx,n=e.currentTime,i=e.createOscillator(),s=e.createGain();i.type="triangle",i.frequency.value=t?1180:880,s.gain.setValueAtTime(.09,n),s.gain.exponentialRampToValueAtTime(1e-4,n+.07),i.connect(s).connect(this.out(0,.3,1)),i.start(n),i.stop(n+.09)}flex(t,e){this.burst(2600,.9,.22,.05,t,e,.09),this.burst(5200,1.4,.03,.05,t,e)}snap(t,e){this.burst(3100,.8,.05,.16,t,e,.001)}moving(t,e){let n=this.sleeve&&this.sleeve[t];n&&n.setTargetAtTime(Math.min(.03,e*.028)*(t==="you"?1.15:.8),this.ctx.currentTime,.05)}};var $e=(r,t,e)=>new P(r,t,e),li=r=>{let t=Math.min(1,Math.max(0,r));return t*t*(3-2*t)},Nd=.355,Dd=.4,Qc=.085,Fp=.62,Fn=14,jr=17,tM={grandma:724236,student:1053466,marek:987419,red:789519,young:789776,bruno:1118741,nadia:789520,wiera:855312,omar:1052687},eM={grandma:1511437,student:12170410,marek:2759186,red:854795,young:11052965,bruno:2299150,nadia:854795,wiera:854795,omar:2759186},Js=null;function nM(){if(Js)return Js;let r=[[-.075,.012,.035],[-.07,.03,.075],[-.045,.037,.1],[0,.039,.1],[.04,.042,.078],[.09,.047,.058],[.135,.046,.048],[.165,.036,.04],[.182,.014,.026]],t=[],e=[],n=16;r.forEach(([i,s,a])=>{for(let o=0;o<n;o+=1){let l=o/n*Math.PI*2,c=Math.cos(l),h=Math.sin(l);t.push(Math.sign(c)*Math.abs(c)**.7*s,(h>0?h**.8*(a-.02)+.02:.02-Math.abs(h)**.35*.02)-Qc,i)}});for(let i=0;i+1<r.length;i+=1)for(let s=0;s<n;s+=1){let a=i*n+s,o=i*n+(s+1)%n;e.push(a,o,a+n,o,o+n,a+n)}for(let[i,s]of[[0,1],[r.length-1,0]])for(let a=1;a+1<n;a+=1){let o=i*n;e.push(o,...s?[o+a+1,o+a]:[o+a,o+a+1])}return Js=new jt,Js.setAttribute("position",new qt(t,3)),Js.setIndex(e),Js.computeVertexNormals(),Js}var Ud=class{constructor(t,e){this.person=t;let n=this.geometry=new jt,i=[];this.pos=new Float32Array(2*jr*Fn*3),n.setAttribute("position",new Zt(this.pos,3)),n.setAttribute("normal",new Zt(new Float32Array(this.pos.length),3));for(let s=0;s<2;s+=1)for(let a=0;a+1<jr;a+=1)for(let o=0;o<Fn;o+=1){let l=s*jr*Fn,c=l+a*Fn+o,h=l+a*Fn+(o+1)%Fn;i.push(c,h,c+Fn,h,h+Fn,c+Fn)}n.setIndex(i),this.mesh=new Yt(n,new le({color:tM[e]||1052948,roughness:.92,envMapIntensity:1.2,side:Pe})),this.shoes=[1,-1].map(()=>{let s=new Yt(nM(),new le({color:eM[e]||1511437,roughness:.55}));return s.userData.shared=!0,s}),this.group=new oe,this.group.add(this.mesh,...this.shoes),this.group.traverse(s=>{s.isMesh&&(s.castShadow=s.receiveShadow=!0)}),n.boundingSphere=new Ze($e(0,.4,-.95),.85),t.root.add(this.group),this.feet=[1,-1].map(s=>({at:$e(s*.1,Qc,-.8),pitch:0,turn:0})),this.rest()}rest(){this.feet.forEach((t,e)=>{let n=e?-1:1;t.at.set(n*.085,Qc,-.86),t.turn=n*.12,t.pitch=0}),this.draw()}draw(){this.feet.forEach((t,e)=>{let n=e?-1:1,i=$e(n*.084,.53,-1.04),s=t.at,a=s.clone().sub(i),o=Math.min(a.length(),Dd*2*.999);a.normalize();let l=$e(Math.sin(t.turn)*.5,0,1);l.addScaledVector(a,-l.dot(a)).normalize();let c=i.clone().addScaledVector(a,o/2).addScaledVector(l,Math.sqrt(Math.max(0,Dd*Dd-o*o/4))),h=s.clone().add($e(0,-.012,0)),u=f=>f<.5?i.clone().lerp(c,f*2):c.clone().lerp(h,f*2-1),d=f=>{let y=Math.max(0,f-.13),g=Math.min(1,f+.13);return f<.02||f>.98?u(f):u(y).add(u(g)).add(u(f)).divideScalar(3).lerp(u(f),Math.abs(f-.5)>.3?1:li((Math.abs(f-.5)-.1)/.2))};for(let f=0;f<jr;f+=1){let m=f/(jr-1),y=d(m),g=d(Math.min(1,m+.04)).sub(d(Math.max(0,m-.04))).normalize(),p=$e(1,0,0).applyAxisAngle($e(0,1,0),t.turn*m),x=g.clone().cross(p).normalize();p.crossVectors(x,g).normalize();let w=.079-.022*li(m/.5)+.004*Math.sin(Math.max(0,m-.5)*6),b=.09-.03*li(m/.5)+.006*Math.sin(Math.max(0,m-.5)*6);for(let S=0;S<Fn;S+=1){let v=S/Fn*Math.PI*2,_=1+.03*Math.sin(m*34+v*2+e)*li((m-.35)*4)+.018*Math.sin(m*61+v*3),M=(e*jr*Fn+f*Fn+S)*3;this.pos[M]=y.x+p.x*Math.cos(v)*w*_+x.x*Math.sin(v)*b*_,this.pos[M+1]=y.y+p.y*Math.cos(v)*w*_+x.y*Math.sin(v)*b*_,this.pos[M+2]=y.z+p.z*Math.cos(v)*w*_+x.z*Math.sin(v)*b*_}}this.shoes[e].position.copy(s),this.shoes[e].rotation.set(t.pitch,t.turn,0,"YXZ")}),this.geometry.attributes.position.needsUpdate=!0,this.geometry.computeVertexNormals()}};function Op(r,t){let e={},n=$e(0,0,0),i=$e(0,0,0),s=[];r.updateMatrixWorld(!0),r.traverse(a=>{a.isMesh&&/leather|wood/.test(a.userData.kind)&&a.geometry.index&&s.push(a)});for(let[a,,o,l,c]of t){if(a==="dealer")continue;let h=e[a]=new oe,u=Math.sin(c),d=Math.cos(c);h.userData={x:o,z:l,s:u,c:d};for(let f of s){let m=f.geometry,y=m.attributes.position,g=m.index.array,p=[],x=[];for(let S=0;S<g.length;S+=3){i.set(0,0,0);for(let R=0;R<3;R+=1)i.add(n.fromBufferAttribute(y,g[S+R]).applyMatrix4(f.matrixWorld));i.divideScalar(3);let v=i.x-o,_=i.z-l,M=v*d-_*u,T=-(v*u+_*d);(Math.abs(M)<.32&&T>-.33&&T<.45&&i.y>.004&&(i.y<.55||T>-.12)?p:x).push(g[S],g[S+1],g[S+2])}if(!p.length)continue;m.setIndex(x);let w=new jt;for(let[S,v]of Object.entries(m.attributes))w.setAttribute(S,v);w.setIndex(p);let b=new Yt(w,f.material);b.castShadow=b.receiveShadow=!0,b.applyMatrix4(f.matrixWorld),b.frustumCulled=!1,h.add(b)}r.add(h),h.put=(f,m=0)=>{h.userData.back=f,h.userData.turn=m;let y=Math.sin(m),g=Math.cos(m);h.rotation.y=m,h.position.set(o-(o*g+l*y)-u*f,0,l-(-o*y+l*g)-d*f)},h.move=(f,m,y)=>{let g=h.userData.back,p=h.userData.turn;return ce(y,x=>h.put(g+(f-g)*x,p+(m-p)*x))},h.put(0)}return e}var Mo={p1:[[-1,1.02],[-1.2,1.42],[-1.55,1.85],[-1.75,2.35]],p2:[[-1.83,-.1],[-2.12,.28],[-2.14,1.1],[-1.95,1.8],[-1.8,2.35]],p3:[[-.93,-1],[-1.03,-1.42],[-1.55,-1.68],[-2.06,-1.3],[-2.15,-.5],[-2.14,1],[-1.95,1.8],[-1.8,2.35]]};Mo.p5=Mo.p1.map(([r,t])=>[-r,t]);Mo.p4=Mo.p2.map(([r,t])=>[-r,t]);var th=class{constructor(t,e,n){Object.assign(this,{person:t,place:e}),this.legs=new Ud(t,n),this.on=!1}put(t,e,n,i){Object.assign(this,{x:t,z:e,yaw:n,up:i}),this.place.position.set(t+Math.sin(n),i,e+Math.cos(n)),this.place.rotation.y=n,this.place.updateMatrixWorld(!0)}own(t,e,n){return this.person.root.worldToLocal($e(t,e,n))}foot(t,e,n,i,s=0,a=0){let o=this.legs.feet[t];o.at.copy(this.own(e,Qc+s,n)),o.turn=Math.atan2(Math.sin(i-this.yaw),Math.cos(i-this.yaw)),o.pitch=a}arms(t,e=14){for(let[n,i]of[["L",1],["R",-1]]){let s=this.person.hands[n],a=t*i;s.token={},s.fist=0,s.pace=e,s.at.set(i*.235,.515+.03*Math.abs(a),-1+.15*a),s.aim.set(i*.225,.38+.03*Math.abs(a),-.965+.2*a),s.roll=i*80,s.tip=0,s.curl=[28,31,35,40],s.thumb=16,s.spread=.1}}free(t){this.on=t,this.person.afoot=t,t||this.legs.rest()}sit(t){this.free(!1),this.put(t.x,t.z,t.yaw,0),this.place.visible=!0;let e=this.person;for(let n of["L","R"]){let i=e.copy(e.home[n]);Object.assign(e.hands[n],i,{token:{}})}e.lean=0,e.look.set(0,1.15,1)}async rise(t,e,n=!1){let i=this.person,s=Math.sin(t.yaw),a=Math.cos(t.yaw),o=[a,-s];if(this.free(!0),!n)for(let u of["L","R"])i.hands[u].token={};let l=Object.fromEntries(["L","R"].map(u=>[u,i.copy(i.hands[u])])),c=u=>{let d=li((u-.22)/.72),f=Math.sin(Math.min(1,u/.92)*Math.PI)**1.2,m=.05*li(u),y=.14-.05*d;this.put(t.x+s*m,t.z+a*m,t.yaw,Nd*d),i.lean=.42*f;for(let[x,w]of[[0,1],[1,-1]])this.foot(x,t.x+s*y+o[0]*w*.085,t.z+a*y+o[1]*w*.085,t.yaw+w*.12*(1-d));let g=li(u/.2)*(1-li((u-.55)/.35)),p=li((u-.55)/.4);for(let[x,w]of[["L",1],["R",-1]]){let b=i.hands[x],S=n?i.home[x]:l[x],v=Nd*d,_=$e(w*.2,.845-v,-.7-m),M=$e(w*.16,.825-v,-.57-m),T=$e(w*.235,.515,-1),R=$e(w*.225,.38,-.965);b.pace=20,b.fist=0,b.tip=0,b.at.copy(S.at).lerp(_,g).lerp(T,p),b.aim.copy(S.aim).lerp(M,g).lerp(R,p),g>.02&&g<.98&&p<.02&&(b.at.y+=Math.sin(g*Math.PI)*.05),b.roll=S.roll*(1-g)*(1-p)+w*80*p,b.curl=[22,24,28,33],b.thumb=12}i.look.set(0,1.1-.35*f,.4)},h=1.35;if(n){e.move(0,0,h*.95),await ce(h,u=>c(1-u),te.line),this.sit(t);return}wt(.18).then(()=>e.move(.36,0,.75)),await ce(h,c,te.line)}way(t,e){let n=Math.sin(e.yaw),i=Math.cos(e.yaw);return new Bi([[e.x+n*.05,e.z+i*.05],...Mo[t]].map(([s,a])=>$e(s,0,a)),!1,"centripetal")}async walk(t,e,n,i,{speed:s=1.12,eyes:a=null,step:o=()=>{}}={}){let l=this.way(t,e),c=i<n,h=Math.abs(i-n),u=this.person,d=$e(0,0,0),f=$e(0,0,0);l.arcLengthDivisions=300;let m=l.getLength(),y=v=>l.getPointAt(Math.min(1,Math.max(0,v/m)),$e(0,0,0)),g=v=>{l.getTangentAt(Math.min(1,Math.max(0,v/m)),f),c&&f.negate();let _=Math.atan2(f.x,f.z),M=li(v/.55);return e.yaw+Math.atan2(Math.sin(_-e.yaw),Math.cos(_-e.yaw))*M},p=v=>n+(c?-v:v),x=v=>Math.min(h,Math.max(0,v)),w=(v,_)=>{let M=x(_*Fp),T=y(p(M)),R=g(p(M)),L=v?-1:1;return{x:T.x+Math.cos(R)*L*.085+Math.sin(R)*.04,z:T.z-Math.sin(R)*L*.085+Math.cos(R)*.04,yaw:R}};this.free(!0);let b=h/s+.35,S=0;await ce(b,v=>{let _=.35/b,M=h*(v<_?v*v/(2*_):v>1-_?1-_-(1-v)**2/(2*_):v-_/2)/(1-_),T=M/Fp,R=y(p(M)),L=g(p(M)),U=Math.min(1,M/.3,(h-M)/.3);this.put(R.x,R.z,L,Nd-.022*U+.016*U*Math.cos(T*Math.PI*2)),Math.floor(T+.55)>S&&(S=Math.floor(T+.55),o(R.x,R.z)),u.lean=.05*U;for(let D of[0,1]){let F=D+2*Math.floor((T-D+1.4)/2),V=T-F,N=w(D,V<-.6?F-2:F),k=w(D,F),W=V<-.6?(V+1.4)/.8:0,H=li(W),Z=Math.hypot(k.x-N.x,k.z-N.z),lt=Math.min(1,Z/.5);this.foot(D,N.x+(k.x-N.x)*H,N.z+(k.z-N.z)*H,N.yaw+Math.atan2(Math.sin(k.yaw-N.yaw),Math.cos(k.yaw-N.yaw))*H,(.075*Math.sin(W*Math.PI)+(W>0&&W<.4?.03*Math.sin(W/.4*Math.PI):0))*lt,W>0?(W<.5?.55*Math.sin(W/.5*Math.PI):-.28*Math.sin((W-.5)/.5*Math.PI))*lt:0)}this.arms(-Math.cos(T*Math.PI)*U),a&&M>h*.35?u.look.copy(u.root.worldToLocal(d.copy(a))):u.look.set(0,1.08,1.4)},te.line)}draw(){this.on&&this.legs.draw()}};var Bp={push:{fps:24,first:0,R:{at:[[-.1427,.1051,-.8145],[-.1438,.1015,-.8166],[-.146,.0959,-.8196],[-.1497,.0895,-.8228],[-.1549,.0824,-.826],[-.1611,.0749,-.829],[-.1674,.0671,-.8317],[-.1731,.0597,-.834],[-.1776,.0534,-.8358],[-.1806,.0489,-.8366],[-.1817,.0465,-.8359],[-.1801,.0455,-.8324],[-.175,.0444,-.8246],[-.1663,.0417,-.8113],[-.155,.037,-.7925],[-.1448,.0323,-.7692],[-.1396,.0307,-.7443],[-.138,.0324,-.7203],[-.1359,.036,-.6983],[-.1325,.0406,-.6779],[-.1301,.0461,-.6599],[-.1299,.0519,-.6469],[-.1311,.0572,-.64],[-.1329,.0603,-.6378],[-.134,.0603,-.6368],[-.1328,.0582,-.6318],[-.1306,.0573,-.6198],[-.1288,.0622,-.6043],[-.1249,.0735,-.5908],[-.1199,.0865,-.5795],[-.1174,.0968,-.5719],[-.1181,.1031,-.5708],[-.1216,.1056,-.5783],[-.128,.1028,-.5952],[-.135,.0938,-.6189],[-.1397,.0815,-.6463],[-.1395,.0703,-.6739],[-.1364,.0634,-.6934]],turn:[[.065,-.7424,-.6434,.175],[.057,-.7337,-.6466,.2008],[.046,-.72,-.6511,.2357],[.0358,-.7046,-.6564,.2672],[.0271,-.6893,-.6625,.292],[.0181,-.6751,-.669,.3105],[.0066,-.6628,-.6748,.3245],[-.0082,-.6525,-.6792,.3359],[-.0239,-.6429,-.6829,.3461],[-.0365,-.6329,-.6865,.3562],[-.0434,-.6247,-.6881,.3667],[-.0447,-.6243,-.6835,.3755],[-.0417,-.6369,-.6708,.3777],[-.0355,-.6628,-.6518,.3669],[-.0274,-.6947,-.6326,.3412],[-.022,-.7195,-.6184,.3152],[-.0237,-.7304,-.6085,.3092],[-.0302,-.7305,-.6055,.3143],[-.0368,-.7265,-.6096,.315],[-.0385,-.7214,-.6178,.3106],[-.0335,-.7124,-.631,.3052],[-.0263,-.6976,-.6489,.3026],[-.0219,-.6805,-.6675,.3014],[-.0207,-.6676,-.68,.3024],[-.0249,-.6655,-.6797,.3073],[-.0349,-.6765,-.6662,.3119],[-.0528,-.6916,-.6465,.3177],[-.0793,-.6999,-.6333,.3206],[-.0954,-.7036,-.6362,.3017],[-.0858,-.7045,-.6478,.2771],[-.0563,-.7012,-.6574,.2701],[-.0277,-.6983,-.6615,.2722],[-.0151,-.7026,-.6578,.271],[-.0156,-.7147,-.6457,.2682],[-.0189,-.7329,-.626,.2657],[-.0038,-.7485,-.6065,.2682],[.0208,-.7585,-.5937,.2679],[.0305,-.7639,-.5901,.2594]],digits:[[.768,.696,.001,-.039,-.149,.075,.065,-.022,.135,.238,.116,.243,.361,.214,.279],[.777,.72,.002,-.038,-.161,.065,.075,-.047,.12,.266,.091,.219,.339,.157,.241],[.785,.748,.005,-.041,-.178,.051,.083,-.08,.101,.306,.056,.187,.318,.082,.191],[.778,.755,.014,-.056,-.19,.041,.078,-.107,.085,.342,.025,.161,.327,.025,.152],[.751,.733,.037,-.084,-.19,.039,.058,-.121,.079,.369,.007,.149,.374,-.002,.133],[.707,.687,.075,-.124,-.174,.048,.028,-.123,.081,.389,.002,.151,.444,-.008,.127],[.659,.628,.121,-.168,-.143,.067,-0,-.117,.088,.406,.01,.165,.511,-.009,.123],[.616,.569,.165,-.209,-.102,.091,-.001,-.108,.098,.422,.03,.185,.552,-.014,.114],[.585,.519,.2,-.238,-.059,.115,-.001,-.096,.106,.425,.057,.203,.552,-.013,.105],[.566,.484,.222,-.238,-.026,.135,-.001,-.082,.111,.425,.088,.212,.552,.01,.109],[.557,.468,.231,-.238,-.005,.145,-.001,-.061,.113,.425,.123,.208,.524,.068,.133],[.553,.473,.23,-.238,.012,.143,-.001,-.026,.113,.425,.171,.195,.476,.157,.177],[.545,.497,.223,-.238,.045,.13,.003,.032,.115,.425,.242,.184,.431,.271,.238],[.525,.538,.216,-.227,.119,.115,.031,.123,.128,.409,.336,.183,.394,.397,.311],[.483,.591,.216,-.191,.259,.108,.094,.244,.164,.343,.438,.199,.355,.525,.393],[.418,.646,.226,-.169,.45,.113,.157,.37,.224,.267,.526,.241,.316,.635,.475],[.349,.689,.247,-.187,.633,.115,.164,.458,.287,.221,.577,.316,.307,.712,.536],[.306,.711,.272,-.224,.757,.104,.131,.488,.33,.21,.58,.418,.307,.764,.56],[.304,.726,.291,-.238,.819,.087,.125,.479,.345,.207,.555,.532,.307,.824,.543],[.327,.745,.295,-.238,.833,.077,.157,.458,.331,.199,.537,.645,.307,.906,.509],[.336,.757,.286,-.238,.808,.078,.182,.447,.286,.192,.542,.74,.307,.996,.497],[.315,.759,.267,-.238,.745,.083,.186,.458,.211,.194,.567,.809,.307,1.081,.533],[.286,.767,.236,-.237,.666,.087,.196,.488,.124,.206,.601,.853,.307,1.156,.599],[.258,.789,.211,-.218,.613,.095,.215,.523,.056,.218,.636,.882,.307,1.212,.644],[.233,.812,.22,-.176,.588,.107,.233,.542,.025,.213,.675,.903,.307,1.234,.632],[.243,.796,.235,-.139,.545,.119,.234,.53,.029,.208,.71,.9,.334,1.206,.565],[.293,.714,.227,-.149,.453,.129,.196,.475,.057,.238,.714,.831,.414,1.128,.457],[.341,.616,.205,-.194,.339,.135,.135,.384,.089,.288,.66,.666,.504,1.02,.327],[.376,.565,.182,-.221,.238,.134,.091,.289,.105,.324,.566,.438,.552,.914,.199],[.421,.55,.148,-.209,.158,.133,.069,.229,.103,.335,.482,.229,.552,.829,.097],[.463,.531,.103,-.176,.106,.141,.062,.204,.1,.321,.436,.103,.552,.775,.036],[.479,.509,.063,-.142,.084,.157,.067,.189,.109,.305,.416,.06,.552,.755,.01],[.458,.483,.044,-.12,.076,.174,.077,.172,.135,.318,.415,.06,.552,.76,.004],[.407,.443,.06,-.112,.073,.185,.093,.157,.164,.356,.427,.071,.552,.765,.007],[.363,.41,.1,-.096,.065,.192,.113,.156,.172,.394,.44,.071,.552,.748,.013],[.364,.387,.141,-.053,.056,.199,.132,.18,.15,.414,.449,.055,.552,.704,.017],[.425,.366,.165,-.002,.054,.208,.146,.217,.111,.411,.457,.031,.552,.641,.02],[.501,.36,.171,.006,.055,.211,.153,.244,.082,.403,.465,.015,.552,.589,.023]],grip:[[-.1002,.104,-.6645],[-.0959,.1008,-.6693],[-.0906,.0958,-.6761],[-.0869,.0894,-.6829],[-.0855,.0817,-.6886],[-.0856,.0726,-.6932],[-.0862,.0628,-.6973],[-.0862,.0531,-.7015],[-.0854,.0443,-.7058],[-.0837,.0372,-.7095],[-.081,.033,-.7115],[-.0771,.0323,-.7098],[-.0719,.0335,-.7021],[-.0663,.0332,-.6868],[-.0622,.028,-.664],[-.0594,.0192,-.638],[-.0557,.014,-.6147],[-.0521,.0137,-.5941],[-.0494,.0146,-.5746],[-.0473,.0154,-.5561],[-.0468,.0163,-.5397],[-.0479,.0166,-.5286],[-.0498,.0156,-.5245],[-.0518,.0137,-.5255],[-.0533,.0124,-.5268],[-.0514,.0148,-.5224],[-.0438,.024,-.5093],[-.0349,.039,-.49],[-.0315,.0547,-.4676],[-.032,.0692,-.4475],[-.0339,.0818,-.435],[-.0375,.0905,-.4314],[-.0443,.0954,-.437],[-.0543,.0973,-.4511],[-.0657,.0952,-.4722],[-.0759,.0906,-.4974],[-.0807,.0856,-.5237],[-.0792,.0807,-.5436]]},L:{at:[[.1679,.0805,-.8792],[.1623,.0729,-.8717],[.1541,.0651,-.859],[.1454,.0617,-.8433],[.1377,.061,-.8277],[.1324,.0598,-.8159],[.1284,.0569,-.8091],[.1237,.0534,-.8054],[.1183,.051,-.8015],[.1139,.05,-.7957],[.112,.0493,-.7885],[.1123,.0484,-.7818],[.1147,.0475,-.7763],[.119,.0464,-.7717],[.125,.0456,-.7668],[.1329,.0474,-.7607],[.143,.0534,-.7526],[.154,.0624,-.742],[.1636,.0708,-.7298],[.1705,.0762,-.7171],[.1745,.0784,-.7048],[.1767,.0785,-.6938],[.1777,.0775,-.6848],[.1778,.076,-.6783],[.1768,.074,-.6743],[.1742,.0715,-.6717],[.1702,.0686,-.6675],[.1651,.0666,-.6583],[.1594,.0684,-.6425],[.1535,.0763,-.6213],[.1475,.0888,-.5975],[.1419,.1018,-.5757],[.1369,.112,-.5632],[.1332,.1177,-.5688],[.1311,.1175,-.5967],[.1311,.1101,-.6436],[.1325,.0981,-.6968],[.134,.0886,-.7341]],turn:[[-.0273,.7868,.5523,.274],[-.0448,.7918,.5547,.2518],[-.0621,.7888,.5656,.2326],[-.0565,.77,.5887,.2395],[-.0282,.742,.6152,.2651],[.0019,.7171,.6339,.2896],[.0167,.7028,.6434,.303],[.0104,.701,.6471,.2997],[-.0174,.7085,.6459,.2838],[-.0602,.7188,.639,.2672],[-.0987,.7285,.629,.253],[-.1177,.7365,.6206,.2421],[-.1129,.7404,.6183,.2383],[-.0817,.7372,.6251,.2431],[-.0304,.7244,.6406,.2528],[.0156,.7018,.6623,.2617],[.0295,.675,.6874,.2663],[.007,.6506,.7115,.2652],[-.0374,.6325,.7296,.2575],[-.0865,.6226,.7386,.2436],[-.1301,.6209,.7392,.2261],[-.1638,.6239,.7349,.2093],[-.1851,.6279,.7299,.1969],[-.1919,.633,.725,.1918],[-.1823,.6404,.72,.1953],[-.1551,.6512,.7143,.2041],[-.1119,.6671,.7064,.2087],[-.0594,.6862,.6964,.2016],[-.0111,.7008,.6878,.189],[.0211,.7042,.6846,.187],[.0338,.6985,.6861,.2006],[.0286,.6922,.6865,.2208],[.0163,.6918,.6815,.2382],[.0126,.6956,.6743,.2476],[.0211,.6999,.6681,.2515],[.0315,.7043,.6618,.2551],[.0319,.7092,.6548,.2595],[.0248,.7128,.6499,.2627]],digits:[[.603,.572,.101,.006,-.179,.412,.226,.044,.353,.382,.444,.115,.514,.782,.014],[.49,.543,.154,-.009,-.153,.374,.225,.032,.341,.336,.379,.116,.474,.705,.017],[.364,.506,.2,-.045,-.116,.312,.208,.015,.307,.285,.291,.105,.441,.589,.018],[.322,.477,.185,-.098,-.085,.243,.163,.001,.252,.268,.228,.077,.455,.482,.015],[.358,.459,.12,-.135,-.059,.182,.102,-.003,.19,.279,.205,.045,.505,.409,.011],[.388,.437,.06,-.127,-.019,.142,.051,.013,.143,.29,.215,.02,.547,.376,.006],[.375,.393,.038,-.089,.037,.125,.036,.048,.123,.297,.245,.01,.552,.385,.003],[.347,.335,.052,-.074,.086,.128,.06,.081,.132,.321,.289,.015,.552,.44,.002],[.343,.29,.084,-.111,.11,.148,.094,.09,.167,.364,.344,.037,.552,.541,.002],[.374,.273,.118,-.178,.109,.183,.104,.071,.218,.406,.403,.072,.552,.665,.006],[.432,.279,.135,-.235,.089,.223,.095,.049,.268,.425,.454,.109,.552,.779,.015],[.511,.304,.128,-.238,.065,.254,.089,.046,.297,.425,.491,.131,.552,.852,.027],[.601,.348,.099,-.238,.045,.271,.086,.066,.298,.425,.509,.131,.552,.861,.038],[.685,.405,.068,-.223,.029,.27,.075,.093,.27,.4,.501,.11,.552,.807,.042],[.743,.462,.056,-.155,.012,.26,.049,.11,.224,.357,.47,.083,.529,.714,.038],[.764,.506,.071,-.077,-.008,.243,.016,.108,.173,.324,.43,.066,.497,.622,.032],[.749,.526,.104,-.032,-.031,.221,-.001,.091,.132,.329,.402,.064,.488,.565,.033],[.71,.528,.143,-.038,-.054,.191,-.001,.066,.11,.369,.394,.075,.511,.56,.043],[.657,.516,.179,-.085,-.077,.155,-.001,.041,.108,.414,.403,.089,.546,.598,.059],[.598,.497,.207,-.146,-.097,.116,.032,.021,.122,.425,.423,.103,.552,.66,.072],[.539,.472,.225,-.203,-.112,.082,.078,.008,.144,.425,.447,.116,.552,.727,.078],[.482,.446,.231,-.238,-.117,.058,.119,-0,.168,.425,.469,.129,.552,.785,.08],[.431,.421,.226,-.238,-.11,.047,.139,-.003,.187,.425,.486,.142,.552,.826,.08],[.387,.398,.209,-.238,-.089,.052,.129,.002,.198,.425,.495,.158,.552,.842,.081],[.352,.38,.184,-.238,-.054,.07,.095,.017,.2,.425,.493,.177,.552,.831,.085],[.328,.37,.155,-.217,-.007,.096,.057,.045,.192,.425,.476,.193,.552,.79,.091],[.314,.369,.126,-.183,.053,.121,.048,.088,.176,.425,.439,.196,.552,.716,.094],[.311,.378,.103,-.156,.123,.134,.083,.144,.15,.425,.383,.176,.552,.616,.088],[.318,.394,.084,-.145,.194,.13,.141,.197,.116,.388,.321,.135,.552,.508,.07],[.335,.412,.068,-.143,.251,.109,.179,.228,.079,.343,.267,.085,.534,.418,.045],[.367,.428,.052,-.143,.272,.081,.176,.225,.045,.307,.229,.041,.511,.363,.022],[.425,.444,.039,-.142,.249,.054,.146,.202,.025,.299,.213,.015,.513,.338,.008],[.516,.459,.03,-.127,.202,.036,.121,.179,.019,.326,.216,.004,.539,.328,.002],[.615,.461,.02,-.089,.158,.031,.124,.163,.022,.371,.222,.001,.552,.318,.001],[.663,.443,.012,-.049,.128,.036,.144,.154,.024,.409,.219,0,.552,.3,.002],[.632,.415,.01,-.03,.11,.047,.161,.155,.022,.424,.212,0,.552,.279,.005],[.559,.395,.011,-.033,.107,.064,.168,.161,.022,.419,.21,0,.552,.265,.012],[.506,.387,.011,-.04,.113,.079,.168,.168,.024,.411,.212,0,.552,.261,.018]],grip:[[.0967,.1031,-.7434],[.0962,.0973,-.7309],[.092,.0894,-.7129],[.0817,.0828,-.6955],[.0691,.0773,-.6811],[.0598,.0718,-.6705],[.0542,.0656,-.6634],[.0506,.0589,-.6585],[.0456,.0532,-.655],[.0374,.0501,-.6523],[.0302,.0487,-.6493],[.0276,.0473,-.646],[.0295,.0456,-.6429],[.0357,.0435,-.6388],[.0454,.0407,-.6321],[.0569,.0376,-.6238],[.0676,.035,-.6156],[.0763,.033,-.6079],[.0832,.0309,-.5994],[.0887,.0282,-.5893],[.0934,.0256,-.5777],[.0971,.0236,-.5659],[.0994,.0222,-.5557],[.0998,.022,-.5481],[.0981,.0234,-.5429],[.0959,.0262,-.5381],[.0968,.0305,-.5293],[.103,.0362,-.513],[.1102,.044,-.4904],[.1106,.0556,-.4655],[.1021,.0707,-.4418],[.0886,.0863,-.4229],[.0755,.0997,-.415],[.0684,.109,-.4241],[.0683,.1124,-.4524],[.0716,.1086,-.4968],[.074,.0994,-.5476],[.0741,.0914,-.5841]]}},deal:{fps:24,first:20,R:{at:[[-.1702,.0945,-.6435],[-.1548,.0912,-.6617],[-.1392,.0879,-.68],[-.1287,.0862,-.6862],[-.1223,.0861,-.6798],[-.1173,.0854,-.6632],[-.1128,.083,-.6368],[-.1093,.0839,-.599],[-.1067,.0886,-.5499],[-.1022,.0908,-.4974],[-.0971,.0901,-.4525],[-.094,.0883,-.424],[-.0936,.086,-.4141],[-.096,.0849,-.42],[-.1005,.0853,-.4377],[-.105,.0885,-.4627],[-.1071,.0949,-.4917],[-.105,.1,-.5255],[-.098,.1,-.5651],[-.0876,.0988,-.6078],[-.0786,.0986,-.6453],[-.0738,.0992,-.6702],[-.0693,.0999,-.6827],[-.0602,.1016,-.6868],[-.0462,.102,-.686],[-.0347,.102,-.6841]],turn:[[.3383,-.274,-.7783,.4524],[.344,-.2555,-.7819,.4528],[.346,-.262,-.7842,.4435],[.3426,-.2759,-.7869,.4328],[.3447,-.2762,-.7892,.4268],[.3572,-.2814,-.7829,.4246],[.3625,-.3251,-.7662,.4193],[.3397,-.4143,-.7481,.3914],[.2769,-.5146,-.7397,.3338],[.2149,-.5888,-.7364,.2545],[.1692,-.6314,-.7341,.1839],[.1373,-.6488,-.7342,.1452],[.1204,-.6475,-.7408,.1326],[.1177,-.6426,-.7442,.1394],[.1264,-.6385,-.7428,.1571],[.145,-.6271,-.7389,.1994],[.1688,-.5992,-.7326,.2752],[.1842,-.553,-.7316,.3536],[.1912,-.4936,-.7481,.4001],[.2105,-.4293,-.777,.4095],[.2148,-.3839,-.8013,.4054],[.2132,-.3599,-.8124,.4063],[.2139,-.3548,-.8141,.4069],[.204,-.371,-.8148,.396],[.1701,-.4026,-.8119,.387],[.1322,-.4256,-.8031,.3954]],digits:[[.07,1.08,.108,.006,.597,.299,.1,.629,.782,.181,.813,.68,.307,1.27,.242],[.071,1.058,.257,.006,.582,.426,.152,.708,.803,.181,.848,.715,.307,1.296,.284],[.07,1.001,.396,.006,.57,.552,.212,.811,.865,.181,.914,.791,.307,1.332,.357],[.07,.935,.441,.006,.565,.612,.243,.882,.93,.181,.974,.858,.307,1.348,.432],[.07,.879,.423,.006,.571,.634,.243,.926,.951,.181,1.014,.861,.307,1.335,.467],[.072,.809,.359,.006,.606,.655,.221,.963,.903,.181,1.052,.792,.307,1.314,.445],[.075,.704,.239,.006,.669,.645,.139,1.004,.802,.181,1.107,.675,.307,1.327,.397],[.076,.578,.112,.006,.756,.577,.044,1.035,.696,.181,1.17,.55,.307,1.35,.342],[.083,.465,.046,.006,.898,.506,-.001,1.038,.675,.181,1.226,.474,.307,1.353,.292],[.095,.381,.045,.006,1.087,.488,-.001,1.002,.777,.181,1.27,.461,.307,1.338,.251],[.106,.329,.083,.006,1.252,.507,.007,.913,.938,.199,1.302,.492,.329,1.317,.219],[.108,.311,.137,.006,1.337,.517,.016,.751,1.082,.216,1.322,.544,.357,1.297,.196],[.102,.332,.189,.006,1.355,.49,.032,.522,1.201,.228,1.327,.596,.386,1.283,.183],[.091,.396,.225,.006,1.343,.431,.038,.293,1.318,.233,1.311,.629,.415,1.276,.179],[.083,.501,.237,.006,1.312,.348,.011,.143,1.409,.229,1.271,.635,.443,1.277,.187],[.09,.634,.223,.006,1.264,.255,-.001,.11,1.39,.218,1.211,.622,.465,1.286,.211],[.12,.774,.189,.006,1.194,.175,-.001,.196,1.221,.202,1.144,.612,.476,1.3,.258],[.184,.903,.137,.006,1.089,.147,-.001,.378,1.001,.186,1.085,.632,.468,1.32,.34],[.287,1.001,.074,.006,.944,.212,.003,.598,.867,.181,1.049,.709,.437,1.34,.467],[.392,1.057,.028,.006,.786,.388,.081,.787,.875,.181,1.053,.86,.384,1.355,.647],[.412,1.075,.07,.006,.686,.668,.154,.935,.989,.181,1.092,1.054,.325,1.36,.86],[.321,1.075,.244,.006,.683,.975,.2,1.044,1.139,.181,1.122,1.206,.307,1.357,1.032],[.229,1.065,.46,.006,.735,1.154,.211,1.087,1.237,.181,1.123,1.279,.307,1.348,1.115],[.242,1.019,.598,.006,.767,1.07,.193,1.101,1.275,.181,1.121,1.313,.307,1.346,1.153],[.342,.945,.673,.006,.818,.831,.159,1.04,1.214,.181,1.108,1.335,.314,1.355,1.177],[.426,.893,.739,.006,.943,.701,.123,.893,1.067,.194,1.071,1.339,.369,1.361,1.179]],grip:[[-.0424,.0525,-.5954],[-.0293,.0458,-.6202],[-.0189,.0371,-.6384],[-.0118,.0315,-.6416],[-.0058,.03,-.6332],[-.0016,.0316,-.6117],[-9e-4,.0346,-.5707],[-.0076,.0395,-.5117],[-.0188,.0446,-.4487],[-.0309,.0437,-.3914],[-.0405,.0399,-.3465],[-.0456,.0353,-.3194],[-.0478,.0277,-.3111],[-.0487,.0218,-.3182],[-.0487,.0189,-.3363],[-.0419,.0223,-.3632],[-.0243,.0356,-.3989],[-.0017,.0501,-.4453],[.0192,.055,-.5012],[.0351,.0539,-.558],[.0421,.0505,-.6089],[.0376,.0476,-.6439],[.0305,.0458,-.6595],[.0361,.042,-.6591],[.0539,.0366,-.6513],[.0661,.0381,-.651]]}},rake:{fps:24,first:0,R:{at:[[-.1137,.0719,-.3596],[-.1152,.0694,-.3619],[-.1169,.0657,-.3653],[-.1173,.0621,-.37],[-.1163,.0593,-.3764],[-.1161,.0577,-.383],[-.1177,.0571,-.3884],[-.1201,.0571,-.3927],[-.1218,.0574,-.3993],[-.1223,.0576,-.4104],[-.1212,.057,-.4245],[-.1191,.0558,-.4396],[-.1174,.0549,-.4547],[-.1167,.055,-.4696],[-.116,.0546,-.4846],[-.1149,.053,-.501],[-.1134,.0501,-.5196],[-.1118,.0464,-.5393],[-.1105,.0433,-.5582],[-.1098,.0414,-.5754],[-.1088,.04,-.5908],[-.1071,.0381,-.6047],[-.1054,.0359,-.6171],[-.1039,.0339,-.6278],[-.1026,.0323,-.6367],[-.1018,.0309,-.6437],[-.1016,.0301,-.6485],[-.1025,.03,-.6509],[-.1038,.0306,-.6507],[-.1056,.0317,-.6489],[-.1078,.0334,-.6462],[-.1102,.0354,-.6432],[-.1123,.0374,-.6401],[-.1141,.0391,-.6373],[-.1151,.0395,-.6352],[-.115,.038,-.6348],[-.114,.0361,-.636],[-.1128,.035,-.6385],[-.1116,.0351,-.6422],[-.111,.0355,-.6473],[-.1116,.0362,-.6533],[-.1147,.0377,-.6599],[-.1212,.0411,-.6667],[-.1303,.0463,-.6748],[-.1404,.0521,-.6865],[-.1519,.0575,-.7026],[-.1657,.0625,-.7226],[-.1811,.0671,-.7458],[-.1966,.0709,-.7734],[-.2114,.0724,-.8064],[-.2246,.0712,-.844],[-.2371,.0687,-.8831],[-.2514,.067,-.9199]],turn:[[.2587,-.6192,-.5649,.4801],[.2273,-.603,-.575,.5041],[.183,-.5791,-.5878,.5344],[.1485,-.5591,-.5978,.5549],[.1353,-.5484,-.6039,.5625],[.1336,-.5397,-.608,.5668],[.1315,-.5281,-.6134,.5724],[.1262,-.5155,-.6212,.5765],[.1207,-.5054,-.6298,.5774],[.1167,-.5008,-.6359,.5755],[.1177,-.5048,-.6375,.5701],[.1248,-.5124,-.6356,.5638],[.1333,-.5164,-.6348,.5591],[.1378,-.5153,-.6385,.5548],[.1402,-.5131,-.6428,.5513],[.1422,-.5152,-.643,.5485],[.1452,-.524,-.6364,.5471],[.1496,-.5351,-.6259,.5473],[.1565,-.54,-.6198,.5475],[.1677,-.5369,-.6189,.5482],[.1798,-.534,-.6178,.5485],[.1891,-.5368,-.6127,.5483],[.1932,-.5426,-.6056,.549],[.1935,-.5479,-.6003,.5495],[.1935,-.5517,-.5968,.5495],[.1937,-.5551,-.5935,.5496],[.1919,-.5586,-.5914,.549],[.1852,-.5605,-.5917,.549],[.1736,-.5594,-.5942,.5512],[.163,-.5542,-.5987,.5548],[.1572,-.5449,-.6048,.5591],[.1579,-.5325,-.6112,.5638],[.165,-.5187,-.6172,.5682],[.174,-.5069,-.6219,.571],[.1805,-.5028,-.6215,.573],[.1812,-.5098,-.615,.5736],[.1746,-.5242,-.6069,.5713],[.1638,-.5397,-.6016,.5656],[.1555,-.5551,-.5981,.5568],[.1546,-.5692,-.5936,.5475],[.1614,-.5795,-.5884,.5402],[.1718,-.5876,-.5851,.5318],[.1795,-.5933,-.5865,.5213],[.1851,-.5956,-.5907,.512],[.1918,-.5986,-.5938,.5023],[.1982,-.6055,-.5947,.4903],[.1998,-.6117,-.5982,.4776],[.1983,-.6117,-.607,.467],[.194,-.6096,-.6186,.4561],[.1821,-.614,-.6286,.4412],[.1657,-.6275,-.6344,.4199],[.1518,-.6409,-.6398,.396],[.1399,-.6466,-.6512,.3718]],digits:[[.364,.033,.334,.004,1.191,.547,.052,1.001,.067,.278,1.25,.04,.321,1.268,.033],[.417,.038,.412,.006,1.212,.52,.081,1.039,.147,.321,1.232,.087,.309,1.265,.03],[.495,.042,.525,.006,1.24,.484,.123,1.088,.287,.379,1.197,.173,.307,1.252,.031],[.564,.038,.627,.006,1.264,.46,.157,1.118,.447,.421,1.155,.282,.307,1.228,.045],[.604,.019,.697,.006,1.284,.446,.17,1.11,.582,.425,1.119,.38,.307,1.205,.074],[.618,.003,.739,.006,1.294,.429,.168,1.064,.672,.416,1.095,.445,.307,1.194,.108],[.622,.008,.761,.006,1.286,.408,.154,.995,.733,.384,1.075,.471,.307,1.183,.125],[.628,.025,.766,.006,1.259,.388,.125,.907,.775,.341,1.054,.463,.307,1.155,.113],[.628,.043,.759,.006,1.23,.367,.09,.817,.809,.287,1.035,.439,.307,1.117,.085],[.619,.057,.747,.006,1.22,.35,.067,.746,.846,.236,1.029,.425,.307,1.09,.065],[.604,.067,.734,.006,1.24,.34,.059,.706,.884,.207,1.035,.426,.307,1.082,.058],[.59,.072,.722,.006,1.27,.334,.059,.693,.905,.197,1.043,.429,.307,1.09,.057],[.578,.074,.71,.006,1.285,.326,.063,.698,.898,.192,1.046,.428,.307,1.112,.061],[.572,.074,.704,.006,1.283,.324,.066,.716,.872,.191,1.044,.433,.307,1.141,.065],[.574,.07,.704,.006,1.275,.335,.068,.747,.851,.197,1.042,.451,.307,1.167,.068],[.578,.068,.71,.006,1.28,.355,.073,.784,.846,.209,1.043,.476,.307,1.187,.066],[.575,.07,.715,.006,1.297,.374,.084,.82,.848,.217,1.053,.495,.307,1.204,.063],[.566,.076,.716,.006,1.311,.394,.098,.856,.844,.213,1.071,.501,.307,1.221,.062],[.559,.083,.71,.006,1.313,.425,.102,.893,.825,.201,1.089,.49,.307,1.232,.06],[.555,.098,.695,.006,1.301,.467,.091,.932,.794,.19,1.102,.468,.307,1.235,.055],[.552,.122,.677,.006,1.284,.508,.079,.968,.761,.183,1.115,.446,.307,1.236,.047],[.545,.149,.661,.006,1.272,.539,.078,.997,.74,.182,1.127,.431,.307,1.244,.04],[.535,.168,.652,.006,1.272,.553,.087,1.014,.736,.185,1.139,.429,.307,1.262,.036],[.527,.172,.65,.006,1.281,.55,.1,1.021,.749,.19,1.149,.442,.307,1.284,.037],[.525,.165,.654,.006,1.29,.545,.116,1.018,.768,.193,1.156,.461,.307,1.301,.041],[.526,.156,.663,.006,1.297,.543,.136,1.006,.784,.194,1.156,.476,.307,1.311,.049],[.525,.15,.673,.006,1.301,.538,.159,.987,.796,.198,1.149,.487,.307,1.314,.057],[.517,.149,.679,.006,1.309,.516,.183,.965,.809,.206,1.14,.501,.307,1.309,.064],[.499,.153,.678,.006,1.322,.476,.203,.942,.824,.212,1.128,.517,.307,1.298,.07],[.477,.164,.666,.006,1.336,.432,.211,.913,.837,.211,1.113,.525,.307,1.28,.072],[.457,.178,.647,.006,1.341,.392,.201,.872,.842,.204,1.097,.518,.307,1.26,.069],[.44,.188,.626,.006,1.331,.355,.174,.824,.841,.194,1.082,.502,.307,1.244,.064],[.427,.193,.613,.006,1.307,.323,.137,.783,.839,.188,1.07,.48,.307,1.231,.059],[.419,.204,.609,.006,1.287,.302,.105,.755,.836,.195,1.063,.456,.307,1.223,.055],[.413,.227,.61,.006,1.286,.296,.091,.746,.837,.212,1.064,.435,.307,1.218,.054],[.399,.27,.606,.006,1.309,.304,.098,.748,.849,.231,1.075,.421,.307,1.217,.057],[.374,.328,.59,.006,1.336,.32,.118,.755,.871,.244,1.096,.413,.307,1.217,.061],[.344,.384,.563,.006,1.35,.345,.135,.765,.889,.252,1.123,.403,.307,1.218,.063],[.32,.418,.529,.006,1.347,.378,.137,.784,.883,.258,1.154,.385,.307,1.219,.059],[.297,.423,.488,.006,1.335,.408,.118,.817,.833,.264,1.184,.352,.307,1.22,.052],[.27,.416,.441,.006,1.319,.414,.08,.861,.723,.271,1.209,.31,.345,1.217,.045],[.254,.413,.399,.006,1.304,.393,.037,.911,.562,.276,1.23,.276,.401,1.211,.043],[.273,.417,.371,.006,1.294,.367,.004,.962,.392,.276,1.253,.261,.446,1.211,.05],[.308,.424,.359,.006,1.293,.358,-.001,1.01,.262,.272,1.275,.26,.465,1.231,.063],[.323,.434,.354,.006,1.295,.378,-.001,1.044,.192,.266,1.29,.265,.465,1.264,.076],[.31,.46,.345,.006,1.295,.418,-.001,1.059,.173,.259,1.296,.276,.464,1.29,.086],[.295,.506,.34,.006,1.284,.461,-.001,1.057,.187,.251,1.29,.297,.472,1.301,.095],[.294,.555,.344,.006,1.257,.495,-.001,1.042,.219,.247,1.271,.319,.493,1.302,.103],[.305,.587,.349,.006,1.216,.531,-.001,1.02,.258,.248,1.245,.341,.518,1.299,.111],[.309,.593,.347,.006,1.16,.574,-.001,.996,.295,.25,1.22,.366,.537,1.298,.119],[.301,.585,.344,.006,1.085,.611,-.001,.965,.32,.246,1.198,.388,.542,1.302,.132],[.292,.582,.353,.006,.984,.61,.003,.923,.326,.233,1.17,.385,.538,1.306,.148],[.297,.59,.372,.006,.875,.552,.016,.88,.314,.214,1.123,.343,.535,1.29,.158]],grip:[[-.0174,.1304,-.2708],[-.0087,.1267,-.2901],[-5e-4,.1208,-.319],[.0023,.1151,-.346],[.0021,.1111,-.3631],[.0019,.108,-.3725],[.0015,.1048,-.3786],[.0019,.1021,-.3822],[.0032,.0999,-.3867],[.0038,.0974,-.396],[.0033,.0951,-.408],[.0029,.0935,-.4203],[.0036,.0923,-.433],[.0048,.0909,-.4469],[.0052,.0895,-.4629],[.0048,.088,-.4809],[.004,.0859,-.4997],[.0036,.0839,-.5187],[.0037,.082,-.5375],[.0043,.0804,-.5551],[.0053,.0789,-.5705],[.0062,.0772,-.5835],[.0067,.0755,-.5953],[.007,.0744,-.606],[.007,.0738,-.6149],[.0072,.0734,-.6211],[.0072,.0729,-.6245],[.0068,.0719,-.6264],[.0064,.0704,-.6275],[.0063,.0691,-.6269],[.0066,.0685,-.6244],[.0072,.0687,-.6205],[.0074,.0691,-.6165],[.0072,.069,-.6128],[.0065,.068,-.6102],[.0052,.0653,-.6091],[.0038,.0608,-.61],[.0029,.0565,-.612],[.0022,.0551,-.6145],[.0019,.0568,-.6169],[.0021,.0597,-.6175],[.0011,.0629,-.6156],[-.0038,.0679,-.6138],[-.0125,.0744,-.6163],[-.0242,.0793,-.6244],[-.0387,.0812,-.6377],[-.0552,.08,-.6561],[-.0721,.0773,-.6794],[-.0887,.075,-.7077],[-.1054,.0724,-.7408],[-.1223,.0676,-.7756],[-.1396,.0602,-.8088],[-.1584,.0507,-.8395]]}},peek:{fps:24,first:0,R:{at:[[-.1354,.0824,.5317],[-.1327,.0688,.5445],[-.1287,.049,.5634],[-.1246,.0305,.5813],[-.1212,.018,.5935],[-.1193,.013,.5993],[-.1184,.0142,.6003],[-.1169,.0197,.597],[-.1136,.0268,.5908],[-.1088,.0324,.5836],[-.1044,.0345,.5767],[-.1013,.0339,.5716],[-.0988,.0317,.5695],[-.097,.0284,.57],[-.0959,.0236,.5726],[-.0952,.0178,.5769],[-.0941,.0123,.5824],[-.0924,.0088,.5881],[-.0899,.0084,.5935],[-.0875,.0112,.5976],[-.0862,.0162,.5988],[-.0864,.0217,.5981],[-.0875,.0256,.5983],[-.0888,.027,.6016],[-.0894,.0259,.6073],[-.0885,.0235,.6131],[-.0863,.0216,.6165],[-.0843,.0215,.6163],[-.0841,.0234,.6116],[-.0853,.0272,.6044],[-.0867,.0328,.5981],[-.0876,.0384,.5941],[-.088,.0428,.593],[-.0874,.045,.5942],[-.0864,.0447,.596],[-.0864,.0435,.5976],[-.0873,.0425,.5985],[-.0884,.0417,.599],[-.0896,.0409,.5994],[-.0904,.0402,.6004],[-.0906,.0397,.6015]],turn:[[-.0507,-.8339,-.5198,.1783],[-.0593,-.8297,-.5227,.1868],[-.0753,-.8223,-.5263,.203],[-.095,-.8143,-.5281,.2214],[-.1128,-.809,-.5264,.2358],[-.1262,-.8039,-.5246,.2502],[-.1381,-.7953,-.5263,.2672],[-.1487,-.7847,-.5361,.2735],[-.159,-.7752,-.5514,.264],[-.1679,-.7709,-.5623,.2477],[-.1742,-.7729,-.5635,.234],[-.1804,-.778,-.5574,.2269],[-.1852,-.7835,-.5496,.2229],[-.1878,-.79,-.5395,.2226],[-.1903,-.7996,-.5229,.2256],[-.1948,-.8122,-.5003,.2283],[-.2055,-.8235,-.4772,.2279],[-.2223,-.8303,-.4606,.2215],[-.2327,-.8337,-.4525,.2144],[-.221,-.8338,-.4573,.2165],[-.1857,-.8278,-.4771,.2293],[-.1447,-.8173,-.5007,.2456],[-.1138,-.8086,-.5176,.2555],[-.0947,-.8072,-.5219,.259],[-.0802,-.8143,-.5108,.2638],[-.0642,-.8264,-.4874,.2744],[-.0452,-.8382,-.4639,.2832],[-.0317,-.8488,-.446,.2821],[-.0301,-.86,-.4275,.277],[-.0347,-.8698,-.4026,.2832],[-.0356,-.8739,-.3771,.3047],[-.0214,-.8721,-.3646,.3256],[.0122,-.8641,-.3676,.3435],[.0589,-.8487,-.3769,.3662],[.1034,-.832,-.3837,.3872],[.1265,-.8204,-.3833,.405],[.128,-.8117,-.3781,.4263],[.1261,-.8009,-.37,.4536],[.1296,-.7903,-.3634,.476],[.1348,-.7854,-.3584,.4863],[.1377,-.7854,-.3547,.4882]],digits:[[.648,.751,.222,-.176,.391,.756,.06,.551,.753,.343,.552,.733,.389,.709,.637],[.683,.749,.193,-.187,.353,.728,.039,.518,.732,.347,.505,.725,.426,.674,.637],[.725,.741,.155,-.193,.31,.674,.017,.484,.69,.343,.453,.697,.464,.613,.623],[.752,.718,.128,-.184,.292,.611,.009,.471,.632,.324,.43,.642,.482,.546,.589],[.757,.687,.119,-.161,.31,.566,.018,.483,.58,.303,.444,.572,.475,.502,.541],[.744,.668,.123,-.116,.356,.564,.048,.513,.559,.287,.49,.515,.438,.503,.493],[.722,.668,.134,-.064,.417,.611,.087,.551,.578,.276,.548,.489,.38,.542,.455],[.701,.67,.149,-.034,.477,.685,.111,.586,.617,.269,.598,.492,.339,.589,.436],[.681,.662,.17,-.038,.521,.75,.109,.612,.651,.261,.63,.508,.334,.613,.437],[.658,.647,.196,-.062,.538,.783,.092,.626,.667,.249,.641,.52,.349,.604,.449],[.63,.627,.224,-.084,.539,.787,.075,.63,.668,.237,.64,.525,.362,.577,.466],[.603,.608,.25,-.096,.542,.789,.065,.634,.664,.231,.641,.531,.363,.561,.485],[.586,.594,.272,-.102,.562,.804,.064,.644,.665,.237,.651,.544,.353,.58,.507],[.583,.588,.291,-.111,.595,.828,.065,.655,.67,.249,.668,.563,.339,.625,.528],[.594,.587,.313,-.124,.629,.846,.062,.657,.671,.262,.687,.581,.326,.682,.547],[.609,.578,.343,-.139,.653,.847,.051,.645,.669,.272,.708,.598,.319,.748,.572],[.608,.541,.381,-.152,.668,.84,.035,.643,.682,.275,.74,.618,.321,.822,.611],[.58,.479,.421,-.166,.677,.836,.023,.675,.724,.274,.788,.645,.329,.89,.654],[.537,.415,.44,-.185,.666,.834,.019,.733,.779,.273,.847,.677,.34,.944,.692],[.5,.369,.423,-.207,.622,.821,.014,.791,.823,.273,.914,.707,.35,.996,.731],[.476,.334,.377,-.225,.551,.79,.004,.838,.841,.271,.979,.726,.353,1.045,.77],[.454,.301,.331,-.238,.472,.746,-.001,.866,.838,.271,1.02,.728,.354,1.068,.799],[.423,.274,.309,-.238,.402,.696,-.001,.87,.824,.275,1.023,.719,.352,1.053,.81],[.371,.26,.326,-.238,.341,.648,-.001,.842,.805,.28,.997,.717,.343,1.015,.805],[.293,.269,.383,-.237,.287,.606,-.001,.78,.782,.279,.956,.736,.324,.981,.796],[.222,.3,.453,-.206,.251,.584,.001,.688,.754,.272,.92,.775,.307,.967,.792],[.205,.343,.504,-.174,.24,.591,.001,.593,.733,.263,.892,.816,.307,.972,.793],[.254,.397,.534,-.147,.248,.624,.004,.527,.733,.258,.863,.839,.307,.98,.788],[.338,.469,.57,-.12,.263,.672,.014,.494,.75,.256,.82,.832,.307,.976,.768],[.408,.546,.623,-.096,.283,.725,.026,.484,.771,.252,.764,.803,.315,.957,.73],[.437,.604,.676,-.088,.306,.773,.038,.494,.791,.252,.71,.768,.325,.928,.681],[.439,.63,.705,-.103,.311,.797,.053,.515,.8,.274,.681,.743,.329,.903,.628],[.442,.628,.699,-.133,.28,.782,.08,.539,.791,.32,.682,.723,.328,.888,.577],[.463,.616,.663,-.159,.23,.736,.118,.562,.764,.373,.693,.696,.323,.88,.531],[.497,.61,.605,-.174,.212,.689,.147,.582,.731,.407,.7,.667,.318,.87,.497],[.521,.618,.538,-.186,.269,.665,.147,.604,.707,.407,.704,.657,.313,.851,.481],[.519,.634,.479,-.2,.377,.659,.123,.631,.702,.377,.709,.671,.308,.822,.482],[.502,.653,.436,-.211,.472,.651,.093,.649,.706,.34,.714,.694,.307,.794,.495],[.487,.671,.409,-.217,.524,.639,.07,.651,.709,.312,.714,.71,.307,.771,.513],[.486,.682,.389,-.22,.541,.631,.056,.644,.712,.299,.706,.719,.307,.753,.527],[.49,.685,.378,-.221,.544,.627,.051,.637,.714,.296,.697,.723,.307,.742,.535]],grip:[[-.0477,.081,.6453],[-.0395,.0678,.6549],[-.0272,.0487,.6687],[-.015,.0311,.6809],[-.0062,.0195,.6885],[-.0017,.0134,.6904],[0,.0101,.6865],[2e-4,.008,.6792],[6e-4,.0068,.6719],[.0022,.0069,.6667],[.0044,.008,.6633],[.0063,.0088,.6609],[.0073,.008,.6596],[.008,.0064,.6594],[.0089,.0048,.6606],[.0102,.0039,.6639],[.0122,.0039,.6688],[.0139,.0049,.6747],[.0158,.0084,.6814],[.0186,.0155,.6875],[.0214,.0256,.6918],[.0224,.0362,.6945],[.0208,.0447,.6988],[.0167,.051,.7066],[.01,.0566,.7168],[.0034,.0623,.7253],[0,.067,.7295],[-6e-4,.0698,.7288],[-5e-4,.0721,.7219],[-.0011,.0767,.7101],[-.0019,.0843,.6976],[-.0038,.0929,.6905],[-.0064,.1018,.6904],[-.0083,.1105,.6938],[-.009,.116,.6972],[-.0074,.1168,.697],[-.0034,.1151,.6925],[1e-4,.1148,.6866],[.0011,.1157,.6828],[6e-4,.1169,.6818],[2e-4,.118,.6822]]}}};var $s=(r=0,t=0,e=0)=>new P(r,t,e),Fd=$s(0,1,0),sM=r=>{let t=Math.min(1,Math.max(0,r));return t*t*(3-2*t)},rM=r=>r.other||(r.other={at:r.at.map(([t,e,n])=>[-t,e,n]),grip:r.grip.map(([t,e,n])=>[-t,e,n]),turn:r.turn.map(([t,e,n,i])=>[t,-e,-n,i]),digits:r.digits}),eh=class{constructor(t,e,n,{from:i,till:s,rate:a=1,blend:o=.22,stay:l=!1}={}){let c=Bp[t];this.first=c.first,this.fps=c.fps,this.data=c[e]||rM(c.R),this.stay=l,this.next=[],this.speed=0,this.frame=i,this.till=s,this.rate=a,this.blend=o,this.age=0,this.keys=n.map(h=>{let u=this.read("at",h.f,$s()),d=this.read("grip",h.f,$s()).sub(u).applyAxisAngle(Fd,h.yaw||0);return{f:h.f,yaw:h.yaw||0,off:$s(h.to[0]-u.x-d.x,h.high||0,h.to[1]-u.z-d.z)}}),this.done=new Promise(h=>{this.finish=u=>{this.over=!0,h(u);for(let d of[this,...this.next])d.there&&d.there();this.there=null,this.next=[]}})}row(t,e){let n=this.data[t],i=Math.min(n.length-1,Math.max(0,e-this.first)),s=Math.min(n.length-2,Math.floor(i));return[n[s],n[s+1],i-s]}read(t,e,n){let[i,s,a]=this.row(t,e);return n.set(i[0]+(s[0]-i[0])*a,i[1]+(s[1]-i[1])*a,i[2]+(s[2]-i[2])*a)}now(){let t=this.frame,e=this.keys,n=0;for(;n<e.length-2&&t>e[n+1].f;)n+=1;let i=e[n],s=e[n+1]||i,a=i===s?0:sM((t-i.f)/(s.f-i.f)),o=i.yaw+(s.yaw-i.yaw)*a,l=this.read("at",t,$s()).add(i.off.clone().lerp(s.off,a)),c=this.read("grip",t,$s()).sub(this.read("at",t,$s())).applyAxisAngle(Fd,o).add(l),[h,u,d]=this.row("turn",t),f=new $t(...h).slerp(new $t(...u),d).premultiply(new $t().setFromAxisAngle(Fd,o)),[m,y,g]=this.row("digits",t),p=[0,1,2,3,4].map(x=>[0,1,2].map(w=>m[x*3+w]+(y[x*3+w]-m[x*3+w])*g));return{at:l,turn:f,digits:p,grip:c}}until(t){return Math.max(0,(t-this.frame)/this.fps/this.rate)}run(t,e=1){return new Promise(n=>{this.over?n():this.next.push({till:t,rate:e,there:n})})}step(t){this.age+=t;let e=Math.sign(this.till-this.frame)||1;if(this.speed+=(e*this.rate-this.speed)*(this.age<.03?1:1-Math.exp(-t*22)),this.frame+=t*this.fps*this.speed,(this.till-this.frame)*e>0)return!1;this.there&&(this.there(),this.there=null);let n=this.next.shift();return n?(this.till=n.till,this.rate=n.rate,this.there=n.there,!1):(this.frame=this.till,this.stay?(this.speed=0,!1):!0)}};function ih(r,t,e=null){let n=new le({map:r.map,normalMap:r.normalMap,normalScale:r.normalScale.clone().multiplyScalar(t[0]>.2?.55:.8),roughnessMap:r.roughnessMap,roughness:1,metalness:0,envMapIntensity:1.7});return n.onBeforeCompile=i=>{i.uniforms.wrap={value:new P(...t)};let s=Vt.lights_physical_pars_fragment.replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );",`vec3 softIrradiance = clamp( ( vec3( dot( geometryNormal, directLight.direction ) ) + wrap ) / ( 1. + wrap ), 0., 1. ) * directLight.color;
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
`+s))},n.customProgramCacheKey=()=>`skin ${t[0]>.2} ${e}`,n}var kp=r=>Math.min(1,Math.max(0,r)),bo=r=>{let t=Math.min(1,Math.max(0,r));return t*t*(3-2*t)},Ti=(r,t)=>Math.sin(r*.61+t)*.5+Math.sin(r*1.13+t*2.3)*.3+Math.sin(r*2.17+t*4.1)*.2;function ms(r,t,e,n,i){let s=n*i,a=1/(1+s+.48*s*s+.235*s*s*s),o=r-e,l=(t+n*o)*i;return[e+(o+l)*a,(t-n*l)*a]}var zp=.22,wo=.7415,Ai={near:-.735,far:-.59,top:.806},ge=(r,t,e)=>new P(r,t,e),wn=()=>new $t,Hp=(r,t)=>{let e=r.clone().normalize(),n=e.clone().cross(t).normalize(),i=n.clone().cross(e).normalize();return new Pt().makeBasis(n,e,i)},nh=class{constructor(t,e,{home:n,lap:i=!1}={}){this.lap=i,this.root=t,this.bones={},this.bind={},t.updateMatrixWorld(!0),t.traverse(o=>{o.isBone&&(this.bones[o.name]=o),o.morphTargetInfluences&&(this.head=o)});for(let[o,l]of Object.entries(this.bones))this.bind[o]={q:l.getWorldQuaternion(wn()),p:l.getWorldPosition(ge()),local:l.quaternion.clone()};let s=new ja(t);for(let o of e)s.clipAction(o).play();s.setTime(0),this.rest={};for(let[o,l]of Object.entries(this.bones))this.rest[o]=l.quaternion.clone();this.arms={};for(let o of["L","R"]){let l=f=>this.bind[f+o].p,c=f=>l(f+"c").clone().lerp(l(f+"b"),-.85),h=l("hand"),u=c("f2").add(c("f3")).multiplyScalar(.5).sub(h),d=c("f1").sub(h).cross(c("f4").sub(h)).normalize();d.z<0&&d.negate(),this.arms[o]={upper:l("upper").distanceTo(l("lower")),lower:l("lower").distanceTo(h),dUpper:l("lower").clone().sub(l("upper")).normalize(),dLower:h.clone().sub(l("lower")).normalize(),back:d,frame:Hp(u,d)}}this.grip=.105,this.floor=()=>wo,this.touch={L:null,R:null},this.firm={L:0,R:0};let a=(o,l,c,h,u,d)=>({at:ge(o,.806,l),aim:ge(c,.752,h),roll:u,tip:0,curl:d,thumb:8,spread:.25,pace:15,elbow:ge(Math.sign(o)*.3,.5,-.9)});this.home=n?n(a):{L:a(.215,-.55,.17,-.385,6,[20,23,27,32]),R:a(-.1,-.56,-.078,-.41,-5,[17,21,26,32])},this.desk=this.home,i&&(this.home=Object.fromEntries([["L",1],["R",-1]].map(([o,l])=>[o,{...this.copy(this.desk[o]),at:ge(l*.13,.63,-.83),aim:ge(l*.1,.5,-.78),roll:0,elbow:ge(l*.28,.72,-1.15)}]))),this.hands={L:this.copy(this.home.L),R:this.copy(this.home.R)},this.live={};for(let o of["L","R"])this.live[o]={...this.copy(this.home[o]),v:{at:ge(0,0,0),aim:ge(0,0,0),elbow:ge(0,0,0),roll:0,tip:0,thumb:0,spread:0,curl:[0,0,0,0]}};this.films={L:null,R:null},this.speed=0,this.reach=0,this.extra=0,this.lack=0,this.sway=0,this.body={bend:2.6,turn:.45,most:.14,back:0,wrist:46},this.drum=0,this.face={smile:0,frown:0,browUp:0},this.mood={smile:0,frown:0,browUp:0},this.talkUntil=0,this.lean=0,this.gesture={yaw:0,pitch:0,heave:0},this.shoulders=0,this.upright=!1,this.look=ge(0,1.2,.8),this.yaw=this.pitch=0,this.seed=Math.random()*20,this.afoot=!1}copy(t){return{at:t.at.clone(),aim:t.aim.clone(),roll:t.roll,tip:t.tip,curl:[...t.curl],thumb:t.thumb,spread:t.spread,pace:t.pace,elbow:t.elbow.clone()}}hand(t,e,n,i=.03,s=te.io){let a=this.hands[t],o=this.copy(a),l={...this.copy(a),tip:0,...e};a.token={},a.pace=e.pace||15,a.fist=e.fist||0;let c=a.token;return ce(n,h=>{a.token===c&&(a.at.lerpVectors(o.at,l.at,h),a.at.y+=Math.sin(h*Math.PI)*i,a.aim.lerpVectors(o.aim,l.aim,h),a.aim.y+=Math.sin(h*Math.PI)*i*.8,a.elbow.lerpVectors(o.elbow,l.elbow,h),a.roll=o.roll+(l.roll-o.roll)*h,a.tip=o.tip+(l.tip-o.tip)*h,a.thumb=o.thumb+(l.thumb-o.thumb)*h,a.spread=o.spread+(l.spread-o.spread)*h,a.curl=o.curl.map((u,d)=>u+(l.curl[d]-u)*h))},s).then(()=>a.token===c)}yawOfSeat(){return this.root.updateWorldMatrix(!0,!1),new Hn().setFromQuaternion(this.root.getWorldQuaternion(wn()),"YXZ").y}held(t,e=ge()){let n=this.rootPos(this.bones["hand"+t],ge()),i=this.live[t].aim.clone().sub(n).setY(0).normalize();return this.root.localToWorld(e.copy(n).addScaledVector(i,this.grip))}inHand(t,e){let n=this.held(t),i=this.root.localToWorld(this.rootPos(this.bones["hand"+t],ge())),s=n.clone().sub(i).setY(0).normalize(),a=e.clone().sub(n);return[a.x*s.x+a.z*s.z,a.x*s.z-a.z*s.x]}fromHand(t,[e,n]){let i=this.held(t),s=this.root.localToWorld(this.rootPos(this.bones["hand"+t],ge())),a=i.clone().sub(s).setY(0).normalize();return i.set(i.x+a.x*e+a.z*n,i.y,i.z+a.z*e-a.x*n)}async settle(t,e=.006,n=.3){let i=this.hands[t],s=i.token;for(let a=0;a<n&&i.token===s&&this.live[t].at.distanceTo(i.at)>e;a+=.03)await wt(.03)}film(t,e,n,i){let s=this.hands[t],a=this.live[t],o=new eh(e,t,n,i),l=o.now(),c=this.palms[t].digits;return s.token={},o.token=s.token,o.offAt=a.at.clone().sub(ge(l.at.x,l.at.y+wo,l.at.z)),o.offTurn=(a.drawn||l.turn).clone().multiply(l.turn.clone().invert()),o.offDigits=l.digits.map((h,u)=>h.map((d,f)=>c[u].q[f]-d)),this.films[t]&&this.films[t].finish(!1),this.films[t]=o,o}project(t,e){let n=this.films[t],i=this.hands[t],s=this.live[t];if(!n)return s.taken=Math.max(0,(s.taken||0)-e/.3),!1;if(i.token!==n.token)return this.films[t]=null,n.finish(!1),!1;let a=n.step(e),o=n.now(),l=1-bo(n.age/n.blend),c=s.at.clone(),h=s.aim.clone();this.clock=(this.clock||this.seed)+e*.5,s.at.set(o.at.x+Ti(this.clock,5)*.0012,o.at.y+wo+Ti(this.clock,8)*8e-4,o.at.z+Ti(this.clock,2)*.0012).addScaledVector(n.offAt,l),s.turn=wn().slerp(n.offTurn,l).multiply(o.turn),s.digits=o.digits.map((m,y)=>m.map((g,p)=>g+n.offDigits[y][p]*l)),s.taken=1;let u=ge(0,1,0).applyQuaternion(s.turn),d=ge(0,0,1).applyQuaternion(s.turn),f=d.multiplyScalar(u.z).addScaledVector(u,-d.z/(u.z||1));return s.aim.copy(s.at).addScaledVector(u,.14),s.roll=ve.radToDeg(Math.atan2(f.x,f.y)),e>0&&(s.v.at.copy(s.at).sub(c).divideScalar(e),s.v.aim.copy(s.aim).sub(h).divideScalar(e),s.v.roll=0),s.curl=s.digits.slice(1).map(m=>ve.clamp(ve.radToDeg(m[1]+m[2])/1.75,0,70)),s.tip=i.tip=s.v.tip=0,i.at.copy(s.at),i.aim.copy(s.aim),i.roll=s.roll,i.curl=[...s.curl],a&&(this.films[t]=null,n.finish(!0)),!0}goHome(t,e=.5){let n=this.copy(this.home[t]),i=s=>(Math.random()-.5)*s;return n.at.x+=i(.03),n.at.z+=i(.024),n.aim.x+=i(.04),n.aim.z+=i(.02),n.roll+=i(8),n.curl=n.curl.map(s=>s+i(9)),this.lap?this.resting(t)?this.hand(t,n,.4,0):this.hand(t,this.edge(t),e*.8,.03,te.in).then(s=>s&&this.hand(t,n,.4,0,te.out)):this.hand(t,n,e,.045)}edge(t){let e=t==="L"?1:-1,n=this.desk[t];return{...this.copy(n),at:ge(e*.15,.89,-.785),aim:ge(e*.12,.85,-.65),roll:0}}resting(t){let e=this.live[t].at;return e.y<.83&&e.z<Ai.near}async ready(...t){this.lap&&await Promise.all(t.filter(e=>this.resting(e)).map(e=>this.hand(e,{...this.edge(e),pace:24},.3,0,te.in)))}ease(t,e){let n=0;for(let a of["L","R"]){let o=this.hands[a],l=this.live[a],c=l.v,h=o.pace,u=a==="L"?3:9;if(this.project(a,e)){this.squeeze(a,e);for(let d of["x","y","z"])[l.elbow[d],c.elbow[d]]=ms(l.elbow[d],c.elbow[d],o.elbow[d],h*.6,e);n=Math.max(n,c.at.length());continue}for(let[d,f,m]of[["at",h,.0016],["aim",h*.8,.003],["elbow",h*.6,.012]])for(let[y,g]of["x","y","z"].entries()){let p=o[d][g]+Ti(t*1.3,u+y*5+this.seed)*m*(g==="y"&&d!=="elbow"?.3:1);[l[d][g],c[d][g]]=ms(l[d][g],c[d][g],p,f,e)}[l.roll,c.roll]=ms(l.roll,c.roll,o.roll+Ti(t,u+2)*1.5,h*.8,e),[l.tip,c.tip]=ms(l.tip,c.tip,o.tip,h*.8,e),[l.thumb,c.thumb]=ms(l.thumb,c.thumb,o.thumb,h,e),[l.spread,c.spread]=ms(l.spread,c.spread,o.spread,h,e),l.fist=(l.fist||0)+((o.fist||0)-(l.fist||0))*(1-Math.exp(-e*40));for(let d=0;d<4;d+=1){let f=o.curl[d]+Ti(t*.9,u*2+d*3+this.seed)*2.2;if(a==="L"&&this.drum>t){let m=(t*1.55-(3-d)*.13)%1;m>0&&m<.34&&(f-=Math.sin(m/.34*Math.PI)*15)}[l.curl[d],c.curl[d]]=ms(l.curl[d],c.curl[d],f,h*(1.25-d*.1),e)}this.squeeze(a,e),n=Math.max(n,c.at.length())}this.speed=n;let i=Math.max(this.live.L.at.z,this.live.R.at.z),s=1-Math.exp(-e*6);this.extra=this.afoot?0:ve.clamp(this.extra+(this.upright?-1.2*e:this.lack>.003?this.lack*28*e:i<-.47?-1.2*e:-this.body.back*e),0,.42),this.lack=0,this.reach+=((this.upright||this.afoot?0:ve.clamp((i+.52)*this.body.bend,0,.5))+this.extra-this.reach)*(1-Math.exp(-e*9)),this.sway+=(ve.clamp((this.live.L.at.z-this.live.R.at.z)*this.body.turn,-this.body.most,this.body.most)-this.sway)*s}squeeze(t,e){let n=this.closing&&this.closing[t];this.firm[t]+=((n?1:0)-this.firm[t])*(1-Math.exp(-e*16)),this.firm[t]<.01&&!n&&(this.touch[t]=null)}leaning(t){let e=this.bones.head.getWorldPosition(new P);return(this.reach<.004||!this.restAt)&&(this.restAt=e.clone()),t.lerp(e.sub(this.restAt),.5)}leanTo(t,e=.5){let n=this.lean;return ce(e,i=>{this.lean=n+(t-n)*i})}rootQuat(t,e){return t.getWorldQuaternion(e),e.premultiply(this.inv)}rootPos(t,e){return t.getWorldPosition(e),this.root.worldToLocal(e)}setQuat(t,e){t.quaternion.copy(this.rootQuat(t.parent,wn()).invert().multiply(e)),t.updateWorldMatrix(!1,!0)}turn(t,e,n){let i=this.bones[t];if(!i||!n)return;let s=wn().setFromAxisAngle(e,n).multiply(this.rootQuat(i,wn()));this.setQuat(i,s)}arm(t){let e=this.live[t],n=this.arms[t],i=this.bones["upper"+t],s=this.bones["lower"+t],a=this.bones["hand"+t],o=this.rootPos(i,ge()),l=e.at.clone();this.afoot||(l.y=Math.max(l.y,wo+.034,l.z<Ai.far?Ai.top+.034:0)),!this.afoot&&l.z<Ai.near&&(l.y=Math.max(e.at.y,Ai.top+.034-(Ai.near-l.z)*6)),l.y+=e.rise||0;let c=n.upper+n.lower,h=t==="L"?1:-1,u=(N,k)=>{let W=N.clone().sub(o),H=W.length()-c*.99,Z=Math.min(W.length(),c*.995);W.normalize();let lt=o.clone().addScaledVector(W,Z),rt=(n.upper**2+Z**2-n.lower**2)/(2*n.upper*Z),Et=ge(0,-.6,-.8);Et.addScaledVector(W,-Et.dot(W)).normalize();let Y=Et.clone().cross(W).multiplyScalar(h).normalize();Y.x*h<0&&Y.negate();let ut=o.clone().addScaledVector(W,n.upper*rt).addScaledVector(Et.multiplyScalar(Math.cos(k)).addScaledVector(Y,Math.sin(k)),n.upper*Math.sqrt(Math.max(0,1-rt*rt)));return{T:lt,E:ut,need:H}},d=({T:N,E:k})=>{if(this.afoot||N.z<=Ai.near)return .02;let W=kp((-.665-N.z)/Math.min(-.001,k.z-N.z)),H=kp((k.z+.64)/.14);return N.y+(k.y-N.y)*W-Ai.top-.046+H*H*(3-2*H)*(Ai.top-wo)},f=zp,m=d(u(l,zp));for(;m<0&&f<1.7;){let N=d(u(l,f+.15));if(N>=0){f+=.15*m/(m-N);break}f+=.15,m=N}[e.wing,e.wingV]=e.wing===void 0?[f,0]:ms(e.wing,e.wingV,f,f>e.wing?12:7,this.dt);let{T:y,E:g,need:p}=u(l,e.wing);this.lack=Math.max(this.lack,p);let x=ve.degToRad(e.roll),w=ve.degToRad(e.tip),b=wn().setFromRotationMatrix(Hp(e.aim.clone().sub(y),ge(Math.sin(x),Math.cos(x)*Math.cos(w),-Math.cos(x)*Math.sin(w))));e.taken>0&&e.turn&&b.slerp(e.turn,bo(e.taken)),e.drawn=b.clone();for(let N=0;N<2;N+=1){let k=y.clone().sub(g).normalize(),W=ge(0,1,0).applyQuaternion(b),H=k.angleTo(W),Z=this.body.wrist*Math.PI/180,lt=Z*.7,rt=Z-lt;if(H<=lt)break;let Et=H-lt,Y=wn().setFromAxisAngle(W.clone().cross(k).normalize(),Et-rt*(1-Math.exp(-Et/rt))),ut=y.clone().addScaledVector(W,.13);b.premultiply(Y),{T:y,E:g}=u(ut.addScaledVector(W.applyQuaternion(Y),-.13),e.wing)}let S=(N,k,W,H,Z)=>{let lt=this.rootQuat(N.parent,wn()).multiply(wn().copy(this.bindParent(k)).invert()).multiply(this.bind[k].q),rt=W.clone().applyQuaternion(lt.clone().multiply(this.bind[k].q.clone().invert())),Et=wn().setFromUnitVectors(rt,Z.clone().sub(H).normalize()).multiply(lt);return this.setQuat(N,Et),Et};S(i,"upper"+t,n.dUpper,o,g);let v=S(s,"lower"+t,n.dLower,g,y),_=b.clone().multiply(wn().setFromRotationMatrix(n.frame).invert()),M=y.clone().sub(g).normalize(),T=N=>N.addScaledVector(M,-N.dot(M)).normalize(),R=T(n.back.clone().applyQuaternion(v.clone().multiply(this.bind["lower"+t].q.clone().invert()))),L=T(n.back.clone().applyQuaternion(_)),U=Math.atan2(M.dot(R.clone().cross(L)),R.dot(L));if(v=wn().setFromAxisAngle(M,U*.55).multiply(v),this.setQuat(s,v),this.setQuat(a,_.multiply(this.bind["hand"+t].q)),!this.palms)return;this.carrying&&this.carrying.side===t&&this.carrying();let D=this.palms[t],F=this.touch[t];D.group.position.copy(y),D.group.quaternion.copy(b),D.group.updateWorldMatrix(!0,!0),D.update({curl:e.curl,thumb:e.thumb,spread:e.spread,fist:e.fist,film:e.taken>0?{q:e.digits,w:bo(e.taken)}:null},D.ground=this.afoot||y.z<Ai.near?()=>-9:this.floor,F,this.firm[t],this.root.localToWorld(g.clone()).sub(this.root.localToWorld(y.clone())));let V=D.group.position.y-y.y;e.rise=ve.clamp((e.rise||0)+(V>4e-4?V*.8:-.0012),0,.04)}giveHands(t,e){this.palms={L:t,R:e},this.root.add(t.group,e.group)}hold(t,e){this.touch[t]=e,this.closing={...this.closing,[t]:!0}}letGo(t){this.closing={...this.closing,[t]:!1}}bindParent(t){let e=this.bones[t].parent;return this.bind[e.name]?this.bind[e.name].q:wn()}blink(t){let e=(t+this.seed)%9.7,n=0;for(let i of[1.3,4.9,5.25,8.4]){let s=e-i;s>0&&s<.24&&(n=Math.max(n,s<.08?bo(s/.08):1-bo((s-.08)/.16)))}return n}update(t,e){this.inv=this.root.getWorldQuaternion(wn()).invert();for(let[c,h]of Object.entries(this.bones))h.quaternion.copy(/^(hips|spine|chest|head|clav|root|rig)/.test(c)?this.rest[c]:this.bind[c].local);this.root.updateMatrixWorld(!0),this.dt=e,this.ease(t,e);let n=this.lean+this.reach,i=ge(1,0,0),s=ge(0,1,0),a=ge(0,0,1),o=Math.sin(t*1.45+this.seed);this.turn("spine",i,o*.006+Ti(t*.5,1+this.seed)*.006+n*.5),this.turn("chest",i,-o*.009+n*.5+this.gesture.heave*.03),this.turn("chest",s,-this.sway),this.turn("clavL",a,o*.012+this.shoulders*.16),this.turn("clavR",a,-o*.012-this.shoulders*.16);let l=this.bones.head;if(l){let c=this.look.clone().sub(this.rootPos(l,ge())),h=1-Math.exp(-e*5);this.yaw+=(ve.clamp(Math.atan2(c.x,c.z),-.8,.8)*.85-this.yaw)*h,this.pitch+=(ve.clamp(-Math.atan2(c.y-.1,Math.hypot(c.x,c.z)),-.3,.52)*.8-n-this.pitch)*h,this.turn("chest",s,this.yaw*.12),this.turn("head",s,this.yaw*.88+this.sway*.8+this.gesture.yaw+Ti(t,3+this.seed)*.018),this.turn("head",ge(Math.cos(this.yaw),0,-Math.sin(this.yaw)),this.pitch+this.gesture.pitch+Ti(t,7+this.seed)*.014),this.turn("head",a,Ti(t*.8,11+this.seed)*.02)}if(this.arm("L"),this.arm("R"),this.walker&&this.walker.draw(),this.keep&&this.keep(),this.head){let c=1-Math.exp(-e*4),h=this.head.morphTargetInfluences,u=this.head.morphTargetDictionary||{};for(let d of Object.keys(this.face))this.face[d]+=(this.mood[d]-this.face[d])*c,u[d]!==void 0&&(h[u[d]]=this.face[d]);u.talk!==void 0&&(h[u.talk]=t<this.talkUntil?.35+.65*Math.abs(Math.sin(t*13)*Math.sin(t*7.3+1)):h[u.talk]*.7),h[u.blink===void 0?0:u.blink]=Math.max(this.blink(t),ve.clamp((this.pitch+n-.12)*1.1,0,.42))}}};var Be=(r=0,t=0,e=0)=>new P(r,t,e),aM=["t","f1","f2","f3","f4"],oM=Be(.62,0,-.78).normalize(),lM=[-86,0,24,54,88].map(r=>r*Math.PI/180),Od=(r,t)=>{let e=r.clone().normalize(),n=t.clone().addScaledVector(e,-t.dot(e)).normalize();return new Pt().makeBasis(n,e,n.clone().cross(e))},js=ve.clamp,Vp=r=>{let t=js(r,0,1);return t*t*(3-2*t)},gs=Math.PI/180,Qr=[[4,46,-4,62,0,48],...[1,2,3,4].map(()=>[-7,7,-10,78,4,96])].map(r=>r.map(t=>t*gs)),cM=[0,.05,-.02,-.12,-.22],hM=r=>[js(r*.75*gs,Qr[1][2],Qr[1][3]),js(r*(.82+.0062*Math.max(0,r))*gs,Qr[1][4],Qr[1][5])],sh=class{constructor(t,e,n){let{joints:i,thick:s,thumb:a}=t.data;this.group=new oe,this.root=t.copy(),e==="L"&&(this.root.scale.x=-1),this.group.add(this.root),this.mirror=e==="L"?-1:1,this.bones={},this.root.traverse(l=>{l.isBone&&(this.bones[l.name]=l),l.isMesh&&(this.mesh=l,l.material=l.material.clone(),l.material.color.setRGB(...n))}),this.root.updateMatrixWorld(!0),this.rest={};for(let[l,c]of Object.entries(this.bones)){let h=c.quaternion.clone();for(let u=c.parent;u&&u!==this.root;u=u.parent)h.premultiply(u.quaternion);this.rest[l]=h}let o=i.map(l=>Be(...l));this.digits=aM.map((l,c)=>{let h=1+4*c,u=[o[h],o[h+1],o[h+2],o[h+3]],d=[0,1,2].map(g=>u[g+1].clone().sub(u[g])),f=u[3].clone().sub(u[0]).normalize(),m=c?Be(cM[c],0,-1).normalize():Be(...a).lerp(oM,.3).normalize(),y=f.clone().cross(m).normalize();return{name:l,i:c,at:u[0],l:d.map(g=>g.length()),palm:m,tilt:Math.atan2(f.x,f.y),inverse:d.map(g=>Od(g,y).invert()),r:Math.min(.0085,Math.max(.0055,s[h+3]/2)),q:[0,0,0],d:Be(),p:Be(),pts:[Be(),Be(),Be()],turn:[0,0,0]}}),this.foreInverse=Od(Be(0,-1,0),Be(1,0,0)).invert(),this.wrist=s[0],this.palmSpots=[0,1,2,5,9,13,17].map(l=>({at:Be(...i[l]),r:s[l]/2+.002})),this.palmSpots.push({at:Be(...i[0]).lerp(Be(...i[17]),.4),r:s[17]/2+.006}),this.tmp=Be(),this.bones.fore.scale.set(.8,.6,.8)}wear(t){this.worn=t,this.bones.fore.scale.set(.88,.6,.88),this.root.add(t)}aim(t,e,n,i){let s=new $t().setFromRotationMatrix(Od(n,i).multiply(e)).multiply(this.rest[t]),a=this.bones[t];a.userData.abs=s;let o=a.parent.userData.abs||this.rest[a.parent.name]||new $t;a.quaternion.copy(o.clone().invert().multiply(s))}bendTo(t,[e,n,i]){t.i?(t.d.set(Math.sin(e),Math.cos(e),0),t.turn[0]=n,t.turn[1]=n+i,t.turn[2]=n+i*1.55):(t.d.set(-Math.sin(e)*Math.cos(n),Math.cos(e)*Math.cos(n),-Math.sin(n)),t.turn[0]=0,t.turn[1]=i*.6,t.turn[2]=i*1.5),t.p.copy(t.palm).addScaledVector(t.d,-t.palm.dot(t.d)).normalize();for(let s=0;s<3;s+=1)t.pts[s].copy(s?t.pts[s-1]:t.at).addScaledVector(t.d,Math.cos(t.turn[s])*t.l[s]).addScaledVector(t.p,Math.sin(t.turn[s])*t.l[s]);return t.pts[2]}room(t,e,n){this.bendTo(t,e);let i=1;for(let s=0;s<3;s+=1){let a=this.tmp.copy(t.pts[s]).applyMatrix4(this.root.matrixWorld);i=Math.min(i,a.y-n(a.x,a.z)-t.r-(s<2?.0015:0))}return i}lay(t,e,n,i=0){let s=this.room(t,e,n),a=Qr[t.i],o=s<0?1:(1-Vp((s-.022)/.02))*(1-i);if(o<=0)return e;let l=i>.5?Math.max(a[2],e[1]-14*gs):a[2],c=Math.min(a[3],e[1]+(t.i?38:45)*gs);s<0?c=e[1]:l=e[1];let h=m=>this.room(t,[e[0],m,e[2]],n),u=s<0?h(l):s,d=s<0?s:h(c);if(d>0)l=c;else for(let m=0;m<5&&u>4e-4;m+=1){let y=l+(c-l)*js(u/(u-d),.05,.95),g=h(y);g>0?(l=y,u=g):(c=y,d=g)}let f=[e[0],e[1]+(l-e[1])*o,e[2]];for(let m=0;m<6&&i<=.5&&this.room(t,f,n)<-8e-4;m+=1)f[2]=Math.max(a[4],f[2]*.75);return f}touch(t,e,n){let i=Qr[t.i],s=[...e],a=[t.i?.02:.008,.005,.005],o=.004;for(let l=0;l<9;l+=1){let c=this.bendTo(t,s).clone().sub(n),h=[0,1,2].map(m=>{let y=[...s];return y[m]+=o,this.bendTo(t,y).clone().sub(n).sub(c).divideScalar(o)}),u=new Wt,d=Be(),f=[];for(let m=0;m<3;m+=1){for(let y=0;y<3;y+=1)f.push(h[m].dot(h[y])+(m===y?a[m]**2+2e-6:0));d.setComponent(m,-(h[m].dot(c)+a[m]**2*(s[m]-e[m])))}d.applyMatrix3(u.set(...f).invert());for(let m=0;m<3;m+=1)s[m]=js(s[m]+js(d.getComponent(m),-.5,.5),i[2*m]+(m?0:t.i?t.tilt:0),i[2*m+1]+(m?0:t.i?t.tilt:0))}return t.miss=this.bendTo(t,s).distanceTo(n),s}update(t,e,n,i,s){this.group.updateMatrixWorld(!0);let a=0;for(let y of this.palmSpots){let g=this.tmp.copy(y.at).applyMatrix4(this.root.matrixWorld);a=Math.max(a,e(g.x,g.z)+y.r-g.y)}a>0&&(this.group.position.y+=a,this.group.updateMatrixWorld(!0));let o=y=>{let[g,p]=hM(t.curl[y-1]);return[this.digits[y].tilt*(.25+.75*t.spread),g,p]},l=(t.fist||0)*(1-(t.film?t.film.w:0));if(l>0){let y=0;for(let g=1;g<5;g+=1)y=Math.max(y,-this.room(this.digits[g],o(g),e));y>0&&(this.group.position.y+=(y+5e-4)*l,this.group.updateMatrixWorld(!0))}let c=this.root.matrixWorld,h=c.clone().invert(),u=Be(0,1,0).transformDirection(c).setY(0).normalize(),d=Be(1,0,0).transformDirection(c).setY(0).normalize(),f=(y,g)=>{let p=e(y,g);for(let x of n.columns)Math.hypot(y-n.at.x-x.x,g-n.at.z-x.z)<x.r&&(p=Math.max(p,n.at.y+x.h));return p};this.digits.forEach((y,g)=>{let p=t.thumb,x=g?o(g):[(24+t.spread*14-Math.max(0,p)*.3)*gs,(16+p*.75)*gs,(12+Math.max(0,p)*.4)*gs],w=t.film;w&&(x=x.map((_,M)=>_+(w.q[g][M]-_)*w.w));let b=this.lay(y,x,i>.3&&n&&n.columns?f:e,Math.max(l,w?w.w:0)),S=null;if(i>.001&&n)if(n.tips)S=n.tips(g,u,d,y.r);else{let _=this.bendTo(y,x).clone().applyMatrix4(c),M=9;for(let T=-2;T<=2;T+=1){let R=lM[g]+T*(g?.07:.3),L=u.clone().multiplyScalar(Math.cos(R)).addScaledVector(d,Math.sin(R)),U=.012,D=.004;for(let N of n.columns){let k=N.x*L.x+N.z*L.z,W=Math.abs(N.x*L.z-N.z*L.x),H=N.r+y.r;if(W<H){let Z=k+Math.sqrt(H*H-W*W);Z>U&&(U=Z,D=N.h)}}let F=Be(n.at.x+L.x*U,n.at.y+js(D*.55,y.r,.022),n.at.z+L.z*U),V=F.distanceTo(_);V<M&&(M=V,S=F)}}if(y.miss=0,S){let _=this.touch(y,x,S.applyMatrix4(h)),M=i*(1-Vp((y.miss-.012)/.02));x=b.map((T,R)=>T+(_[R]-T)*M),this.room(y,x,e)<0&&(x=this.lay(y,x,e))}else x=b;y.q=x,this.bendTo(y,x);let v=y.d.clone().cross(y.p).normalize();y.turn.forEach((_,M)=>this.aim(y.name+"abc"[M],y.inverse[M],y.d.clone().multiplyScalar(Math.cos(_)).addScaledVector(y.p,Math.sin(_)),v))});let m=0;for(let y of this.digits)m=Math.max(m,-this.room(y,y.q,e));if(m>0&&(this.group.position.y+=Math.min(m,.03),this.group.updateMatrixWorld(!0)),s){let y=s.clone().normalize().transformDirection(h);this.aim("fore",this.foreInverse,y,Be(1,0,0)),this.worn&&this.worn.quaternion.setFromUnitVectors(Be(0,-1,0),y)}}};var Ri=7,ea={grandma:["#77757a","#bdbcc0"],student:["#0b0908","#2a201b"],marek:["#231a14","#6f5a48"],red:["#4a2312","#98532c"],young:["#060607","#25201f"],vegas:["#100a0a","#3d2723"],bruno:["#51473f","#b9b0a8"],nadia:["#070607","#241d1b"],wiera:["#8d8476","#e6dfd0"],omar:["#0a0909","#2a2422"]},uM=[0,1,2],ta=null;function dM(){if(ta)return ta;let r=1024,t=512,e=r/4,n=document.createElement("canvas");n.width=r,n.height=t;let i=n.getContext("2d");i.fillStyle="rgb(110,0,0)",i.fillRect(0,0,r,t);let s=5,a=()=>(s=s*16807%2147483647,s/2147483647);for(let[o,l,c,h]of[[0,9,15,2.6],[1,7,10,2.4],[2,6,2,2.2],[3,12,4,3.4]]){i.save(),i.beginPath(),i.rect(o*e,0,e,t),i.clip();for(let u=0;u<l;u+=1){let d=.09+.82*((u+.5+(a()-.5)*.7)/l),f=40+150*a(),m=.5+.5*Math.sqrt(a()),y=(a()-.5)*50,g=a()*.14,p=a()*6.28;for(let x=0;x<c;x+=1){let w=(a()-.5)*(.95/l)*e,b=t*(o===3?.55+.45*a():m*(.8+.2*a())),S=t*(o===3?0:g+.06*a()),v=Math.round(Math.min(255,Math.max(0,f+90*(a()-.5)))),_=o===3?14+10*a():4,M=a()*6.28,T=o===3?10:24,R=null;for(let L=S;L<=b;L+=T){let U=L/t,D=L/b,F=[o*e+d*e+w*(1-.75*D*D)+y*U*U+Math.sin((o===3?M:p)+U*(o===3?26:5))*_,L];R&&(i.strokeStyle=`rgb(${v},255,0)`,i.lineWidth=h*Math.max(.35,1-Math.max(0,D-.6)*1.6),i.lineCap="round",i.beginPath(),i.moveTo(...R),i.lineTo(...F),i.stroke()),R=F}}}i.restore()}return ta=new Gn(n),ta.flipY=!1,ta.anisotropy=8,ta}function fM(r){let t=new le({map:dM(),roughness:.75,metalness:0,side:Pe,alphaTest:.42,envMapIntensity:1.2});return t.alphaToCoverage=!0,t.userData.keep=!0,t.onBeforeCompile=e=>{e.uniforms.rootTint={value:new Mt(ea[r][0])},e.uniforms.endTint={value:new Mt(ea[r][1])},e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 strand; attribute vec3 kind; varying vec3 vStrand; varying vec3 vKind;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
 vStrand = normalMatrix * strand; vKind = kind;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 rootTint, endTint; varying vec3 vStrand; varying vec3 vKind; vec3 hairs = vec3( .45 );`).replace("#include <map_fragment>",`hairs = texture2D( map, vMapUv ).rgb;
        float along = vKind.x, one = vKind.y, top = vKind.z, far_ = max( 0., log2( max( length( dFdx( vMapUv * vec2( 1024., 512. ) ) ), length( dFdy( vMapUv * vec2( 1024., 512. ) ) ) ) + .001 ) );
        diffuseColor.rgb = mix( rootTint, endTint, clamp( .25 + .35 * along + .75 * ( hairs.r - .45 ) + .14 * ( one - .5 ), 0., 1. ) ) * mix( .72, 1., smoothstep( 0., .35, along ) ) * mix( .72, 1.04, top );
        diffuseColor.a = hairs.g * ( 1. + .1 * far_ );`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
 normal = normalize( vNormal ); nonPerturbedNormal = normal;`).replace("#include <lights_physical_pars_fragment>",Vt.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;","vec3 irradiance = saturate( ( dot( geometryNormal, directLight.direction ) + .35 ) / 1.35 ) * directLight.color;").replace("vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );",`vec3 T_ = normalize( vStrand ), H_ = normalize( directLight.direction + geometryViewDir );
          float a_ = dot( normalize( T_ + geometryNormal * ( .10 + .04 * ( vKind.y - .5 ) + .16 * ( hairs.r - .45 ) ) ), H_ ), b_ = dot( normalize( T_ - geometryNormal * ( .16 - .04 * ( vKind.y - .5 ) - .2 * ( hairs.r - .45 ) ) ), H_ );
          float open_ = smoothstep( -.1, .5, dotNL ) * mix( .25, 1., vKind.z ) * smoothstep( .0, .35, vKind.x ) * ( .6 + .8 * hairs.r );
          vec3 specularBRDF = open_ * ( vec3( .022 ) * pow( max( 0., 1. - a_ * a_ ), 60. ) + material.diffuseColor * .75 * pow( max( 0., 1. - b_ * b_ ), 14. ) );`).replace("reflectedLight.directSpecular += irradiance *","reflectedLight.directSpecular += directLight.color *"))},t.customProgramCacheKey=()=>"hair",t}function Gp(r,t,e,n){let i=new DataView(e),[s,a,o,l,c]=[0,4,8,12,16].map(v=>i.getUint32(v,!0)),h=20;for(let[v,_]of[[r,s],[t,a]]){let M=new Set;for(let R=0;R<_;R+=1)M.add(i.getUint32(h,!0)),h+=4;let T=v.geometry=v.geometry.clone();_&&T.setIndex([...T.index.array].filter((R,L)=>!M.has(Math.floor(L/3))))}if(!l)return null;let u=t.geometry.attributes,d=new Float32Array(o*3),f=new Float32Array(o*3),m=new Uint16Array(o*4),y=new Float32Array(o*4),g=new Mt,p=t.skeleton.bones.findIndex(v=>v.name==="head");for(let v=0;v<o;v+=1){let _=i.getUint32(h,!0);for(let T=0;T<3;T+=1)d[v*3+T]=u.position.getComponent(_,T)+i.getInt16(h+4+T*2,!0)/1e5;g.setRGB(...[10,11,12].map(T=>i.getUint8(h+T)/255),Ce).toArray(f,v*3);for(let T=0;T<4;T+=1)m[v*4+T]=u.skinIndex.getComponent(_,T),y[v*4+T]=u.skinWeight.getComponent(_,T);let M=i.getUint8(h+13)/255;if(M){for(let R=0;R<3;R+=1)y[v*4+R]*=1-M;m[v*4+3]=p,y[v*4+3]=M;let T=y[v*4]+y[v*4+1]+y[v*4+2];for(let R=0;R<3&&T;R+=1)y[v*4+R]*=(1-M)/T}h+=14}let x=new jt,w=[];for(let v=0;v<l;v+=1)w.push(i.getUint16(h,!0)),h+=2;for(let[v,_,M]of[["position",d,3],["color",f,3],["skinIndex",m,4],["skinWeight",y,4]])x.setAttribute(v,new Zt(_,M));x.setIndex(w),x.computeVertexNormals();let b=(v,_,M)=>Object.assign(n({map:null,normalMap:null,normalScale:new ft(1,1),roughnessMap:null},v),{vertexColors:!0,side:Pe,roughness:_,customProgramCacheKey:()=>M});x.addGroup(0,l-c,0),x.addGroup(l-c,c,1);let S=new Ns(x,[b([.07,.06,.06],.9,"lining"),b([.3,.22,.18],.6,"neck")]);return S.name="lining",S.receiveShadow=!0,S.position.copy(t.position),S.quaternion.copy(t.quaternion),S.scale.copy(t.scale),t.parent.add(S),S.bind(t.skeleton,t.bindMatrix),S}function Wp(r,t,e){let n=new DataView(t),i=n.getUint32(0,!0),s=n.getUint32(4,!0),a=r.geometry=r.geometry.clone(),o=a.attributes.position,l=new Zt(new Float32Array(o.count*3),3),c=a.attributes.normal,h=new Float32Array(i),u=new P,d=new P;if(i!==l.count)return;for(let T=0;T<i;T+=1)l.setXYZ(T,o.getX(T),o.getY(T),o.getZ(T));for(let T=0;T<i;T+=1){h[T]=n.getUint8(8+T)/255;let R=n.getInt8(8+i+T)/1e4;R&&l.setXYZ(T,...u.fromBufferAttribute(l,T).addScaledVector(d.fromBufferAttribute(c,T),R).toArray())}a.attributes.position=l,a.setAttribute("cover",new Zt(h,1));let f=r.material,m=f.onBeforeCompile;f.onBeforeCompile=T=>{m(T),T.uniforms.cushion={value:new Mt(ea[e][0]).lerp(new Mt(ea[e][1]),.3).multiplyScalar(.85)},T.vertexShader=T.vertexShader.replace("#include <common>",`#include <common>
attribute float cover; varying float vCover;`).replace("#include <begin_vertex>",`#include <begin_vertex>
 vCover = cover;`),T.fragmentShader=T.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 cushion; varying float vCover;`).replace("#include <color_fragment>",`#include <color_fragment>
 diffuseColor.rgb = mix( diffuseColor.rgb, cushion, smoothstep( .35, .9, vCover ) );`)},f.customProgramCacheKey=()=>"dressed";let y=new Float32Array(s*Ri*6),g=new Float32Array(y.length),p=new Float32Array(y.length),x=new Float32Array(y.length),w=new Float32Array(s*Ri*4),b=new Uint32Array(s*(Ri-1)*6),S=8+i*2,v=0;for(let T=0;T<s;T+=1){let R=[],L=[],U=[],D=S;S+=Ri*12;let F=n.getUint8(S)/1e4,V=n.getUint8(S+1)/255,N=n.getUint8(S+2);S+=4;for(let H=0;H<Ri;H+=1){let Z=D+H*12,lt=rt=>n.getInt8(Z+rt)/127;R.push([0,2,4].map(rt=>n.getInt16(Z+rt,!0)/1e5)),L.push([6,7,8].map(lt)),U.push([9,10,11].map(lt))}let k=e==="student"?3:uM[N],W=V*97%1<.5;for(let H=0;H<Ri;H+=1){let Z=H/(Ri-1),lt=R[Math.max(0,H-1)],rt=R[Math.min(Ri-1,H+1)],Et=F*.5*(1-.25*Z*Z);for(let Y of[-1,1]){let ut=(T*Ri+H)*2+(Y>0?1:0);for(let _t=0;_t<3;_t+=1)y[ut*3+_t]=R[H][_t]+U[H][_t]*Et*Y-L[H][_t]*6e-4,g[ut*3+_t]=L[H][_t]+U[H][_t]*.18*Y,p[ut*3+_t]=rt[_t]-lt[_t];x[ut*3]=Z,x[ut*3+1]=V,x[ut*3+2]=[.1,.75,1][N],w[ut*2]=(k+(Y>0!==W?.98:.02))/4,w[ut*2+1]=Z}if(H){let Y=(T*Ri+H)*2;b.set([Y-2,Y-1,Y,Y-1,Y+1,Y],v),v+=6}}}let _=new jt;_.setAttribute("position",new Zt(y,3)),_.setAttribute("normal",new Zt(g,3)),_.setAttribute("strand",new Zt(p,3)),_.setAttribute("kind",new Zt(x,3)),_.setAttribute("uv",new Zt(w,2)),_.setIndex(new Zt(b,1));let M=new Yt(_,fM(e));M.name="hair",M.receiveShadow=!0,r.skeleton.bones.find(T=>T.name==="head").add(M)}var na=[["p1","grandma",-1.375,.53,2.18],["p2","student",-1.44,-.57,.96],["p3","marek",-.37,-1,.16],["p4","red",1.44,-.57,-.96],["p5","young",1.375,.53,-2.18],["dealer","vegas",.33,-.905,-.1]],Xp=.045,Bd={vegas:[1.1,.8,1.235,.09],red:[1.17,.84,1.15,-.06],grandma:[1.13,.87,1.12,-.06],young:[1.06,.92,1.12,-.03],wiera:[1.09,.92,1.13,-.04]},pM={young:-.4},mM={grandma:["h_old",[1,.96,.93],[1196074,.8,!1]],student:["h_dark",[1,1,1],[11895599,.85,!0,1.08,1.12]],marek:["h_man",[1,.95,.92],[2829366,.95,!0]],red:["h_lady",[1,.97,.96],[1907224,.5,!1]],young:["h_man",[1.06,.98,.92],[9348024,.9,!1]],vegas:["h_lady",[1,.93,.86],[5973104,.42,!1,.98]],bruno:["h_man",[1,.94,.9],[5904930,.95,!0,1.04]],nadia:["h_lady",[.86,.72,.6],[1003351,.45,!1]],wiera:["h_lady",[1,.94,.92],[2043781,.85,!1]],omar:["h_man",[.95,.85,.77],[3555112,.88,!1]]},Yp=["h_man","h_lady","h_old","h_dark"];function gM(r){let t=r.geometry=r.geometry.clone(),e=r.skeleton.bones.findIndex(l=>l.name==="head"),n=t.attributes.skinIndex,i=t.attributes.skinWeight,s=[...t.index.array],a=[],o=l=>{let c=0;for(let h=0;h<4;h+=1)n.getComponent(l,h)===e&&(c+=i.getComponent(l,h));return c>.12};for(let l=0;l<s.length;l+=3)!o(s[l])&&!o(s[l+1])&&!o(s[l+2])&&a.push(s[l],s[l+1],s[l+2]);t.setIndex(a)}function _M(r,t,e,n=.13){let i=r.geometry,s=r.skeleton.bones.map(h=>h.name),a=i.attributes.skinIndex=i.attributes.skinIndex.clone(),o=i.attributes.skinWeight,l=i.attributes.position=i.attributes.position.clone(),c=new P;for(let h of["L","R"]){let u=r.skeleton.boneInverses[s.indexOf("hand"+h)],d=u.clone().invert(),f=[],m=s.indexOf("hand"+h),y=s.indexOf("lower"+h),g=c.setFromMatrixPosition(r.skeleton.boneInverses[s.indexOf("lower"+h)].clone().invert()).applyMatrix4(u).clone().normalize();for(let S=0;S<l.count;S+=1){let v=0;for(let R=0;R<4;R+=1)(a.getComponent(S,R)===m||a.getComponent(S,R)===y)&&(v+=o.getComponent(S,R));let _=c.fromBufferAttribute(l,S).applyMatrix4(u).clone(),M=_.dot(g),T=_.lengthSq()-M*M<e*e;if(v>.5&&T&&M>0&&M<.06)for(let R=0;R<4;R+=1)a.getComponent(S,R)===m&&a.setComponent(S,R,y);v>.5&&T&&M>-.03&&M<n&&f.push([S,_.addScaledVector(g,-M),M])}let p=new yn;for(let[,S,v]of f)v>.034&&v<.055&&p.expandByPoint(S);let x=p.getCenter(new P);x.addScaledVector(g,-x.dot(g));let w=p.getSize(new P),b=Math.min(1,2*t/Math.max(w.x,w.z));for(let[S,v,_]of f){let M=Math.min(1,Math.max(0,1-_/n)),T=M*M*(3-2*M);v.addScaledVector(x,-T).multiplyScalar(1-(1-b)*T);let R=t*1.05+Math.max(0,_-.042)*1.2;_<.07&&v.length()>R&&v.setLength(R),v.addScaledVector(g,_).applyMatrix4(d),l.setXYZ(S,v.x,v.y,v.z)}}}function xM(r,t){let e=r.geometry,n=r.skeleton.bones.map(g=>g.name),i=Object.keys(e.attributes),s=i.map(g=>e.attributes[g].itemSize),a=e.index.array,o=i.map(()=>[]),l=new P,c=e.attributes.skinIndex,h=e.attributes.skinWeight,u=new Float32Array(c.count).fill(1),d=[],f=["L","R"].map(g=>({back:r.skeleton.boneInverses[n.indexOf("hand"+g)],arm:n.map(p=>new RegExp("^(lower|hand|thumb.|f..)"+g+"$").test(p)),finger:n.map(p=>new RegExp("^(thumb.|f..)"+g+"$").test(p))}));for(let g=0;g<c.count;g+=1){i.forEach((p,x)=>{for(let w=0;w<s[x];w+=1)o[x].push(e.attributes[p].getComponent(g,w))});for(let p of f){let x=0,w=0;for(let b=0;b<4;b+=1){let S=c.getComponent(g,b),v=h.getComponent(g,b);p.arm[S]&&(x+=v),p.finger[S]&&(w+=v)}x>.5&&(u[g]=t-l.fromBufferAttribute(e.attributes.position,g).applyMatrix4(p.back).y),w>.2&&(u[g]=Math.min(u[g],-.004))}}let m=new Map,y=(g,p)=>{let x=g<p?g*1e6+p:p*1e6+g;if(m.has(x))return m.get(x);let w=u[g]/(u[g]-u[p]),b=o[0].length/s[0];return i.forEach((S,v)=>{for(let _=0;_<s[v];_+=1){let M=o[v][g*s[v]+_];o[v].push(/^skin/.test(S)?M:M+(o[v][p*s[v]+_]-M)*w)}}),m.set(x,b),b};for(let g=0;g<a.length;g+=3){let p=[a[g],a[g+1],a[g+2]],x=[];p.forEach((w,b)=>{let S=p[(b+1)%3];u[w]>0&&x.push(w),u[w]>0!=u[S]>0&&x.push(u[w]>0?y(w,S):y(S,w))});for(let w=2;w<x.length;w+=1)d.push(x[0],x[w-1],x[w])}r.geometry=new jt,i.forEach((g,p)=>r.geometry.setAttribute(g,new Zt(g==="skinIndex"?new Uint16Array(o[p]):new Float32Array(o[p]),s[p]))),r.geometry.setIndex(d)}function yM([r,t,e,n=1,i=1]){let s=new _i([[.024,-.058],[.0305,-.06],[.0318,-.056],[.0308,-.03],[.0298,-.012],[.0288,-.0085],[.0265,-.009],[.0255,-.016]].map(([l,c])=>new ft(l,c)),60),a=s.attributes.position;if(e)for(let l=0;l<a.count;l+=1){let c=Math.round(l/8),h=1+(c%2?.014:-.014);a.setX(l,a.getX(l)*h),a.setZ(l,a.getZ(l)*h)}s.computeVertexNormals();let o=new Yt(s,new le({color:r,roughness:t}));return o.castShadow=o.receiveShadow=!0,o.scale.set(1.07*n,i,1.02*n),o}function vM(r){let t=new _i([[.0195,-.036],[.021,-.0365],[.0218,-.035],[.0221,-.025],[.0218,-.015],[.021,-.0135],[.0195,-.014]].map(([n,i])=>new ft(n,i)),60),e=new Yt(t,new le({color:r,roughness:.42}));return e.castShadow=e.receiveShadow=!0,e.scale.set(1.17,1,1.15),e}function MM(r,t){let e=Bd[t],n=new oe;if(n.add(r),!e)return r.position.y+=Xp,n;let[i,,s,a=0]=e,o=r.getObjectByName("head"),l=new P;return r.updateMatrixWorld(!0),o.getWorldPosition(l),r.scale.multiplyScalar(i),r.position.set(0,s+(t==="vegas"?0:Xp)-l.y*i,l.z-l.z*i+a),n}var bM=r=>{let t={L:r(.138,-.53,.066,-.395,8,[16,18,22,28]),R:r(-.15,-.555,-.085,-.415,-8,[24,27,32,38])};return t.L.elbow.set(.2,.45,-.95),t.R.elbow.set(-.21,.45,-.95),t};async function kd(r,t){let e=a=>fetch(Tn("crew/"+t+"_"+a+".bin")).then(o=>{if(!o.ok)throw new Error("No "+a+" for "+t);return o.arrayBuffer()}),[n,i,s]=await Promise.all([r.loadAsync(Tn("crew/"+t+".gltf")),ea[t]?e("hair"):null,e("mend")]);return Object.assign(n,{name:t,hair:i,mend:s})}function*rh(r,t,e,n,i,s,a,o){let l=o?"marek":e.name,c=o?qr(e.scene):MM(e.scene,e.name),h=new oe,u=[];c.traverse(p=>{p.isMesh&&u.push(p)});let d=new Set(u.flatMap(p=>[p.material.map,p.material.normalMap,p.material.roughnessMap]).filter(Boolean));!o&&e.mend&&Gp(u.find(p=>p.morphTargetInfluences),u.find(p=>!p.morphTargetInfluences),e.mend,ih),yield;for(let p of u){let x=!!p.morphTargetInfluences;if(x||_M(p,l==="vegas"?.0215:.0255,l==="vegas"?.05:.08),yield,x||xM(p,-.022),o){x?p.visible=!1:gM(p);continue}p.castShadow=p.receiveShadow=!0;for(let w of[p.material.map,p.material.normalMap])w&&(w.anisotropy=8);p.material=ih(p.material,x?[.3,.22,.18]:[.07,.06,.06],x?null:pM[l]??null),x&&e.hair&&Wp(p,e.hair,l),yield}let f=new nh(c,e.animations,t==="dealer"?{home:bM}:{lap:!0});yield,!o&&Bd[e.name]&&f.bones.head.scale.setScalar(Bd[e.name][1]);let[m,y,g]=mM[l];return f.giveHands(...["L","R"].map(p=>{let x=new sh(n[m],p,y);return x.mesh.castShadow=x.mesh.receiveShadow=!0,x.mesh.material=Object.assign(ih(x.mesh.material,[.3,.22,.18]),{roughness:.55}),x.mesh.material.color.setRGB(...y),x.wear(l==="vegas"?vM(g[0]):yM(g)),x})),h.rotation.y=a,h.position.set(i+Math.sin(a),0,s+Math.cos(a)),h.add(c),r.add(h),h.updateMatrixWorld(!0),f.chin=l==="marek"||l==="red"?-.075:-.113,f.guest=l,f.pictures=d,f.place=h,!o&&t!=="dealer"&&(f.walker=new th(f,h,l)),c.traverse(p=>{p.isSkinnedMesh&&p.name!=="hand_mesh"&&(p.boundingSphere=new Ze(p.worldToLocal(new P(i+Math.sin(a)*.2,.95,s+Math.cos(a)*.2)),.85/p.getWorldScale(new P).x))}),f}var qp=async(r,t)=>{for(;;){let e=r.next();if(e.done)return e.value;t&&await t()}};function Kp(r,t=new Set){r.place.removeFromParent(),r.place.traverse(e=>{if(e.isSkinnedMesh&&e.skeleton.dispose(),!!e.isMesh){e.name!=="hand_mesh"&&!e.userData.shared&&e.geometry.dispose();for(let n of[e.material].flat())n.dispose()}});for(let e of r.pictures)t.has(e)||(e.dispose(),e.source.data?.close?.())}async function Zp(r,t,e,n,i=null){let s={you:await qp(rh(r,"you",t.marek,e,0,1,Math.PI,!0),i)};for(let[a,,o,l,c]of na)n[a]&&(s[a]=await qp(rh(r,a,t[n[a]],e,o,l,c),i));return s.dealer.lean=.03,Object.assign(s.dealer.body,{bend:.7,turn:1.3,most:.42,back:.5}),s.dealer.mood={smile:.25,frown:0,browUp:0},s}function Jp(r,t,e){r.forEach((n,i)=>{let s=Math.floor(t/1.3+i*.37);if(n.beat===s)return;n.beat=s;let a=o=>{let l=Math.sin((s*7+i*13+o)*12.9898)*43758.5;return l-Math.floor(l)};if(a(1)<.55){let o=a(2)<.5?"L":"R",l=o==="L"?1:-1;n.hand(o,{at:new P(l*(.05+a(3)*.16),.8,-.38-a(4)*.14),aim:new P(l*a(3)*.1,.768,-.2-a(4)*.14),curl:[30,34,38,44],thumb:20},.6,.06).then(()=>n.goHome(o,.6))}n.look.copy(n.root.worldToLocal(a(5)<.5?e.position.clone():new P((a(6)-.5)*1.6,.8,(a(7)-.5)*.6))),n.mood={smile:a(8)<.3?1:0,frown:a(8)>.8?.8:0,browUp:a(9)*.5}})}var ah=class{constructor({load:t,free:e,next:n,most:i=5}={}){this._load=typeof t=="function"?t:()=>Promise.resolve(),this._free=typeof e=="function"?e:()=>{},this._next=typeof n=="function"?n:()=>null,this._most=Math.max(0,Math.floor(i)),this._seated=new Set,this._leaving=new Set,this._waiting=null,this._loading=null,this._failed=new Set,this._failuresInRow=0,this._gen=0,this._loadToken=0}_count(){return this._seated.size+this._leaving.size+(this._waiting!==null?1:0)+(this._loading!==null?1:0)}_has(t){return this._seated.has(t)||this._leaving.has(t)||this._waiting===t||this._loading===t}_safeFree(t){try{this._free(t)}catch{}}_pump(){if(this._loading!==null||this._waiting!==null||this._count()>=this._most||this._failuresInRow>=3)return;let t=this.loaded;for(let a of this._failed)t.add(a);let e=this._next(t);if(e==null&&this._failed.size>0&&(e=this._next(this.loaded)),e==null||this._has(e))return;let n=this._gen,i=++this._loadToken;this._loading=e;let s;try{s=Promise.resolve(this._load(e))}catch(a){s=Promise.reject(a)}s.then(()=>{n!==this._gen||i!==this._loadToken||this._loading!==e||(this._loading=null,this._waiting=e,this._failed.delete(e),this._failuresInRow=0)},()=>{n!==this._gen||i!==this._loadToken||this._loading!==e||(this._loading=null,this._safeFree(e),this._failed.add(e),this._failuresInRow+=1,this._failuresInRow<3&&this._pump())})}begin(t=[]){this._gen+=1,this._seated.clear(),this._leaving.clear(),this._waiting=null,this._loading=null,this._failed.clear(),this._failuresInRow=0;for(let e of t)e!=null&&this._seated.add(e);this._pump()}again(){this._failuresInRow=0,this._pump()}ready(t){return t==null?!1:this._seated.has(t)||this._waiting===t}sat(t){t!=null&&(this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._leaving.delete(t),this._failed.delete(t),this._seated.add(t),this._failuresInRow=0,this._pump())}leaving(t){t==null||!this._has(t)||(this._seated.delete(t),this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._leaving.add(t))}out(t){t==null||!this._has(t)||(this._seated.delete(t),this._leaving.delete(t),this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._safeFree(t),this._failuresInRow=0,this._pump())}get waiting(){return this._waiting}get loaded(){let t=new Set(this._seated);for(let e of this._leaving)t.add(e);return this._waiting!==null&&t.add(this._waiting),this._loading!==null&&t.add(this._loading),t}};var $p=r=>{let t=document.createElement("canvas"),e=t.getContext("2d"),n=e.createRadialGradient(64,64,0,64,64,64);t.width=t.height=128;for(let[i,s]of r)n.addColorStop(i,`rgba(255,255,255,${s})`);return e.fillStyle=n,e.fillRect(0,0,128,128),new Gn(t)};function jp(r,t){let e=[],n=[],i=new P;t.updateMatrixWorld(!0),t.traverse(a=>{if(!a.isMesh||!a.userData.shade)return;let o=a.geometry.attributes.position;for(let l=0;l<o.count;l+=1){i.fromBufferAttribute(o,l).applyMatrix4(a.matrixWorld);let c=e.find(h=>h.sum.clone().divideScalar(h.n).distanceTo(i)<.4);c?(c.sum.add(i),c.n+=1):e.push({sum:i.clone(),n:1})}});let s=$p([[0,.5],[.18,.26],[.45,.07],[1,0]]);for(let a of e){let o=new Na(new Cr({map:s,color:new Mt().setRGB(1,.62,.32),blending:Qa,depthWrite:!1,transparent:!0}));o.position.copy(a.sum.divideScalar(a.n)),o.position.multiplyScalar(.9).setY(a.sum.y),o.scale.setScalar(1.15),r.add(o),n.push(o)}return n}var wM=new Pt,SM=new $t,EM=new P,TM=new P,So=new P,AM=new P(0,1,0),oh=class{constructor(t,e,n,i){this.gifts=i,this.crowd=e,this.chips=n;let s=new ki(1,1).rotateX(-Math.PI/2);this.mesh=new Vn(s,new Fe({map:$p([[0,.85],[.35,.62],[.7,.18],[1,0]]),color:0,transparent:!0,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-2}),72),this.mesh.frustumCulled=!1,this.mesh.renderOrder=1,t.add(this.mesh)}put(t,e,n,i,s){this.n<72&&this.mesh.setMatrixAt(this.n++,wM.compose(EM.set(t,Lt+4e-4,e),SM.setFromAxisAngle(AM,s),TM.set(n,1,i)))}update(){this.n=0;for(let t of this.crowd.flatMap(e=>[e.palms.L,e.palms.R])){let e=t.digits[2].pts[2];if(So.copy(e).applyMatrix4(t.root.matrixWorld),So.y<Lt-.03)continue;let n=t.group.getWorldPosition(new P),i=Math.max(0,(n.y+So.y)/2-Lt-.02),s=Math.max(0,1-i/.11),a=So.x-n.x,o=So.z-n.z;s>.05&&this.put(n.x+a*.6,n.z+o*.6,.15*(.5+.5*s),(Math.hypot(a,o)+.08)*(.5+.5*s),Math.atan2(a,o))}for(let t of this.chips.piles.values())t.amount>0&&this.put(t.at.x,t.at.z,.17,.17,0);for(let t of this.gifts?this.gifts.all:[]){let e=t.position.y-Lt,n=1-e/.08,i=t.userData.round*2.7;n>.05&&this.put(t.position.x,t.position.z,i*n,i*n,0)}this.mesh.count=this.n,this.mesh.instanceMatrix.needsUpdate=!0}};var Qs=Math.PI/180,tm=[-.01,1.34,.96],Qp=74*Qs,RM=7*Qs,CM=-50*Qs,IM=-76*Qs,PM=2.2,ia=ve.clamp,LM=r=>{let t=ia(r,0,1);return t*t*(3-2*t)},lh=class{constructor(t,e,n){this.camera=t,this.canvas=e,this.begin=n,this.place=new P,this.target=new P(0,.8,0),this.lean=new P,this.shut=!1,this.free=!1,this.yaw=this.pitch=0,this.goal={yaw:0,pitch:0,zoom:1},this.fingers=new Map,this.touched=0,e.addEventListener("pointerdown",i=>{this.fingers.set(i.pointerId,[i.clientX,i.clientY]),e.setPointerCapture?.(i.pointerId)}),e.addEventListener("pointermove",i=>{let s=this.fingers.get(i.pointerId);if(!s||this.shut)return;let a=this.apart(),o=this.fingers.size;this.fingers.set(i.pointerId,[i.clientX,i.clientY]),o>1&&a>0&&this.closer(this.apart()/a);let l=t.fov*Qs/t.zoom/Math.max(1,e.clientHeight)/o;this.turn((i.clientX-s[0])*l,(i.clientY-s[1])*l)});for(let i of["pointerup","pointercancel"])e.addEventListener(i,s=>{this.fingers.delete(s.pointerId)});e.addEventListener("wheel",i=>{i.preventDefault(),this.closer(Math.exp(-ia(i.deltaY,-120,120)*.0016))},{passive:!1})}apart(){let[t,e]=[...this.fingers.values()];return e?Math.hypot(t[0]-e[0],t[1]-e[1]):0}get active(){return this.fingers.size>0||performance.now()-this.touched<700}take(){if(this.touched=performance.now(),this.free)return;let t=this.camera.getWorldDirection(new P);this.yaw=this.goal.yaw=Math.atan2(-t.x,-t.z),this.pitch=this.goal.pitch=Math.asin(ia(t.y,-1,1)),this.free=!0,this.begin()}turn(t,e){this.take();let n=Math.max(CM,IM+this.camera.fov/2*Qs);this.goal.yaw=ia(this.goal.yaw+t,-Qp,Qp),this.goal.pitch=ia(this.goal.pitch+e,n,RM)}closer(t){this.shut||(this.take(),this.goal.zoom=ia(this.goal.zoom*t,1,PM))}release(){this.free=!1,this.goal.zoom=1}update(t){let e=this.camera,n=1-Math.exp(-t*16);if(Math.abs(e.zoom-this.goal.zoom)>1e-4&&(e.zoom+=(this.goal.zoom-e.zoom)*n,e.updateProjectionMatrix()),e.position.copy(this.place).add(this.lean),!this.free){e.lookAt(this.target);return}this.yaw+=(this.goal.yaw-this.yaw)*n,this.pitch+=(this.goal.pitch-this.pitch)*n,e.position.z-=.18*LM((-this.pitch/Qs-17)/20);let i=Math.cos(this.pitch);this.target.set(-Math.sin(this.yaw)*i,Math.sin(this.pitch),-Math.cos(this.yaw)*i).add(e.position),e.lookAt(this.target)}};var em=[{id:"classic",pl:"Klasyczna ziele\u0144",en:"Classic green",dot:"#1f6b45"},{id:"royal-gold",pl:"Kr\xF3lewskie z\u0142oto",en:"Royal Gold",dot:"#c8ad71",felt:["#2f2d2a",.0085],leather:["#8a6326",.022],wood:["#9b7434",.14],line:"#c8ad71",ink:"#e6cf98"},{id:"neon-vegas",pl:"Neonowe Vegas",en:"Neon Vegas",dot:"#8f4fe0",felt:["#35195a",.017],leather:["#4a2f66",.013],wood:["#514061",.1],line:"#42dbe9",ink:"#9feaf2"},{id:"midnight-sapphire",pl:"Nocny szafir",en:"Midnight Sapphire",dot:"#2b62ab",felt:["#143a68",.02],leather:["#273a58",.013],wood:["#394d68",.1],line:"#83aed9",ink:"#c4dcf5"},{id:"crimson-velvet",pl:"Karmazynowy aksamit",en:"Crimson Velvet",dot:"#a32a41",felt:["#641a2b",.019],leather:["#4d2018",.012],wood:["#693524",.1],line:"#c19b55",ink:"#ecd3a0"},{id:"emerald-palace",pl:"Szmaragdowy pa\u0142ac",en:"Emerald Palace",dot:"#1d8a68",felt:["#0a4f50",.016],leather:["#6b4f22",.013],wood:["#34684b",.1],line:"#c6b06b",ink:"#e8dca8"}],ch=[.3,.6,.1],NM={felt:.0191,leather:.0129,wood:.1133},hh=[1,1,1,0];function DM(r,t){if(!r[t])return hh;let[e,n]=r[t],i=new Mt(e),s=n/(i.r*ch[0]+i.g*ch[1]+i.b*ch[2])/NM[t];return[i.r*s,i.g*s,i.b*s,1]}var sa={felt:{value:new ie(...hh)},leather:{value:new ie(...hh)},wood:{value:new ie(...hh)},ink:{value:new Mt(.86,.9,.78)}},nm=`
{ float bright = dot( diffuseColor.rgb, vec3( ${ch.join(", ")} ) ); diffuseColor.rgb = mix( diffuseColor.rgb, dye.rgb * bright, dye.a ); }`,uh=class{constructor(t){this.lines=t.filter(e=>e.userData.kind==="line").map(e=>({material:e.material,own:e.material.color.clone()})),this.id="classic"}use(t){let e=em.find(n=>n.id===t)||em[0];this.id=e.id;for(let n of["felt","leather","wood"])sa[n].value.set(...DM(e,n));e.ink?sa.ink.value.set(e.ink):sa.ink.value.setRGB(.86,.9,.78);for(let n of this.lines)e.line?n.material.color.set(e.line):n.material.color.copy(n.own)}};var UM=.0635,FM=.0889,im=1.6,sm=1.43,OM=new Mt(1.7,.6,.05),zd=new Mt(2.6,.95,.08);function BM(){let r=document.createElement("canvas"),t=r.getContext("2d"),e=192,n=256;r.width=e,r.height=n;let i=e/im,s=n/sm,a=(e-i)/2,o=(n-s)/2,l=i*.07;t.strokeStyle="#fff";for(let[h,u]of[[40,.08],[30,.1],[21,.16]])t.globalAlpha=u,t.lineWidth=h,t.beginPath(),t.roundRect(a,o,i,s,l),t.stroke();t.globalAlpha=1,t.globalCompositeOperation="destination-out",t.beginPath(),t.roundRect(a+2,o+2,i-4,s-4,l),t.fill(),t.globalCompositeOperation="source-over",t.lineWidth=9,t.beginPath(),t.roundRect(a,o,i,s,l),t.stroke();let c=new Gn(r);return c.anisotropy=8,c}var Hd=84,dh=class{constructor(t){let e=new ki(UM*im,FM*sm).rotateX(-Math.PI/2),n=BM();this.marks=Array.from({length:7},()=>{let l=new Yt(e,new Fe({map:n,color:OM,transparent:!0,opacity:0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));return l.renderOrder=2,l.visible=!1,t.add(l),l}),this.own=[],this.won=null,this.level=new Map;let i=new jt;i.setAttribute("position",new Zt(new Float32Array(Hd*3),3)),i.setAttribute("color",new Zt(new Float32Array(Hd*4),4));let s=document.createElement("canvas"),a=s.getContext("2d");s.width=s.height=32;let o=a.createRadialGradient(16,16,0,16,16,16);o.addColorStop(0,"#fff"),o.addColorStop(.35,"rgba(255,255,255,.7)"),o.addColorStop(1,"rgba(255,255,255,0)"),a.fillStyle=o,a.fillRect(0,0,32,32),this.sparks=new Us(i,new ns({map:new Gn(s),size:.02,vertexColors:!0,transparent:!0,depthWrite:!1})),this.sparks.frustumCulled=!1,this.sparks.visible=!1,this.sparks.renderOrder=3,t.add(this.sparks),this.flight=0}best(t){this.own=t||[]}winning(t){this.won=t}tick(t,e){let n=new Set(this.won||this.own),i=e.filter(a=>n.has(a.code));for(let a of i)this.level.has(a)||this.level.set(a,0);let s=0;for(let[a,o]of this.level){let l=i.includes(a)?1:0,c=o+Math.sign(l-o)*Math.min(Math.abs(l-o),t/.3),h=this.marks[s];if(!l&&c<=0||!e.includes(a)||!h){this.level.delete(a);continue}this.level.set(a,c),h.visible=!0,h.material.opacity=c,h.position.copy(a.position).y+=8e-4,h.rotation.y=a.rotation.y,s+=1}for(;s<this.marks.length;s+=1)this.marks[s].visible=!1}burst(t,e=1){let n=this.flight+=1,i=Math.round(Hd*(.45+.55*e)),s=this.sparks.geometry.attributes.position,a=this.sparks.geometry.attributes.color,o=Array.from({length:i},()=>{let l=Math.random()*Math.PI*2,c=.12+Math.random()*.34;return{x:Math.cos(l)*c,z:Math.sin(l)*c,y:.55+Math.random()*.75,late:Math.random()*.35,glow:.5+Math.random()*1.6,beat:9+Math.random()*14}});return this.sparks.geometry.setDrawRange(0,i),this.sparks.visible=!0,ce(1.9,l=>{n===this.flight&&(o.forEach((c,h)=>{let u=Math.max(0,l*1.9-c.late),d=Math.max(.004,c.y*u-1.05*u*u),f=u>0?c.glow*Math.max(0,1-l)*(.65+.35*Math.sin(u*c.beat)):0;s.setXYZ(h,t.x+c.x*u,Lt+d,t.z+c.z*u),a.setXYZW(h,zd.r,zd.g,zd.b,Math.min(1,f))}),s.needsUpdate=!0,a.needsUpdate=!0,l>=1&&(this.sparks.visible=!1))},te.line)}};var rm=[{id:"classic",pl:"Gabinet",en:"Study",dot:"#5a3420"},{id:"royal-gold",pl:"Z\u0142ota sala",en:"Golden hall",dot:"#c8ad71",floor:"#1d1812",ceiling:"#1c140b",rim:[1,.66,.34,1.6]},{id:"neon-vegas",pl:"Vegas noc\u0105",en:"Vegas by night",dot:"#8f4fe0",floor:"#17111d",ceiling:"#120b18",rim:[.72,.36,1,2.1]},{id:"midnight-sapphire",pl:"Nad miastem",en:"Above the city",dot:"#2b62ab",floor:"#141a26",ceiling:"#0e131c",rim:[.42,.62,1,1.9]},{id:"crimson-velvet",pl:"Salon karmazynowy",en:"Crimson salon",dot:"#a32a41",floor:"#1e120c",ceiling:"#1c0d07",rim:[1,.5,.3,1.7]},{id:"emerald-palace",pl:"Pa\u0142acowy ogr\xF3d",en:"Palace garden",dot:"#1d8a68",floor:"#141c16",ceiling:"#1b1f14",rim:[1,.86,.6,1.9]}],ra=6.5,_s=3.97,kM=ve.degToRad(160),Vd=-.6,am=`uniform sampler2D wall; uniform float gain;
vec3 wallAt(vec3 p, float soft) { float a = atan(p.x, -p.z); vec2 q = vec2(a / ${kM.toFixed(5)} + .5, clamp(p.y / ${_s.toFixed(3)}, .004, .996)); return texture2D(wall, q, soft).rgb * gain; }`,om=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,zM={vertexShader:"varying vec3 at; void main(){ at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`#include <common>
varying vec3 at; ${am}
void main(){ vec3 c = wallAt(at, -.4); c *= mix(.55, 1., smoothstep(0., .5, at.y)); gl_FragColor = vec4(c, 1.);${om}`},HM={vertexShader:"varying vec3 at, eye; void main(){ at = position; eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`#include <common>
varying vec3 at, eye; uniform vec3 stone; ${am}
float noise2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rand(i), rand(i + vec2(1., 0.)), f.x), mix(rand(i + vec2(0., 1.)), rand(i + 1.), f.x), f.y); }
void main(){
  vec3 r = normalize(at - eye); float flat_ = 1. - abs(r.y); r.y = -r.y;
  float a = dot(r.xz, r.xz), b = dot(at.xz, r.xz), c = dot(at.xz, at.xz) - ${(ra*ra).toFixed(3)}, t = (-b + sqrt(max(0., b * b - a * c))) / max(a, 1e-4);
  vec3 hit = at + r * t; float cloud = noise2(at.xz * 1.7) * .6 + noise2(at.xz * 5.3) * .4, vein = smoothstep(.02, .0, abs(noise2(at.xz * 1.3 + 7.) - .5)) * .22;
  vec3 mirror = wallAt(hit, 3.4) * smoothstep(${(_s*1.25).toFixed(2)}, ${(_s*.8).toFixed(2)}, hit.y);
  vec3 col = stone * (.75 + .4 * cloud + vein) + mirror * (.10 + .55 * pow(flat_, 3.)) * (.88 + .24 * cloud);
  // the table keeps the light away from the floor under it
  col *= mix(.12, 1., smoothstep(.9, 2.1, length((at.xz - vec2(0., ${(-Vd).toFixed(2)})) * vec2(.8, 1.15))));
  gl_FragColor = vec4(col, 1.);${om}`},fh=class{constructor(t,e,n,i,s){Object.assign(this,{scene:t,own:e,brass:n,rim:i,tex:s,id:"classic",turn:0}),this.old={color:i.color.clone(),power:i.intensity}}build(){let t=this.hall=new oe,e=this.uniforms={wall:{value:null},gain:{value:1},stone:{value:new Mt}},n=(i,s,a)=>{let o=new Yt(i,new vn({...s,uniforms:e,side:a}));return o.matrixAutoUpdate=!1,t.add(o),o};n(new ss(ra,ra,_s,72,1,!0).translate(0,_s/2,0),zM,tn),n(new Lr(ra,48).rotateX(-Math.PI/2),HM,Xn),this.ceiling=new Yt(new Lr(ra,48).rotateX(Math.PI/2).translate(0,_s,0),new Fe),t.add(this.ceiling),this.lamps(),t.position.z=Vd,t.traverse(i=>{i.castShadow=!1,i.receiveShadow=!1}),this.scene.add(t)}lamps(){let{brass:t}=this,e=t.geometry,n=e.attributes.position,i=new P,s=[],a=new Map;t.updateWorldMatrix(!0,!1);let o=Array.from({length:n.count},(u,d)=>i.fromBufferAttribute(n,d).applyMatrix4(t.matrixWorld).toArray()),l=([u,,d])=>Math.abs(u)<1.35&&d>-1.1,c=e.index.array;for(let u=0;u<c.length;u+=3)l(o[c[u]])&&s.push(c[u],c[u+1],c[u+2]);this.full=e.index,this.part=new Zt(new c.constructor(s),1);let h=Math.max(...o.filter(l).map(u=>u[1]));for(let u of o)if(l(u)&&u[1]>h-.02){let d=Math.round(u[0]/.4),f=a.get(d)||a.set(d,[0,0,0]).get(d);f[0]+=u[0],f[1]+=u[2],f[2]+=1}for(let[u,d,f]of a.values())this.hall.add(new Yt(new ss(.006,.006,_s-h+.02,8).translate(u/f,(_s+h)/2,d/f-Vd),t.material))}async use(t){let e=rm.find(s=>s.id===t)||rm[0],n=this.turn+=1,i=null;if(this.id=e.id,e.floor){try{i=await this.tex("rooms/"+e.id+".webp")}catch{return this.use("classic")}if(n!==this.turn)return i.dispose(),this.id;this.hall||this.build(),i.wrapS=Qi,i.wrapT=cn,i.anisotropy=4,this.uniforms.wall.value?.dispose(),this.uniforms.wall.value=i,this.uniforms.gain.value=e.gain||1,this.uniforms.stone.value.set(e.floor),this.ceiling.material.color.set(e.ceiling),this.rim.color.setRGB(e.rim[0],e.rim[1],e.rim[2]),this.rim.intensity=e.rim[3]}else this.rim.color.copy(this.old.color),this.rim.intensity=this.old.power;this.hall&&(this.hall.visible=!!e.floor,this.brass.geometry.setIndex(e.floor?this.part:this.full));for(let s of this.own)s.visible=!e.floor;return e.id}};var ph={gracz:{from:[-.01,1.33,.98],to:[-.02,.91,-.42],fov:38,wide:.342},karty:{from:[-.02,1.08,.76],to:[-.025,.815,.39],fov:25},stol:{from:[-.03,1.42,.6],to:[-.03,.76,-.05],fov:42,wide:.29},caly:{from:[0,1.72,.56],to:[0,.72,-.34],fov:66,wide:.72},krupierka:{from:[.16,1.2,.36],to:[.24,.79,-.28],fov:34,wide:.27},marek:{from:[-.2,1.2,.14],to:[-.42,.8,-.52],fov:34,wide:.27},odejscie:{from:[0,1.74,1.72],to:[0,.98,-.5],fov:52,wide:.56},p1:{from:[.12,1.36,.46],to:[-1.05,.98,.4],fov:40,wide:.42},p2:{from:[.3,1.3,.72],to:[-1.05,.95,-.36],fov:38,wide:.36},p3:{from:[.08,1.3,.72],to:[-.27,.96,-.75],fov:36,wide:.33},p4:{from:[-.3,1.3,.72],to:[1.05,.95,-.36],fov:38,wide:.36},p5:{from:[-.12,1.36,.46],to:[1.05,.98,.4],fov:40,wide:.42}},cm=`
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
`;Vt.tonemapping_pars_fragment=Vt.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }",cm+"vec3 CustomToneMapping( vec3 color ) { return agx( color * toneMappingExposure ); }");var lm=1.32;Vt.shadowmap_pars_fragment=Vt.shadowmap_pars_fragment.replace(/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([\s\S]*?\) \* 0\.2;/,"shadow = 0.; for ( int i = 0; i < 5; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 5, .6 ) * radius, shadowCoord.z ) ); shadow *= .2;");function hm(r){let{canvas:t,live:e=!1,still:n=!1,plain:i=!1}=r,s=1,a=1,o=r.hd?"high":"low",l=1.75,c=ph[r.shot]?r.shot:"gracz",h=new Nc({canvas:t,antialias:!0,powerPreference:"high-performance"});h.toneMapping=to,h.toneMappingExposure=lm,h.shadowMap.enabled=!0,h.shadowMap.type=ks;let u=new La,d=new Ge(40,1,.05,12),f=new lh(d,t,()=>{je=!1,r.free?.(!0),c="gracz",v.a.copy(f.place),v.b.fromArray(tm),v.ta.copy(f.target),v.tb.copy(f.target),v.fa=w.uniforms.focus.value,v.fb=1.5,v.t=0,S()}),m=new Bs(new Mt().setRGB(1,.82,.64),17,0,ve.degToRad(66),.3,2);m.position.set(0,2.62,.12),m.castShadow=!0,m.shadow.mapSize.set(1024,1024),m.shadow.camera.near=.6,m.shadow.camera.far=3.6,m.shadow.radius=2.2,m.shadow.bias=-.0016,m.shadow.normalBias=.02,m.shadow.autoUpdate=!1,m.shadow.needsUpdate=!0,u.add(m,m.target);let y=new os(new Mt().setRGB(1,.62,.34),1.5),g=new os(new Mt().setRGB(.86,.92,1),.3);y.position.set(.4,1.7,-2.2),g.position.set(-.6,1.1,2.4),u.add(y,g);let p=0,x=new xn(4,4,{type:en,samples:4,depthTexture:new ni(4,4)}),w=new Hc({uniforms:{tDiffuse:{value:null},tDepth:{value:null},size:{value:new ft},near:{value:.05},far:{value:12},focus:{value:1.6},blur:{value:1},time:{value:0},exposure:{value:1.32}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",fragmentShader:`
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
    }`,defines:{TAPS:18}});w.renderToScreen=!0,w.material.toneMapped=!1;function b(){s=t.clientWidth||innerWidth,a=t.clientHeight||innerHeight;let G=s,C=a,O=Math.min(devicePixelRatio||1,o==="high"?2.2:l);h.setPixelRatio(O),h.setSize(G,C,!1),o==="high"&&x.setSize(Math.round(G*O),Math.round(C*O)),w.uniforms.size.value.set(G*O,C*O),d.aspect=G/C,S(!0)}function S(G){let C=ph[c].fov,O=ph[c].wide,$=d.aspect<1&&O?ve.radToDeg(2*Math.atan(O/d.aspect)):d.aspect<1?Math.min(72,ve.radToDeg(2*Math.atan(Math.tan(ve.degToRad(C)/2)/Math.max(.62,d.aspect)))):C,tt=s,it=a,ht=i?0:c==="karty"?.1:.115;d.aspect<1?d.setViewOffset(tt,it,0,it*ht,tt,it):d.setViewOffset(tt,it,0,it*(i?0:.07),tt,it),G&&(d.fov=$),v.va=d.fov,v.vb=$,d.updateProjectionMatrix()}let v={t:1,va:40,vb:40,a:new P,b:new P,ta:new P,tb:new P,fa:1.6,fb:1.6};function _(G,C){c=G;let O=ph[G];f.release(),v.a.copy(d.position).sub(f.lean),v.b.fromArray(O.from),v.ta.copy(f.target),v.tb.fromArray(O.to),G==="odejscie"&&d.aspect>1.2&&(v.tb.x-=.7),v.fa=w.uniforms.focus.value,v.fb=O.focus||v.b.distanceTo(v.tb),v.t=C?.999:0,S(C)}let M=new Nr,T=new Promise((G,C)=>{M.onLoad=G,M.onError=O=>C(new Error("Not loaded: "+O))});T.catch(()=>{}),M.onProgress=(G,C,O)=>{Y||r.progress?.(C/O)};let R=new as(M),L=(G,C,O)=>{let $=R.load(Tn(G));return $.colorSpace=C?Ce:ai,$.flipY=!1,$.anisotropy=8,O&&($.wrapS=$.wrapT=zn,$.repeat.set(O,O)),$},U=(G,C,O)=>new Mt().setRGB(G,C,O),D=(G,C,O,$)=>new le({map:L(G+"_diff.webp",!0,C),normalMap:L(G+"_nor.webp",!1,C),roughnessMap:$&&$.roughness?null:L(G+"_rough.webp",!1,C),color:U(...O),...$});function F(G){return G.name="wall",G}let V=G=>{G.fragmentShader=G.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = mix( vec3( dot( outgoingLight, vec3( .3, .55, .15 ) ) ) * vec3( 1.16, .94, .66 ), outgoingLight, .38 ) * .72 + vec3( .0030, .0023, .0017 );
#include <opaque_fragment>`)};function N(G){let C=G.materials;return{felt:new Xa({name:"pool",map:L("scuba_suede_diff.webp",!0,C.felt.scale),normalMap:L("scuba_suede_nor.webp",!1,C.felt.scale),normalScale:new ft(1.6,1.6),color:U(.045,.25,.12)}),leather:D("brown_leather",C.leather.scale,C.leather.tint,{normalScale:new ft(1.5,1.5)}),wood:D("sapele_veneer",C.wood.scale,C.wood.tint,{roughness:.28}),wall:F(new Fe({map:L("sapele_veneer_diff.webp",!0,C.wall.scale),color:U(...C.wall.tint)})),floor:new Fe({map:L("herringbone_parquet_diff.webp",!0,C.floor.scale),color:U(...C.floor.tint)}),brass:new le({color:U(.78,.53,.24),metalness:1,roughness:.24}),lampin:new le({color:U(.9,.85,.75),roughness:.5,side:Pe}),bulb:new Fe({color:U(30,21.6,12.6)}),shade:new Fe({color:U(3.2,2,1)}),line:new le({color:U(.62,.52,.3),roughness:.8}),thread:new le({color:U(.55,.42,.3),roughness:.8}),dark:new le({color:U(.02,.02,.02),roughness:.5}),cards:new Fe}}function k(G){let C=G.clone();return C.onBeforeCompile=O=>{O.vertexShader=O.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <project_vertex>",`#include <project_vertex>
vN = normalMatrix * normal; vE = -mvPosition.xyz;`),O.fragmentShader=O.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <opaque_fragment>",`float mid = pow( abs( dot( normalize( vN ), normalize( vE ) ) ), 1.6 ); outgoingLight *= mix( vec3( .30, .17, .09 ), vec3( .85, .74, .55 ), mid );
#include <opaque_fragment>`)},C}let W={x:0,z:.205,w:.44,h:.269},H=null;function Z(G){G.uniforms.mark={value:H||(H=L("felt_mark.webp",!1))},G.uniforms.inkColor=sa.ink,G.vertexShader=G.vertexShader.replace("#include <common>",`#include <common>
varying vec2 onTable;`).replace("#include <project_vertex>",`#include <project_vertex>
onTable = ( modelMatrix * vec4( transformed, 1. ) ).xz;`),G.fragmentShader=G.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 onTable; uniform sampler2D mark; uniform vec3 inkColor;`).replace("#include <map_fragment>",`#include <map_fragment>
{ vec2 q = ( onTable - vec2( ${W.x.toFixed(3)}, ${W.z.toFixed(3)} ) ) / vec2( ${W.w.toFixed(3)}, ${W.h.toFixed(3)} ) + .5; vec2 in2 = step( abs( q - .5 ), vec2( .5 ) ); float ink = texture2D( mark, q ).r * in2.x * in2.y; float weave = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, inkColor * ( .06 + weave * 1.5 ), ink * .52 ); }
{ float d = length( onTable * vec2( .72, 1.15 ) ); diffuseColor.rgb *= mix( 1.3, .3, smoothstep( .0, 1.0, d ) ); }`)}function lt(G,C,O,$=null){if(G.isMeshBasicMaterial&&!G.map)return G;let tt=G.clone();return tt.lightMap=C,tt.lightMapIntensity=O*Math.PI,tt.isMeshBasicMaterial?(tt.onBeforeCompile=V,tt):(tt.onBeforeCompile=it=>{G.name==="pool"&&Z(it),$&&(it.uniforms.dye=$,it.fragmentShader=it.fragmentShader.replace("#include <common>",`#include <common>
uniform vec4 dye;`).replace("#include <map_fragment>","#include <map_fragment>"+nm)),it.fragmentShader=it.fragmentShader.replace("#include <lights_fragment_maps>",Vt.lights_fragment_maps.replace("irradiance += getIBLIrradiance( geometryNormal );","")+`
#if defined(USE_LIGHTMAP) && defined(RE_IndirectSpecular)
 float lmL = clamp(dot(lightMapIrradiance, vec3(.33)) * 14., .06, 1.); radiance *= lmL;
 #ifdef USE_CLEARCOAT
 clearcoatRadiance *= lmL;
 #endif
#endif`)},tt.customProgramCacheKey=()=>"baked-"+G.name+($?"-dye":""),tt)}let rt=null,Et=[],Y=null,ut=new jc,_t=null,Nt=null,xt=null,Xt=null,Re=null,Dt=null,re=null,_e=!1;async function ee(G,{next:C=null,look:O=null,breathe:$=null}={}){M.itemStart("scene");let tt=new _o(M),it=await(await fetch(Tn("scene.json"))).json(),[ht,ct,et,...Ft]=await Promise.all([new Bc(M).loadAsync(Tn("env.hdr")),tt.loadAsync(Tn("scene.glb")),tt.loadAsync(Tn("gifts/cake.gltf")),...[...new Set(["marek",...Object.values(G)])].filter(Boolean).map(It=>kd(tt,It))]),gt=Object.fromEntries(await Promise.all(Yp.map(async It=>{let[ke,Ln]=await Promise.all([tt.loadAsync(Tn("hands/"+It+".gltf")),fetch(Tn("hands/"+It+".json")).then(hi=>hi.json())]);return[It,{data:Ln,copy:()=>qr(ke.scene)}]})));ht.mapping=Vs;let ot=new Gr(h);u.environment=ot.fromEquirectangular(ht).texture,ht.dispose();let Bt=N(it),de=[],pe=Object.assign([],{room:[]}),Pn=null;ct.scene.traverse(It=>{var hi;if(!It.isMesh)return;let ke=["props",...Object.keys(it.lightmaps)].find(la=>It.name.startsWith(la)||It.parent&&It.parent.name.startsWith(la));if(ke==="props"){de.push(It);return}let Ln=Bt[hi="lm_"+ke]||(Bt[hi]=Object.assign(L("lm_"+ke+".webp",!0),{channel:1}));It.userData.kind=It.material.name,It.userData.shade=It.material.name==="shade"||It.material.name==="lampshade",It.material=lt(Bt[It.material.name]||Bt.dark,Ln,it.lightmaps[ke],ke==="table"?sa[It.userData.kind]:null),ke==="table"&&pe.push(It),(ke==="room"||It.userData.shade)&&pe.room.push(It),It.userData.kind==="brass"&&(Pn=It),It.receiveShadow=!0,It.castShadow=ke==="table"&&It.material.name!=="felt"}),ct.scene.traverse(It=>{It.isMesh&&It.userData.shade&&(It.material=k(It.material))});for(let It of de)It.removeFromParent();u.add(ct.scene);let Kn=jp(u,ct.scene);Xt=new uh(pe),Re=new fh(u,[...pe.room,...Kn],Pn,y,It=>new as().loadAsync(Tn(It)).then(ke=>(ke.colorSpace=Ce,ke))),O&&(Xt.use(O.table),await Re.use(O.room)),Dt=new dh(u),rt=await Zp(u,Object.fromEntries(Ft.map(It=>[It.name,It])),gt,G,$),_t=new Wc(L),u.add(_t),xt=new Zc(u,{tex:L,cake:et.scene});let xh=Object.fromEntries(na.map(([It,,ke,Ln,hi])=>[It,{x:ke,z:Ln,yaw:hi}]));if(Et=Object.values(rt),Nt=new oh(u,Et,_t,xt),Y=new(e?$c:$r)({scene:u,chips:_t,materials:Ep(L),people:rt,sound:ut,gifts:xt,seats:xh,chairs:Op(ct.scene,na),camera:{position:()=>d.position,name:()=>c,shot:It=>{if(It==="odejscie")f.shut=!0,je=!0,r.free?.(!1);else if(f.shut)return;je&&_(It)}}}),Y.shine=Dt,M.itemEnd("scene"),await T,$?await h.compileAsync(u,d):h.compile(u,d),!!C){for(let[It]of na)G[It]||Y.chairs[It].put(.14,.22);re=new ah({load:It=>Sn(It,gt),free:be,next:C}),Y.gone=It=>re.out(It),re.begin(Object.entries(G).filter(([It,ke])=>ke&&It!=="dealer").map(([,It])=>It))}}let He=new _o,Ee=()=>new Promise(G=>{setTimeout(G,40)});async function Sn(G,C){let O=await kd(He,G),$=rh(u,"guest",O,C,0,3,0),tt=null;for(;!tt;){await Ee();let it=$.next();it.done&&(tt=it.value)}tt.place.visible=!1,Y.cast[G]=tt,await h.compileAsync(tt.place,d,u);for(let it of tt.pictures)await Ee(),h.initTexture(it);Et.push(tt)}function be(G){let C=Y.cast[G];if(!C)return;delete Y.cast[G];let O=Et.indexOf(C);O>=0&&Et.splice(O,1),Kp(C,rt.you.pictures)}let Ye=new P,Le=new Map;function pn(){let G=at.plates;if(!G||!rt)return;let C=s,O=a,$=c==="karty",tt=C<520?134:74,it=[],ht=Y&&Y.shown.size>0&&["caly","stol","gracz","odejscie"].includes(c);for(let[ct]of na){if(ct==="dealer")continue;if(!rt[ct]){G.plate(ct,0,0,!1),Le.delete(ct);continue}rt[ct].bones.head.getWorldPosition(Ye),Ye.y+=.33,Ye.project(d);let et=(Ye.x*.5+.5)*C,Ft=(.5-Ye.y*.5)*O,gt=Ye.z<1;if(Y&&Y.shown.has(ct)){let ot=G.size(ct),Bt=ot[0]||96,de=ot[1]||96;if(gt&&(ht||et>-30&&et<C+30&&Ft<O*.62)){it.push({id:ct,x:et,y:Ft,sw:Bt+6,sh:de+6});continue}Le.delete(ct)}G.plate(ct,Math.min(C-52,Math.max(52,et)),Math.max(tt,Ft),!$&&gt&&et>-30&&et<C+30&&Ft<O*.62)}it.length?En(it,C,O,tt-22):Le.clear()}function En(G,C,O,$){let tt=O*(C<O?.6:.66),it=ct=>{ct.x=Math.min(C-ct.sw/2,Math.max(ct.sw/2,ct.x)),ct.y=Math.min(tt-ct.sh/2,Math.max($+ct.sh/2,ct.y))},ht=!1;G.forEach(it);for(let ct=0;ct<24&&!ht;ct+=1){ht=!0;for(let et=0;et<G.length;et+=1)for(let Ft=et+1;Ft<G.length;Ft+=1){let gt=G[et],ot=G[Ft],Bt=ot.x-gt.x,de=ot.y-gt.y,pe=(gt.sw+ot.sw)/2-Math.abs(Bt),Pn=(gt.sh+ot.sh)/2-Math.abs(de);if(!(pe<=.5||Pn<=.5)){if(ht=!1,pe<Pn||tt-$<gt.sh+ot.sh){let Kn=(Bt<0?-1:1)*pe/2;gt.x-=Kn,ot.x+=Kn}else{let Kn=(de<0?-1:1)*Pn/2;gt.y-=Kn,ot.y+=Kn}it(gt),it(ot)}}}if(!ht){let ct=Math.max(1,Math.floor((tt-$)/Math.max(...G.map(gt=>gt.sh)))),et=Math.ceil(G.length/ct),Ft=G.slice().sort((gt,ot)=>gt.y-ot.y);for(let gt=0;gt<ct;gt+=1){let ot=Ft.slice(gt*et,(gt+1)*et).sort((pe,Pn)=>pe.x-Pn.x),Bt=Math.max(0,C-ot.reduce((pe,Pn)=>pe+Pn.sw,0))/Math.max(1,ot.length-1),de=ot.length>1?0:C/2-(ot[0]?.sw||0)/2;for(let pe of ot)pe.x=de+pe.sw/2,pe.y=$+pe.sh*(gt+.5),de+=pe.sw+Bt}}for(let ct of G){let et=Le.get(ct.id);et&&(ct.x=et.x+(ct.x-et.x)*.25,ct.y=et.y+(ct.y-et.y)*.25),Le.set(ct.id,{x:ct.x,y:ct.y}),at.plates.plate(ct.id,ct.x,ct.y,c!=="karty")}}let je=!0,z=0,mn=0,xe={triangles:0},ue=0,pt=0,De=new gi,kt=new Pt;function Ht(G,C=!1){if(ue+=G,r.afterStep?.(G,C),v.t<1){v.t=Math.min(1,v.t+G/1.1);let O=v.t*v.t*(3-2*v.t);f.place.lerpVectors(v.a,v.b,O),f.free||f.target.lerpVectors(v.ta,v.tb,O),d.fov!==v.vb&&(d.fov=v.va+(v.vb-v.va)*O,d.updateProjectionMatrix()),w.uniforms.focus.value=v.fa+(v.fb-v.fa)*O,h.toneMappingExposure+=((c==="karty"?1.75:1)*lm-h.toneMappingExposure)*O,w.uniforms.exposure.value=h.toneMappingExposure}rt&&rt.you.leaning(f.lean),f.update(G),Tp(G),at.everyFrame?.(G),Y&&!at.meter?Y.tick(ue):rt&&Jp(Object.values(rt),ue,d),rt&&(pt+=1,d.updateMatrixWorld(),De.setFromProjectionMatrix(kt.multiplyMatrices(d.projectionMatrix,d.matrixWorldInverse)),Et.forEach((O,$)=>{O.walker&&!O.walker.place.visible||(O.late=(O.late||0)+G,!(!n&&!De.intersectsObject(O.head)&&(pt+$)%4)&&(O.update(ue,O.late),O.late=0))})),Dt&&Y&&Dt.tick(G,Y.open()),xt&&xt.tick(ue),Nt&&Nt.update(),w.uniforms.time.value=ue}function I(G){let C=performance.now();Ht(G),mn=performance.now()-C,p+=1;let O=Et.some($=>$.speed>.12);(n||p>=(O?2:8))&&(m.shadow.needsUpdate=!0,p=0),o==="high"?(w.uniforms.tDepth.value=x.depthTexture,h.setRenderTarget(x),h.render(u,d),xe={triangles:h.info.render.triangles},h.autoClear=!1,w.render(h,null,x),h.autoClear=!0):(h.setRenderTarget(null),h.render(u,d),xe={triangles:h.info.render.triangles}),pn()}let E=0;function X(G,C){C||(E=Math.max(0,E+(G>44?1:-.5)),E>45&&l>1.25&&(l-=.25,E=0,b()))}let st=!1,nt=()=>r.behind?.()||0;async function dt(){st=!0;for(let G=0;G<400&&nt()>1&&!at.yourTurn&&!_e;G+=1)Ht(.05,!0),await new Promise(C=>{let O=new MessageChannel;O.port1.onmessage=C,O.port2.postMessage(0)});r.caughtUp?.(at.yourTurn),st=!1}function mt(G){if(_e||(requestAnimationFrame(mt),document.hidden||st||at.paused))return;if(nt()>4&&!at.yourTurn){dt();return}let C=G-z,O=f.active||at.meter,$=at.yourTurn&&v.t>=1&&G-at.waiting>3e3;C<(O?13:$?46:30)||(I(Math.min(.05,Math.max(0,C/1e3))*at.tempo),C>50&&C<1e3&&r.afterStep?.(C/1e3-.05,!1),o==="low"&&!at.meter&&C<500&&X(C,$),z=G,at.meter&&C<1e3&&at.meter.frame(C,mn,xe))}async function j(G,C=12,O=!0){let $=Math.max(1,Math.round(G*C));for(let tt=0;tt<$;tt+=1)O&&tt===$-1?I(1/C):Ht(1/C),await null,await null,await null,await new Promise(it=>{let ht=new MessageChannel;ht.port1.onmessage=it,ht.port2.postMessage(0)})}function Q(){_e=!0,ut.close(),Ap(),u.traverse(G=>{if(G.isMesh){G.geometry.dispose();for(let C of[G.material].flat()){for(let O of Object.values(C))O?.isTexture&&O.dispose();C.dispose()}}}),u.environment?.dispose(),x.dispose(),h.dispose(),h.forceContextLoss()}b(),_(c,!0);let at={yourTurn:!1,waiting:0,tempo:1,paused:!1,meter:null,plates:r.plates||null,everyFrame:r.everyFrame||null,start:ee,close:Q,resize:b,go:_,step:Ht,frame:I,catchUp:dt,run:j,sound:ut,renderer:h,camera:d,controls:f,scene:u,busy:()=>Rp()>0||Et.some(G=>G.keep||G.carrying||G.films?.R||G.films?.L),play:()=>{z=performance.now(),requestAnimationFrame(mt)},cut:()=>{v.t=Math.max(v.t,.999)},home:()=>{je=!0,r.free?.(!1),_("gracz")},setQuality:G=>{o=G,b()},focus:G=>{w.uniforms.focus.value=G},get quality(){return o},get shot(){return c},get still(){return n},get director(){return Y},get people(){return rt},get crowd(){return Et},get chips(){return _t},get gifts(){return xt},get shine(){return Dt},get themes(){return Xt},get rooms(){return Re},get foyer(){return re}};return at}var fn=(r,t,e)=>{let n=document.createElement(r);return n.className=t,e!==void 0&&(n.textContent=e),n},xs=["you","p1","p2","p3","p4","p5"],VM={S:"\u2660",H:"\u2665",D:"\u2666",C:"\u2663"},um={pl:{FOLD:"Pas",CHECK:"Czeka",CALL:"Sprawdza",BET:"Stawia",RAISE:"Podbija",allIn:"All in",blind:"Blind",pot:"Pula",you:"Ty"},en:{FOLD:"Fold",CHECK:"Check",CALL:"Call",BET:"Bet",RAISE:"Raise",allIn:"All in",blind:"Blind",pot:"Pot",you:"You"}};function dm(r,{lang:t="en"}={}){let e=um[t]||um.en,n=new Intl.NumberFormat(t),i=fn("div","table3d-plates"),s={};i.hidden=!0;let a=fn("div","table3d-pot");i.append(a);for(let x of xs){let w=fn("div","table3d-plate"+(x==="you"?" table3d-plate--you":"")),b=fn("div","table3d-plate__head"),S=fn("span","table3d-plate__name"),v=fn("span","table3d-plate__dealer","D"),_=fn("div","table3d-plate__line"),M=fn("strong","table3d-plate__stack"),T=fn("span","table3d-plate__act"),R=fn("div","table3d-plate__open"),L=fn("div","table3d-plate__hand"),U=fn("div","table3d-plate__clock"),D=fn("i","table3d-plate__bar");b.append(S,v),_.append(M,T),U.append(D),w.append(b,_,R,L,U),v.hidden=T.hidden=R.hidden=L.hidden=U.hidden=w.hidden=!0,i.append(w),s[x]={box:w,name:S,dealer:v,stack:M,act:T,open:R,hand:L,track:U,bar:D,user:null,seen:!1,x:0,y:0,size:null}}r.append(i);let o=(x,w)=>{x.textContent!==w&&(x.textContent=w)},l=x=>{x.size=null},c=x=>{let w=!!x.user&&(x.seen||x===s.you);x.box.hidden===w&&(x.box.hidden=!w,l(x))},h=(x,w,b="")=>{o(x.act,w||""),x.act.hidden=!w,x.act.dataset.kind=b,l(x)},u=x=>{for(let w of xs)x&&s[w].user&&(o(s[w].stack,n.format(x[w]||0)),l(s[w]))},d=x=>{a.hidden=!(x>0),x>0&&o(a,e.pot+" "+n.format(x))},f=x=>{for(let w of xs)s[w].box.classList.toggle("is-turn",w===x),w!==x&&(s[w].track.hidden=!0)},m=x=>{for(let w of xs)s[w].dealer.hidden=w!==x},y=(x,w,b)=>{let S=s[x];S.open.replaceChildren(...(w||[]).map(v=>{let _=fn("span","table3d-card"+("HD".includes(v[1])?" is-red":""));return _.append(fn("b","",v[0]==="T"?"10":v[0]),fn("i","",VM[v[1]]||"")),_})),S.open.hidden=!w,o(S.hand,b?.name||""),S.hand.hidden=!b?.name,w&&h(S,""),l(S)},g=()=>{for(let x of xs)h(s[x],""),y(x,null,null),s[x].box.classList.remove("is-folded","is-winner")},p=x=>s[x].box.classList.add("is-folded");return{show(x){i.hidden=!x},people(x,w){for(let b of xs){let S=s[b],v=x[b]?w(x[b]):null;S.user=x[b]||null,o(S.name,b==="you"?e.you:v?.name||""),c(S),l(S)}},away(x,w){let b=s[x];b.user===w&&(b.user=null,b.box.classList.remove("is-turn","is-folded","is-winner"),c(b))},state(x){g(),u(x.stacks),m(x.button),x.folded.forEach(w=>w&&p(w)),f(x.actor);for(let[w,b]of Object.entries(x.shown))y(w,b,null);d(x.pot)},hand(x){g(),m(x.button),u(x.stacks),f(null),d(0)},turn:f,street(){f(null);for(let x of xs)!s[x].box.classList.contains("is-folded")&&s[x].act.dataset.kind!=="allin"&&h(s[x],"")},stacks:u,reveal:y,event(x){if(x.stacks&&u(x.stacks),x.pot!==void 0&&d(x.pot),x.type==="blind"&&h(s[x.who],e.blind+" "+n.format(x.amount)),x.type!=="action")return;f(null);let w=x.amount>0?" "+n.format(x.amount):"";h(s[x.who],(x.allIn?e.allIn:e[x.action])+w,x.allIn?"allin":x.action.toLowerCase()),x.action==="FOLD"&&p(x.who)},award(x,w){f(null);for(let b of w)s[b].box.classList.add("is-winner"),h(s[b],"+"+n.format(x[b]||0),"win")},clock(x,w){let b=x&&w(x.userId),S=b&&s[b];if(!S||!(x.totalMs>0)){for(let v of xs)s[v].track.hidden=!0;return}S.track.hidden=!1,S.track.classList.toggle("is-short",x.leftMs<5e3),S.bar.style.transform="scaleX("+Math.max(0,Math.min(1,x.leftMs/x.totalMs)).toFixed(3)+")"},plate(x,w,b,S){let v=s[x];if(x==="you"||(v.seen!==S&&(v.seen=S,c(v)),!S||!v.user))return;let _=Math.round(w),M=Math.round(b);_===v.x&&M===v.y||(v.x=_,v.y=M,v.box.style.transform="translate("+_+"px,"+M+"px) translate(-50%,-50%)")},size(x){let w=s[x];return w.box.hidden?[0,0]:w.size||(w.size=[w.box.offsetWidth,w.box.offsetHeight])},close(){i.remove()}}}var GM={PREFLOP:"FLOP",FLOP:"TURN",TURN:"RIVER"},WM=new Set(["PREFLOP","FLOP","TURN","RIVER"]);function sn(r){return!!r&&typeof r=="object"&&!Array.isArray(r)}function Eo(r,t){return Object.prototype.hasOwnProperty.call(r,t)}function aa(r,t){return r.length===t.length&&r.every((e,n)=>e===t[n])}function mh(r,t,e){return Object.keys(r).length===e.length&&e.every(n=>Eo(r,n)&&r[n]===t[n])}function tr(r){return typeof r=="number"?r:typeof r=="string"&&r.trim()?Number(r):NaN}function Gd(r){return Object.fromEntries(Object.entries(r).filter(([,t])=>t===null||["string","number","boolean"].includes(typeof t)))}function gh(r){if(!sn(r))return null;let t={};return typeof r.handle=="string"&&(t.handle=r.handle),typeof r.displayName=="string"&&(t.displayName=r.displayName),sn(r.avatar)&&(t.avatar=Gd(r.avatar)),typeof r.supporterBadge=="string"&&(t.supporterBadge=r.supporterBadge),t}function XM(r){return r.map(t=>({userId:t.userId,seatNo:t.seatNo,status:t.status,isBot:t.isBot,profile:gh(t.profile),botProfile:t.botProfile}))}function fm(r){let t={};for(let[e,n]of Object.entries(r))t[e]=Array.isArray(n)?n.slice():null;return t}function mm(r){return{handId:r.handId,phase:r.phase,button:r.button,seats:XM(r.seats),stacks:{...r.stacks},bets:{...r.bets},pot:r.pot,board:r.board.slice(),hole:fm(r.hole),shown:fm(r.shown),folded:r.folded.slice(),actor:r.actor}}function qM(r){return{...mm(r),tableId:r.tableId,stateVersion:r.stateVersion,viewerId:r.viewerId,dealerSeatNo:r.dealerSeatNo,potTotal:r.potTotal,turn:{...r.turn},lastActions:{...r.lastActions},showdown:r.showdown?{...r.showdown,winners:r.showdown.winners.slice(),potsAwarded:r.showdown.potsAwarded.map(t=>({amount:t.amount,winners:t.winners.slice(),eligibleUserIds:t.eligibleUserIds.slice()})),...r.showdown.revealedShowdownParticipants?{revealedShowdownParticipants:r.showdown.revealedShowdownParticipants.map(t=>({userId:t.userId,holeCards:t.holeCards.slice()}))}:{}}:null,handSettlement:r.handSettlement?{...r.handSettlement,...r.handSettlement.uncalledReturn?{uncalledReturn:{...r.handSettlement.uncalledReturn}}:{},payouts:sn(r.handSettlement.payouts)?{...r.handSettlement.payouts}:r.handSettlement.payouts}:null}}function YM(r){if(!sn(r)||!sn(r.public)||!sn(r.public.hand))return null;let t=r.public,e=t.hand,n=typeof r.table?.tableId=="string"?r.table.tableId:"",i=Number.isInteger(r.stateVersion)?r.stateVersion:0,s=typeof r.you?.userId=="string"&&r.you.userId?r.you.userId:null,a=typeof e.handId=="string"&&e.handId?e.handId:null,o=typeof e.status=="string"&&e.status?e.status.trim().toUpperCase():null,l=Number.isInteger(e.dealerSeatNo)?e.dealerSeatNo:null,c=Array.isArray(t.board?.cards)?t.board.cards.filter(N=>typeof N=="string"):[],h=[],u=new Set;for(let N of Array.isArray(t.seats)?t.seats:[])!sn(N)||typeof N.userId!="string"||!N.userId||!Number.isInteger(N.seatNo)||u.has(N.userId)||(u.add(N.userId),h.push({userId:N.userId,seatNo:N.seatNo,status:typeof N.status=="string"&&N.status?N.status.trim().toUpperCase():"ACTIVE",isBot:N.isBot===!0,profile:gh(N.profile),botProfile:typeof N.botProfile=="string"&&N.botProfile?N.botProfile:null}));h.sort((N,k)=>N.seatNo-k.seatNo||N.userId.localeCompare(k.userId));let d=sn(t.stacks)?t.stacks:{},f=sn(t.betThisRoundByUserId)?t.betThisRoundByUserId:{},m={},y={},g=new Set,p=[],x=0;for(let N of h){let k=N.userId,W=tr(d[k]);m[k]=Number.isFinite(W)&&W>=0?W:0,Eo(f,k)&&N.status!=="WAITING_NEXT_HAND"&&N.status!=="OUT_OF_CHIPS"&&g.add(k),N.status==="FOLDED"&&p.push(k);let H=o!=="SETTLED"&&Eo(f,k)?tr(f[k]):0;y[k]=Number.isFinite(H)&&H>=0?H:0,x+=y[k]}let w=tr(t.pot?.total),b=Number.isFinite(w)&&w>=0?w:0,S=!a||o==="SETTLED"?0:b-x,v=(l!==null?h.find(N=>N.seatNo===l)?.userId:null)??null,_=sn(t.turn)?t.turn:{},M={userId:typeof _.userId=="string"&&_.userId?_.userId:null,startedAt:Number.isFinite(_.startedAt)?_.startedAt:null,deadlineAt:Number.isFinite(_.deadlineAt)?_.deadlineAt:null},T={};if(sn(t.lastBettingRoundActionByUserId))for(let[N,k]of Object.entries(t.lastBettingRoundActionByUserId))typeof k=="string"&&k&&(T[N]=k);let R=null,L={};if(sn(t.showdown)){let N=t.showdown,k=typeof N.reason=="string"?N.reason:null;if(R={handId:typeof N.handId=="string"?N.handId:null,reason:k,potAwardedTotal:Number.isFinite(tr(N.potAwardedTotal))?tr(N.potAwardedTotal):0,winners:Array.isArray(N.winners)?N.winners.filter(W=>typeof W=="string"):[],potsAwarded:Array.isArray(N.potsAwarded)?N.potsAwarded.filter(sn).map(W=>({amount:Number.isFinite(tr(W.amount))?tr(W.amount):0,winners:Array.isArray(W.winners)?W.winners.filter(H=>typeof H=="string"):[],eligibleUserIds:Array.isArray(W.eligibleUserIds)?W.eligibleUserIds.filter(H=>typeof H=="string"):[]})):[]},k!=="all_folded"&&Array.isArray(N.revealedShowdownParticipants)){let W=[];for(let H of N.revealedShowdownParticipants){if(!sn(H)||typeof H.userId!="string"||!Array.isArray(H.holeCards))continue;let Z=H.holeCards.filter(lt=>typeof lt=="string");Z.length===2&&(W.push({userId:H.userId,holeCards:Z}),L[H.userId]=Z.slice())}W.length&&(R.revealedShowdownParticipants=W)}}let U=null;if(sn(t.handSettlement)){let N=t.handSettlement;U={handId:typeof N.handId=="string"?N.handId:null,settledAt:typeof N.settledAt=="string"?N.settledAt:null,payouts:sn(N.payouts)?Gd(N.payouts):null,...sn(N.uncalledReturn)?{uncalledReturn:Gd(N.uncalledReturn)}:{}}}let D=Array.isArray(r.private?.holeCards)?r.private.holeCards.filter(N=>typeof N=="string"):[],F=s&&g.has(s)&&D.length===2?D.slice():[],V={};for(let N of h)g.has(N.userId)&&N.status!=="FOLDED"&&(V[N.userId]=N.userId===s&&F.length===2?F.slice():null);return{tableId:n,stateVersion:i,viewerId:s,handId:a,phase:o,dealerSeatNo:l,button:v,seats:h,stacks:m,bets:y,pot:S,potTotal:b,board:c,hole:V,shown:L,folded:p,actor:M.userId,turn:M,lastActions:T,showdown:R,handSettlement:U,_dealtIn:g,_viewerCards:F}}function pm(r,t,e,n,i,s,a){let o=t.showdown?.reason==="all_folded"?{extra:!0}:{};for(let[u,d,f]of[["FLOP",3,0],["TURN",4,3],["RIVER",5,4]])r.board.length<d&&t.board.length>=d&&a.push({type:"street",street:u,cards:t.board.slice(f,d),board:t.board.slice(0,d),pot:e,...o});if(t.showdown?.reason!=="all_folded"){let u={},d={};for(let[f,m]of Object.entries(t.shown)){u[f]=m.slice();try{d[f]=s(m.slice(),t.board.slice())}catch{d[f]=null}}a.push({type:"showdown",hands:u,best:d})}for(let u of i.pots){if(u.kind!=="return")continue;let d=u.recipients[0].userId;n[d]=(n[d]??0)+u.amount,a.push({type:"refund",who:d,amount:u.amount})}let l=[],c={};for(let u of i.pots){if(u.kind==="return")continue;let d=u.recipients.map(y=>y.userId),f={};for(let y of u.recipients)f[y.userId]=y.amount,c[y.userId]=(c[y.userId]||0)+y.amount,n[y.userId]=(n[y.userId]??0)+y.amount;let m=l[l.length-1];if(m&&aa(m.winners,d)){m.amount+=u.amount;for(let y of d)m.shares[y]+=f[y]}else l.push({amount:u.amount,winners:d,shares:f})}let h=t.showdown?.winners?.length?t.showdown.winners.filter(u=>Eo(c,u)):Object.keys(c);a.push({type:"award",pots:l,winners:h,amounts:c,stacks:{...n}}),a.push({type:"end",handId:t.handId,stacks:{...n}})}function KM(r,t){if(r.handId!==null&&r.phase!=="SETTLED"||t.phase!=="PREFLOP"||t.board.length>0||Object.keys(t.lastActions).length>0)return null;let e=t.seats.filter(p=>t._dealtIn.has(p.userId)),n=e.findIndex(p=>p.userId===t.button);if(n===-1||e.length<2)return null;let i=e.map((p,x)=>e[(n+1+x)%e.length].userId),[s,a]=i.length===2?[t.button,i[0]]:[i[0],i[1]],o=t.bets[s]??0,l=t.bets[a]??0;if(o<=0||l<=0||t.potTotal!==o+l||t.seats.some(p=>p.userId!==s&&p.userId!==a&&t.bets[p.userId]!==0))return null;let c=[],h=new Map(r.seats.map(p=>[p.userId,p])),u=new Map(t.seats.map(p=>[p.userId,p])),d={...r.stacks},f={};for(let p of r.seats)if(!u.has(p.userId)){let x=d[p.userId]??0;delete d[p.userId],c.push({type:"leave",who:p.userId,amount:x,stacks:{...d}})}let m=p=>t.stacks[p]+(p===s?o:p===a?l:0);for(let p of t.seats)if(f[p.userId]=0,!h.has(p.userId)){let x=m(p.userId);d[p.userId]=x,c.push({type:"join",who:p.userId,seatNo:p.seatNo,isBot:p.isBot,profile:gh(p.profile),amount:x,stacks:{...d}})}for(let p of t.seats){if(!h.has(p.userId))continue;let x=m(p.userId),w=d[p.userId]??0;if(x<w)return null;x>w&&(d[p.userId]=x,c.push({type:"rebuy",who:p.userId,amount:x-w,stacks:{...d}}))}c.push({type:"hand",handId:t.handId,button:t.button,order:i.slice(),stacks:{...d}});let y=0;for(let[p,x]of[[s,o],[a,l]])d[p]-=x,f[p]+=x,y+=x,c.push({type:"blind",who:p,amount:x,bets:{...f},stacks:{...d},pot:y});let g=t.viewerId&&t._dealtIn.has(t.viewerId)&&t._viewerCards.length===2?t._viewerCards.slice():null;if(c.push({type:"deal",order:i.slice(),you:g}),t.turn.userId){if(!t._dealtIn.has(t.turn.userId)||t.stacks[t.turn.userId]<=0)return null;c.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt})}else if(i.length!==2||t.stacks[s]>0&&t.stacks[a]>0)return null;return c}function ZM(r,t,e,n){if(t.dealerSeatNo!==r.dealerSeatNo)return null;let i=new Map(r.seats.map(_=>[_.userId,_])),s=new Map(t.seats.map(_=>[_.userId,_])),a={...r.stacks},o={...r.bets},l=[],c=r.turn.userId,h=!1;for(let _ of r.seats)if(!s.has(_.userId))if(!r._dealtIn.has(_.userId)||_.status==="FOLDED"){let M=a[_.userId]??0;delete a[_.userId],delete o[_.userId],l.push({type:"leave",who:_.userId,amount:M,stacks:{...a}})}else if(_.userId===c&&WM.has(r.phase)&&!h)h=!0;else return null;for(let _ of t.seats)if(!i.has(_.userId)){if(t._dealtIn.has(_.userId))return null;a[_.userId]=t.stacks[_.userId],o[_.userId]=0,l.push({type:"join",who:_.userId,seatNo:_.seatNo,isBot:_.isBot,profile:gh(_.profile),amount:t.stacks[_.userId],stacks:{...a}})}if(r.phase==="SETTLED"){if(t.phase!=="SETTLED"||t.potTotal!==r.potTotal||!aa(r.board,t.board))return null;for(let _ of t.seats)if(i.has(_.userId)){if(t.stacks[_.userId]<a[_.userId])return null;if(t.stacks[_.userId]>a[_.userId]){let M=t.stacks[_.userId]-a[_.userId];a[_.userId]=t.stacks[_.userId],l.push({type:"rebuy",who:_.userId,amount:M,stacks:{...a}})}}return l}let u={};if(t.phase==="SETTLED")for(let[_,M]of Object.entries(e.byUserId))u[_]=M.reduce((T,R)=>T+R.amount,0);let d=h||t.phase!==r.phase||!aa(r.board,t.board)||t.potTotal!==r.potTotal;for(let _ of t.seats){if(!i.has(_.userId))continue;let M=_.userId,T=_.status==="FOLDED"==(i.get(M).status==="FOLDED"),R=t.phase!==r.phase||t.bets[M]===o[M]&&t.lastActions[M]===r.lastActions[M],L=t.stacks[M]===a[M]+(u[M]||0);if(M===c){(!L||!T||!R)&&(d=!0);continue}if(!L||!T||!R)return null}if(!d)return t.turn.userId!==r.turn.userId?null:(t.turn.userId&&(t.turn.startedAt!==r.turn.startedAt||t.turn.deadlineAt!==r.turn.deadlineAt)&&l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l);if(r.turn.userId===null)return r.phase!=="PREFLOP"||t.phase!=="SETTLED"||r._dealtIn.size!==2||t.board.length!==5||e.totalAmount!==r.potTotal?null:(pm(r,t,r.potTotal,a,e,n,l),l);if(!c||!r._dealtIn.has(c))return null;let f=Math.max(0,...Object.values(r.bets)),m=r.bets[c]??0,y=t.phase==="SETTLED"?e.totalAmount-r.potTotal:a[c]-(h?a[c]:t.stacks[c]);if(y<0||y>a[c]||!h&&t.stacks[c]!==a[c]-y+(u[c]||0)||h&&(y!==0||(u[c]||0)!==0))return null;let g=h||s.get(c)?.status==="FOLDED",p;if(y===0)if(g){if(i.get(c).status==="FOLDED")return null;p="FOLD"}else{if(f!==m)return null;p="CHECK"}else{if(g)return null;let _=m+y;if(f===0)p="BET";else if(_<=f){if(_<f&&a[c]-y>0)return null;p="CALL"}else p="RAISE"}let x=r.potTotal+y;if(a[c]-=y,o[c]+=y,l.push({type:"action",who:c,action:p,allIn:y>0&&a[c]===0,amount:y,bets:{...o},stacks:{...a},pot:x}),h){let _=a[c];delete a[c],delete o[c],l.push({type:"leave",who:c,amount:_,stacks:{...a}})}let w=Math.max(f,m+y),b=r.seats.map(_=>_.userId).filter(_=>r._dealtIn.has(_)&&i.get(_).status!=="FOLDED"&&!(_===c&&p==="FOLD")&&(a[_]??0)>0),S=()=>{if(b.length===0)return!0;let _=M=>M===c?m+y:r.bets[M]??0;return b.some(M=>_(M)!==w)?!1:b.length===1||w>0||b.every(M=>M===c||r.lastActions[M]!=null)};if(t.phase==="SETTLED")return x!==e.totalAmount||t.showdown?.reason!=="all_folded"&&(!S()||r.phase!=="RIVER"&&b.length>1)?null:(pm(r,t,x,a,e,n,l),l);if(t.phase===r.phase)return!aa(r.board,t.board)||t.potTotal!==x||!t.turn.userId||t.turn.userId===c?null:(l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l);if(Object.keys(t.lastActions).length>0)return null;let v=r.board.length+(t.phase==="FLOP"?3:1);return t.phase!==GM[r.phase]||!S()||!t.turn.userId||t.potTotal!==x||t.board.length!==v||!aa(r.board,t.board.slice(0,r.board.length))?null:(l.push({type:"street",street:t.phase,cards:t.board.slice(r.board.length),board:t.board.slice(),pot:x}),l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l)}function JM(r,t,e){let{handId:n,phase:i,button:s,pot:a,actor:o}=r,l=new Map(r.seats.map(p=>[p.userId,p.seatNo])),c={...r.stacks},h={...r.bets},u=r.board.slice(),d=new Set(r.folded),f=()=>{for(let p of Object.keys(h))a+=h[p],h[p]=0},m=()=>a+Object.values(h).reduce((p,x)=>p+x,0);for(let p of e){if(p.type==="leave"){if(!l.has(p.who)||p.amount!==c[p.who])return!1;a+=h[p.who]||0,l.delete(p.who),delete c[p.who],delete h[p.who],d.delete(p.who)}else if(p.type==="join"){if(l.has(p.who))return!1;l.set(p.who,p.seatNo),c[p.who]=p.amount,h[p.who]=0}else if(p.type==="rebuy")c[p.who]+=p.amount;else if(p.type==="hand"){n=p.handId,i="PREFLOP",s=p.button,o=null,d.clear(),u=[],a=0;for(let w of Object.keys(h))h[w]=0}else if(p.type==="blind")c[p.who]-=p.amount,h[p.who]=(h[p.who]||0)+p.amount;else if(p.type==="turn")o=p.who;else if(p.type==="action")o=null,p.action==="FOLD"?d.add(p.who):p.amount>0&&(c[p.who]-=p.amount,h[p.who]=(h[p.who]||0)+p.amount);else if(p.type==="street")o=null,i=p.street,f(),u=u.concat(p.cards);else if(p.type==="showdown")o=null;else if(p.type==="refund")f(),c[p.who]+=p.amount,a-=p.amount;else if(p.type==="award"){o=null,f();for(let w of p.pots){for(let[b,S]of Object.entries(w.shares))c[b]+=S;a-=w.amount}}else if(p.type==="end"){i="SETTLED",o=null,a=0;for(let w of Object.keys(h))h[w]=0}let x=[...l.keys()];if(p.stacks&&!mh(p.stacks,c,x)||p.bets&&!mh(p.bets,h,x)||Eo(p,"pot")&&p.pot!==m())return!1}let y=t.seats.map(p=>p.userId),g=new Set(t.folded);return l.size===t.seats.length&&t.seats.every(p=>l.get(p.userId)===p.seatNo)&&n===t.handId&&i===t.phase&&s===t.button&&o===t.actor&&a===t.pot&&aa(u,t.board)&&mh(c,t.stacks,y)&&mh(h,t.bets,y)&&d.size===g.size&&[...d].every(p=>g.has(p))}function gm({settlement:r,bestHand:t=()=>null}){let e=null,n=(s,a)=>(e=s,[{type:"sync",why:a,view:mm(s)}]);function i(s,a={}){let o=YM(s);if(!o)return[];if(!e)return n(o,"first");if(a?.initial===!0)return n(o,"initial");if(o.tableId!==e.tableId||o.viewerId!==e.viewerId)return n(o,"table");if(o.stateVersion<e.stateVersion)return[];let l=new Map(e.seats.map(u=>[u.userId,u.seatNo]));if(o.seats.some(u=>l.has(u.userId)&&l.get(u.userId)!==u.seatNo))return n(o,"seat");let c=null;if(o.phase==="SETTLED"){try{c=r({showdown:o.showdown,handSettlement:o.handSettlement})}catch{c=null}if(!c||c.valid!==!0||c.handId!==o.handId)return n(o,"settlement")}let h=o.handId!==e.handId?KM(e,o):ZM(e,o,c,t);return h?JM(e,o,h)?(e=o,h):n(o,"mismatch"):n(o,"gap")}return{push:i,view:()=>e?qM(e):null}}var oa=["you","p1","p2","p3","p4","p5"],_m=new Set(["grandma","red","nadia","wiera"]),$M=12,jM=1.5,QM=12,tb=r=>String(r).toUpperCase().replace(/^10/,"T"),ci=r=>Array.isArray(r)?r.map(tb):null,_h=class{constructor(t){this.o=t,this.queue=[],this.playing=null,this.frames=0,this.at={},this.guests=new Map,this.absent=new Map,this.opened=!1,this.opening=!1,this.asleep=!1,this.closed=!1,this.hurry=null,this.failures=0,this.actor=null,this.now=t.now||(()=>performance.now()/1e3),this.rest()}rest(){this.calm=new Promise(t=>{this.calmed=t})}attach(t){this.tools=t,this.feed=gm({settlement:t.settlement,bestHand:(e,n)=>{let i=t.bestHand?.(e,n);return i?{...i,cards:ci(i.cards)||[]}:null}})}frame({payload:t,initial:e}={}){if(this.closed||!this.feed)return;let n=this.feed.push(t,{initial:e}),i=t?.table?.maxSeats??t?.maxSeats;if(Number.isInteger(i)&&i>1&&(this.size=i),!this.opened){this.open();return}if(this.asleep||!n.length||this.hurry!==null)return;if(n[0].type==="sync"){this.jump();return}this.frames+=1;let s=this.now();for(let a of n)this.queue.push({e:a,at:s,frame:this.frames});this.waited()>$M?this.jump():this.run()}visible(t){this.asleep!==!t&&(this.asleep=!t,this.o.stage.paused=!t,t&&this.opened&&this.jump())}waited(){let t=this.queue.find(e=>e.frame!==this.playing?.frame);return t?this.now()-t.at:0}behind(){if(this.hurry!==null)return 99;let t=this.waited();return t>jM&&this.mine(this.feed.view()?.actor)?Math.max(t,4.5):t}mine(t){return!!t&&t===this.at.you}chair(t){return oa.find(e=>this.at[e]===t)||null}tick(t){if(!(this.closed||!this.opened)){if(this.hurry!==null){this.hurry+=t,this.quiet=this.o.stage.busy()?0:this.quiet+1,(this.quiet>1||this.hurry>QM)&&this.calmed();return}this.o.stage.director.lag=this.waited(),this.fill(),this.o.plates.clock(this.tools.turnClock?.()||null,e=>e===this.actor?this.chair(e):null)}}chairAt(t){let e=this.size||6;return oa[((t-this.seatNo)%e+e)%e]}places(t){let e=t.seats.find(i=>i.userId===t.viewerId);if(!e)throw new Error("The player has no seat");this.seatNo=e.seatNo;let n={};for(let i of t.seats){let s=this.chairAt(i.seatNo);if(!s||n[s])throw new Error("A table of this size cannot be shown");n[s]=i.userId}return n}pick(t,e){let n=t?this.tools.seat?.(t)?.gender:null,i=this.o.crew.filter(s=>!e.has(s));return i.find(s=>n==="female"?_m.has(s):n==="male"?!_m.has(s):!0)||i[0]||null}next(t){let e=this.absent.values().next().value;return this.pick(e,t)}async open(){if(this.opening||this.closed)return;let t=this.feed.view();if(!t)return;this.opening=!0;let{stage:e,plates:n}=this.o;try{let i=this.places(t),s={dealer:"vegas"};for(let a of oa.slice(1)){if(!i[a])continue;let o=this.pick(i[a],new Set(this.guests.values()));this.guests.set(i[a],o),s[a]=o}if(this.at={...i},await e.start(s,{next:a=>this.next(a),look:this.o.look?.()||null,breathe:this.o.breathe}),this.closed)return;this.opened=!0,this.sync(),e.play(),n.show(!0),this.o.onReady?.()}catch(i){this.fail(i)}}fill(){let{foyer:t,director:e}=this.o.stage;if(!this.absent.size||!t.waiting)return;let[n,i]=this.absent.entries().next().value,s=t.waiting;this.absent.delete(n),this.guests.set(i,s),t.sat(s),e.late(n,s).catch(()=>this.jump())}gone(t){let e=this.guests.get(t);return this.guests.delete(t),e||null}async run(){if(!this.running){for(this.running=!0;this.queue.length&&!this.closed;){let t=this.playing=this.queue.shift();try{if(t.e.type==="sync"){if(await this.calm,this.closed)break;this.sync()}else await Promise.race([this.play(t.e),this.calm]);t.e.type==="end"&&(this.failures=0)}catch(e){if(this.failures+=1,this.o.onTrouble?.(e),this.failures>2){this.fail(e);break}this.jump()}}this.playing=null,this.running=!1,this.idle()}}idle(){let{stage:t}=this.o;t.yourTurn=!this.queue.length&&this.mine(this.actor),t.waiting=performance.now()}jump(){this.closed||!this.opened||(this.queue.length=0,this.queue.push({e:{type:"sync"},at:this.now(),frame:-1}),this.o.stage.yourTurn=!1,this.hurry===null&&(this.hurry=0,this.quiet=0),this.run())}sync(){let{stage:t,plates:e}=this.o,{director:n,foyer:i}=t,s=this.feed.view();this.hurry=null,this.rest();let a=this.places(s);for(let u of oa.slice(1)){if(a[u]===this.at[u]&&(n.people[u]||this.absent.has(u)))continue;let d=n.people[u],f=this.at[u];f&&f!==a[u]&&this.gone(f),this.absent.delete(u);let m=d&&a[u]!==f;m&&n.empty(u),a[u]&&!n.people[u]&&this.absent.set(u,a[u]),m&&i.out(d.guest)}for(let u of oa)a[u]?this.at[u]=a[u]:delete this.at[u];let o=(u,d=f=>f)=>Object.fromEntries(Object.entries(u||{}).map(([f,m])=>[this.chair(f),d(m,f)]).filter(([f,m])=>f&&m!==void 0)),l=o(s.hole,(u,d)=>this.mine(d)?ci(u)||void 0:!0),c=this.stacks(s.stacks),h=o(s.shown,ci);this.unit(s.stacks,s.bets,s.pot),this.actor=s.actor,n.jump({stacks:c,bets:o(s.bets),pot:s.pot,board:ci(s.board),hole:l,shown:h,folded:s.folded.map(u=>this.chair(u)).filter(Boolean),actor:this.chair(s.actor)}),t.cut?.(),e.people(this.at,u=>this.tools.seat?.(u)),e.state({stacks:c,button:this.chair(s.button),folded:s.folded.map(u=>this.chair(u)),actor:this.chair(s.actor),shown:h,pot:s.pot+Object.values(s.bets).reduce((u,d)=>u+d,0)}),this.hand=l.you||null,this.best(ci(s.board)),s.phase==="SETTLED"&&this.o.onResult?.(),this.idle()}best(t){let e=null;try{e=this.hand&&t?.length?ci(this.tools.bestHand?.(this.hand,t)?.cards):null}catch{}this.o.stage.shine?.best(e||[])}stacks(t){return Object.fromEntries(oa.map(e=>[e,this.at[e]&&t?.[this.at[e]]||0]))}unit(...t){let e=t.flatMap(i=>typeof i=="number"?[i]:Object.values(i||{})).reduce((i,s)=>i+s,0),n=1;for(;e/n>3e4;)n*=10;this.o.stage.chips.unit=n}async play(t){let{stage:e,plates:n}=this.o,{director:i,foyer:s}=e,a=t.who?this.chair(t.who):null;e.waiting=performance.now(),t.type!=="turn"&&(e.yourTurn=!1,this.actor=null);let o={...t,who:a};switch(t.stacks&&(o.stacks=this.stacks(t.stacks)),t.type){case"leave":{let l=this.gone(t.who),c=t.who;this.absent.delete(a),delete this.at[a],l&&s.leaving(l),await i.play({...o,up:()=>{this.at[a]||n.away(a,c)}});return}case"join":{let l=this.chairAt(t.seatNo),c=s.waiting;if(!l||this.at[l])throw new Error("No chair for a newcomer");this.at[l]=t.who,c?(this.guests.set(t.who,c),s.sat(c)):this.absent.set(l,t.who),n.people(this.at,h=>this.tools.seat?.(h)),n.stacks(this.stacks(t.stacks)),await i.play({...o,who:l,guest:c});return}case"hand":s.again(),this.hand=null,this.best(null),this.unit(t.stacks),n.hand({button:this.chair(t.button),stacks:o.stacks}),await i.play({type:"hand",handNo:2,stacks:o.stacks});return;case"deal":this.hand=ci(t.you),await i.play({type:"deal",you:ci(t.you),order:t.order.map(l=>this.chair(l)).filter(l=>l&&(l!=="you"||t.you))});return;case"turn":this.actor=t.who,n.turn(a),!this.queue.length&&a==="you"&&(e.yourTurn=!0),await i.play({type:"turn",who:a}),a!=="you"&&i.people[a]&&i.play({type:"think",who:a,ms:1600}).catch(()=>{});return;case"street":if(t.extra)return;n.street(),await i.play({type:"street",street:t.street,cards:ci(t.cards)}),this.best(ci(t.board));return;case"showdown":{let l={},c={};for(let[h,u]of Object.entries(t.hands)){let d=this.chair(h);d&&(l[d]=ci(u),c[d]=t.best[h])}n.turn(null),await i.play({type:"showdown",hands:l,best:c,shown:h=>n.reveal(h,l[h],c[h])});return}case"award":{let l=t.pots.map(u=>({amount:u.amount,winners:u.winners.map(d=>this.chair(d)).filter(Boolean),shares:this.stacks(u.shares)})),c=this.stacks(t.amounts),h=t.winners.map(u=>this.chair(u)).filter(Boolean);n.award(c,h),h[0]&&i.celebrate({who:h[0]}),await i.play({type:"award",pots:l,winners:h,stacks:o.stacks}),n.stacks(o.stacks),this.o.onResult?.();return}default:if(!a&&t.who)return;n.event(o),t.action==="FOLD"&&a==="you"&&(this.hand=null,this.best(null)),await i.play(o)}}fail(t){this.closed||(this.close(),this.o.onFail?.(t))}close(){this.closed=!0,this.queue.length=0,this.calmed()}};function eb({canvas:r,layer:t,base:e="/poker/table3d/",lang:n="en",crew:i=[],theme:s=null,sound:a=!0,onReady:o,onResult:l,onFail:c,onTrouble:h}){jd(e+"assets/"),document.querySelector('link[href$="table3d/table3d.css"]')||document.head.append(Object.assign(document.createElement("link"),{rel:"stylesheet",href:e+"table3d.css"}));let u=dm(t,{lang:n}),d=null,f=!1,m=hm({canvas:r,live:!0,plates:u,behind:()=>d?.behind()||0,everyFrame:b=>d?.tick(b)}),y=()=>{f||(f=!0,d.close(),r.removeEventListener("webglcontextlost",p),document.removeEventListener("pointerdown",x,!0),u.close(),m.close())},g=b=>{f||(y(),c?.(b))},p=b=>{b.preventDefault(),g(new Error("The picture was lost"))},x=()=>{document.removeEventListener("pointerdown",x,!0),m.sound.start().catch(()=>{})},w=()=>{let b=(typeof s=="function"?s():s)||"classic",S=b==="classic-casino"?"classic":b;return{table:S,room:S}};return d=new _h({stage:m,plates:u,crew:i.filter(b=>b!=="vegas"),look:w,breathe:()=>new Promise(b=>{setTimeout(b,0)}),onReady:o,onResult:l,onFail:g,onTrouble:h}),a||m.sound.toggle(),r.addEventListener("webglcontextlost",p),document.addEventListener("pointerdown",x,!0),{attach:b=>d.attach(b),frame:b=>{try{d.frame(b)}catch(S){g(S)}},link:()=>{},visible:b=>d.visible(!!b),sound:b=>{m.sound.on!==!!b&&m.sound.toggle()},resize:()=>m.resize(),camera:()=>m.home(),close:y,stage:m,live:d}}window.PokerTable3DScene={open:eb};})();
