/*! three.js 0.188.0, MIT License, Copyright (c) 2010-2026 three.js authors */
(()=>{var ns={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},is={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Xf=0,Vu=1,qf=2;var Us=1,Yf=2,Vr=3,ui=0,_n=1,Jt=2,Ds=0,Gr=1,qo=2,Gu=3,Wu=4,Kf=5;var Os=100,$f=101,jf=102,Zf=103,Jf=104,Qf=200,e0=201,t0=202,n0=203,Xu=204,qu=205,i0=206,s0=207,r0=208,o0=209,a0=210,l0=211,c0=212,u0=213,h0=214,tl=0,nl=1,il=2,br=3,sl=4,rl=5,ol=6,al=7,Al=0,d0=1,f0=2,hi=0,Yu=1,Ku=2,$u=3,ju=4,Yo=5,Zu=6,Ju=7,Nu="attached",p0="detached",Qu=300,ki=301,ss=302,Bs=303,Ko=304,ri=1e3,bn=1001,Mr=1002,_t=1003,Wr=1004;var $o=1005;var vt=1006,El=1007;var jn=1008;var Sn=1009,eh=1010,th=1011,Xr=1012,Rl=1013,Zn=1014,$t=1015,Qt=1016,Cl=1017,Il=1018,Fs=1020,nh=35902,ih=35899,sh=1021,rh=1022,Fn=1023,oi=1026,di=1027,Pl=1028,Ll=1029,rs=1030,Nl=1031;var Ul=1033,jo=33776,Zo=33777,Jo=33778,Qo=33779,Dl=35840,Ol=35841,Bl=35842,Fl=35843,kl=36196,zl=37492,Hl=37496,Vl=37488,Gl=37489,ea=37490,Wl=37491,Xl=37808,ql=37809,Yl=37810,Kl=37811,$l=37812,jl=37813,Zl=37814,Jl=37815,Ql=37816,ec=37817,tc=37818,nc=37819,ic=37820,sc=37821,rc=36492,oc=36494,ac=36495,lc=36283,cc=36284,ta=36285,uc=36286,m0=2200,g0=2201,_0=2202,Ms=2300,Ss=2301,Qa=2302,Uu=2303,vs=2400,bs=2401,So=2402,hc=2500,y0=2501,oh=0,na=1,qr=2,x0=3200;var ia=0,v0=1,Jn="",At="srgb",Zt="srgb-linear",wo="linear",rt="srgb";var el=7680;var b0=519,M0=512,S0=513,w0=514,ah=515,T0=516,A0=517,lh=518,ch=519,uh=35044;var hh="300 es",Un=2e3,Sr=2001;function Jm(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}var Qm={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Qm.Float16Array=Float16Array);function eg(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function wr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function E0(){let i=wr("canvas");return i.style.display="block",i}var Qd={},Tr=null;function To(...i){let e="THREE."+i.shift();Tr?Tr("log",e,...i):console.log(e,...i)}function R0(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Re(...i){i=R0(i);let e="THREE."+i.shift();if(Tr)Tr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ue(...i){i=R0(i);let e="THREE."+i.shift();if(Tr)Tr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Dn(...i){let e=i.join(" ");e in Qd||(Qd[e]=!0,Re(...i))}function C0(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var I0={[tl]:tl,[il]:ol,[sl]:sl,[br]:rl,[nl]:nl,[ol]:il,[al]:al,[rl]:br},On=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},nn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ef=1234567,bo=Math.PI/180,ws=180/Math.PI;function fi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(nn[i&255]+nn[i>>8&255]+nn[i>>16&255]+nn[i>>24&255]+"-"+nn[e&255]+nn[e>>8&255]+"-"+nn[e>>16&15|64]+nn[e>>24&255]+"-"+nn[t&63|128]+nn[t>>8&255]+"-"+nn[t>>16&255]+nn[t>>24&255]+nn[n&255]+nn[n>>8&255]+nn[n>>16&255]+nn[n>>24&255]).toLowerCase()}function Ge(i,e,t){return Math.max(e,Math.min(t,i))}function dh(i,e){return(i%e+e)%e}function tg(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function ng(i,e,t){return i!==e?(t-i)/(e-i):0}function Mo(i,e,t){return(1-t)*i+t*e}function ig(i,e,t,n){return Mo(i,e,1-Math.exp(-t*n))}function sg(i,e=1){return e-Math.abs(dh(i,e*2)-e)}function rg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function og(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function ag(i,e){return i+Math.floor(Math.random()*(e-i+1))}function lg(i,e){return i+Math.random()*(e-i)}function cg(i){return i*(.5-Math.random())}function ug(i){i!==void 0&&(ef=i);let e=ef+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function hg(i){return i*bo}function dg(i){return i*ws}function fg(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function pg(i){return Math.pow(2,Math.ceil(Math.log2(i)))}function sa(i){return Math.pow(2,Math.floor(Math.log2(i)))}function mg(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),u=o((e+n)/2),h=r((e-n)/2),d=o((e-n)/2),f=r((n-e)/2),p=o((n-e)/2);switch(s){case"XYX":i.set(a*u,l*h,l*d,a*c);break;case"YZY":i.set(l*d,a*u,l*h,a*c);break;case"ZXZ":i.set(l*h,l*d,a*u,a*c);break;case"XZX":i.set(a*u,l*p,l*f,a*c);break;case"YXY":i.set(l*f,a*u,l*p,a*c);break;case"ZYZ":i.set(l*p,l*f,a*u,a*c);break;default:Re("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function dc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function fh(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=dc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function ph(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=dc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var wt={DEG2RAD:bo,RAD2DEG:ws,generateUUID:fi,clamp:Ge,euclideanModulo:dh,mapLinear:tg,inverseLerp:ng,lerp:Mo,damp:ig,pingpong:sg,smoothstep:rg,smootherstep:og,randInt:ag,randFloat:lg,randFloatSpread:cg,seededRandom:ug,degToRad:hg,radToDeg:dg,isPowerOfTwo:fg,ceilPowerOfTwo:pg,floorPowerOfTwo:sa,setQuaternionFromProperEuler:mg,normalize:ph,denormalize:fh},xh=class xh{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ge(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ge(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};xh.prototype.isVector2=!0;var ye=xh,Ze=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],u=n[s+2],h=n[s+3],d=r[o+0],f=r[o+1],p=r[o+2],_=r[o+3];if(h!==_||l!==d||c!==f||u!==p){let m=l*d+c*f+u*p+h*_;m<0&&(d=-d,f=-f,p=-p,_=-_,m=-m);let g=1-a;if(m<.9995){let v=Math.acos(m),S=Math.sin(v);g=Math.sin(g*v)/S,a=Math.sin(a*v)/S,l=l*g+d*a,c=c*g+f*a,u=u*g+p*a,h=h*g+_*a}else{l=l*g+d*a,c=c*g+f*a,u=u*g+p*a,h=h*g+_*a;let v=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=v,c*=v,u*=v,h*=v}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],u=n[s+3],h=r[o],d=r[o+1],f=r[o+2],p=r[o+3];return e[t]=a*p+u*h+l*f-c*d,e[t+1]=l*p+u*d+c*h-a*f,e[t+2]=c*p+u*f+a*d-l*h,e[t+3]=u*p-a*h-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),u=a(s/2),h=a(r/2),d=l(n/2),f=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"YXZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"ZXY":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"ZYX":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"YZX":this._x=d*u*h+c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h-d*f*p;break;case"XZY":this._x=d*u*h-c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h+d*f*p;break;default:Re("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],u=t[6],h=t[10],d=n+a+h;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>h){let f=2*Math.sqrt(1+n-a-h);this._w=(u-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>h){let f=2*Math.sqrt(1+a-n-h);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+u)/f}else{let f=2*Math.sqrt(1+h-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ge(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,u=t._w;return this._x=n*u+o*a+s*c-r*l,this._y=s*u+o*l+r*a-n*c,this._z=r*u+o*c+n*l-s*a,this._w=o*u-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},vh=class vh{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(tf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(tf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),u=2*(a*t-r*s),h=2*(r*n-o*t);return this.x=t+l*c+o*h-a*u,this.y=n+l*u+a*c-r*h,this.z=s+l*h+r*u-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this.z=Ge(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this.z=Ge(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ge(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ou.copy(this).projectOnVector(e),this.sub(ou)}reflect(e){return this.sub(ou.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ge(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};vh.prototype.isVector3=!0;var D=vh,ou=new D,tf=new Ze,bh=class bh{constructor(e,t,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let u=this.elements;return u[0]=e,u[1]=s,u[2]=a,u[3]=t,u[4]=r,u[5]=l,u[6]=n,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],u=n[4],h=n[7],d=n[2],f=n[5],p=n[8],_=s[0],m=s[3],g=s[6],v=s[1],S=s[4],w=s[7],T=s[2],M=s[5],y=s[8];return r[0]=o*_+a*v+l*T,r[3]=o*m+a*S+l*M,r[6]=o*g+a*w+l*y,r[1]=c*_+u*v+h*T,r[4]=c*m+u*S+h*M,r[7]=c*g+u*w+h*y,r[2]=d*_+f*v+p*T,r[5]=d*m+f*S+p*M,r[8]=d*g+f*w+p*y,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8];return t*o*u-t*a*c-n*r*u+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],h=u*o-a*c,d=a*l-u*r,f=c*r-o*l,p=t*h+n*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/p;return e[0]=h*_,e[1]=(s*c-u*n)*_,e[2]=(a*n-s*o)*_,e[3]=d*_,e[4]=(u*t-s*l)*_,e[5]=(s*r-a*t)*_,e[6]=f*_,e[7]=(n*l-c*t)*_,e[8]=(o*t-n*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return Dn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(au.makeScale(e,t)),this}rotate(e){return Dn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(au.makeRotation(-e)),this}translate(e,t){return Dn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(au.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};bh.prototype.isMatrix3=!0;var ke=bh,au=new ke,nf=new ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),sf=new ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function gg(){let i={enabled:!0,workingColorSpace:Zt,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===rt&&(s.r=Ii(s.r),s.g=Ii(s.g),s.b=Ii(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===rt&&(s.r=vr(s.r),s.g=vr(s.g),s.b=vr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Jn?wo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Zt]:{primaries:e,whitePoint:n,transfer:wo,toXYZ:nf,fromXYZ:sf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:At},outputColorSpaceConfig:{drawingBufferColorSpace:At}},[At]:{primaries:e,whitePoint:n,transfer:rt,toXYZ:nf,fromXYZ:sf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:At}}}),i}var Ke=gg();function Ii(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function vr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var nr,ll=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{nr===void 0&&(nr=wr("canvas")),nr.width=e.width,nr.height=e.height;let s=nr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=nr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=wr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ii(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ii(t[n]/255)*255):t[n]=Ii(t[n]);return{data:t,width:e.width,height:e.height}}else return Re("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},_g=0,Ar=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:_g++}),this.uuid=fi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(lu(s[o].image)):r.push(lu(s[o]))}else r=lu(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function lu(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ll.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Re("Texture: Unable to serialize Texture."),{})}var yg=0,cu=new D,Gt=class i extends On{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=bn,s=bn,r=vt,o=jn,a=Fn,l=Sn,c=i.DEFAULT_ANISOTROPY,u=Jn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:yg++}),this.uuid=fi(),this.name="",this.source=new Ar(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ye(0,0),this.repeat=new ye(1,1),this.center=new ye(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ke,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(cu).x}get height(){return this.source.getSize(cu).y}get depth(){return this.source.getSize(cu).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Re(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Re(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Qu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ri:e.x=e.x-Math.floor(e.x);break;case bn:e.x=e.x<0?0:1;break;case Mr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ri:e.y=e.y-Math.floor(e.y);break;case bn:e.y=e.y<0?0:1;break;case Mr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Gt.DEFAULT_IMAGE=null;Gt.DEFAULT_MAPPING=Qu;Gt.DEFAULT_ANISOTROPY=1;var Mh=class Mh{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=Ge(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],u=l[4],h=l[8],d=l[1],f=l[5],p=l[9],_=l[2],m=l[6],g=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-_)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+_)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(c+1)/2,w=(f+1)/2,T=(g+1)/2,M=(u+d)/4,y=(h+_)/4,b=(p+m)/4;return S>w&&S>T?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=M/n,r=y/n):w>T?w<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),n=M/s,r=b/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=y/r,s=b/r),this.set(n,s,r,t),this}let v=Math.sqrt((m-p)*(m-p)+(h-_)*(h-_)+(d-u)*(d-u));return Math.abs(v)<.001&&(v=1),this.x=(m-p)/v,this.y=(h-_)/v,this.z=(d-u)/v,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this.z=Ge(this.z,e.z,t.z),this.w=Ge(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this.z=Ge(this.z,e,t),this.w=Ge(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ge(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Mh.prototype.isVector4=!0;var tt=Mh,cl=class extends On{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:vt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new tt(0,0,e,t),this.scissorTest=!1,this.viewport=new tt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Gt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:vt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],l=a.images?a.images[0]:a.image;l.width=e,l.height=t,l.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ar(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},pn=class extends cl{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ao=class extends Gt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=_t,this.minFilter=_t,this.wrapR=bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ul=class extends Gt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=_t,this.minFilter=_t,this.wrapR=bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Tl=class Tl{constructor(e,t,n,s,r,o,a,l,c,u,h,d,f,p,_,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,u,h,d,f,p,_,m)}set(e,t,n,s,r,o,a,l,c,u,h,d,f,p,_,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=u,g[10]=h,g[14]=d,g[3]=f,g[7]=p,g[11]=_,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Tl().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/ir.setFromMatrixColumn(e,0).length(),r=1/ir.setFromMatrixColumn(e,1).length(),o=1/ir.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let d=o*u,f=o*h,p=a*u,_=a*h;t[0]=l*u,t[4]=-l*h,t[8]=c,t[1]=f+p*c,t[5]=d-_*c,t[9]=-a*l,t[2]=_-d*c,t[6]=p+f*c,t[10]=o*l}else if(e.order==="YXZ"){let d=l*u,f=l*h,p=c*u,_=c*h;t[0]=d+_*a,t[4]=p*a-f,t[8]=o*c,t[1]=o*h,t[5]=o*u,t[9]=-a,t[2]=f*a-p,t[6]=_+d*a,t[10]=o*l}else if(e.order==="ZXY"){let d=l*u,f=l*h,p=c*u,_=c*h;t[0]=d-_*a,t[4]=-o*h,t[8]=p+f*a,t[1]=f+p*a,t[5]=o*u,t[9]=_-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let d=o*u,f=o*h,p=a*u,_=a*h;t[0]=l*u,t[4]=p*c-f,t[8]=d*c+_,t[1]=l*h,t[5]=_*c+d,t[9]=f*c-p,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let d=o*l,f=o*c,p=a*l,_=a*c;t[0]=l*u,t[4]=_-d*h,t[8]=p*h+f,t[1]=h,t[5]=o*u,t[9]=-a*u,t[2]=-c*u,t[6]=f*h+p,t[10]=d-_*h}else if(e.order==="XZY"){let d=o*l,f=o*c,p=a*l,_=a*c;t[0]=l*u,t[4]=-h,t[8]=c*u,t[1]=d*h+_,t[5]=o*u,t[9]=f*h-p,t[2]=p*h-f,t[6]=a*u,t[10]=_*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(xg,e,vg)}lookAt(e,t,n){let s=this.elements;return En.subVectors(e,t),En.lengthSq()===0&&(En.z=1),En.normalize(),qi.crossVectors(n,En),qi.lengthSq()===0&&(Math.abs(n.z)===1?En.x+=1e-4:En.z+=1e-4,En.normalize(),qi.crossVectors(n,En)),qi.normalize(),va.crossVectors(En,qi),s[0]=qi.x,s[4]=va.x,s[8]=En.x,s[1]=qi.y,s[5]=va.y,s[9]=En.y,s[2]=qi.z,s[6]=va.z,s[10]=En.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],u=n[1],h=n[5],d=n[9],f=n[13],p=n[2],_=n[6],m=n[10],g=n[14],v=n[3],S=n[7],w=n[11],T=n[15],M=s[0],y=s[4],b=s[8],C=s[12],E=s[1],P=s[5],O=s[9],N=s[13],L=s[2],B=s[6],z=s[10],H=s[14],X=s[3],V=s[7],Z=s[11],K=s[15];return r[0]=o*M+a*E+l*L+c*X,r[4]=o*y+a*P+l*B+c*V,r[8]=o*b+a*O+l*z+c*Z,r[12]=o*C+a*N+l*H+c*K,r[1]=u*M+h*E+d*L+f*X,r[5]=u*y+h*P+d*B+f*V,r[9]=u*b+h*O+d*z+f*Z,r[13]=u*C+h*N+d*H+f*K,r[2]=p*M+_*E+m*L+g*X,r[6]=p*y+_*P+m*B+g*V,r[10]=p*b+_*O+m*z+g*Z,r[14]=p*C+_*N+m*H+g*K,r[3]=v*M+S*E+w*L+T*X,r[7]=v*y+S*P+w*B+T*V,r[11]=v*b+S*O+w*z+T*Z,r[15]=v*C+S*N+w*H+T*K,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],u=e[2],h=e[6],d=e[10],f=e[14],p=e[3],_=e[7],m=e[11],g=e[15],v=l*f-c*d,S=a*f-c*h,w=a*d-l*h,T=o*f-c*u,M=o*d-l*u,y=o*h-a*u;return t*(_*v-m*S+g*w)-n*(p*v-m*T+g*M)+s*(p*S-_*T+g*y)-r*(p*w-_*M+m*y)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],u=e[10];return t*(o*u-a*c)-n*(r*u-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],h=e[9],d=e[10],f=e[11],p=e[12],_=e[13],m=e[14],g=e[15],v=t*a-n*o,S=t*l-s*o,w=t*c-r*o,T=n*l-s*a,M=n*c-r*a,y=s*c-r*l,b=u*_-h*p,C=u*m-d*p,E=u*g-f*p,P=h*m-d*_,O=h*g-f*_,N=d*g-f*m,L=v*N-S*O+w*P+T*E-M*C+y*b;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/L;return e[0]=(a*N-l*O+c*P)*B,e[1]=(s*O-n*N-r*P)*B,e[2]=(_*y-m*M+g*T)*B,e[3]=(d*M-h*y-f*T)*B,e[4]=(l*E-o*N-c*C)*B,e[5]=(t*N-s*E+r*C)*B,e[6]=(m*w-p*y-g*S)*B,e[7]=(u*y-d*w+f*S)*B,e[8]=(o*O-a*E+c*b)*B,e[9]=(n*E-t*O-r*b)*B,e[10]=(p*M-_*w+g*v)*B,e[11]=(h*w-u*M-f*v)*B,e[12]=(a*C-o*P-l*b)*B,e[13]=(t*P-n*C+s*b)*B,e[14]=(_*S-p*T-m*v)*B,e[15]=(u*T-h*S+d*v)*B,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,u=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,u*a+n,u*l-s*o,0,c*l-s*a,u*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,u=o+o,h=a+a,d=r*c,f=r*u,p=r*h,_=o*u,m=o*h,g=a*h,v=l*c,S=l*u,w=l*h,T=n.x,M=n.y,y=n.z;return s[0]=(1-(_+g))*T,s[1]=(f+w)*T,s[2]=(p-S)*T,s[3]=0,s[4]=(f-w)*M,s[5]=(1-(d+g))*M,s[6]=(m+v)*M,s[7]=0,s[8]=(p+S)*y,s[9]=(m-v)*y,s[10]=(1-(d+_))*y,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=ir.set(s[0],s[1],s[2]).length(),a=ir.set(s[4],s[5],s[6]).length(),l=ir.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Wn.copy(this);let c=1/o,u=1/a,h=1/l;return Wn.elements[0]*=c,Wn.elements[1]*=c,Wn.elements[2]*=c,Wn.elements[4]*=u,Wn.elements[5]*=u,Wn.elements[6]*=u,Wn.elements[8]*=h,Wn.elements[9]*=h,Wn.elements[10]*=h,t.setFromRotationMatrix(Wn),n.x=o,n.y=a,n.z=l,this}makePerspective(e,t,n,s,r,o,a=Un,l=!1){let c=this.elements,u=2*r/(t-e),h=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s),p,_;if(l)p=r/(o-r),_=o*r/(o-r);else if(a===Un)p=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===Sr)p=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Un,l=!1){let c=this.elements,u=2/(t-e),h=2/(n-s),d=-(t+e)/(t-e),f=-(n+s)/(n-s),p,_;if(l)p=1/(o-r),_=o/(o-r);else if(a===Un)p=-2/(o-r),_=-(o+r)/(o-r);else if(a===Sr)p=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=h,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Tl.prototype.isMatrix4=!0;var Pe=Tl,ir=new D,Wn=new Pe,xg=new D(0,0,0),vg=new D(1,1,1),qi=new D,va=new D,En=new D,rf=new Pe,of=new Ze,Bn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],u=s[9],h=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Ge(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ge(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ge(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ge(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Ge(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Ge(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:Re("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return rf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(rf,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return of.setFromEuler(this),this.setFromQuaternion(of,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Bn.DEFAULT_ORDER="XYZ";var Eo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},bg=0,af=new D,sr=new Ze,Si=new Pe,ba=new D,ao=new D,Mg=new D,Sg=new Ze,lf=new D(1,0,0),cf=new D(0,1,0),uf=new D(0,0,1),hf={type:"added"},wg={type:"removed"},rr={type:"childadded",child:null},uu={type:"childremoved",child:null},hu=!0,du=!0,Lt=class i extends On{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:bg++}),this.uuid=fi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new D,t=new Bn,n=new Ze,s=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Pe},normalMatrix:{value:new ke}}),this.matrix=new Pe,this.matrixWorld=new Pe,this.matrixAutoUpdate=hu,this.matrixWorldAutoUpdate=du,this.matrixWorldNeedsUpdate=!1,this.layers=new Eo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return sr.setFromAxisAngle(e,t),this.quaternion.multiply(sr),this}rotateOnWorldAxis(e,t){return sr.setFromAxisAngle(e,t),this.quaternion.premultiply(sr),this}rotateX(e){return this.rotateOnAxis(lf,e)}rotateY(e){return this.rotateOnAxis(cf,e)}rotateZ(e){return this.rotateOnAxis(uf,e)}translateOnAxis(e,t){return af.copy(e).applyQuaternion(this.quaternion),this.position.add(af.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(lf,e)}translateY(e){return this.translateOnAxis(cf,e)}translateZ(e){return this.translateOnAxis(uf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Si.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ba.copy(e):ba.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),ao.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Si.lookAt(ao,ba,this.up):Si.lookAt(ba,ao,this.up),this.quaternion.setFromRotationMatrix(Si),s&&(Si.extractRotation(s.matrixWorld),sr.setFromRotationMatrix(Si),this.quaternion.premultiply(sr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ue("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(hf),rr.child=e,this.dispatchEvent(rr),rr.child=null):Ue("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(wg),uu.child=e,this.dispatchEvent(uu),uu.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Si.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Si.multiply(e.parent.matrixWorld)),e.applyMatrix4(Si),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(hf),rr.child=e,this.dispatchEvent(rr),rr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ao,e,Mg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ao,Sg,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),u=o(e.images),h=o(e.shapes),d=o(e.skeletons),f=o(e.animations),p=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Dn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),hu}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Dn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),hu=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Dn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),du}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Dn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),du=e}};Lt.DEFAULT_UP=new D(0,1,0);var Vt=class extends Lt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Tg={type:"move"},Er=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Vt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Vt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Vt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,n),g=this._getHandJoint(c,_);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Tg)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Vt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},P0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Xn={h:0,s:0,l:0},ms={h:0,s:0,l:0};function fu(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Me=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=At){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ke.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ke.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ke.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ke.workingColorSpace){if(e=dh(e,1),t=Ge(t,0,1),n=Ge(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=fu(o,r,e+1/3),this.g=fu(o,r,e),this.b=fu(o,r,e-1/3)}return Ke.colorSpaceToWorking(this,s),this}setStyle(e,t=At){function n(r){r!==void 0&&parseFloat(r)<1&&Re("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Re("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Re("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=At){let n=P0[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Re("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ii(e.r),this.g=Ii(e.g),this.b=Ii(e.b),this}copyLinearToSRGB(e){return this.r=vr(e.r),this.g=vr(e.g),this.b=vr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=At){return Ke.workingToColorSpace(sn.copy(this),e),Math.round(Ge(sn.r*255,0,255))*65536+Math.round(Ge(sn.g*255,0,255))*256+Math.round(Ge(sn.b*255,0,255))}getHexString(e=At){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ke.workingColorSpace){Ke.workingToColorSpace(sn.copy(this),t);let n=sn.r,s=sn.g,r=sn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,u=(a+o)/2;if(a===o)l=0,c=0;else{let h=o-a;switch(c=u<=.5?h/(o+a):h/(2-o-a),o){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=Ke.workingColorSpace){return Ke.workingToColorSpace(sn.copy(this),t),e.r=sn.r,e.g=sn.g,e.b=sn.b,e}getStyle(e=At){Ke.workingToColorSpace(sn.copy(this),e);let t=sn.r,n=sn.g,s=sn.b;return e!==At?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Xn),this.setHSL(Xn.h+e,Xn.s+t,Xn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Xn),e.getHSL(ms),Xn.s===0&&(Xn.h=ms.h),ms.s===0&&(ms.h=Xn.h);let n=Mo(Xn.h,ms.h,t),s=Mo(Xn.s,ms.s,t),r=Mo(Xn.l,ms.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},sn=new Me;Me.NAMES=P0;var Ro=class extends Lt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Bn,this.environmentIntensity=1,this.environmentRotation=new Bn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},qn=new D,wi=new D,pu=new D,Ti=new D,or=new D,ar=new D,df=new D,mu=new D,gu=new D,_u=new D,yu=new tt,xu=new tt,vu=new tt,Rr=class i{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),qn.subVectors(e,t),s.cross(qn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){qn.subVectors(s,t),wi.subVectors(n,t),pu.subVectors(e,t);let o=qn.dot(qn),a=qn.dot(wi),l=qn.dot(pu),c=wi.dot(wi),u=wi.dot(pu),h=o*c-a*a;if(h===0)return r.set(0,0,0),null;let d=1/h,f=(c*l-a*u)*d,p=(o*u-a*l)*d;return r.set(1-f-p,p,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Ti)===null?!1:Ti.x>=0&&Ti.y>=0&&Ti.x+Ti.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,Ti)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ti.x),l.addScaledVector(o,Ti.y),l.addScaledVector(a,Ti.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return yu.setScalar(0),xu.setScalar(0),vu.setScalar(0),yu.fromBufferAttribute(e,t),xu.fromBufferAttribute(e,n),vu.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(yu,r.x),o.addScaledVector(xu,r.y),o.addScaledVector(vu,r.z),o}static isFrontFacing(e,t,n,s){return qn.subVectors(n,t),wi.subVectors(e,t),qn.cross(wi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return qn.subVectors(this.c,this.b),wi.subVectors(this.a,this.b),qn.cross(wi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;or.subVectors(s,n),ar.subVectors(r,n),mu.subVectors(e,n);let l=or.dot(mu),c=ar.dot(mu);if(l<=0&&c<=0)return t.copy(n);gu.subVectors(e,s);let u=or.dot(gu),h=ar.dot(gu);if(u>=0&&h<=u)return t.copy(s);let d=l*h-u*c;if(d<=0&&l>=0&&u<=0&&l-u>0)return o=l/(l-u),t.copy(n).addScaledVector(or,o);_u.subVectors(e,r);let f=or.dot(_u),p=ar.dot(_u);if(p>=0&&f<=p)return t.copy(r);let _=f*c-l*p;if(_<=0&&c>=0&&p<=0)return a=c/(c-p),t.copy(n).addScaledVector(ar,a);let m=u*p-f*h;if(m<=0&&h-u>=0&&f-p>=0)return df.subVectors(r,s),a=(h-u)/(h-u+(f-p)),t.copy(s).addScaledVector(df,a);let g=1/(m+_+d);return o=_*g,a=d*g,t.copy(n).addScaledVector(or,o).addScaledVector(ar,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},mn=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Yn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Yn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Yn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Yn):Yn.fromBufferAttribute(r,o),Yn.applyMatrix4(e.matrixWorld),this.expandByPoint(Yn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ma.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ma.copy(n.boundingBox)),Ma.applyMatrix4(e.matrixWorld),this.union(Ma)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Yn),Yn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(lo),Sa.subVectors(this.max,lo),lr.subVectors(e.a,lo),cr.subVectors(e.b,lo),ur.subVectors(e.c,lo),!bu(Ag,lr,cr,ur,Sa)))return!1;Yi.subVectors(cr,lr),Ki.subVectors(ur,cr),gs.subVectors(lr,ur);let t=[0,-Yi.z,Yi.y,0,-Ki.z,Ki.y,0,-gs.z,gs.y,Yi.z,0,-Yi.x,Ki.z,0,-Ki.x,gs.z,0,-gs.x,-Yi.y,Yi.x,0,-Ki.y,Ki.x,0,-gs.y,gs.x,0];return bu(t,lr,cr,ur,Sa)?(wa.crossVectors(Yi,Ki),t=[wa.x,wa.y,wa.z],bu(t,lr,cr,ur,Sa)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Yn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Yn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ai[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ai[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ai[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ai[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ai[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ai[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ai[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ai[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ai),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ai=[new D,new D,new D,new D,new D,new D,new D,new D],Yn=new D,Ma=new mn,lr=new D,cr=new D,ur=new D,Yi=new D,Ki=new D,gs=new D,lo=new D,Sa=new D,wa=new D,_s=new D,Ag=[1,0,0,0,1,0,0,0,1];function bu(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){_s.fromArray(i,r);let a=s.x*Math.abs(_s.x)+s.y*Math.abs(_s.y)+s.z*Math.abs(_s.z),l=e.dot(_s),c=t.dot(_s),u=n.dot(_s);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}var Ot=new D,Ta=new ye,Eg=0,et=class extends On{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Eg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=uh,this.updateRanges=[],this.gpuType=$t,this.version=0,this._normalizationScale=e!==void 0?dc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ta.fromBufferAttribute(this,t),Ta.applyMatrix3(e),this.setXY(t,Ta.x,Ta.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.applyMatrix3(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.applyMatrix4(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.applyNormalMatrix(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.transformDirection(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):fh(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):ph(e,this.array)}};var Cr=class extends et{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Ir=class extends et{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var bt=class extends et{constructor(e,t,n){super(new Float32Array(e),t,n)}},Rg=new mn,co=new D,Mu=new D,rn=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Rg.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;co.subVectors(e,this.center);let t=co.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(co,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Mu.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(co.copy(e.center).add(Mu)),this.expandByPoint(co.copy(e.center).sub(Mu))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Cg=0,Nn=new Pe,Su=new Lt,hr=new D,Rn=new mn,uo=new mn,ni=new D,Aa=new D,Ea=new D,yt=class i extends On{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Cg++}),this.uuid=fi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Jm(e)?Ir:Cr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ke().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Nn.makeRotationFromQuaternion(e),this.applyMatrix4(Nn),this}rotateX(e){return Nn.makeRotationX(e),this.applyMatrix4(Nn),this}rotateY(e){return Nn.makeRotationY(e),this.applyMatrix4(Nn),this}rotateZ(e){return Nn.makeRotationZ(e),this.applyMatrix4(Nn),this}translate(e,t,n){return Nn.makeTranslation(e,t,n),this.applyMatrix4(Nn),this}scale(e,t,n){return Nn.makeScale(e,t,n),this.applyMatrix4(Nn),this}lookAt(e){return Su.lookAt(e),Su.updateMatrix(),this.applyMatrix4(Su.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hr).negate(),this.translate(hr.x,hr.y,hr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new bt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Re("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new mn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ue("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Rn.setFromBufferAttribute(r),this.morphTargetsRelative?(Aa.addVectors(this.boundingBox.min,Rn.min),Ea.addVectors(this.boundingBox.max,Rn.max),this.boundingBox.expandByPoint(Aa),this.boundingBox.expandByPoint(Ea)):(this.boundingBox.expandByPoint(Rn.min),this.boundingBox.expandByPoint(Rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ue('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new rn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ue("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let n=this.boundingSphere.center;if(Rn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];uo.setFromBufferAttribute(a),this.morphTargetsRelative?(Aa.addVectors(Rn.min,uo.min),Ea.addVectors(Rn.max,uo.max),Rn.expandByPoint(Aa),Rn.expandByPoint(Ea)):(Rn.expandByPoint(uo.min),Rn.expandByPoint(uo.max))}Rn.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)ni.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(ni));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)ni.fromBufferAttribute(a,c),l&&(hr.fromBufferAttribute(e,c),ni.add(hr)),s=Math.max(s,n.distanceToSquared(ni))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ue('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ue("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new et(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let C=0;C<n.count;C++)a[C]=new D,l[C]=new D;let u=new D,h=new D,d=new D,f=new ye,p=new ye,_=new ye,m=new D,g=new D;function v(C,E,P){c[C]=c[E]=c[P]=1,u.fromBufferAttribute(n,C),h.fromBufferAttribute(n,E),d.fromBufferAttribute(n,P),f.fromBufferAttribute(r,C),p.fromBufferAttribute(r,E),_.fromBufferAttribute(r,P),h.sub(u),d.sub(u),p.sub(f),_.sub(f);let O=1/(p.x*_.y-_.x*p.y);isFinite(O)&&(m.copy(h).multiplyScalar(_.y).addScaledVector(d,-p.y).multiplyScalar(O),g.copy(d).multiplyScalar(p.x).addScaledVector(h,-_.x).multiplyScalar(O),a[C].add(m),a[E].add(m),a[P].add(m),l[C].add(g),l[E].add(g),l[P].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let C=0,E=S.length;C<E;++C){let P=S[C],O=P.start,N=P.count;for(let L=O,B=Math.min(e.count,O+N);L<B;L+=3)v(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let w=new D,T=new D,M=new D,y=new D;function b(C){M.fromBufferAttribute(s,C),y.copy(M);let E=a[C];w.copy(E),w.sub(M.multiplyScalar(M.dot(E))).normalize(),w.lengthSq()===0&&(Math.abs(y.x)<.9?w.set(1,0,0):w.set(0,1,0),w.crossVectors(y,w).normalize()),T.crossVectors(y,E);let O=T.dot(l[C])<0?-1:1;o.setXYZW(C,w.x,w.y,w.z,O)}for(let C=0,E=n.count;C<E;++C)c[C]&&b(C);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new et(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new D,r=new D,o=new D,a=new D,l=new D,c=new D,u=new D,h=new D;if(e)for(let d=0,f=e.count;d<f;d+=3){let p=e.getX(d+0),_=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),a.add(u),l.add(u),c.add(u),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)ni.fromBufferAttribute(e,t),ni.normalize(),e.setXYZ(t,ni.x,ni.y,ni.z)}toNonIndexed(){function e(a,l){let c=a.array,u=a.itemSize,h=a.normalized,d=new c.constructor(l.length*u),f=0,p=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?f=l[_]*a.data.stride+a.offset:f=l[_]*u;for(let g=0;g<u;g++)d[p++]=c[f++]}return new et(d,u,h)}if(this.index===null)return Re("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let u=0,h=c.length;u<h;u++){let d=c[u],f=e(d,n);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){let f=c[h];u.push(f.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(t))}let r=e.morphAttributes;for(let c in r){let u=[],h=r[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,u=o.length;c<u;c++){let h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ts=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=uh,this.updateRanges=[],this.version=0,this.uuid=fi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=ff(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=ff(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function ff(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=fi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var fn=new D,Zi=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?dc(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyMatrix4(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyNormalMatrix(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.transformDirection(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){To("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new et(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){To("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):fh(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):ph(e,this.data.array)}},wu=new D,Ig=new D,Pg=new ke,Cn=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=wu.subVectors(n,t).cross(Ig.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(wu),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Pg.getNormalMatrix(e),s=this.coplanarPoint(wu).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Lg=0,on=class extends On{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Lg++}),this.uuid=fi(),this.name="",this.type="Material",this.blending=Gr,this.side=ui,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Xu,this.blendDst=qu,this.blendEquation=Os,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Me(0,0,0),this.blendAlpha=0,this.depthFunc=br,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=b0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=el,this.stencilZFail=el,this.stencilZPass=el,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Re(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Re(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Me().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Cn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ye().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ye().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Pr=class extends on{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Me(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},dr,ho=new D,fr=new D,pr=new D,mr=new ye,fo=new ye,L0=new Pe,Ra=new D,po=new D,Ca=new D,pf=new ye,Tu=new ye,mf=new ye,Co=class extends Lt{constructor(e=new Pr){if(super(),this.isSprite=!0,this.type="Sprite",dr===void 0){dr=new yt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Ts(t,5);dr.setIndex([0,1,2,0,2,3]),dr.setAttribute("position",new Zi(n,3,0,!1)),dr.setAttribute("uv",new Zi(n,2,3,!1))}this.geometry=dr,this.material=e,this.center=new ye(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Ue('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),fr.setFromMatrixScale(this.matrixWorld),L0.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),pr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&fr.multiplyScalar(-pr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;Ia(Ra.set(-.5,-.5,0),pr,o,fr,s,r),Ia(po.set(.5,-.5,0),pr,o,fr,s,r),Ia(Ca.set(.5,.5,0),pr,o,fr,s,r),pf.set(0,0),Tu.set(1,0),mf.set(1,1);let a=e.ray.intersectTriangle(Ra,po,Ca,!1,ho);if(a===null&&(Ia(po.set(-.5,.5,0),pr,o,fr,s,r),Tu.set(0,1),a=e.ray.intersectTriangle(Ra,Ca,po,!1,ho),a===null))return;let l=e.ray.origin.distanceTo(ho);l<e.near||l>e.far||t.push({distance:l,point:ho.clone(),uv:Rr.getInterpolation(ho,Ra,po,Ca,pf,Tu,mf,new ye),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function Ia(i,e,t,n,s,r){mr.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(fo.x=r*mr.x-s*mr.y,fo.y=s*mr.x+r*mr.y):fo.copy(mr),i.copy(e),i.x+=fo.x,i.y+=fo.y,i.applyMatrix4(L0)}var Ei=new D,Au=new D,Pa=new D,La=new D,Pi=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ei)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ei.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ei.copy(this.origin).addScaledVector(this.direction,t),Ei.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Au.copy(e).add(t).multiplyScalar(.5),Pa.copy(t).sub(e).normalize(),La.copy(this.origin).sub(Au);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Pa),a=La.dot(this.direction),l=-La.dot(Pa),c=La.lengthSq(),u=Math.abs(1-o*o),h,d,f,p;if(u>0)if(h=o*l-a,d=o*a-l,p=r*u,h>=0)if(d>=-p)if(d<=p){let _=1/u;h*=_,d*=_,f=h*(h+o*d+2*a)+d*(o*h+d+2*l)+c}else d=r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d=-r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d<=-p?(h=Math.max(0,-(-o*r+a)),d=h>0?-r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c):d<=p?(h=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(h=Math.max(0,-(o*r+a)),d=h>0?r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c);else d=o>0?-r:r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Au).addScaledVector(Pa,d),f}intersectSphere(e,t){if(e.radius<0)return null;Ei.subVectors(e.center,this.origin);let n=Ei.dot(this.direction),s=Ei.dot(Ei)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),u>=0?(r=(e.min.y-d.y)*u,o=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,o=(e.min.y-d.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(e.min.z-d.z)*h,l=(e.max.z-d.z)*h):(a=(e.max.z-d.z)*h,l=(e.min.z-d.z)*h),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Ei)!==null}intersectTriangle(e,t,n,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,u=a.z,h=e.x-o.x,d=e.y-o.y,f=e.z-o.z,p=t.x-o.x,_=t.y-o.y,m=t.z-o.z,g=n.x-o.x,v=n.y-o.y,S=n.z-o.z,w=Math.abs(l),T=Math.abs(c),M=Math.abs(u),y,b,C,E,P,O,N,L,B,z,H,X;if(w>=T&&w>=M?(C=l,O=h,B=p,X=g,l>=0?(y=c,b=u,E=d,P=f,N=_,L=m,z=v,H=S):(y=u,b=c,E=f,P=d,N=m,L=_,z=S,H=v)):T>=M?(C=c,O=d,B=_,X=v,c>=0?(y=u,b=l,E=f,P=h,N=m,L=p,z=S,H=g):(y=l,b=u,E=h,P=f,N=p,L=m,z=g,H=S)):(C=u,O=f,B=m,X=S,u>=0?(y=l,b=c,E=h,P=d,N=p,L=_,z=g,H=v):(y=c,b=l,E=d,P=h,N=_,L=p,z=v,H=g)),C===0)return null;let V=y/C,Z=b/C,K=1/C,ie=E-V*O,me=P-Z*O,Y=N-V*B,ae=L-Z*B,be=z-V*X,J=H-Z*X,ue=be*ae-J*Y,ze=ie*J-me*be,nt=Y*me-ae*ie;if(s){if(ue<0||ze<0||nt<0)return null}else if((ue<0||ze<0||nt<0)&&(ue>0||ze>0||nt>0))return null;let Ne=ue+ze+nt;if(Ne===0)return null;let Ye=K*(ue*O+ze*B+nt*X);return(Ne>0?Ye<0:Ye>0)?null:this.at(Ye/Ne,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Kt=class extends on{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Me(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Bn,this.combine=Al,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},gf=new Pe,ys=new Pi,Na=new rn,_f=new D,Ua=new D,Da=new D,Oa=new D,yf=new D,xf=new D,vf=new D,Ba=new ye,Fa=new ye,ka=new ye,Eu=new tt,za=new tt,bf=new D,Ha=new D,Mt=class extends Lt{constructor(e=new yt,t=new Kt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let s=this.geometry,r=s.attributes[e],o=s.morphAttributes[e],a=s.morphTargetsRelative;n.fromBufferAttribute(r,t);let l=this.morphTargetInfluences;if(o&&l){za.setScalar(0);for(let c=0,u=o.length;c<u;c++){let h=l[c];h!==0&&(Eu.fromBufferAttribute(o[c],t),a?za.addScaledVector(Eu,h):za.addScaledVector(Eu.sub(n),h))}n.add(za)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Na.copy(n.boundingSphere),Na.applyMatrix4(r),ys.copy(e.ray).recast(e.near),!(Na.containsPoint(ys.origin)===!1&&(ys.intersectSphere(Na,_f)===null||ys.origin.distanceToSquared(_f)>(e.far-e.near)**2))&&(gf.copy(r).invert(),ys.copy(e.ray).applyMatrix4(gf),!(n.boundingBox!==null&&ys.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ys)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,_=d.length;p<_;p++){let m=d[p],g=o[m.materialIndex],v=Math.max(m.start,f.start),S=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let w=v,T=S;w<T;w+=3){let M=a.getX(w),y=a.getX(w+1),b=a.getX(w+2);s=Va(this,g,e,n,c,u,h,M,y,b),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){let v=a.getX(m),S=a.getX(m+1),w=a.getX(m+2);s=Va(this,o,e,n,c,u,h,v,S,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,_=d.length;p<_;p++){let m=d[p],g=o[m.materialIndex],v=Math.max(m.start,f.start),S=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let w=v,T=S;w<T;w+=3){let M=w,y=w+1,b=w+2;s=Va(this,g,e,n,c,u,h,M,y,b),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){let v=m,S=m+1,w=m+2;s=Va(this,o,e,n,c,u,h,v,S,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function Ng(i,e,t,n,s,r,o,a){let l;if(e.side===_n?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===ui,a),l===null)return null;Ha.copy(a),Ha.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Ha);return c<t.near||c>t.far?null:{distance:c,point:Ha.clone(),object:i}}function Va(i,e,t,n,s,r,o,a,l,c){i.getVertexAttribute("position",a,Ua),i.getVertexAttribute("position",l,Da),i.getVertexAttribute("position",c,Oa);let u=Ng(i,e,t,n,Ua,Da,Oa,bf);if(u){let h=new D;Rr.getBarycoord(bf,Ua,Da,Oa,h),s&&(i.getVertexAttribute("uv",a,Ba),i.getVertexAttribute("uv",l,Fa),i.getVertexAttribute("uv",c,ka),u.uv=new ye().addScaledVector(Ba,h.x).addScaledVector(Fa,h.y).addScaledVector(ka,h.z)),r&&(i.getVertexAttribute("uv1",a,Ba),i.getVertexAttribute("uv1",l,Fa),i.getVertexAttribute("uv1",c,ka),u.uv1=new ye().addScaledVector(Ba,h.x).addScaledVector(Fa,h.y).addScaledVector(ka,h.z)),o&&(i.getVertexAttribute("normal",a,yf),i.getVertexAttribute("normal",l,xf),i.getVertexAttribute("normal",c,vf),u.normal=new D().addScaledVector(yf,h.x).addScaledVector(xf,h.y).addScaledVector(vf,h.z),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new D,materialIndex:0};Rr.getNormal(Ua,Da,Oa,d.normal),u.face=d,u.barycoord=h}return u}var mo=new tt,Mf=new tt,Sf=new tt,wf=new tt,go=new tt,Ga=new D,Ru=new rn,Tf=new Pe,Cu=new Pi,As=class extends Mt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Nu,this.bindMatrix=new Pe,this.bindMatrixInverse=new Pe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new mn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Ga),this.boundingBox.expandByPoint(Ga)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new rn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Ga),this.boundingSphere.expandByPoint(Ga)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ru.copy(this.boundingSphere),Ru.applyMatrix4(s),e.ray.intersectsSphere(Ru)!==!1&&(Tf.copy(s).invert(),Cu.copy(e.ray).applyMatrix4(Tf),!(this.boundingBox!==null&&Cu.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Cu)))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e==="position"?this.applyBoneTransform(t,n):(e==="normal"||e==="tangent")&&(go.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,go),n.x=go.x,n.y=go.y,n.z=go.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new tt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Nu?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===p0?this.bindMatrixInverse.copy(this.bindMatrix).invert():Re("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;Mf.fromBufferAttribute(s.attributes.skinIndex,e),Sf.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(mo.copy(t),t.set(0,0,0,0)):(mo.set(t.x,t.y,t.z,1),t.set(0,0,0)),mo.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=Sf.getComponent(r);if(o!==0){let a=Mf.getComponent(r);wf.copy(mo).applyMatrix4(n.boneInverses[a]).applyMatrix4(n.bones[a].matrixWorld),t.addScaledVector(wf,o)}}return t.isVector4&&(t.w=mo.w),t.applyMatrix4(this.bindMatrixInverse)}},Lr=class extends Lt{constructor(){super(),this.isBone=!0,this.type="Bone"}},Ji=class extends Gt{constructor(e=null,t=1,n=1,s,r,o,a,l,c=_t,u=_t,h,d){super(null,o,a,l,c,u,s,r,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Af=new Pe,Ug=new Pe,Io=class i{constructor(e=[],t=[]){this.uuid=fi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Re("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Pe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Pe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:Ug;Af.multiplyMatrices(a,t[r]),Af.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Ji(t,e,e,Fn,$t);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&(Re("Skeleton: No bone found with UUID:",r),o=new Lr),this.bones.push(o),this.boneInverses.push(new Pe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},Li=class extends et{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},gr=new Pe,Ef=new Pe,Wa=[],Rf=new mn,Dg=new Pe,_o=new Mt,yo=new rn,ai=class extends Mt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Li(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Dg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new mn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,gr),Rf.copy(e.boundingBox).applyMatrix4(gr),this.boundingBox.union(Rf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new rn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,gr),yo.copy(e.boundingSphere).applyMatrix4(gr),this.boundingSphere.union(yo)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(_o.geometry=this.geometry,_o.material=this.material,_o.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),yo.copy(this.boundingSphere),yo.applyMatrix4(n),e.ray.intersectsSphere(yo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,gr),Ef.multiplyMatrices(n,gr),_o.matrixWorld=Ef,_o.raycast(e,Wa);for(let o=0,a=Wa.length;o<a;o++){let l=Wa[o];l.instanceId=r,l.object=this,t.push(l)}Wa.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Li(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ji(new Float32Array(s*this.count),s,this.count,Pl,$t));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},xs=new rn,Og=new ye(.5,.5),Xa=new D,li=class{constructor(e=new Cn,t=new Cn,n=new Cn,s=new Cn,r=new Cn,o=new Cn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Un,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],u=r[4],h=r[5],d=r[6],f=r[7],p=r[8],_=r[9],m=r[10],g=r[11],v=r[12],S=r[13],w=r[14],T=r[15];if(s[0].setComponents(c-o,f-u,g-p,T-v).normalize(),s[1].setComponents(c+o,f+u,g+p,T+v).normalize(),s[2].setComponents(c+a,f+h,g+_,T+S).normalize(),s[3].setComponents(c-a,f-h,g-_,T-S).normalize(),n)s[4].setComponents(l,d,m,w).normalize(),s[5].setComponents(c-l,f-d,g-m,T-w).normalize();else if(s[4].setComponents(c-l,f-d,g-m,T-w).normalize(),t===Un)s[5].setComponents(c+l,f+d,g+m,T+w).normalize();else if(t===Sr)s[5].setComponents(l,d,m,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),xs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),xs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(xs)}intersectsSprite(e){xs.center.set(0,0,0);let t=Og.distanceTo(e.center);return xs.radius=.7071067811865476+t,xs.applyMatrix4(e.matrixWorld),this.intersectsSphere(xs)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Xa.x=s.normal.x>0?e.max.x:e.min.x,Xa.y=s.normal.y>0?e.max.y:e.min.y,Xa.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Xa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Cf=new Pe,hl=class i{constructor(){this.coordinateSystem=Un,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Cf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new li),n[s].setFromProjectionMatrix(Cf,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new li),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Nr=class extends on{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Me(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},dl=new D,fl=new D,If=new Pe,xo=new Pi,qa=new rn,Iu=new D,Pf=new D,Es=class extends Lt{constructor(e=new yt,t=new Nr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)dl.fromBufferAttribute(t,s-1),fl.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=dl.distanceTo(fl);e.setAttribute("lineDistance",new bt(n,1))}else Re("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),qa.copy(n.boundingSphere),qa.applyMatrix4(s),qa.radius+=r,e.ray.intersectsSphere(qa)===!1)return;If.copy(s).invert(),xo.copy(e.ray).applyMatrix4(If);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){let f=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let _=f,m=p-1;_<m;_+=c){let g=u.getX(_),v=u.getX(_+1),S=Ya(this,e,xo,l,g,v,_);S&&t.push(S)}if(this.isLineLoop){let _=u.getX(p-1),m=u.getX(f),g=Ya(this,e,xo,l,_,m,p-1);g&&t.push(g)}}else{let f=Math.max(0,o.start),p=Math.min(d.count,o.start+o.count);for(let _=f,m=p-1;_<m;_+=c){let g=Ya(this,e,xo,l,_,_+1,_);g&&t.push(g)}if(this.isLineLoop){let _=Ya(this,e,xo,l,p-1,f,p-1);_&&t.push(_)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Ya(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(dl.fromBufferAttribute(a,s),fl.fromBufferAttribute(a,r),t.distanceSqToSegment(dl,fl,Iu,Pf)>n)return;Iu.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Iu);if(!(c<e.near||c>e.far))return{distance:c,point:Pf.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var Lf=new D,Nf=new D,Po=class extends Es{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Lf.fromBufferAttribute(t,s),Nf.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Lf.distanceTo(Nf);e.setAttribute("lineDistance",new bt(n,1))}else Re("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Lo=class extends Es{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Ur=class extends on{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Me(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Uf=new Pe,Du=new Pi,Ka=new rn,$a=new D,No=class extends Lt{constructor(e=new yt,t=new Ur){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ka.copy(n.boundingSphere),Ka.applyMatrix4(s),Ka.radius+=r,e.ray.intersectsSphere(Ka)===!1)return;Uf.copy(s).invert(),Du.copy(e.ray).applyMatrix4(Uf);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=n.index,h=n.attributes.position;if(c!==null){let d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let p=d,_=f;p<_;p++){let m=c.getX(p);$a.fromBufferAttribute(h,m),Df($a,m,l,s,e,t,this)}}else{let d=Math.max(0,o.start),f=Math.min(h.count,o.start+o.count);for(let p=d,_=f;p<_;p++)$a.fromBufferAttribute(h,p),Df($a,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Df(i,e,t,n,s,r,o){let a=Du.distanceSqToPoint(i);if(a<t){let l=new D;Du.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Uo=class extends Gt{constructor(e=[],t=ki,n,s,r,o,a,l,c,u){super(e,t,n,s,r,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Rs=class extends Gt{constructor(e,t,n,s,r,o,a,l,c){super(e,t,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Kn=class extends Gt{constructor(e,t,n=Zn,s,r,o,a=_t,l=_t,c,u=oi,h=1){if(u!==oi&&u!==di)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:h};super(d,s,r,o,a,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ar(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Do=class extends Kn{constructor(e,t=Zn,n=ki,s,r,o=_t,a=_t,l,c=oi){let u={width:e,height:e,depth:1},h=[u,u,u,u,u,u];super(e,e,t,n,s,r,o,a,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Oo=class extends Gt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Dr=class i extends yt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],u=[],h=[],d=0,f=0;p("z","y","x",-1,-1,n,t,e,o,r,0),p("z","y","x",1,-1,n,t,-e,o,r,1),p("x","z","y",1,1,e,n,t,s,o,2),p("x","z","y",1,-1,e,n,-t,s,o,3),p("x","y","z",1,-1,e,t,n,s,r,4),p("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new bt(c,3)),this.setAttribute("normal",new bt(u,3)),this.setAttribute("uv",new bt(h,2));function p(_,m,g,v,S,w,T,M,y,b,C){let E=w/y,P=T/b,O=w/2,N=T/2,L=M/2,B=y+1,z=b+1,H=0,X=0,V=new D;for(let Z=0;Z<z;Z++){let K=Z*P-N;for(let ie=0;ie<B;ie++){let me=ie*E-O;V[_]=me*v,V[m]=K*S,V[g]=L,c.push(V.x,V.y,V.z),V[_]=0,V[m]=0,V[g]=M>0?1:-1,u.push(V.x,V.y,V.z),h.push(ie/y),h.push(1-Z/b),H+=1}}for(let Z=0;Z<b;Z++)for(let K=0;K<y;K++){let ie=d+K+B*Z,me=d+K+B*(Z+1),Y=d+(K+1)+B*(Z+1),ae=d+(K+1)+B*Z;l.push(ie,me,ae),l.push(me,Y,ae),X+=6}a.addGroup(f,X,C),f+=X,d+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Or=class i extends yt{constructor(e=[new ye(0,-.5),new ye(.5,0),new ye(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=Ge(s,0,Math.PI*2);let r=[],o=[],a=[],l=[],c=[],u=1/t,h=new D,d=new ye,f=new D,p=new D,_=new D,m=0,g=0;for(let v=0;v<=e.length-1;v++)switch(v){case 0:m=e[v+1].x-e[v].x,g=e[v+1].y-e[v].y,f.x=g*1,f.y=-m,f.z=g*0,_.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:_.normalize(),l.push(_.x,_.y,_.z);break;default:m=e[v+1].x-e[v].x,g=e[v+1].y-e[v].y,f.x=g*1,f.y=-m,f.z=g*0,p.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),l.push(f.x,f.y,f.z),_.copy(p)}for(let v=0;v<=t;v++){let S=n+v*u*s,w=Math.sin(S),T=Math.cos(S);for(let M=0;M<=e.length-1;M++){h.x=e[M].x*w,h.y=e[M].y,h.z=e[M].x*T,o.push(h.x,h.y,h.z),d.x=v/t,d.y=M/(e.length-1),a.push(d.x,d.y);let y=l[3*M+0]*w,b=l[3*M+1],C=l[3*M+0]*T;c.push(y,b,C)}}for(let v=0;v<t;v++)for(let S=0;S<e.length-1;S++){let w=S+v*e.length,T=w,M=w+e.length,y=w+e.length+1,b=w+1;r.push(T,M,b),r.push(y,b,M)}this.setIndex(r),this.setAttribute("position",new bt(o,3)),this.setAttribute("uv",new bt(a,2)),this.setAttribute("normal",new bt(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}};var Cs=class i extends yt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,u=l+1,h=e/a,d=t/l,f=[],p=[],_=[],m=[];for(let g=0;g<u;g++){let v=g*d-o;for(let S=0;S<c;S++){let w=S*h-r;p.push(w,-v,0),_.push(0,0,1),m.push(S/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let v=0;v<a;v++){let S=v+c*g,w=v+c*(g+1),T=v+1+c*(g+1),M=v+1+c*g;f.push(S,w,M),f.push(w,T,M)}this.setIndex(f),this.setAttribute("position",new bt(p,3)),this.setAttribute("normal",new bt(_,3)),this.setAttribute("uv",new bt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};function ks(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Of(s))s.isRenderTargetTexture?(Re("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Of(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function an(i){let e={};for(let t=0;t<i.length;t++){let n=ks(i[t]);for(let s in n)e[s]=n[s]}return e}function Of(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Bg(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function mh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ke.workingColorSpace}var fc={clone:ks,merge:an},Fg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,kg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,In=class extends on{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Fg,this.fragmentShader=kg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ks(e.uniforms),this.uniformsGroups=Bg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Me().setHex(s.value);break;case"v2":this.uniforms[n].value=new ye().fromArray(s.value);break;case"v3":this.uniforms[n].value=new D().fromArray(s.value);break;case"v4":this.uniforms[n].value=new tt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new ke().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Pe().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},pl=class extends In{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},St=class extends on{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Me(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Me(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ia,this.normalScale=new ye(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Bn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},gn=class extends St{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ye(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Me(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Me(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Me(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return Ge(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Dn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Dn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Bo=class extends on{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Me(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Me(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ia,this.normalScale=new ye(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Bn,this.combine=Al,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ml=class extends on{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=x0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},gl=class extends on{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ji(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function vo(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function zg(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function Bf(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let l=0;l!==e;++l)s[o++]=i[a+l]}return s}function Hg(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var ci=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let o;n:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break t}o=t.length;break n}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break t}o=n,n=0;break n}break e}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},_l=class extends ci{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:vs,endingEnd:vs}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case bs:r=e,a=2*t-n;break;case So:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case bs:o=e,l=2*n-t;break;case So:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,u=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(s-t),_=p*p,m=_*p,g=-d*m+2*d*_-d*p,v=(1+d)*m+(-1.5-2*d)*_+(-.5+d)*p+1,S=(-1-f)*m+(1.5+f)*_+.5*p,w=f*m-f*_;for(let T=0;T!==a;++T)r[T]=g*o[u+T]+v*o[c+T]+S*o[l+T]+w*o[h+T];return r}},Fo=class extends ci{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=(n-t)/(s-t),h=1-u;for(let d=0;d!==a;++d)r[d]=o[c+d]*h+o[l+d]*u;return r}},yl=class extends ci{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},xl=class extends ci{interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this.inTangents,h=this.outTangents;if(!u||!h){let p=(n-t)/(s-t),_=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*_+o[l+m]*p;return r}let d=a*2,f=e-1;for(let p=0;p!==a;++p){let _=o[c+p],m=o[l+p],g=f*d+p*2,v=h[g],S=h[g+1],w=e*d+p*2,T=u[w],M=u[w+1],y=Gg(n,t,v,T,s);r[p]=N0(y,_,S,M,m)}return r}};function N0(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Vg(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Gg(i,e,t,n,s){let r=(i-e)/(s-e);for(let o=0;o<8;o++){let a=N0(r,e,t,n,s)-i;if(Math.abs(a)<1e-10)break;let l=Vg(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var Mn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ji(t,this.TimeBufferType),this.values=ji(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ji(e.times,Array),values:ji(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),vo(e.settings)&&(n.settings={inTangents:ji(e.settings.inTangents,Array),outTangents:ji(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new yl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Fo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new _l(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new xl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Ms:t=this.InterpolantFactoryMethodDiscrete;break;case Ss:t=this.InterpolantFactoryMethodLinear;break;case Qa:t=this.InterpolantFactoryMethodSmooth;break;case Uu:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Re("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ms;case this.InterpolantFactoryMethodLinear:return Ss;case this.InterpolantFactoryMethodSmooth:return Qa;case this.InterpolantFactoryMethodBezier:return Uu}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;vo(this.settings)&&(Ff(this.settings.inTangents,e),Ff(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;vo(this.settings)&&(kf(this.settings.inTangents,e),kf(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ue("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ue("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){Ue("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Ue("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&eg(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){Ue("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Qa,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],u=e[a+1];if(c!==u&&(a!==1||c!==e[0]))if(s)l=!0;else{let h=a*n,d=h-n,f=h+n;for(let p=0;p!==n;++p){let _=t[h+p];if(_!==t[d+p]||_!==t[f+p]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let h=a*n,d=o*n;for(let f=0;f!==n;++f)t[d+f]=t[h+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,vo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Ff(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function kf(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Mn.prototype.ValueTypeName="";Mn.prototype.TimeBufferType=Float32Array;Mn.prototype.ValueBufferType=Float32Array;Mn.prototype.DefaultInterpolation=Ss;var Ni=class extends Mn{constructor(e,t,n){super(e,t,n)}};Ni.prototype.ValueTypeName="bool";Ni.prototype.ValueBufferType=Array;Ni.prototype.DefaultInterpolation=Ms;Ni.prototype.InterpolantFactoryMethodLinear=void 0;Ni.prototype.InterpolantFactoryMethodSmooth=void 0;var ko=class extends Mn{constructor(e,t,n,s){super(e,t,n,s)}};ko.prototype.ValueTypeName="color";var Ui=class extends Mn{constructor(e,t,n,s){super(e,t,n,s)}};Ui.prototype.ValueTypeName="number";var vl=class extends ci{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let u=c+a;c!==u;c+=4)Ze.slerpFlat(r,0,o,c-a,o,c,l);return r}},Di=class extends Mn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new vl(this.times,this.values,this.getValueSize(),e)}};Di.prototype.ValueTypeName="quaternion";Di.prototype.InterpolantFactoryMethodSmooth=void 0;var Oi=class extends Mn{constructor(e,t,n){super(e,t,n)}};Oi.prototype.ValueTypeName="string";Oi.prototype.ValueBufferType=Array;Oi.prototype.DefaultInterpolation=Ms;Oi.prototype.InterpolantFactoryMethodLinear=void 0;Oi.prototype.InterpolantFactoryMethodSmooth=void 0;var Qi=class extends Mn{constructor(e,t,n,s){super(e,t,n,s)}};Qi.prototype.ValueTypeName="vector";var Is=class{constructor(e="",t=-1,n=[],s=hc){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=fi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(Xg(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(Mn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let u=zg(l);l=Bf(l,1,u),c=Bf(c,1,u),!s&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new Ui(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],u=c.name.match(r);if(u&&u.length>1){let h=u[1],d=s[h];d||(s[h]=d=[]),d.push(c)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Wg(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ui;case"vector":case"vector2":case"vector3":case"vector4":return Qi;case"color":return ko;case"quaternion":return Di;case"bool":case"boolean":return Ni;case"string":return Oi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function Xg(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Wg(i.type);if(i.times===void 0){let n=[],s=[];Hg(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),vo(i.settings)&&(t.settings={inTangents:ji(i.settings.inTangents,Float32Array),outTangents:ji(i.settings.outTangents,Float32Array)}),t}var si={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(zf(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!zf(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function zf(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Br=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){let h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=c.length;h<d;h+=2){let f=c[h],p=c[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},U0=new Br,$n=class{constructor(e){this.manager=e!==void 0?e:U0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};$n.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ri={},Ou=class extends Error{constructor(e,t){super(e),this.response=t}},Ps=class extends $n{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=si.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Ri[e]!==void 0){Ri[e].push({onLoad:t,onProgress:n,onError:s});return}Ri[e]=[],Ri[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Re("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let u=Ri[e],h=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,p=f!==0,_=0,m=new ReadableStream({start(g){v();function v(){h.read().then(({done:S,value:w})=>{if(S)g.close();else{_+=w.byteLength;let T=new ProgressEvent("progress",{lengthComputable:p,loaded:_,total:f});for(let M=0,y=u.length;M<y;M++){let b=u[M];b.onProgress&&b.onProgress(T)}g.enqueue(w),v()}},S=>{g.error(S)})}}});return new Response(m)}else throw new Ou(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,a));case"json":return c.json();default:if(a==="")return c.text();{let h=/charset="?([^;"\s]*)"?/i.exec(a),d=h&&h[1]?h[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{si.add(`file:${e}`,c);let u=Ri[e];delete Ri[e];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onLoad&&f.onLoad(c)}}).catch(c=>{let u=Ri[e];if(u===void 0)throw this.manager.itemError(e),c;delete Ri[e];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var _r=new WeakMap,bl=class extends $n{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=si.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let h=_r.get(o);h===void 0&&(h=[],_r.set(o,h)),h.push({onLoad:t,onError:s})}return o}let a=wr("img");function l(){u(),t&&t(this);let h=_r.get(this)||[];for(let d=0;d<h.length;d++){let f=h[d];f.onLoad&&f.onLoad(this)}_r.delete(this),r.manager.itemEnd(e)}function c(h){u(),s&&s(h),si.remove(`image:${e}`);let d=_r.get(this)||[];for(let f=0;f<d.length;f++){let p=d[f];p.onError&&p.onError(h)}_r.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),si.add(`image:${e}`,a),r.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}};var zo=class extends $n{constructor(e){super(e)}load(e,t,n,s){let r=this,o=new Ji,a=new Ps(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setPath(this.path),a.setWithCredentials(r.withCredentials),a.load(e,function(l){let c;try{c=r.parse(l)}catch(u){s!==void 0?s(u):Ue(u);return}r._applyTexData(o,c),t&&t(o,c)},n,s),o}createDataTexture(e){let t=new Ji;return this._applyTexData(t,this.parse(e)),t}_applyTexData(e,t){t.image!==void 0?e.image=t.image:t.data!==void 0&&(e.image.width=t.width,e.image.height=t.height,e.image.data=t.data),e.wrapS=t.wrapS!==void 0?t.wrapS:bn,e.wrapT=t.wrapT!==void 0?t.wrapT:bn,e.magFilter=t.magFilter!==void 0?t.magFilter:vt,e.minFilter=t.minFilter!==void 0?t.minFilter:vt,e.anisotropy=t.anisotropy!==void 0?t.anisotropy:1,t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.mipmaps!==void 0&&(e.mipmaps=t.mipmaps,e.minFilter=jn),t.mipmapCount===1&&(e.minFilter=vt),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),e.needsUpdate=!0}},Ls=class extends $n{constructor(e){super(e)}load(e,t,n,s){let r=new Gt,o=new bl(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Fr=class extends Lt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Me(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}};var Pu=new Pe,Hf=new D,Vf=new D,kr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ye(512,512),this.mapType=Sn,this.map=null,this.mapPass=null,this.matrix=new Pe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new li,this._frameExtents=new ye(1,1),this._viewportCount=1,this._viewports=[new tt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Hf.setFromMatrixPosition(e.matrixWorld),t.position.copy(Hf),Vf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Vf),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Pu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Pu,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Sr||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(Pu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ja=new D,Za=new Ze,ii=new D,Ho=class extends Lt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Pe,this.projectionMatrix=new Pe,this.projectionMatrixInverse=new Pe,this.coordinateSystem=Un,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ja,Za,ii),ii.x===1&&ii.y===1&&ii.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ja,Za,ii.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(ja,Za,ii),ii.x===1&&ii.y===1&&ii.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ja,Za,ii.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},$i=new D,Gf=new ye,Wf=new ye,Ht=class extends Ho{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ws*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(bo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ws*2*Math.atan(Math.tan(bo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){$i.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set($i.x,$i.y).multiplyScalar(-e/$i.z),$i.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set($i.x,$i.y).multiplyScalar(-e/$i.z)}getViewSize(e,t){return this.getViewBounds(e,Gf,Wf),t.subVectors(Wf,Gf)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(bo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Bu=class extends kr{constructor(){super(new Ht(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=ws*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Ns=class extends Fr{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Lt.DEFAULT_UP),this.updateMatrix(),this.target=new Lt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Bu}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Fu=class extends kr{constructor(){super(new Ht(90,1,.5,500)),this.isPointLightShadow=!0}},Vo=class extends Fr{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Fu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Bi=class extends Ho{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ku=class extends kr{constructor(){super(new Bi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},es=class extends Fr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Lt.DEFAULT_UP),this.updateMatrix(),this.target=new Lt,this.shadow=new ku}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Fi=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Lu=new WeakMap,Go=class extends $n{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Re("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Re("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=si.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{Lu.has(o)===!0?(s&&s(Lu.get(o)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return si.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),Lu.set(l,c),si.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});si.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var yr=-90,xr=1,zr=class extends Lt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ht(yr,xr,e,t);s.layers=this.layers,this.add(s);let r=new Ht(yr,xr,e,t);r.layers=this.layers,this.add(r);let o=new Ht(yr,xr,e,t);o.layers=this.layers,this.add(o);let a=new Ht(yr,xr,e,t);a.layers=this.layers,this.add(a);let l=new Ht(yr,xr,e,t);l.layers=this.layers,this.add(l);let c=new Ht(yr,xr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Un)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Sr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=_,e.setRenderTarget(n,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(h,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Ml=class extends Ht{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Sl=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let s,r,o;switch(t){case"quaternion":s=this._slerp,r=this._slerpAdditive,o=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":s=this._select,r=this._select,o=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:s=this._lerp,r=this._lerpAdditive,o=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=s,this._mixBufferRegionAdditive=r,this._setIdentity=o,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,s=this.valueSize,r=e*s+s,o=this.cumulativeWeight;if(o===0){for(let a=0;a!==s;++a)n[r+a]=n[a];o=t}else{o+=t;let a=t/o;this._mixBufferRegion(n,r,0,a,s)}this.cumulativeWeight=o}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,s=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,s,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,s=e*t+t,r=this.cumulativeWeight,o=this.cumulativeWeightAdditive,a=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=t*this._origIndex;this._mixBufferRegion(n,s,l,1-r,t)}o>0&&this._mixBufferRegionAdditive(n,s,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(n[l]!==n[l+t]){a.setValue(n,s);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,s=n*this._origIndex;e.getValue(t,s);for(let r=n,o=s;r!==o;++r)t[r]=t[s+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,s,r){if(s>=.5)for(let o=0;o!==r;++o)e[t+o]=e[n+o]}_slerp(e,t,n,s){Ze.slerpFlat(e,t,e,t,e,n,s)}_slerpAdditive(e,t,n,s,r){let o=this._workIndex*r;Ze.multiplyQuaternionsFlat(e,o,e,t,e,n),Ze.slerpFlat(e,t,e,t,e,o,s)}_lerp(e,t,n,s,r){let o=1-s;for(let a=0;a!==r;++a){let l=t+a;e[l]=e[l]*o+e[n+a]*s}}_lerpAdditive(e,t,n,s,r){for(let o=0;o!==r;++o){let a=t+o;e[a]=e[a]+e[n+o]*s}}},gh="\\[\\]\\.:\\/",qg=new RegExp("["+gh+"]","g"),_h="[^"+gh+"]",Yg="[^"+gh.replace("\\.","")+"]",Kg=/((?:WC+[\/:])*)/.source.replace("WC",_h),$g=/(WCOD+)?/.source.replace("WCOD",Yg),jg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",_h),Zg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",_h),Jg=new RegExp("^"+Kg+$g+jg+Zg+"$"),Qg=["material","materials","bones","map"],Ja=["__proto__","constructor","prototype"],zu=class{constructor(e,t,n){let s=n||ct.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ct=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(qg,"")}static parseTrackName(e){let t=Jg.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Qg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Re("PropertyBinding: No target node found for track: "+this.path+".");return}if(Ja.includes(n)||Ja.includes(t.objectIndex)||Ja.includes(s)||Ja.includes(r)){Ue("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){Ue("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ue("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ue("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ue("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ue("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ue("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){Ue("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;Ue("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ue("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ue("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(o[r]===void 0){Ue("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ct.Composite=zu;ct.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ct.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ct.prototype.GetterByBindingType=[ct.prototype._getValue_direct,ct.prototype._getValue_array,ct.prototype._getValue_arrayElement,ct.prototype._getValue_toArray];ct.prototype.SetterByBindingTypeAndVersioning=[[ct.prototype._setValue_direct,ct.prototype._setValue_direct_setNeedsUpdate,ct.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ct.prototype._setValue_array,ct.prototype._setValue_array_setNeedsUpdate,ct.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ct.prototype._setValue_arrayElement,ct.prototype._setValue_arrayElement_setNeedsUpdate,ct.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ct.prototype._setValue_fromArray,ct.prototype._setValue_fromArray_setNeedsUpdate,ct.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var wl=class{constructor(e,t,n=null,s=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=s;let r=t.tracks,o=r.length,a=new Array(o),l={endingStart:vs,endingEnd:vs};for(let c=0;c!==o;++c){let u=r[c].createInterpolant(null);a[c]=u,u.settings=l}this._interpolantSettings=l,this._interpolants=a,this._propertyBindings=new Array(o),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=g0,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let s=this._clip.duration,r=e._clip.duration,o=r/s,a=s/r;e._restoreTimeScale=e.timeScale,this._restoreTimeScale=this.timeScale,e.warp(1,o,t),this.warp(a,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let s=this._mixer,r=s.time,o=this.timeScale,a=this._timeScaleInterpolant;a===null&&(a=s._lendControlInterpolant(),this._timeScaleInterpolant=a);let l=a.parameterPositions,c=a.sampleValues;return l[0]=r,l[1]=r+n,c[0]=e/o,c[1]=t/o,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,s){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let l=(e-r)*n;l<0||n===0?t=0:(this._startTime=null,t=n*l)}t*=this._updateTimeScale(e);let o=this._updateTime(t),a=this._updateWeight(e);if(a>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case y0:for(let u=0,h=l.length;u!==h;++u)l[u].evaluate(o),c[u].accumulateAdditive(a);break;case hc:default:for(let u=0,h=l.length;u!==h;++u)l[u].evaluate(o),c[u].accumulate(s,a)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopFading(),s===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(t===0?this.paused=!0:(this._restoreTimeScale!==null&&(t=this._restoreTimeScale),this.timeScale=t),this.stopWarping())}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,s=this.time+e,r=this._loopCount,o=n===_0;if(e===0)return r===-1?s:o&&(r&1)===1?t-s:s;if(n===m0){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(s>=t)s=t;else if(s<0)s=0;else{this.time=s;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,o)):this._setEndings(this.repetitions===0,!0,o)),s>=t||s<0){let a=Math.floor(s/t);s-=t*a,r+=Math.abs(a);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,s=e>0?t:0,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,o)}else this._setEndings(!1,!1,o);this._loopCount=r,this.time=s,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:a})}}else this._loopCount=r,this.time=s;if(o&&(r&1)===1)return t-s}return s}_setEndings(e,t,n){let s=this._interpolantSettings,r=s.endingStart,o=s.endingEnd;if(n?(s.endingStart=bs,s.endingEnd=bs):(e?s.endingStart=this.zeroSlopeAtStart?bs:vs:s.endingStart=So,t?s.endingEnd=this.zeroSlopeAtEnd?bs:vs:s.endingEnd=So),s.endingStart!==r||s.endingEnd!==o){let a=this._interpolants;for(let l=0,c=a.length;l!==c;++l)a[l]._cachedIndex=0}}_scheduleFading(e,t,n){let s=this._mixer,r=s.time,o=this._weightInterpolant;o===null&&(o=s._lendControlInterpolant(),this._weightInterpolant=o);let a=o.parameterPositions,l=o.sampleValues;return a[0]=r,l[0]=t,a[1]=r+e,l[1]=n,this}},e_=new Float32Array(1),Wo=class extends On{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(e,t){let n=e._localRoot||this._root,s=e._clip.tracks,r=s.length,o=e._propertyBindings,a=e._interpolants,l=n.uuid,c=this._bindingsByRootAndName,u=c.get(l);u===void 0&&(u=new Map,c.set(l,u));for(let h=0;h!==r;++h){let d=s[h],f=d.name,p=u.get(f);if(p!==void 0)++p.referenceCount,o[h]=p;else{if(p=o[h],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,l,f));continue}let _=t&&t._propertyBindings[h].binding.parsedPath;p=new Sl(ct.create(n,f,_),d.ValueTypeName,d.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,l,f),o[h]=p}a[h].resultBuffer=p.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,s=e._clip.uuid,r=this._actionsByClip.get(s);this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,s,n)}let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip=new Map,this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName=new Map,this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let s=this._actions,r=this._actionsByClip,o=r.get(t);if(o===void 0)o={knownActions:[e],actionByRoot:new Map},e._byClipCacheIndex=0,r.set(t,o);else{let a=o.knownActions;e._byClipCacheIndex=a.length,a.push(e)}e._cacheIndex=s.length,s.push(e),o.actionByRoot.set(n,e)}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],s=e._cacheIndex;n._cacheIndex=s,t[s]=n,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,o=this._actionsByClip,a=o.get(r),l=a.knownActions,c=l[l.length-1],u=e._byClipCacheIndex;c._byClipCacheIndex=u,l[u]=c,l.pop(),e._byClipCacheIndex=null;let h=a.actionByRoot,d=(e._localRoot||this._root).uuid;h.delete(d),l.length===0&&o.delete(r),this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,s=this._nActiveActions++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,s=--this._nActiveActions,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){let s=this._bindingsByRootAndName,r=this._bindings,o=s.get(t);o===void 0&&(o=new Map,s.set(t,o)),o.set(n,e),e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,s=n.rootNode.uuid,r=n.path,o=this._bindingsByRootAndName,a=o.get(s),l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),a.delete(r),a.size===0&&o.delete(s)}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,s=this._nActiveBindings++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,s=--this._nActiveBindings,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new Fo(new Float32Array(2),new Float32Array(2),1,e_),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,s=--this._nActiveControlInterpolants,r=t[s];e.__cacheIndex=s,t[s]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){let s=t||this._root,r=s.uuid,o=typeof e=="string"?Is.findByName(s,e):e,a=o!==null?o.uuid:e,l=this._actionsByClip.get(a),c=null;if(n===void 0&&(o!==null?n=o.blendMode:n=hc),l!==void 0){let h=l.actionByRoot.get(r);if(h!==void 0&&h.blendMode===n)return h;c=l.knownActions[0],o===null&&(o=c._clip)}if(o===null)return null;let u=new wl(this,o,t,n);return this._bindAction(u,c),this._addInactiveAction(u,a,r),u}existingAction(e,t){let n=t||this._root,s=n.uuid,r=typeof e=="string"?Is.findByName(n,e):e,o=r?r.uuid:e,a=this._actionsByClip.get(o);return a!==void 0&&a.actionByRoot.get(s)||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,s=this.time+=e,r=Math.sign(e),o=this._accuIndex^=1;for(let c=0;c!==n;++c)t[c]._update(s,e,r,o);let a=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)a[c].apply(o);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0,this._actions[t]._loopCount=-1;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,s=this._actionsByClip,r=s.get(n);if(r!==void 0){let o=r.knownActions;for(let a=0,l=o.length;a!==l;++a){let c=o[a];this._deactivateAction(c);let u=c._cacheIndex,h=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,h._cacheIndex=u,t[u]=h,t.pop(),this._removeInactiveBindingsForAction(c)}s.delete(n)}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let o of n.values()){let a=o.actionByRoot.get(t);a!==void 0&&(this._deactivateAction(a),this._removeInactiveAction(a))}let s=this._bindingsByRootAndName,r=s.get(t);if(r!==void 0)for(let o of r.values())o.restoreOriginalState(),this._removeInactiveBinding(o)}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var Hr=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Ge(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(Ge(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Sh=class Sh{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};Sh.prototype.isMatrix2=!0;var Hu=Sh;var Xo=class extends On{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}},Ci=t_();function t_(){let i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,s[l]=24,s[l|256]=24):(n[l]=31744,n[l|256]=64512,s[l]=13,s[l|256]=13)}let r=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,u=0;for(;(c&8388608)===0;)c<<=1,u-=8388608;c&=-8388609,u+=947912704,r[l]=c|u}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)o[l]=l<<23;o[31]=1199570944,o[32]=2147483648;for(let l=33;l<63;++l)o[l]=2147483648+(l-32<<23);o[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(a[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:o,offsetTable:a}}function n_(i){Math.abs(i)>65504&&Re("DataUtils.toHalfFloat(): Value out of range."),i=Ge(i,-65504,65504),Ci.floatView[0]=i;let e=Ci.uint32View[0],t=e>>23&511;return Ci.baseTable[t]+((e&8388607)>>Ci.shiftTable[t])}function i_(i){let e=i>>10;return Ci.uint32View[0]=Ci.mantissaTable[Ci.offsetTable[e]+(i&1023)]+Ci.exponentTable[e],Ci.floatView[0]}var ts=class{static toHalfFloat(e){return n_(e)}static fromHalfFloat(e){return i_(e)}};function yh(i,e,t,n){let s=s_(n);switch(t){case sh:return i*e;case Pl:return i*e/s.components*s.byteLength;case Ll:return i*e/s.components*s.byteLength;case rs:return i*e*2/s.components*s.byteLength;case Nl:return i*e*2/s.components*s.byteLength;case rh:return i*e*3/s.components*s.byteLength;case Fn:return i*e*4/s.components*s.byteLength;case Ul:return i*e*4/s.components*s.byteLength;case jo:case Zo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Jo:case Qo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ol:case Fl:return Math.max(i,16)*Math.max(e,8)/4;case Dl:case Bl:return Math.max(i,8)*Math.max(e,8)/2;case kl:case zl:case Vl:case Gl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Hl:case ea:case Wl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Xl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ql:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Yl:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Kl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case $l:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case jl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Zl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Jl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Ql:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case ec:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case tc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case nc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case ic:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case sc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case rc:case oc:case ac:return Math.ceil(i/4)*Math.ceil(e/4)*16;case lc:case cc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ta:case uc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function s_(i){switch(i){case Sn:case eh:return{byteLength:1,components:1};case Xr:case th:case Qt:return{byteLength:2,components:1};case Cl:case Il:return{byteLength:2,components:4};case Zn:case Rl:case $t:return{byteLength:4,components:1};case nh:case ih:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Re("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function np(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function o_(i){let e=new WeakMap;function t(l,c){let u=l.array,h=l.usage,d=u.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,u,h),l.onUploadCallback();let p;if(u instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)p=i.HALF_FLOAT;else if(u instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)p=i.SHORT;else if(u instanceof Uint32Array)p=i.UNSIGNED_INT;else if(u instanceof Int32Array)p=i.INT;else if(u instanceof Int8Array)p=i.BYTE;else if(u instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:f,type:p,bytesPerElement:u.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,u){let h=c.array,d=c.updateRanges;if(i.bindBuffer(u,l),d.length===0)i.bufferSubData(u,0,h);else{d.sort(s);let f=0;for(let p=1;p<d.length;p++){let _=d[f],m=d[p];m.start<=_.start+_.count+1?_.count=Math.max(_.count,m.start+m.count-_.start):(++f,d[f]=m)}d.length=f+1;for(let p=0,_=d.length;p<_;p++){let m=d[p];i.bufferSubData(u,m.start*h.BYTES_PER_ELEMENT,h,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(i.deleteBuffer(c.buffer),e.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let h=e.get(l);(!h||h.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let u=e.get(l);if(u===void 0)e.set(l,t(l,c));else if(u.version<l.version){if(u.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,l,c),u.version=l.version}}return{get:r,remove:o,update:a}}var a_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,l_=`#ifdef USE_ALPHAHASH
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
#endif`,c_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,u_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,h_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,d_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,f_=`#ifdef USE_AOMAP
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
#endif`,p_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,m_=`#ifdef USE_BATCHING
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
#endif`,g_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,__=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,y_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,x_=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,v_=`#ifdef USE_IRIDESCENCE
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
#endif`,b_=`#ifdef USE_BUMPMAP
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
#endif`,M_=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,S_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,w_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,T_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,A_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,E_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,R_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,C_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,I_=`#define PI 3.141592653589793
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
} // validated`,P_=`vec3 transformedNormal = objectNormal;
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
#endif`,L_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,N_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,U_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,D_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,O_="gl_FragColor = linearToOutputTexel( gl_FragColor );",B_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,F_=`#ifdef USE_ENVMAP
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
#endif`,k_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,z_=`#ifdef USE_ENVMAP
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
#endif`,H_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,V_=`#ifdef USE_ENVMAP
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
#endif`,G_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,W_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,X_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,q_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Y_=`#ifdef USE_GRADIENTMAP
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
}`,K_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,$_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,j_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Z_=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,J_=`#ifdef USE_ANISOTROPY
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
#endif`,Q_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ey=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ty=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ny=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,iy=`PhysicalMaterial material;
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
#endif`,sy=`uniform sampler2D dfgLUT;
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
}`,ry=`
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
#endif`,oy=`#if defined( RE_IndirectDiffuse )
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
#endif`,ay=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ly=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,cy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,uy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,hy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,fy=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,py=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,my=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,gy=`#if defined( USE_POINTS_UV )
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
#endif`,_y=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,yy=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,xy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,vy=`#if defined( USE_MORPHCOLORS )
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
#endif`,by=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,My=`#ifdef USE_MORPHTARGETS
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
#endif`,Sy=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Ty=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Ay=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ey=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ry=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Cy=`#ifdef USE_NORMALMAP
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
#endif`,Iy=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Py=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ly=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ny=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Uy=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Dy=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Oy=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,By=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Fy=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ky=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,zy=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Hy=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Vy=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Gy=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Wy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Xy=`float getShadowMask() {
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
}`,qy=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Yy=`#ifdef USE_SKINNING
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
#endif`,Ky=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,$y=`#ifdef USE_SKINNING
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
#endif`,jy=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Zy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Jy=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Qy=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,ex=`#ifdef USE_TRANSMISSION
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
#endif`,tx=`#ifdef USE_TRANSMISSION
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
#endif`,nx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ix=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,sx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,rx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ox=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ax=`uniform sampler2D t2D;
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
}`,lx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cx=`uniform float backgroundBlurriness;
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
}`,ux=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dx=`#include <common>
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
}`,fx=`#if DEPTH_PACKING == 3200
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
}`,px=`#define DISTANCE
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
}`,mx=`#define DISTANCE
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
}`,gx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,_x=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yx=`uniform float scale;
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
}`,xx=`uniform vec3 diffuse;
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
}`,vx=`#include <common>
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
}`,bx=`uniform vec3 diffuse;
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
}`,Mx=`#define LAMBERT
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
}`,Sx=`#define LAMBERT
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
}`,wx=`#define MATCAP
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
}`,Tx=`#define MATCAP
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
}`,Ax=`#define NORMAL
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
}`,Ex=`#define NORMAL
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
}`,Rx=`#define PHONG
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
}`,Cx=`#define PHONG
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
}`,Ix=`#define STANDARD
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
}`,Px=`#define STANDARD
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
}`,Lx=`#define TOON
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
}`,Nx=`#define TOON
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
}`,Ux=`uniform float size;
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
}`,Dx=`uniform vec3 diffuse;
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
}`,Ox=`#include <common>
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
}`,Bx=`uniform vec3 color;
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
}`,Fx=`uniform float rotation;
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
}`,kx=`uniform vec3 diffuse;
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
}`,De={alphahash_fragment:a_,alphahash_pars_fragment:l_,alphamap_fragment:c_,alphamap_pars_fragment:u_,alphatest_fragment:h_,alphatest_pars_fragment:d_,aomap_fragment:f_,aomap_pars_fragment:p_,batching_pars_vertex:m_,batching_vertex:g_,begin_vertex:__,beginnormal_vertex:y_,bsdfs:x_,iridescence_fragment:v_,bumpmap_pars_fragment:b_,clipping_planes_fragment:M_,clipping_planes_pars_fragment:S_,clipping_planes_pars_vertex:w_,clipping_planes_vertex:T_,color_fragment:A_,color_pars_fragment:E_,color_pars_vertex:R_,color_vertex:C_,common:I_,defaultnormal_vertex:P_,displacementmap_pars_vertex:L_,displacementmap_vertex:N_,emissivemap_fragment:U_,emissivemap_pars_fragment:D_,colorspace_fragment:O_,colorspace_pars_fragment:B_,envmap_fragment:F_,envmap_common_pars_fragment:k_,envmap_pars_fragment:z_,envmap_pars_vertex:H_,envmap_physical_pars_fragment:J_,envmap_vertex:V_,fog_vertex:G_,fog_pars_vertex:W_,fog_fragment:X_,fog_pars_fragment:q_,gradientmap_pars_fragment:Y_,lightmap_pars_fragment:K_,lights_lambert_fragment:$_,lights_lambert_pars_fragment:j_,lights_pars_begin:Z_,lights_toon_fragment:Q_,lights_toon_pars_fragment:ey,lights_phong_fragment:ty,lights_phong_pars_fragment:ny,lights_physical_fragment:iy,lights_physical_pars_fragment:sy,lights_fragment_begin:ry,lights_fragment_maps:oy,lights_fragment_end:ay,lightprobes_pars_fragment:ly,logdepthbuf_fragment:cy,logdepthbuf_pars_fragment:uy,logdepthbuf_pars_vertex:hy,logdepthbuf_vertex:dy,map_fragment:fy,map_pars_fragment:py,map_particle_fragment:my,map_particle_pars_fragment:gy,metalnessmap_fragment:_y,metalnessmap_pars_fragment:yy,morphinstance_vertex:xy,morphcolor_vertex:vy,morphnormal_vertex:by,morphtarget_pars_vertex:My,morphtarget_vertex:Sy,normal_fragment_begin:wy,normal_fragment_maps:Ty,normal_pars_fragment:Ay,normal_pars_vertex:Ey,normal_vertex:Ry,normalmap_pars_fragment:Cy,clearcoat_normal_fragment_begin:Iy,clearcoat_normal_fragment_maps:Py,clearcoat_pars_fragment:Ly,iridescence_pars_fragment:Ny,opaque_fragment:Uy,packing:Dy,premultiplied_alpha_fragment:Oy,project_vertex:By,dithering_fragment:Fy,dithering_pars_fragment:ky,roughnessmap_fragment:zy,roughnessmap_pars_fragment:Hy,shadowmap_pars_fragment:Vy,shadowmap_pars_vertex:Gy,shadowmap_vertex:Wy,shadowmask_pars_fragment:Xy,skinbase_vertex:qy,skinning_pars_vertex:Yy,skinning_vertex:Ky,skinnormal_vertex:$y,specularmap_fragment:jy,specularmap_pars_fragment:Zy,tonemapping_fragment:Jy,tonemapping_pars_fragment:Qy,transmission_fragment:ex,transmission_pars_fragment:tx,uv_pars_fragment:nx,uv_pars_vertex:ix,uv_vertex:sx,worldpos_vertex:rx,background_vert:ox,background_frag:ax,backgroundCube_vert:lx,backgroundCube_frag:cx,cube_vert:ux,cube_frag:hx,depth_vert:dx,depth_frag:fx,distance_vert:px,distance_frag:mx,equirect_vert:gx,equirect_frag:_x,linedashed_vert:yx,linedashed_frag:xx,meshbasic_vert:vx,meshbasic_frag:bx,meshlambert_vert:Mx,meshlambert_frag:Sx,meshmatcap_vert:wx,meshmatcap_frag:Tx,meshnormal_vert:Ax,meshnormal_frag:Ex,meshphong_vert:Rx,meshphong_frag:Cx,meshphysical_vert:Ix,meshphysical_frag:Px,meshtoon_vert:Lx,meshtoon_frag:Nx,points_vert:Ux,points_frag:Dx,shadow_vert:Ox,shadow_frag:Bx,sprite_vert:Fx,sprite_frag:kx},aa=class extends pn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Uo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Dr(5,5,5),r=new In({name:"CubemapFromEquirect",uniforms:ks(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:_n,blending:Ds});r.uniforms.tEquirect.value=t;let o=new Mt(s,r),a=t.minFilter;return t.minFilter===jn&&(t.minFilter=vt),new zr(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},gc=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new zr(1,10,null),this._boxMesh=new Mt(new Dr(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===ki||e.mapping===ss?(this._cubemapMaterial===null&&(this._cubemapMaterial=O0(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=D0(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=O0(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=D0(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function _c(i,e,t){return new aa(i,{minFilter:jn,generateMipmaps:e,type:Qt,colorSpace:Zt,depthBuffer:t})}function $r(i,e,t){return new In({name:i,uniforms:e,vertexShader:De.cube_vert,fragmentShader:t,side:_n,blending:Ds,depthTest:!1,depthWrite:!1})}function D0(i){return $r(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function O0(i){return $r(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var zx=256,B0=256,Hx=512,Ah=class{constructor(e){this._cubeMapGenerator=new gc(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(sa(6/r),16),zx),a=Math.min(2*o,B0),l=2/a,c=2/o,u=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=_c(o,!1,!1),n.texture.minFilter=vt);let h=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=Vx());let d=this._blurMaterial.uniforms;return d.envMap.value=h.texture,d.falloff.value=-.5/(u*u),d.level.value=Math.log2(h.width/a),d.sourceSize.value=a,d.radius.value=o>16?Math.ceil(4*u/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===ki||e.mapping===ss?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(sa(s),B0),Hx);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=_c(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function Vx(){return $r("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var xe={common:{diffuse:{value:new Me(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ke},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ke}},envmap:{envMap:{value:null},envMapRotation:{value:new ke},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ke},normalScale:{value:new ye(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Me(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Me(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0},uvTransform:{value:new ke}},sprite:{diffuse:{value:new Me(16777215)},opacity:{value:1},center:{value:new ye(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ke},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0}}},mi={basic:{uniforms:an([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:De.meshbasic_vert,fragmentShader:De.meshbasic_frag},lambert:{uniforms:an([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Me(0)},envMapIntensity:{value:1}}]),vertexShader:De.meshlambert_vert,fragmentShader:De.meshlambert_frag},phong:{uniforms:an([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Me(0)},specular:{value:new Me(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:De.meshphong_vert,fragmentShader:De.meshphong_frag},standard:{uniforms:an([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new Me(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:De.meshphysical_vert,fragmentShader:De.meshphysical_frag},toon:{uniforms:an([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new Me(0)}}]),vertexShader:De.meshtoon_vert,fragmentShader:De.meshtoon_frag},matcap:{uniforms:an([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:De.meshmatcap_vert,fragmentShader:De.meshmatcap_frag},points:{uniforms:an([xe.points,xe.fog]),vertexShader:De.points_vert,fragmentShader:De.points_frag},dashed:{uniforms:an([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:De.linedashed_vert,fragmentShader:De.linedashed_frag},depth:{uniforms:an([xe.common,xe.displacementmap]),vertexShader:De.depth_vert,fragmentShader:De.depth_frag},normal:{uniforms:an([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:De.meshnormal_vert,fragmentShader:De.meshnormal_frag},sprite:{uniforms:an([xe.sprite,xe.fog]),vertexShader:De.sprite_vert,fragmentShader:De.sprite_frag},background:{uniforms:{uvTransform:{value:new ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:De.background_vert,fragmentShader:De.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ke}},vertexShader:De.backgroundCube_vert,fragmentShader:De.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:De.cube_vert,fragmentShader:De.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:De.equirect_vert,fragmentShader:De.equirect_frag},distance:{uniforms:an([xe.common,xe.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:De.distance_vert,fragmentShader:De.distance_frag},shadow:{uniforms:an([xe.lights,xe.fog,{color:{value:new Me(0)},opacity:{value:1}}]),vertexShader:De.shadow_vert,fragmentShader:De.shadow_frag}};mi.physical={uniforms:an([mi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ke},clearcoatNormalScale:{value:new ye(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ke},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ke},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ke},sheen:{value:0},sheenColor:{value:new Me(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ke},transmissionSamplerSize:{value:new ye},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ke},attenuationDistance:{value:0},attenuationColor:{value:new Me(0)},specularColor:{value:new Me(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ke},anisotropyVector:{value:new ye},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ke}}]),vertexShader:De.meshphysical_vert,fragmentShader:De.meshphysical_frag};var pc={r:0,b:0,g:0},Gx=new Pe,ip=new ke;ip.set(-1,0,0,0,1,0,0,0,1);function Wx(i,e,t,n,s,r){let o=new Me(0),a=s===!0?0:1,l,c,u=null,h=0,d=null,f=new WeakMap,p=null;function _(T){let M=T.isScene===!0?T.background:null;if(M&&M.isTexture){let y=M.mapping;(y===ki||y===ss||y===Bs||y===Ko)&&T.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=m(T):M=e.get(M)}return M}function m(T){let M=T.background,y=f.get(T);y===void 0&&(y={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){y.texture.removeEventListener("dispose",y.onTextureDispose),y.texture=null,y.renderTarget.dispose(),y.renderTarget=null}},f.set(T,y));let b=T.backgroundBlurriness;if(y.texture!==M||y.version!==M.pmremVersion||y.blurriness!==b){let C=M.image;if(!(C&&(M.isCubeTexture===!0?C.length===6&&C.includes(void 0)===!1:C.height>0)))return null;p===null&&(p=new Ah(i)),y.renderTarget=p.fromTexture(M,b,y.renderTarget),y.texture!==M&&(y.texture!==null&&y.texture.removeEventListener("dispose",y.onTextureDispose),M.addEventListener("dispose",y.onTextureDispose),y.texture=M),y.version=M.pmremVersion,y.blurriness=b}return y.renderTarget.texture}function g(T){let M=!1,y=_(T);y===null?S(o,a):y&&y.isColor&&(S(y,1),M=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?t.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(T,M){let y=_(M);y&&y.isCubeTexture?(c===void 0&&(c=new Mt(new Dr(1,1,1),new In({name:"BackgroundCubeMaterial",uniforms:ks(mi.backgroundCube.uniforms),vertexShader:mi.backgroundCube.vertexShader,fragmentShader:mi.backgroundCube.fragmentShader,side:_n,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,C,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Gx.makeRotationFromEuler(M.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(ip),c.material.toneMapped=Ke.getTransfer(y.colorSpace)!==rt,(u!==y||h!==y.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=y,h=y.version,d=i.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new Mt(new Cs(2,2),new In({name:"BackgroundMaterial",uniforms:ks(mi.background.uniforms),vertexShader:mi.background.vertexShader,fragmentShader:mi.background.fragmentShader,side:ui,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=Ke.getTransfer(y.colorSpace)!==rt,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(u!==y||h!==y.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,u=y,h=y.version,d=i.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null))}function S(T,M){T.getRGB(pc,mh(i)),t.buffers.color.setClear(pc.r,pc.g,pc.b,M,r)}function w(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return o},setClearColor:function(T,M=1){o.set(T),a=M,S(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(T){a=T,S(o,a)},render:g,addToRenderList:v,dispose:w}}function Xx(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(P,O,N,L,B){let z=!1,H=h(P,L,N,O);r!==H&&(r=H,c(r.object)),z=f(P,L,N,B),z&&p(P,L,N,B),B!==null&&e.update(B,i.ELEMENT_ARRAY_BUFFER),(z||o)&&(o=!1,w(P,O,N,L),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(B).buffer))}function l(){return i.createVertexArray()}function c(P){return i.bindVertexArray(P)}function u(P){return i.deleteVertexArray(P)}function h(P,O,N,L){let B=L.wireframe===!0,z=n[O.id];z===void 0&&(z={},n[O.id]=z);let H=P.isInstancedMesh===!0?P.id:0,X=z[H];X===void 0&&(X={},z[H]=X);let V=X[N.id];V===void 0&&(V={},X[N.id]=V);let Z=V[B];return Z===void 0&&(Z=d(l()),V[B]=Z),Z}function d(P){let O=[],N=[],L=[];for(let B=0;B<t;B++)O[B]=0,N[B]=0,L[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:N,attributeDivisors:L,object:P,attributes:{},index:null}}function f(P,O,N,L){let B=r.attributes,z=O.attributes,H=0,X=N.getAttributes();for(let V in X)if(X[V].location>=0){let K=B[V],ie=z[V];if(ie===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(ie=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(ie=P.instanceColor)),K===void 0||K.attribute!==ie||ie&&K.data!==ie.data)return!0;H++}return r.attributesNum!==H||r.index!==L}function p(P,O,N,L){let B={},z=O.attributes,H=0,X=N.getAttributes();for(let V in X)if(X[V].location>=0){let K=z[V];K===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(K=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(K=P.instanceColor));let ie={};ie.attribute=K,K&&K.data&&(ie.data=K.data),B[V]=ie,H++}r.attributes=B,r.attributesNum=H,r.index=L}function _(){let P=r.newAttributes;for(let O=0,N=P.length;O<N;O++)P[O]=0}function m(P){g(P,0)}function g(P,O){let N=r.newAttributes,L=r.enabledAttributes,B=r.attributeDivisors;N[P]=1,L[P]===0&&(i.enableVertexAttribArray(P),L[P]=1),B[P]!==O&&(i.vertexAttribDivisor(P,O),B[P]=O)}function v(){let P=r.newAttributes,O=r.enabledAttributes;for(let N=0,L=O.length;N<L;N++)O[N]!==P[N]&&(i.disableVertexAttribArray(N),O[N]=0)}function S(P,O,N,L,B,z,H){H===!0?i.vertexAttribIPointer(P,O,N,B,z):i.vertexAttribPointer(P,O,N,L,B,z)}function w(P,O,N,L){_();let B=L.attributes,z=N.getAttributes(),H=O.defaultAttributeValues;for(let X in z){let V=z[X];if(V.location>=0){let Z=B[X];if(Z===void 0&&(X==="instanceMatrix"&&P.instanceMatrix&&(Z=P.instanceMatrix),X==="instanceColor"&&P.instanceColor&&(Z=P.instanceColor)),Z!==void 0){let K=Z.normalized,ie=Z.itemSize,me=e.get(Z);if(me===void 0)continue;let Y=me.buffer,ae=me.type,be=me.bytesPerElement,J=ae===i.INT||ae===i.UNSIGNED_INT||Z.gpuType===Rl;if(Z.isInterleavedBufferAttribute){let ue=Z.data,ze=ue.isInterleavedBuffer===!0?ue.stride:ue.itemSize,nt=Z.offset;if(ue.isInstancedInterleavedBuffer||ue.isInstancedBufferAttribute){for(let Ne=0;Ne<V.locationSize;Ne++)g(V.location+Ne,ue.meshPerAttribute);P.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=ue.meshPerAttribute*ue.count)}else for(let Ne=0;Ne<V.locationSize;Ne++)m(V.location+Ne);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let Ne=0;Ne<V.locationSize;Ne++)S(V.location+Ne,ie/V.locationSize,ae,K,ze*be,(nt+ie/V.locationSize*Ne)*be,J)}else{if(Z.isInstancedBufferAttribute){for(let ue=0;ue<V.locationSize;ue++)g(V.location+ue,Z.meshPerAttribute);P.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let ue=0;ue<V.locationSize;ue++)m(V.location+ue);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let ue=0;ue<V.locationSize;ue++)S(V.location+ue,ie/V.locationSize,ae,K,ie*be,ie/V.locationSize*ue*be,J)}}else if(H!==void 0){let K=H[X];if(K!==void 0)switch(K.length){case 2:i.vertexAttrib2fv(V.location,K);break;case 3:i.vertexAttrib3fv(V.location,K);break;case 4:i.vertexAttrib4fv(V.location,K);break;default:i.vertexAttrib1fv(V.location,K)}}}}v()}function T(){C();for(let P in n){let O=n[P];for(let N in O){let L=O[N];for(let B in L){let z=L[B];for(let H in z)u(z[H].object),delete z[H];delete L[B]}}delete n[P]}}function M(P){if(n[P.id]===void 0)return;let O=n[P.id];for(let N in O){let L=O[N];for(let B in L){let z=L[B];for(let H in z)u(z[H].object),delete z[H];delete L[B]}}delete n[P.id]}function y(P){for(let O in n){let N=n[O];for(let L in N){let B=N[L];if(B[P.id]===void 0)continue;let z=B[P.id];for(let H in z)u(z[H].object),delete z[H];delete B[P.id]}}}function b(P){for(let O in n){let N=n[O],L=P.isInstancedMesh===!0?P.id:0,B=N[L];if(B!==void 0){for(let z in B){let H=B[z];for(let X in H)u(H[X].object),delete H[X];delete B[z]}delete N[L],Object.keys(N).length===0&&delete n[O]}}}function C(){E(),o=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:E,dispose:T,releaseStatesOfGeometry:M,releaseStatesOfObject:b,releaseStatesOfProgram:y,initAttributes:_,enableAttribute:m,disableUnusedAttributes:v}}function qx(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function o(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),t.update(c,n,u))}function a(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let d=0;for(let f=0;f<u;f++)d+=c[f];t.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Yx(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let y=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(y){return!(y!==Fn&&n.convert(y)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(y){let b=y===Qt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(y!==Sn&&y!==$t&&!b&&n.convert(y)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(y){if(y==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",u=l(c);u!==c&&(Re("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&h===!1;t.reversedDepthBuffer===!0&&h===!1&&Re("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&h===!0&&Re("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),w=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=i.getParameter(i.MAX_SAMPLES),M=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:v,maxVaryings:S,maxFragmentUniforms:w,maxSamples:T,samples:M}}function Kx(i){let e=this,t=null,n=0,s=!1,r=!1,o=new Cn,a=new ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let f=h.length!==0||d||n!==0||s;return s=d,n=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,f){let p=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,g=i.get(h);if(!s||p===null||p.length===0||r&&!m)r?u(null):c();else{let v=r?0:n,S=v*4,w=g.clippingState||null;l.value=w,w=u(p,d,S,f);for(let T=0;T!==S;++T)w[T]=t[T];g.clippingState=w,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,d,f,p){let _=h!==null?h.length:0,m=null;if(_!==0){if(m=l.value,p!==!0||m===null){let g=f+_*4,v=d.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<g)&&(m=new Float32Array(g));for(let S=0,w=f;S!==_;++S,w+=4)o.copy(h[S]).applyMatrix4(v,a),o.normal.toArray(m,w),m[w+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}var F0=256,$x=3,jx=20,sp=256,rp=16,Zx=3,Jx=new D,Qx=new Me,Kr=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new gc(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=Jx}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);let h=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,_=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(e.background=l.getClearColor(Qx));let m=new zr(n,s,u);return m.position.copy(a),m.update(l,e),l.autoClear=h,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,e.background=_,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(F0,sa(e))}_fromTexture(e,t){e.mapping===ki||e.mapping===ss?this._setSize(e.image.length===0?F0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=_c(e,!1,!1),n=Math.log2(e)-$x;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=_c(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=e1(),this._integrationMaterial=t1());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/rp);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-Zx)r.roughness.value=a,this._cubeMapGenerator.render(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(sp*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._cubeMapGenerator.render(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=n1());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}};function e1(){return $r("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${sp}u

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
	`)}function t1(){return $r("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:rp}},`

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
	`)}function n1(){return $r("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${jx}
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
	`)}function i1(i){let e=new WeakMap,t=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Bs||f===Ko)if(e.has(d)){let p=e.get(d).texture;return a(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let _=new aa(p.height);return _.fromEquirectangularTexture(i,d),e.set(d,_),d.addEventListener("dispose",c),a(_.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===Bs||f===Ko,_=f===ki||f===ss;if(p||_){let m=t.get(d),g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new Kr(i)),m=p?n.fromEquirectangular(d,m):n.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),m.texture;if(m!==void 0)return m.texture;{let v=d.image;return p&&v&&v.height>0||_&&v&&l(v)?(n===null&&(n=new Kr(i)),m=p?n.fromEquirectangular(d):n.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),d.addEventListener("dispose",u),m.texture):null}}}return d}function a(d,f){return f===Bs?d.mapping=ki:f===Ko&&(d.mapping=ss),d}function l(d){let f=0,p=6;for(let _=0;_<p;_++)d[_]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function u(d){let f=d.target;f.removeEventListener("dispose",u);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function s1(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Dn("WebGLRenderer: "+n+" extension not supported."),s}}}function r1(i,e,t,n){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let _=r.get(p);_&&(e.remove(_),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,_){return s[_.id]!==void 0||(_.addEventListener("dispose",a),s[_.id]=new WeakRef(_),o.register(_,_.id,_),t.memory.geometries++),_}function u(p){let _=p.attributes;for(let m in _)e.update(_[m],i.ARRAY_BUFFER)}function h(p){let _=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let v=_!==null?_.count:m.count-1,S=m.count>=65535?Ir:Cr,w=new S(Math.ceil(v/3)*6,1),T=w.array;if(_!==null){let y=_.array;g=_.version;for(let b=0,C=0;b<v;b+=3){let E=y[b+0],P=y[b+1],O=y[b+2];T[C++]=E,T[C++]=P,T[C++]=P,T[C++]=O,T[C++]=O,T[C++]=E}}else{g=m.version;for(let y=0,b=0;y<v;y+=3){let C=y+0,E=y+1,P=y+2;T[b++]=C,T[b++]=E,T[b++]=E,T[b++]=P,T[b++]=P,T[b++]=C}}w.version=g;let M=r.get(p);M&&e.remove(M),r.set(p,w)}function d(p){let _=r.get(p);if(_){let m=p.index;m!==null&&_.version<m.version&&h(p)}else h(p);return r.get(p)}function f(){for(let p in s){let _=s[p].deref();_!==void 0&&l(_)}}return{get:c,update:u,getWireframeAttribute:d,dispose:f}}function o1(i,e,t){let n;function s(h){n=h}let r,o;function a(h){r=h.type,o=h.bytesPerElement}function l(h,d){i.drawElements(n,d,r,h*o),t.update(d,n,1)}function c(h,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,h*o,f),t.update(d,n,f))}function u(h,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,h,0,f);let _=0;for(let m=0;m<f;m++)_+=d[m];t.update(_,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function a1(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:Ue("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function l1(i,e,t){let n=new WeakMap,s=new tt;function r(o,a,l){let c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0,d=n.get(a);if(d===void 0||d.count!==h){let C=function(){y.dispose(),n.delete(a),a.removeEventListener("dispose",C)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],S=0;f===!0&&(S=1),p===!0&&(S=2),_===!0&&(S=3);let w=a.attributes.position.count*S,T=1;w>e.maxTextureSize&&(T=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let M=new Float32Array(w*T*4*h),y=new Ao(M,w,T,h);y.type=$t,y.needsUpdate=!0;let b=S*4;for(let E=0;E<h;E++){let P=m[E],O=g[E],N=v[E],L=w*T*4*E;for(let B=0;B<P.count;B++){let z=B*b;f===!0&&(s.fromBufferAttribute(P,B),M[L+z+0]=s.x,M[L+z+1]=s.y,M[L+z+2]=s.z,M[L+z+3]=0),p===!0&&(s.fromBufferAttribute(O,B),M[L+z+4]=s.x,M[L+z+5]=s.y,M[L+z+6]=s.z,M[L+z+7]=0),_===!0&&(s.fromBufferAttribute(N,B),M[L+z+8]=s.x,M[L+z+9]=s.y,M[L+z+10]=s.z,M[L+z+11]=N.itemSize===4?s.w:1)}}d={count:h,texture:y,size:new ye(w,T)},n.set(a,d),a.addEventListener("dispose",C)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];let p=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function c1(i,e,t,n,s){let r=new WeakMap;function o(c){let u=s.render.frame,h=c.geometry,d=e.get(c,h);if(r.get(d)!==u&&(e.update(d),r.set(d,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return d}function a(){r=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:o,dispose:a}}var u1={[Yu]:"LINEAR_TONE_MAPPING",[Ku]:"REINHARD_TONE_MAPPING",[$u]:"CINEON_TONE_MAPPING",[ju]:"ACES_FILMIC_TONE_MAPPING",[Zu]:"AGX_TONE_MAPPING",[Ju]:"NEUTRAL_TONE_MAPPING",[Yo]:"CUSTOM_TONE_MAPPING"};function h1(i,e,t,n,s,r){let o=new pn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,u=new yt;u.setAttribute("position",new bt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new bt([0,2,0,0,2,0],2));let h=new pl({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Mt(u,h),f=new Bi(-1,1,1,-1,0,1),p=null,_=null,m=!1,g,v=null,S=[],w=!1,T=performance.now();this.setSize=function(M,y){o.setSize(M,y),a!==null&&a.setSize(M,y),l!==null&&l.setSize(M,y);for(let b=0;b<S.length;b++){let C=S[b];C.setSize&&C.setSize(M,y)}},this.setEffects=function(M){S=M,w=S.length>0&&S[0].isRenderPass===!0;let y=o.width,b=o.height;S.length>0&&a===null&&(a=new pn(y,b,{type:Qt,depthBuffer:!1,stencilBuffer:!1}),l=new pn(y,b,{type:Qt,depthBuffer:!1,stencilBuffer:!1}));let C=s===!0&&S.some(E=>E.needsDepthTexture===!0);C!==(o.depthTexture!==null)&&(C===!0&&c===null&&(c=new Kn(y,b),r===!0&&(c.format=di,c.type=Fs)),o.dispose(),o.depthTexture=C?c:null,o.resolveDepthBuffer=C,o.storeMultisampledDepthBuffer=C);for(let E=0;E<S.length;E++){let P=S[E];P.setSize&&P.setSize(y,b),C&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(M,y){if(m||M.toneMapping===hi&&S.length===0)return!1;if(v=y,y!==null){let b=y.width,C=y.height;(o.width!==b||o.height!==C)&&this.setSize(b,C)}return w===!1&&M.setRenderTarget(o),g=M.toneMapping,M.toneMapping=hi,!0},this.hasRenderPass=function(){return w},this.end=function(M){M.toneMapping=g,m=!0;let y=performance.now(),b=(y-T)/1e3;T=y;let C=o,E=a;for(let P=0;P<S.length;P++){let O=S[P];O.enabled!==!1&&(O.render(M,E,C,b),O.needsSwap!==!1&&(C=E,E=E===a?l:a))}if(p!==M.outputColorSpace||_!==M.toneMapping){p=M.outputColorSpace,_=M.toneMapping,h.defines={},Ke.getTransfer(p)===rt&&(h.defines.SRGB_TRANSFER="");let P=u1[_];P&&(h.defines[P]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=C.texture,M.setRenderTarget(v),M.render(d,f),v=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),u.dispose(),h.dispose()}}var op=new Gt,ap=new Kn(1,1),lp=new Do(1),cp=new Ao,up=new ul,hp=new Uo,k0=[],z0=[],H0=new Float32Array(16),V0=new Float32Array(9),G0=new Float32Array(4);function jr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=k0[s];if(r===void 0&&(r=new Float32Array(s),k0[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function Wt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Xt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function xc(i,e){let t=z0[e];t===void 0&&(t=new Int32Array(e),z0[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function d1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function f1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;i.uniform2fv(this.addr,e),Xt(t,e)}}function p1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Wt(t,e))return;i.uniform3fv(this.addr,e),Xt(t,e)}}function m1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;i.uniform4fv(this.addr,e),Xt(t,e)}}function g1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Wt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Xt(t,e)}else{if(Wt(t,n))return;G0.set(n),i.uniformMatrix2fv(this.addr,!1,G0),Xt(t,n)}}function _1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Wt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Xt(t,e)}else{if(Wt(t,n))return;V0.set(n),i.uniformMatrix3fv(this.addr,!1,V0),Xt(t,n)}}function y1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Wt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Xt(t,e)}else{if(Wt(t,n))return;H0.set(n),i.uniformMatrix4fv(this.addr,!1,H0),Xt(t,n)}}function x1(i,e){let t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function v1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;i.uniform2iv(this.addr,e),Xt(t,e)}}function b1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Wt(t,e))return;i.uniform3iv(this.addr,e),Xt(t,e)}}function M1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;i.uniform4iv(this.addr,e),Xt(t,e)}}function S1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function w1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;i.uniform2uiv(this.addr,e),Xt(t,e)}}function T1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Wt(t,e))return;i.uniform3uiv(this.addr,e),Xt(t,e)}}function A1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;i.uniform4uiv(this.addr,e),Xt(t,e)}}function vc(i){return i.version===0&&(i.compareFunction=ch,i.needsUpdate=!0),i}function E1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=vc(ap):r=op,t.setTexture2D(e||r,s)}function R1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||up,s)}function C1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=vc(lp):r=hp,t.setTextureCube(e||r,s)}function I1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||cp,s)}function P1(i){switch(i){case 5126:return d1;case 35664:return f1;case 35665:return p1;case 35666:return m1;case 35674:return g1;case 35675:return _1;case 35676:return y1;case 5124:case 35670:return x1;case 35667:case 35671:return v1;case 35668:case 35672:return b1;case 35669:case 35673:return M1;case 5125:return S1;case 36294:return w1;case 36295:return T1;case 36296:return A1;case 35678:case 36198:case 36298:case 36306:case 35682:return E1;case 35679:case 36299:case 36307:return R1;case 35680:case 36300:case 36308:case 36293:return C1;case 36289:case 36303:case 36311:case 36292:return I1}}function L1(i,e){i.uniform1fv(this.addr,e)}function N1(i,e){let t=jr(e,this.size,2);i.uniform2fv(this.addr,t)}function U1(i,e){let t=jr(e,this.size,3);i.uniform3fv(this.addr,t)}function D1(i,e){let t=jr(e,this.size,4);i.uniform4fv(this.addr,t)}function O1(i,e){let t=jr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function B1(i,e){let t=jr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function F1(i,e){let t=jr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function k1(i,e){i.uniform1iv(this.addr,e)}function z1(i,e){i.uniform2iv(this.addr,e)}function H1(i,e){i.uniform3iv(this.addr,e)}function V1(i,e){i.uniform4iv(this.addr,e)}function G1(i,e){i.uniform1uiv(this.addr,e)}function W1(i,e){i.uniform2uiv(this.addr,e)}function X1(i,e){i.uniform3uiv(this.addr,e)}function q1(i,e){i.uniform4uiv(this.addr,e)}function Y1(i,e,t){let n=this.cache,s=e.length,r=xc(t,s);Wt(n,r)||(i.uniform1iv(this.addr,r),Xt(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=vc(ap):o=op;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function K1(i,e,t){let n=this.cache,s=e.length,r=xc(t,s);Wt(n,r)||(i.uniform1iv(this.addr,r),Xt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||up,r[o])}function $1(i,e,t){let n=this.cache,s=e.length,r=xc(t,s);Wt(n,r)||(i.uniform1iv(this.addr,r),Xt(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=vc(lp):o=hp;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function j1(i,e,t){let n=this.cache,s=e.length,r=xc(t,s);Wt(n,r)||(i.uniform1iv(this.addr,r),Xt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||cp,r[o])}function Z1(i){switch(i){case 5126:return L1;case 35664:return N1;case 35665:return U1;case 35666:return D1;case 35674:return O1;case 35675:return B1;case 35676:return F1;case 5124:case 35670:return k1;case 35667:case 35671:return z1;case 35668:case 35672:return H1;case 35669:case 35673:return V1;case 5125:return G1;case 36294:return W1;case 36295:return X1;case 36296:return q1;case 35678:case 36198:case 36298:case 36306:case 35682:return Y1;case 35679:case 36299:case 36307:return K1;case 35680:case 36300:case 36308:case 36293:return $1;case 36289:case 36303:case 36311:case 36292:return j1}}var Eh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=P1(t.type)}},Rh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Z1(t.type)}},Ch=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},wh=/(\w+)(\])?(\[|\.)?/g;function W0(i,e){i.seq.push(e),i.map[e.id]=e}function J1(i,e,t){let n=i.name,s=n.length;for(wh.lastIndex=0;;){let r=wh.exec(n),o=wh.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){W0(t,c===void 0?new Eh(a,i,e):new Rh(a,i,e));break}else{let h=t.map[a];h===void 0&&(h=new Ch(a),W0(t,h)),t=h}}}var Yr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);J1(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function X0(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Q1=37297,ev=0;function tv(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var q0=new ke;function nv(i){Ke._getMatrix(q0,Ke.workingColorSpace,i);let e=`mat3( ${q0.elements.map(t=>t.toFixed(4))} )`;switch(Ke.getTransfer(i)){case wo:return[e,"LinearTransferOETF"];case rt:return[e,"sRGBTransferOETF"];default:return Re("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Y0(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+tv(i.getShaderSource(e),a)}else return r}function iv(i,e){let t=nv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var sv={[Yu]:"Linear",[Ku]:"Reinhard",[$u]:"Cineon",[ju]:"ACESFilmic",[Zu]:"AgX",[Ju]:"Neutral",[Yo]:"Custom"};function rv(i,e){let t=sv[e];return t===void 0?(Re("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var mc=new D;function ov(){Ke.getLuminanceCoefficients(mc);let i=mc.x.toFixed(4),e=mc.y.toFixed(4),t=mc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function av(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(oa).join(`
`)}function lv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function cv(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function oa(i){return i!==""}function K0(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function $0(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var uv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ih(i){return i.replace(uv,hv)}function hv(i,e){let t=De[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Ih(t)}var dv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function j0(i){return i.replace(dv,fv)}function fv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Z0(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var pv={[Us]:"SHADOWMAP_TYPE_PCF",[Vr]:"SHADOWMAP_TYPE_VSM"};function mv(i){return pv[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var gv={[ss]:"ENVMAP_MODE_REFRACTION"};function _v(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":gv[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var yv={[Al]:"ENVMAP_BLENDING_MULTIPLY",[d0]:"ENVMAP_BLENDING_MIX",[f0]:"ENVMAP_BLENDING_ADD"};function xv(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":yv[i.combine]||"ENVMAP_BLENDING_NONE"}function vv(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=mv(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=_v(t),h=xv(t),d=av(t),f=lv(r),p=s.createProgram(),_,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(oa).join(`
`),_.length>0&&(_+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(oa).join(`
`),m.length>0&&(m+=`
`)):(_=[Z0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(oa).join(`
`),m=[Z0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==hi?"#define TONE_MAPPING":"",t.toneMapping!==hi?De.tonemapping_pars_fragment:"",t.toneMapping!==hi?rv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",De.colorspace_pars_fragment,iv("linearToOutputTexel",t.outputColorSpace),ov(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(oa).join(`
`)),o=Ih(o),o=K0(o,t),o=$0(o,t),a=Ih(a),a=K0(a,t),a=$0(a,t),o=j0(o),a=j0(a),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,m=["#define varying in",t.glslVersion===hh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===hh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=g+_+o,S=g+m+a,w=X0(s,s.VERTEX_SHADER,v),T=X0(s,s.FRAGMENT_SHADER,S);s.attachShader(p,w),s.attachShader(p,T),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function M(E){if(i.debug.checkShaderErrors){let P=s.getProgramInfoLog(p)||"",O=s.getShaderInfoLog(w)||"",N=s.getShaderInfoLog(T)||"",L=P.trim(),B=O.trim(),z=N.trim(),H=!0,X=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,w,T);else{let V=Y0(s,w,"vertex"),Z=Y0(s,T,"fragment");Ue("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+L+`
`+V+`
`+Z)}else L!==""?Re("WebGLProgram: Program Info Log:",L):(B===""||z==="")&&(X=!1);X&&(E.diagnostics={runnable:H,programLog:L,vertexShader:{log:B,prefix:_},fragmentShader:{log:z,prefix:m}})}s.deleteShader(w),s.deleteShader(T),y=new Yr(s,p),b=cv(s,p)}let y;this.getUniforms=function(){return y===void 0&&M(this),y};let b;this.getAttributes=function(){return b===void 0&&M(this),b};let C=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(p,Q1)),C},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=ev++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=w,this.fragmentShader=T,this}var bv=0,Ph=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Lh(e),t.set(e,n)),n}},Lh=class{constructor(e){this.id=bv++,this.code=e,this.usedTimes=0}};function Mv(i){return i===rs||i===ea||i===ta}function Sv(i,e,t,n,s,r){let o=new Eo,a=new Ph,l=new Set,c=[],u=new Map,h=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(y){return l.add(y),y===0?"uv":`uv${y}`}function p(y,b,C,E,P,O){let N=E.fog,L=P.geometry,B=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?E.environment:null,z=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,H=e.get(y.envMap||B,z),X=d[y.type],V=n.precision;y.precision!==null&&(V=n.getMaxPrecision(y.precision),V!==y.precision&&Re("WebGLProgram.getParameters:",y.precision,"not supported, using",V,"instead."));let Z=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,K=Z!==void 0?Z.length:0,ie=0;L.morphAttributes.position!==void 0&&(ie=1),L.morphAttributes.normal!==void 0&&(ie=2),L.morphAttributes.color!==void 0&&(ie=3);let me,Y,ae,be;if(X){let _e=mi[X];me=_e.vertexShader,Y=_e.fragmentShader}else{me=y.vertexShader,Y=y.fragmentShader;let _e=a.getVertexShaderStage(y),qe=a.getFragmentShaderStage(y);a.update(y,_e,qe),ae=_e.id,be=qe.id}let J=i.getRenderTarget(),ue=i.state.buffers.depth.getReversed(),ze=P.isInstancedMesh===!0,nt=P.isBatchedMesh===!0,Ne=!!y.map,Ye=!!y.matcap,ut=!!H,Ve=ut&&H.isPMREMTexture===!0,Tt=!!y.aoMap,lt=!!y.lightMap,vn=!!y.bumpMap&&y.wireframe===!1,mt=!!y.normalMap,An=!!y.displacementMap,kt=!!y.emissiveMap,ln=!!y.metalnessMap,cn=!!y.roughnessMap,un=y.anisotropy>0,k=y.clearcoat>0,hn=y.diffuseRoughness>0,ht=y.dispersion>0,dt=y.retroreflectivity>0,ce=y.iridescence>0,It=y.sheen>0,Le=y.transmission>0,Be=un&&!!y.anisotropyMap,R=k&&!!y.clearcoatMap,x=k&&!!y.clearcoatNormalMap,I=k&&!!y.clearcoatRoughnessMap,q=hn&&!!y.diffuseRoughnessMap,$=ce&&!!y.iridescenceMap,ne=ce&&!!y.iridescenceThicknessMap,oe=It&&!!y.sheenColorMap,Q=It&&!!y.sheenRoughnessMap,ee=!!y.specularMap,he=!!y.specularColorMap,Se=!!y.specularIntensityMap,U=Le&&!!y.transmissionMap,te=Le&&!!y.thicknessMap,se=!!y.gradientMap,le=!!y.alphaMap,pe=y.alphaTest>0,ge=!!y.alphaHash,Oe=!!y.extensions,re=hi;y.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(re=i.toneMapping);let Xe=Ve?H.isCompressedCubeTexture?H.image[0].mipmaps:H.mipmaps:null,Ee={shaderID:X,shaderType:y.type,shaderName:y.name,vertexShader:me,fragmentShader:Y,defines:y.defines,customVertexShaderID:ae,customFragmentShaderID:be,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:V,batching:nt,batchingColor:nt&&P._colorsTexture!==null,instancing:ze,instancingColor:ze&&P.instanceColor!==null,instancingMorph:ze&&P.morphTexture!==null,outputColorSpace:J===null?i.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:Ke.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:Ne,matcap:Ye,envMap:ut,envMapMode:ut&&H.mapping,envMapPMREM:Ve,envMapMaxLod:Ve?Xe.length-1:null,envMapSize:Ve?Xe[0].width:null,aoMap:Tt,lightMap:lt,bumpMap:vn,normalMap:mt,displacementMap:An,emissiveMap:kt,normalMapObjectSpace:mt&&y.normalMapType===v0,normalMapTangentSpace:mt&&y.normalMapType===ia,packedNormalMap:mt&&y.normalMapType===ia&&Mv(y.normalMap.format),metalnessMap:ln,roughnessMap:cn,anisotropy:un,anisotropyMap:Be,clearcoat:k,clearcoatMap:R,clearcoatNormalMap:x,clearcoatRoughnessMap:I,diffuseRoughness:hn,diffuseRoughnessMap:q,dispersion:ht,retroreflection:dt,iridescence:ce,iridescenceMap:$,iridescenceThicknessMap:ne,sheen:It,sheenColorMap:oe,sheenRoughnessMap:Q,specularMap:ee,specularColorMap:he,specularIntensityMap:Se,transmission:Le,transmissionMap:U,thicknessMap:te,gradientMap:se,opaque:y.transparent===!1&&y.blending===Gr&&y.alphaToCoverage===!1,alphaMap:le,alphaTest:pe,alphaHash:ge,combine:y.combine,mapUv:Ne&&f(y.map.channel),aoMapUv:Tt&&f(y.aoMap.channel),lightMapUv:lt&&f(y.lightMap.channel),bumpMapUv:vn&&f(y.bumpMap.channel),normalMapUv:mt&&f(y.normalMap.channel),displacementMapUv:An&&f(y.displacementMap.channel),emissiveMapUv:kt&&f(y.emissiveMap.channel),metalnessMapUv:ln&&f(y.metalnessMap.channel),roughnessMapUv:cn&&f(y.roughnessMap.channel),anisotropyMapUv:Be&&f(y.anisotropyMap.channel),clearcoatMapUv:R&&f(y.clearcoatMap.channel),clearcoatNormalMapUv:x&&f(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:I&&f(y.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:q&&f(y.diffuseRoughnessMap.channel),iridescenceMapUv:$&&f(y.iridescenceMap.channel),iridescenceThicknessMapUv:ne&&f(y.iridescenceThicknessMap.channel),sheenColorMapUv:oe&&f(y.sheenColorMap.channel),sheenRoughnessMapUv:Q&&f(y.sheenRoughnessMap.channel),specularMapUv:ee&&f(y.specularMap.channel),specularColorMapUv:he&&f(y.specularColorMap.channel),specularIntensityMapUv:Se&&f(y.specularIntensityMap.channel),transmissionMapUv:U&&f(y.transmissionMap.channel),thicknessMapUv:te&&f(y.thicknessMap.channel),alphaMapUv:le&&f(y.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(mt||un),vertexNormals:!!L.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!L.attributes.uv&&(Ne||le),fog:!!N,useFog:y.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||L.attributes.normal===void 0&&mt===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:ue,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:K,morphTextureStride:ie,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbeGrids:O.filter(_e=>_e.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:re,decodeVideoTexture:Ne&&y.map.isVideoTexture===!0&&Ke.getTransfer(y.map.colorSpace)===rt,decodeVideoTextureEmissive:kt&&y.emissiveMap.isVideoTexture===!0&&Ke.getTransfer(y.emissiveMap.colorSpace)===rt,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Jt,flipSided:y.side===_n,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Oe&&y.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Oe&&y.extensions.multiDraw===!0||nt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Ee.vertexUv1s=l.has(1),Ee.vertexUv2s=l.has(2),Ee.vertexUv3s=l.has(3),l.clear(),Ee}function _(y){let b=[];if(y.shaderID?b.push(y.shaderID):(b.push(y.customVertexShaderID),b.push(y.customFragmentShaderID)),y.defines!==void 0)for(let C in y.defines)b.push(C),b.push(y.defines[C]);return y.isRawShaderMaterial===!1&&(m(b,y),g(b,y)),b.push(y.customProgramCacheKey),b.join()}function m(y,b){y.push(b.precision),y.push(b.outputColorSpace),y.push(b.envMapMode),y.push(b.envMapPMREM),y.push(b.envMapMaxLod),y.push(b.envMapSize),y.push(b.mapUv),y.push(b.alphaMapUv),y.push(b.lightMapUv),y.push(b.aoMapUv),y.push(b.bumpMapUv),y.push(b.normalMapUv),y.push(b.displacementMapUv),y.push(b.emissiveMapUv),y.push(b.metalnessMapUv),y.push(b.roughnessMapUv),y.push(b.anisotropyMapUv),y.push(b.clearcoatMapUv),y.push(b.clearcoatNormalMapUv),y.push(b.clearcoatRoughnessMapUv),y.push(b.diffuseRoughnessMapUv),y.push(b.iridescenceMapUv),y.push(b.iridescenceThicknessMapUv),y.push(b.sheenColorMapUv),y.push(b.sheenRoughnessMapUv),y.push(b.specularMapUv),y.push(b.specularColorMapUv),y.push(b.specularIntensityMapUv),y.push(b.transmissionMapUv),y.push(b.thicknessMapUv),y.push(b.combine),y.push(b.fogExp2),y.push(b.sizeAttenuation),y.push(b.morphTargetsCount),y.push(b.numSunLights),y.push(b.numDirLights),y.push(b.numPointLights),y.push(b.numSpotLights),y.push(b.numSpotLightMaps),y.push(b.numHemiLights),y.push(b.numRectAreaLights),y.push(b.numSunLightShadows),y.push(b.numDirLightShadows),y.push(b.numPointLightShadows),y.push(b.numSpotLightShadows),y.push(b.numSpotLightShadowsWithMaps),y.push(b.numLightProbeGrids),y.push(b.shadowMapType),y.push(b.toneMapping),y.push(b.numClippingPlanes),y.push(b.numClipIntersection),y.push(b.depthPacking)}function g(y,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),y.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),y.push(o.mask)}function v(y){let b=d[y.type],C;if(b){let E=mi[b];C=fc.clone(E.uniforms)}else C=y.uniforms;return C}function S(y,b){let C=u.get(b);return C!==void 0?++C.usedTimes:(C=new vv(i,b,y,s),c.push(C),u.set(b,C)),C}function w(y){if(--y.usedTimes===0){let b=c.indexOf(y);c[b]=c[c.length-1],c.pop(),u.delete(y.cacheKey),y.destroy()}}function T(y){a.remove(y)}function M(){a.dispose()}return{getParameters:p,getProgramCacheKey:_,getUniforms:v,acquireProgram:S,releaseProgram:w,releaseShaderCache:T,programs:c,dispose:M}}function wv(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Tv(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function J0(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Q0(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,p,_,m,g){let v=i[e];return v===void 0?(v={id:d.id,object:d,geometry:f,material:p,materialVariant:o(d),groupOrder:_,renderOrder:d.renderOrder,z:m,group:g},i[e]=v):(v.id=d.id,v.object=d,v.geometry=f,v.material=p,v.materialVariant=o(d),v.groupOrder=_,v.renderOrder=d.renderOrder,v.z=m,v.group=g),e++,v}function l(d,f,p,_,m,g,v){v.reversedDepth===!0&&(m=-m);let S=a(d,f,p,_,m,g);p.transmission>0?n.push(S):p.transparent===!0?s.push(S):t.push(S)}function c(d,f,p,_,m,g){let v=a(d,f,p,_,m,g);p.transmission>0?n.unshift(v):p.transparent===!0?s.unshift(v):t.unshift(v)}function u(d,f){t.length>1&&t.sort(d||Tv),n.length>1&&n.sort(f||J0),s.length>1&&s.sort(f||J0)}function h(){for(let d=e,f=i.length;d<f;d++){let p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:h,sort:u}}function Av(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new Q0,i.set(n,[o])):s>=r.length?(o=new Q0,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Ev(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new D,color:new Me};break;case"SpotLight":t={position:new D,direction:new D,color:new Me,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Me,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Me,groundColor:new Me};break;case"RectAreaLight":t={color:new Me,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function Rv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ye};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ye};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ye,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Cv=0;function Iv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Pv(i){let e=new Ev,t=Rv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new D,r=new Pe,o=new Pe;function a(c){let u=0,h=0,d=0,f=0,p=0,_=0,m=0,g=0,v=0,S=0,w=0,T=0,M=0,y=0,b=0,C=0;c.sort(Iv);for(let P=0,O=c.length;P<O;P++){let N=c[P],L=N.color,B=N.intensity,z=N.distance,H=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===rs?H=N.shadow.map.texture:H=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)u+=L.r*B,h+=L.g*B,d+=L.b*B;else if(N.isSunLight){let X=e.get(N);if(X.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let V=N.shadow,Z=t.get(N);Z.shadowIntensity=V.intensity,Z.shadowBias=V.bias,Z.shadowNormalBias=V.normalBias,Z.shadowRadius=V.radius,Z.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),n.sunShadow[p]=Z,n.sunShadowMap[p]=H;let K=V.getViewportCount();for(let ie=0;ie<K;ie++)n.sunShadowMatrix[_+ie]=V.getMatrix(ie),n.sunShadowCascade[_+ie]=V._cascadeData[ie];_+=K,p++}n.sun[f]=X,f++}else if(N.isDirectionalLight){let X=e.get(N);if(X.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let V=N.shadow,Z=t.get(N);Z.shadowIntensity=V.intensity,Z.shadowBias=V.bias,Z.shadowNormalBias=V.normalBias,Z.shadowRadius=V.radius,Z.shadowMapSize=V.mapSize,n.directionalShadow[m]=Z,n.directionalShadowMap[m]=H,n.directionalShadowMatrix[m]=N.shadow.matrix,T++}n.directional[m]=X,m++}else if(N.isSpotLight){let X=e.get(N);X.position.setFromMatrixPosition(N.matrixWorld),X.color.copy(L).multiplyScalar(B),X.distance=z,X.coneCos=Math.cos(N.angle),X.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),X.decay=N.decay,n.spot[v]=X;let V=N.shadow;if(N.map&&(n.spotLightMap[b]=N.map,b++,V.updateMatrices(N),N.castShadow&&C++),n.spotLightMatrix[v]=V.matrix,N.castShadow){let Z=t.get(N);Z.shadowIntensity=V.intensity,Z.shadowBias=V.bias,Z.shadowNormalBias=V.normalBias,Z.shadowRadius=V.radius,Z.shadowMapSize=V.mapSize,n.spotShadow[v]=Z,n.spotShadowMap[v]=H,y++}v++}else if(N.isRectAreaLight){let X=e.get(N);X.color.copy(L).multiplyScalar(B),X.halfWidth.set(N.width*.5,0,0),X.halfHeight.set(0,N.height*.5,0),n.rectArea[S]=X,S++}else if(N.isPointLight){let X=e.get(N);if(X.color.copy(N.color).multiplyScalar(N.intensity),X.distance=N.distance,X.decay=N.decay,N.castShadow){let V=N.shadow,Z=t.get(N);Z.shadowIntensity=V.intensity,Z.shadowBias=V.bias,Z.shadowNormalBias=V.normalBias,Z.shadowRadius=V.radius,Z.shadowMapSize=V.mapSize,Z.shadowCameraNear=V.camera.near,Z.shadowCameraFar=V.camera.far,n.pointShadow[g]=Z,n.pointShadowMap[g]=H,n.pointShadowMatrix[g]=N.shadow.matrix,M++}n.point[g]=X,g++}else if(N.isHemisphereLight){let X=e.get(N);X.skyColor.copy(N.color).multiplyScalar(B),X.groundColor.copy(N.groundColor).multiplyScalar(B),n.hemi[w]=X,w++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=xe.LTC_FLOAT_1,n.rectAreaLTC2=xe.LTC_FLOAT_2):(n.rectAreaLTC1=xe.LTC_HALF_1,n.rectAreaLTC2=xe.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;let E=n.hash;(E.sunLength!==f||E.directionalLength!==m||E.pointLength!==g||E.spotLength!==v||E.rectAreaLength!==S||E.hemiLength!==w||E.numSunShadows!==p||E.numDirectionalShadows!==T||E.numPointShadows!==M||E.numSpotShadows!==y||E.numSpotMaps!==b)&&(n.sun.length=f,n.directional.length=m,n.spot.length=v,n.rectArea.length=S,n.point.length=g,n.hemi.length=w,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=T,n.directionalShadowMap.length=T,n.directionalShadowMatrix.length=T,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=y,n.spotShadowMap.length=y,n.spotLightMatrix.length=y+b-C,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=C,E.sunLength=f,E.directionalLength=m,E.pointLength=g,E.spotLength=v,E.rectAreaLength=S,E.hemiLength=w,E.numSunShadows=p,E.numDirectionalShadows=T,E.numPointShadows=M,E.numSpotShadows=y,E.numSpotMaps=b,n.version=Cv++)}function l(c,u){let h=0,d=0,f=0,p=0,_=0,m=0,g=u.matrixWorldInverse;for(let v=0,S=c.length;v<S;v++){let w=c[v];if(w.isSunLight){let T=n.sun[h];T.direction.setFromMatrixPosition(w.matrixWorld),T.direction.transformDirection(g),h++}else if(w.isDirectionalLight){let T=n.directional[d];T.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),d++}else if(w.isSpotLight){let T=n.spot[p];T.position.setFromMatrixPosition(w.matrixWorld),T.position.applyMatrix4(g),T.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(g),p++}else if(w.isRectAreaLight){let T=n.rectArea[_];T.position.setFromMatrixPosition(w.matrixWorld),T.position.applyMatrix4(g),o.identity(),r.copy(w.matrixWorld),r.premultiply(g),o.extractRotation(r),T.halfWidth.set(w.width*.5,0,0),T.halfHeight.set(0,w.height*.5,0),T.halfWidth.applyMatrix4(o),T.halfHeight.applyMatrix4(o),_++}else if(w.isPointLight){let T=n.point[f];T.position.setFromMatrixPosition(w.matrixWorld),T.position.applyMatrix4(g),f++}else if(w.isHemisphereLight){let T=n.hemi[m];T.direction.setFromMatrixPosition(w.matrixWorld),T.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:n}}function ep(i){let e=new Pv(i),t=[],n=[],s=[];function r(h){u.camera=h,t.length=0,n.length=0,s.length=0}function o(h){h.isLightProbeGrid?s.push(h):t.push(h)}function a(h){n.push(h)}function l(){e.setup(t),s.sort((h,d)=>h.priority-d.priority||h.id-d.id)}function c(h){e.setupView(t,h)}let u={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function Lv(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new ep(i),e.set(s,[a])):r>=o.length?(a=new ep(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Nv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Uv=`uniform sampler2D shadow_pass;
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
}`,Dv=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],Ov=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],tp=new Pe,ra=new D,Th=new D;function Bv(i,e,t){let n=new li,s=new ye,r=new ye,o=new tt,a=new ml,l=new gl,c={},u=t.maxTextureSize,h={[ui]:_n,[_n]:ui,[Jt]:Jt},d=new In({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ye},radius:{value:4}},vertexShader:Nv,fragmentShader:Uv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new yt;p.setAttribute("position",new et(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Mt(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Us;let g=this.type;this.render=function(M,y,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;this.type===Yf&&(Re("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Us);let C=i.getRenderTarget(),E=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),O=i.state;O.setBlending(Ds),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let N=g!==this.type;N&&y.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(B=>B.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,B=M.length;L<B;L++){let z=M[L],H=z.shadow;if(H===void 0){Re("WebGLShadowMap:",z,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let X=H.getFrameExtents();s.multiply(X),r.copy(H.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/X.x),s.x=r.x*X.x,H.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/X.y),s.y=r.y*X.y,H.mapSize.y=r.y));let V=i.state.buffers.depth.getReversed();if(H.camera._reversedDepth=V,H.map===null||N===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===Vr){if(z.isPointLight){Re("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new pn(s.x,s.y,{format:rs,type:Qt,minFilter:vt,magFilter:vt,generateMipmaps:!1}),H.map.texture.name=z.name+".shadowMap",H.map.depthTexture=new Kn(s.x,s.y,$t),H.map.depthTexture.name=z.name+".shadowMapDepth",H.map.depthTexture.format=oi,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=_t,H.map.depthTexture.magFilter=_t}else z.isPointLight?(H.map=new aa(s.x),H.map.depthTexture=new Do(s.x,Zn)):(H.map=new pn(s.x,s.y),H.map.depthTexture=new Kn(s.x,s.y,Zn)),H.map.depthTexture.name=z.name+".shadowMap",H.map.depthTexture.format=oi,this.type===Us?(H.map.depthTexture.compareFunction=V?lh:ah,H.map.depthTexture.minFilter=vt,H.map.depthTexture.magFilter=vt):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=_t,H.map.depthTexture.magFilter=_t);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==s.x||H.map.height!==s.y)&&H.map.setSize(s.x,s.y);let Z=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();z.isPointLight!==!0&&H.updateMatrices(z,b);let K=(H.camera.layers.mask&4294967294)!==0?H.camera.layers:b.layers;for(let ie=0;ie<Z;ie++){let me=H.getCamera(ie);if(z.isPointLight){let Y=H.camera,ae=H.matrix,be=z.distance||Y.far;be!==Y.far&&(Y.far=be,Y.updateProjectionMatrix()),ra.setFromMatrixPosition(z.matrixWorld),Y.position.copy(ra),Th.copy(Y.position),Th.add(Dv[ie]),Y.up.copy(Ov[ie]),Y.lookAt(Th),Y.updateMatrixWorld(),ae.makeTranslation(-ra.x,-ra.y,-ra.z),tp.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),H._frustum.setFromProjectionMatrix(tp,Y.coordinateSystem,Y.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)i.setRenderTarget(H.map,ie),i.clear();else{ie===0&&(i.setRenderTarget(H.map),i.clear());let Y=H.getViewport(ie);o.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),O.viewport(o)}n=H.getFrustum(ie),w(y,b,me,z,K,this.type)}H.isPointLightShadow!==!0&&this.type===Vr&&v(H,b),H.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(C,E,P)};function v(M,y){let b=e.update(_);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null?M.mapPass=new pn(s.x,s.y,{format:rs,type:Qt}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(y,null,b,d,_,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(y,null,b,f,_,null)}function S(M,y,b,C){let E=null,P=b.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(P!==void 0)E=P;else if(E=b.isPointLight===!0?l:a,i.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){let O=E.uuid,N=y.uuid,L=c[O];L===void 0&&(L={},c[O]=L);let B=L[N];B===void 0&&(B=E.clone(),L[N]=B,y.addEventListener("dispose",T)),E=B}if(E.visible=y.visible,E.wireframe=y.wireframe,C===Vr?E.side=y.shadowSide!==null?y.shadowSide:y.side:E.side=y.shadowSide!==null?y.shadowSide:h[y.side],E.alphaMap=y.alphaMap,E.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,E.map=y.map,E.clipShadows=y.clipShadows,E.clippingPlanes=y.clippingPlanes,E.clipIntersection=y.clipIntersection,E.displacementMap=y.displacementMap,E.displacementScale=y.displacementScale,E.displacementBias=y.displacementBias,E.wireframeLinewidth=y.wireframeLinewidth,E.linewidth=y.linewidth,b.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let O=i.properties.get(E);O.light=b}return E}function w(M,y,b,C,E,P){if(M.visible===!1)return;if(M.layers.test(E)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&P===Vr)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,M.matrixWorld);let L=e.update(M),B=M.material;if(Array.isArray(B)){let z=L.groups;for(let H=0,X=z.length;H<X;H++){let V=z[H],Z=B[V.materialIndex];if(Z&&Z.visible){let K=S(M,Z,C,P);M.onBeforeShadow(i,M,y,b,L,K,V),i.renderBufferDirect(b,null,L,K,M,V),M.onAfterShadow(i,M,y,b,L,K,V)}}}else if(B.visible){let z=S(M,B,C,P);M.onBeforeShadow(i,M,y,b,L,z,null),i.renderBufferDirect(b,null,L,z,M,null),M.onAfterShadow(i,M,y,b,L,z,null)}}let N=M.children;for(let L=0,B=N.length;L<B;L++)w(N[L],y,b,C,E,P)}function T(M){M.target.removeEventListener("dispose",T);for(let b in c){let C=c[b],E=M.target.uuid;E in C&&(C[E].dispose(),delete C[E])}}}function Fv(i,e){function t(){let U=!1,te=new tt,se=null,le=new tt(0,0,0,0);return{setMask:function(pe){se!==pe&&!U&&(i.colorMask(pe,pe,pe,pe),se=pe)},setLocked:function(pe){U=pe},setClear:function(pe,ge,Oe,re,Xe){Xe===!0&&(pe*=re,ge*=re,Oe*=re),te.set(pe,ge,Oe,re),le.equals(te)===!1&&(i.clearColor(pe,ge,Oe,re),le.copy(te))},reset:function(){U=!1,se=null,le.set(-1,0,0,0)}}}function n(){let U=!1,te=!1,se=null,le=null,pe=null;return{setReversed:function(ge){if(te!==ge){let Oe=e.get("EXT_clip_control");ge?Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.ZERO_TO_ONE_EXT):Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.NEGATIVE_ONE_TO_ONE_EXT),te=ge;let re=pe;pe=null,this.setClear(re)}},getReversed:function(){return te},setTest:function(ge){ge?ue(i.DEPTH_TEST):ze(i.DEPTH_TEST)},setMask:function(ge){se!==ge&&!U&&(i.depthMask(ge),se=ge)},setFunc:function(ge){if(te&&(ge=I0[ge]),le!==ge){switch(ge){case tl:i.depthFunc(i.NEVER);break;case nl:i.depthFunc(i.ALWAYS);break;case il:i.depthFunc(i.LESS);break;case br:i.depthFunc(i.LEQUAL);break;case sl:i.depthFunc(i.EQUAL);break;case rl:i.depthFunc(i.GEQUAL);break;case ol:i.depthFunc(i.GREATER);break;case al:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}le=ge}},setLocked:function(ge){U=ge},setClear:function(ge){pe!==ge&&(pe=ge,te&&(ge=1-ge),i.clearDepth(ge))},reset:function(){U=!1,se=null,le=null,pe=null,te=!1}}}function s(){let U=!1,te=null,se=null,le=null,pe=null,ge=null,Oe=null,re=null,Xe=null;return{setTest:function(Ee){U||(Ee?ue(i.STENCIL_TEST):ze(i.STENCIL_TEST))},setMask:function(Ee){te!==Ee&&!U&&(i.stencilMask(Ee),te=Ee)},setFunc:function(Ee,_e,qe){(se!==Ee||le!==_e||pe!==qe)&&(i.stencilFunc(Ee,_e,qe),se=Ee,le=_e,pe=qe)},setOp:function(Ee,_e,qe){(ge!==Ee||Oe!==_e||re!==qe)&&(i.stencilOp(Ee,_e,qe),ge=Ee,Oe=_e,re=qe)},setLocked:function(Ee){U=Ee},setClear:function(Ee){Xe!==Ee&&(i.clearStencil(Ee),Xe=Ee)},reset:function(){U=!1,te=null,se=null,le=null,pe=null,ge=null,Oe=null,re=null,Xe=null}}}let r=new t,o=new n,a=new s,l={},c=new WeakMap,u={},h={},d={},f=new WeakMap,p=[],_=null,m=!1,g=null,v=null,S=null,w=null,T=null,M=null,y=null,b=new Me(0,0,0),C=0,E=!1,P=null,O=null,N=null,L=null,B=null,z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,X=0,V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(V)[1]),H=X>=1):V.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),H=X>=2);let Z=null,K={},ie=i.getParameter(i.SCISSOR_BOX),me=i.getParameter(i.VIEWPORT),Y=new tt().fromArray(ie),ae=new tt().fromArray(me);function be(U,te,se,le){let pe=new Uint8Array(4),ge=i.createTexture();i.bindTexture(U,ge),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Oe=0;Oe<se;Oe++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(te,0,i.RGBA,1,1,le,0,i.RGBA,i.UNSIGNED_BYTE,pe):i.texImage2D(te+Oe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,pe);return ge}let J={};J[i.TEXTURE_2D]=be(i.TEXTURE_2D,i.TEXTURE_2D,1),J[i.TEXTURE_CUBE_MAP]=be(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),J[i.TEXTURE_2D_ARRAY]=be(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),J[i.TEXTURE_3D]=be(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ue(i.DEPTH_TEST),o.setFunc(br),mt(!1),An(Vu),ue(i.CULL_FACE),lt(Ds);function ue(U){u[U]!==!0&&(i.enable(U),u[U]=!0)}function ze(U){u[U]!==!1&&(i.disable(U),u[U]=!1)}function nt(U,te){return U===i.FRAMEBUFFER?d[i.DRAW_FRAMEBUFFER]===te&&d[i.READ_FRAMEBUFFER]===te?!1:(i.bindFramebuffer(i.FRAMEBUFFER,te),d[i.DRAW_FRAMEBUFFER]=te,d[i.READ_FRAMEBUFFER]=te,!0):d[U]===te?!1:(i.bindFramebuffer(U,te),d[U]=te,!0)}function Ne(U){return U===i.FRAMEBUFFER&&(U=i.DRAW_FRAMEBUFFER),d[U]||null}function Ye(U,te){let se=p,le=!1;if(U){se=f.get(te),se===void 0&&(se=[],f.set(te,se));let pe=U.textures;if(se.length!==pe.length||se[0]!==i.COLOR_ATTACHMENT0){for(let ge=0,Oe=pe.length;ge<Oe;ge++)se[ge]=i.COLOR_ATTACHMENT0+ge;se.length=pe.length,le=!0}}else se[0]!==i.BACK&&(se[0]=i.BACK,le=!0);le&&i.drawBuffers(se)}function ut(U){return _!==U?(i.useProgram(U),_=U,!0):!1}let Ve={[Os]:i.FUNC_ADD,[$f]:i.FUNC_SUBTRACT,[jf]:i.FUNC_REVERSE_SUBTRACT};Ve[Zf]=i.MIN,Ve[Jf]=i.MAX;let Tt={[Qf]:i.ZERO,[e0]:i.ONE,[t0]:i.SRC_COLOR,[Xu]:i.SRC_ALPHA,[a0]:i.SRC_ALPHA_SATURATE,[r0]:i.DST_COLOR,[i0]:i.DST_ALPHA,[n0]:i.ONE_MINUS_SRC_COLOR,[qu]:i.ONE_MINUS_SRC_ALPHA,[o0]:i.ONE_MINUS_DST_COLOR,[s0]:i.ONE_MINUS_DST_ALPHA,[l0]:i.CONSTANT_COLOR,[c0]:i.ONE_MINUS_CONSTANT_COLOR,[u0]:i.CONSTANT_ALPHA,[h0]:i.ONE_MINUS_CONSTANT_ALPHA};function lt(U,te,se,le,pe,ge,Oe,re,Xe,Ee){if(U===Ds){m===!0&&(ze(i.BLEND),m=!1);return}if(m===!1&&(ue(i.BLEND),m=!0),U!==Kf){if(U!==g||Ee!==E){if((v!==Os||T!==Os)&&(i.blendEquation(i.FUNC_ADD),v=Os,T=Os),Ee)switch(U){case Gr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case qo:i.blendFunc(i.ONE,i.ONE);break;case Gu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Wu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ue("WebGLState: Invalid blending: ",U);break}else switch(U){case Gr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case qo:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Gu:Ue("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Wu:Ue("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ue("WebGLState: Invalid blending: ",U);break}S=null,w=null,M=null,y=null,b.set(0,0,0),C=0,g=U,E=Ee}return}pe=pe||te,ge=ge||se,Oe=Oe||le,(te!==v||pe!==T)&&(i.blendEquationSeparate(Ve[te],Ve[pe]),v=te,T=pe),(se!==S||le!==w||ge!==M||Oe!==y)&&(i.blendFuncSeparate(Tt[se],Tt[le],Tt[ge],Tt[Oe]),S=se,w=le,M=ge,y=Oe),(re.equals(b)===!1||Xe!==C)&&(i.blendColor(re.r,re.g,re.b,Xe),b.copy(re),C=Xe),g=U,E=!1}function vn(U,te){U.side===Jt?ze(i.CULL_FACE):ue(i.CULL_FACE);let se=U.side===_n;te&&(se=!se),mt(se),U.blending===Gr&&U.transparent===!1?lt(Ds):lt(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),r.setMask(U.colorWrite);let le=U.stencilWrite;a.setTest(le),le&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),ln(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?ue(i.SAMPLE_ALPHA_TO_COVERAGE):ze(i.SAMPLE_ALPHA_TO_COVERAGE)}function mt(U){P!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),P=U)}function An(U){U!==Xf?(ue(i.CULL_FACE),U!==O&&(U===Vu?i.cullFace(i.BACK):U===qf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ze(i.CULL_FACE),O=U}function kt(U){U!==N&&(H&&i.lineWidth(U),N=U)}function ln(U,te,se){U?(ue(i.POLYGON_OFFSET_FILL),(L!==te||B!==se)&&(L=te,B=se,o.getReversed()&&(te=-te,se=-se),i.polygonOffset(te,se))):ze(i.POLYGON_OFFSET_FILL)}function cn(U){U?ue(i.SCISSOR_TEST):ze(i.SCISSOR_TEST)}function un(U){U===void 0&&(U=i.TEXTURE0+z-1),Z!==U&&(i.activeTexture(U),Z=U)}function k(U,te,se){se===void 0&&(Z===null?se=i.TEXTURE0+z-1:se=Z);let le=K[se];le===void 0&&(le={type:void 0,texture:void 0},K[se]=le),(le.type!==U||le.texture!==te)&&(Z!==se&&(i.activeTexture(se),Z=se),i.bindTexture(U,te||J[U]),le.type=U,le.texture=te)}function hn(){let U=K[Z];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function ht(){try{i.compressedTexImage2D(...arguments)}catch(U){Ue("WebGLState:",U)}}function dt(){try{i.compressedTexImage3D(...arguments)}catch(U){Ue("WebGLState:",U)}}function ce(){try{i.texSubImage2D(...arguments)}catch(U){Ue("WebGLState:",U)}}function It(){try{i.texSubImage3D(...arguments)}catch(U){Ue("WebGLState:",U)}}function Le(){try{i.compressedTexSubImage2D(...arguments)}catch(U){Ue("WebGLState:",U)}}function Be(){try{i.compressedTexSubImage3D(...arguments)}catch(U){Ue("WebGLState:",U)}}function R(){try{i.texStorage2D(...arguments)}catch(U){Ue("WebGLState:",U)}}function x(){try{i.texStorage3D(...arguments)}catch(U){Ue("WebGLState:",U)}}function I(){try{i.texImage2D(...arguments)}catch(U){Ue("WebGLState:",U)}}function q(){try{i.texImage3D(...arguments)}catch(U){Ue("WebGLState:",U)}}function $(U){return h[U]!==void 0?h[U]:i.getParameter(U)}function ne(U,te){h[U]!==te&&(i.pixelStorei(U,te),h[U]=te)}function oe(U){Y.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),Y.copy(U))}function Q(U){ae.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),ae.copy(U))}function ee(U,te){let se=c.get(te);se===void 0&&(se=new WeakMap,c.set(te,se));let le=se.get(U);le===void 0&&(le=i.getUniformBlockIndex(te,U.name),i.uniformBlockBinding(te,le,le),se.set(U,le))}function he(U,te,se){let pe=c.get(te).get(U);l[pe]!==se&&(i.bindBufferBase(i.UNIFORM_BUFFER,pe,se),l[pe]=se)}function Se(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},h={},Z=null,K={},d={},l={},f=new WeakMap,p=[],_=null,m=!1,g=null,v=null,S=null,w=null,T=null,M=null,y=null,b=new Me(0,0,0),C=0,E=!1,P=null,O=null,N=null,L=null,B=null,Y.set(0,0,i.canvas.width,i.canvas.height),ae.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ue,disable:ze,bindFramebuffer:nt,getBoundFramebuffer:Ne,drawBuffers:Ye,useProgram:ut,setBlending:lt,setMaterial:vn,setFlipSided:mt,setCullFace:An,setLineWidth:kt,setPolygonOffset:ln,setScissorTest:cn,activeTexture:un,bindTexture:k,unbindTexture:hn,compressedTexImage2D:ht,compressedTexImage3D:dt,texImage2D:I,texImage3D:q,pixelStorei:ne,getParameter:$,updateUBOMapping:ee,uniformBlockBinding:he,texStorage2D:R,texStorage3D:x,texSubImage2D:ce,texSubImage3D:It,compressedTexSubImage2D:Le,compressedTexSubImage3D:Be,scissor:oe,viewport:Q,reset:Se}}function kv(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ye,u=new WeakMap,h=new Set,d,f=new WeakMap,p=new Set,_=new FinalizationRegistry(R=>p.delete(R)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,x){return m?new OffscreenCanvas(R,x):wr("canvas")}function v(R,x,I){let q=1,$=Be(R);if(($.width>I||$.height>I)&&(q=I/Math.max($.width,$.height)),q<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let ne=Math.floor(q*$.width),oe=Math.floor(q*$.height);d===void 0&&(d=g(ne,oe));let Q=x?g(ne,oe):d;return Q.width=ne,Q.height=oe,Q.getContext("2d").drawImage(R,0,0,ne,oe),Re("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+ne+"x"+oe+")."),Q}else return"data"in R&&Re("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),R;return R}function S(R){return R.type===$t&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function w(R){i.generateMipmap(R)}function T(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(R,x,I,q,$,ne=!1){if(R!==null){if(i[R]!==void 0)return i[R];Re("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let oe;q&&(oe=e.get("EXT_texture_norm16"),oe||Re("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Q=x;if(x===i.RED&&(I===i.FLOAT&&(Q=i.R32F),I===i.HALF_FLOAT&&(Q=i.R16F),I===i.UNSIGNED_BYTE&&(Q=i.R8),I===i.UNSIGNED_SHORT&&oe&&(Q=oe.R16_EXT),I===i.SHORT&&oe&&(Q=oe.R16_SNORM_EXT)),x===i.RED_INTEGER&&(I===i.UNSIGNED_BYTE&&(Q=i.R8UI),I===i.UNSIGNED_SHORT&&(Q=i.R16UI),I===i.UNSIGNED_INT&&(Q=i.R32UI),I===i.BYTE&&(Q=i.R8I),I===i.SHORT&&(Q=i.R16I),I===i.INT&&(Q=i.R32I)),x===i.RG&&(I===i.FLOAT&&(Q=i.RG32F),I===i.HALF_FLOAT&&(Q=i.RG16F),I===i.UNSIGNED_BYTE&&(Q=i.RG8),I===i.UNSIGNED_SHORT&&oe&&(Q=oe.RG16_EXT),I===i.SHORT&&oe&&(Q=oe.RG16_SNORM_EXT)),x===i.RG_INTEGER&&(I===i.UNSIGNED_BYTE&&(Q=i.RG8UI),I===i.UNSIGNED_SHORT&&(Q=i.RG16UI),I===i.UNSIGNED_INT&&(Q=i.RG32UI),I===i.BYTE&&(Q=i.RG8I),I===i.SHORT&&(Q=i.RG16I),I===i.INT&&(Q=i.RG32I)),x===i.RGB_INTEGER&&(I===i.UNSIGNED_BYTE&&(Q=i.RGB8UI),I===i.UNSIGNED_SHORT&&(Q=i.RGB16UI),I===i.UNSIGNED_INT&&(Q=i.RGB32UI),I===i.BYTE&&(Q=i.RGB8I),I===i.SHORT&&(Q=i.RGB16I),I===i.INT&&(Q=i.RGB32I)),x===i.RGBA_INTEGER&&(I===i.UNSIGNED_BYTE&&(Q=i.RGBA8UI),I===i.UNSIGNED_SHORT&&(Q=i.RGBA16UI),I===i.UNSIGNED_INT&&(Q=i.RGBA32UI),I===i.BYTE&&(Q=i.RGBA8I),I===i.SHORT&&(Q=i.RGBA16I),I===i.INT&&(Q=i.RGBA32I)),x===i.RGB&&(I===i.UNSIGNED_SHORT&&oe&&(Q=oe.RGB16_EXT),I===i.SHORT&&oe&&(Q=oe.RGB16_SNORM_EXT),I===i.UNSIGNED_INT_5_9_9_9_REV&&(Q=i.RGB9_E5),I===i.UNSIGNED_INT_10F_11F_11F_REV&&(Q=i.R11F_G11F_B10F)),x===i.RGBA){let ee=ne?wo:Ke.getTransfer($);I===i.FLOAT&&(Q=i.RGBA32F),I===i.HALF_FLOAT&&(Q=i.RGBA16F),I===i.UNSIGNED_BYTE&&(Q=ee===rt?i.SRGB8_ALPHA8:i.RGBA8),I===i.UNSIGNED_SHORT&&oe&&(Q=oe.RGBA16_EXT),I===i.SHORT&&oe&&(Q=oe.RGBA16_SNORM_EXT),I===i.UNSIGNED_SHORT_4_4_4_4&&(Q=i.RGBA4),I===i.UNSIGNED_SHORT_5_5_5_1&&(Q=i.RGB5_A1)}return(Q===i.R16F||Q===i.R32F||Q===i.RG16F||Q===i.RG32F||Q===i.RGBA16F||Q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Q}function y(R,x){let I;return R?x===null||x===Zn||x===Fs?I=i.DEPTH24_STENCIL8:x===$t?I=i.DEPTH32F_STENCIL8:x===Xr&&(I=i.DEPTH24_STENCIL8,Re("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Zn||x===Fs?I=i.DEPTH_COMPONENT24:x===$t?I=i.DEPTH_COMPONENT32F:x===Xr&&(I=i.DEPTH_COMPONENT16),I}function b(R,x){return S(R)===!0||R.isFramebufferTexture&&R.minFilter!==_t&&R.minFilter!==vt?Math.log2(Math.max(x.width,x.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?x.mipmaps.length:1}function C(R){let x=new WeakRef(R);n.get(R).__ref=x,p.add(x),_.register(R,x,x)}function E(R){let x=n.get(R).__ref;x!==void 0&&(p.delete(x),_.unregister(x))}function P(R){N(R.target)}function O(R){L(R.target)}function N(R){R.removeEventListener("dispose",P),E(R),z(R),R.isVideoTexture&&u.delete(R),R.isHTMLTexture&&h.delete(R)}function L(R){R.removeEventListener("dispose",O),E(R),X(R)}function B(){for(let R of p){let x=R.deref();x!==void 0&&(x.isRenderTarget===!0?L(x):N(x))}p.clear(),h.clear()}function z(R){let x=n.get(R);if(x.__webglInit===void 0)return;let I=R.source,q=f.get(I);if(q){let $=q[x.__cacheKey];$.usedTimes--,$.usedTimes===0&&H(R),Object.keys(q).length===0&&f.delete(I)}n.remove(R)}function H(R){let x=n.get(R);i.deleteTexture(x.__webglTexture);let I=R.source,q=f.get(I);delete q[x.__cacheKey],o.memory.textures--}function X(R){let x=n.get(R);x.__depthDisposeCallback&&x.__depthDisposeCallback();let I=R.depthTexture;if(I&&I.renderTarget===R&&N(I),R.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(x.__webglFramebuffer[$]))for(let ne=0;ne<x.__webglFramebuffer[$].length;ne++)i.deleteFramebuffer(x.__webglFramebuffer[$][ne]);else i.deleteFramebuffer(x.__webglFramebuffer[$]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[$])}else{if(Array.isArray(x.__webglFramebuffer))for(let $=0;$<x.__webglFramebuffer.length;$++)i.deleteFramebuffer(x.__webglFramebuffer[$]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let $=0;$<x.__webglColorRenderbuffer.length;$++)x.__webglColorRenderbuffer[$]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[$]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let q=R.textures;for(let $=0,ne=q.length;$<ne;$++){let oe=n.get(q[$]);oe.__webglTexture&&(i.deleteTexture(oe.__webglTexture),o.memory.textures--),n.remove(q[$])}n.remove(R)}let V=0;function Z(){V=0}function K(){return V}function ie(R){V=R}function me(){let R=V;return R>=s.maxTextures&&Re("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),V+=1,R}function Y(R){let x=[];return x.push(R.wrapS),x.push(R.wrapT),x.push(R.wrapR||0),x.push(R.magFilter),x.push(R.minFilter),x.push(R.anisotropy),x.push(R.internalFormat),x.push(R.format),x.push(R.type),x.push(R.generateMipmaps),x.push(R.mipmapsAutoUpdate),x.push(R.premultiplyAlpha),x.push(R.flipY),x.push(R.unpackAlignment),x.push(R.colorSpace),x.join()}function ae(R,x){let I=n.get(R);if(R.isVideoTexture&&It(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&I.__version!==R.version){let q=R.image;if(q===null)Re("WebGLRenderer: Texture marked for update but no image data found.");else if(q.complete===!1)Re("WebGLRenderer: Texture marked for update but image is incomplete");else{lt(I,R,x);return}}else R.isExternalTexture&&(I.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,I.__webglTexture,i.TEXTURE0+x)}function be(R,x){let I=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&I.__version!==R.version){lt(I,R,x);return}else R.isExternalTexture&&(I.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,I.__webglTexture,i.TEXTURE0+x)}function J(R,x){let I=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&I.__version!==R.version){lt(I,R,x);return}t.bindTexture(i.TEXTURE_3D,I.__webglTexture,i.TEXTURE0+x)}function ue(R,x){let I=n.get(R);if(R.version>0&&I.__version!==R.version){vn(I,R,x);return}t.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+x)}let ze={[ri]:i.REPEAT,[bn]:i.CLAMP_TO_EDGE,[Mr]:i.MIRRORED_REPEAT},nt={[_t]:i.NEAREST,[Wr]:i.NEAREST_MIPMAP_NEAREST,[$o]:i.NEAREST_MIPMAP_LINEAR,[vt]:i.LINEAR,[El]:i.LINEAR_MIPMAP_NEAREST,[jn]:i.LINEAR_MIPMAP_LINEAR},Ne={[M0]:i.NEVER,[ch]:i.ALWAYS,[S0]:i.LESS,[ah]:i.LEQUAL,[w0]:i.EQUAL,[lh]:i.GEQUAL,[T0]:i.GREATER,[A0]:i.NOTEQUAL};function Ye(R,x){let I=x.magFilter,q=x.minFilter;if(x.type===$t&&x.format!==oi&&x.format!==di&&e.has("OES_texture_float_linear")===!1&&((I!==_t||q!==_t&&q!==Wr)&&Dn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),I=_t,q=q!==_t&&q!==vt&&x.mipmaps.length>0?Wr:_t),i.texParameteri(R,i.TEXTURE_WRAP_S,ze[x.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,ze[x.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,ze[x.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,nt[I]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,nt[q]),x.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,Ne[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===_t||x.minFilter!==$o&&x.minFilter!==jn||x.type===$t&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){let $=e.get("EXT_texture_filter_anisotropic");i.texParameterf(R,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function ut(R,x){let I=!1;R.__webglInit===void 0&&(R.__webglInit=!0,x.addEventListener("dispose",P),C(x));let q=x.source,$=f.get(q);$===void 0&&($={},f.set(q,$));let ne=Y(x);if(ne!==R.__cacheKey){$[ne]===void 0&&($[ne]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,I=!0),$[ne].usedTimes++;let oe=$[R.__cacheKey];oe!==void 0&&($[R.__cacheKey].usedTimes--,oe.usedTimes===0&&H(x)),R.__cacheKey=ne,R.__webglTexture=$[ne].texture}return I}function Ve(R,x,I){return Math.floor(Math.floor(R/I)/x)}function Tt(R,x,I,q){let ne=R.updateRanges;if(ne.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,x.width,x.height,I,q,x.data);else{ne.sort((Se,U)=>Se.start-U.start);let oe=0;for(let Se=1;Se<ne.length;Se++){let U=ne[oe],te=ne[Se],se=U.start+U.count,le=Ve(te.start,x.width,4),pe=Ve(U.start,x.width,4);te.start<=se+1&&le===pe&&Ve(te.start+te.count-1,x.width,4)===le?U.count=Math.max(U.count,te.start+te.count-U.start):(++oe,ne[oe]=te)}ne.length=oe+1;let Q=t.getParameter(i.UNPACK_ROW_LENGTH),ee=t.getParameter(i.UNPACK_SKIP_PIXELS),he=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,x.width);for(let Se=0,U=ne.length;Se<U;Se++){let te=ne[Se],se=Math.floor(te.start/4),le=Math.ceil(te.count/4),pe=se%x.width,ge=Math.floor(se/x.width),Oe=le,re=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,pe),t.pixelStorei(i.UNPACK_SKIP_ROWS,ge),t.texSubImage2D(i.TEXTURE_2D,0,pe,ge,Oe,re,I,q,x.data)}R.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,Q),t.pixelStorei(i.UNPACK_SKIP_PIXELS,ee),t.pixelStorei(i.UNPACK_SKIP_ROWS,he)}}function lt(R,x,I){let q=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(q=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(q=i.TEXTURE_3D);let $=ut(R,x),ne=x.source;t.bindTexture(q,R.__webglTexture,i.TEXTURE0+I);let oe=n.get(ne);if(ne.version!==oe.__version||$===!0){if(t.activeTexture(i.TEXTURE0+I),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let re=Ke.getPrimaries(Ke.workingColorSpace),Xe=x.colorSpace===Jn?null:Ke.getPrimaries(x.colorSpace),Ee=x.colorSpace===Jn||re===Xe?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ee)}t.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment);let ee=v(x.image,!1,s.maxTextureSize);ee=Le(x,ee);let he=r.convert(x.format,x.colorSpace),Se=r.convert(x.type),U=M(x.internalFormat,he,Se,x.normalized,x.colorSpace,x.isVideoTexture);Ye(q,x);let te,se=x.mipmaps,le=x.isVideoTexture!==!0,pe=oe.__version===void 0||$===!0,ge=ne.dataReady,Oe=b(x,ee);if(x.isDepthTexture)U=y(x.format===di,x.type),pe&&(le?t.texStorage2D(i.TEXTURE_2D,1,U,ee.width,ee.height):t.texImage2D(i.TEXTURE_2D,0,U,ee.width,ee.height,0,he,Se,null));else if(x.isDataTexture)if(se.length>0){le&&pe&&t.texStorage2D(i.TEXTURE_2D,Oe,U,se[0].width,se[0].height);for(let re=0,Xe=se.length;re<Xe;re++)te=se[re],le?ge&&t.texSubImage2D(i.TEXTURE_2D,re,0,0,te.width,te.height,he,Se,te.data):t.texImage2D(i.TEXTURE_2D,re,U,te.width,te.height,0,he,Se,te.data);x.generateMipmaps=!1}else le?(pe&&t.texStorage2D(i.TEXTURE_2D,Oe,U,ee.width,ee.height),ge&&Tt(x,ee,he,Se)):t.texImage2D(i.TEXTURE_2D,0,U,ee.width,ee.height,0,he,Se,ee.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){le&&pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Oe,U,se[0].width,se[0].height,ee.depth);for(let re=0,Xe=se.length;re<Xe;re++)if(te=se[re],x.format!==Fn)if(he!==null)if(le){if(ge)if(x.layerUpdates.size>0){let Ee=yh(te.width,te.height,x.format,x.type);for(let _e of x.layerUpdates){let qe=te.data.subarray(_e*Ee/te.data.BYTES_PER_ELEMENT,(_e+1)*Ee/te.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,re,0,0,_e,te.width,te.height,1,he,qe)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,re,0,0,0,te.width,te.height,ee.depth,he,te.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,re,U,te.width,te.height,ee.depth,0,te.data,0,0);else Re("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else le?ge&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,re,0,0,0,te.width,te.height,ee.depth,he,Se,te.data):t.texImage3D(i.TEXTURE_2D_ARRAY,re,U,te.width,te.height,ee.depth,0,he,Se,te.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{le&&pe&&t.texStorage2D(i.TEXTURE_2D,Oe,U,se[0].width,se[0].height);for(let re=0,Xe=se.length;re<Xe;re++)te=se[re],x.format!==Fn?he!==null?le?ge&&t.compressedTexSubImage2D(i.TEXTURE_2D,re,0,0,te.width,te.height,he,te.data):t.compressedTexImage2D(i.TEXTURE_2D,re,U,te.width,te.height,0,te.data):Re("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):le?ge&&t.texSubImage2D(i.TEXTURE_2D,re,0,0,te.width,te.height,he,Se,te.data):t.texImage2D(i.TEXTURE_2D,re,U,te.width,te.height,0,he,Se,te.data)}else if(x.isDataArrayTexture)if(le){if(pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Oe,U,ee.width,ee.height,ee.depth),ge)if(x.layerUpdates.size>0){let re=yh(ee.width,ee.height,x.format,x.type);for(let Xe of x.layerUpdates){let Ee=ee.data.subarray(Xe*re/ee.data.BYTES_PER_ELEMENT,(Xe+1)*re/ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Xe,ee.width,ee.height,1,he,Se,Ee)}x.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ee.width,ee.height,ee.depth,he,Se,ee.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,U,ee.width,ee.height,ee.depth,0,he,Se,ee.data);else if(x.isData3DTexture)le?(pe&&t.texStorage3D(i.TEXTURE_3D,Oe,U,ee.width,ee.height,ee.depth),ge&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ee.width,ee.height,ee.depth,he,Se,ee.data)):t.texImage3D(i.TEXTURE_3D,0,U,ee.width,ee.height,ee.depth,0,he,Se,ee.data);else if(x.isFramebufferTexture){if(pe)if(le)t.texStorage2D(i.TEXTURE_2D,Oe,U,ee.width,ee.height);else{let re=ee.width,Xe=ee.height;for(let Ee=0;Ee<Oe;Ee++)t.texImage2D(i.TEXTURE_2D,Ee,U,re,Xe,0,he,Se,null),re>>=1,Xe>>=1}}else if(x.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let re=i.canvas;if(re.getAttribute("content")!=="drawable"&&re.setAttribute("content","drawable"),ee.hasAttribute("drawable")||ee.setAttribute("drawable",""),ee.parentNode!==re){re.appendChild(ee),h.add(x),re.onpaint=qe=>{let Dt=qe.changedElements;for(let Vn of h)Dt.includes(Vn.image)&&(Vn.needsUpdate=!0)},re.requestPaint();return}let Xe;try{Xe=re.getElementImageDefaultSize(ee)}catch(qe){if(qe.name!=="InvalidStateError")throw qe;re.requestPaint();return}let Ee=Math.ceil(Xe.width),_e=Math.ceil(Xe.height);if(Ee===0||_e===0)return;(pe||R.__width!==Ee||R.__height!==_e)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ee,_e,0,i.RGBA,i.UNSIGNED_BYTE,null),R.__width=Ee,R.__height=_e),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,ee,{width:Ee,height:_e}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(se.length>0){if(le&&pe){let re=Be(se[0]);t.texStorage2D(i.TEXTURE_2D,Oe,U,re.width,re.height)}for(let re=0,Xe=se.length;re<Xe;re++)te=se[re],le?ge&&t.texSubImage2D(i.TEXTURE_2D,re,0,0,he,Se,te):t.texImage2D(i.TEXTURE_2D,re,U,he,Se,te);x.generateMipmaps=!1}else if(le){if(pe){let re=Be(ee);t.texStorage2D(i.TEXTURE_2D,Oe,U,re.width,re.height)}ge&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,he,Se,ee)}else t.texImage2D(i.TEXTURE_2D,0,U,he,Se,ee);S(x)&&x.mipmapsAutoUpdate===!0&&w(q),oe.__version=ne.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function vn(R,x,I){if(x.image.length!==6)return;let q=ut(R,x),$=x.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+I);let ne=n.get($);if($.version!==ne.__version||q===!0){t.activeTexture(i.TEXTURE0+I);let oe=Ke.getPrimaries(Ke.workingColorSpace),Q=x.colorSpace===Jn?null:Ke.getPrimaries(x.colorSpace),ee=x.colorSpace===Jn||oe===Q?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee);let he=x.isCompressedTexture||x.image[0].isCompressedTexture,Se=x.image[0]&&x.image[0].isDataTexture,U=[];for(let _e=0;_e<6;_e++)!he&&!Se?U[_e]=v(x.image[_e],!0,s.maxCubemapSize):U[_e]=Se?x.image[_e].image:x.image[_e],U[_e]=Le(x,U[_e]);let te=U[0],se=r.convert(x.format,x.colorSpace),le=r.convert(x.type),pe=M(x.internalFormat,se,le,x.normalized,x.colorSpace),ge=x.isVideoTexture!==!0,Oe=ne.__version===void 0||q===!0,re=$.dataReady,Xe=b(x,te);Ye(i.TEXTURE_CUBE_MAP,x);let Ee;if(x.isDepthTexture){if(pe=y(x.format===di,x.type),Oe)if(ge)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,pe,te.width,te.height);else for(let _e=0;_e<6;_e++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,pe,te.width,te.height,0,se,le,null)}else if(he){ge&&Oe&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Xe,pe,te.width,te.height);for(let _e=0;_e<6;_e++){Ee=U[_e].mipmaps;for(let qe=0;qe<Ee.length;qe++){let Dt=Ee[qe];x.format!==Fn?se!==null?ge?re&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,qe,0,0,Dt.width,Dt.height,se,Dt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,qe,pe,Dt.width,Dt.height,0,Dt.data):Re("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ge?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,qe,0,0,Dt.width,Dt.height,se,le,Dt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,qe,pe,Dt.width,Dt.height,0,se,le,Dt.data)}}}else{if(Ee=x.mipmaps,ge&&Oe){Ee.length>0&&Xe++;let _e=Be(U[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Xe,pe,_e.width,_e.height)}for(let _e=0;_e<6;_e++)if(Se){ge?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,U[_e].width,U[_e].height,se,le,U[_e].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,pe,U[_e].width,U[_e].height,0,se,le,U[_e].data);for(let qe=0;qe<Ee.length;qe++){let Vn=Ee[qe].image[_e].image;ge?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,qe+1,0,0,Vn.width,Vn.height,se,le,Vn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,qe+1,pe,Vn.width,Vn.height,0,se,le,Vn.data)}}else{ge?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,se,le,U[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,pe,se,le,U[_e]);for(let qe=0;qe<Ee.length;qe++){let Dt=Ee[qe];ge?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,qe+1,0,0,se,le,Dt.image[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,qe+1,pe,se,le,Dt.image[_e])}}}S(x)&&x.mipmapsAutoUpdate===!0&&w(i.TEXTURE_CUBE_MAP),ne.__version=$.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function mt(R,x,I,q,$,ne){let oe=r.convert(I.format,I.colorSpace),Q=r.convert(I.type),ee=M(I.internalFormat,oe,Q,I.normalized,I.colorSpace),he=n.get(x),Se=n.get(I);if(Se.__renderTarget=x,!he.__hasExternalTextures){let U=Math.max(1,x.width>>ne),te=Math.max(1,x.height>>ne);$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?t.texImage3D($,ne,ee,U,te,x.depth,0,oe,Q,null):t.texImage2D($,ne,ee,U,te,0,oe,Q,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),ce(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,q,$,Se.__webglTexture,0,dt(x)):($===i.TEXTURE_2D||$>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,q,$,Se.__webglTexture,ne),t.bindFramebuffer(i.FRAMEBUFFER,null)}function An(R,x,I){if(i.bindRenderbuffer(i.RENDERBUFFER,R),x.depthBuffer){let q=x.depthTexture,$=q&&q.isDepthTexture?q.type:null,ne=y(x.stencilBuffer,$),oe=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ce(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,dt(x),ne,x.width,x.height):I?i.renderbufferStorageMultisample(i.RENDERBUFFER,dt(x),ne,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,ne,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,oe,i.RENDERBUFFER,R)}else{let q=x.textures;for(let $=0;$<q.length;$++){let ne=q[$],oe=r.convert(ne.format,ne.colorSpace),Q=r.convert(ne.type),ee=M(ne.internalFormat,oe,Q,ne.normalized,ne.colorSpace);ce(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,dt(x),ee,x.width,x.height):I?i.renderbufferStorageMultisample(i.RENDERBUFFER,dt(x),ee,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,ee,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function kt(R,x,I){let q=x.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let $=n.get(x.depthTexture);$.__renderTarget=x;let ne=q?x.depthTexture.image[0]:x.depthTexture.image;(!$.__webglTexture||ne.width!==x.width||ne.height!==x.height)&&(ne.width=x.width,ne.height=x.height,x.depthTexture.needsUpdate=!0),q?ue(x.depthTexture,0):ae(x.depthTexture,0);let oe=$.__webglTexture,Q=dt(x),ee=q?i.TEXTURE_CUBE_MAP_POSITIVE_X+I:i.TEXTURE_2D,he=x.depthTexture.format===di?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(x.depthTexture.format===oi)ce(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,he,ee,oe,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,he,ee,oe,0);else if(x.depthTexture.format===di)ce(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,he,ee,oe,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,he,ee,oe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ln(R){let x=n.get(R),I=R.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==R.depthTexture){let q=R.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),q){let $=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,q.removeEventListener("dispose",$)};q.addEventListener("dispose",$),x.__depthDisposeCallback=$}x.__boundDepthTexture=q}if(R.depthTexture&&!x.__autoAllocateDepthBuffer)if(I)for(let q=0;q<6;q++)kt(x.__webglFramebuffer[q],R,q);else R.texture.mipmaps.length>0?kt(x.__webglFramebuffer[0],R,0):kt(x.__webglFramebuffer,R,0);else if(I){x.__webglDepthbuffer=[];for(let q=0;q<6;q++)if(t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[q]),x.__webglDepthbuffer[q]===void 0)x.__webglDepthbuffer[q]=i.createRenderbuffer(),An(x.__webglDepthbuffer[q],R,!1);else{let $=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ne=x.__webglDepthbuffer[q];i.bindRenderbuffer(i.RENDERBUFFER,ne),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,ne)}}else if(R.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),An(x.__webglDepthbuffer,R,!1);else{let $=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ne=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ne),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,ne)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function cn(R,x,I){let q=n.get(R);x!==void 0&&mt(q.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),I!==void 0&&ln(R)}function un(R){let x=R.texture,I=n.get(R),q=n.get(x);R.addEventListener("dispose",O),C(R);let $=R.textures,ne=R.isWebGLCubeRenderTarget===!0,oe=$.length>1;if(oe||(q.__webglTexture===void 0&&(q.__webglTexture=i.createTexture()),q.__version=x.version,o.memory.textures++),ne){I.__webglFramebuffer=[];for(let Q=0;Q<6;Q++)if(x.mipmaps.length>0){I.__webglFramebuffer[Q]=[];for(let ee=0;ee<x.mipmaps.length;ee++)I.__webglFramebuffer[Q][ee]=i.createFramebuffer()}else I.__webglFramebuffer[Q]=i.createFramebuffer()}else{if(x.mipmaps.length>0){I.__webglFramebuffer=[];for(let Q=0;Q<x.mipmaps.length;Q++)I.__webglFramebuffer[Q]=i.createFramebuffer()}else I.__webglFramebuffer=i.createFramebuffer();if(oe)for(let Q=0,ee=$.length;Q<ee;Q++){let he=n.get($[Q]);he.__webglTexture===void 0&&(he.__webglTexture=i.createTexture(),o.memory.textures++)}if(R.samples>0&&ce(R)===!1){I.__webglMultisampledFramebuffer=i.createFramebuffer(),I.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,I.__webglMultisampledFramebuffer);for(let Q=0;Q<$.length;Q++){let ee=$[Q];I.__webglColorRenderbuffer[Q]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,I.__webglColorRenderbuffer[Q]);let he=r.convert(ee.format,ee.colorSpace),Se=r.convert(ee.type),U=M(ee.internalFormat,he,Se,ee.normalized,ee.colorSpace,R.isXRRenderTarget===!0),te=dt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,te,U,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.RENDERBUFFER,I.__webglColorRenderbuffer[Q])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(I.__webglDepthRenderbuffer=i.createRenderbuffer(),An(I.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ne){t.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture),Ye(i.TEXTURE_CUBE_MAP,x);for(let Q=0;Q<6;Q++)if(x.mipmaps.length>0)for(let ee=0;ee<x.mipmaps.length;ee++)mt(I.__webglFramebuffer[Q][ee],R,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ee);else mt(I.__webglFramebuffer[Q],R,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0);S(x)?w(i.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}else if(oe){for(let Q=0,ee=$.length;Q<ee;Q++){let he=$[Q],Se=n.get(he),U=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(U=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(U,Se.__webglTexture),Ye(U,he),mt(I.__webglFramebuffer,R,he,i.COLOR_ATTACHMENT0+Q,U,0),S(he)&&w(U)}t.unbindTexture()}else{let Q=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(Q=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Q,q.__webglTexture),Ye(Q,x),x.mipmaps.length>0)for(let ee=0;ee<x.mipmaps.length;ee++)mt(I.__webglFramebuffer[ee],R,x,i.COLOR_ATTACHMENT0,Q,ee);else mt(I.__webglFramebuffer,R,x,i.COLOR_ATTACHMENT0,Q,0);S(x)?w(Q):x.mipmaps.length>0&&i.texParameteri(Q,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}R.depthBuffer&&ln(R)}function k(R){let x=R.textures;for(let I=0,q=x.length;I<q;I++){let $=x[I];if(S($)&&$.mipmapsAutoUpdate===!0){let ne=T(R),oe=n.get($).__webglTexture;t.bindTexture(ne,oe),w(ne),t.unbindTexture()}}}let hn=[];function ht(R){if(R.samples>0){if(ce(R)===!1){let x=R.textures,I=R.width,q=R.height,$=i.COLOR_BUFFER_BIT,ne=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,oe=n.get(R),Q=x.length>1;if(Q)for(let he=0;he<x.length;he++)t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+he,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+he,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,oe.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,oe.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,oe.__webglFramebuffer);for(let he=0;he<x.length;he++){if(R.resolveDepthBuffer&&(R.depthBuffer&&($|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&($|=i.STENCIL_BUFFER_BIT)),Q){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,oe.__webglColorRenderbuffer[he]);let Se=n.get(x[he]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Se,0)}i.blitFramebuffer(0,0,I,q,0,0,I,q,$,i.NEAREST),l===!0&&(hn.length=0,hn.push(i.COLOR_ATTACHMENT0+he),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&hn.push(ne),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,hn))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Q)for(let he=0;he<x.length;he++){t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+he,i.RENDERBUFFER,oe.__webglColorRenderbuffer[he]);let Se=n.get(x[he]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+he,i.TEXTURE_2D,Se,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,oe.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let x=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function dt(R){return Math.min(s.maxSamples,R.samples)}function ce(R){let x=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function It(R){let x=o.render.frame;u.get(R)!==x&&(u.set(R,x),R.update())}function Le(R,x){let I=R.colorSpace,q=R.format,$=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||I!==Zt&&I!==Jn&&(Ke.getTransfer(I)===rt?(q!==Fn||$!==Sn)&&Re("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ue("WebGLTextures: Unsupported texture color space:",I)),x}function Be(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=me,this.resetTextureUnits=Z,this.getTextureUnits=K,this.setTextureUnits=ie,this.setTexture2D=ae,this.setTexture2DArray=be,this.setTexture3D=J,this.setTextureCube=ue,this.rebindTextures=cn,this.setupRenderTarget=un,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=ht,this.setupDepthRenderbuffer=ln,this.setupFrameBufferTexture=mt,this.useMultisampledRTT=ce,this.dispose=B}function zv(i,e){function t(n,s=Jn){let r,o=Ke.getTransfer(s);if(n===Sn)return i.UNSIGNED_BYTE;if(n===Cl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Il)return i.UNSIGNED_SHORT_5_5_5_1;if(n===nh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ih)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===eh)return i.BYTE;if(n===th)return i.SHORT;if(n===Xr)return i.UNSIGNED_SHORT;if(n===Rl)return i.INT;if(n===Zn)return i.UNSIGNED_INT;if(n===$t)return i.FLOAT;if(n===Qt)return i.HALF_FLOAT;if(n===sh)return i.ALPHA;if(n===rh)return i.RGB;if(n===Fn)return i.RGBA;if(n===oi)return i.DEPTH_COMPONENT;if(n===di)return i.DEPTH_STENCIL;if(n===Pl)return i.RED;if(n===Ll)return i.RED_INTEGER;if(n===rs)return i.RG;if(n===Nl)return i.RG_INTEGER;if(n===Ul)return i.RGBA_INTEGER;if(n===jo||n===Zo||n===Jo||n===Qo)if(o===rt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===jo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Zo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Jo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Qo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===jo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Zo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Jo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Qo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Dl||n===Ol||n===Bl||n===Fl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Dl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ol)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Bl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Fl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===kl||n===zl||n===Hl||n===Vl||n===Gl||n===ea||n===Wl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===kl||n===zl)return o===rt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Hl)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Vl)return r.COMPRESSED_R11_EAC;if(n===Gl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ea)return r.COMPRESSED_RG11_EAC;if(n===Wl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Xl||n===ql||n===Yl||n===Kl||n===$l||n===jl||n===Zl||n===Jl||n===Ql||n===ec||n===tc||n===nc||n===ic||n===sc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Xl)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ql)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Yl)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Kl)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===$l)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===jl)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Zl)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Jl)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ql)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ec)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===tc)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===nc)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ic)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===sc)return o===rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===rc||n===oc||n===ac)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===rc)return o===rt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===oc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ac)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===lc||n===cc||n===ta||n===uc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===lc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===cc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ta)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===uc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Fs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Hv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Vv=`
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

}`,Nh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Oo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new In({vertexShader:Hv,fragmentShader:Vv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Mt(new Cs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Uh=class extends On{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,u=null,h=null,d=null,f=null,p=null,_=typeof XRWebGLBinding<"u",m=new Nh,g={},v=t.getContextAttributes(),S=null,w=null,T=[],M=[],y=new ye,b=null,C=null,E=new Ht;E.viewport=new tt;let P=new Ht;P.viewport=new tt;let O=[E,P],N=new Ml,L=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let ae=T[Y];return ae===void 0&&(ae=new Er,T[Y]=ae),ae.getTargetRaySpace()},this.getControllerGrip=function(Y){let ae=T[Y];return ae===void 0&&(ae=new Er,T[Y]=ae),ae.getGripSpace()},this.getHand=function(Y){let ae=T[Y];return ae===void 0&&(ae=new Er,T[Y]=ae),ae.getHandSpace()};function z(Y){let ae=M.indexOf(Y.inputSource);if(ae===-1)return;let be=T[ae];be!==void 0&&(be.update(Y.inputSource,Y.frame,c||o),be.dispatchEvent({type:Y.type,data:Y.inputSource}))}function H(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",X);for(let Y=0;Y<T.length;Y++){let ae=M[Y];ae!==null&&(M[Y]=null,T[Y].disconnect(ae))}L=null,B=null,m.reset();for(let Y in g)delete g[Y];if(e.setRenderTarget(S),f=null,d=null,h=null,s=null,w=null,me.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(y.width,y.height,!1),C!==null){let Y=C.camera;Y.fov=C.fov,Y.zoom=C.zoom,Y.updateProjectionMatrix(),C=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&Re("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,n.isPresenting===!0&&Re("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&_&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(S=e.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",H),s.addEventListener("inputsourceschange",X),v.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(y),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let be=null,J=null,ue=null;v.depth&&(ue=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,be=v.stencil?di:oi,J=v.stencil?Fs:Zn);let ze={colorFormat:t.RGBA8,depthFormat:ue,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(ze),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),w=new pn(d.textureWidth,d.textureHeight,{format:Fn,type:Sn,depthTexture:new Kn(d.textureWidth,d.textureHeight,J,void 0,void 0,void 0,void 0,void 0,void 0,be),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let be={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,be),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),w=new pn(f.framebufferWidth,f.framebufferHeight,{format:Fn,type:Sn,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),me.setContext(s),me.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function X(Y){for(let ae=0;ae<Y.removed.length;ae++){let be=Y.removed[ae],J=M.indexOf(be);J>=0&&(M[J]=null,T[J].disconnect(be))}for(let ae=0;ae<Y.added.length;ae++){let be=Y.added[ae],J=M.indexOf(be);if(J===-1){for(let ze=0;ze<T.length;ze++)if(ze>=M.length){M.push(be),J=ze;break}else if(M[ze]===null){M[ze]=be,J=ze;break}if(J===-1)break}let ue=T[J];ue&&ue.connect(be)}}function V(Y,ae){ae===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(ae.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let ae=Y.near,be=Y.far;m.texture!==null&&(m.depthNear>0&&(ae=m.depthNear),m.depthFar>0&&(be=m.depthFar)),N.near=P.near=E.near=ae,N.far=P.far=E.far=be,(L!==N.near||B!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),L=N.near,B=N.far),N.layers.mask=Y.layers.mask|6,E.layers.mask=N.layers.mask&-5,P.layers.mask=N.layers.mask&-3;let J=Y.parent,ue=N.cameras;V(N,J);for(let ze=0;ze<ue.length;ze++)V(ue[ze],J);N.projectionMatrix.copy(E.projectionMatrix),N.projectionMatrixInverse.copy(E.projectionMatrixInverse),C===null&&Y.isPerspectiveCamera&&(C={camera:Y,fov:Y.fov,zoom:Y.zoom}),Z(Y,N,J)};function Z(Y,ae,be){be===null?Y.matrix.copy(ae.matrixWorld):(Y.matrix.copy(be.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(ae.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(ae.projectionMatrix),Y.projectionMatrixInverse.copy(ae.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=ws*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(N)},this.getCameraTexture=function(Y){return g[Y]};let K=null;function ie(Y,ae){if(u=ae.getViewerPose(c||o),p=ae,u!==null){let be=u.views;f!==null&&(e.setRenderTargetFramebuffer(w,f.framebuffer),e.setRenderTarget(w));let J=!1;be.length!==N.cameras.length&&(N.cameras.length=0,J=!0);for(let Ne=0;Ne<be.length;Ne++){let Ye=be[Ne],ut=null;if(f!==null)ut=f.getViewport(Ye);else{let Tt=h.getViewSubImage(d,Ye);ut=Tt.viewport,Ne===0&&(e.setRenderTargetTextures(w,Tt.colorTexture,Tt.depthStencilTexture),e.setRenderTarget(w))}let Ve=O[Ne];Ve===void 0&&(Ve=new Ht,Ve.layers.enable(Ne),Ve.viewport=new tt,O[Ne]=Ve),Ve.matrix.fromArray(Ye.transform.matrix),Ve.matrix.decompose(Ve.position,Ve.quaternion,Ve.scale),Ve.projectionMatrix.fromArray(Ye.projectionMatrix),Ve.projectionMatrixInverse.copy(Ve.projectionMatrix).invert(),Ve.viewport.set(ut.x,ut.y,ut.width,ut.height),Ne===0&&(N.matrix.copy(Ve.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),J===!0&&N.cameras.push(Ve)}let ue=s.enabledFeatures;if(ue&&ue.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){h=n.getBinding();let Ne=h.getDepthInformation(be[0]);Ne&&Ne.isValid&&Ne.texture&&m.init(Ne,s.renderState)}if(ue&&ue.includes("camera-access")&&_){e.state.unbindTexture(),h=n.getBinding();for(let Ne=0;Ne<be.length;Ne++){let Ye=be[Ne].camera;if(Ye){let ut=g[Ye];ut||(ut=new Oo,g[Ye]=ut);let Ve=h.getCameraImage(Ye);ut.sourceTexture=Ve}}}}for(let be=0;be<T.length;be++){let J=M[be],ue=T[be];J!==null&&ue!==void 0&&ue.update(J,ae,c||o)}K&&K(Y,ae),ae.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ae}),p=null}let me=new np;me.setAnimationLoop(ie),this.setAnimationLoop=function(Y){K=Y},this.dispose=function(){}}},Gv=new Pe,dp=new ke;dp.set(-1,0,0,0,1,0,0,0,1);function Wv(i,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,mh(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,v,S,w){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),h(m,g)):g.isMeshPhongMaterial?(r(m,g),u(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,w)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),_(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,v,S):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===_n&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===_n&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let v=e.get(g),S=v.envMap,w=v.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(Gv.makeRotationFromEuler(w)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(dp),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,v,S){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*v,m.scale.value=S*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function u(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function h(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,v){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===_n&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function _(m,g){let v=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Xv(i,e,t,n){let s={},r={};function o(v,S){let w=S.program;n.uniformBlockBinding(v,w,s[v.id])}function a(v,S){let w=s[v.id];w===void 0&&(p(v),w=l(v),s[v.id]=w,v.addEventListener("dispose",m));let T=S.program;n.updateUBOMapping(v,T);let M=e.render.frame;r[v.id]!==M&&(c(v),r[v.id]=M)}function l(v){let S=i.createBuffer(),w=v.__size,T=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,w,T),i.bindBuffer(i.UNIFORM_BUFFER,null),S}function c(v){let S=s[v.id],w=v.uniforms,T=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let M=0,y=w.length;M<y;M++){let b=w[M];if(Array.isArray(b))for(let C=0,E=b.length;C<E;C++)u(b[C],M,C,T);else u(b,M,0,T)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(v,S,w,T){if(d(v,S,w,T)===!0){let M=v.__offset,y=v.value;if(Array.isArray(y)){let b=0;for(let C=0;C<y.length;C++){let E=y[C],P=_(E,!0);h(E,v.__data,b),b+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else h(y,v.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,M,v.__data)}}function h(v,S,w){typeof v=="number"||typeof v=="boolean"?S[w]=v:v.isMatrix3?(S[w]=v.elements[0],S[w+1]=v.elements[1],S[w+2]=v.elements[2],S[w+3]=0,S[w+4]=v.elements[3],S[w+5]=v.elements[4],S[w+6]=v.elements[5],S[w+7]=0,S[w+8]=v.elements[6],S[w+9]=v.elements[7],S[w+10]=v.elements[8],S[w+11]=0):ArrayBuffer.isView(v)?S.set(v.subarray(0,S.length-w),w):v.toArray(S,w)}function d(v,S,w,T){let M=v.value,y=S+"_"+w;if(Array.isArray(M)){T[y]===void 0&&(T[y]=[]);let b=T[y],C=!1;for(let E=0;E<M.length;E++)f(M[E],b,E)===!0&&(C=!0);return C}return f(M,T,y)}function f(v,S,w){if(S[w]===void 0)return typeof v=="number"||typeof v=="boolean"?S[w]=v:ArrayBuffer.isView(v)?S[w]=v.slice():S[w]=v.clone(),!0;{let T=S[w];if(typeof v=="number"||typeof v=="boolean"){if(T!==v)return S[w]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(T.equals(v)===!1)return T.copy(v),!0}}return!1}function p(v){let S=v.uniforms,w=0,T=16;for(let y=0,b=S.length;y<b;y++){let C=Array.isArray(S[y])?S[y]:[S[y]];for(let E=0,P=C.length;E<P;E++){let O=C[E],N=Array.isArray(O.value)?O.value:[O.value],L=Array.isArray(S[y])||Array.isArray(O.value),B=w;for(let H=0,X=N.length;H<X;H++){let V=N[H],Z=_(V,L),K=w%T,ie=K%Z.boundary,me=K+ie;w+=ie,me!==0&&T-me<Z.storage&&(w+=T-me),H===0&&(B=w),w+=Z.storage}let z=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new z((w-B)/Float32Array.BYTES_PER_ELEMENT),O.__offset=B}}let M=w%T;return M>0&&(w+=T-M),v.__size=w,v.__cache={},this}function _(v,S){let w={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(w.boundary=4,w.storage=4):v.isVector2?(w.boundary=8,w.storage=8):v.isVector3||v.isColor?(w.boundary=16,w.storage=12):v.isVector4?(w.boundary=16,w.storage=16):v.isMatrix3?(w.boundary=16,w.storage=48):v.isMatrix4?(w.boundary=16,w.storage=64):v.isTexture?Re("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(w.boundary=16,w.storage=v.byteLength):Re("WebGLRenderer: Unsupported uniform value type.",v),S===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function m(v){let S=v.target;S.removeEventListener("dispose",m),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function g(){for(let v in s)i.deleteBuffer(s[v]);s={},r={}}return{bind:o,update:a,dispose:g}}var qv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),pi=null;function Yv(){return pi===null&&(pi=new Ji(qv,16,16,rs,Qt),pi.name="DFG_LUT",pi.minFilter=vt,pi.magFilter=vt,pi.wrapS=bn,pi.wrapT=bn,pi.generateMipmaps=!1,pi.needsUpdate=!0),pi}var yc=class{constructor(e={}){let{canvas:t=E0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Sn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let _=f,m=new Set([Ul,Nl,Ll]),g=new Set([Sn,Zn,Xr,Fs,Cl,Il]),v=new Uint32Array(4),S=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[],intensity:[]},T=null,M=null,y=[],b=[],C=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=hi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,P=!1,O=null,N=null,L=null,B=null;this._outputColorSpace=At;let z=0,H=0,X=null,V=-1,Z=null,K=new tt,ie=new tt,me=null,Y=new Me(0),ae=0,be=t.width,J=t.height,ue=1,ze=null,nt=null,Ne=new tt(0,0,be,J),Ye=new tt(0,0,be,J),ut=!1,Ve=new li,Tt=new hl,lt=!1,vn=!1,mt=new Pe,An=new D,kt=new tt,ln={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},cn=!1;function un(){return X===null?ue:1}let k=n;function hn(A,F){return t.getContext(A,F)}let ht,dt,ce,It,Le,Be,R,x,I,q,$,ne,oe,Q,ee,he,Se,U,te,se,le,pe,ge;try{let A={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",Xe,!1),t.addEventListener("webglcontextrestored",Ee,!1),t.addEventListener("webglcontextcreationerror",_e,!1),k===null){let F="webgl2";if(k=hn(F,A),k===null)throw hn(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Oe()}catch(A){throw t.removeEventListener("webglcontextlost",Xe,!1),t.removeEventListener("webglcontextrestored",Ee,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),Ue("WebGLRenderer: "+A.message),A}function Oe(){ht=new s1(k),ht.init(),le=new zv(k,ht),dt=new Yx(k,ht,e,le),ce=new Fv(k,ht),dt.reversedDepthBuffer&&d&&ce.buffers.depth.setReversed(!0),N=k.createFramebuffer(),L=k.createFramebuffer(),B=k.createFramebuffer(),It=new a1(k),Le=new wv,Be=new kv(k,ht,ce,Le,dt,le,It),R=new i1(E),x=new o_(k),pe=new Xx(k,x),I=new r1(k,x,It,pe),q=new c1(k,I,x,pe,It),U=new l1(k,dt,Be),ee=new Kx(Le),$=new Sv(E,R,ht,dt,pe,ee),ne=new Wv(E,Le),oe=new Av,Q=new Lv(ht),Se=new Wx(E,R,ce,q,p,l),he=new Bv(E,q,dt),ge=new Xv(k,It,dt,ce),te=new qx(k,ht,It),se=new o1(k,ht,It),It.programs=$.programs,E.capabilities=dt,E.extensions=ht,E.properties=Le,E.renderLists=oe,E.shadowMap=he,E.state=ce,E.info=It}_!==Sn&&(C=new h1(_,t.width,t.height,a,s,r));let re=new Uh(E,k);this.xr=re,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let A=ht.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=ht.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return ue},this.setPixelRatio=function(A){A===void 0||A===ue||(ue=A,this.setSize(be,J,!1))},this.getSize=function(A){return A.set(be,J)},this.setSize=function(A,F,j=!0){if(re.isPresenting){Re("WebGLRenderer: Can't change size while VR device is presenting.");return}be=A,J=F,t.width=Math.floor(A*ue),t.height=Math.floor(F*ue),j===!0&&(t.style.width=A+"px",t.style.height=F+"px"),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,A,F)},this.getDrawingBufferSize=function(A){return A.set(be*ue,J*ue).floor()},this.setDrawingBufferSize=function(A,F,j){be=A,J=F,ue=j,t.width=Math.floor(A*j),t.height=Math.floor(F*j),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,A,F)},this.setEffects=function(A){if(_===Sn){Ue("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let F=0;F<A.length;F++)if(A[F].isOutputPass===!0){Re("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(K)},this.getViewport=function(A){return A.copy(Ne)},this.setViewport=function(A,F,j,G){A.isVector4?Ne.set(A.x,A.y,A.z,A.w):Ne.set(A,F,j,G),ce.viewport(K.copy(Ne).multiplyScalar(un()).round())},this.getScissor=function(A){return A.copy(Ye)},this.setScissor=function(A,F,j,G){A.isVector4?Ye.set(A.x,A.y,A.z,A.w):Ye.set(A,F,j,G),ce.scissor(ie.copy(Ye).multiplyScalar(un()).round())},this.getScissorTest=function(){return ut},this.setScissorTest=function(A){ce.setScissorTest(ut=A)},this.setOpaqueSort=function(A){ze=A},this.setTransparentSort=function(A){nt=A},this.getClearColor=function(A){return A.copy(Se.getClearColor())},this.setClearColor=function(){Se.setClearColor(...arguments)},this.getClearAlpha=function(){return Se.getClearAlpha()},this.setClearAlpha=function(){Se.setClearAlpha(...arguments)},this.clear=function(A=!0,F=!0,j=!0){let G=0;if(A){let W=!1;if(X!==null){let de=X.texture.format;W=m.has(de)}if(W){let de=X.texture.type,we=g.has(de),fe=Se.getClearColor(),ve=Se.getClearAlpha(),Ie=fe.r,Fe=fe.g,Je=fe.b;we?(v[0]=Ie,v[1]=Fe,v[2]=Je,v[3]=ve,k.clearBufferuiv(k.COLOR,0,v)):(S[0]=Ie,S[1]=Fe,S[2]=Je,S[3]=ve,k.clearBufferiv(k.COLOR,0,S))}else G|=k.COLOR_BUFFER_BIT}F&&(G|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),j&&(G|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&k.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),O=A},this.dispose=function(){t.removeEventListener("webglcontextlost",Xe,!1),t.removeEventListener("webglcontextrestored",Ee,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),C!==null&&C.dispose(),Se.dispose(),oe.dispose(),Q.dispose(),Be.dispose(),Le.dispose(),R.dispose(),q.dispose(),I.dispose(),pe.dispose(),ge.dispose(),$.dispose(),re.dispose(),re.removeEventListener("sessionstart",Gd),re.removeEventListener("sessionend",Wd),ds.stop()};function Xe(A){A.preventDefault(),To("WebGLRenderer: Context Lost."),P=!0}function Ee(){To("WebGLRenderer: Context Restored."),P=!1;let A=It.autoReset,F=he.enabled,j=he.autoUpdate,G=he.needsUpdate,W=he.type;Oe(),It.autoReset=A,he.enabled=F,he.autoUpdate=j,he.needsUpdate=G,he.type=W}function _e(A){Ue("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function qe(A){let F=A.target;F.removeEventListener("dispose",qe),Dt(F)}function Dt(A){Vn(A),Le.remove(A)}function Vn(A){let F=Le.get(A).programs;F!==void 0&&(F.forEach(function(j){$.releaseProgram(j)}),(A.isShaderMaterial||A.isNodeMaterial)&&$.releaseShaderCache(A))}this.renderBufferDirect=function(A,F,j,G,W,de){F===null&&(F=ln);let we=W.isMesh&&W.matrixWorld.determinantAffine()<0,fe=$m(A,F,j,G,W);ce.setMaterial(G,we);let ve=j.index,Ie=1;if(G.wireframe===!0){if(ve=I.getWireframeAttribute(j),ve===void 0)return;Ie=2}let Fe=j.drawRange,Je=j.attributes.position,Ae=Fe.start*Ie,je=(Fe.start+Fe.count)*Ie;de!==null&&(Ae=Math.max(Ae,de.start*Ie),je=Math.min(je,(de.start+de.count)*Ie)),ve!==null?(Ae=Math.max(Ae,0),je=Math.min(je,ve.count)):Je!=null&&(Ae=Math.max(Ae,0),je=Math.min(je,Je.count));let Pt=je-Ae;if(Pt<0||Pt===1/0)return;pe.setup(W,G,fe,j,ve);let gt,ft=te;if(ve!==null&&(gt=x.get(ve),ft=se,ft.setIndex(gt)),W.isMesh)G.wireframe===!0?(ce.setLineWidth(G.wireframeLinewidth*un()),ft.setMode(k.LINES)):ft.setMode(k.TRIANGLES);else if(W.isLine){let en=G.linewidth;en===void 0&&(en=1),ce.setLineWidth(en*un()),W.isLineSegments?ft.setMode(k.LINES):W.isLineLoop?ft.setMode(k.LINE_LOOP):ft.setMode(k.LINE_STRIP)}else W.isPoints?ft.setMode(k.POINTS):W.isSprite&&ft.setMode(k.TRIANGLES);if(W.isBatchedMesh)if(ht.get("WEBGL_multi_draw"))ft.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let en=W._multiDrawStarts,Te=W._multiDrawCounts,dn=W._multiDrawCount,it=ve?x.get(ve).bytesPerElement:1,fs=Le.get(G).currentProgram.getUniforms();for(let tn=0;tn<dn;tn++)fs.setValue(k,"_gl_DrawID",tn),ft.render(en[tn]/it,Te[tn])}else if(W.isInstancedMesh)ft.renderInstances(Ae,Pt,W.count);else if(j.isInstancedBufferGeometry){let en=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,Te=Math.min(j.instanceCount,en);ft.renderInstances(Ae,Pt,Te)}else ft.render(Ae,Pt)};function Vd(A,F,j,G){O!==null&&A.isNodeMaterial&&O.setObject(G,A),lt===!0&&ee.setState(A,j,!1),A.transparent===!0&&A.side===Jt&&A.forceSinglePass===!1?(A.side=_n,A.needsUpdate=!0,oo(A,F,G),A.side=ui,A.needsUpdate=!0,oo(A,F,G),A.side=Jt):oo(A,F,G)}this.compile=function(A,F,j=null){j===null&&(j=A),O!==null&&O.renderStart(A,F,j),M=Q.get(j),M.init(F),b.push(M),j.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(M.pushLight(W),W.castShadow&&M.pushShadow(W))}),A!==j&&A.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(M.pushLight(W),W.castShadow&&M.pushShadow(W))}),M.setupLights(),O!==null&&O.updateLights(M.state.lightsArray),vn=this.localClippingEnabled,lt=ee.init(this.clippingPlanes,vn),lt===!0&&ee.setGlobalState(this.clippingPlanes,F),O!==null&&he.render(M.state.shadowsArray,j,F);let G=new Set;return A.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let de=W.material;if(de)if(Array.isArray(de))for(let we=0;we<de.length;we++){let fe=de[we];Vd(fe,j,F,W),G.add(fe)}else Vd(de,j,F,W),G.add(de)}),M=b.pop(),O!==null&&O.renderEnd(),G},this.compileAsync=function(A,F,j=null){let G=this.compile(A,F,j);return new Promise(W=>{function de(){if(G.forEach(function(we){let ve=Le.get(we).currentProgram;(ve===void 0||ve.isReady())&&G.delete(we)}),G.size===0){W(A);return}setTimeout(de,10)}ht.get("KHR_parallel_shader_compile")!==null?de():setTimeout(de,10)})};let su=null;function Ym(A){su&&su(A)}function Gd(){ds.stop()}function Wd(){ds.start()}let ds=new np;ds.setAnimationLoop(Ym),typeof self<"u"&&ds.setContext(self),this.setAnimationLoop=function(A){su=A,re.setAnimationLoop(A),A===null?ds.stop():ds.start()},re.addEventListener("sessionstart",Gd),re.addEventListener("sessionend",Wd),this.render=function(A,F){if(F!==void 0&&F.isCamera!==!0){Ue("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;O!==null&&O.renderStart(A,F);let j=re.enabled===!0&&re.isPresenting===!0,G=C!==null&&(X===null||j)&&C.begin(E,X);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),re.enabled===!0&&re.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(re.cameraAutoUpdate===!0&&re.updateCamera(F),F=re.getCamera()),A.isScene===!0&&A.onBeforeRender(E,A,F,X),M=Q.get(A,b.length),M.init(F),M.state.textureUnits=Be.getTextureUnits(),b.push(M),mt.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?Tt.setFromArrayCamera(F):Ve.setFromProjectionMatrix(mt,Un,F.reversedDepth),vn=this.localClippingEnabled,lt=ee.init(this.clippingPlanes,vn),T=oe.get(A,y.length),T.init(),y.push(T),this.info.render.frame++,re.enabled===!0&&re.isPresenting===!0){let we=E.xr.getDepthSensingMesh();we!==null&&ru(we,F,-1/0,E.sortObjects)}ru(A,F,0,E.sortObjects),T.finish(),O!==null&&O.updateLights(M.state.lightsArray),E.sortObjects===!0&&T.sort(ze,nt),cn=re.enabled===!1||re.isPresenting===!1||re.hasDepthSensing()===!1,cn&&Se.addToRenderList(T,A),this.info.autoReset===!0&&this.info.reset(),lt===!0&&ee.beginShadows();let W=M.state.shadowsArray;if(he.render(W,A,F),lt===!0&&ee.endShadows(),(G&&C.hasRenderPass())===!1){let we=T.opaque,fe=T.transmissive;if(M.setupLights(),F.isArrayCamera){let ve=F.cameras;if(fe.length>0)for(let Ie=0,Fe=ve.length;Ie<Fe;Ie++){let Je=ve[Ie];qd(we,fe,A,Je)}cn&&Se.render(A);for(let Ie=0,Fe=ve.length;Ie<Fe;Ie++){let Je=ve[Ie];Xd(T,A,Je,Je.viewport)}}else fe.length>0&&qd(we,fe,A,F),cn&&Se.render(A),Xd(T,A,F)}X!==null&&H===0&&(Be.updateMultisampleRenderTarget(X),Be.updateRenderTargetMipmap(X)),G&&C.end(E),A.isScene===!0&&A.onAfterRender(E,A,F),pe.resetDefaultState(),V=-1,Z=null,b.pop(),b.length>0?(M=b[b.length-1],Be.setTextureUnits(M.state.textureUnits),lt===!0&&ee.setGlobalState(E.clippingPlanes,M.state.camera)):M=null,y.pop(),y.length>0?T=y[y.length-1]:T=null,O!==null&&O.renderEnd()};function ru(A,F,j,G){if(A.visible===!1)return;if(A.layers.test(F.layers)){if(A.isGroup)j=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(F);else if(A.isLight)M.pushLight(A),A.castShadow&&M.pushShadow(A);else if(A.isSprite){let we=F.isArrayCamera?Tt:Ve;if(!A.frustumCulled||A.intersectsFrustum(we)){G&&kt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(mt);let fe=q.update(A),ve=A.material;ve.visible&&T.push(A,fe,ve,j,kt.z,null,F)}}else if(A.isMesh||A.isLine||A.isPoints){let we=F.isArrayCamera?Tt:Ve;if(!A.frustumCulled||A.intersectsFrustum(we)){let fe=q.update(A),ve=A.material;if(G&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),kt.copy(A.boundingSphere.center)):(fe.boundingSphere===null&&fe.computeBoundingSphere(),kt.copy(fe.boundingSphere.center)),kt.applyMatrix4(A.matrixWorld).applyMatrix4(mt)),Array.isArray(ve)){let Ie=fe.groups;for(let Fe=0,Je=Ie.length;Fe<Je;Fe++){let Ae=Ie[Fe],je=ve[Ae.materialIndex];je&&je.visible&&T.push(A,fe,je,j,kt.z,Ae,F)}}else ve.visible&&T.push(A,fe,ve,j,kt.z,null,F)}}}let de=A.children;for(let we=0,fe=de.length;we<fe;we++)ru(de[we],F,j,G)}function Xd(A,F,j,G){let{opaque:W,transmissive:de,transparent:we}=A;M.setupLightsView(j),lt===!0&&ee.setGlobalState(E.clippingPlanes,j),G&&ce.viewport(K.copy(G)),W.length>0&&ya(W,F,j),de.length>0&&ya(de,F,j),we.length>0&&ya(we,F,j),ce.buffers.depth.setTest(!0),ce.buffers.depth.setMask(!0),ce.buffers.color.setMask(!0),ce.setPolygonOffset(!1)}function qd(A,F,j,G){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[G.id]===void 0){let Ae=ht.has("EXT_color_buffer_half_float")||ht.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[G.id]=new pn(1,1,{generateMipmaps:!0,type:Ae?Qt:Sn,minFilter:jn,samples:Math.max(4,dt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ke.workingColorSpace})}let de=M.state.transmissionRenderTarget[G.id],we=G.viewport||K;de.setSize(we.z*E.transmissionResolutionScale,we.w*E.transmissionResolutionScale);let fe=E.getRenderTarget(),ve=E.getActiveCubeFace(),Ie=E.getActiveMipmapLevel();E.setRenderTarget(de),E.getClearColor(Y),ae=E.getClearAlpha(),ae<1&&E.setClearColor(16777215,.5),E.clear(),cn&&Se.render(j);let Fe=E.toneMapping;E.toneMapping=hi;let Je=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),M.setupLightsView(G),lt===!0&&ee.setGlobalState(E.clippingPlanes,G),ya(A,j,G),Be.updateMultisampleRenderTarget(de),Be.updateRenderTargetMipmap(de),ht.has("WEBGL_multisampled_render_to_texture")===!1){let Ae=!1;for(let je=0,Pt=F.length;je<Pt;je++){let gt=F[je],{object:ft,geometry:en,material:Te,group:dn}=gt;if(Te.side===Jt&&ft.layers.test(G.layers)){let it=Te.side;Te.side=_n,Te.needsUpdate=!0,Yd(ft,j,G,en,Te,dn),Te.side=it,Te.needsUpdate=!0,Ae=!0}}Ae===!0&&(Be.updateMultisampleRenderTarget(de),Be.updateRenderTargetMipmap(de))}E.setRenderTarget(fe,ve,Ie),E.setClearColor(Y,ae),Je!==void 0&&(G.viewport=Je),E.toneMapping=Fe}function ya(A,F,j){let G=F.isScene===!0?F.overrideMaterial:null;for(let W=0,de=A.length;W<de;W++){let we=A[W],{object:fe,geometry:ve,group:Ie}=we,Fe=we.material;Fe.allowOverride===!0&&G!==null&&(Fe=G),fe.layers.test(j.layers)&&Yd(fe,F,j,ve,Fe,Ie)}}function Yd(A,F,j,G,W,de){O!==null&&W.isNodeMaterial&&O.setObject(A,W),A.onBeforeRender(E,F,j,G,W,de),A.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),W.onBeforeRender(E,F,j,G,A,de),W.transparent===!0&&W.side===Jt&&W.forceSinglePass===!1?(W.side=_n,W.needsUpdate=!0,E.renderBufferDirect(j,F,G,W,A,de),W.side=ui,W.needsUpdate=!0,E.renderBufferDirect(j,F,G,W,A,de),W.side=Jt):E.renderBufferDirect(j,F,G,W,A,de),A.onAfterRender(E,F,j,G,W,de)}function Kd(A){let F=0;for(let j of A)j.texture!==null&&F++;return F}function oo(A,F,j){F.isScene!==!0&&(F=ln);let G=Le.get(A),W=M.state.lights,de=M.state.shadowsArray,we=W.state.version,fe=$.getParameters(A,W.state,de,F,j,M.state.lightProbeGridArray),ve=$.getProgramCacheKey(fe),Ie=G.programs;G.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?F.environment:null,G.fog=F.fog;let Fe=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;G.envMap=R.get(A.envMap||G.environment,Fe),G.envMapRotation=G.environment!==null&&A.envMap===null?F.environmentRotation:A.envMapRotation,Ie===void 0&&(A.addEventListener("dispose",qe),Ie=new Map,G.programs=Ie,G.programVariants=new Map);let Je=Ie.get(ve);if(Je!==void 0){if(G.currentProgram===Je&&G.lightsStateVersion===we)return jd(A,fe),Je}else fe.uniforms=$.getUniforms(A),O!==null&&A.isNodeMaterial&&O.build(A,j,fe),A.onBeforeCompile(fe,E),Je=$.acquireProgram(fe,ve),Ie.set(ve,Je),G.uniforms=fe.uniforms;let Ae=G.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Ae.clippingPlanes=ee.uniform),jd(A,fe),G.needsLights=Zm(A),G.lightsStateVersion=we,G.needsLights&&(Ae.ambientLightColor.value=W.state.ambient,Ae.sunLights.value=W.state.sun,Ae.sunLightShadows.value=W.state.sunShadow,Ae.directionalLights.value=W.state.directional,Ae.directionalLightShadows.value=W.state.directionalShadow,Ae.spotLights.value=W.state.spot,Ae.spotLightShadows.value=W.state.spotShadow,Ae.rectAreaLights.value=W.state.rectArea,Ae.ltc_1.value=W.state.rectAreaLTC1,Ae.ltc_2.value=W.state.rectAreaLTC2,Ae.pointLights.value=W.state.point,Ae.pointLightShadows.value=W.state.pointShadow,Ae.hemisphereLights.value=W.state.hemi,Ae.sunShadowMatrix.value=W.state.sunShadowMatrix,Ae.sunShadowCascade.value=W.state.sunShadowCascade,Ae.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Ae.spotLightMatrix.value=W.state.spotLightMatrix,Ae.spotLightMap.value=W.state.spotLightMap,Ae.pointShadowMatrix.value=W.state.pointShadowMatrix),G.numLightProbeGrids=Kd(M.state.lightProbeGridArray),G.currentProgram=Je,G.uniformsList=null,Je}function Km(A,F,j,G,W){let de=Le.get(A),we=de.currentProgram.id+","+G+","+W,fe=de.programVariants.get(we);return fe===void 0?(fe=oo(A,F,j),de.programVariants.set(we,fe)):(de.currentProgram=fe,de.uniformsList=null,de.outputColorSpace=G,de.toneMapping=W),fe}function $d(A){if(A.uniformsList===null){let F=A.currentProgram.getUniforms();A.uniformsList=Yr.seqWithValue(F.seq,A.uniforms)}return A.uniformsList}function jd(A,F){let j=Le.get(A);j.outputColorSpace=F.outputColorSpace,j.batching=F.batching,j.batchingColor=F.batchingColor,j.instancing=F.instancing,j.instancingColor=F.instancingColor,j.instancingMorph=F.instancingMorph,j.skinning=F.skinning,j.morphTargets=F.morphTargets,j.morphNormals=F.morphNormals,j.morphColors=F.morphColors,j.morphTargetsCount=F.morphTargetsCount,j.numClippingPlanes=F.numClippingPlanes,j.numIntersection=F.numClipIntersection,j.vertexAlphas=F.vertexAlphas,j.vertexTangents=F.vertexTangents,j.toneMapping=F.toneMapping}function $m(A,F,j,G,W){F.isScene!==!0&&(F=ln),Be.resetTextureUnits();let de=F.fog,we=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?F.environment:null,fe=X===null?E.outputColorSpace:X.isXRRenderTarget===!0?X.texture.colorSpace:Ke.workingColorSpace,ve=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,Ie=R.get(G.envMap||we,ve),Fe=G.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,Je=!!j.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Ae=!!j.morphAttributes.position,je=!!j.morphAttributes.normal,Pt=!!j.morphAttributes.color,gt=hi;G.toneMapped&&(X===null||X.isXRRenderTarget===!0)&&(gt=E.toneMapping);let ft=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,en=ft!==void 0?ft.length:0,Te=Le.get(G),dn=M.state.lights;if(lt===!0&&(vn===!0||A!==Z)){let xt=A===Z&&G.id===V;ee.setState(G,A,xt)}let it=!1,fs=!1;G.version===Te.__version?Te.needsLights&&Te.lightsStateVersion!==dn.state.version||W.isBatchedMesh&&Te.batching===!1||!W.isBatchedMesh&&Te.batching===!0||W.isBatchedMesh&&Te.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&Te.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&Te.instancing===!1||!W.isInstancedMesh&&Te.instancing===!0||W.isSkinnedMesh&&Te.skinning===!1||!W.isSkinnedMesh&&Te.skinning===!0||W.isInstancedMesh&&Te.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&Te.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&Te.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&Te.instancingMorph===!1&&W.morphTexture!==null||Te.envMap!==Ie||G.fog===!0&&Te.fog!==de||Te.numClippingPlanes!==void 0&&(Te.numClippingPlanes!==ee.numPlanes||Te.numIntersection!==ee.numIntersection)||Te.vertexAlphas!==Fe||Te.vertexTangents!==Je||Te.morphTargets!==Ae||Te.morphNormals!==je||Te.morphColors!==Pt||Te.morphTargetsCount!==en||Te.numLightProbeGrids!==Kd(M.state.lightProbeGridArray)?it=!0:(Te.outputColorSpace!==fe||Te.toneMapping!==gt)&&(fs=!0):(it=!0,Te.__version=G.version);let tn=Te.currentProgram;(it===!0||fs===!0)&&(tn=fs===!0?Km(G,F,W,fe,gt):oo(G,F,W),O&&G.isNodeMaterial&&O.onUpdateProgram(G,tn,Te));let xa=!1,Xi=!1,ps=!1,Qe=tn.getUniforms(),Yt=Te.uniforms;if(ce.useProgram(tn.program)&&(xa=!0,Xi=!0,ps=!0),G.id!==V&&(V=G.id,Xi=!0),xa||Z!==A){ce.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Qe.setValue(k,"projectionMatrix",A.projectionMatrix),Qe.setValue(k,"viewMatrix",A.matrixWorldInverse);let zt=Qe.map.cameraPosition;zt!==void 0&&zt.setValue(k,An.setFromMatrixPosition(A.matrixWorld)),dt.logarithmicDepthBuffer&&Qe.setValue(k,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&Qe.setValue(k,"isOrthographic",A.isOrthographicCamera===!0),Z!==A&&(Z=A,Xi=!0,ps=!0)}if(Te.needsLights&&(dn.state.sunShadowMap.length>0&&Qe.setValue(k,"sunShadowMap",dn.state.sunShadowMap,Be),dn.state.directionalShadowMap.length>0&&Qe.setValue(k,"directionalShadowMap",dn.state.directionalShadowMap,Be),dn.state.spotShadowMap.length>0&&Qe.setValue(k,"spotShadowMap",dn.state.spotShadowMap,Be),dn.state.pointShadowMap.length>0&&Qe.setValue(k,"pointShadowMap",dn.state.pointShadowMap,Be)),W.isSkinnedMesh){Qe.setOptional(k,W,"bindMatrix"),Qe.setOptional(k,W,"bindMatrixInverse");let xt=W.skeleton;xt&&(xt.boneTexture===null&&xt.computeBoneTexture(),Qe.setValue(k,"boneTexture",xt.boneTexture,Be))}W.isBatchedMesh&&(Qe.setOptional(k,W,"batchingTexture"),Qe.setValue(k,"batchingTexture",W._matricesTexture,Be),Qe.setOptional(k,W,"batchingIdTexture"),Qe.setValue(k,"batchingIdTexture",W._indirectTexture,Be),Qe.setOptional(k,W,"batchingColorTexture"),W._colorsTexture!==null&&Qe.setValue(k,"batchingColorTexture",W._colorsTexture,Be));let Gn=j.morphAttributes;if((Gn.position!==void 0||Gn.normal!==void 0||Gn.color!==void 0)&&U.update(W,j,tn),(Xi||Te.receiveShadow!==W.receiveShadow)&&(Te.receiveShadow=W.receiveShadow,Qe.setValue(k,"receiveShadow",W.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&F.environment!==null&&(Yt.envMapIntensity.value=F.environmentIntensity),Yt.dfgLUT!==void 0&&(Yt.dfgLUT.value=Yv()),Xi){if(Qe.setValue(k,"toneMappingExposure",E.toneMappingExposure),Te.needsLights&&jm(Yt,ps),de&&G.fog===!0&&ne.refreshFogUniforms(Yt,de),ne.refreshMaterialUniforms(Yt,G,ue,J,M.state.transmissionRenderTarget[A.id]),Te.needsLights&&Te.numLightProbeGrids>0){let xt=w,zt=0;for(let ti of M.state.lightProbeGridArray)ti.texture!==null&&(xt.textures[zt]=ti.texture,xt.min[zt]=ti.boundingBox.min,xt.max[zt]=ti.boundingBox.max,xt.resolution[zt]=ti.resolution,xt.intensity[zt]=ti.intensity,zt++);for(let ti in xt)xt[ti].length=zt;Yt.probesSH.value=xt.textures,Yt.probesMin.value=xt.min,Yt.probesMax.value=xt.max,Yt.probesResolution.value=xt.resolution,Yt.probesIntensity.value=xt.intensity}Yr.upload(k,$d(Te),Yt,Be)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Yr.upload(k,$d(Te),Yt,Be),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&Qe.setValue(k,"center",W.center),Qe.setValue(k,"modelViewMatrix",W.modelViewMatrix),Qe.setValue(k,"normalMatrix",W.normalMatrix),Qe.setValue(k,"modelMatrix",W.matrixWorld),G.uniformsGroups!==void 0){let xt=G.uniformsGroups;for(let zt=0,ti=xt.length;zt<ti;zt++){let Jd=xt[zt];ge.update(Jd,tn),ge.bind(Jd,tn)}}return tn}function jm(A,F){A.ambientLightColor.needsUpdate=F,A.sunLights.needsUpdate=F,A.sunLightShadows.needsUpdate=F,A.directionalLights.needsUpdate=F,A.directionalLightShadows.needsUpdate=F,A.pointLights.needsUpdate=F,A.pointLightShadows.needsUpdate=F,A.spotLights.needsUpdate=F,A.spotLightShadows.needsUpdate=F,A.rectAreaLights.needsUpdate=F,A.hemisphereLights.needsUpdate=F}function Zm(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return z},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return X},this.setRenderTargetTextures=function(A,F,j){let G=Le.get(A);G.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),Le.get(A.texture).__webglTexture=F,Le.get(A.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:j,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,F){let j=Le.get(A);j.__webglFramebuffer=F,j.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(A,F=0,j=0){X=A,z=F,H=j;let G=null,W=!1,de=!1;if(A){let fe=Le.get(A);if(fe.__useDefaultFramebuffer!==void 0){ce.bindFramebuffer(k.FRAMEBUFFER,fe.__webglFramebuffer),K.copy(A.viewport),ie.copy(A.scissor),me=A.scissorTest,ce.viewport(K),ce.scissor(ie),ce.setScissorTest(me),V=-1;return}else if(fe.__webglFramebuffer===void 0)Be.setupRenderTarget(A);else if(fe.__hasExternalTextures)Be.rebindTextures(A,Le.get(A.texture).__webglTexture,Le.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let Fe=A.depthTexture;if(fe.__boundDepthTexture!==Fe){if(Fe!==null&&Le.has(Fe)&&(A.width!==Fe.image.width||A.height!==Fe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Be.setupDepthRenderbuffer(A)}}let ve=A.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(de=!0);let Ie=Le.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Ie[F])?G=Ie[F][j]:G=Ie[F],W=!0):A.samples>0&&Be.useMultisampledRTT(A)===!1?G=Le.get(A).__webglMultisampledFramebuffer:Array.isArray(Ie)?G=Ie[j]:G=Ie,K.copy(A.viewport),ie.copy(A.scissor),me=A.scissorTest}else K.copy(Ne).multiplyScalar(ue).round(),ie.copy(Ye).multiplyScalar(ue).round(),me=ut;if(j!==0&&(G=N),ce.bindFramebuffer(k.FRAMEBUFFER,G)&&ce.drawBuffers(A,G),ce.viewport(K),ce.scissor(ie),ce.setScissorTest(me),W){let fe=Le.get(A.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+F,fe.__webglTexture,j)}else if(de){let fe=F;for(let ve=0;ve<A.textures.length;ve++){let Ie=Le.get(A.textures[ve]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+ve,Ie.__webglTexture,j,fe)}}else if(A!==null&&j!==0){let fe=Le.get(A.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,fe.__webglTexture,j)}V=-1};function Zd(A){let F=Le.get(A);return(F.__readFormat!==A.format||F.__readType!==A.type)&&(F.__readFormat=A.format,F.__readType=A.type,F.__formatReadable=dt.textureFormatReadable(A.format),F.__typeReadable=dt.textureTypeReadable(A.type)),F}this.readRenderTargetPixels=function(A,F,j,G,W,de,we,fe=0){if(!(A&&A.isWebGLRenderTarget)){Ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Le.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&we!==void 0&&(ve=ve[we]),Array.isArray(ve)&&(ve=ve[0]),ve){let Ie=ce.getBoundFramebuffer(k.READ_FRAMEBUFFER);ce.bindFramebuffer(k.READ_FRAMEBUFFER,ve);try{let Fe=A.textures[fe],Je=Fe.format,Ae=Fe.type;A.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+fe);let je=Zd(Fe);if(je.__formatReadable===!1){Ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(je.__typeReadable===!1){Ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=A.width-G&&j>=0&&j<=A.height-W&&k.readPixels(F,j,G,W,le.convert(Je),le.convert(Ae),de)}finally{ce.bindFramebuffer(k.READ_FRAMEBUFFER,Ie)}}},this.readRenderTargetPixelsAsync=async function(A,F,j,G,W,de,we,fe=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Le.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&we!==void 0&&(ve=ve[we]),Array.isArray(ve)&&(ve=ve[0]),ve)if(F>=0&&F<=A.width-G&&j>=0&&j<=A.height-W){let Ie=ce.getBoundFramebuffer(k.READ_FRAMEBUFFER);ce.bindFramebuffer(k.READ_FRAMEBUFFER,ve);let Fe=A.textures[fe],Je=Fe.format,Ae=Fe.type;A.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+fe);let je=Zd(Fe);if(je.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(je.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Pt=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,Pt),k.bufferData(k.PIXEL_PACK_BUFFER,de.byteLength,k.STREAM_READ),k.readPixels(F,j,G,W,le.convert(Je),le.convert(Ae),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),ce.bindFramebuffer(k.READ_FRAMEBUFFER,Ie);let gt=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await C0(k,gt,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,Pt),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,de),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(Pt),k.deleteSync(gt),de}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,F=null,j=0){let G=Math.pow(2,-j),W=Math.floor(A.image.width*G),de=Math.floor(A.image.height*G),we=F!==null?F.x:0,fe=F!==null?F.y:0;Be.setTexture2D(A,0),ce.activeTexture(k.TEXTURE0),k.copyTexSubImage2D(k.TEXTURE_2D,j,0,0,we,fe,W,de),ce.unbindTexture()},this.copyTextureToTexture=function(A,F,j=null,G=null,W=0,de=0){let we,fe,ve,Ie,Fe,Je,Ae,je,Pt,gt=A.isCompressedTexture?A.mipmaps[de]:A.image;if(j!==null)we=j.max.x-j.min.x,fe=j.max.y-j.min.y,ve=j.isBox3?j.max.z-j.min.z:1,Ie=j.min.x,Fe=j.min.y,Je=j.isBox3?j.min.z:0;else{let Qe=Math.pow(2,-W);we=Math.floor(A.width*Qe),fe=Math.floor(A.height*Qe),A.isDataArrayTexture?ve=gt.depth:A.isData3DTexture?ve=Math.floor(gt.depth*Qe):ve=1,Ie=0,Fe=0,Je=0}G!==null?(Ae=G.x,je=G.y,Pt=G.z):(Ae=0,je=0,Pt=0);let ft=le.convert(F.format),en=le.convert(F.type),Te;F.isData3DTexture?(Be.setTexture3D(F,0),Te=k.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Be.setTexture2DArray(F,0),Te=k.TEXTURE_2D_ARRAY):(Be.setTexture2D(F,0),Te=k.TEXTURE_2D),ce.activeTexture(k.TEXTURE0),ce.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,F.flipY),ce.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),ce.pixelStorei(k.UNPACK_ALIGNMENT,F.unpackAlignment);let dn=ce.getParameter(k.UNPACK_ROW_LENGTH),it=ce.getParameter(k.UNPACK_IMAGE_HEIGHT),fs=ce.getParameter(k.UNPACK_SKIP_PIXELS),tn=ce.getParameter(k.UNPACK_SKIP_ROWS),xa=ce.getParameter(k.UNPACK_SKIP_IMAGES);ce.pixelStorei(k.UNPACK_ROW_LENGTH,gt.width),ce.pixelStorei(k.UNPACK_IMAGE_HEIGHT,gt.height),ce.pixelStorei(k.UNPACK_SKIP_PIXELS,Ie),ce.pixelStorei(k.UNPACK_SKIP_ROWS,Fe),ce.pixelStorei(k.UNPACK_SKIP_IMAGES,Je);let Xi=A.isDataArrayTexture||A.isData3DTexture,ps=F.isDataArrayTexture||F.isData3DTexture;if(A.isDepthTexture){let Qe=Le.get(A),Yt=Le.get(F),Gn=Le.get(Qe.__renderTarget),xt=Le.get(Yt.__renderTarget);ce.bindFramebuffer(k.READ_FRAMEBUFFER,Gn.__webglFramebuffer),ce.bindFramebuffer(k.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let zt=0;zt<ve;zt++)Xi&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Le.get(A).__webglTexture,W,Je+zt),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Le.get(F).__webglTexture,de,Pt+zt)),k.blitFramebuffer(Ie,Fe,Ie+we,Fe+fe,Ae,je,Ae+we,je+fe,k.DEPTH_BUFFER_BIT,k.NEAREST);ce.bindFramebuffer(k.READ_FRAMEBUFFER,null),ce.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(W!==0||A.isRenderTargetTexture||Le.has(A)){let Qe=Le.get(A),Yt=Le.get(F);ce.bindFramebuffer(k.READ_FRAMEBUFFER,L),ce.bindFramebuffer(k.DRAW_FRAMEBUFFER,B);for(let Gn=0;Gn<ve;Gn++)Xi?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Qe.__webglTexture,W,Je+Gn):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Qe.__webglTexture,W),ps?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Yt.__webglTexture,de,Pt+Gn):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Yt.__webglTexture,de),W!==0?k.blitFramebuffer(Ie,Fe,Ie+we,Fe+fe,Ae,je,Ae+we,je+fe,k.COLOR_BUFFER_BIT,k.NEAREST):ps?k.copyTexSubImage3D(Te,de,Ae,je,Pt+Gn,Ie,Fe,we,fe):k.copyTexSubImage2D(Te,de,Ae,je,Ie,Fe,we,fe);ce.bindFramebuffer(k.READ_FRAMEBUFFER,null),ce.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else ps?A.isDataTexture||A.isData3DTexture?k.texSubImage3D(Te,de,Ae,je,Pt,we,fe,ve,ft,en,gt.data):F.isCompressedArrayTexture?k.compressedTexSubImage3D(Te,de,Ae,je,Pt,gt.width,gt.height,ve,ft,gt.data):k.texSubImage3D(Te,de,Ae,je,Pt,we,fe,ve,ft,en,gt):A.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,de,Ae,je,we,fe,ft,en,gt.data):A.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,de,Ae,je,gt.width,gt.height,ft,gt.data):k.texSubImage2D(k.TEXTURE_2D,de,Ae,je,we,fe,ft,en,gt);ce.pixelStorei(k.UNPACK_ROW_LENGTH,dn),ce.pixelStorei(k.UNPACK_IMAGE_HEIGHT,it),ce.pixelStorei(k.UNPACK_SKIP_PIXELS,fs),ce.pixelStorei(k.UNPACK_SKIP_ROWS,tn),ce.pixelStorei(k.UNPACK_SKIP_IMAGES,xa),de===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&k.generateMipmap(Te),ce.unbindTexture()},this.initRenderTarget=function(A){Le.get(A).__webglFramebuffer===void 0&&Be.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Be.setTextureCube(A,0):A.isData3DTexture?Be.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Be.setTexture2DArray(A,0):Be.setTexture2D(A,0),ce.unbindTexture()},this.resetState=function(){z=0,H=0,X=null,ce.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Un}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ke._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ke._getUnpackColorSpace()}};var Kv=new Float64Array(1),wA=new Int32Array(Kv.buffer);function Dh(i,e){if(e===oh)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===qr||e===na){let t=i.getIndex();if(t===null){let r=[],o=i.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===qr)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function Zr(i){let e=new Map,t=new Map,n=i.clone();return fp(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,o=e.get(s),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function fp(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)fp(i.children[n],e.children[n],t)}var bc=class extends $n{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Vh(t)}),this.register(function(t){return new Gh(t)}),this.register(function(t){return new Wh(t)}),this.register(function(t){return new Qh(t)}),this.register(function(t){return new ed(t)}),this.register(function(t){return new td(t)}),this.register(function(t){return new qh(t)}),this.register(function(t){return new Yh(t)}),this.register(function(t){return new Kh(t)}),this.register(function(t){return new $h(t)}),this.register(function(t){return new Hh(t)}),this.register(function(t){return new jh(t)}),this.register(function(t){return new Xh(t)}),this.register(function(t){return new Jh(t)}),this.register(function(t){return new Zh(t)}),this.register(function(t){return new kh(t)}),this.register(function(t){return new Mc(t,$e.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Mc(t,$e.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new nd(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=Fi.extractUrlBase(e);o=Fi.resolveURL(c,this.path)}else o=Fi.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Ps(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(u){t(u),r.manager.itemEnd(e)},a)}catch(u){a(u)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===yp){try{o[$e.KHR_BINARY_GLTF]=new id(e)}catch(h){s&&s(h);return}r=JSON.parse(o[$e.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new ud(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let h=this.pluginCallbacks[u](c);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[h.name]=h,o[h.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){let h=r.extensionsUsed[u],d=r.extensionsRequired||[];switch(h){case $e.KHR_MATERIALS_UNLIT:o[h]=new zh;break;case $e.KHR_DRACO_MESH_COMPRESSION:o[h]=new sd(r,this.dracoLoader);break;case $e.KHR_TEXTURE_TRANSFORM:o[h]=new rd;break;case $e.KHR_MESH_QUANTIZATION:o[h]=new od;break;default:d.indexOf(h)>=0&&a[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function $v(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function Et(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var $e={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},kh=class{constructor(e){this.parser=e,this.name=$e.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,u=new Me(16777215);l.color!==void 0&&u.setRGB(l.color[0],l.color[1],l.color[2],Zt);let h=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new es(u),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Vo(u),c.distance=h;break;case"spot":c=new Ns(u),c.distance=h,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),gi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}},zh=class{constructor(){this.name=$e.KHR_MATERIALS_UNLIT}getMaterialType(){return Kt}extendParams(e,t,n){let s=[];e.color=new Me(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],Zt),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,At))}return Promise.all(s)}},Hh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},Vh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Et(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new ye(r,r)}return Promise.all(s)}},Gh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Et(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(s)}},Wh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Et(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},Xh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Et(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},qh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_SHEEN}getMaterialType(e){return Et(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new Me(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],Zt)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,At)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},Yh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Et(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},Kh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_VOLUME}getMaterialType(e){return Et(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new Me().setRGB(r[0],r[1],r[2],Zt),Promise.all(s)}},$h=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_IOR}getMaterialType(e){return Et(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},jh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Et(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new Me().setRGB(r[0],r[1],r[2],Zt),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,At)),Promise.all(s)}},Zh=class{constructor(e){this.parser=e,this.name=$e.EXT_MATERIALS_BUMP}getMaterialType(e){return Et(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},Jh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Et(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=Et(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},Qh=class{constructor(e){this.parser=e,this.name=$e.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},ed=class{constructor(e){this.parser=e,this.name=$e.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},td=class{constructor(e){this.parser=e,this.name=$e.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},Mc=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=s.byteOffset||0,c=s.byteLength||0,u=s.count,h=s.byteStride,d=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(u,h,d,s.mode,s.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(u*h);return o.decodeGltfBuffer(new Uint8Array(f),u,h,d,s.mode,s.filter),f})})}else return null}},nd=class{constructor(e){this.name=$e.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let c of s.primitives)if(c.mode!==kn.TRIANGLES&&c.mode!==kn.TRIANGLE_STRIP&&c.mode!==kn.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(u=>(l[c]=u,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let u=c.pop(),h=u.isGroup?u.children:[u],d=c[0].count,f=[];for(let p of h){let _=new Pe,m=new D,g=new Ze,v=new D(1,1,1),S=new ai(p.geometry,p.material,d);for(let T=0;T<d;T++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,T),l.ROTATION&&g.fromBufferAttribute(l.ROTATION,T),l.SCALE&&v.fromBufferAttribute(l.SCALE,T),S.setMatrixAt(T,_.compose(m,g,v));let w=null;for(let T in l)if(T==="_COLOR_0"){let M=l[T];S.instanceColor=new Li(M.array,M.itemSize,M.normalized)}else if(T!=="TRANSLATION"&&T!=="ROTATION"&&T!=="SCALE"){if(w===null){let y=S.geometry;w=new yt,w.name=y.name;for(let b in y.attributes)w.setAttribute(b,y.attributes[b]);for(let b in y.morphAttributes)w.morphAttributes[b]=y.morphAttributes[b];y.index!==null&&w.setIndex(y.index),w.morphTargetsRelative=y.morphTargetsRelative;for(let b of y.groups)w.addGroup(b.start,b.count,b.materialIndex);y.boundingBox!==null&&(w.boundingBox=y.boundingBox.clone()),y.boundingSphere!==null&&(w.boundingSphere=y.boundingSphere.clone()),w.drawRange.start=y.drawRange.start,w.drawRange.count=y.drawRange.count,w.userData=Object.assign({},y.userData),S.geometry=w}let M=l[T];w.setAttribute(T,new Li(M.array,M.itemSize,M.normalized))}Lt.prototype.copy.call(S,p),this.parser.assignFinalMaterial(S),f.push(S)}return u.isGroup?(u.clear(),u.add(...f),u):f[0]}))}},yp="glTF",la=12,pp={JSON:1313821514,BIN:5130562},id=class{constructor(e){this.name=$e.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,la),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==yp)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-la,r=new DataView(e,la),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===pp.JSON){let c=new Uint8Array(e,la+o,a);this.content=n.decode(c)}else if(l===pp.BIN){let c=la+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},sd=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=$e.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let u in o){let h=ld[u]||u.toLowerCase();a[h]=o[u]}for(let u in e.attributes){let h=ld[u]||u.toLowerCase();if(o[u]!==void 0){let d=n.accessors[e.attributes[u]],f=Jr[d.componentType];c[h]=f.name,l[h]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(u){return new Promise(function(h,d){s.decodeDracoFile(u,function(f){for(let p in f.attributes){let _=f.attributes[p],m=l[p];m!==void 0&&(_.normalized=m)}h(f)},a,c,Zt,d)})})}},rd=class{constructor(){this.name=$e.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},od=class{constructor(){this.name=$e.KHR_MESH_QUANTIZATION}},Sc=class extends ci{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,u=s-t,h=(n-t)/u,d=h*h,f=d*h,p=e*c,_=p-c,m=-2*f+3*d,g=f-d,v=1-m,S=g-d+h;for(let w=0;w!==a;w++){let T=o[_+w+a],M=o[_+w+l]*u,y=o[p+w+a],b=o[p+w]*u;r[w]=v*T+S*M+m*y+g*b}return r}},jv=new Ze,ad=class extends Sc{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return jv.fromArray(r).normalize().toArray(r),r}},kn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Jr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},mp={9728:_t,9729:vt,9984:Wr,9985:El,9986:$o,9987:jn},gp={33071:bn,33648:Mr,10497:ri},Oh={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},ld={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},os={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Zv={CUBICSPLINE:void 0,LINEAR:Ss,STEP:Ms},Bh={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Jv(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new St({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:ui})),i.DefaultMaterial}function zs(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function gi(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Qv(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,u=e.length;c<u;c++){let h=e[c];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(s=!0),h.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],l=[];for(let c=0,u=e.length;c<u;c++){let h=e[c];if(n){let d=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):i.attributes.position;o.push(d)}if(s){let d=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):i.attributes.normal;a.push(d)}if(r){let d=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):i.attributes.color;l.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let u=c[0],h=c[1],d=c[2];return n&&(i.morphAttributes.position=u),s&&(i.morphAttributes.normal=h),r&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function eb(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function tb(i){let e,t=i.extensions&&i.extensions[$e.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Fh(t.attributes):e=i.indices+":"+Fh(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+Fh(i.targets[n]);return e}function Fh(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function cd(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function nb(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var ib=new Pe,ud=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new $v,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?(this.textureLoader=new Ls(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Go(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Ps(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return zs(r,a,s),gi(a,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,u]of o.children.entries())r(u,a.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[$e.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(Fi.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=Oh[s.type],a=Jr[s.componentType],l=s.normalized===!0,c=new a(s.count*o);return Promise.resolve(new et(c,o,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=Oh[s.type],c=Jr[s.componentType],u=c.BYTES_PER_ELEMENT,h=u*l,d=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,p=s.normalized===!0,_,m;if(f&&f!==h){let g=Math.floor(d/f),v="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+g+":"+s.count,S=t.cache.get(v);S||(_=new c(a,g*f,s.count*f/u),S=new Ts(_,f/u),t.cache.add(v,S)),m=new Zi(S,l,d%f/u,p)}else a===null?_=new c(s.count*l):_=new c(a,d,s.count*l),m=new et(_,l,p);if(s.sparse!==void 0){let g=Oh.SCALAR,v=Jr[s.sparse.indices.componentType],S=s.sparse.indices.byteOffset||0,w=s.sparse.values.byteOffset||0,T=new v(o[1],S,s.sparse.count*g),M=new c(o[2],w,s.sparse.count*l);a!==null&&(m=new et(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let y=0,b=T.length;y<b;y++){let C=T[y];if(m.setX(C,M[y*l]),l>=2&&m.setY(C,M[y*l+1]),l>=3&&m.setZ(C,M[y*l+2]),l>=4&&m.setW(C,M[y*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=p}return m})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=o.name||a.name||"",u.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(u.name=a.uri);let d=(r.samplers||{})[o.sampler]||{};return u.magFilter=mp[d.magFilter]||vt,u.minFilter=mp[d.minFilter]||jn,u.wrapS=gp[d.wrapS]||ri,u.wrapT=gp[d.wrapT]||ri,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==_t&&u.minFilter!==vt,s.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let o=s.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1,u;if(t.isKTX2Loader===!0&&o.bufferView!==void 0)u=n.getDependency("bufferView",o.bufferView).then(function(d){return new Promise(function(f,p){t.parse(d,f,p)})});else{if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(d){c=!0;let f=new Blob([d],{type:o.mimeType});return l=a.createObjectURL(f),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");u=Promise.resolve(l).then(function(d){return new Promise(function(f,p){let _=f;t.isImageBitmapLoader===!0&&(_=function(m){let g=new Gt(m);g.needsUpdate=!0,f(g)}),t.load(Fi.resolveURL(d,r.path),_,void 0,p)})})}let h=u.then(function(d){return c===!0&&a.revokeObjectURL(l),gi(d,o),d.userData.mimeType=o.mimeType||nb(o.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),d});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[$e.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[$e.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[$e.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Ur,on.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Nr,on.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return St}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},l=r.extensions||{},c=[];if(l[$e.KHR_MATERIALS_UNLIT]){let h=s[$e.KHR_MATERIALS_UNLIT];o=h.getMaterialType(),c.push(h.extendParams(a,r,t))}else{let h=r.pbrMetallicRoughness||{};if(a.color=new Me(1,1,1),a.opacity=1,Array.isArray(h.baseColorFactor)){let d=h.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],Zt),a.opacity=d[3]}h.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",h.baseColorTexture,At)),a.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,a.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",h.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",h.metallicRoughnessTexture))),o=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=Jt);let u=r.alphaMode||Bh.OPAQUE;if(u===Bh.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,u===Bh.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==Kt&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new ye(1,1),r.normalTexture.scale!==void 0)){let h=r.normalTexture.scale;a.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&o!==Kt&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==Kt){let h=r.emissiveFactor;a.emissive=new Me().setRGB(h[0],h[1],h[2],Zt)}return r.emissiveTexture!==void 0&&o!==Kt&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,At)),Promise.all(c).then(function(){let h=new o(a);return r.name&&(h.name=r.name),gi(h,r),t.associations.set(h,{materials:e}),r.extensions&&zs(s,h,r),h})}createUniqueName(e){let t=ct.sanitizeNodeName(e||"");if(this.nodeNamesUsed.has(t)){let n=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,n),t+"_"+n}else return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[$e.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return _p(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],u=tb(c),h=s[u];if(h)o.push(h.promise);else{let d;c.extensions&&c.extensions[$e.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=_p(new yt,c,t),c.mode===kn.TRIANGLE_STRIP?d=d.then(f=>Dh(f,na)):c.mode===kn.TRIANGLE_FAN&&(d=d.then(f=>Dh(f,qr))),s[u]={primitive:c,promise:d},o.push(d)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let u=o[l].material===void 0?Jv(this.cache):this.getDependency("material",o[l].material);a.push(u)}return a.push(t.loadGeometries(o)),Promise.all(a).then(async function(l){let c=l.slice(0,l.length-1),u=l[l.length-1],h=[];for(let f=0,p=u.length;f<p;f++){let _=u[f],m=o[f],g,v=c[f];if(m.mode===kn.TRIANGLES||m.mode===kn.TRIANGLE_STRIP||m.mode===kn.TRIANGLE_FAN||m.mode===void 0){let S=r.isSkinnedMesh===!0,w=_.hasAttribute("skinIndex")&&_.hasAttribute("skinWeight");S&&w===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=S&&w?new As(_,v):new Mt(_,v),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(m.mode===kn.LINES)g=new Po(_,v);else if(m.mode===kn.LINE_STRIP)g=new Es(_,v);else if(m.mode===kn.LINE_LOOP)g=new Lo(_,v);else if(m.mode===kn.POINTS)g=new No(_,v);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(g.geometry.morphAttributes).length>0&&eb(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),gi(g,r),m.extensions&&zs(s,g,m),t.assignFinalMaterial(g),h.push(g)}for(let f=0,p=h.length;f<p;f++)t.associations.set(h[f],{meshes:e,primitives:f});if(h.length===1)return r.extensions&&zs(s,h[0],r),h[0];let d=new Vt;r.extensions&&zs(s,d,r),t.associations.set(d,{meshes:e});for(let f=0,p=h.length;f<p;f++)d.add(h[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Ht(wt.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Bi(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),gi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],l=[];for(let c=0,u=o.length;c<u;c++){let h=o[c];if(h){a.push(h);let d=new Pe;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Io(a,l)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],l=[],c=[],u=[];for(let h=0,d=s.channels.length;h<d;h++){let f=s.channels[h],p=s.samplers[f.sampler],_=f.target,m=_.node,g=s.parameters!==void 0?s.parameters[p.input]:p.input,v=s.parameters!==void 0?s.parameters[p.output]:p.output;_.node!==void 0&&(o.push(this.getDependency("node",m)),a.push(this.getDependency("accessor",g)),l.push(this.getDependency("accessor",v)),c.push(p),u.push(_))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(u)]).then(function(h){let d=h[0],f=h[1],p=h[2],_=h[3],m=h[4],g=[];for(let S=0,w=d.length;S<w;S++){let T=d[S],M=f[S],y=p[S],b=_[S],C=m[S];if(T===void 0)continue;T.updateMatrix&&T.updateMatrix();let E=n._createAnimationTracks(T,M,y,b,C);if(E)for(let P=0;P<E.length;P++)g.push(E[P])}let v=new Is(r,void 0,g);return gi(v,s),v})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=s.weights.length;l<c;l++)a.morphTargetInfluences[l]=s.weights[l]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let c=0,u=a.length;c<u;c++)o.push(n.getDependency("node",a[c]));let l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let u=c[0],h=c[1],d=c[2];d!==null&&u.traverse(function(f){f.isSkinnedMesh&&f.bind(d,ib)});for(let f=0,p=h.length;f<p;f++)u.add(h[f]);if(u.userData.pivot!==void 0&&h.length>0){let f=u.userData.pivot,p=h[0];u.pivot=new D().fromArray(f),u.position.x-=f[0],u.position.y-=f[1],u.position.z-=f[2],p.position.set(0,0,0),delete u.userData.pivot}return u})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let u;if(r.isBone===!0?u=new Lr:c.length>1?u=new Vt:c.length===1?u=c[0]:u=new Lt,u!==c[0])for(let h=0,d=c.length;h<d;h++)u.add(c[h]);if(r.name&&(u.userData.name=r.name,u.name=o),gi(u,r),r.extensions&&zs(n,u,r),r.matrix!==void 0){let h=new Pe;h.fromArray(r.matrix),u.applyMatrix4(h)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);if(!s.associations.has(u))s.associations.set(u,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let h=s.associations.get(u);s.associations.set(u,{...h})}return s.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new Vt;n.name&&(r.name=s.createUniqueName(n.name)),gi(r,n),n.extensions&&zs(t,r,n);let o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(s.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let u=0,h=l.length;u<h;u++){let d=l[u];d.parent!==null?r.add(Zr(d)):r.add(d)}let c=u=>{let h=new Map;for(let[d,f]of s.associations)(d instanceof on||d instanceof Gt)&&h.set(d,f);return u.traverse(d=>{let f=s.associations.get(d);f!=null&&h.set(d,f)}),h};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}os[r.path]===os.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(a);let u;switch(os[r.path]){case os.weights:u=Ui;break;case os.rotation:u=Di;break;case os.translation:case os.scale:u=Qi;break;default:switch(n.itemSize){case 1:u=Ui;break;case 2:case 3:default:u=Qi;break}break}let h=s.interpolation!==void 0?Zv[s.interpolation]:Ss,d=this._getArrayFromAccessor(n);for(let f=0,p=l.length;f<p;f++){let _=new u(l[f]+"."+os[r.path],t.array,d,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(_),o.push(_)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=cd(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Di?ad:Sc;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function sb(i,e,t){let n=e.attributes,s=new mn;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(s.set(new D(l[0],l[1],l[2]),new D(c[0],c[1],c[2])),a.normalized){let u=cd(Jr[a.componentType]);s.min.multiplyScalar(u),s.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new D,l=new D;for(let c=0,u=r.length;c<u;c++){let h=r[c];if(h.POSITION!==void 0){let d=t.json.accessors[h.POSITION],f=d.min,p=d.max;if(f!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(p[2]))),d.normalized){let _=cd(Jr[d.componentType]);l.multiplyScalar(_)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new rn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function _p(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){i.setAttribute(a,l)})}for(let o in n){let a=ld[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return Ke.workingColorSpace!==Zt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ke.workingColorSpace}" not supported.`),gi(i,e),sb(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?Qv(i,e.targets,t):i})}var wc=class extends zo{constructor(e){super(e),this.type=Qt}parse(e){let o=function(b,C){switch(b){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(C||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(C||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(C||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(C||""))}},h=function(b,C,E){C=C||1024;let O=b.pos,N=-1,L=0,B="",z=String.fromCharCode.apply(null,new Uint16Array(b.subarray(O,O+128)));for(;0>(N=z.indexOf(`
`))&&L<C&&O<b.byteLength;)B+=z,L+=z.length,O+=128,z=String.fromCharCode.apply(null,new Uint16Array(b.subarray(O,O+128)));return-1<N?(E!==!1&&(b.pos+=L+N+1),B+z.slice(0,N)):!1},d=function(b){let C=/^#\?(\S+)/,E=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,P=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,O=/^\s*FORMAT=(\S+)\s*$/,N=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,L={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},B,z;for((b.pos>=b.byteLength||!(B=h(b)))&&o(1,"no header found"),(z=B.match(C))||o(3,"bad initial token"),L.valid|=1,L.programtype=z[1],L.string+=B+`
`;B=h(b),B!==!1;){if(L.string+=B+`
`,B.charAt(0)==="#"){L.comments+=B+`
`;continue}if((z=B.match(E))&&(L.gamma=parseFloat(z[1])),(z=B.match(P))&&(L.exposure=parseFloat(z[1])),(z=B.match(O))&&(L.valid|=2,L.format=z[1]),(z=B.match(N))&&(L.valid|=4,L.height=parseInt(z[1],10),L.width=parseInt(z[2],10)),L.valid&2&&L.valid&4)break}return L.valid&2||o(3,"missing format specifier"),L.valid&4||o(3,"missing image size specifier"),L},f=function(b,C,E){let P=C;if(P<8||P>32767||b[0]!==2||b[1]!==2||b[2]&128)return new Uint8Array(b);P!==(b[2]<<8|b[3])&&o(3,"wrong scanline width");let O=new Uint8Array(4*C*E);O.length||o(4,"unable to allocate buffer space");let N=0,L=0,B=4*P,z=new Uint8Array(4),H=new Uint8Array(B),X=E;for(;X>0&&L<b.byteLength;){L+4>b.byteLength&&o(1),z[0]=b[L++],z[1]=b[L++],z[2]=b[L++],z[3]=b[L++],(z[0]!=2||z[1]!=2||(z[2]<<8|z[3])!=P)&&o(3,"bad rgbe scanline format");let V=0,Z;for(;V<B&&L<b.byteLength;){Z=b[L++];let ie=Z>128;if(ie&&(Z-=128),(Z===0||V+Z>B)&&o(3,"bad scanline data"),ie){let me=b[L++];for(let Y=0;Y<Z;Y++)H[V++]=me}else H.set(b.subarray(L,L+Z),V),V+=Z,L+=Z}let K=P;for(let ie=0;ie<K;ie++){let me=0;O[N]=H[ie+me],me+=P,O[N+1]=H[ie+me],me+=P,O[N+2]=H[ie+me],me+=P,O[N+3]=H[ie+me],N+=4}X--}return O},p=function(b,C,E,P){let O=b[C+3],N=Math.pow(2,O-128)/255;E[P+0]=b[C+0]*N,E[P+1]=b[C+1]*N,E[P+2]=b[C+2]*N,E[P+3]=1},_=function(b,C,E,P){let O=b[C+3],N=Math.pow(2,O-128)/255;E[P+0]=ts.toHalfFloat(Math.min(b[C+0]*N,65504)),E[P+1]=ts.toHalfFloat(Math.min(b[C+1]*N,65504)),E[P+2]=ts.toHalfFloat(Math.min(b[C+2]*N,65504)),E[P+3]=ts.toHalfFloat(1)},m=new Uint8Array(e);m.pos=0;let g=d(m),v=g.width,S=g.height,w=f(m.subarray(m.pos),v,S),T,M,y;switch(this.type){case $t:y=w.length/4;let b=new Float32Array(y*4);for(let E=0;E<y;E++)p(w,E*4,b,E*4);T=b,M=$t;break;case Qt:y=w.length/4;let C=new Uint16Array(y*4);for(let E=0;E<y;E++)_(w,E*4,C,E*4);T=C,M=Qt;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:v,height:S,data:T,header:g.string,gamma:g.gamma,exposure:g.exposure,type:M,colorSpace:Zt,minFilter:vt,magFilter:vt,generateMipmaps:!1,flipY:!0}}setDataType(e){return this.type=e,this}};var xp={type:"change"},dd={type:"start"},bp={type:"end"},Tc=new Pi,vp=new Cn,rb=Math.cos(70*wt.DEG2RAD),qt=new D,wn=2*Math.PI,st={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},hd=1e-6,Ac=class extends Xo{constructor(e,t=null){super(e,t),this.state=st.NONE,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ns.ROTATE,MIDDLE:ns.DOLLY,RIGHT:ns.PAN},this.touches={ONE:is.ROTATE,TWO:is.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="",this._domElementKeyEvents=null,this._lastPosition=new D,this._lastQuaternion=new Ze,this._lastTargetPosition=new D,this._quat=new Ze().setFromUnitVectors(e.up,new D(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Hr,this._sphericalDelta=new Hr,this._scale=1,this._panOffset=new D,this._rotateStart=new ye,this._rotateEnd=new ye,this._rotateDelta=new ye,this._panStart=new ye,this._panEnd=new ye,this._panDelta=new ye,this._dollyStart=new ye,this._dollyEnd=new ye,this._dollyDelta=new ye,this._dollyDirection=new D,this._mouse=new ye,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=ab.bind(this),this._onPointerDown=ob.bind(this),this._onPointerUp=lb.bind(this),this._onContextMenu=mb.bind(this),this._onMouseWheel=hb.bind(this),this._onKeyDown=db.bind(this),this._onTouchStart=fb.bind(this),this._onTouchMove=pb.bind(this),this._onMouseDown=cb.bind(this),this._onMouseMove=ub.bind(this),this._interceptControlDown=gb.bind(this),this._interceptControlUp=_b.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor=""}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=st.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this._cursorStyle==="grab"&&(this.domElement.style.cursor="")}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0),this.object.updateProjectionMatrix(),this.dispatchEvent(xp),this.update(),this.state=st.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;qt.copy(t).sub(this.target),qt.applyQuaternion(this._quat),this._spherical.setFromVector3(qt),this.autoRotate&&this.state===st.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=wn:n>Math.PI&&(n-=wn),s<-Math.PI?s+=wn:s>Math.PI&&(s-=wn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(qt.setFromSpherical(this._spherical),qt.applyQuaternion(this._quatInverse),t.copy(this.target).add(qt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=qt.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new D(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new D(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=qt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Tc.origin.copy(this.object.position),Tc.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Tc.direction))<rb?this.object.lookAt(this.target):(vp.setFromNormalAndCoplanarPoint(this.object.up,this.target),Tc.intersectPlane(vp,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>hd||8*(1-this._lastQuaternion.dot(this.object.quaternion))>hd||this._lastTargetPosition.distanceToSquared(this.target)>hd?(this.dispatchEvent(xp),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?wn/60*this.autoRotateSpeed*e:wn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){qt.setFromMatrixColumn(t,0),qt.multiplyScalar(-e),this._panOffset.add(qt)}_panUp(e,t){this.screenSpacePanning===!0?qt.setFromMatrixColumn(t,1):(qt.setFromMatrixColumn(t,0),qt.crossVectors(this.object.up,qt)),qt.multiplyScalar(e),this._panOffset.add(qt)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;qt.copy(s).sub(this.target);let r=qt.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(wn*this._rotateDelta.x/t.clientHeight),this._rotateUp(wn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(wn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-wn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(wn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-wn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(wn*this._rotateDelta.x/t.clientHeight),this._rotateUp(wn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new ye,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function ob(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function ab(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function lb(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(bp),this.state=st.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function cb(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case ns.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=st.DOLLY;break;case ns.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=st.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=st.ROTATE}break;case ns.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=st.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=st.PAN}break;default:this.state=st.NONE}this.state!==st.NONE&&this.dispatchEvent(dd)}function ub(i){switch(this.state){case st.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case st.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case st.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function hb(i){this.enabled===!1||this.enableZoom===!1||this.state!==st.NONE||(i.preventDefault(),this.dispatchEvent(dd),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(bp))}function db(i){this.enabled!==!1&&this._handleKeyDown(i)}function fb(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case is.ROTATE:if(this.enableRotate===!1){this.state=st.NONE;break}this._handleTouchStartRotate(i),this.state=st.TOUCH_ROTATE;break;case is.PAN:if(this.enablePan===!1){this.state=st.NONE;break}this._handleTouchStartPan(i),this.state=st.TOUCH_PAN;break;default:this.state=st.NONE}break;case 2:switch(this.touches.TWO){case is.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=st.TOUCH_DOLLY_PAN;break;case is.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=st.TOUCH_DOLLY_ROTATE;break;default:this.state=st.NONE}break;default:this.state=st.NONE}this.state!==st.NONE&&this.dispatchEvent(dd)}function pb(i){switch(this._trackPointer(i),this.state){case st.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case st.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case st.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case st.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=st.NONE}}function mb(i){this.enabled!==!1&&i.preventDefault()}function gb(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function _b(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Ec=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},yb=new Bi(-1,1,1,-1,0,1),fd=class extends yt{constructor(){super(),this.setAttribute("position",new bt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new bt([0,2,0,0,2,0],2))}},xb=new fd,Rc=class{constructor(e){this._mesh=new Mt(xb,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,yb)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Cc=class extends Ec{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof In?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=fc.clone(e.uniforms),this.material=new In({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Rc(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var ot=.7404,vb=.063,bb=.088,as=6,Hs=18,Mb="A23456789TJQK",Sb="SHDC";function Mp(i){return i.onBeforeCompile=e=>{e.vertexShader=`attribute vec2 cuv; varying vec2 vCuv;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vCuv = cuv;`),e.fragmentShader=`varying vec2 vCuv;
`+e.fragmentShader.replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
vec2 cp = abs(vCuv) - vec2(.0315, .044) + .0034; if (length(max(cp, 0.)) > .0034) discard;`)},i}var Pc=class extends Vt{constructor(e){super();let t=(as+1)*(Hs+1);this.pos=new Float32Array(t*3);let n=new Float32Array(t*3),s=new Float32Array(t*2),r=new Float32Array(t*2),o=new Float32Array(t*2),a=[],l=[];for(let u=0,h=0;u<=Hs;u+=1)for(let d=0;d<=as;d+=1,h+=1){let f=(d/as-.5)*vb,p=(u/Hs-.5)*bb;if(this.pos.set([f,0,p],h*3),n.set([0,1,0],h*3),o.set([f,p],h*2),r.set([d/as,u/Hs],h*2),d<as&&u<Hs){let _=h,m=h+1,g=h+as+1,v=g+1;a.push(_,g,m,m,g,v),l.push(_,m,g,m,v,g)}}let c=(u,h,d)=>{let f=new yt;return f.setAttribute("position",new et(new Float32Array(this.pos),3)),f.setAttribute("normal",new et(n.map(p=>p*d),3)),f.setAttribute("uv",new et(h,2)),f.setAttribute("cuv",new et(o,2)),f.setIndex(u),f};this.face=new Mt(c(a,s,1),e.face),this.back=new Mt(c(l,r,-1),e.back);for(let u of[this.face,this.back])u.castShadow=u===this.back,u.receiveShadow=!0,u.frustumCulled=!1,this.add(u);this.curl=0,this.set("AS")}set(e){this.code=e;let t=Mb.indexOf(e[0]),n=Sb.indexOf(e[1]),s=this.face.geometry.attributes.uv;for(let r=0,o=0;r<=Hs;r+=1)for(let a=0;a<=as;a+=1,o+=1)s.setXY(o,(t+.004+a/as*.992)/13,(n+.004+r/Hs*.992)/4);s.needsUpdate=!0}bend(e,t=1.42,n=-.02){if(e===this.curl)return;this.curl=e;let s=.022;for(let r of[this.face,this.back]){let o=r.geometry.attributes.position,a=r.geometry.attributes.normal,l=r===this.face?1:-1;for(let c=0;c<o.count;c+=1){let u=this.pos[c*3],h=this.pos[c*3+2],d=h-n;if(d<=0){o.setXYZ(c,u,0,h),a.setXYZ(c,0,l,0);continue}let f=t*e,p=Math.min(1,d/s)*f,_=s/Math.max(f,1e-4),m=Math.max(0,d-s),g=-(_*(1-Math.cos(p))+m*Math.sin(f)),v=n+_*Math.sin(p)+m*Math.cos(f);o.setXYZ(c,u,g,v),a.setXYZ(c,0,Math.cos(p)*l,Math.sin(p)*l)}o.needsUpdate=!0,a.needsUpdate=!0}}};function Tp(i){let e={roughness:.4};return{face:Mp(new St({...e,map:i("deck.webp",!0)})),back:Mp(new St({...e,map:i("back.webp",!0)}))}}var Sp=[500,100,25,5,1],Gs=.0195,Qr=.0033,Vs=28,wp=150;function wb(i){let e=[],t=[],n=[],s=[],r=[[Gs-9e-4,0,-.5],[Gs,7e-4,0],[Gs,Qr-7e-4,0],[Gs-9e-4,Qr,.5]];for(let a=0;a<=Vs;a+=1){let l=a/Vs*Math.PI*2,c=Math.cos(l),u=Math.sin(l);r.forEach(([h,d,f],p)=>{let _=Math.hypot(1,f);e.push(h*c,d,h*u),t.push(c/_,f/_,u/_),n.push((i+.004+a/Vs*.992)/5,.99-.18*(p/3))})}for(let a=0;a<Vs;a+=1)for(let l=0;l<3;l+=1){let c=a*4+l,u=c+4;s.push(c,c+1,u,u,c+1,u+1)}for(let[a,l]of[[Qr,1],[0,-1]]){let c=e.length/3;e.push(0,a,0),t.push(0,l,0),n.push((i+.5)/5,.4);for(let u=0;u<=Vs;u+=1){let h=u/Vs*Math.PI*2,d=Math.cos(h),f=Math.sin(h);e.push((Gs-9e-4)*d,a,(Gs-9e-4)*f),t.push(0,l,0),n.push((i+.5+.487*d)/5,.4+.39*f)}for(let u=1;u<=Vs;u+=1)l>0?s.push(c,c+u+1,c+u):s.push(c,c+u,c+u+1)}let o=new yt;return o.setAttribute("position",new bt(e,3)),o.setAttribute("normal",new bt(t,3)),o.setAttribute("uv",new bt(n,2)),o.setIndex(s),o}function Tb(i){let e=Math.max(0,Math.round(i)),t={};return t[1]=e%5+(e>=20?5:0),e-=t[1],t[5]=e/5%5+(e>=60?5:0),e-=t[5]*5,t[25]=e/25%4+(e>=250?4:0),e-=t[25]*25,t[500]=Math.floor(e/500)>1?Math.floor(e/500)-1:0,e-=t[500]*500,t[100]=e/100,t}var Ic=i=>{let e=Math.sin(i*127.1)*43758.5453;return e-Math.floor(e)},Lc=class extends Vt{constructor(e){super();let t=new St({map:e("chips5.webp",!0),roughness:.52});this.meshes=Sp.map((n,s)=>{let r=new ai(wb(s),t,wp);return r.castShadow=r.receiveShadow=!0,r.frustumCulled=!1,r.count=0,this.add(r),r}),this.piles=new Map,this.dirty=!0,this.tray(t)}tray(e){let t=[1,1,2,2,3,3],n=23,s=new Pe,r=new Ze().setFromAxisAngle(new D(1,0,0),Math.PI/2),o=new Ze,a=new D(0,1,0),l=new D(1,1,1);for(let c of[1,2,3]){let u=t.map((f,p)=>f===c?p:-1).filter(f=>f>=0),h=new ai(this.meshes[c].geometry,e,u.length*n),d=0;for(let f of u)for(let p=0;p<n;p+=1)h.setMatrixAt(d++,s.compose(new D(.315+(f-2.5)*.0415,ot+.0165,-.585+p*(Qr+5e-5)),r.clone().multiply(o.setFromAxisAngle(a,Ic(f*31+p)*6.283)),l));h.castShadow=h.receiveShadow=!0,h.frustumCulled=!1,this.add(h)}}pile(e,t,n,s=1){return this.piles.has(e)||this.piles.set(e,{amount:0,at:new D(t,ot,n),flip:s,seed:this.piles.size*17+3}),this.piles.get(e)}set(e,t){this.piles.get(e).amount=Math.max(0,t),this.dirty=!0}drop(e){this.piles.delete(e),this.dirty=!0}layout(e){let t=Tb(e.amount),n=[];Sp.forEach((l,c)=>{for(let u=t[l];u>0;u-=12)n.push([c,Math.min(12,u)])});let s=Math.max(1,Math.ceil(n.length/2)),r=n.map(([l,c],u)=>{let h=u%2,d=Math.floor(u/2);return{kind:l,n:c,x:(d-(s-1)/2)*.0415+h*.0205,z:h*.0362}}),o=r.reduce((l,c)=>l+c.x,0)/(r.length||1),a=r.reduce((l,c)=>l+c.z,0)/(r.length||1);for(let l of r)l.x=e.flip*(l.x-o),l.z=e.flip*(l.z-a);return r}feel(e){let t=this.piles.get(e);return{at:t.at,columns:this.layout(t).map(n=>({x:n.x,z:n.z,r:Gs+6e-4,h:n.n*Qr}))}}draw(){if(!this.dirty)return;this.dirty=!1;let e=[0,0,0,0,0],t=new Pe,n=new Ze,s=new D(0,1,0),r=new D,o=new D(1,1,1);for(let a of this.piles.values())this.layout(a).forEach(({kind:l,n:c,x:u,z:h},d)=>{for(let f=0;f<c&&e[l]<wp;f+=1){let p=a.seed*31+d*13+f;r.set(a.at.x+u+(Ic(p)-.5)*.0016,a.at.y+f*Qr,a.at.z+h+(Ic(p+.5)-.5)*.0016),this.meshes[l].setMatrixAt(e[l]++,t.compose(r,n.setFromAxisAngle(s,Ic(p+.25)*6.283),o))}});this.meshes.forEach((a,l)=>{a.count=e[l],a.instanceMatrix.needsUpdate=!0})}};var jt={io:i=>i*i*(3-2*i),out:i=>1-(1-i)**3,in:i=>i*i,line:i=>i},pd=new Set;function Tn(i,e,t=jt.io){return new Promise(n=>{if(i<=0){e(1),n();return}pd.add({t:0,seconds:i,step:e,curve:t,done:n})})}var Ce=i=>Tn(i,()=>{},jt.line);function Ap(i){for(let e of[...pd])e.t=Math.min(1,e.t+i/e.seconds),e.step(e.curve(e.t)),e.t>=1&&(pd.delete(e),e.done())}var We=(i,e,t)=>new D(i,e,t),Ep={you:{stack:[-.2,-.43],bet:[-.14,-.28],cards:[[.067,-.385],[.02,-.388]],show:[.02,-.27]},other:{stack:[-.195,-.44],bet:[-.135,-.28],cards:[[.09,-.39],[.043,-.393]],show:[.14,-.3]}},_i=["p1","p2","p3","p4","p5"],Ws=["you",..._i],Bt=i=>Ep[i]||Ep.other,Nt=[0,-.458],Nc={x:-.142,step:.071,z:.045},Xs=[.17,-.165],ca={curl:[24,24,27,32],thumb:6,spread:.6,pace:22},Uc={curl:[38,40,45,52],thumb:34,spread:.25,pace:22},Rp={curl:[40,46,54,60],thumb:34,spread:0},eo={curl:[10,12,14,18],thumb:0,spread:.12},Dc=class{constructor({scene:e,chips:t,materials:n,people:s,camera:r,sound:o}){Object.assign(this,{scene:e,chips:t,materials:n,people:s,cam:r,sound:o}),this.hole=Object.fromEntries(Ws.map(a=>[a,[]])),this.board=[],this.actor=null,this.pool=[],this.moves=0,this.recorded=!0,this.time=0,this.until=Object.fromEntries([..._i,"dealer"].map(a=>[a,0]));for(let a of Ws){let l=this.at(a,...Bt(a).stack),c=this.at(a,...Bt(a).bet),u=a==="you"?-1:1;t.pile("stack-"+a,l.x,l.z,u),t.pile("bet-"+a,c.x,c.z,u),t.set("stack-"+a,500)}t.pile("pot",...Xs),this.deckAt=this.at("dealer",...Nt),this.deckYaw=s.dealer.yawOfSeat()+.1,s.dealer.floor=(a,l)=>ot+.0185*Math.min(1,Math.max(0,Math.min((.041-Math.abs(a-this.deckAt.x))/.013,(.054-Math.abs(l-this.deckAt.z))/.013)));for(let a=0;a<11;a+=1){let l=this.card();l.position.copy(this.deckAt).setY(ot+a*.0015),l.rotation.set(0,this.deckYaw,Math.PI)}}at(e,t,n,s=ot){return this.people[e].root.localToWorld(We(t,s,n)).setY(s)}seat(e,t){return this.people[e].root.worldToLocal(t.clone())}card(e){let t=this.pool.pop()||new Pc(this.materials);return e&&t.set(e),t.bend(0),t.visible=!0,this.scene.add(t),t}recycle(e){e.visible=!1,this.scene.remove(e),this.pool.push(e)}watch(e,t,n=1.6){this.people[e].look.copy(this.seat(e,t)),this.until[e]=this.time+n}eyes(e){if(e==="you")return this.cam.position().clone();let t=this.people[e],n=We(0,0,0);return t.bones.head.getWorldPosition(n),n.add(We(0,.1,.05))}tick(e){this.time=e;let{dealer:t}=this.people;_i.forEach((n,s)=>{if(e<this.until[n])return;let r=Math.sin(e*(.23+s*.031)+s*2.1),o=this.actor&&this.actor!==n&&r>-.35?this.actor:null;this.people[n].look.copy(this.seat(n,o?this.eyes(o):r<-.7?We(0,ot,0):this.cam.position()))}),e>this.until.dealer&&t.look.copy(this.seat("dealer",this.actor&&this.actor!=="you"&&Math.sin(e*.31)>-.3?this.eyes(this.actor):this.cam.position())),this.chips.draw(),this.sound.moving("you",this.people.you.speed),this.sound.moving("bot",Math.max(t.speed,..._i.map(n=>this.people[n].speed)))}say(e){let t=this.sound.voice("dealer_"+e,.12,-.5);t&&(this.people.dealer.talkUntil=this.time+t)}async slide(e,t,n,{flip:s=null,lift:r=.012,yaw:o=null,curve:a=jt.io}={}){let l=e.position.clone(),c=e.rotation.y,u=e.rotation.z,h=o===null?c:o,d=s===null?u:s;await Tn(n,f=>{e.position.lerpVectors(l,t,f),e.position.y+=Math.sin(f*Math.PI)*(u===d?r:Math.max(r,.045)),e.rotation.y=c+(h-c)*f,e.rotation.z=u+(d-u)*f},a)}take(e,t,n,s){let r=this.chips.piles.get(e),o="move-"+(this.moves+=1),a=this.chips.pile(o,n,s,r.flip);return this.chips.set(e,r.amount-t),this.chips.set(o,t),a.at.y=ot,{id:o,m:a}}join(e,t,n){this.chips.drop(e),this.chips.set(t,this.chips.piles.get(t).amount+n)}async glide({id:e,m:t},n,s,r){let o=t.at.clone(),a=this.chips.piles.get(n).at;await Tn(r,l=>{t.at.lerpVectors(o,a,l),this.chips.dirty=!0},l=>1-(1-l)**2.2),this.join(e,n,s)}async chipsTo(e,t,n,s){if(n<=0)return;let r=this.chips.piles.get(e).at;await this.glide(this.take(e,n,r.x,r.z),t,n,s)}async carry(e,t,n,s,r,{side:o="R",seconds:a=.6,into:l=null,slide:c=0,haste:u=1}={}){let h=this.people[e],d=this.at(e,...s),f=o==="L"?-1:1;await h.hand(o,this.over(h,o,s[0],s[1],.858,ca),.42*u,.045),await h.settle(o,.012);let p=this.take(t,n,d.x,d.z);h.hold(o,this.chips.feel(p.id)),await h.hand(o,this.over(h,o,s[0],s[1],.824,Uc),.17,0),await h.settle(o),this.sound.play(["chips_bet_1","chips_bet_2"],d.x,d.z,.3);let _=h.inHand(o,p.m.at),m=!0,g=()=>{if(!m)return;let S=h.fromHand(o,_);p.m.at.set(S.x,ot,S.z),this.chips.dirty=!0};g.side=o,h.carrying=g,await h.hand(o,this.over(h,o,r[0],r[1],.824,Uc),a,0),c||await Ce(.1),m=!1,h.carrying=null,h.letGo(o);let v=c?[r[0],r[1]]:[r[0]-.012*f,r[1]-.02];if(h.hand(o,this.over(h,o,v[0],v[1],.862,ca),.2,.012).then(S=>S&&h.goHome(o,.55)),c)await this.glide(p,l,n,c);else{let S=this.chips.piles.get(l).at,w=p.m.at.clone();await Tn(.12,T=>{p.m.at.lerpVectors(w,S,T),this.chips.dirty=!0}),this.join(p.id,l,n)}}over(e,t,n,s,r,o){let a=t==="L"?-1:1;return{at:We(n-.021*a,r,s-e.grip),aim:We(n-.013*a,r-.024,s),roll:-4*a,...o}}async push(e,t,n){let{stack:s,bet:r}=Bt(e),o=this.at(e,...r),a=this.chips.piles.get("stack-"+e).amount;if(await this.people[e].ready(...t>=a?["R","L"]:["R"]),Ce(n?1.1:.95).then(()=>this.sound.play(n?"chips_allin":["chips_bet_1","chips_bet_2"],o.x,o.z,n?.95:.7)),this.recorded){let l=t>=a;await this.pushFilm(e,"stack-"+e,t,l?s:[s[0],s[1]+.055],r,{both:l,into:"bet-"+e}),await Ce(.12);return}await this.carry(e,"stack-"+e,t,t>=a?s:[s[0],s[1]+.055],r,{seconds:n?.72:.55,into:"bet-"+e}),await Ce(.12)}async pushFilm(e,t,n,s,r,{both:o=!1,into:a,slide:l=0,rate:c=.94+Math.random()*.14}={}){let u=this.people[e],h=o?.05:0,d=[];await u.ready(...o?["R","L"]:["R"]);for(let[T,M]of o?[["R",-1],["L",1]]:[["R",-1]])d.push(u.film(T,"push",[{f:13,to:[s[0]+h*M,s[1]]},{f:26,to:[r[0]+h*M,r[1]]}],{from:1,till:34,rate:c,blend:.4}));this.ground(u,[t]);let f=d[0];f.done.then(T=>T&&this.ground(u,[]));for(let[T,M]of(o?["R","L"]:["R"]).entries())d[T].done.then(y=>y&&u.goHome(M,.6));await Ce(f.until(12.5));let p=this.at(e,...s),_=this.chips.piles.get(t).amount,m=this.take(t,n,p.x,p.z),g=f.now().grip;this.ground(u,n<_?[t,m.id]:[m.id]),this.sound.play(["chips_bet_1","chips_bet_2"],p.x,p.z,.3);let v=()=>{let T=f.now().grip;m.m.at.copy(this.at(e,s[0]+T.x-g.x,s[1]+T.z-g.z)),this.chips.dirty=!0};if(v.side="R",u.carrying=v,await Ce(f.until(l?23:26)),u.carrying===v&&(u.carrying=null),l){await this.glide(m,a,n,l);return}let S=this.chips.piles.get(a).at,w=m.m.at.clone();await Tn(.14,T=>{m.m.at.lerpVectors(w,S,T),this.chips.dirty=!0},jt.out),this.join(m.id,a,n)}ground(e,t){let n=e.flat||(e.flat=e.floor),s=t.map(r=>this.chips.feel(r));e.floor=s.length?(r,o)=>{let a=n(r,o);for(let l of s)for(let c of l.columns)a=Math.max(a,ot+c.h*Math.min(1,Math.max(0,(c.r+.007-Math.hypot(r-l.at.x-c.x,o-l.at.z-c.z))/.013)));return a}:n}async rakeFilm(e,t,n,s,r,o,a=["R","L"]){let l=this.people[e];await l.ready(...a);let c=a.map(v=>l.film(v,"rake",[{f:7,to:s},{f:26,to:r},{f:47,to:[r[0]+(v==="R"?-.05:.05),r[1]-.03]}],{from:1,till:27,rate:v==="R"?.95:.93,blend:.45})),u=c[0];if(c.forEach((v,S)=>{v.run(38,3.2),v.run(45,1.1),v.done.then(w=>w&&l.goHome(a[S],.6))}),await Ce(u.until(7.5)),!t)return;let h=this.take(t,n,0,0),d=u.now().grip,f=this.chips.piles.get(t).at.clone(),p=this.seat(e,f),_=()=>{let v=u.now().grip;h.m.at.copy(this.at(e,p.x+v.x-d.x,p.z+v.z-d.z)),this.chips.dirty=!0};_(),_.side="R",l.carrying=_,await Ce(u.until(26)),l.carrying===_&&(l.carrying=null);let m=this.chips.piles.get(o).at,g=h.m.at.clone();await Tn(.2,v=>{h.m.at.lerpVectors(g,m,v),this.chips.dirty=!0},jt.out),this.join(h.id,o,n),await u.done}async gather(){let e=Ws.filter(r=>this.chips.piles.get("bet-"+r).amount>0);if(!e.length)return;let t=We(Xs[0],ot,Xs[1]),n=this.people.dealer;this.watch("dealer",t,2),await Promise.all(e.map((r,o)=>Ce(o*.09).then(()=>this.people[r].ready("R")).then(()=>{let a=Bt(r).bet,l=this.seat(r,t),c=l.x-a[0],u=l.z-a[1],h=Math.hypot(c,u)||1,d=Math.min(.075,h*.4);return Ce(.75).then(()=>this.sound.play(["chips_pot_1","chips_pot_2"],Xs[0],Xs[1],.4,.2)),this.recorded?this.pushFilm(r,"bet-"+r,this.chips.piles.get("bet-"+r).amount,a,[a[0]+c/h*d,a[1]+u/h*d],{into:"pot",slide:.5,rate:1.15}):this.carry(r,"bet-"+r,this.chips.piles.get("bet-"+r).amount,a,[a[0]+c/h*d,a[1]+u/h*d],{seconds:.3,into:"pot",slide:.5,haste:.9})})));let s=this.seat("dealer",t);if(this.recorded){this.ground(n,["pot"]);let r=n.film("R","push",[{f:13,to:[s.x,s.z-.012]},{f:26,to:[s.x,s.z+.004]}],{from:1,till:32,rate:1.2,blend:.4});r.done.then(o=>{o&&(this.ground(n,[]),n.goHome("R",.55))}),await r.done;return}await n.hand("R",this.over(n,"R",s.x,s.z,.858,ca),.4,.045),n.hold("R",this.chips.feel("pot")),await n.hand("R",this.over(n,"R",s.x,s.z,.838,Uc),.2,0),await Ce(.12),n.letGo("R"),n.hand("R",this.over(n,"R",s.x,s.z-.02,.87,ca),.2,.01).then(r=>r&&n.goHome("R",.5))}async lift(e,{rate:t=1,top:n=72,till:s=40}={}){let r=this.people[e],o=this.hole[e],a=Bt(e).cards,l=[a[1][0]-.026,a[1][1]-.012];await r.ready("R");let c=r.film("R","peek",[{f:14,to:l},{f:40,to:[l[0]-.012,l[1]+.012]}],{from:1,till:s,rate:t,blend:.4,stay:!0});await Ce(c.until(17));let u=c.now().grip,h=We(1,0,0).applyQuaternion(r.root.getWorldQuaternion(new Ze)),d=new Ze,f=o.map(m=>({at:m.position.clone(),turn:m.quaternion.clone(),off:m.position.clone().sub(this.at(e,u.x,u.z)).setY(0)})),p={film:c,angle:null},_=()=>{let m=r.films.R;m&&(p.film=m);let g=p.film.now().grip,v=Math.min(1,Math.max(0,(p.film.frame-17)/19)),S=p.angle===null?n*v*v*(3-2*v):p.angle,w=this.at(e,g.x,g.z);d.setFromAxisAngle(h,S*Math.PI/180);let T=.0445*Math.sin(S*Math.PI/180);f.forEach((M,y)=>{let b=M.off.clone().applyQuaternion(d);o[y].position.set(w.x+b.x,Math.max(M.at.y+T,M.at.y+(g.y-u.y)*.85+b.y),w.z+b.z),o[y].quaternion.copy(d).multiply(M.turn)})};return _.side="R",r.carrying=_,p.drop=m=>{r.carrying===_&&(r.carrying=null),m&&f.forEach((g,v)=>{o[v].position.copy(g.at),o[v].quaternion.copy(g.turn)})},p}async peekFilm(e,t){let n=e==="you",s=this.people[e],r=Bt(e).cards,o=this.at(e,...r[0]);n||(this.watch(e,o,t+2.4),s.leanTo(.05,.5));let a=await this.lift(e,{rate:n?1.25:1+Math.random()*.2,top:n?112:80}),l=a.film;this.sound.flex(o.x,o.z),l.run(37.5,.12+2.5/24/Math.max(.6,t));let c=l.run(14,1.5);l.run(4,1.2),await c,a.drop(!0),this.sound.snap(o.x,o.z),l.stay=!1,n||s.leanTo(0,.5),l.done.then(u=>u&&s.goHome("R",.55)),await Ce(.2)}async peek(e,t=1.5){if(this.recorded){await this.peekFilm(e,t);return}let n=this.people[e],s=this.hole[e],r=Bt(e).cards[0][0]-.0235,o=this.at(e,r,-.4),a={curl:[26,32,44,52],thumb:8,spread:.1},l=n.root,c=[n.hand("L",{at:We(r+.116,.797,-.527),aim:We(r+.08,.774,-.4),roll:4,...a},.45),n.hand("R",{at:We(r-.116,.797,-.527),aim:We(r-.08,.774,-.4),roll:-4,...a},.45)],u=0,h=f=>({tips:(p,_,m,g)=>p>2?null:l.localToWorld(p?We(r+f*(p===1?.044:.058),ot+.0016+g,-.372-(p===1?0:.012)):We(r+f*.05,ot+.002+g*.4+u*.011,-.4345+u*.012))});Ce(.28).then(()=>{n.hold("L",h(1)),n.hold("R",h(-1))}),e!=="you"&&(this.watch(e,o,t+1),n.leanTo(.07,.4)),await Promise.all(c),await Ce(.08),this.sound.flex(o.x,o.z);let d=e==="you"?1:.62;await Tn(.42,f=>{u=f*d,s.forEach((p,_)=>p.bend(d*f*(_?.95:1)))}),await Ce(t),await Tn(.22,f=>{u=d*(1-f),s.forEach(p=>p.bend(d*(1-f)))},jt.in),n.letGo("L"),n.letGo("R"),this.sound.snap(o.x,o.z),e!=="you"&&n.leanTo(0,.5),n.goHome("L",.5),n.goHome("R",.5)}onCard(e,t=0){return{tips:(n,s,r,o)=>{if(n===4)return null;let[a,l,c]=n?[(n-2)*.0165+t,.014-(n===3?.006:0),8e-4]:[-.037,-.016,0];return e.position.clone().addScaledVector(r,a).addScaledVector(s,l).setY(e.position.y+c+o)}}}async send(e,t,{step:n=.1,seconds:s=.14,slide:r=.34,yaw:o=null,flip:a=null,lift:l=.003,pace:c=34}={}){let u=this.people.dealer,h=We(Nt[0],0,Nt[1]),d=this.seat("dealer",t).sub(h).setY(0),f=d.length()||1,p=Math.min(n,f*.7),_=We(0,0,0),m=e.position.y;d.normalize(),u.hold("R",this.onCard(e));let g=u.held("R",We(0,0,0)).setY(0),v=e.position.clone().setY(0).sub(g),S=!0,w=()=>{if(!S)return;u.held("R",_),e.position.x=_.x+v.x,e.position.z=_.z+v.z;let T=Math.hypot(e.position.x-this.deckAt.x,e.position.z-this.deckAt.z);e.position.y=Math.max(ot+.0012,m-Math.max(0,T-.05)*.5)};return w.side="R",u.carrying=w,this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5),await u.hand("R",{...this.over(u,"R",h.x+d.x*p,h.z+d.z*p,.826,eo),pace:c},s,n>.15?.02:0),S=!1,u.carrying=null,u.letGo("R"),u.hand("R",{...this.over(u,"R",Nt[0],Nt[1],.838,Rp),pace:26},.15,.012),this.slide(e,t,r,{yaw:o,flip:a,lift:l})}async dealFilm(e,t,{go:n=.2,rate:s=1.6,slide:r=.4,yaw:o=null,flip:a=null,lift:l=.003,first:c=!1}={}){let u=this.people.dealer,h=this.seat("dealer",t),d=h.x-Nt[0],f=h.z-Nt[1],p=Math.hypot(d,f)||1,_=Math.min(n,p),m=Math.atan2(d,f)*.45,g=[Nt[0]-.016,Nt[1]+.012],v=[g[0]+d/p*_,g[1]+f/p*_],S=u.film("R","deal",[{f:24,to:g,high:.006},{f:32,to:v,yaw:m},{f:40,to:g,high:.006}],{from:c?20:22,till:40,rate:s,blend:c?.3:.12});await Ce(S.until(24.5)),this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5);let w=S.now().grip,T=e.position.clone(),M=e.rotation.y,y=We(0,0,0),b=()=>{let C=S.now().grip,E=Math.min(1,Math.max(0,(S.frame-24.5)/7)),P=this.at("dealer",Nt[0]+C.x-w.x,Nt[1]+C.z-w.z),O=u.palms.R.digits[1];y.copy(O.pts[2]).applyMatrix4(u.palms.R.root.matrixWorld),e.position.set(P.x,T.y+(Math.max(ot+.0012,y.y-O.r-.001)-T.y)*Math.min(1,E*3),P.z),e.rotation.y=M+m*E};b.side="R",u.carrying=b,await Ce(S.until(31.6)),u.carrying===b&&(u.carrying=null),this.slide(e,t,r,{yaw:o,flip:a,lift:l,curve:jt.out}),await S.done}holdDeck(){let e=this.people.dealer;return Promise.all([e.hand("L",{at:We(Nt[0]+.108,.794,Nt[1]-.105),aim:We(Nt[0]+.03,.772,Nt[1]+.015),roll:14,curl:[24,28,34,40],thumb:16,spread:.1},.42),this.recorded?null:e.hand("R",this.over(e,"R",Nt[0],Nt[1],.838,Rp),.42)])}rest(){let e=this.people.dealer;e.goHome("L",.55),e.goHome("R",.55)}fromDeck(e){let t=this.card(e);return t.position.copy(this.deckAt).setY(ot+.017),t.rotation.set(0,this.deckYaw,Math.PI),t}async deal(e,t){await this.holdDeck();for(let n=0;n<2;n+=1)for(let s of t){let r=Bt(s).cards[n],o=this.at(s,r[0],r[1],ot+n*7e-4),a=this.fromDeck(s==="you"?e[n]:"AS");this.hole[s].push(a),this.watch("dealer",o,.5);let l=s==="you"?0:Math.PI+this.people[s].yawOfSeat(),c={yaw:Math.atan2(Math.sin(l-this.deckYaw),Math.cos(l-this.deckYaw))+this.deckYaw+(n?-.07:.06)};this.recorded?await this.dealFilm(a,o,{...c,go:.17,first:!n&&s===t[0]}):(this.send(a,o,c),await Ce(.29))}await Ce(.3),this.rest()}async street(e,t){let n=this.people.dealer;await this.gather(),this.say(t.toLowerCase()),await this.holdDeck();for(let s of e){let r=We(Nc.x+this.board.length*Nc.step,ot,Nc.z),o=this.fromDeck(s);this.board.push(o),this.watch("dealer",r,.9);for(let a of _i)this.watch(a,r,1+Math.random()*.8);Ce(.62).then(()=>this.sound.play(["card_board_1","card_board_2"],r.x,r.z,.7)),this.recorded?await this.dealFilm(o,r,{go:.3,rate:1.05,slide:.4,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,first:s===e[0]}):await this.send(o,r,{step:.24,seconds:.36,slide:.36,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,pace:22}),await Ce(.2)}this.rest(),await Ce(.2)}async clear(){let e=[...this.board,...Ws.flatMap(s=>this.hole[s])];if(this.hole=Object.fromEntries(Ws.map(s=>[s,[]])),this.board=[],!e.length)return;let t=this.people.dealer,n=this.seat("dealer",We(-.02,ot,0));this.recorded?this.rakeFilm("dealer",null,0,[n.x*.85,-.3],[Nt[0]-.03,Nt[1]+.02],null,["R"]):t.hand("R",{at:We(n.x-.1,.81,-.36),aim:We(n.x-.16,.772,-.2),roll:-8,...eo},.5,.04).then(()=>t.hand("R",this.over(t,"R",Nt[0]-.02,Nt[1],.806,Uc),.55,.01)).then(s=>s&&t.goHome("R",.5)),this.sound.play("card_shuffle",this.deckAt.x,this.deckAt.z,.5,.75),await Ce(.35),await Promise.all(e.map((s,r)=>Ce(r*.025).then(()=>this.slide(s,this.deckAt.clone().setY(ot+.017),.45,{flip:Math.PI,yaw:this.deckYaw})).then(()=>this.recycle(s))))}async show(e,t){let n=this.people[e],s=this.hole[e],r=Bt(e).cards[0][0]-.0235,o=this.at(e,...Bt(e).show);if(this.recorded){s.forEach((p,_)=>p.set(t[_]));let a=await this.lift(e,{rate:1.5,top:80,till:34});await Ce(a.film.until(33.5));let l=a.film.now().grip,c=Bt(e).show,u=a.angle=80*.97,h=n.film("R","deal",[{f:28,to:[l.x,l.z],high:.05},{f:33,to:[c[0]-.05,c[1]-.02]},{f:40,to:[c[0]-.09,c[1]-.08]}],{from:28,till:38,rate:.62,blend:.2}),d=h.until(32.5);this.sound.play(["card_board_1","card_board_2"],o.x,o.z,.8,d),await Tn(d,p=>{a.angle=u+(180-u)*p},jt.line),a.drop(),h.done.then(p=>p&&n.goHome("R",.55));let f=new Ze;await Promise.all(s.map((p,_)=>{let m=p.position.clone(),g=We(o.x+(_?.036:-.036),ot,o.z),v=p.quaternion.clone();return Tn(.3,S=>{p.position.lerpVectors(m,g,S),p.quaternion.copy(v).slerp(f,S)},jt.out).then(()=>p.rotation.set(0,0,0))}));return}await n.hand("R",{at:We(r-.045,.8,-.535),aim:We(r,.765,-.385),roll:-6,...eo},.32),s.forEach((a,l)=>a.set(t[l])),this.sound.play(["card_board_1","card_board_2"],o.x,o.z,.8,.28),n.hand("R",{at:We(-.045,.804,-.44),aim:We(0,.768,-.29),...eo},.42,.035).then(a=>a&&n.goHome("R",.55)),await Promise.all(s.map((a,l)=>this.slide(a,We(o.x+(l?.036:-.036),ot,o.z),.46,{flip:0,yaw:0})))}sync(e){if(e.stacks)for(let t of Ws)this.chips.set("stack-"+t,e.stacks[t])}async play(e){switch(e.type){case"hand":{this.actor=null,this.folded=new Set;for(let t of _i)this.people[t].mood={smile:0,frown:0,browUp:0};this.cam.shot("gracz"),this.say(e.handNo===1?"welcome":"next_hand"),await this.clear();for(let t of[...Ws.map(n=>"bet-"+n),"pot"])this.chips.set(t,0);this.sync(e);break}case"rebuy":this.chips.set("stack-"+e.who,e.stacks[e.who]);break;case"blind":{let t=this.at(e.who,...Bt(e.who).bet);this.sound.play(["chips_bet_1","chips_bet_2"],t.x,t.z,.45,.9),await this.push(e.who,e.amount,!1);break}case"deal":this.cam.shot("caly"),await this.deal(e.you,e.order),_i.forEach(t=>{Ce(.2+Math.random()*2.4).then(()=>this.peek(t,.7+Math.random()*.8))}),await this.look();break;case"turn":this.actor=e.who,this.cam.shot(e.who==="you"?"gracz":e.who);break;case"think":{let t=Math.random(),n=this.people[e.who];n.mood={smile:0,frown:t<.5?.45:0,browUp:t>=.5?.4:0},this.watch(e.who,t<.4&&this.board.length?We(0,ot,Nc.z):t<.75?this.at(e.who,...Bt(e.who).stack):this.cam.position(),e.ms/1e3),this.watch("dealer",this.eyes(e.who),e.ms/1e3+.6),await Ce(e.ms/1e3);break}case"action":await this.action(e);break;case"refund":await this.chipsTo(this.chips.piles.get("bet-"+e.who).amount>=e.amount?"bet-"+e.who:"pot","stack-"+e.who,e.amount,.45);break;case"street":this.actor=null,this.cam.shot("stol"),await this.street(e.cards,e.street||"FLOP");break;case"showdown":this.actor=null,this.cam.shot("caly"),await this.gather(),await Promise.all(Object.keys(e.hands).map((t,n)=>Ce(n*.3).then(()=>this.show(t,e.hands[t])))),await Ce(1.4);break;case"award":await this.award(e);break;default:break}}async look(){this.peeking||!this.hole.you.length||(this.peeking=!0,this.cam.shot("karty"),await Ce(.25),await this.peek("you",1.9),this.cam.shot("gracz"),this.peeking=!1)}async action(e){let t=this.people[e.who],n=e.who==="you";if(n||(t.mood={smile:0,frown:0,browUp:0}),e.action==="CHECK"){await t.ready("R");let s={fist:1,curl:[68,72,75,76],thumb:36,roll:-10,spread:0},r=-.075,o=n?-.05:.005,a=this.at(e.who,r+.02,-.36),l={at:We(r-.03,.832,-.485),aim:We(r+o,.812,-.345),...s},c={at:We(r-.03,.806,-.475),aim:We(r+o,.748,-.345),...s};await t.hand("R",{...l,pace:20},.36,.03),await t.settle("R",.012);for(let u=0;u<2;u+=1)await t.hand("R",{...c,pace:40},.09,0,jt.in),await Ce(.03),this.sound.knock(a.x,a.z,u?.36:.46),await t.hand("R",{...l,pace:28},.15,0,jt.out);t.goHome("R",.45),await Ce(.15)}else if(e.action==="FOLD"&&this.recorded){this.folded.add(e.who);let s=this.hole[e.who],r=Bt(e.who).cards[1],o=[r[0]-.02,r[1]+.01],a=this.at(e.who,0,-.25);await t.ready("R");let l=t.film("R","deal",[{f:24,to:o,high:-.012},{f:32,to:[o[0]+.02,o[1]+.13]},{f:40,to:[o[0]-.05,o[1]-.03]}],{from:20,till:38,rate:1.05,blend:.35});l.done.then(d=>d&&t.goHome("R",.5)),await Ce(l.until(24.5));let c=l.now().grip,u=s.map(d=>d.position.clone()),h=()=>{let d=l.now().grip,f=this.at(e.who,d.x,d.z).sub(this.at(e.who,c.x,c.z)),p=Math.sin(Math.min(1,Math.max(0,(l.frame-24.5)/6.5))*Math.PI)*.018;s.forEach((_,m)=>_.position.set(u[m].x+f.x,u[m].y+p,u[m].z+f.z))};h.side="R",t.carrying=h,this.sound.play("card_fold",a.x,a.z,.7,.2),await Ce(l.until(31)),t.carrying===h&&(t.carrying=null),await Promise.all(s.map((d,f)=>this.slide(d,We(.4+f*.012+Math.random()*.03,ot+f*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.5,{yaw:d.rotation.y+.5+f*.4,lift:.002,curve:jt.out}))),n||(t.mood={smile:0,frown:.5,browUp:0})}else if(e.action==="FOLD"){this.folded.add(e.who);let s=Bt(e.who).cards[0][0]-.0235,r=this.at(e.who,0,-.25),o=this.hole[e.who],a=Bt(e.who).cards[0],l=We(0,0,0),c=t.desk.L;t.hand("L",{at:c.at.clone().add(We(.035,0,0)),aim:c.aim.clone().add(We(.045,0,0))},.35,.01).then(p=>p&&Ce(.7)).then(()=>t.goHome("L",.6)),await t.hand("R",this.over(t,"R",s,a[1],.83,eo),.36),t.hold("R",this.onCard(o[1])),await Ce(.08);let u=t.held("R",We(0,0,0)),h=o.map(p=>p.position.clone().sub(u).setY(0)),d=!0,f=()=>{d&&(t.held("R",l),o.forEach((p,_)=>{p.position.x=l.x+h[_].x,p.position.z=l.z+h[_].z}))};f.side="R",t.carrying=f,this.sound.play("card_fold",r.x,r.z,.7,.08),await t.hand("R",this.over(t,"R",s+.02,a[1]+.1,.83,eo),.3,0),d=!1,t.carrying=null,t.letGo("R"),t.hand("R",this.over(t,"R",s+.02,a[1]+.09,.865,ca),.2,.01).then(p=>p&&t.goHome("R",.55)),await Promise.all(o.map((p,_)=>this.slide(p,We(.4+_*.012+Math.random()*.03,ot+_*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.42,{yaw:p.rotation.y+.5+_*.4,lift:.002}))),n||(t.mood={smile:0,frown:.5,browUp:0})}else{!n&&e.allIn&&(t.mood={smile:0,frown:.35,browUp:.3});let s=this.at(e.who,...Bt(e.who).bet);for(let r of _i)r!==e.who&&Math.random()<.6&&this.watch(r,s,1.2);this.watch("dealer",s,1.6),e.allIn&&Ce(.9).then(()=>this.say("all_in")),await this.push(e.who,e.amount,e.allIn)}}async award(e){let{dealer:t}=this.people;this.actor=null,await this.gather();let n=this.chips.piles.get("pot").amount;for(let r of _i)this.people[r].mood=e.winners.includes(r)?{smile:1,frown:0,browUp:.25}:this.folded.has(r)?{smile:0,frown:0,browUp:.2}:{smile:0,frown:.8,browUp:0};t.mood={smile:.6,frown:0,browUp:.2},n>150&&this.say("winner");for(let r of e.pots){let o=r.winners[0],a=this.seat("dealer",We(Xs[0],ot,Xs[1]));this.watch("dealer",this.eyes(o),2.4);for(let l of _i)this.watch(l,l===o?this.at(l,...Bt(l).bet):this.eyes(o),2);for(let l of r.winners){let c=this.seat("dealer",this.at(l,...Bt(l).bet)),u=c.x-a.x,h=c.z-a.z,d=Math.hypot(u,h)||1,f=Math.min(.1,d*.4);this.recorded?await this.pushFilm("dealer","pot",r.shares[l],[a.x,a.z],[a.x+u/d*f,a.z+h/d*f],{into:"bet-"+l,slide:.55,rate:1.1}):await this.carry("dealer","pot",r.shares[l],[a.x,a.z],[a.x+u/d*f,a.z+h/d*f],{seconds:.36,into:"bet-"+l,slide:.55})}this.sound.play(r.amount>150?"chips_win":"chips_payout",0,o==="you"?.25:-.25,.85,.45),await Promise.all(r.winners.map(l=>this.rake(l,r.shares[l])))}this.sync(e);let s=e.winners.find(r=>r!=="you");s&&!e.winners.includes("you")&&(this.cam.shot(s),await Ce(1.6)),this.cam.shot("gracz"),await Ce(.4),t.mood={smile:.25,frown:0,browUp:0}}async rake(e,t){let{stack:n,bet:s}=Bt(e);if(this.recorded){await this.rakeFilm(e,"bet-"+e,t,s,n,"stack-"+e);return}await this.carry(e,"bet-"+e,t,s,n,{seconds:.75,into:"stack-"+e})}};var md=new Map;async function Cp(i){let e=await globalThis.crypto.subtle.digest("SHA-256",new TextEncoder().encode(i));md.clear(),md.set(i,new DataView(e))}function Ip(i){if(i!=="sha256")throw new Error("Unsupported offline digest");let e;return{update(t){return e=t,this},digest(){let t=md.get(e);if(!t)throw new Error("Offline seed must be prepared before dealing");return{readUInt32BE(n){return t.getUint32(n,!1)}}}}}var Pp={createHash:Ip};var Ab=["S","H","D","C"],Eb=[2,3,4,5,6,7,8,9,10,11,12,13,14],Lp=new Set(["PREFLOP","FLOP","TURN","RIVER"]),Rb={14:"A",13:"K",12:"Q",11:"J",10:"T",9:"9",8:"8",7:"7",6:"6",5:"5",4:"4",3:"3",2:"2"};function Cb(){let i=[];for(let e of Ab)for(let t of Eb)i.push({r:t,s:e});return i}function Ib(i){return typeof i=="string"&&i.trim()?i.trim():"ws-default-seed"}function Oc(i){let e=Cb(),t=Pp.createHash("sha256").update(Ib(i)).digest(),n=t.readUInt32BE(0)^t.readUInt32BE(4)^t.readUInt32BE(8)^t.readUInt32BE(12);n===0&&(n=2654435769);let s=()=>(n^=n<<13,n^=n>>>17,n^=n<<5,(n>>>0)/4294967296);for(let r=e.length-1;r>0;r-=1){let o=Math.floor(s()*(r+1)),a=e[r];e[r]=e[o],e[o]=a}return e}function Bc(i,e){let t=e.length*2;if(i.length<t)throw new Error("not_enough_cards");let n={},s=0;for(let r of e)n[r]=[];for(let r=0;r<2;r+=1)for(let o of e)n[o].push(i[s]),s+=1;return{deck:i.slice(s),holeCardsByUserId:n}}function Pb(i){if(typeof i=="string")return i;if(!i||typeof i!="object"||Array.isArray(i))return null;let e=Rb[i.r],t=typeof i.s=="string"?i.s.trim().toUpperCase():"";return!e||!t?null:`${e}${t}`}function Ys(i){return Array.isArray(i)?i.map(Pb).filter(e=>typeof e=="string"&&e.length>0):[]}function Np(i){if(!i||typeof i!="object"||Array.isArray(i))return{};let e={};for(let[t,n]of Object.entries(i))e[t]=Ys(n);return e}function qs(i,e=0){let t=Number(i);return Number.isFinite(t)?Math.trunc(t):e}function Lb(i){if(!i||typeof i!="object")return 0;let e=Object.values(i).map(t=>qs(t,0)).filter(t=>t>0);return e.length===0?0:Math.max(...e)}function Up(i){let e=qs(i.currentBet,null);return e==null||e<0?Lb(i.betThisRoundByUserId):e}function Nb(i,e){let t=qs(i.lastRaiseSize,null);return t==null||t<=0?e>0?e:0:t}function gd(i){let e=qs(i?.bigBlind,0);return e>0?e:1}function Ub(i,e,t,n){return!i?.actedThisRoundByUserId?.[e]||t>=n}function Db(i,e){if(!i||!e||i.leftTableByUserId&&i.leftTableByUserId[e]||i.sitOutByUserId&&i.sitOutByUserId[e])return!1;let t=!!(i.foldedByUserId&&i.foldedByUserId[e]),n=!!(i.allInByUserId&&i.allInByUserId[e]);return!t&&!n}function Ob(i,e){if(!i||!e)return!1;let t=typeof i?.phase=="string"?i.phase:"",n=Lp.has(t)&&Array.isArray(i?.handSeats)&&i.handSeats.length>0?i.handSeats:i?.seats;return Array.isArray(n)?n.some(s=>s&&s.userId===e):!!(i.stacks&&typeof i.stacks=="object"&&Object.prototype.hasOwnProperty.call(i.stacks,e))}function Bb(i,e){let t=qs(i.stacks?.[e],0),n=qs(i.betThisRoundByUserId?.[e],0),s=Up(i),r=Nb(i,s),o=Math.max(0,s-n);if(t<=0)return{actions:[],toCall:o,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};if(o>0){let c=["FOLD","CALL"],u=t+n,h=s+r,d=u>0?Math.min(h,u):h,f=Ub(i,e,o,r)&&u>s;return f&&c.push("RAISE"),{actions:c,toCall:o,minRaiseTo:f?d:null,maxRaiseTo:u,maxBetAmount:null,minBetAmount:null}}let a=["FOLD","CHECK"];t>0&&a.push("BET");let l=Math.min(gd(i),t);return{actions:a,toCall:o,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:t,minBetAmount:l}}function Ks({statePublic:i,userId:e}={}){let t=i||{};if(!t||typeof t!="object"||Array.isArray(t))return{actions:[],toCall:null,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};let n=typeof t.phase=="string"?t.phase:"";if(!Lp.has(n))return{actions:[],toCall:null,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};if(!e||typeof e!="string")return{actions:[],toCall:null,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};if(!Ob(t,e)||!Db(t,e))return{actions:[],toCall:null,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};let s=typeof t.turnUserId=="string"?t.turnUserId:"";if(!s)return{actions:[],toCall:null,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};if(s!==e){let r=Math.max(0,Up(t)-qs(t.betThisRoundByUserId?.[e],0));return{actions:["FOLD"],toCall:r,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null}}return Bb(t,e)}function Dp({state:i,winnerUserId:e,potAmount:t,stacks:n,buildSidePots:s}){let r=i.contributionsByUserId??{},o=i.handSeats?.length?i.handSeats.map(d=>d.userId):Object.keys(r),a=s({contributionsByUserId:r,participantUserIds:o,eligibleUserIds:[e]}),l=a.find(d=>d.returnUserId&&d.returnUserId!==e),c=t-(l?.amount??0),u=[{amount:c,winners:[e],eligibleUserIds:[e]}],h={[e]:c};if(l){let d=l.returnUserId;if(!Object.hasOwn(n,d)||a.reduce((f,p)=>f+p.amount,0)!==t)throw new Error("showdown_invalid_uncalled_return");u.push({amount:l.amount,winners:[d],eligibleUserIds:[d],returnUserId:d}),h[d]=l.amount}return{potsAwarded:u,payouts:h}}var Fb=i=>{let e=Number(i);return!Number.isFinite(e)||e<=0?0:Math.floor(e)},kb=({contributionsByUserId:i,participantUserIds:e,eligibleUserIds:t})=>{let n=Array.isArray(e)?e:t;if(!Array.isArray(n)||n.length===0)return[];let s=i&&typeof i=="object"?i:{};return n.map(r=>({userId:r,contribution:Fb(s[r])}))},zb=i=>{if(!Array.isArray(i)||i.length<2)return null;let e=i.slice().sort((s,r)=>r.contribution-s.contribution),t=e[0],n=e[1].contribution;return t.contribution<=n?null:{userId:t.userId,amount:t.contribution-n,minContribution:n,maxContribution:t.contribution}},Fc=({contributionsByUserId:i,participantUserIds:e,eligibleUserIds:t})=>{if(!Array.isArray(t)||t.length===0)return[];let n=kb({contributionsByUserId:i,participantUserIds:e,eligibleUserIds:t}),s=new Set(t),r=zb(n),o=n.map(({userId:u,contribution:h})=>({userId:u,contribution:r?.userId===u?r.minContribution:h})),a=[...new Set(o.map(({contribution:u})=>u).filter(u=>u>0))].sort((u,h)=>u-h),l=[],c=0;return a.forEach(u=>{let h=o.filter(({contribution:p})=>p>=u).map(({userId:p})=>p),f=(u-c)*h.length;if(f>0){let p=h.filter(_=>s.has(_));if(p.length>0)l.push({amount:f,eligibleUserIds:p,minContribution:c,maxContribution:u});else if(l.length>0){let _=l[l.length-1];_.amount+=f,_.maxContribution=u}else l.push({amount:f,eligibleUserIds:t.slice(),minContribution:c,maxContribution:u})}c=u}),r&&l.push({amount:r.amount,eligibleUserIds:[r.userId],minContribution:r.minContribution,maxContribution:r.maxContribution,returnUserId:r.userId}),l};var Hb=i=>typeof i?.handId=="string"&&i.handId.trim()?i.handId.trim():"",Hi=(i,e)=>{let t=Number(e??0);if(!Number.isFinite(t)||t<0||Math.floor(t)!==t)throw new Error(`showdown_invalid_${i}`);return t},Vb=(i,e)=>{if(Array.isArray(i)&&i.length>0){let r=new Set,o=[];for(let a of i){if(typeof a!="string")throw new Error("showdown_invalid_seats");let l=a.trim();if(!l||r.has(l))throw new Error("showdown_invalid_seats");r.add(l),o.push(l)}return o}if(!Array.isArray(e?.seats))return[];let t=e.seats.slice().sort((r,o)=>Number(r?.seatNo??0)-Number(o?.seatNo??0)),n=[],s=new Set;for(let r of t){if(typeof r?.userId!="string")continue;let o=r.userId.trim();if(o){if(s.has(o))throw new Error("showdown_invalid_seats");s.add(o),n.push(o)}}return n},Gb=({state:i,seatUserIdsInOrder:e})=>{let t=Vb(e,i);if(t.length===0)throw new Error("showdown_invalid_seats");let n=i.stacks||{},s=[];for(let r of t)i.foldedByUserId?.[r]||i.leftTableByUserId?.[r]||i.sitOutByUserId?.[r]||Object.prototype.hasOwnProperty.call(n,r)&&(Hi("stack",n[r]),s.push(r));return{eligibleUserIds:s,seatOrder:t}},Wb=i=>{if(!Array.isArray(i.community))throw new Error("showdown_incomplete_community");if(i.community.length>5)throw new Error("showdown_invalid_community");if(i.community.length!==5)throw new Error("showdown_incomplete_community");return i.community.slice()},_d=i=>{let e=i&&typeof i=="object"&&!Array.isArray(i)?i:{},t={};for(let[n,s]of Object.entries(e))typeof n!="string"||!n.trim()||(t[n]=Hi("stack",s));return t},Xb=(i,e)=>{let t={},n=new Set([...Object.keys(i||{}),...Object.keys(e||{})]);for(let s of n){let r=Hi("stack",i?.[s]??0),a=Hi("stack",e?.[s]??0)-r;if(a<0)throw new Error("showdown_invalid_stack_delta");a>0&&(t[s]=a)}return t},qb=i=>{if(!Array.isArray(i))return[];let e=[],t=new Set;for(let n of i){if(typeof n!="string")continue;let s=n.trim();!s||t.has(s)||(t.add(s),e.push(s))}return e},Yb=i=>{let e={};if(!Array.isArray(i))return e;for(let t of i){let n=Hi("pot",t?.amount??0),s=qb(t?.winners);if(s.length===0||n===0)continue;let r=Math.floor(n/s.length),o=n-r*s.length,a=0;for(let l of s){let c=o>0?1:0;o>0&&(o-=1);let u=r+c;e[l]=(e[l]||0)+u,a+=u}if(a!==n)throw new Error("showdown_invalid_pot_distribution")}return e},Op=({state:i,handId:e})=>{let t=typeof i?.handSettlement?.handId=="string"&&i.handSettlement.handId.trim()?i.handSettlement.handId.trim():"";if(!t||t!==e)throw new Error("showdown_settlement_hand_mismatch")},yd=({state:i,handId:e,payouts:t,nowIso:n,klog:s})=>{if(i?.handSettlement)return Op({state:i,handId:e}),i;let r=typeof n=="string"?n:new Date().toISOString(),o={...i,phase:"SETTLED",turnUserId:null,turnStartedAt:null,turnDeadlineAt:null,handSettlement:{handId:e,settledAt:r,payouts:t}};return typeof s=="function"&&s("poker_hand_settled",{tableId:i?.tableId??null,handId:e,payouts:t}),o},Bp=({state:i,seatUserIdsInOrder:e,holeCardsByUserId:t,computeShowdown:n,awardPotsAtShowdown:s,klog:r,nowIso:o})=>{if(!i||typeof i!="object"||Array.isArray(i))return{nextState:i};let a=Hb(i),l=typeof i.showdown?.handId=="string"&&i.showdown.handId.trim()?i.showdown.handId.trim():"";if(i.showdown){if(!a)return{nextState:i};if(!l||l!==a)throw new Error("showdown_hand_mismatch");if(Hi("pot",i.pot)>0)throw new Error("showdown_pot_not_zero");if(i.handSettlement)return Op({state:i,handId:a}),{nextState:i};let m=Yb(i.showdown?.potsAwarded),g=Object.values(m).reduce((S,w)=>S+Hi("pot",w),0),v=Hi("pot",i.showdown?.potAwardedTotal??i.showdown?.potAwarded??0);if(g!==v)throw new Error("showdown_invalid_settlement_total");return typeof r=="function"&&r("poker_settlement_backfilled",{tableId:i?.tableId??null,handId:a,reason:"missing_handSettlement"}),{nextState:yd({state:i,handId:a,payouts:m,nowIso:o,klog:r})}}if(!a)throw new Error("showdown_missing_hand_id");let{eligibleUserIds:c,seatOrder:u}=Gb({state:i,seatUserIdsInOrder:e});if(c.length===0)return typeof r=="function"&&r("poker_showdown_no_eligible",{handId:i.handId??null}),{nextState:i};if(c.length===1){let m=c[0],g=Hi("pot",i.pot),v={..._d(i.stacks)},{potsAwarded:S,payouts:w}=Dp({state:i,winnerUserId:m,potAmount:g,stacks:v,buildSidePots:Fc});for(let[y,b]of Object.entries(w))v[y]+=b;let T=typeof o=="string"?o:new Date().toISOString(),M={...i,stacks:v,pot:0,showdown:{winners:[m],potsAwarded:S,potAwardedTotal:g,potAwarded:g,reason:"all_folded",awardedAt:T,handId:a}};return{nextState:yd({state:M,handId:a,payouts:w,nowIso:o,klog:r})}}if(typeof s!="function")throw new Error("showdown_invalid_compute");if(typeof n!="function")throw new Error("showdown_invalid_compute");let h=Wb(i),d=_d(i.stacks),f=s({state:{...i,community:h,communityDealt:h.length,holeCardsByUserId:t},seatUserIdsInOrder:u,computeShowdown:n,nowIso:o});if(!f?.nextState?.showdown||!Array.isArray(f.nextState.showdown.winners))throw new Error("showdown_missing_result");let p=_d(f.nextState.stacks),_=Xb(d,p);return{nextState:yd({state:{...f.nextState,stacks:p,pot:0,showdown:{...f.nextState.showdown,handId:a}},handId:a,payouts:_,nowIso:o,klog:r})}};var xd=i=>i!==null&&typeof i=="object"&&!Array.isArray(i)&&Object.getPrototypeOf(i)===Object.prototype,Kb=["2","3","4","5","6","7","8","9","T","J","Q","K","A"],$b=["S","H","D","C"],sE=new Set(Kb);var rE=new Set($b);var kc=i=>{let e=Number(i??0);if(!Number.isFinite(e)||e<0)throw new Error("showdown_invalid_pot");return Math.floor(e)},jb=i=>!Array.isArray(i)||i.length===0?null:i.map(e=>{if(!xd(e)||!Array.isArray(e.eligibleUserIds))throw new Error("showdown_invalid_side_pots");return{amount:kc(e.amount),eligibleUserIds:e.eligibleUserIds.slice(),...typeof e.returnUserId=="string"&&e.returnUserId?{returnUserId:e.returnUserId}:{}}}),Zb=(i,e)=>e.filter(t=>typeof t=="string"&&!i.foldedByUserId?.[t]&&!i.leftTableByUserId?.[t]&&!i.sitOutByUserId?.[t]&&!i.pendingAutoSitOutByUserId?.[t]),Fp=({holeCardsByUserId:i,userId:e})=>{let t=i?.[e];if(!Array.isArray(t)||t.length!==2)throw new Error("showdown_missing_hole_cards");return t},kp=({state:i,seatUserIdsInOrder:e,computeShowdown:t,nowIso:n})=>{if(!i||typeof i!="object"||Array.isArray(i))throw new Error("showdown_invalid_state");if(!Array.isArray(e)||e.length===0)throw new Error("showdown_no_players");if(typeof t!="function")throw new Error("showdown_invalid_compute");let s=Zb(i,e);if(s.length===0)throw new Error("showdown_no_players");let r=Array.isArray(i.community)?i.community.slice():[];if(r.length!==5)throw new Error("showdown_invalid_community");let o=i.holeCardsByUserId||{},a=new Set(s);for(let v of s)Fp({holeCardsByUserId:o,userId:v});let l=jb(i.sidePots);!l&&xd(i.contributionsByUserId)&&(l=Fc({contributionsByUserId:i.contributionsByUserId,participantUserIds:e,eligibleUserIds:s}).map(v=>({amount:kc(v.amount),eligibleUserIds:v.eligibleUserIds.slice(),...v.returnUserId?{returnUserId:v.returnUserId}:{}})),l.length===0&&(l=null)),l||(l=[{amount:kc(i.pot??0),eligibleUserIds:s.slice()}]);let c={...i.stacks},u=[],h={},d=new Set,f=new Set(e),p=0;for(let v of l){let S=kc(v.amount),w=typeof v.returnUserId=="string"?v.returnUserId:"";if(w){if(!f.has(w)||v.eligibleUserIds.length!==1||v.eligibleUserIds[0]!==w)throw new Error("showdown_invalid_return");let L=Number(c[w]??0);if(!Number.isFinite(L))throw new Error("showdown_invalid_stack");c[w]=L+S,p+=S,u.push({amount:S,winners:[w],eligibleUserIds:[w],returnUserId:w});continue}let T=new Set(Array.isArray(v.eligibleUserIds)?v.eligibleUserIds:[]),M=e.filter(L=>a.has(L)&&T.has(L));if(M.length===0)throw new Error("showdown_pot_without_eligible_player");let y=M.map(L=>({userId:L,holeCards:Fp({holeCardsByUserId:o,userId:L})})),b=t({community:r,players:y}),C=Array.isArray(b?.winners)?b.winners:[];if(b?.handsByUserId&&typeof b.handsByUserId=="object"&&!Array.isArray(b.handsByUserId))for(let[L,B]of Object.entries(b.handsByUserId))typeof L!="string"||!L||!B||typeof B!="object"||Array.isArray(B)||(h[L]={category:B.category??null,name:B.name??null,ranks:Array.isArray(B.ranks)?B.ranks.slice():[],best5:Array.isArray(B.best5)?B.best5.slice():[]});if(C.length===0)throw new Error("showdown_no_winners");if(!C.every(L=>T.has(L)))throw new Error("showdown_winners_invalid");let P=e.filter(L=>C.includes(L));if(P.length===0)throw new Error("showdown_winners_invalid");let O=Math.floor(S/P.length),N=S-O*P.length;for(let L of P){let B=Number(c[L]??0);if(!Number.isFinite(B))throw new Error("showdown_invalid_stack");let z=N>0?1:0;N>0&&(N-=1),c[L]=B+O+z,d.add(L)}p+=S,u.push({amount:S,winners:P,eligibleUserIds:M})}let _=e.filter(v=>d.has(v)),m=typeof n=="string"?n:new Date().toISOString(),g={winners:_,potsAwarded:u,potAwardedTotal:p,potAwarded:p,reason:"computed",awardedAt:m};return Object.keys(h).length>0&&(g.handsByUserId=h),{nextState:{...i,stacks:c,pot:0,showdown:g},payout:{winners:_,potsAwarded:u,potAwardedTotal:p}}};var pt={HIGH_CARD:1,PAIR:2,TWO_PAIR:3,TRIPS:4,STRAIGHT:5,FLUSH:6,FULL_HOUSE:7,QUADS:8,STRAIGHT_FLUSH:9},Vi={1:"HIGH_CARD",2:"PAIR",3:"TWO_PAIR",4:"TRIPS",5:"STRAIGHT",6:"FLUSH",7:"FULL_HOUSE",8:"QUADS",9:"STRAIGHT_FLUSH"},Jb=i=>{if(typeof i=="number"&&Number.isInteger(i))return i>=2&&i<=14?i:null;if(typeof i!="string")return null;let e=i.trim().toUpperCase();if(e==="A")return 14;if(e==="K")return 13;if(e==="Q")return 12;if(e==="J")return 11;if(e==="T")return 10;if(/^\d+$/.test(e)){let t=Number(e);if(t>=2&&t<=10)return t}return null},Qb=i=>{if(typeof i!="string")return null;let e=i.trim();return e?e.toUpperCase():null},eM=i=>`${i.rank}-${i.suit}`,tM=i=>{if(!Array.isArray(i))throw new Error("invalid_card");if(i.length<5)throw new Error("insufficient_cards");let e=new Set;return i.map(t=>{if(!t||typeof t!="object")throw new Error("invalid_card");if(!("r"in t)||!("s"in t))throw new Error("invalid_card");let n=Jb(t.r),s=Qb(t.s);if(!n||!s)throw new Error("invalid_card");let r={rank:n,suit:s,raw:t},o=eM(r);if(e.has(o))throw new Error("duplicate_card");return e.add(o),r})},Gp=(i,e)=>{let t=Math.max(i.length,e.length);for(let n=0;n<t;n+=1){let s=(i[n]||0)-(e[n]||0);if(s!==0)return s>0?1:-1}return 0},zp=(i,e)=>i.rank!==e.rank?e.rank-i.rank:i.suit.localeCompare(e.suit),Hp=i=>{let e=new Set(i);e.has(14)&&e.add(1);for(let t=14;t>=5;t-=1){let n=!0;for(let s=0;s<5;s+=1)if(!e.has(t-s)){n=!1;break}if(n){let s=[];for(let r=0;r<5;r+=1)s.push(t-r);return{high:t,ranks:s}}}return null},Vp=(i,e)=>i.map(t=>{let n=t===1?14:t;return(e.get(n)||[])[0]}),Wp=i=>{let e=tM(i),t=e.slice().sort(zp),n=new Map,s=new Map;e.forEach(f=>{n.has(f.rank)||n.set(f.rank,[]),n.get(f.rank).push(f),s.has(f.suit)||s.set(f.suit,[]),s.get(f.suit).push(f)}),n.forEach(f=>f.sort((p,_)=>p.suit.localeCompare(_.suit))),s.forEach(f=>f.sort(zp));let r=Array.from(n.keys()).sort((f,p)=>p-f),o={4:[],3:[],2:[],1:[]};r.forEach(f=>{let p=n.get(f).length;o[p]||(o[p]=[]),o[p].push(f)});let a=null,l=Array.from(s.keys()).sort();if(l.forEach(f=>{let p=s.get(f);if(p.length<5)return;let _=Array.from(new Set(p.map(S=>S.rank))).sort((S,w)=>w-S),m=Hp(_);if(!m)return;let g=new Map;p.forEach(S=>{g.has(S.rank)||g.set(S.rank,[]),g.get(S.rank).push(S)}),g.forEach(S=>S.sort((w,T)=>w.suit.localeCompare(T.suit)));let v={high:m.high===1?5:m.high,ranks:m.ranks,suit:f,cards:Vp(m.ranks,g)};if(!a){a=v;return}if(v.high>a.high){a=v;return}v.high===a.high&&f.localeCompare(a.suit)<0&&(a=v)}),a){let f=[a.high===1?5:a.high];return{category:pt.STRAIGHT_FLUSH,name:Vi[pt.STRAIGHT_FLUSH],ranks:f,best5:a.cards.map(p=>p.raw),key:`${pt.STRAIGHT_FLUSH}:${f.join(",")}`}}if(o[4].length){let f=o[4][0],p=n.get(f).slice(0,4),_=t.find(g=>g.rank!==f),m=[f,_.rank];return{category:pt.QUADS,name:Vi[pt.QUADS],ranks:m,best5:[...p,_].map(g=>g.raw),key:`${pt.QUADS}:${m.join(",")}`}}if(o[3].length){let f=o[3][0],p=o[2].find(_=>_!==f)||o[3][1];if(p){let _=n.get(f).slice(0,3),m=n.get(p).slice(0,2),g=[f,p];return{category:pt.FULL_HOUSE,name:Vi[pt.FULL_HOUSE],ranks:g,best5:[..._,...m].map(v=>v.raw),key:`${pt.FULL_HOUSE}:${g.join(",")}`}}}let c=null;if(l.forEach(f=>{let p=s.get(f);if(p.length<5)return;let _=p.slice(0,5),m=_.map(v=>v.rank);if(!c){c={suit:f,ranks:m,cards:_};return}let g=Gp(m,c.ranks);if(g>0){c={suit:f,ranks:m,cards:_};return}g===0&&f.localeCompare(c.suit)<0&&(c={suit:f,ranks:m,cards:_})}),c)return{category:pt.FLUSH,name:Vi[pt.FLUSH],ranks:c.ranks,best5:c.cards.map(f=>f.raw),key:`${pt.FLUSH}:${c.ranks.join(",")}`};let u=Hp(r);if(u){let f=[u.high===1?5:u.high],p=Vp(u.ranks,n);return{category:pt.STRAIGHT,name:Vi[pt.STRAIGHT],ranks:f,best5:p.map(_=>_.raw),key:`${pt.STRAIGHT}:${f.join(",")}`}}if(o[3].length){let f=o[3][0],p=n.get(f).slice(0,3),_=t.filter(g=>g.rank!==f).slice(0,2),m=[f,..._.map(g=>g.rank)];return{category:pt.TRIPS,name:Vi[pt.TRIPS],ranks:m,best5:[...p,..._].map(g=>g.raw),key:`${pt.TRIPS}:${m.join(",")}`}}if(o[2].length>=2){let f=o[2][0],p=o[2][1],_=n.get(f).slice(0,2),m=n.get(p).slice(0,2),g=t.find(S=>S.rank!==f&&S.rank!==p),v=[f,p,g.rank];return{category:pt.TWO_PAIR,name:Vi[pt.TWO_PAIR],ranks:v,best5:[..._,...m,g].map(S=>S.raw),key:`${pt.TWO_PAIR}:${v.join(",")}`}}if(o[2].length){let f=o[2][0],p=n.get(f).slice(0,2),_=t.filter(g=>g.rank!==f).slice(0,3),m=[f,..._.map(g=>g.rank)];return{category:pt.PAIR,name:Vi[pt.PAIR],ranks:m,best5:[...p,..._].map(g=>g.raw),key:`${pt.PAIR}:${m.join(",")}`}}let h=t.slice(0,5),d=h.map(f=>f.rank);return{category:pt.HIGH_CARD,name:Vi[pt.HIGH_CARD],ranks:d,best5:h.map(f=>f.raw),key:`${pt.HIGH_CARD}:${d.join(",")}`}},Xp=(i,e)=>i.category!==e.category?i.category>e.category?1:-1:Gp(i.ranks,e.ranks);var qp=i=>i!==null&&typeof i=="object"&&!Array.isArray(i)&&Object.getPrototypeOf(i)===Object.prototype,nM=i=>{if(typeof i=="number"&&Number.isInteger(i))return i>=2&&i<=14?i:null;if(typeof i!="string")return null;let e=i.trim().toUpperCase();if(e==="A")return 14;if(e==="K")return 13;if(e==="Q")return 12;if(e==="J")return 11;if(e==="T")return 10;if(/^\d+$/.test(e)){let t=Number(e);return t>=2&&t<=10?t:null}return null},iM=new Set(["H","D","C","S"]),sM=i=>{if(typeof i!="string")return null;let e=i.trim().toUpperCase();return iM.has(e)?e:null},rM=i=>{let e=nM(i?.r),t=sM(i?.s);return!e||!t?"":`${e}-${t}`},Yp=(i,e)=>{if(!Array.isArray(i))return{ok:!1};for(let t of i){if(!qp(t))return{ok:!1};let n=rM(t);if(!n||e.has(n))return{ok:!1};e.add(n)}return{ok:!0}},oM=(i,e)=>{if(!Array.isArray(i)||i.length===0)return{ok:!1};let t=new Set;for(let n of i){if(!qp(n))return{ok:!1};if(typeof n.userId!="string"||!n.userId.trim())return{ok:!1};if(t.has(n.userId))return{ok:!1};if(t.add(n.userId),!Array.isArray(n.holeCards)||n.holeCards.length!==2)return{ok:!1};if(!Yp(n.holeCards,e).ok)return{ok:!1}}return{ok:!0}},Kp=({community:i,players:e})=>{try{if(!Array.isArray(i)||i.length!==5)throw new Error("invalid_state");let t=new Set;if(!Yp(i,t).ok)throw new Error("invalid_state");if(!oM(e,t).ok)throw new Error("invalid_state");let n={},s=null,r=[];for(let o of e){let a=o.holeCards.slice(),l=i.concat(a),c=Wp(l);if(n[o.userId]={category:c.category,name:c.name,ranks:c.ranks,best5:c.best5,key:c.key},!s){s=c,r.push(o.userId);continue}let u=Xp(c,s);u>0?(s=c,r.length=0,r.push(o.userId)):u===0&&r.push(o.userId)}if(!r.length)throw new Error("invalid_state");return{winners:r,handsByUserId:n}}catch(t){throw t?.message==="invalid_state"?t:new Error("invalid_state")}};var aM=new Set(["FOLD","CHECK","CALL","BET","RAISE"]),lM={PREFLOP:"FLOP",FLOP:"TURN",TURN:"RIVER"},cM=new Set(["PREFLOP","FLOP","TURN","RIVER"]);function $p(i){return Number.isFinite(i)?Math.trunc(i):null}function uM(i){if(typeof i!="string")return null;let e=i.trim().toUpperCase();return aM.has(e)?e:null}function Zp(i){return{...i,stacks:{...i.stacks||{}},toCallByUserId:{...i.toCallByUserId||{}},betThisRoundByUserId:{...i.betThisRoundByUserId||{}},actedThisRoundByUserId:{...i.actedThisRoundByUserId||{}},lastBettingRoundActionByUserId:{...i.lastBettingRoundActionByUserId||{}},foldedByUserId:{...i.foldedByUserId||{}},contributionsByUserId:{...i.contributionsByUserId||{}},sidePots:Array.isArray(i.sidePots)?i.sidePots.slice():[],community:Array.isArray(i.community)?i.community.slice():[],deck:Array.isArray(i.deck)?i.deck.slice():[]}}function Jp(i){if(typeof i!="string")return null;let e=i.trim().toUpperCase();if(!/^(10|[2-9TJQKA])[CDHS]$/.test(e))return null;let t=e.slice(-1),n=e.slice(0,-1),s=n==="A"?14:n==="K"?13:n==="Q"?12:n==="J"?11:n==="T"?10:Number(n);return!Number.isInteger(s)||s<2||s>14?null:{r:s,s:t}}function hM(i){let e=Object.entries(i||{}),t={};for(let[n,s]of e){if(typeof n!="string"||!Array.isArray(s))continue;let r=s.map(Jp);r.length===2&&r.every(Boolean)&&(t[n]=r)}return t}function bd(i){return to(i).map(e=>e.userId)}function Qp(i,e){let t=typeof i?.handSeed=="string"?i.handSeed.trim():"",n=bd(i);if(!t||n.length===0||!Number.isInteger(e)||e<0||e>5)return null;try{let s=Bc(Oc(t),n),r=Ys(s.deck);return{community:r.slice(0,e),deck:r.slice(e)}}catch{return null}}function dM(i){let e=Array.isArray(i?.community)?i.community.slice():[];if(e.length===5)return e;let t=Qp(i,5);return Array.isArray(t?.community)&&t.community.length===5?t.community:e}function fM(i){return bd(i).filter(e=>!i.foldedByUserId?.[e]&&!i.leftTableByUserId?.[e]&&!i.sitOutByUserId?.[e])}function vd(i,e){if(!(typeof i.handId=="string"?i.handId:""))return i;let n=dM(i),s=Bp({state:{...i,pot:Number(i.potTotal??i.pot??0),community:n.map(Jp).filter(Boolean)},seatUserIdsInOrder:bd(i),holeCardsByUserId:hM(i.holeCardsByUserId),computeShowdown:Kp,awardPotsAtShowdown:kp,nowIso:e});return!s?.nextState||s.nextState===i?i:{...i,...s.nextState,phase:"SETTLED",turnUserId:null,turnStartedAt:null,turnDeadlineAt:null,community:n,communityDealt:n.length,holeCardsByUserId:{...i.holeCardsByUserId||{}},deck:Array.isArray(i.deck)?i.deck.slice():[],potTotal:Number(s.nextState.pot??i.potTotal??0),sidePots:[]}}function pM(i){return fM(i).length<=1}function mM(i){return i.phase==="RIVER"&&Hc(i)}function to(i){let e=typeof i?.phase=="string"?i.phase:"",t=cM.has(e)&&Array.isArray(i?.handSeats)&&i.handSeats.length>0?i.handSeats:i?.seats;return(Array.isArray(t)?t:[]).filter(n=>typeof n?.userId=="string"&&Number.isInteger(n?.seatNo)).slice().sort((n,s)=>n.seatNo-s.seatNo||n.userId.localeCompare(s.userId))}function zc(i,e){return i.foldedByUserId?.[e]||i.leftTableByUserId?.[e]||i.sitOutByUserId?.[e]?!1:Number(i.stacks?.[e]??0)>0}function gM(i,e){let t=to(i);if(t.length===0)return null;let n=t.map(r=>r.userId).filter(r=>zc(i,r));if(n.length===0)return null;if(n.length===1){let r=n[0];return Number(i.toCallByUserId?.[r]??0)>0?r:null}let s=t.findIndex(r=>r.userId===e);if(s===-1)return n[0];for(let r=1;r<=t.length;r+=1){let o=t[(s+r)%t.length];if(zc(i,o.userId))return o.userId}return null}function _M(i){let e=Number(i.currentBet??0);for(let t of to(i)){let n=t.userId,s=Number(i.betThisRoundByUserId?.[n]??0);i.toCallByUserId[n]=Math.max(0,e-s)}}function Hc(i){let t=to(i).filter(s=>zc(i,s.userId));return t.length===0?!0:t.length===1?Number(i.toCallByUserId?.[t[0].userId]??0)===0:t.every(s=>Number(i.toCallByUserId?.[s.userId]??0)===0)?Number(i.currentBet??0)>0?!0:t.every(s=>i.actedThisRoundByUserId?.[s.userId]===!0):!1}function yM(i){return typeof i=="string"?lM[i]??null:null}function jp(i,e){let t=Number.isInteger(e)&&e>0?e:0;if(t===0)return;let n=Array.isArray(i.deck)?i.deck:[],s=Array.isArray(i.community)?i.community:[],r=Number.isInteger(i.communityDealt)?Math.max(s.length,Math.min(5,i.communityDealt)):s.length,o=Math.min(5,r+t),a=Math.max(0,o-s.length),l=n.slice(0,a);if(l.length===a){i.community=s.concat(l),i.deck=n.slice(l.length),i.communityDealt=o;return}let c=Qp(i,o);if(Array.isArray(c?.community)&&c.community.length===o){i.community=c.community,i.deck=Array.isArray(c.deck)?c.deck:[],i.communityDealt=o;return}i.community=s.concat(l),i.deck=n.slice(l.length),i.communityDealt=Math.max(r,i.community.length)}function xM(i){i.currentBet=0;for(let e of to(i)){let t=e.userId;i.betThisRoundByUserId[t]=0,i.toCallByUserId[t]=0,i.actedThisRoundByUserId[t]=!1,i.lastBettingRoundActionByUserId[t]=null}}function vM({action:i,stackAfterAction:e}){return i==="FOLD"?"fold":i==="CHECK"?"check":e<=0?"all_in":i==="CALL"?"call":i==="BET"||i==="RAISE"?"raise":null}function bM(i){let e=to(i);if(e.length===0)return null;let t=Number(i.dealerSeatNo??0),n=e.findIndex(r=>r.seatNo===t),s=n===-1?0:(n+1)%e.length;for(let r=0;r<e.length;r+=1){let o=e[(s+r)%e.length];if(zc(i,o.userId))return o.userId}return null}function MM(i){if(!Hc(i))return!1;let e=yM(i.phase);return e?(i.phase=e,e==="FLOP"?jp(i,3):jp(i,1),xM(i),i.turnUserId=bM(i),!0):(i.turnUserId=null,!0)}function em(i,e){let t=!1;for(;Hc(i);){if(i.phase==="RIVER")return{advanced:!0,settled:!0,state:vd(i,e)};if(!MM(i))break;t=!0}return{advanced:t,settled:!1,state:i}}function SM(i,e=null){if(i?.phase!=="PREFLOP"||!Array.isArray(i.handSeats)||i.handSeats.length!==2||typeof i.handId!="string"||!i.handId.trim()||i.handSettlement||i.showdown||i.communityDealt!==0||!Array.isArray(i.community)||i.community.length||i.sidePots!=null&&(!Array.isArray(i.sidePots)||i.sidePots.length)||!Number.isSafeInteger(i.potTotal)||!Number.isSafeInteger(i.currentBet)||!Number.isSafeInteger(i.bigBlind)||i.bigBlind<=0)return!1;let[t,n]=i.handSeats;if(!t?.userId||!n?.userId||t.userId===n.userId||t.seatNo===n.seatNo)return!1;let{stacks:s,contributionsByUserId:r}=i,o=i.handSeats.find(a=>a.seatNo===i.dealerSeatNo);if(!o||i.turnUserId!=null&&i.turnUserId!==o.userId||Object.keys(r??{}).length!==2||Object.keys(i.handStartStacksByUserId??{}).length!==2)return!1;for(let{userId:a,seatNo:l}of i.handSeats){let c=l===o.seatNo?e:i.bigBlind,u=i.handStartStacksByUserId?.[a],h=r?.[a];if(typeof a!="string"||!a.trim()||!Number.isInteger(l)||l<1||i.actedThisRoundByUserId?.[a]!==!1||i.foldedByUserId?.[a]!==!1||i.lastBettingRoundActionByUserId?.[a]!=null||i.leftTableByUserId?.[a]||i.sitOutByUserId?.[a]||i.pendingAutoSitOutByUserId?.[a]||!Number.isSafeInteger(s?.[a])||s[a]<0||!Number.isSafeInteger(u)||u<=0||!Number.isSafeInteger(h)||h+s[a]!==u||h!==i.betThisRoundByUserId?.[a]||i.toCallByUserId?.[a]!==i.currentBet-h||(c===null?h<=0||h>=i.bigBlind:h!==Math.min(c,u)))return!1}return r[t.userId]+r[n.userId]===i.potTotal&&Math.max(r[t.userId],r[n.userId])===i.currentBet}function ua(i){return i?.phase==="PREFLOP"&&Array.isArray(i.handSeats)&&i.handSeats.length===2&&i.handSeats.some(e=>i.stacks?.[e?.userId]===0)&&SM(i)&&Hc(i)}function tm(i,e){if(!ua(i))throw new Error("invalid_blind_runout");return em(Zp(i),e).state}function Md({pokerState:i,userId:e,action:t,amount:n,nowIso:s="1970-01-01T00:00:00.000Z"}){if(!i||typeof i!="object"||Array.isArray(i))return{ok:!1,reason:"invalid_state"};if(typeof i.phase!="string"||!["PREFLOP","FLOP","TURN","RIVER"].includes(i.phase))return{ok:!1,reason:"unsupported_phase"};if(typeof e!="string"||e.trim()==="")return{ok:!1,reason:"invalid_actor"};let r=uM(t);if(!r)return{ok:!1,reason:"unsupported_action"};let o=Ks({statePublic:i,userId:e});if(!o.actions.includes(r))return{ok:!1,reason:"illegal_action"};let a=Zp(i),l=r==="FOLD"&&a.turnUserId!==e,c=Number(a.stacks?.[e]??0),u=Number(a.betThisRoundByUserId?.[e]??0),h=Math.max(0,Number(o.toCall??0)),d=0;if(r==="FOLD")a.foldedByUserId[e]=!0,a.actedThisRoundByUserId[e]=!0;else if(r==="CHECK")a.actedThisRoundByUserId[e]=!0;else if(r==="CALL")d=Math.max(0,Math.min(c,h)),a.stacks[e]=c-d,a.betThisRoundByUserId[e]=u+d,a.contributionsByUserId[e]=Number(a.contributionsByUserId[e]??0)+d,a.potTotal=Number(a.potTotal??0)+d,a.actedThisRoundByUserId[e]=!0;else if(r==="BET"){let p=$p(n),_=Number(o.minBetAmount??1);if(!Number.isInteger(p)||p<_||p>c)return{ok:!1,reason:"invalid_amount"};d=p;let m=u+d;a.stacks[e]=c-d,a.betThisRoundByUserId[e]=m,a.currentBet=Math.max(Number(a.currentBet??0),m),a.lastRaiseSize=Math.max(gd(a),d),a.contributionsByUserId[e]=Number(a.contributionsByUserId[e]??0)+d,a.potTotal=Number(a.potTotal??0)+d,a.actedThisRoundByUserId[e]=!0}else if(r==="RAISE"){let p=$p(n),_=Number(o.minRaiseTo??0),m=Number(o.maxRaiseTo??0);if(!Number.isInteger(p)||p<_||p>m||p<=u)return{ok:!1,reason:"invalid_amount"};d=p-u,a.stacks[e]=c-d,a.betThisRoundByUserId[e]=p;let g=Number(a.currentBet??0);a.currentBet=Math.max(g,p);let v=p-g,S=Number(a.lastRaiseSize??0);v>=S&&(a.lastRaiseSize=v),a.contributionsByUserId[e]=Number(a.contributionsByUserId[e]??0)+d,a.potTotal=Number(a.potTotal??0)+d,a.actedThisRoundByUserId[e]=!0}if(a.lastBettingRoundActionByUserId[e]=vM({action:r,stackAfterAction:Number(a.stacks?.[e]??0)}),_M(a),pM(a))return{ok:!0,action:r,state:vd(a,s)};if(l)return a.turnUserId=i.turnUserId,{ok:!0,action:r,state:a};if(mM(a))return{ok:!0,action:r,state:vd(a,s)};let f=em(a,s);return f.settled?{ok:!0,action:r,state:f.state}:(f.advanced||(a.turnUserId=gM(a,e)),{ok:!0,action:r,state:a})}var wM=2e4;function TM(i){let e=Number(i);return!Number.isFinite(e)||e<=0?wM:Math.trunc(e)}var xE=TM(void 0);var nm="POKER_BOT_BANKROLL";var Sd=Object.freeze([100,500,1e3,5e3,1e4,5e4,1e5,5e5,1e6,5e6,1e7]);function im(i,e={}){let t=Number(i),n=Object.prototype.hasOwnProperty.call(e,"poolClass"),s=typeof e.poolClass=="string"?e.poolClass.trim().toUpperCase():"";if(n)return s!=="NORMAL"&&s!=="SLOW"||!Sd.includes(t)?null:s==="SLOW"?`POKER_BOT_SLOW_BANKROLL_${t}`:t===500?nm:`POKER_BOT_BANKROLL_${t}`;let{legacySystemKey:r="TREASURY"}=e;return t===100?(typeof r=="string"?r.trim():"")||"TREASURY":t===500?nm:null}var bE=Object.freeze((()=>{let i=[];for(let e of Sd){let t=im(e,{poolClass:"NORMAL"}),n=im(e,{poolClass:"SLOW"});t&&i.push(t),n&&i.push(n)}return[...new Set(i)]})());var AM=2;var EM=2;function RM(i,e,t){return`ws_hand_${i}_${e}_${t}`}function CM(i,e,t){return`ws_seed_${i}_${e}_${t}`}function IM(i){return(Array.isArray(i?.members)?i.members:[]).filter(t=>typeof t?.userId=="string"&&Number.isInteger(t?.seat)).slice().sort((t,n)=>t.seat-n.seat||t.userId.localeCompare(n.userId))}function sm(i,e,{isBot:t=!1}={}){let n=Number(e?.[i]??0),s=t?EM:1;return Number.isFinite(n)&&n>=s}function rm(i,e=null){let t=IM(i).filter(n=>!i?.pokerState?.inactivityEjectionByUserId?.[n.userId]&&!i?.pokerState?.sitOutByUserId?.[n.userId]&&!i?.pokerState?.leftTableByUserId?.[n.userId]);return!e||typeof e!="object"||Array.isArray(e)?t:t.filter(n=>sm(n.userId,e,{isBot:i?.seatDetailsByUserId?.[n.userId]?.isBot===!0}))}function PM(i){let e=Number(i?.sb),t=Number(i?.bb);return Number.isInteger(e)&&e>0&&Number.isInteger(t)&&t>e?{smallBlind:e,bigBlind:t}:{smallBlind:1,bigBlind:2}}function wd({tableId:i,coreState:e,dealerSeatNo:t=null,startingStacks:n=null,handVersion:s=null,stakes:r=null}){let o=rm(e,n);if(o.length<AM)return null;let a={inactivityEjectionByUserId:{...e.pokerState?.inactivityEjectionByUserId||{}},missedTurnsByUserId:{},pendingAutoSitOutByUserId:{},sitOutByUserId:{}};for(let K of Object.keys(e.seats||{})){if(!Number.isInteger(e.seats[K])||e.seats[K]<1||e.pokerState?.leftTableByUserId?.[K])continue;let ie=e.pokerState?.missedTurnsByUserId?.[K];Number.isInteger(ie)&&ie>=0&&(a.missedTurnsByUserId[K]=ie);for(let me of["pendingAutoSitOutByUserId","sitOutByUserId"])e.pokerState?.[me]?.[K]===!0&&(a[me][K]=!0)}let l=o.map(K=>K.userId),c=Number.isInteger(t)?Math.max(0,o.findIndex(K=>K.seat===t)):0,u=o.length===2,h=u?c:(c+1)%o.length,d=(h+1)%o.length,f=u?c:(d+1)%o.length,p=o[h]?.userId??null,_=o[d]?.userId??null,m=o[f]?.userId??o[c]?.userId??null,g=Number.isInteger(s)?s:e.version,v=CM(i,g,o.length),S=Oc(v),w=Bc(S,l),T=Object.fromEntries(l.map(K=>{let ie=Number(n?.[K]);return[K,Number.isSafeInteger(ie)&&ie>=0?ie:null]}));if(Object.values(T).some(K=>K===null))return null;let M={...T},y=Object.fromEntries(l.map(K=>[K,0])),b=Object.fromEntries(l.map(K=>[K,0])),C=Object.fromEntries(l.map(K=>[K,!1])),E=Object.fromEntries(l.map(K=>[K,null])),P=Object.fromEntries(l.map(K=>[K,!1])),O=Object.fromEntries(l.map(K=>[K,0])),N=(K,ie)=>{if(!K||!Number.isFinite(ie)||ie<=0)return 0;let me=Number(T[K]??0),Y=Math.max(0,Math.min(me,Math.trunc(ie)));return T[K]=me-Y,y[K]=Y,O[K]=Y,Y},{smallBlind:L,bigBlind:B}=PM(r),z=N(p,L),H=N(_,B),X=Math.max(z,H);for(let K of l)b[K]=Math.max(0,X-Number(y[K]??0));let V=o.map(K=>({userId:K.userId,seatNo:K.seat})),Z={...a,roomId:e.roomId||i,handId:RM(i,g,o.length),handSeed:v,phase:"PREFLOP",dealerSeatNo:o[c]?.seat??null,turnUserId:m,seats:V.map(K=>({...K})),handSeats:V,community:[],communityDealt:0,potTotal:z+H,sidePots:[],currentBet:X,bigBlind:B,lastRaiseSize:B,stacks:T,handStartStacksByUserId:M,toCallByUserId:b,betThisRoundByUserId:y,actedThisRoundByUserId:C,lastBettingRoundActionByUserId:E,foldedByUserId:P,contributionsByUserId:O,holeCardsByUserId:Np(w.holeCardsByUserId),deck:Ys(w.deck),turnStartedAt:null,turnDeadlineAt:null};return ua(Z)&&(Z.turnUserId=null),Z}function LM({members:i,settledState:e,coreState:t=null}){if(!Array.isArray(i)||i.length===0)return null;let n=i.filter(a=>sm(a.userId,e?.stacks,{isBot:t?.seatDetailsByUserId?.[a.userId]?.isBot===!0}));if(n.length===0)return null;let s=Number(e?.dealerSeatNo),r=n.findIndex(a=>a.seat===s);if(r===-1)return n[0].seat;let o=(r+1)%n.length;return n[o]?.seat??n[0].seat}function om({tableId:i,coreState:e,settledState:t,nextVersion:n,stakes:s=null}){let r={...t?.sitOutByUserId||{}};for(let[d,f]of Object.entries(t?.pendingAutoSitOutByUserId||{}))f===!0&&(r[d]=!0);e={...e,pokerState:{...t,sitOutByUserId:r,pendingAutoSitOutByUserId:{}}};let o=rm(e,t?.stacks),a=LM({members:o,settledState:t,coreState:e}),l=wd({tableId:i,coreState:e,dealerSeatNo:a,startingStacks:t?.stacks,handVersion:n,stakes:s});if(!l)return null;let c={...l.stacks},u=t?.stacks&&typeof t.stacks=="object"&&!Array.isArray(t.stacks)?t.stacks:{};for(let[d,f]of Object.entries(u)){if(Object.prototype.hasOwnProperty.call(c,d))continue;let p=Number(f);Number.isInteger(p)&&p>=0&&(c[d]=p)}let h=t?.waitingForNextHandByUserId&&typeof t.waitingForNextHandByUserId=="object"&&!Array.isArray(t.waitingForNextHandByUserId)?{...t.waitingForNextHandByUserId}:{};for(let d of l.handSeats)delete h[d.userId];return{...l,stacks:c,waitingForNextHandByUserId:h}}function $s(i){return String(i??"").trim()}function Ad(i=Math.random){let e=Number(typeof i=="function"?i():i);return Number.isFinite(e)?Math.max(0,Math.min(.999999,e)):0}function NM(i){if(!i||typeof i!="object")return null;for(let e of["min","minimum","minAmount","amountMin","amount"]){let t=Number(i[e]);if(Number.isFinite(t))return t}return null}function UM(i,e){let t=$s(e).toUpperCase();for(let n of Array.isArray(i)?i:[]){if(typeof n=="string"&&n.toUpperCase()===t)return{type:t};if($s(n?.type||n?.action).toUpperCase()===t)return n}return null}function DM(i={}){let e=typeof i?.userId=="string"?i.userId:"",t=i?.privateState?.holeCardsByUserId?.[e],n=i?.state?.holeCardsByUserId?.[e];return Array.isArray(t)?t:Array.isArray(n)?n:[]}function am(i){let e=typeof i=="string"?i.trim().slice(0,-1).toUpperCase():i?.r;if(typeof e=="number"&&Number.isInteger(e))return e;if(e==="A")return 14;if(e==="K")return 13;if(e==="Q")return 12;if(e==="J")return 11;if(e==="T"||e==="10")return 10;let t=Number(e);return Number.isInteger(t)&&t>=2&&t<=14?t:0}function Gc(i){return typeof i=="string"?i.trim().slice(-1).toUpperCase():$s(i?.s).toUpperCase()}function Td(i){if(!Array.isArray(i)||i.length<2)return .45;let e=i.map(am).sort((a,l)=>l-a),t=Gc(i[0])&&Gc(i[0])===Gc(i[1]),n=e[0]===e[1],s=e[0]||0,r=e[1]||0;if(n)return s>=11?.95:s>=8?.78:.62;let o=(s+r)/28;return t&&(o+=.1),s>=14&&r>=10?o+=.2:s>=13&&r>=10&&(o+=.12),Math.abs(s-r)<=2&&(o+=.05),Math.max(.05,Math.min(.98,o))}function OM(i,e){let t=[...Array.isArray(i)?i:[],...Array.isArray(e)?e:[]];if(t.length<3)return Td(i);let n=new Map,s=new Map;for(let a of t){let l=am(a),c=Gc(a);l&&n.set(l,(n.get(l)||0)+1),c&&s.set(c,(s.get(c)||0)+1)}let r=[...n.values()].sort((a,l)=>l-a),o=Math.max(0,...s.values());return r[0]>=4?.98:r[0]>=3&&r[1]>=2?.94:o>=5?.9:r[0]>=3?.82:r[0]>=2&&r[1]>=2?.72:r[0]>=2?.58:Math.max(.1,Math.min(.55,Td(i)-.12+(o===4?.12:0)))}function BM(i){return i==="TIGHT"?{bet:.78,call:.55,bluff:.06,aggression:.28}:i==="LOOSE"?{bet:.62,call:.32,bluff:.18,aggression:.55}:{bet:.7,call:.43,bluff:.11,aggression:.38}}function lm(i={}){let e=Array.isArray(i?.actions)?i.actions:[],t=Number(i?.minRaiseTo),n=Number(i?.maxRaiseTo),s=Number(i?.maxBetAmount),r=Number(i?.minBetAmount),o=Number.isFinite(t)?Math.trunc(t):null,a=Number.isFinite(n)?Math.trunc(n):null,l=Number.isFinite(s)?Math.trunc(s):null,c=Number.isFinite(r)?Math.trunc(r):null,u=c>0?c:1;return e.map(h=>{let d=typeof h=="string"?h.toUpperCase():$s(h?.type||h?.action).toUpperCase();return d==="BET"&&l>0?{type:"BET",min:u,minAmount:u,amount:u,max:l,maxAmount:l}:d==="RAISE"&&o>0?{type:"RAISE",min:o,minAmount:o,amount:o,max:a,maxAmount:a}:h})}function Vc(i,e){for(let t of e){let n=UM(i,t);if(!n)continue;let s=NM(n);if(t==="BET"||t==="RAISE"){if(s==null)continue;let r=Math.trunc(s);if(r<=0)continue;return{type:t,amount:r}}return{type:t}}return null}function FM(i={}){let e=typeof i?.userId=="string"?i.userId:"",t=$s(i?.state?.lastBettingRoundActionByUserId?.[e]).toUpperCase();return t==="BET"||t==="RAISE"}function cm(i,e={}){let t=Array.isArray(e?.state?.seats)?e.state.seats.find(h=>h?.userId===e?.userId)?.botProfile:null,n=$s(e?.profile??e?.botProfile??t).toUpperCase()||"NORMAL",s=DM(e),o=$s(e?.state?.phase).toUpperCase()==="PREFLOP"?Td(s):OM(s,e?.state?.community),a=BM(n),l=Ad(e?.random),c=Number(e?.state?.toCallByUserId?.[e?.userId]??0),u=FM(e)?["BET","CALL","CHECK","FOLD"]:["BET","RAISE","CALL","CHECK","FOLD"];return o>=a.bet&&l<a.aggression||l<a.bluff?Vc(i,u):c<=0&&o>=a.call-.15?Vc(i,["CHECK","BET","CALL","FOLD"]):o>=a.call||l<a.call*.35?Vc(i,["CALL","CHECK","FOLD"]):Vc(i,["CHECK","FOLD","CALL"])}var Zs=["you","p1","p2","p3","p4","p5"],Ed={p1:"TIGHT",p2:"LOOSE",p3:"NORMAL",p4:"TIGHT",p5:"LOOSE"},Rd=500,kM=2;function js(i,e=0){let t={};for(let n of Zs)t[n]=Number(i?.[n]??e);return t}function zM(i){return i?{name:i.name==="STRAIGHT_FLUSH"&&i.ranks?.[0]===14?"ROYAL_FLUSH":i.name,cards:Ys(i.best5)}:{name:"HIGH_CARD",cards:[]}}function HM(i,e,t){let n=Ad(t),s=900+Math.floor(n*650);i.phase==="TURN"?s+=140:i.phase==="RIVER"&&(s+=280);let r=Math.max(0,Number(i.toCallByUserId?.[e]??0)),o=Math.max(0,Number(i.stacks?.[e]??0)),a=Math.max(1,Number(i.potTotal??1));if(r>0){let h=Math.min(1,r/Math.max(1,Math.min(a,o)));s+=240+Math.round(h*520)}(o<=Number(i.bigBlind??2)*5||r>0&&r>=o)&&(s+=180);let l=Math.max(900,Math.min(2600,Math.round(s))),[c,u]=i.foldedByUserId?.you?[450,900]:[700,1900];return Math.round(c+(l-900)/1700*(u-c))}function um(i){if(!i||i.phase==="SETTLED"||i.turnUserId!=="you")return{canFold:!1,canCheck:!1,call:0,minRaise:null,maxRaise:null,raiseKind:null,allIn:null};let e=Ks({statePublic:i,userId:"you"}),t=Array.isArray(e.actions)?e.actions:[],n=Math.max(0,Number(i.stacks?.you??0)),s=t.includes("FOLD"),r=t.includes("CHECK"),o=t.includes("CALL")?Math.min(n,Math.max(0,Number(e.toCall??0))):0;return t.includes("BET")?{canFold:s,canCheck:r,call:o,minRaise:e.minBetAmount,maxRaise:e.maxBetAmount,raiseKind:"BET",allIn:e.maxBetAmount}:t.includes("RAISE")?{canFold:s,canCheck:r,call:o,minRaise:e.minRaiseTo,maxRaise:e.maxRaiseTo,raiseKind:"RAISE",allIn:e.maxRaiseTo}:{canFold:s,canCheck:r,call:o,minRaise:null,maxRaise:null,raiseKind:null,allIn:null}}function VM(i,e){let t={};if(!Array.isArray(e)||e.length===0)return t;let n=Math.floor(i/e.length),s=i-n*e.length;for(let r of e){let o=s>0?1:0;s>0&&(s-=1),t[r]=n+o}return t}function hm({emit:i=async()=>{},random:e=Math.random,uuid:t=()=>globalThis.crypto.randomUUID(),now:n=Date.now,prepare:s=Cp}={}){let r=`table-${t()}`,o=0,a=null,l=!1,c=()=>new Date(n()).toISOString();function u(_,m=null){let g=Zs.map((w,T)=>({userId:w,seat:T+1})),v={},S={};for(let{userId:w,seat:T}of g)v[w]=T,S[w]=w==="you"?{isBot:!1,botProfile:"NORMAL"}:{isBot:!0,botProfile:Ed[w]};return{version:_,roomId:r,members:g,seats:v,seatDetailsByUserId:S,pokerState:m}}async function h(_){let m=Array.isArray(_.handSeats)&&_.handSeats.length>0?_.handSeats:Zs.map((L,B)=>({userId:L,seatNo:B+1})),g=Math.max(0,m.findIndex(L=>L.seatNo===_.dealerSeatNo)),v=m[g].userId,S=[];for(let L=1;L<=m.length;L+=1)S.push(m[(g+L)%m.length].userId);let w=js(_.handStartStacksByUserId);await i({type:"hand",handNo:o,button:v,order:S.slice(),stacks:{...w}});let T=S.filter(L=>Number(_.contributionsByUserId?.[L]??0)>0),M=m.length===2?v:T[0],y=m.length===2?S.find(L=>L!==v):T[1],b=Number(_.contributionsByUserId?.[M]??0),C=Number(_.contributionsByUserId?.[y]??0),E=js(null,0);E[M]=b;let P={...w,[M]:w[M]-b};await i({type:"blind",who:M,amount:b,bets:E,stacks:P,pot:b});let O={...E,[y]:C},N={...P,[y]:P[y]-C};await i({type:"blind",who:y,amount:C,bets:O,stacks:N,pot:b+C}),await i({type:"deal",order:S.slice(),you:_.holeCardsByUserId.you.slice()})}async function d(_,m,g){if(!(m.showdown?.reason==="all_folded")){let P=Array.isArray(_.community)?_.community.length:0,O=Array.isArray(m.community)?m.community:[];P<3&&O.length>=3&&await i({type:"street",street:"FLOP",cards:O.slice(0,3),board:O.slice(0,3),pot:g}),P<4&&O.length>=4&&await i({type:"street",street:"TURN",cards:O.slice(3,4),board:O.slice(0,4),pot:g}),P<5&&O.length>=5&&await i({type:"street",street:"RIVER",cards:O.slice(4,5),board:O.slice(0,5),pot:g});let N=m.showdown?.handsByUserId||{},L={},B={};for(let z of Zs)m.foldedByUserId?.[z]||(L[z]=m.holeCardsByUserId[z].slice(),B[z]=zM(N[z]));await i({type:"showdown",hands:L,best:B})}let S=Array.isArray(m.showdown?.potsAwarded)?m.showdown.potsAwarded:[],w=S.find(P=>typeof P?.returnUserId=="string"&&P.returnUserId),T=w?w.returnUserId:null,M=w?Number(w.amount??0):0;T&&M>0&&await i({type:"refund",who:T,amount:M});let y=[],b={};for(let P of S){if(typeof P?.returnUserId=="string"&&P.returnUserId)continue;let O=Number(P?.amount??0),N=Array.isArray(P?.winners)?P.winners.slice():[],L=VM(O,N),B=y[y.length-1];if(B&&B.winners.join()===N.join()){B.amount+=O;for(let z of N)B.shares[z]+=L[z]}else y.push({amount:O,winners:N,shares:L});for(let[z,H]of Object.entries(L))b[z]=(b[z]||0)+H}let C=Array.isArray(m.showdown?.winners)?m.showdown.winners.slice():[],E=js(m.stacks);await i({type:"award",pots:y,winners:C,amounts:b,stacks:{...E}}),await i({type:"end",handNo:o,stacks:{...E}})}async function f(_,m){let g=a,v=typeof m?.type=="string"?m.type.trim().toUpperCase():"",S=m?.amount,w=S==null?void 0:Number(S),T=Md({pokerState:g,userId:_,action:v,amount:w,nowIso:c()});if(!T.ok)return!1;let M=T.state;a=M;let y=Number(g.stacks[_]??0),b=Number(g.betThisRoundByUserId[_]??0),C=Math.max(0,Number(g.toCallByUserId[_]??0)),E=0;T.action==="CALL"?E=Math.max(0,Math.min(y,C)):T.action==="BET"?E=Math.trunc(w):T.action==="RAISE"&&(E=Math.trunc(w)-b);let P=js(g.stacks);P[_]=y-E;let O=js(g.betThisRoundByUserId);O[_]=b+E;let N=Number(g.potTotal??0)+E,L=E>0&&P[_]===0;if(await i({type:"action",who:_,action:T.action,allIn:L,amount:E,bets:O,stacks:P,pot:N}),M.phase==="SETTLED")return await d(g,M,N),!0;if(M.phase!==g.phase){let B=Array.isArray(g.community)?g.community.length:0;await i({type:"street",street:M.phase,cards:M.community.slice(B),board:M.community.slice(),pot:N})}return!0}async function p(){for(;a&&a.phase!=="SETTLED";){let _=a.turnUserId;if(_==="you"){await i({type:"turn",who:"you",legal:um(a)});return}if(!_||!Ed[_]){let w=a;if(!ua(w))throw new Error(`Unexpected turnUserId: ${_}`);let T=tm(w,c());a=T,await d(w,T,w.potTotal);return}await i({type:"turn",who:_});let m=HM(a,_,e);await i({type:"think",who:_,ms:m});let g=Ks({statePublic:a,userId:_}),v={...a,holeCardsByUserId:{[_]:a.holeCardsByUserId?.[_]}},S=cm(lm(g),{userId:_,profile:Ed[_],state:v,random:e});if(!S)throw new Error(`No legal bot decision for ${_}`);await f(_,S)}}return{async start(){if(l||a!==null)return!1;l=!0;try{o=1,await s(`ws_seed_${r}_${o}_${Zs.length}`);let _=wd({tableId:r,coreState:u(o),startingStacks:js(null,Rd)});if(!_)throw new Error("Table start deal failed");return a=_,await h(_),await p(),!0}finally{l=!1}},async act(_){if(l||!a||a.phase==="SETTLED"||a.turnUserId!=="you")return!1;l=!0;try{return await f("you",_)?(a.phase!=="SETTLED"&&await p(),!0):!1}finally{l=!1}},async next(){if(l||!a||a.phase!=="SETTLED")return!1;l=!0;try{let _=js(a.stacks);for(let g of Zs){let v=Number(_[g]??0);if(v<kM){let S=Rd-v;_[g]=Rd,await i({type:"rebuy",who:g,amount:S,stacks:{..._}})}}a={...a,stacks:_},o+=1,await s(`ws_seed_${r}_${o}_${Zs.length}`);let m=om({tableId:r,coreState:u(o,a),settledState:a,nextVersion:o});if(!m)throw new Error("Table next hand failed");return a=m,await h(m),await p(),!0}finally{l=!1}},legal(){return um(a)}}}var GM=["card_board_1","card_board_2","card_deal_1","card_deal_2","card_fold","card_shuffle","chips_allin","chips_bet_1","chips_bet_2","chips_payout","chips_pot_1","chips_pot_2","chips_win","dealer_flop","dealer_turn","dealer_river","dealer_all_in","dealer_winner","dealer_next_hand","dealer_welcome"],WM=i=>i[Math.floor(Math.random()*i.length)],Wc=class{constructor(){this.buffers={},this.on=!0,this.ctx=null}async start(){let e=window.AudioContext||window.webkitAudioContext;if(!e||this.ctx)return;let t=this.ctx=new e;this.master=t.createGain(),this.master.gain.value=this.on?1:0;let n=t.createDynamicsCompressor();n.threshold.value=-14,n.ratio.value=4,this.master.connect(n).connect(t.destination);let s=Math.floor(t.sampleRate*.42),r=t.createBuffer(2,s,t.sampleRate);for(let l=0;l<2;l+=1){let c=r.getChannelData(l),u=0;for(let h=0;h<s;h+=1)u+=(Math.random()*2-1-u)*.35,c[h]=u*Math.exp(-h/s*6.5)*(h<200?h/200:1)}this.room=t.createConvolver(),this.room.buffer=r;let o=t.createGain();o.gain.value=.32,this.room.connect(o).connect(this.master),this.noise=t.createBuffer(1,t.sampleRate*2,t.sampleRate);let a=this.noise.getChannelData(0);for(let l=0;l<a.length;l+=1)a[l]=Math.random()*2-1;this.air=this.bed("lowpass",170,.02),this.sleeve={bot:this.bed("bandpass",1500,0),you:this.bed("bandpass",1150,0)},window.addEventListener("blur",()=>t.suspend()),window.addEventListener("focus",()=>t.resume()),await t.resume(),await Promise.all(GM.map(async l=>{try{this.buffers[l]=await t.decodeAudioData(await(await fetch("assets/snd/"+l+".wav")).arrayBuffer())}catch{}}))}bed(e,t,n){let s=this.ctx,r=s.createBufferSource(),o=s.createBiquadFilter(),a=s.createGain();return r.buffer=this.noise,r.loop=!0,o.type=e,o.frequency.value=t,o.Q.value=.7,a.gain.value=n,r.connect(o).connect(a).connect(this.master),r.start(0,Math.random()),a.gain}toggle(){return this.on=!this.on,this.ctx&&this.master.gain.setTargetAtTime(this.on?1:0,this.ctx.currentTime,.03),this.on}out(e,t,n){let s=this.ctx,r=s.createGain(),o=s.createStereoPanner?s.createStereoPanner():s.createGain();return r.gain.value=n*1.35*(.62+.75*Math.max(0,t+.45)),o.pan&&(o.pan.value=Math.max(-.8,Math.min(.8,e*2.1))),r.connect(o),o.connect(this.master),o.connect(this.room),r}play(e,t=0,n=0,s=.6,r=0){let o=this.ctx&&this.buffers[Array.isArray(e)?WM(e):e];if(!o)return;let a=this.ctx.createBufferSource();a.buffer=o,a.playbackRate.value=.94+Math.random()*.12,a.connect(this.out(t,n,s)),a.start(this.ctx.currentTime+r)}voice(e,t,n){let s=this.ctx&&this.buffers[e];if(!s)return 0;let r=this.ctx.createBufferSource();return r.buffer=s,r.connect(this.out(t,n,.62)),r.start(),s.duration}burst(e,t,n,s,r,o,a=.004){if(!this.ctx)return;let l=this.ctx,c=l.currentTime,u=l.createBufferSource(),h=l.createBiquadFilter(),d=l.createGain();u.buffer=this.noise,h.type="bandpass",h.frequency.value=e,h.Q.value=t,d.gain.setValueAtTime(0,c),d.gain.linearRampToValueAtTime(s,c+a),d.gain.exponentialRampToValueAtTime(1e-4,c+n),u.connect(h).connect(d).connect(this.out(r,o,1)),u.start(c,Math.random()),u.stop(c+n+.02)}knock(e,t,n=.8){if(!this.ctx)return;let s=this.ctx,r=s.currentTime,o=s.createOscillator(),a=s.createGain();o.frequency.setValueAtTime(165,r),o.frequency.exponentialRampToValueAtTime(72,r+.07),a.gain.setValueAtTime(n,r),a.gain.exponentialRampToValueAtTime(1e-4,r+.13),o.connect(a).connect(this.out(e,t,1)),o.start(r),o.stop(r+.15),this.burst(620,1.2,.05,n*.5,e,t,.001)}flex(e,t){this.burst(2600,.9,.22,.05,e,t,.09),this.burst(5200,1.4,.03,.05,e,t)}snap(e,t){this.burst(3100,.8,.05,.16,e,t,.001)}moving(e,t){let n=this.sleeve&&this.sleeve[e];n&&n.setTargetAtTime(Math.min(.03,t*.028)*(e==="you"?1.15:.8),this.ctx.currentTime,.05)}};var dm={push:{fps:24,first:0,R:{at:[[-.1427,.1051,-.8145],[-.1438,.1015,-.8166],[-.146,.0959,-.8196],[-.1497,.0895,-.8228],[-.1549,.0824,-.826],[-.1611,.0749,-.829],[-.1674,.0671,-.8317],[-.1731,.0597,-.834],[-.1776,.0534,-.8358],[-.1806,.0489,-.8366],[-.1817,.0465,-.8359],[-.1801,.0455,-.8324],[-.175,.0444,-.8246],[-.1663,.0417,-.8113],[-.155,.037,-.7925],[-.1448,.0323,-.7692],[-.1396,.0307,-.7443],[-.138,.0324,-.7203],[-.1359,.036,-.6983],[-.1325,.0406,-.6779],[-.1301,.0461,-.6599],[-.1299,.0519,-.6469],[-.1311,.0572,-.64],[-.1329,.0603,-.6378],[-.134,.0603,-.6368],[-.1328,.0582,-.6318],[-.1306,.0573,-.6198],[-.1288,.0622,-.6043],[-.1249,.0735,-.5908],[-.1199,.0865,-.5795],[-.1174,.0968,-.5719],[-.1181,.1031,-.5708],[-.1216,.1056,-.5783],[-.128,.1028,-.5952],[-.135,.0938,-.6189],[-.1397,.0815,-.6463],[-.1395,.0703,-.6739],[-.1364,.0634,-.6934]],turn:[[.065,-.7424,-.6434,.175],[.057,-.7337,-.6466,.2008],[.046,-.72,-.6511,.2357],[.0358,-.7046,-.6564,.2672],[.0271,-.6893,-.6625,.292],[.0181,-.6751,-.669,.3105],[.0066,-.6628,-.6748,.3245],[-.0082,-.6525,-.6792,.3359],[-.0239,-.6429,-.6829,.3461],[-.0365,-.6329,-.6865,.3562],[-.0434,-.6247,-.6881,.3667],[-.0447,-.6243,-.6835,.3755],[-.0417,-.6369,-.6708,.3777],[-.0355,-.6628,-.6518,.3669],[-.0274,-.6947,-.6326,.3412],[-.022,-.7195,-.6184,.3152],[-.0237,-.7304,-.6085,.3092],[-.0302,-.7305,-.6055,.3143],[-.0368,-.7265,-.6096,.315],[-.0385,-.7214,-.6178,.3106],[-.0335,-.7124,-.631,.3052],[-.0263,-.6976,-.6489,.3026],[-.0219,-.6805,-.6675,.3014],[-.0207,-.6676,-.68,.3024],[-.0249,-.6655,-.6797,.3073],[-.0349,-.6765,-.6662,.3119],[-.0528,-.6916,-.6465,.3177],[-.0793,-.6999,-.6333,.3206],[-.0954,-.7036,-.6362,.3017],[-.0858,-.7045,-.6478,.2771],[-.0563,-.7012,-.6574,.2701],[-.0277,-.6983,-.6615,.2722],[-.0151,-.7026,-.6578,.271],[-.0156,-.7147,-.6457,.2682],[-.0189,-.7329,-.626,.2657],[-.0038,-.7485,-.6065,.2682],[.0208,-.7585,-.5937,.2679],[.0305,-.7639,-.5901,.2594]],digits:[[.768,.696,.001,-.039,-.149,.075,.065,-.022,.135,.238,.116,.243,.361,.214,.279],[.777,.72,.002,-.038,-.161,.065,.075,-.047,.12,.266,.091,.219,.339,.157,.241],[.785,.748,.005,-.041,-.178,.051,.083,-.08,.101,.306,.056,.187,.318,.082,.191],[.778,.755,.014,-.056,-.19,.041,.078,-.107,.085,.342,.025,.161,.327,.025,.152],[.751,.733,.037,-.084,-.19,.039,.058,-.121,.079,.369,.007,.149,.374,-.002,.133],[.707,.687,.075,-.124,-.174,.048,.028,-.123,.081,.389,.002,.151,.444,-.008,.127],[.659,.628,.121,-.168,-.143,.067,-0,-.117,.088,.406,.01,.165,.511,-.009,.123],[.616,.569,.165,-.209,-.102,.091,-.001,-.108,.098,.422,.03,.185,.552,-.014,.114],[.585,.519,.2,-.238,-.059,.115,-.001,-.096,.106,.425,.057,.203,.552,-.013,.105],[.566,.484,.222,-.238,-.026,.135,-.001,-.082,.111,.425,.088,.212,.552,.01,.109],[.557,.468,.231,-.238,-.005,.145,-.001,-.061,.113,.425,.123,.208,.524,.068,.133],[.553,.473,.23,-.238,.012,.143,-.001,-.026,.113,.425,.171,.195,.476,.157,.177],[.545,.497,.223,-.238,.045,.13,.003,.032,.115,.425,.242,.184,.431,.271,.238],[.525,.538,.216,-.227,.119,.115,.031,.123,.128,.409,.336,.183,.394,.397,.311],[.483,.591,.216,-.191,.259,.108,.094,.244,.164,.343,.438,.199,.355,.525,.393],[.418,.646,.226,-.169,.45,.113,.157,.37,.224,.267,.526,.241,.316,.635,.475],[.349,.689,.247,-.187,.633,.115,.164,.458,.287,.221,.577,.316,.307,.712,.536],[.306,.711,.272,-.224,.757,.104,.131,.488,.33,.21,.58,.418,.307,.764,.56],[.304,.726,.291,-.238,.819,.087,.125,.479,.345,.207,.555,.532,.307,.824,.543],[.327,.745,.295,-.238,.833,.077,.157,.458,.331,.199,.537,.645,.307,.906,.509],[.336,.757,.286,-.238,.808,.078,.182,.447,.286,.192,.542,.74,.307,.996,.497],[.315,.759,.267,-.238,.745,.083,.186,.458,.211,.194,.567,.809,.307,1.081,.533],[.286,.767,.236,-.237,.666,.087,.196,.488,.124,.206,.601,.853,.307,1.156,.599],[.258,.789,.211,-.218,.613,.095,.215,.523,.056,.218,.636,.882,.307,1.212,.644],[.233,.812,.22,-.176,.588,.107,.233,.542,.025,.213,.675,.903,.307,1.234,.632],[.243,.796,.235,-.139,.545,.119,.234,.53,.029,.208,.71,.9,.334,1.206,.565],[.293,.714,.227,-.149,.453,.129,.196,.475,.057,.238,.714,.831,.414,1.128,.457],[.341,.616,.205,-.194,.339,.135,.135,.384,.089,.288,.66,.666,.504,1.02,.327],[.376,.565,.182,-.221,.238,.134,.091,.289,.105,.324,.566,.438,.552,.914,.199],[.421,.55,.148,-.209,.158,.133,.069,.229,.103,.335,.482,.229,.552,.829,.097],[.463,.531,.103,-.176,.106,.141,.062,.204,.1,.321,.436,.103,.552,.775,.036],[.479,.509,.063,-.142,.084,.157,.067,.189,.109,.305,.416,.06,.552,.755,.01],[.458,.483,.044,-.12,.076,.174,.077,.172,.135,.318,.415,.06,.552,.76,.004],[.407,.443,.06,-.112,.073,.185,.093,.157,.164,.356,.427,.071,.552,.765,.007],[.363,.41,.1,-.096,.065,.192,.113,.156,.172,.394,.44,.071,.552,.748,.013],[.364,.387,.141,-.053,.056,.199,.132,.18,.15,.414,.449,.055,.552,.704,.017],[.425,.366,.165,-.002,.054,.208,.146,.217,.111,.411,.457,.031,.552,.641,.02],[.501,.36,.171,.006,.055,.211,.153,.244,.082,.403,.465,.015,.552,.589,.023]],grip:[[-.1002,.104,-.6645],[-.0959,.1008,-.6693],[-.0906,.0958,-.6761],[-.0869,.0894,-.6829],[-.0855,.0817,-.6886],[-.0856,.0726,-.6932],[-.0862,.0628,-.6973],[-.0862,.0531,-.7015],[-.0854,.0443,-.7058],[-.0837,.0372,-.7095],[-.081,.033,-.7115],[-.0771,.0323,-.7098],[-.0719,.0335,-.7021],[-.0663,.0332,-.6868],[-.0622,.028,-.664],[-.0594,.0192,-.638],[-.0557,.014,-.6147],[-.0521,.0137,-.5941],[-.0494,.0146,-.5746],[-.0473,.0154,-.5561],[-.0468,.0163,-.5397],[-.0479,.0166,-.5286],[-.0498,.0156,-.5245],[-.0518,.0137,-.5255],[-.0533,.0124,-.5268],[-.0514,.0148,-.5224],[-.0438,.024,-.5093],[-.0349,.039,-.49],[-.0315,.0547,-.4676],[-.032,.0692,-.4475],[-.0339,.0818,-.435],[-.0375,.0905,-.4314],[-.0443,.0954,-.437],[-.0543,.0973,-.4511],[-.0657,.0952,-.4722],[-.0759,.0906,-.4974],[-.0807,.0856,-.5237],[-.0792,.0807,-.5436]]},L:{at:[[.1679,.0805,-.8792],[.1623,.0729,-.8717],[.1541,.0651,-.859],[.1454,.0617,-.8433],[.1377,.061,-.8277],[.1324,.0598,-.8159],[.1284,.0569,-.8091],[.1237,.0534,-.8054],[.1183,.051,-.8015],[.1139,.05,-.7957],[.112,.0493,-.7885],[.1123,.0484,-.7818],[.1147,.0475,-.7763],[.119,.0464,-.7717],[.125,.0456,-.7668],[.1329,.0474,-.7607],[.143,.0534,-.7526],[.154,.0624,-.742],[.1636,.0708,-.7298],[.1705,.0762,-.7171],[.1745,.0784,-.7048],[.1767,.0785,-.6938],[.1777,.0775,-.6848],[.1778,.076,-.6783],[.1768,.074,-.6743],[.1742,.0715,-.6717],[.1702,.0686,-.6675],[.1651,.0666,-.6583],[.1594,.0684,-.6425],[.1535,.0763,-.6213],[.1475,.0888,-.5975],[.1419,.1018,-.5757],[.1369,.112,-.5632],[.1332,.1177,-.5688],[.1311,.1175,-.5967],[.1311,.1101,-.6436],[.1325,.0981,-.6968],[.134,.0886,-.7341]],turn:[[-.0273,.7868,.5523,.274],[-.0448,.7918,.5547,.2518],[-.0621,.7888,.5656,.2326],[-.0565,.77,.5887,.2395],[-.0282,.742,.6152,.2651],[.0019,.7171,.6339,.2896],[.0167,.7028,.6434,.303],[.0104,.701,.6471,.2997],[-.0174,.7085,.6459,.2838],[-.0602,.7188,.639,.2672],[-.0987,.7285,.629,.253],[-.1177,.7365,.6206,.2421],[-.1129,.7404,.6183,.2383],[-.0817,.7372,.6251,.2431],[-.0304,.7244,.6406,.2528],[.0156,.7018,.6623,.2617],[.0295,.675,.6874,.2663],[.007,.6506,.7115,.2652],[-.0374,.6325,.7296,.2575],[-.0865,.6226,.7386,.2436],[-.1301,.6209,.7392,.2261],[-.1638,.6239,.7349,.2093],[-.1851,.6279,.7299,.1969],[-.1919,.633,.725,.1918],[-.1823,.6404,.72,.1953],[-.1551,.6512,.7143,.2041],[-.1119,.6671,.7064,.2087],[-.0594,.6862,.6964,.2016],[-.0111,.7008,.6878,.189],[.0211,.7042,.6846,.187],[.0338,.6985,.6861,.2006],[.0286,.6922,.6865,.2208],[.0163,.6918,.6815,.2382],[.0126,.6956,.6743,.2476],[.0211,.6999,.6681,.2515],[.0315,.7043,.6618,.2551],[.0319,.7092,.6548,.2595],[.0248,.7128,.6499,.2627]],digits:[[.603,.572,.101,.006,-.179,.412,.226,.044,.353,.382,.444,.115,.514,.782,.014],[.49,.543,.154,-.009,-.153,.374,.225,.032,.341,.336,.379,.116,.474,.705,.017],[.364,.506,.2,-.045,-.116,.312,.208,.015,.307,.285,.291,.105,.441,.589,.018],[.322,.477,.185,-.098,-.085,.243,.163,.001,.252,.268,.228,.077,.455,.482,.015],[.358,.459,.12,-.135,-.059,.182,.102,-.003,.19,.279,.205,.045,.505,.409,.011],[.388,.437,.06,-.127,-.019,.142,.051,.013,.143,.29,.215,.02,.547,.376,.006],[.375,.393,.038,-.089,.037,.125,.036,.048,.123,.297,.245,.01,.552,.385,.003],[.347,.335,.052,-.074,.086,.128,.06,.081,.132,.321,.289,.015,.552,.44,.002],[.343,.29,.084,-.111,.11,.148,.094,.09,.167,.364,.344,.037,.552,.541,.002],[.374,.273,.118,-.178,.109,.183,.104,.071,.218,.406,.403,.072,.552,.665,.006],[.432,.279,.135,-.235,.089,.223,.095,.049,.268,.425,.454,.109,.552,.779,.015],[.511,.304,.128,-.238,.065,.254,.089,.046,.297,.425,.491,.131,.552,.852,.027],[.601,.348,.099,-.238,.045,.271,.086,.066,.298,.425,.509,.131,.552,.861,.038],[.685,.405,.068,-.223,.029,.27,.075,.093,.27,.4,.501,.11,.552,.807,.042],[.743,.462,.056,-.155,.012,.26,.049,.11,.224,.357,.47,.083,.529,.714,.038],[.764,.506,.071,-.077,-.008,.243,.016,.108,.173,.324,.43,.066,.497,.622,.032],[.749,.526,.104,-.032,-.031,.221,-.001,.091,.132,.329,.402,.064,.488,.565,.033],[.71,.528,.143,-.038,-.054,.191,-.001,.066,.11,.369,.394,.075,.511,.56,.043],[.657,.516,.179,-.085,-.077,.155,-.001,.041,.108,.414,.403,.089,.546,.598,.059],[.598,.497,.207,-.146,-.097,.116,.032,.021,.122,.425,.423,.103,.552,.66,.072],[.539,.472,.225,-.203,-.112,.082,.078,.008,.144,.425,.447,.116,.552,.727,.078],[.482,.446,.231,-.238,-.117,.058,.119,-0,.168,.425,.469,.129,.552,.785,.08],[.431,.421,.226,-.238,-.11,.047,.139,-.003,.187,.425,.486,.142,.552,.826,.08],[.387,.398,.209,-.238,-.089,.052,.129,.002,.198,.425,.495,.158,.552,.842,.081],[.352,.38,.184,-.238,-.054,.07,.095,.017,.2,.425,.493,.177,.552,.831,.085],[.328,.37,.155,-.217,-.007,.096,.057,.045,.192,.425,.476,.193,.552,.79,.091],[.314,.369,.126,-.183,.053,.121,.048,.088,.176,.425,.439,.196,.552,.716,.094],[.311,.378,.103,-.156,.123,.134,.083,.144,.15,.425,.383,.176,.552,.616,.088],[.318,.394,.084,-.145,.194,.13,.141,.197,.116,.388,.321,.135,.552,.508,.07],[.335,.412,.068,-.143,.251,.109,.179,.228,.079,.343,.267,.085,.534,.418,.045],[.367,.428,.052,-.143,.272,.081,.176,.225,.045,.307,.229,.041,.511,.363,.022],[.425,.444,.039,-.142,.249,.054,.146,.202,.025,.299,.213,.015,.513,.338,.008],[.516,.459,.03,-.127,.202,.036,.121,.179,.019,.326,.216,.004,.539,.328,.002],[.615,.461,.02,-.089,.158,.031,.124,.163,.022,.371,.222,.001,.552,.318,.001],[.663,.443,.012,-.049,.128,.036,.144,.154,.024,.409,.219,0,.552,.3,.002],[.632,.415,.01,-.03,.11,.047,.161,.155,.022,.424,.212,0,.552,.279,.005],[.559,.395,.011,-.033,.107,.064,.168,.161,.022,.419,.21,0,.552,.265,.012],[.506,.387,.011,-.04,.113,.079,.168,.168,.024,.411,.212,0,.552,.261,.018]],grip:[[.0967,.1031,-.7434],[.0962,.0973,-.7309],[.092,.0894,-.7129],[.0817,.0828,-.6955],[.0691,.0773,-.6811],[.0598,.0718,-.6705],[.0542,.0656,-.6634],[.0506,.0589,-.6585],[.0456,.0532,-.655],[.0374,.0501,-.6523],[.0302,.0487,-.6493],[.0276,.0473,-.646],[.0295,.0456,-.6429],[.0357,.0435,-.6388],[.0454,.0407,-.6321],[.0569,.0376,-.6238],[.0676,.035,-.6156],[.0763,.033,-.6079],[.0832,.0309,-.5994],[.0887,.0282,-.5893],[.0934,.0256,-.5777],[.0971,.0236,-.5659],[.0994,.0222,-.5557],[.0998,.022,-.5481],[.0981,.0234,-.5429],[.0959,.0262,-.5381],[.0968,.0305,-.5293],[.103,.0362,-.513],[.1102,.044,-.4904],[.1106,.0556,-.4655],[.1021,.0707,-.4418],[.0886,.0863,-.4229],[.0755,.0997,-.415],[.0684,.109,-.4241],[.0683,.1124,-.4524],[.0716,.1086,-.4968],[.074,.0994,-.5476],[.0741,.0914,-.5841]]}},deal:{fps:24,first:20,R:{at:[[-.1702,.0945,-.6435],[-.1548,.0912,-.6617],[-.1392,.0879,-.68],[-.1287,.0862,-.6862],[-.1223,.0861,-.6798],[-.1173,.0854,-.6632],[-.1128,.083,-.6368],[-.1093,.0839,-.599],[-.1067,.0886,-.5499],[-.1022,.0908,-.4974],[-.0971,.0901,-.4525],[-.094,.0883,-.424],[-.0936,.086,-.4141],[-.096,.0849,-.42],[-.1005,.0853,-.4377],[-.105,.0885,-.4627],[-.1071,.0949,-.4917],[-.105,.1,-.5255],[-.098,.1,-.5651],[-.0876,.0988,-.6078],[-.0786,.0986,-.6453],[-.0738,.0992,-.6702],[-.0693,.0999,-.6827],[-.0602,.1016,-.6868],[-.0462,.102,-.686],[-.0347,.102,-.6841]],turn:[[.3383,-.274,-.7783,.4524],[.344,-.2555,-.7819,.4528],[.346,-.262,-.7842,.4435],[.3426,-.2759,-.7869,.4328],[.3447,-.2762,-.7892,.4268],[.3572,-.2814,-.7829,.4246],[.3625,-.3251,-.7662,.4193],[.3397,-.4143,-.7481,.3914],[.2769,-.5146,-.7397,.3338],[.2149,-.5888,-.7364,.2545],[.1692,-.6314,-.7341,.1839],[.1373,-.6488,-.7342,.1452],[.1204,-.6475,-.7408,.1326],[.1177,-.6426,-.7442,.1394],[.1264,-.6385,-.7428,.1571],[.145,-.6271,-.7389,.1994],[.1688,-.5992,-.7326,.2752],[.1842,-.553,-.7316,.3536],[.1912,-.4936,-.7481,.4001],[.2105,-.4293,-.777,.4095],[.2148,-.3839,-.8013,.4054],[.2132,-.3599,-.8124,.4063],[.2139,-.3548,-.8141,.4069],[.204,-.371,-.8148,.396],[.1701,-.4026,-.8119,.387],[.1322,-.4256,-.8031,.3954]],digits:[[.07,1.08,.108,.006,.597,.299,.1,.629,.782,.181,.813,.68,.307,1.27,.242],[.071,1.058,.257,.006,.582,.426,.152,.708,.803,.181,.848,.715,.307,1.296,.284],[.07,1.001,.396,.006,.57,.552,.212,.811,.865,.181,.914,.791,.307,1.332,.357],[.07,.935,.441,.006,.565,.612,.243,.882,.93,.181,.974,.858,.307,1.348,.432],[.07,.879,.423,.006,.571,.634,.243,.926,.951,.181,1.014,.861,.307,1.335,.467],[.072,.809,.359,.006,.606,.655,.221,.963,.903,.181,1.052,.792,.307,1.314,.445],[.075,.704,.239,.006,.669,.645,.139,1.004,.802,.181,1.107,.675,.307,1.327,.397],[.076,.578,.112,.006,.756,.577,.044,1.035,.696,.181,1.17,.55,.307,1.35,.342],[.083,.465,.046,.006,.898,.506,-.001,1.038,.675,.181,1.226,.474,.307,1.353,.292],[.095,.381,.045,.006,1.087,.488,-.001,1.002,.777,.181,1.27,.461,.307,1.338,.251],[.106,.329,.083,.006,1.252,.507,.007,.913,.938,.199,1.302,.492,.329,1.317,.219],[.108,.311,.137,.006,1.337,.517,.016,.751,1.082,.216,1.322,.544,.357,1.297,.196],[.102,.332,.189,.006,1.355,.49,.032,.522,1.201,.228,1.327,.596,.386,1.283,.183],[.091,.396,.225,.006,1.343,.431,.038,.293,1.318,.233,1.311,.629,.415,1.276,.179],[.083,.501,.237,.006,1.312,.348,.011,.143,1.409,.229,1.271,.635,.443,1.277,.187],[.09,.634,.223,.006,1.264,.255,-.001,.11,1.39,.218,1.211,.622,.465,1.286,.211],[.12,.774,.189,.006,1.194,.175,-.001,.196,1.221,.202,1.144,.612,.476,1.3,.258],[.184,.903,.137,.006,1.089,.147,-.001,.378,1.001,.186,1.085,.632,.468,1.32,.34],[.287,1.001,.074,.006,.944,.212,.003,.598,.867,.181,1.049,.709,.437,1.34,.467],[.392,1.057,.028,.006,.786,.388,.081,.787,.875,.181,1.053,.86,.384,1.355,.647],[.412,1.075,.07,.006,.686,.668,.154,.935,.989,.181,1.092,1.054,.325,1.36,.86],[.321,1.075,.244,.006,.683,.975,.2,1.044,1.139,.181,1.122,1.206,.307,1.357,1.032],[.229,1.065,.46,.006,.735,1.154,.211,1.087,1.237,.181,1.123,1.279,.307,1.348,1.115],[.242,1.019,.598,.006,.767,1.07,.193,1.101,1.275,.181,1.121,1.313,.307,1.346,1.153],[.342,.945,.673,.006,.818,.831,.159,1.04,1.214,.181,1.108,1.335,.314,1.355,1.177],[.426,.893,.739,.006,.943,.701,.123,.893,1.067,.194,1.071,1.339,.369,1.361,1.179]],grip:[[-.0424,.0525,-.5954],[-.0293,.0458,-.6202],[-.0189,.0371,-.6384],[-.0118,.0315,-.6416],[-.0058,.03,-.6332],[-.0016,.0316,-.6117],[-9e-4,.0346,-.5707],[-.0076,.0395,-.5117],[-.0188,.0446,-.4487],[-.0309,.0437,-.3914],[-.0405,.0399,-.3465],[-.0456,.0353,-.3194],[-.0478,.0277,-.3111],[-.0487,.0218,-.3182],[-.0487,.0189,-.3363],[-.0419,.0223,-.3632],[-.0243,.0356,-.3989],[-.0017,.0501,-.4453],[.0192,.055,-.5012],[.0351,.0539,-.558],[.0421,.0505,-.6089],[.0376,.0476,-.6439],[.0305,.0458,-.6595],[.0361,.042,-.6591],[.0539,.0366,-.6513],[.0661,.0381,-.651]]}},rake:{fps:24,first:0,R:{at:[[-.1137,.0719,-.3596],[-.1152,.0694,-.3619],[-.1169,.0657,-.3653],[-.1173,.0621,-.37],[-.1163,.0593,-.3764],[-.1161,.0577,-.383],[-.1177,.0571,-.3884],[-.1201,.0571,-.3927],[-.1218,.0574,-.3993],[-.1223,.0576,-.4104],[-.1212,.057,-.4245],[-.1191,.0558,-.4396],[-.1174,.0549,-.4547],[-.1167,.055,-.4696],[-.116,.0546,-.4846],[-.1149,.053,-.501],[-.1134,.0501,-.5196],[-.1118,.0464,-.5393],[-.1105,.0433,-.5582],[-.1098,.0414,-.5754],[-.1088,.04,-.5908],[-.1071,.0381,-.6047],[-.1054,.0359,-.6171],[-.1039,.0339,-.6278],[-.1026,.0323,-.6367],[-.1018,.0309,-.6437],[-.1016,.0301,-.6485],[-.1025,.03,-.6509],[-.1038,.0306,-.6507],[-.1056,.0317,-.6489],[-.1078,.0334,-.6462],[-.1102,.0354,-.6432],[-.1123,.0374,-.6401],[-.1141,.0391,-.6373],[-.1151,.0395,-.6352],[-.115,.038,-.6348],[-.114,.0361,-.636],[-.1128,.035,-.6385],[-.1116,.0351,-.6422],[-.111,.0355,-.6473],[-.1116,.0362,-.6533],[-.1147,.0377,-.6599],[-.1212,.0411,-.6667],[-.1303,.0463,-.6748],[-.1404,.0521,-.6865],[-.1519,.0575,-.7026],[-.1657,.0625,-.7226],[-.1811,.0671,-.7458],[-.1966,.0709,-.7734],[-.2114,.0724,-.8064],[-.2246,.0712,-.844],[-.2371,.0687,-.8831],[-.2514,.067,-.9199]],turn:[[.2587,-.6192,-.5649,.4801],[.2273,-.603,-.575,.5041],[.183,-.5791,-.5878,.5344],[.1485,-.5591,-.5978,.5549],[.1353,-.5484,-.6039,.5625],[.1336,-.5397,-.608,.5668],[.1315,-.5281,-.6134,.5724],[.1262,-.5155,-.6212,.5765],[.1207,-.5054,-.6298,.5774],[.1167,-.5008,-.6359,.5755],[.1177,-.5048,-.6375,.5701],[.1248,-.5124,-.6356,.5638],[.1333,-.5164,-.6348,.5591],[.1378,-.5153,-.6385,.5548],[.1402,-.5131,-.6428,.5513],[.1422,-.5152,-.643,.5485],[.1452,-.524,-.6364,.5471],[.1496,-.5351,-.6259,.5473],[.1565,-.54,-.6198,.5475],[.1677,-.5369,-.6189,.5482],[.1798,-.534,-.6178,.5485],[.1891,-.5368,-.6127,.5483],[.1932,-.5426,-.6056,.549],[.1935,-.5479,-.6003,.5495],[.1935,-.5517,-.5968,.5495],[.1937,-.5551,-.5935,.5496],[.1919,-.5586,-.5914,.549],[.1852,-.5605,-.5917,.549],[.1736,-.5594,-.5942,.5512],[.163,-.5542,-.5987,.5548],[.1572,-.5449,-.6048,.5591],[.1579,-.5325,-.6112,.5638],[.165,-.5187,-.6172,.5682],[.174,-.5069,-.6219,.571],[.1805,-.5028,-.6215,.573],[.1812,-.5098,-.615,.5736],[.1746,-.5242,-.6069,.5713],[.1638,-.5397,-.6016,.5656],[.1555,-.5551,-.5981,.5568],[.1546,-.5692,-.5936,.5475],[.1614,-.5795,-.5884,.5402],[.1718,-.5876,-.5851,.5318],[.1795,-.5933,-.5865,.5213],[.1851,-.5956,-.5907,.512],[.1918,-.5986,-.5938,.5023],[.1982,-.6055,-.5947,.4903],[.1998,-.6117,-.5982,.4776],[.1983,-.6117,-.607,.467],[.194,-.6096,-.6186,.4561],[.1821,-.614,-.6286,.4412],[.1657,-.6275,-.6344,.4199],[.1518,-.6409,-.6398,.396],[.1399,-.6466,-.6512,.3718]],digits:[[.364,.033,.334,.004,1.191,.547,.052,1.001,.067,.278,1.25,.04,.321,1.268,.033],[.417,.038,.412,.006,1.212,.52,.081,1.039,.147,.321,1.232,.087,.309,1.265,.03],[.495,.042,.525,.006,1.24,.484,.123,1.088,.287,.379,1.197,.173,.307,1.252,.031],[.564,.038,.627,.006,1.264,.46,.157,1.118,.447,.421,1.155,.282,.307,1.228,.045],[.604,.019,.697,.006,1.284,.446,.17,1.11,.582,.425,1.119,.38,.307,1.205,.074],[.618,.003,.739,.006,1.294,.429,.168,1.064,.672,.416,1.095,.445,.307,1.194,.108],[.622,.008,.761,.006,1.286,.408,.154,.995,.733,.384,1.075,.471,.307,1.183,.125],[.628,.025,.766,.006,1.259,.388,.125,.907,.775,.341,1.054,.463,.307,1.155,.113],[.628,.043,.759,.006,1.23,.367,.09,.817,.809,.287,1.035,.439,.307,1.117,.085],[.619,.057,.747,.006,1.22,.35,.067,.746,.846,.236,1.029,.425,.307,1.09,.065],[.604,.067,.734,.006,1.24,.34,.059,.706,.884,.207,1.035,.426,.307,1.082,.058],[.59,.072,.722,.006,1.27,.334,.059,.693,.905,.197,1.043,.429,.307,1.09,.057],[.578,.074,.71,.006,1.285,.326,.063,.698,.898,.192,1.046,.428,.307,1.112,.061],[.572,.074,.704,.006,1.283,.324,.066,.716,.872,.191,1.044,.433,.307,1.141,.065],[.574,.07,.704,.006,1.275,.335,.068,.747,.851,.197,1.042,.451,.307,1.167,.068],[.578,.068,.71,.006,1.28,.355,.073,.784,.846,.209,1.043,.476,.307,1.187,.066],[.575,.07,.715,.006,1.297,.374,.084,.82,.848,.217,1.053,.495,.307,1.204,.063],[.566,.076,.716,.006,1.311,.394,.098,.856,.844,.213,1.071,.501,.307,1.221,.062],[.559,.083,.71,.006,1.313,.425,.102,.893,.825,.201,1.089,.49,.307,1.232,.06],[.555,.098,.695,.006,1.301,.467,.091,.932,.794,.19,1.102,.468,.307,1.235,.055],[.552,.122,.677,.006,1.284,.508,.079,.968,.761,.183,1.115,.446,.307,1.236,.047],[.545,.149,.661,.006,1.272,.539,.078,.997,.74,.182,1.127,.431,.307,1.244,.04],[.535,.168,.652,.006,1.272,.553,.087,1.014,.736,.185,1.139,.429,.307,1.262,.036],[.527,.172,.65,.006,1.281,.55,.1,1.021,.749,.19,1.149,.442,.307,1.284,.037],[.525,.165,.654,.006,1.29,.545,.116,1.018,.768,.193,1.156,.461,.307,1.301,.041],[.526,.156,.663,.006,1.297,.543,.136,1.006,.784,.194,1.156,.476,.307,1.311,.049],[.525,.15,.673,.006,1.301,.538,.159,.987,.796,.198,1.149,.487,.307,1.314,.057],[.517,.149,.679,.006,1.309,.516,.183,.965,.809,.206,1.14,.501,.307,1.309,.064],[.499,.153,.678,.006,1.322,.476,.203,.942,.824,.212,1.128,.517,.307,1.298,.07],[.477,.164,.666,.006,1.336,.432,.211,.913,.837,.211,1.113,.525,.307,1.28,.072],[.457,.178,.647,.006,1.341,.392,.201,.872,.842,.204,1.097,.518,.307,1.26,.069],[.44,.188,.626,.006,1.331,.355,.174,.824,.841,.194,1.082,.502,.307,1.244,.064],[.427,.193,.613,.006,1.307,.323,.137,.783,.839,.188,1.07,.48,.307,1.231,.059],[.419,.204,.609,.006,1.287,.302,.105,.755,.836,.195,1.063,.456,.307,1.223,.055],[.413,.227,.61,.006,1.286,.296,.091,.746,.837,.212,1.064,.435,.307,1.218,.054],[.399,.27,.606,.006,1.309,.304,.098,.748,.849,.231,1.075,.421,.307,1.217,.057],[.374,.328,.59,.006,1.336,.32,.118,.755,.871,.244,1.096,.413,.307,1.217,.061],[.344,.384,.563,.006,1.35,.345,.135,.765,.889,.252,1.123,.403,.307,1.218,.063],[.32,.418,.529,.006,1.347,.378,.137,.784,.883,.258,1.154,.385,.307,1.219,.059],[.297,.423,.488,.006,1.335,.408,.118,.817,.833,.264,1.184,.352,.307,1.22,.052],[.27,.416,.441,.006,1.319,.414,.08,.861,.723,.271,1.209,.31,.345,1.217,.045],[.254,.413,.399,.006,1.304,.393,.037,.911,.562,.276,1.23,.276,.401,1.211,.043],[.273,.417,.371,.006,1.294,.367,.004,.962,.392,.276,1.253,.261,.446,1.211,.05],[.308,.424,.359,.006,1.293,.358,-.001,1.01,.262,.272,1.275,.26,.465,1.231,.063],[.323,.434,.354,.006,1.295,.378,-.001,1.044,.192,.266,1.29,.265,.465,1.264,.076],[.31,.46,.345,.006,1.295,.418,-.001,1.059,.173,.259,1.296,.276,.464,1.29,.086],[.295,.506,.34,.006,1.284,.461,-.001,1.057,.187,.251,1.29,.297,.472,1.301,.095],[.294,.555,.344,.006,1.257,.495,-.001,1.042,.219,.247,1.271,.319,.493,1.302,.103],[.305,.587,.349,.006,1.216,.531,-.001,1.02,.258,.248,1.245,.341,.518,1.299,.111],[.309,.593,.347,.006,1.16,.574,-.001,.996,.295,.25,1.22,.366,.537,1.298,.119],[.301,.585,.344,.006,1.085,.611,-.001,.965,.32,.246,1.198,.388,.542,1.302,.132],[.292,.582,.353,.006,.984,.61,.003,.923,.326,.233,1.17,.385,.538,1.306,.148],[.297,.59,.372,.006,.875,.552,.016,.88,.314,.214,1.123,.343,.535,1.29,.158]],grip:[[-.0174,.1304,-.2708],[-.0087,.1267,-.2901],[-5e-4,.1208,-.319],[.0023,.1151,-.346],[.0021,.1111,-.3631],[.0019,.108,-.3725],[.0015,.1048,-.3786],[.0019,.1021,-.3822],[.0032,.0999,-.3867],[.0038,.0974,-.396],[.0033,.0951,-.408],[.0029,.0935,-.4203],[.0036,.0923,-.433],[.0048,.0909,-.4469],[.0052,.0895,-.4629],[.0048,.088,-.4809],[.004,.0859,-.4997],[.0036,.0839,-.5187],[.0037,.082,-.5375],[.0043,.0804,-.5551],[.0053,.0789,-.5705],[.0062,.0772,-.5835],[.0067,.0755,-.5953],[.007,.0744,-.606],[.007,.0738,-.6149],[.0072,.0734,-.6211],[.0072,.0729,-.6245],[.0068,.0719,-.6264],[.0064,.0704,-.6275],[.0063,.0691,-.6269],[.0066,.0685,-.6244],[.0072,.0687,-.6205],[.0074,.0691,-.6165],[.0072,.069,-.6128],[.0065,.068,-.6102],[.0052,.0653,-.6091],[.0038,.0608,-.61],[.0029,.0565,-.612],[.0022,.0551,-.6145],[.0019,.0568,-.6169],[.0021,.0597,-.6175],[.0011,.0629,-.6156],[-.0038,.0679,-.6138],[-.0125,.0744,-.6163],[-.0242,.0793,-.6244],[-.0387,.0812,-.6377],[-.0552,.08,-.6561],[-.0721,.0773,-.6794],[-.0887,.075,-.7077],[-.1054,.0724,-.7408],[-.1223,.0676,-.7756],[-.1396,.0602,-.8088],[-.1584,.0507,-.8395]]}},peek:{fps:24,first:0,R:{at:[[-.1354,.0824,.5317],[-.1327,.0688,.5445],[-.1287,.049,.5634],[-.1246,.0305,.5813],[-.1212,.018,.5935],[-.1193,.013,.5993],[-.1184,.0142,.6003],[-.1169,.0197,.597],[-.1136,.0268,.5908],[-.1088,.0324,.5836],[-.1044,.0345,.5767],[-.1013,.0339,.5716],[-.0988,.0317,.5695],[-.097,.0284,.57],[-.0959,.0236,.5726],[-.0952,.0178,.5769],[-.0941,.0123,.5824],[-.0924,.0088,.5881],[-.0899,.0084,.5935],[-.0875,.0112,.5976],[-.0862,.0162,.5988],[-.0864,.0217,.5981],[-.0875,.0256,.5983],[-.0888,.027,.6016],[-.0894,.0259,.6073],[-.0885,.0235,.6131],[-.0863,.0216,.6165],[-.0843,.0215,.6163],[-.0841,.0234,.6116],[-.0853,.0272,.6044],[-.0867,.0328,.5981],[-.0876,.0384,.5941],[-.088,.0428,.593],[-.0874,.045,.5942],[-.0864,.0447,.596],[-.0864,.0435,.5976],[-.0873,.0425,.5985],[-.0884,.0417,.599],[-.0896,.0409,.5994],[-.0904,.0402,.6004],[-.0906,.0397,.6015]],turn:[[-.0507,-.8339,-.5198,.1783],[-.0593,-.8297,-.5227,.1868],[-.0753,-.8223,-.5263,.203],[-.095,-.8143,-.5281,.2214],[-.1128,-.809,-.5264,.2358],[-.1262,-.8039,-.5246,.2502],[-.1381,-.7953,-.5263,.2672],[-.1487,-.7847,-.5361,.2735],[-.159,-.7752,-.5514,.264],[-.1679,-.7709,-.5623,.2477],[-.1742,-.7729,-.5635,.234],[-.1804,-.778,-.5574,.2269],[-.1852,-.7835,-.5496,.2229],[-.1878,-.79,-.5395,.2226],[-.1903,-.7996,-.5229,.2256],[-.1948,-.8122,-.5003,.2283],[-.2055,-.8235,-.4772,.2279],[-.2223,-.8303,-.4606,.2215],[-.2327,-.8337,-.4525,.2144],[-.221,-.8338,-.4573,.2165],[-.1857,-.8278,-.4771,.2293],[-.1447,-.8173,-.5007,.2456],[-.1138,-.8086,-.5176,.2555],[-.0947,-.8072,-.5219,.259],[-.0802,-.8143,-.5108,.2638],[-.0642,-.8264,-.4874,.2744],[-.0452,-.8382,-.4639,.2832],[-.0317,-.8488,-.446,.2821],[-.0301,-.86,-.4275,.277],[-.0347,-.8698,-.4026,.2832],[-.0356,-.8739,-.3771,.3047],[-.0214,-.8721,-.3646,.3256],[.0122,-.8641,-.3676,.3435],[.0589,-.8487,-.3769,.3662],[.1034,-.832,-.3837,.3872],[.1265,-.8204,-.3833,.405],[.128,-.8117,-.3781,.4263],[.1261,-.8009,-.37,.4536],[.1296,-.7903,-.3634,.476],[.1348,-.7854,-.3584,.4863],[.1377,-.7854,-.3547,.4882]],digits:[[.648,.751,.222,-.176,.391,.756,.06,.551,.753,.343,.552,.733,.389,.709,.637],[.683,.749,.193,-.187,.353,.728,.039,.518,.732,.347,.505,.725,.426,.674,.637],[.725,.741,.155,-.193,.31,.674,.017,.484,.69,.343,.453,.697,.464,.613,.623],[.752,.718,.128,-.184,.292,.611,.009,.471,.632,.324,.43,.642,.482,.546,.589],[.757,.687,.119,-.161,.31,.566,.018,.483,.58,.303,.444,.572,.475,.502,.541],[.744,.668,.123,-.116,.356,.564,.048,.513,.559,.287,.49,.515,.438,.503,.493],[.722,.668,.134,-.064,.417,.611,.087,.551,.578,.276,.548,.489,.38,.542,.455],[.701,.67,.149,-.034,.477,.685,.111,.586,.617,.269,.598,.492,.339,.589,.436],[.681,.662,.17,-.038,.521,.75,.109,.612,.651,.261,.63,.508,.334,.613,.437],[.658,.647,.196,-.062,.538,.783,.092,.626,.667,.249,.641,.52,.349,.604,.449],[.63,.627,.224,-.084,.539,.787,.075,.63,.668,.237,.64,.525,.362,.577,.466],[.603,.608,.25,-.096,.542,.789,.065,.634,.664,.231,.641,.531,.363,.561,.485],[.586,.594,.272,-.102,.562,.804,.064,.644,.665,.237,.651,.544,.353,.58,.507],[.583,.588,.291,-.111,.595,.828,.065,.655,.67,.249,.668,.563,.339,.625,.528],[.594,.587,.313,-.124,.629,.846,.062,.657,.671,.262,.687,.581,.326,.682,.547],[.609,.578,.343,-.139,.653,.847,.051,.645,.669,.272,.708,.598,.319,.748,.572],[.608,.541,.381,-.152,.668,.84,.035,.643,.682,.275,.74,.618,.321,.822,.611],[.58,.479,.421,-.166,.677,.836,.023,.675,.724,.274,.788,.645,.329,.89,.654],[.537,.415,.44,-.185,.666,.834,.019,.733,.779,.273,.847,.677,.34,.944,.692],[.5,.369,.423,-.207,.622,.821,.014,.791,.823,.273,.914,.707,.35,.996,.731],[.476,.334,.377,-.225,.551,.79,.004,.838,.841,.271,.979,.726,.353,1.045,.77],[.454,.301,.331,-.238,.472,.746,-.001,.866,.838,.271,1.02,.728,.354,1.068,.799],[.423,.274,.309,-.238,.402,.696,-.001,.87,.824,.275,1.023,.719,.352,1.053,.81],[.371,.26,.326,-.238,.341,.648,-.001,.842,.805,.28,.997,.717,.343,1.015,.805],[.293,.269,.383,-.237,.287,.606,-.001,.78,.782,.279,.956,.736,.324,.981,.796],[.222,.3,.453,-.206,.251,.584,.001,.688,.754,.272,.92,.775,.307,.967,.792],[.205,.343,.504,-.174,.24,.591,.001,.593,.733,.263,.892,.816,.307,.972,.793],[.254,.397,.534,-.147,.248,.624,.004,.527,.733,.258,.863,.839,.307,.98,.788],[.338,.469,.57,-.12,.263,.672,.014,.494,.75,.256,.82,.832,.307,.976,.768],[.408,.546,.623,-.096,.283,.725,.026,.484,.771,.252,.764,.803,.315,.957,.73],[.437,.604,.676,-.088,.306,.773,.038,.494,.791,.252,.71,.768,.325,.928,.681],[.439,.63,.705,-.103,.311,.797,.053,.515,.8,.274,.681,.743,.329,.903,.628],[.442,.628,.699,-.133,.28,.782,.08,.539,.791,.32,.682,.723,.328,.888,.577],[.463,.616,.663,-.159,.23,.736,.118,.562,.764,.373,.693,.696,.323,.88,.531],[.497,.61,.605,-.174,.212,.689,.147,.582,.731,.407,.7,.667,.318,.87,.497],[.521,.618,.538,-.186,.269,.665,.147,.604,.707,.407,.704,.657,.313,.851,.481],[.519,.634,.479,-.2,.377,.659,.123,.631,.702,.377,.709,.671,.308,.822,.482],[.502,.653,.436,-.211,.472,.651,.093,.649,.706,.34,.714,.694,.307,.794,.495],[.487,.671,.409,-.217,.524,.639,.07,.651,.709,.312,.714,.71,.307,.771,.513],[.486,.682,.389,-.22,.541,.631,.056,.644,.712,.299,.706,.719,.307,.753,.527],[.49,.685,.378,-.221,.544,.627,.051,.637,.714,.296,.697,.723,.307,.742,.535]],grip:[[-.0477,.081,.6453],[-.0395,.0678,.6549],[-.0272,.0487,.6687],[-.015,.0311,.6809],[-.0062,.0195,.6885],[-.0017,.0134,.6904],[0,.0101,.6865],[2e-4,.008,.6792],[6e-4,.0068,.6719],[.0022,.0069,.6667],[.0044,.008,.6633],[.0063,.0088,.6609],[.0073,.008,.6596],[.008,.0064,.6594],[.0089,.0048,.6606],[.0102,.0039,.6639],[.0122,.0039,.6688],[.0139,.0049,.6747],[.0158,.0084,.6814],[.0186,.0155,.6875],[.0214,.0256,.6918],[.0224,.0362,.6945],[.0208,.0447,.6988],[.0167,.051,.7066],[.01,.0566,.7168],[.0034,.0623,.7253],[0,.067,.7295],[-6e-4,.0698,.7288],[-5e-4,.0721,.7219],[-.0011,.0767,.7101],[-.0019,.0843,.6976],[-.0038,.0929,.6905],[-.0064,.1018,.6904],[-.0083,.1105,.6938],[-.009,.116,.6972],[-.0074,.1168,.697],[-.0034,.1151,.6925],[1e-4,.1148,.6866],[.0011,.1157,.6828],[6e-4,.1169,.6818],[2e-4,.118,.6822]]}}};var Js=(i=0,e=0,t=0)=>new D(i,e,t),Cd=Js(0,1,0),qM=i=>{let e=Math.min(1,Math.max(0,i));return e*e*(3-2*e)},YM=i=>i.other||(i.other={at:i.at.map(([e,t,n])=>[-e,t,n]),grip:i.grip.map(([e,t,n])=>[-e,t,n]),turn:i.turn.map(([e,t,n,s])=>[e,-t,-n,s]),digits:i.digits}),Xc=class{constructor(e,t,n,{from:s,till:r,rate:o=1,blend:a=.22,stay:l=!1}={}){let c=dm[e];this.first=c.first,this.fps=c.fps,this.data=c[t]||YM(c.R),this.stay=l,this.next=[],this.speed=0,this.frame=s,this.till=r,this.rate=o,this.blend=a,this.age=0,this.keys=n.map(u=>{let h=this.read("at",u.f,Js()),d=this.read("grip",u.f,Js()).sub(h).applyAxisAngle(Cd,u.yaw||0);return{f:u.f,yaw:u.yaw||0,off:Js(u.to[0]-h.x-d.x,u.high||0,u.to[1]-h.z-d.z)}}),this.done=new Promise(u=>{this.finish=u})}row(e,t){let n=this.data[e],s=Math.min(n.length-1,Math.max(0,t-this.first)),r=Math.min(n.length-2,Math.floor(s));return[n[r],n[r+1],s-r]}read(e,t,n){let[s,r,o]=this.row(e,t);return n.set(s[0]+(r[0]-s[0])*o,s[1]+(r[1]-s[1])*o,s[2]+(r[2]-s[2])*o)}now(){let e=this.frame,t=this.keys,n=0;for(;n<t.length-2&&e>t[n+1].f;)n+=1;let s=t[n],r=t[n+1]||s,o=s===r?0:qM((e-s.f)/(r.f-s.f)),a=s.yaw+(r.yaw-s.yaw)*o,l=this.read("at",e,Js()).add(s.off.clone().lerp(r.off,o)),c=this.read("grip",e,Js()).sub(this.read("at",e,Js())).applyAxisAngle(Cd,a).add(l),[u,h,d]=this.row("turn",e),f=new Ze(...u).slerp(new Ze(...h),d).premultiply(new Ze().setFromAxisAngle(Cd,a)),[p,_,m]=this.row("digits",e),g=[0,1,2,3,4].map(v=>[0,1,2].map(S=>p[v*3+S]+(_[v*3+S]-p[v*3+S])*m));return{at:l,turn:f,digits:g,grip:c}}until(e){return Math.max(0,(e-this.frame)/this.fps/this.rate)}run(e,t=1){return new Promise(n=>{this.next.push({till:e,rate:t,there:n})})}step(e){this.age+=e;let t=Math.sign(this.till-this.frame)||1;if(this.speed+=(t*this.rate-this.speed)*(this.age<.03?1:1-Math.exp(-e*22)),this.frame+=e*this.fps*this.speed,(this.till-this.frame)*t>0)return!1;this.there&&(this.there(),this.there=null);let n=this.next.shift();return n?(this.till=n.till,this.rate=n.rate,this.there=n.there,!1):(this.frame=this.till,this.stay?(this.speed=0,!1):!0)}};function Yc(i,e){let t=new St({map:i.map,normalMap:i.normalMap,normalScale:i.normalScale.clone().multiplyScalar(e[0]>.2?.55:.8),roughnessMap:i.roughnessMap,roughness:1,metalness:0,envMapIntensity:1.7});return t.onBeforeCompile=n=>{n.uniforms.wrap={value:new D(...e)};let s=De.lights_physical_pars_fragment.replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );",`vec3 softIrradiance = clamp( ( vec3( dot( geometryNormal, directLight.direction ) ) + wrap ) / ( 1. + wrap ), 0., 1. ) * directLight.color;
	reflectedLight.directDiffuse += softIrradiance * diffuseBRDF * ( 1.0 - F );`);n.fragmentShader=n.fragmentShader.replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
 float shine = `+(e[0]>.2?"mix(.2, .55, smoothstep(.03, .10, dot(diffuseColor.rgb, vec3(.3333))))":".55")+"; material.roughness = max( material.roughness, .34 ); material.specularColor *= shine; material.specularColorBlended *= shine;"),n.fragmentShader=n.fragmentShader.replace("#include <opaque_fragment>",`{
      vec3 V = normalize( vViewPosition ), up = normalize( ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz );
      float edge = pow( 1. - saturate( dot( normal, V ) ), 3. ), high = dot( normal, up );
      outgoingLight += diffuseColor.rgb * ( vec3( 1., .62, .36 ) * edge * ( .55 + .45 * high ) * 1.5 + vec3( ${e[0]>.2?".26, .17, .13":".10, .20, .13"} ) * saturate( -high ) * .8 );
    }
    #include <opaque_fragment>`),n.fragmentShader=n.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
    #ifdef USE_MAP
    { vec3 calm = texture2D( map, vMapUv, 4.5 ).rgb; float l = dot( diffuseColor.rgb, vec3( .3333 ) ), m = dot( calm, vec3( .3333 ) );
      diffuseColor.rgb = mix( diffuseColor.rgb, calm, ${e[0]>.2?".22":".6"} * smoothstep( .35, .85, 1. - l / max( m, .001 ) ) * smoothstep( .02, .08, m ) * ( 1. - smoothstep( .06, .16, distance( diffuseColor.rgb / max( l, .004 ), calm / max( m, .004 ) ) * .33 ) ) ); } // only from the same cloth: further away in the picture lies something else
    #endif`),s.includes("softIrradiance")&&(n.fragmentShader=n.fragmentShader.replace("#include <lights_physical_pars_fragment>",`uniform vec3 wrap;
`+s))},t}var fm=i=>Math.min(1,Math.max(0,i)),ha=i=>{let e=Math.min(1,Math.max(0,i));return e*e*(3-2*e)},yi=(i,e)=>Math.sin(i*.61+e)*.5+Math.sin(i*1.13+e*2.3)*.3+Math.sin(i*2.17+e*4.1)*.2;function Qs(i,e,t,n,s){let r=n*s,o=1/(1+r+.48*r*r+.235*r*r*r),a=i-t,l=(e+n*a)*s;return[t+(a+l)*o,(e-n*l)*o]}var pm=.22,da=.7415,xi={near:-.735,far:-.59,top:.806},at=(i,e,t)=>new D(i,e,t),yn=()=>new Ze,mm=(i,e)=>{let t=i.clone().normalize(),n=t.clone().cross(e).normalize(),s=n.clone().cross(t).normalize();return new Pe().makeBasis(n,t,s)},qc=class{constructor(e,t,{home:n,lap:s=!1}={}){this.lap=s,this.root=e,this.bones={},this.bind={},e.updateMatrixWorld(!0),e.traverse(a=>{a.isBone&&(this.bones[a.name]=a),a.morphTargetInfluences&&(this.head=a)});for(let[a,l]of Object.entries(this.bones))this.bind[a]={q:l.getWorldQuaternion(yn()),p:l.getWorldPosition(at()),local:l.quaternion.clone()};let r=new Wo(e);for(let a of t)r.clipAction(a).play();r.setTime(0),this.rest={};for(let[a,l]of Object.entries(this.bones))this.rest[a]=l.quaternion.clone();this.arms={};for(let a of["L","R"]){let l=f=>this.bind[f+a].p,c=f=>l(f+"c").clone().lerp(l(f+"b"),-.85),u=l("hand"),h=c("f2").add(c("f3")).multiplyScalar(.5).sub(u),d=c("f1").sub(u).cross(c("f4").sub(u)).normalize();d.z<0&&d.negate(),this.arms[a]={upper:l("upper").distanceTo(l("lower")),lower:l("lower").distanceTo(u),dUpper:l("lower").clone().sub(l("upper")).normalize(),dLower:u.clone().sub(l("lower")).normalize(),back:d,frame:mm(h,d)}}this.grip=.105,this.floor=()=>da,this.touch={L:null,R:null},this.firm={L:0,R:0};let o=(a,l,c,u,h,d)=>({at:at(a,.806,l),aim:at(c,.752,u),roll:h,curl:d,thumb:8,spread:.25,pace:15,elbow:at(Math.sign(a)*.3,.5,-.9)});this.home=n?n(o):{L:o(.215,-.55,.17,-.385,6,[20,23,27,32]),R:o(-.1,-.56,-.078,-.41,-5,[17,21,26,32])},this.desk=this.home,s&&(this.home=Object.fromEntries([["L",1],["R",-1]].map(([a,l])=>[a,{...this.copy(this.desk[a]),at:at(l*.13,.63,-.83),aim:at(l*.1,.5,-.78),roll:0,elbow:at(l*.28,.72,-1.15)}]))),this.hands={L:this.copy(this.home.L),R:this.copy(this.home.R)},this.live={};for(let a of["L","R"])this.live[a]={...this.copy(this.home[a]),v:{at:at(0,0,0),aim:at(0,0,0),elbow:at(0,0,0),roll:0,thumb:0,spread:0,curl:[0,0,0,0]}};this.films={L:null,R:null},this.speed=0,this.reach=0,this.extra=0,this.lack=0,this.sway=0,this.body={bend:2.6,turn:.45,most:.14,back:0,wrist:46},this.drum=0,this.face={smile:0,frown:0,browUp:0},this.mood={smile:0,frown:0,browUp:0},this.talkUntil=0,this.lean=0,this.look=at(0,1.2,.8),this.yaw=this.pitch=0,this.seed=Math.random()*20}copy(e){return{at:e.at.clone(),aim:e.aim.clone(),roll:e.roll,curl:[...e.curl],thumb:e.thumb,spread:e.spread,pace:e.pace,elbow:e.elbow.clone()}}hand(e,t,n,s=.03,r=jt.io){let o=this.hands[e],a=this.copy(o),l={...this.copy(o),...t};o.token={},o.pace=t.pace||15,o.fist=t.fist||0;let c=o.token;return Tn(n,u=>{o.token===c&&(o.at.lerpVectors(a.at,l.at,u),o.at.y+=Math.sin(u*Math.PI)*s,o.aim.lerpVectors(a.aim,l.aim,u),o.aim.y+=Math.sin(u*Math.PI)*s*.8,o.elbow.lerpVectors(a.elbow,l.elbow,u),o.roll=a.roll+(l.roll-a.roll)*u,o.thumb=a.thumb+(l.thumb-a.thumb)*u,o.spread=a.spread+(l.spread-a.spread)*u,o.curl=a.curl.map((h,d)=>h+(l.curl[d]-h)*u))},r).then(()=>o.token===c)}yawOfSeat(){return this.root.updateWorldMatrix(!0,!1),new Bn().setFromQuaternion(this.root.getWorldQuaternion(yn()),"YXZ").y}held(e,t=at()){let n=this.rootPos(this.bones["hand"+e],at()),s=this.live[e].aim.clone().sub(n).setY(0).normalize();return this.root.localToWorld(t.copy(n).addScaledVector(s,this.grip))}inHand(e,t){let n=this.held(e),s=this.root.localToWorld(this.rootPos(this.bones["hand"+e],at())),r=n.clone().sub(s).setY(0).normalize(),o=t.clone().sub(n);return[o.x*r.x+o.z*r.z,o.x*r.z-o.z*r.x]}fromHand(e,[t,n]){let s=this.held(e),r=this.root.localToWorld(this.rootPos(this.bones["hand"+e],at())),o=s.clone().sub(r).setY(0).normalize();return s.set(s.x+o.x*t+o.z*n,s.y,s.z+o.z*t-o.x*n)}async settle(e,t=.006,n=.3){let s=this.hands[e],r=s.token;for(let o=0;o<n&&s.token===r&&this.live[e].at.distanceTo(s.at)>t;o+=.03)await Ce(.03)}film(e,t,n,s){let r=this.hands[e],o=this.live[e],a=new Xc(t,e,n,s),l=a.now(),c=this.palms[e].digits;return r.token={},a.token=r.token,a.offAt=o.at.clone().sub(at(l.at.x,l.at.y+da,l.at.z)),a.offTurn=(o.drawn||l.turn).clone().multiply(l.turn.clone().invert()),a.offDigits=l.digits.map((u,h)=>u.map((d,f)=>c[h].q[f]-d)),this.films[e]&&this.films[e].finish(!1),this.films[e]=a,a}project(e,t){let n=this.films[e],s=this.hands[e],r=this.live[e];if(!n)return r.taken=Math.max(0,(r.taken||0)-t/.3),!1;if(s.token!==n.token)return this.films[e]=null,n.finish(!1),!1;let o=n.step(t),a=n.now(),l=1-ha(n.age/n.blend),c=r.at.clone(),u=r.aim.clone();this.clock=(this.clock||this.seed)+t*.5,r.at.set(a.at.x+yi(this.clock,5)*.0012,a.at.y+da+yi(this.clock,8)*8e-4,a.at.z+yi(this.clock,2)*.0012).addScaledVector(n.offAt,l),r.turn=yn().slerp(n.offTurn,l).multiply(a.turn),r.digits=a.digits.map((p,_)=>p.map((m,g)=>m+n.offDigits[_][g]*l)),r.taken=1;let h=at(0,1,0).applyQuaternion(r.turn),d=at(0,0,1).applyQuaternion(r.turn),f=d.multiplyScalar(h.z).addScaledVector(h,-d.z/(h.z||1));return r.aim.copy(r.at).addScaledVector(h,.14),r.roll=wt.radToDeg(Math.atan2(f.x,f.y)),t>0&&(r.v.at.copy(r.at).sub(c).divideScalar(t),r.v.aim.copy(r.aim).sub(u).divideScalar(t),r.v.roll=0),r.curl=r.digits.slice(1).map(p=>wt.clamp(wt.radToDeg(p[1]+p[2])/1.75,0,70)),s.at.copy(r.at),s.aim.copy(r.aim),s.roll=r.roll,s.curl=[...r.curl],o&&(this.films[e]=null,n.finish(!0)),!0}goHome(e,t=.5){let n=this.copy(this.home[e]),s=r=>(Math.random()-.5)*r;return n.at.x+=s(.03),n.at.z+=s(.024),n.aim.x+=s(.04),n.aim.z+=s(.02),n.roll+=s(8),n.curl=n.curl.map(r=>r+s(9)),this.lap?this.resting(e)?this.hand(e,n,.4,0):this.hand(e,this.edge(e),t*.8,.03,jt.in).then(r=>r&&this.hand(e,n,.4,0,jt.out)):this.hand(e,n,t,.045)}edge(e){let t=e==="L"?1:-1,n=this.desk[e];return{...this.copy(n),at:at(t*.15,.89,-.785),aim:at(t*.12,.85,-.65),roll:0}}resting(e){let t=this.live[e].at;return t.y<.83&&t.z<xi.near}async ready(...e){this.lap&&await Promise.all(e.filter(t=>this.resting(t)).map(t=>this.hand(t,{...this.edge(t),pace:24},.3,0,jt.in)))}ease(e,t){let n=0;for(let o of["L","R"]){let a=this.hands[o],l=this.live[o],c=l.v,u=a.pace,h=o==="L"?3:9;if(this.project(o,t)){this.squeeze(o,t);for(let d of["x","y","z"])[l.elbow[d],c.elbow[d]]=Qs(l.elbow[d],c.elbow[d],a.elbow[d],u*.6,t);n=Math.max(n,c.at.length());continue}for(let[d,f,p]of[["at",u,.0016],["aim",u*.8,.003],["elbow",u*.6,.012]])for(let[_,m]of["x","y","z"].entries()){let g=a[d][m]+yi(e*1.3,h+_*5+this.seed)*p*(m==="y"&&d!=="elbow"?.3:1);[l[d][m],c[d][m]]=Qs(l[d][m],c[d][m],g,f,t)}[l.roll,c.roll]=Qs(l.roll,c.roll,a.roll+yi(e,h+2)*1.5,u*.8,t),[l.thumb,c.thumb]=Qs(l.thumb,c.thumb,a.thumb,u,t),[l.spread,c.spread]=Qs(l.spread,c.spread,a.spread,u,t),l.fist=(l.fist||0)+((a.fist||0)-(l.fist||0))*(1-Math.exp(-t*40));for(let d=0;d<4;d+=1){let f=a.curl[d]+yi(e*.9,h*2+d*3+this.seed)*2.2;if(o==="L"&&this.drum>e){let p=(e*1.55-(3-d)*.13)%1;p>0&&p<.34&&(f-=Math.sin(p/.34*Math.PI)*15)}[l.curl[d],c.curl[d]]=Qs(l.curl[d],c.curl[d],f,u*(1.25-d*.1),t)}this.squeeze(o,t),n=Math.max(n,c.at.length())}this.speed=n;let s=Math.max(this.live.L.at.z,this.live.R.at.z),r=1-Math.exp(-t*6);this.extra=wt.clamp(this.extra+(this.lack>.003?this.lack*28*t:s<-.47?-1.2*t:-this.body.back*t),0,.42),this.lack=0,this.reach+=(wt.clamp((s+.52)*this.body.bend,0,.5)+this.extra-this.reach)*(1-Math.exp(-t*9)),this.sway+=(wt.clamp((this.live.L.at.z-this.live.R.at.z)*this.body.turn,-this.body.most,this.body.most)-this.sway)*r}squeeze(e,t){let n=this.closing&&this.closing[e];this.firm[e]+=((n?1:0)-this.firm[e])*(1-Math.exp(-t*16)),this.firm[e]<.01&&!n&&(this.touch[e]=null)}leanTo(e,t=.5){let n=this.lean;return Tn(t,s=>{this.lean=n+(e-n)*s})}rootQuat(e,t){return e.getWorldQuaternion(t),t.premultiply(this.inv)}rootPos(e,t){return e.getWorldPosition(t),this.root.worldToLocal(t)}setQuat(e,t){e.quaternion.copy(this.rootQuat(e.parent,yn()).invert().multiply(t)),e.updateWorldMatrix(!1,!0)}turn(e,t,n){let s=this.bones[e];if(!s||!n)return;let r=yn().setFromAxisAngle(t,n).multiply(this.rootQuat(s,yn()));this.setQuat(s,r)}arm(e){let t=this.live[e],n=this.arms[e],s=this.bones["upper"+e],r=this.bones["lower"+e],o=this.bones["hand"+e],a=this.rootPos(s,at()),l=t.at.clone();l.y=Math.max(l.y,da+.034,l.z<xi.far?xi.top+.034:0),l.z<xi.near&&(l.y=Math.max(t.at.y,xi.top+.034-(xi.near-l.z)*6)),l.y+=t.rise||0;let c=n.upper+n.lower,u=e==="L"?1:-1,h=(B,z)=>{let H=B.clone().sub(a),X=H.length()-c*.99,V=Math.min(H.length(),c*.995);H.normalize();let Z=a.clone().addScaledVector(H,V),K=(n.upper**2+V**2-n.lower**2)/(2*n.upper*V),ie=at(0,-.6,-.8);ie.addScaledVector(H,-ie.dot(H)).normalize();let me=ie.clone().cross(H).multiplyScalar(u).normalize();me.x*u<0&&me.negate();let Y=a.clone().addScaledVector(H,n.upper*K).addScaledVector(ie.multiplyScalar(Math.cos(z)).addScaledVector(me,Math.sin(z)),n.upper*Math.sqrt(Math.max(0,1-K*K)));return{T:Z,E:Y,need:X}},d=({T:B,E:z})=>{if(B.z<=xi.near)return .02;let H=fm((-.665-B.z)/Math.min(-.001,z.z-B.z)),X=fm((z.z+.64)/.14);return B.y+(z.y-B.y)*H-xi.top-.046+X*X*(3-2*X)*(xi.top-da)},f=pm,p=d(h(l,pm));for(;p<0&&f<1.7;){let B=d(h(l,f+.15));if(B>=0){f+=.15*p/(p-B);break}f+=.15,p=B}[t.wing,t.wingV]=t.wing===void 0?[f,0]:Qs(t.wing,t.wingV,f,f>t.wing?12:7,this.dt);let{T:_,E:m,need:g}=h(l,t.wing);this.lack=Math.max(this.lack,g);let v=wt.degToRad(t.roll),S=yn().setFromRotationMatrix(mm(t.aim.clone().sub(_),at(Math.sin(v),Math.cos(v),0)));t.taken>0&&t.turn&&S.slerp(t.turn,ha(t.taken)),t.drawn=S.clone();for(let B=0;B<2;B+=1){let z=_.clone().sub(m).normalize(),H=at(0,1,0).applyQuaternion(S),X=z.angleTo(H),V=this.body.wrist*Math.PI/180,Z=V*.7,K=V-Z;if(X<=Z)break;let ie=X-Z,me=yn().setFromAxisAngle(H.clone().cross(z).normalize(),ie-K*(1-Math.exp(-ie/K))),Y=_.clone().addScaledVector(H,.13);S.premultiply(me),{T:_,E:m}=h(Y.addScaledVector(H.applyQuaternion(me),-.13),t.wing)}let w=(B,z,H,X,V)=>{let Z=this.rootQuat(B.parent,yn()).multiply(yn().copy(this.bindParent(z)).invert()).multiply(this.bind[z].q),K=H.clone().applyQuaternion(Z.clone().multiply(this.bind[z].q.clone().invert())),ie=yn().setFromUnitVectors(K,V.clone().sub(X).normalize()).multiply(Z);return this.setQuat(B,ie),ie};w(s,"upper"+e,n.dUpper,a,m);let T=w(r,"lower"+e,n.dLower,m,_),M=S.clone().multiply(yn().setFromRotationMatrix(n.frame).invert()),y=_.clone().sub(m).normalize(),b=B=>B.addScaledVector(y,-B.dot(y)).normalize(),C=b(n.back.clone().applyQuaternion(T.clone().multiply(this.bind["lower"+e].q.clone().invert()))),E=b(n.back.clone().applyQuaternion(M)),P=Math.atan2(y.dot(C.clone().cross(E)),C.dot(E));if(T=yn().setFromAxisAngle(y,P*.55).multiply(T),this.setQuat(r,T),this.setQuat(o,M.multiply(this.bind["hand"+e].q)),!this.palms)return;this.carrying&&this.carrying.side===e&&this.carrying();let O=this.palms[e],N=this.touch[e];O.group.position.copy(_),O.group.quaternion.copy(S),O.group.updateWorldMatrix(!0,!0),O.update({curl:t.curl,thumb:t.thumb,spread:t.spread,fist:t.fist,film:t.taken>0?{q:t.digits,w:ha(t.taken)}:null},O.ground=_.z<xi.near?()=>-9:this.floor,N,this.firm[e],this.root.localToWorld(m.clone()).sub(this.root.localToWorld(_.clone())));let L=O.group.position.y-_.y;t.rise=wt.clamp((t.rise||0)+(L>4e-4?L*.8:-.0012),0,.04)}giveHands(e,t){this.palms={L:e,R:t},this.root.add(e.group,t.group)}hold(e,t){this.touch[e]=t,this.closing={...this.closing,[e]:!0}}letGo(e){this.closing={...this.closing,[e]:!1}}bindParent(e){let t=this.bones[e].parent;return this.bind[t.name]?this.bind[t.name].q:yn()}blink(e){let t=(e+this.seed)%9.7,n=0;for(let s of[1.3,4.9,5.25,8.4]){let r=t-s;r>0&&r<.24&&(n=Math.max(n,r<.08?ha(r/.08):1-ha((r-.08)/.16)))}return n}update(e,t){this.inv=this.root.getWorldQuaternion(yn()).invert();for(let[c,u]of Object.entries(this.bones))u.quaternion.copy(/^(hips|spine|chest|head|clav|root|rig)/.test(c)?this.rest[c]:this.bind[c].local);this.root.updateMatrixWorld(!0),this.dt=t,this.ease(e,t);let n=this.lean+this.reach,s=at(1,0,0),r=at(0,1,0),o=at(0,0,1),a=Math.sin(e*1.45+this.seed);this.turn("spine",s,a*.006+yi(e*.5,1+this.seed)*.006+n*.5),this.turn("chest",s,-a*.009+n*.5),this.turn("chest",r,-this.sway),this.turn("clavL",o,a*.012),this.turn("clavR",o,-a*.012);let l=this.bones.head;if(l){let c=this.look.clone().sub(this.rootPos(l,at())),u=1-Math.exp(-t*5);this.yaw+=(wt.clamp(Math.atan2(c.x,c.z),-.8,.8)*.85-this.yaw)*u,this.pitch+=(wt.clamp(-Math.atan2(c.y-.1,Math.hypot(c.x,c.z)),-.3,.52)*.8-n-this.pitch)*u,this.turn("chest",r,this.yaw*.12),this.turn("head",r,this.yaw*.88+this.sway*.8+yi(e,3+this.seed)*.018),this.turn("head",at(Math.cos(this.yaw),0,-Math.sin(this.yaw)),this.pitch+yi(e,7+this.seed)*.014),this.turn("head",o,yi(e*.8,11+this.seed)*.02)}if(this.arm("L"),this.arm("R"),this.head){let c=1-Math.exp(-t*4),u=this.head.morphTargetInfluences,h=this.head.morphTargetDictionary||{};for(let d of Object.keys(this.face))this.face[d]+=(this.mood[d]-this.face[d])*c,h[d]!==void 0&&(u[h[d]]=this.face[d]);h.talk!==void 0&&(u[h.talk]=e<this.talkUntil?.35+.65*Math.abs(Math.sin(e*13)*Math.sin(e*7.3+1)):u[h.talk]*.7),u[h.blink===void 0?0:h.blink]=Math.max(this.blink(e),wt.clamp((this.pitch+n-.12)*1.1,0,.42))}}};var Ut=(i=0,e=0,t=0)=>new D(i,e,t),KM=["t","f1","f2","f3","f4"],$M=Ut(.62,0,-.78).normalize(),jM=[-86,0,24,54,88].map(i=>i*Math.PI/180),Id=(i,e)=>{let t=i.clone().normalize(),n=e.clone().addScaledVector(t,-e.dot(t)).normalize();return new Pe().makeBasis(n,t,n.clone().cross(t))},er=wt.clamp,gm=i=>{let e=er(i,0,1);return e*e*(3-2*e)},ls=Math.PI/180,no=[[4,46,-4,62,0,48],...[1,2,3,4].map(()=>[-7,7,-10,78,4,96])].map(i=>i.map(e=>e*ls)),ZM=[0,.05,-.02,-.12,-.22],JM=i=>[er(i*.75*ls,no[1][2],no[1][3]),er(i*(.82+.0062*Math.max(0,i))*ls,no[1][4],no[1][5])],Kc=class{constructor(e,t,n){let{joints:s,thick:r,thumb:o}=e.data;this.group=new Vt,this.root=e.copy(),t==="L"&&(this.root.scale.x=-1),this.group.add(this.root),this.mirror=t==="L"?-1:1,this.bones={},this.root.traverse(l=>{l.isBone&&(this.bones[l.name]=l),l.isMesh&&(this.mesh=l,l.material=l.material.clone(),l.material.color.setRGB(...n))}),this.root.updateMatrixWorld(!0),this.rest={};for(let[l,c]of Object.entries(this.bones)){let u=c.quaternion.clone();for(let h=c.parent;h&&h!==this.root;h=h.parent)u.premultiply(h.quaternion);this.rest[l]=u}let a=s.map(l=>Ut(...l));this.digits=KM.map((l,c)=>{let u=1+4*c,h=[a[u],a[u+1],a[u+2],a[u+3]],d=[0,1,2].map(m=>h[m+1].clone().sub(h[m])),f=h[3].clone().sub(h[0]).normalize(),p=c?Ut(ZM[c],0,-1).normalize():Ut(...o).lerp($M,.3).normalize(),_=f.clone().cross(p).normalize();return{name:l,i:c,at:h[0],l:d.map(m=>m.length()),palm:p,tilt:Math.atan2(f.x,f.y),inverse:d.map(m=>Id(m,_).invert()),r:Math.min(.0085,Math.max(.0055,r[u+3]/2)),q:[0,0,0],d:Ut(),p:Ut(),pts:[Ut(),Ut(),Ut()],turn:[0,0,0]}}),this.foreInverse=Id(Ut(0,-1,0),Ut(1,0,0)).invert(),this.wrist=r[0],this.palmSpots=[0,1,2,5,9,13,17].map(l=>({at:Ut(...s[l]),r:r[l]/2+.002})),this.palmSpots.push({at:Ut(...s[0]).lerp(Ut(...s[17]),.4),r:r[17]/2+.006}),this.tmp=Ut(),this.bones.fore.scale.set(.8,.6,.8)}wear(e){this.worn=e,this.bones.fore.scale.set(.88,.6,.88),this.root.add(e)}aim(e,t,n,s){let r=new Ze().setFromRotationMatrix(Id(n,s).multiply(t)).multiply(this.rest[e]),o=this.bones[e];o.userData.abs=r;let a=o.parent.userData.abs||this.rest[o.parent.name]||new Ze;o.quaternion.copy(a.clone().invert().multiply(r))}bendTo(e,[t,n,s]){e.i?(e.d.set(Math.sin(t),Math.cos(t),0),e.turn[0]=n,e.turn[1]=n+s,e.turn[2]=n+s*1.55):(e.d.set(-Math.sin(t)*Math.cos(n),Math.cos(t)*Math.cos(n),-Math.sin(n)),e.turn[0]=0,e.turn[1]=s*.6,e.turn[2]=s*1.5),e.p.copy(e.palm).addScaledVector(e.d,-e.palm.dot(e.d)).normalize();for(let r=0;r<3;r+=1)e.pts[r].copy(r?e.pts[r-1]:e.at).addScaledVector(e.d,Math.cos(e.turn[r])*e.l[r]).addScaledVector(e.p,Math.sin(e.turn[r])*e.l[r]);return e.pts[2]}room(e,t,n){this.bendTo(e,t);let s=1;for(let r=0;r<3;r+=1){let o=this.tmp.copy(e.pts[r]).applyMatrix4(this.root.matrixWorld);s=Math.min(s,o.y-n(o.x,o.z)-e.r-(r<2?.0015:0))}return s}lay(e,t,n,s=0){let r=this.room(e,t,n),o=no[e.i],a=r<0?1:(1-gm((r-.022)/.02))*(1-s);if(a<=0)return t;let l=s>.5?Math.max(o[2],t[1]-14*ls):o[2],c=Math.min(o[3],t[1]+(e.i?38:45)*ls);r<0?c=t[1]:l=t[1];let u=p=>this.room(e,[t[0],p,t[2]],n),h=r<0?u(l):r,d=r<0?r:u(c);if(d>0)l=c;else for(let p=0;p<5&&h>4e-4;p+=1){let _=l+(c-l)*er(h/(h-d),.05,.95),m=u(_);m>0?(l=_,h=m):(c=_,d=m)}let f=[t[0],t[1]+(l-t[1])*a,t[2]];for(let p=0;p<6&&s<=.5&&this.room(e,f,n)<-8e-4;p+=1)f[2]=Math.max(o[4],f[2]*.75);return f}touch(e,t,n){let s=no[e.i],r=[...t],o=[e.i?.02:.008,.005,.005],a=.004;for(let l=0;l<9;l+=1){let c=this.bendTo(e,r).clone().sub(n),u=[0,1,2].map(p=>{let _=[...r];return _[p]+=a,this.bendTo(e,_).clone().sub(n).sub(c).divideScalar(a)}),h=new ke,d=Ut(),f=[];for(let p=0;p<3;p+=1){for(let _=0;_<3;_+=1)f.push(u[p].dot(u[_])+(p===_?o[p]**2+2e-6:0));d.setComponent(p,-(u[p].dot(c)+o[p]**2*(r[p]-t[p])))}d.applyMatrix3(h.set(...f).invert());for(let p=0;p<3;p+=1)r[p]=er(r[p]+er(d.getComponent(p),-.5,.5),s[2*p]+(p?0:e.i?e.tilt:0),s[2*p+1]+(p?0:e.i?e.tilt:0))}return e.miss=this.bendTo(e,r).distanceTo(n),r}update(e,t,n,s,r){this.group.updateMatrixWorld(!0);let o=0;for(let _ of this.palmSpots){let m=this.tmp.copy(_.at).applyMatrix4(this.root.matrixWorld);o=Math.max(o,t(m.x,m.z)+_.r-m.y)}o>0&&(this.group.position.y+=o,this.group.updateMatrixWorld(!0));let a=_=>{let[m,g]=JM(e.curl[_-1]);return[this.digits[_].tilt*(.25+.75*e.spread),m,g]},l=(e.fist||0)*(1-(e.film?e.film.w:0));if(l>0){let _=0;for(let m=1;m<5;m+=1)_=Math.max(_,-this.room(this.digits[m],a(m),t));_>0&&(this.group.position.y+=(_+5e-4)*l,this.group.updateMatrixWorld(!0))}let c=this.root.matrixWorld,u=c.clone().invert(),h=Ut(0,1,0).transformDirection(c).setY(0).normalize(),d=Ut(1,0,0).transformDirection(c).setY(0).normalize(),f=(_,m)=>{let g=t(_,m);for(let v of n.columns)Math.hypot(_-n.at.x-v.x,m-n.at.z-v.z)<v.r&&(g=Math.max(g,n.at.y+v.h));return g};this.digits.forEach((_,m)=>{let g=e.thumb,v=m?a(m):[(24+e.spread*14-Math.max(0,g)*.3)*ls,(16+g*.75)*ls,(12+Math.max(0,g)*.4)*ls],S=e.film;S&&(v=v.map((y,b)=>y+(S.q[m][b]-y)*S.w));let w=this.lay(_,v,s>.3&&n&&n.columns?f:t,Math.max(l,S?S.w:0)),T=null;if(s>.001&&n)if(n.tips)T=n.tips(m,h,d,_.r);else{let y=this.bendTo(_,v).clone().applyMatrix4(c),b=9;for(let C=-2;C<=2;C+=1){let E=jM[m]+C*(m?.07:.3),P=h.clone().multiplyScalar(Math.cos(E)).addScaledVector(d,Math.sin(E)),O=.012,N=.004;for(let z of n.columns){let H=z.x*P.x+z.z*P.z,X=Math.abs(z.x*P.z-z.z*P.x),V=z.r+_.r;if(X<V){let Z=H+Math.sqrt(V*V-X*X);Z>O&&(O=Z,N=z.h)}}let L=Ut(n.at.x+P.x*O,n.at.y+er(N*.55,_.r,.022),n.at.z+P.z*O),B=L.distanceTo(y);B<b&&(b=B,T=L)}}if(_.miss=0,T){let y=this.touch(_,v,T.applyMatrix4(u)),b=s*(1-gm((_.miss-.012)/.02));v=w.map((C,E)=>C+(y[E]-C)*b),this.room(_,v,t)<0&&(v=this.lay(_,v,t))}else v=w;_.q=v,this.bendTo(_,v);let M=_.d.clone().cross(_.p).normalize();_.turn.forEach((y,b)=>this.aim(_.name+"abc"[b],_.inverse[b],_.d.clone().multiplyScalar(Math.cos(y)).addScaledVector(_.p,Math.sin(y)),M))});let p=0;for(let _ of this.digits)p=Math.max(p,-this.room(_,_.q,t));if(p>0&&(this.group.position.y+=Math.min(p,.03),this.group.updateMatrixWorld(!0)),r){let _=r.clone().normalize().transformDirection(u);this.aim("fore",this.foreInverse,_,Ut(1,0,0)),this.worn&&this.worn.quaternion.setFromUnitVectors(Ut(0,-1,0),_)}}};var vi=7,$c={grandma:["#77757a","#bdbcc0"],student:["#0b0908","#2a201b"],marek:["#231a14","#6f5a48"],red:["#4a2312","#98532c"],young:["#060607","#25201f"],vegas:["#100a0a","#3d2723"]},QM=[0,1,2],io=null;function eS(){if(io)return io;let i=1024,e=512,t=i/4,n=document.createElement("canvas");n.width=i,n.height=e;let s=n.getContext("2d");s.fillStyle="rgb(110,0,0)",s.fillRect(0,0,i,e);let r=5,o=()=>(r=r*16807%2147483647,r/2147483647);for(let[a,l,c,u]of[[0,9,15,2.6],[1,7,10,2.4],[2,6,2,2.2],[3,12,4,3.4]]){s.save(),s.beginPath(),s.rect(a*t,0,t,e),s.clip();for(let h=0;h<l;h+=1){let d=.09+.82*((h+.5+(o()-.5)*.7)/l),f=40+150*o(),p=.5+.5*Math.sqrt(o()),_=(o()-.5)*50,m=o()*.14,g=o()*6.28;for(let v=0;v<c;v+=1){let S=(o()-.5)*(.95/l)*t,w=e*(a===3?.55+.45*o():p*(.8+.2*o())),T=e*(a===3?0:m+.06*o()),M=Math.round(Math.min(255,Math.max(0,f+90*(o()-.5)))),y=a===3?14+10*o():4,b=o()*6.28,C=a===3?10:24,E=null;for(let P=T;P<=w;P+=C){let O=P/e,N=P/w,L=[a*t+d*t+S*(1-.75*N*N)+_*O*O+Math.sin((a===3?b:g)+O*(a===3?26:5))*y,P];E&&(s.strokeStyle=`rgb(${M},255,0)`,s.lineWidth=u*Math.max(.35,1-Math.max(0,N-.6)*1.6),s.lineCap="round",s.beginPath(),s.moveTo(...E),s.lineTo(...L),s.stroke()),E=L}}}s.restore()}return io=new Rs(n),io.flipY=!1,io.anisotropy=8,io}function tS(i){let e=new St({map:eS(),roughness:.75,metalness:0,side:Jt,alphaTest:.42,envMapIntensity:1.2});return e.alphaToCoverage=!0,e.userData.keep=!0,e.onBeforeCompile=t=>{t.uniforms.rootTint={value:new Me($c[i][0])},t.uniforms.endTint={value:new Me($c[i][1])},t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 strand; attribute vec3 kind; varying vec3 vStrand; varying vec3 vKind;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
 vStrand = normalMatrix * strand; vKind = kind;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 rootTint, endTint; varying vec3 vStrand; varying vec3 vKind; vec3 hairs = vec3( .45 );`).replace("#include <map_fragment>",`hairs = texture2D( map, vMapUv ).rgb;
        float along = vKind.x, one = vKind.y, top = vKind.z, far_ = max( 0., log2( max( length( dFdx( vMapUv * vec2( 1024., 512. ) ) ), length( dFdy( vMapUv * vec2( 1024., 512. ) ) ) ) + .001 ) );
        diffuseColor.rgb = mix( rootTint, endTint, clamp( .25 + .35 * along + .75 * ( hairs.r - .45 ) + .14 * ( one - .5 ), 0., 1. ) ) * mix( .72, 1., smoothstep( 0., .35, along ) ) * mix( .72, 1.04, top );
        diffuseColor.a = hairs.g * ( 1. + .1 * far_ );`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
 normal = normalize( vNormal ); nonPerturbedNormal = normal;`).replace("#include <lights_physical_pars_fragment>",De.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;","vec3 irradiance = saturate( ( dot( geometryNormal, directLight.direction ) + .35 ) / 1.35 ) * directLight.color;").replace("vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );",`vec3 T_ = normalize( vStrand ), H_ = normalize( directLight.direction + geometryViewDir );
          float a_ = dot( normalize( T_ + geometryNormal * ( .10 + .04 * ( vKind.y - .5 ) + .16 * ( hairs.r - .45 ) ) ), H_ ), b_ = dot( normalize( T_ - geometryNormal * ( .16 - .04 * ( vKind.y - .5 ) - .2 * ( hairs.r - .45 ) ) ), H_ );
          float open_ = smoothstep( -.1, .5, dotNL ) * mix( .25, 1., vKind.z ) * smoothstep( .0, .35, vKind.x ) * ( .6 + .8 * hairs.r );
          vec3 specularBRDF = open_ * ( vec3( .022 ) * pow( max( 0., 1. - a_ * a_ ), 60. ) + material.diffuseColor * .75 * pow( max( 0., 1. - b_ * b_ ), 14. ) );`).replace("reflectedLight.directSpecular += irradiance *","reflectedLight.directSpecular += directLight.color *"))},e.customProgramCacheKey=()=>"hair",e}function _m(i,e,t,n){let s=new DataView(t),[r,o,a,l,c]=[0,4,8,12,16].map(M=>s.getUint32(M,!0)),u=20;for(let[M,y]of[[i,r],[e,o]]){let b=new Set;for(let E=0;E<y;E+=1)b.add(s.getUint32(u,!0)),u+=4;let C=M.geometry=M.geometry.clone();y&&C.setIndex([...C.index.array].filter((E,P)=>!b.has(Math.floor(P/3))))}if(!l)return null;let h=e.geometry.attributes,d=new Float32Array(a*3),f=new Float32Array(a*3),p=new Uint16Array(a*4),_=new Float32Array(a*4),m=new Me,g=e.skeleton.bones.findIndex(M=>M.name==="head");for(let M=0;M<a;M+=1){let y=s.getUint32(u,!0);for(let C=0;C<3;C+=1)d[M*3+C]=h.position.getComponent(y,C)+s.getInt16(u+4+C*2,!0)/1e5;m.setRGB(...[10,11,12].map(C=>s.getUint8(u+C)/255),At).toArray(f,M*3);for(let C=0;C<4;C+=1)p[M*4+C]=h.skinIndex.getComponent(y,C),_[M*4+C]=h.skinWeight.getComponent(y,C);let b=s.getUint8(u+13)/255;if(b){for(let E=0;E<3;E+=1)_[M*4+E]*=1-b;p[M*4+3]=g,_[M*4+3]=b;let C=_[M*4]+_[M*4+1]+_[M*4+2];for(let E=0;E<3&&C;E+=1)_[M*4+E]*=(1-b)/C}u+=14}let v=new yt,S=[];for(let M=0;M<l;M+=1)S.push(s.getUint16(u,!0)),u+=2;for(let[M,y,b]of[["position",d,3],["color",f,3],["skinIndex",p,4],["skinWeight",_,4]])v.setAttribute(M,new et(y,b));v.setIndex(S),v.computeVertexNormals();let w=(M,y,b)=>Object.assign(n({map:null,normalMap:null,normalScale:new ye(1,1),roughnessMap:null},M),{vertexColors:!0,side:Jt,roughness:y,customProgramCacheKey:()=>b});v.addGroup(0,l-c,0),v.addGroup(l-c,c,1);let T=new As(v,[w([.07,.06,.06],.9,"lining"),w([.3,.22,.18],.6,"neck")]);return T.name="lining",T.receiveShadow=!0,T.position.copy(e.position),T.quaternion.copy(e.quaternion),T.scale.copy(e.scale),e.parent.add(T),T.bind(e.skeleton,e.bindMatrix),T}function ym(i,e,t){let n=new DataView(e),s=n.getUint32(0,!0),r=n.getUint32(4,!0),o=i.geometry=i.geometry.clone(),a=o.attributes.position.clone(),l=o.attributes.normal,c=new Float32Array(s),u=new D,h=new D;if(s!==a.count)return;for(let b=0;b<s;b+=1){c[b]=n.getUint8(8+b)/255;let C=n.getInt8(8+s+b)/1e4;C&&a.setXYZ(b,...u.fromBufferAttribute(a,b).addScaledVector(h.fromBufferAttribute(l,b),C).toArray())}o.attributes.position=a,o.setAttribute("cover",new et(c,1));let d=i.material,f=d.onBeforeCompile;d.onBeforeCompile=b=>{f(b),b.uniforms.cushion={value:new Me($c[t][0]).lerp(new Me($c[t][1]),.3).multiplyScalar(.85)},b.vertexShader=b.vertexShader.replace("#include <common>",`#include <common>
attribute float cover; varying float vCover;`).replace("#include <begin_vertex>",`#include <begin_vertex>
 vCover = cover;`),b.fragmentShader=b.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 cushion; varying float vCover;`).replace("#include <color_fragment>",`#include <color_fragment>
 diffuseColor.rgb = mix( diffuseColor.rgb, cushion, smoothstep( .35, .9, vCover ) );`)},d.customProgramCacheKey=()=>"dressed";let p=new Float32Array(r*vi*6),_=new Float32Array(p.length),m=new Float32Array(p.length),g=new Float32Array(p.length),v=new Float32Array(r*vi*4),S=new Uint32Array(r*(vi-1)*6),w=8+s*2,T=0;for(let b=0;b<r;b+=1){let C=[],E=[],P=[],O=w;w+=vi*12;let N=n.getUint8(w)/1e4,L=n.getUint8(w+1)/255,B=n.getUint8(w+2);w+=4;for(let X=0;X<vi;X+=1){let V=O+X*12,Z=K=>n.getInt8(V+K)/127;C.push([0,2,4].map(K=>n.getInt16(V+K,!0)/1e5)),E.push([6,7,8].map(Z)),P.push([9,10,11].map(Z))}let z=t==="student"?3:QM[B],H=L*97%1<.5;for(let X=0;X<vi;X+=1){let V=X/(vi-1),Z=C[Math.max(0,X-1)],K=C[Math.min(vi-1,X+1)],ie=N*.5*(1-.25*V*V);for(let me of[-1,1]){let Y=(b*vi+X)*2+(me>0?1:0);for(let ae=0;ae<3;ae+=1)p[Y*3+ae]=C[X][ae]+P[X][ae]*ie*me-E[X][ae]*6e-4,_[Y*3+ae]=E[X][ae]+P[X][ae]*.18*me,m[Y*3+ae]=K[ae]-Z[ae];g[Y*3]=V,g[Y*3+1]=L,g[Y*3+2]=[.1,.75,1][B],v[Y*2]=(z+(me>0!==H?.98:.02))/4,v[Y*2+1]=V}if(X){let me=(b*vi+X)*2;S.set([me-2,me-1,me,me-1,me+1,me],T),T+=6}}}let M=new yt;M.setAttribute("position",new et(p,3)),M.setAttribute("normal",new et(_,3)),M.setAttribute("strand",new et(m,3)),M.setAttribute("kind",new et(g,3)),M.setAttribute("uv",new et(v,2)),M.setIndex(new et(S,1));let y=new Mt(M,tS(t));y.name="hair",y.receiveShadow=!0,i.skeleton.bones.find(b=>b.name==="head").add(y)}var fa=[["p1","grandma",-1.375,.53,2.18],["p2","student",-1.44,-.57,.96],["p3","marek",-.37,-1,.16],["p4","red",1.44,-.57,-.96],["p5","young",1.375,.53,-2.18],["dealer","vegas",.33,-.905,-.1]],xm=.045,Pd={vegas:[1.1,.8,1.235,.09],red:[1.17,.84,1.15,-.06],grandma:[1.13,.87,1.12,-.06],young:[1.06,.92,1.12,-.03]},nS={grandma:["h_old",[1,.96,.93],[1196074,.8,!1]],student:["h_dark",[1,1,1],[11895599,.85,!0,1.08,1.12]],marek:["h_man",[1,.95,.92],[2829366,.95,!0]],red:["h_lady",[1,.97,.96],[1907224,.5,!1]],young:["h_man",[1.06,.98,.92],[9348024,.9,!1]],vegas:["h_lady",[1,.93,.86],[5973104,.42,!1,.98]]},vm=["h_man","h_lady","h_old","h_dark"];function iS(i){let e=i.geometry=i.geometry.clone(),t=i.skeleton.bones.findIndex(l=>l.name==="head"),n=e.attributes.skinIndex,s=e.attributes.skinWeight,r=[...e.index.array],o=[],a=l=>{let c=0;for(let u=0;u<4;u+=1)n.getComponent(l,u)===t&&(c+=s.getComponent(l,u));return c>.12};for(let l=0;l<r.length;l+=3)!a(r[l])&&!a(r[l+1])&&!a(r[l+2])&&o.push(r[l],r[l+1],r[l+2]);e.setIndex(o)}function sS(i,e,t,n=.13){let s=i.geometry,r=i.skeleton.bones.map(u=>u.name),o=s.attributes.skinIndex=s.attributes.skinIndex.clone(),a=s.attributes.skinWeight,l=s.attributes.position=s.attributes.position.clone(),c=new D;for(let u of["L","R"]){let h=i.skeleton.boneInverses[r.indexOf("hand"+u)],d=h.clone().invert(),f=[],p=new RegExp("^hand"+u+"$"),_=r.indexOf("lower"+u),m=c.setFromMatrixPosition(i.skeleton.boneInverses[r.indexOf("lower"+u)].clone().invert()).applyMatrix4(h).clone().normalize();for(let T=0;T<l.count;T+=1){let M=0;for(let E=0;E<4;E+=1)(p.test(r[o.getComponent(T,E)])||o.getComponent(T,E)===_)&&(M+=a.getComponent(T,E));let y=c.fromBufferAttribute(l,T).applyMatrix4(h).clone(),b=y.dot(m),C=y.lengthSq()-b*b<t*t;if(M>.5&&C&&b>0&&b<.06)for(let E=0;E<4;E+=1)p.test(r[o.getComponent(T,E)])&&o.setComponent(T,E,_);M>.5&&C&&b>-.03&&b<n&&f.push([T,y.addScaledVector(m,-b),b])}let g=new mn;for(let[,T,M]of f)M>.034&&M<.055&&g.expandByPoint(T);let v=g.getCenter(new D);v.addScaledVector(m,-v.dot(m));let S=g.getSize(new D),w=Math.min(1,2*e/Math.max(S.x,S.z));for(let[T,M,y]of f){let b=Math.min(1,Math.max(0,1-y/n)),C=b*b*(3-2*b);M.addScaledVector(v,-C).multiplyScalar(1-(1-w)*C);let E=e*1.05+Math.max(0,y-.042)*1.2;y<.07&&M.length()>E&&M.setLength(E),M.addScaledVector(m,y).applyMatrix4(d),l.setXYZ(T,M.x,M.y,M.z)}}}function rS(i,e){let t=i.geometry,n=i.skeleton.bones.map(_=>_.name),s=Object.keys(t.attributes),r=s.map(_=>t.attributes[_].itemSize),o=t.index.array,a=s.map(()=>[]),l=new D,c=t.attributes.skinIndex,u=t.attributes.skinWeight,h=new Float32Array(c.count).fill(1),d=[];for(let _=0;_<c.count;_+=1){s.forEach((m,g)=>{for(let v=0;v<r[g];v+=1)a[g].push(t.attributes[m].getComponent(_,v))});for(let m of["L","R"]){let g=0,v=0;for(let S=0;S<4;S+=1){let w=n[c.getComponent(_,S)],T=u.getComponent(_,S);new RegExp("^(lower|hand|thumb.|f..)"+m+"$").test(w)&&(g+=T),new RegExp("^(thumb.|f..)"+m+"$").test(w)&&(v+=T)}g>.5&&(h[_]=e-l.fromBufferAttribute(t.attributes.position,_).applyMatrix4(i.skeleton.boneInverses[n.indexOf("hand"+m)]).y),v>.2&&(h[_]=Math.min(h[_],-.004))}}let f=new Map,p=(_,m)=>{let g=_<m?_*1e6+m:m*1e6+_;if(f.has(g))return f.get(g);let v=h[_]/(h[_]-h[m]),S=a[0].length/r[0];return s.forEach((w,T)=>{for(let M=0;M<r[T];M+=1){let y=a[T][_*r[T]+M];a[T].push(/^skin/.test(w)?y:y+(a[T][m*r[T]+M]-y)*v)}}),f.set(g,S),S};for(let _=0;_<o.length;_+=3){let m=[o[_],o[_+1],o[_+2]],g=[];m.forEach((v,S)=>{let w=m[(S+1)%3];h[v]>0&&g.push(v),h[v]>0!=h[w]>0&&g.push(h[v]>0?p(v,w):p(w,v))});for(let v=2;v<g.length;v+=1)d.push(g[0],g[v-1],g[v])}i.geometry=new yt,s.forEach((_,m)=>i.geometry.setAttribute(_,new et(_==="skinIndex"?new Uint16Array(a[m]):new Float32Array(a[m]),r[m]))),i.geometry.setIndex(d)}function oS([i,e,t,n=1,s=1]){let r=new Or([[.024,-.058],[.0305,-.06],[.0318,-.056],[.0308,-.03],[.0298,-.012],[.0288,-.0085],[.0265,-.009],[.0255,-.016]].map(([l,c])=>new ye(l,c)),60),o=r.attributes.position;if(t)for(let l=0;l<o.count;l+=1){let c=Math.round(l/8),u=1+(c%2?.014:-.014);o.setX(l,o.getX(l)*u),o.setZ(l,o.getZ(l)*u)}r.computeVertexNormals();let a=new Mt(r,new St({color:i,roughness:e}));return a.castShadow=a.receiveShadow=!0,a.scale.set(1.07*n,s,1.02*n),a}function aS(i){let e=new Or([[.0195,-.036],[.021,-.0365],[.0218,-.035],[.0221,-.025],[.0218,-.015],[.021,-.0135],[.0195,-.014]].map(([n,s])=>new ye(n,s)),60),t=new Mt(e,new St({color:i,roughness:.42}));return t.castShadow=t.receiveShadow=!0,t.scale.set(1.17,1,1.15),t}function lS(i,e){let t=Pd[e],n=new Vt;if(n.add(i),!t)return i.position.y+=xm,n;let[s,,r,o=0]=t,a=i.getObjectByName("head"),l=new D;return i.updateMatrixWorld(!0),a.getWorldPosition(l),i.scale.multiplyScalar(s),i.position.set(0,r+(e==="vegas"?0:xm)-l.y*s,l.z-l.z*s+o),n}var cS=i=>{let e={L:i(.138,-.53,.066,-.395,8,[16,18,22,28]),R:i(-.15,-.555,-.085,-.415,-8,[24,27,32,38])};return e.L.elbow.set(.2,.45,-.95),e.R.elbow.set(-.21,.45,-.95),e};function bm(i,e,t){let n={},s=(r,o,a,l,c,u)=>{let h=u?"marek":o.name,d=u?Zr(o.scene):lS(o.scene,o.name),f=new Vt,p=[];d.traverse(S=>{S.isMesh&&p.push(S)}),!u&&o.mend&&_m(p.find(S=>S.morphTargetInfluences),p.find(S=>!S.morphTargetInfluences),o.mend,Yc),p.forEach(S=>{let w=!!S.morphTargetInfluences;if(w||sS(S,h==="vegas"?.0215:.0255,h==="vegas"?.05:.08),w||rS(S,-.022),u){w?S.visible=!1:iS(S);return}S.castShadow=S.receiveShadow=!0;for(let T of[S.material.map,S.material.normalMap])T&&(T.anisotropy=8);S.material=Yc(S.material,w?[.3,.22,.18]:[.07,.06,.06]),w&&o.hair&&ym(S,o.hair,h)});let _=new qc(d,o.animations,r==="dealer"?{home:cS}:{lap:!0});!u&&Pd[o.name]&&_.bones.head.scale.setScalar(Pd[o.name][1]);let[m,g,v]=nS[h];_.giveHands(...["L","R"].map(S=>{let w=new Kc(t[m],S,g);return w.mesh.castShadow=w.mesh.receiveShadow=!0,w.mesh.material=Object.assign(Yc(w.mesh.material,[.3,.22,.18]),{roughness:.55}),w.mesh.material.color.setRGB(...g),w.wear(h==="vegas"?aS(v[0]):oS(v)),w})),f.rotation.y=c,f.position.set(a+Math.sin(c),0,l+Math.cos(c)),f.add(d),i.add(f),f.updateMatrixWorld(!0),n[r]=_,d.traverse(S=>{S.isSkinnedMesh&&S.name!=="hand_mesh"&&(S.boundingSphere=new rn(S.worldToLocal(new D(a+Math.sin(c)*.2,.95,l+Math.cos(c)*.2)),.85/S.getWorldScale(new D).x))})};s("you",e.marek,0,1,Math.PI,!0);for(let[r,o,a,l,c]of fa)s(r,{...e[o],name:o},a,l,c);return n.dealer.lean=.03,Object.assign(n.dealer.body,{bend:.7,turn:1.3,most:.42,back:.5}),n.dealer.mood={smile:.25,frown:0,browUp:0},n}function Mm(i,e,t){i.forEach((n,s)=>{let r=Math.floor(e/1.3+s*.37);if(n.beat===r)return;n.beat=r;let o=a=>{let l=Math.sin((r*7+s*13+a)*12.9898)*43758.5;return l-Math.floor(l)};if(o(1)<.55){let a=o(2)<.5?"L":"R",l=a==="L"?1:-1;n.hand(a,{at:new D(l*(.05+o(3)*.16),.8,-.38-o(4)*.14),aim:new D(l*o(3)*.1,.768,-.2-o(4)*.14),curl:[30,34,38,44],thumb:20},.6,.06).then(()=>n.goHome(a,.6))}n.look.copy(n.root.worldToLocal(o(5)<.5?t.position.clone():new D((o(6)-.5)*1.6,.8,(o(7)-.5)*.6))),n.mood={smile:o(8)<.3?1:0,frown:o(8)>.8?.8:0,browUp:o(9)*.5}})}var jc=class{constructor(e,t){this.panel=e,this.setLevel=t,this.levels=["Eko","HD"],this.results=[],this.round=-1,this.wait=0,this.next()}next(){this.round+=1,this.frames=[],this.cpu=0,this.time=0,this.round<this.levels.length&&this.setLevel(this.round)}frame(e,t,n){if(!(this.round>=this.levels.length)){if(this.time+=e,this.time>2500&&(this.frames.push(e),this.cpu+=t),this.time>10500){let s=[...this.frames].sort((o,a)=>o-a),r=s.reduce((o,a)=>o+a,0)/s.length;if(this.results.push(`${this.levels[this.round]}: ${Math.round(1e3/r)} kl./s, najwolniej ${Math.round(1e3/s[Math.floor(s.length*.98)])}, ruch ${(this.cpu/s.length).toFixed(1)} ms`),this.next(),this.round>=this.levels.length){this.setLevel(0),this.show(n,"Gotowe. Zr\xF3b zrzut ekranu.");return}}(this.wait+=e)>500&&(this.wait=0,this.show(n,`Mierz\u0119: ${this.levels[this.round]}\u2026 ${Math.round(1e3/e)} kl./s`))}}show(e,t){this.panel.replaceChildren(...[t,...this.results,`Tr\xF3jk\u0105ty: ${Math.round(e.triangles/1e3)} tys., ekran ${innerWidth}\xD7${innerHeight} \xD7 ${(devicePixelRatio||1).toFixed(1)}`].map(n=>{let s=document.createElement("p");return s.textContent=n,s}))}};var Sm={p1:"Halina",p2:"Leon",p3:"Marek",p4:"Ruta",p5:"Kai"},cs=["p1","p2","p3","p4","p5"],i2=["you",...cs],wm={pl:{you:"Ty",pot:"Pula",min:"Min",halfPot:"1/2 puli",fullPot:"Pula",allIn:"All in",nextHand:"Nast\u0119pne rozdanie",handNo:i=>`Rozdanie #${i}`,dealt:"Rozdano karty",yourTurn:"Tw\xF3j ruch",thinking:i=>`${i} my\u015Bli\u2026`,rebuy:i=>`${i}: dokupiono do 500`,blind:(i,e)=>`${i}: blind ${e}`,winSingle:(i,e,t)=>`${i==="you"?"Wygrywasz":`${i} wygrywa`} ${e}${t?`: ${t}`:""}`,splitPot:(i,e)=>`Podzia\u0142 puli: ${i}${e?` (${e})`:""}`,sidePot:(i,e,t)=>`${e>1?`Boczna ${i}`:"Pula boczna"}: ${t}`,peekAria:i=>`Twoje karty: ${i}`,amountAria:"Kwota zak\u0142adu",hudAria:"Interfejs gry",hands:{HIGH_CARD:"wysoka karta",PAIR:"para",TWO_PAIR:"dwie pary",TRIPS:"tr\xF3jka",STRAIGHT:"strit",FLUSH:"kolor",FULL_HOUSE:"ful",QUADS:"kareta",STRAIGHT_FLUSH:"poker",ROYAL_FLUSH:"poker kr\xF3lewski"}},en:{you:"You",pot:"Pot",min:"Min",halfPot:"1/2 pot",fullPot:"Pot",allIn:"All in",nextHand:"Next hand",handNo:i=>`Hand #${i}`,dealt:"Cards dealt",yourTurn:"Your turn",thinking:i=>`${i} thinking\u2026`,rebuy:i=>`${i}: rebuy to 500`,blind:(i,e)=>`${i}: blind ${e}`,winSingle:(i,e,t)=>`${i==="you"?"You win":`${i} wins`} ${e}${t?`: ${t}`:""}`,splitPot:(i,e)=>`Split pot: ${i}${e?` (${e})`:""}`,sidePot:(i,e,t)=>`${e>1?`Side ${i}`:"Side pot"}: ${t}`,peekAria:i=>`Your cards: ${i}`,amountAria:"Bet amount",hudAria:"Game HUD",hands:{HIGH_CARD:"high card",PAIR:"pair",TWO_PAIR:"two pair",TRIPS:"three of a kind",STRAIGHT:"straight",FLUSH:"flush",FULL_HOUSE:"full house",QUADS:"four of a kind",STRAIGHT_FLUSH:"straight flush",ROYAL_FLUSH:"royal flush"}}},uS={S:"\u2660",H:"\u2665",D:"\u2666",C:"\u2663"},hS=new Set(["H","D"]);function He(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!==void 0&&(n.textContent=t),n}function Ld(i,e,t){return Math.max(e,Math.min(t,Math.round(i)))}function Zc(){return{you:0,p1:0,p2:0,p3:0,p4:0,p5:0}}function dS(){return{you:500,p1:500,p2:500,p3:500,p4:500,p5:500}}function fS(i){let e=i.slice(0,-1);return e==="T"?"10":e}function pS(i){let e=i.slice(-1),t=He("span",hS.has(e)?"duel-card is-red":"duel-card");t.dataset.card=i;let n=He("span","duel-card__rank",fS(i)),s=He("span","duel-card__suit",uS[e]||e);return t.append(n,s),t}function Tm(i,{lang:e,onAct:t,onNext:n,onPeek:s}={}){let r=e==="en"?wm.en:wm.pl,o=He("div","duel-hud hud6");o.setAttribute("aria-label",r.hudAria);let a=He("div","hud6-plates"),l=new Map;for(let x of cs){let I=He("div","duel-plate hud6-plate");I.dataset.seat=x,I.hidden=!0;let q=He("div","duel-plate__head"),$=He("span","duel-plate__name",Sm[x]||x),ne=He("span","duel-dealer","D");ne.hidden=!0,q.append($,ne);let oe=He("div","duel-plate__meta"),Q=He("strong","duel-plate__stack","500"),ee=He("span","duel-plate__bet hud6-plate__act");ee.hidden=!0,oe.append(Q,ee),I.append(q,oe),a.append(I),l.set(x,{plate:I,dealer:ne,stack:Q,action:ee,folded:!1,allIn:!1,lastAction:"",x:null,y:null,visible:!1})}let c=He("div","duel-hud__top hud6__top"),u=He("div","duel-hud__spacer"),h=He("div","duel-pot"),d=He("span","duel-pot__label",r.pot),f=He("strong","duel-pot__value","0");h.append(d,f);let p=He("div","duel-hud__spacer");c.append(u,h,p);let _=He("div","duel-hud__bottom"),m=He("div","duel-msg hud6-msg");m.setAttribute("aria-live","polite"),m.hidden=!0;let g=He("span","hud6-msg__main"),v=He("span","hud6-msg__sub");v.hidden=!0,m.append(g,v);let S=He("div","duel-hud__grid"),w=He("div","duel-self"),T=He("button","duel-cards");T.type="button",T.hidden=!0;let M=He("div","duel-plate duel-plate--you"),y=He("div","duel-plate__head"),b=He("span","duel-plate__name",r.you),C=He("span","duel-dealer","D");C.hidden=!0,y.append(b,C);let E=He("div","duel-plate__meta"),P=He("strong","duel-plate__stack","500"),O=He("span","duel-plate__bet");O.hidden=!0,E.append(P,O),M.append(y,E),w.append(T,M);let N=He("div","duel-controls"),L=He("div","duel-sizing"),B=He("div","duel-chips"),z=He("button","duel-chip",r.min),H=He("button","duel-chip",r.halfPot),X=He("button","duel-chip",r.fullPot),V=He("button","duel-chip",r.allIn);[z,H,X,V].forEach(x=>{x.type="button"}),B.append(z,H,X,V);let Z=He("div","duel-slider-wrap"),K=document.createElement("input");K.type="range",K.className="duel-slider",K.setAttribute("aria-label",r.amountAria),Z.append(K),L.append(B,Z);let ie=He("div","duel-actions"),me=He("button","duel-btn duel-btn--fold","Fold"),Y=He("button","duel-btn duel-btn--call","Check"),ae=He("button","duel-btn duel-btn--raise","Bet");[me,Y,ae].forEach(x=>{x.type="button"}),ie.append(me,Y,ae);let be=He("button","duel-btn duel-btn--next",r.nextHand);be.type="button",be.hidden=!0,N.append(L,ie,be),S.append(w,N),_.append(m,S),o.append(a,c,_),i.append(o);let J={busy:!1,yourTurn:!1,ended:!1,pot:0,bets:Zc(),stacks:dS(),legal:null,sliderAmount:0,sizing:!1,showdownHands:null};function ue(x){return x==="you"?r.you:Sm[x]||x}function ze(x){return r.hands[x]||x||""}function nt(x,I=""){let q=x||"",$=I||"";g.textContent=q,v.textContent=$,v.hidden=!$,m.hidden=!q&&!$}function Ne(x,I){let q=x.lastAction||(J.bets[I]>0?String(J.bets[I]):"");q?(x.action.textContent=q,x.action.hidden=!1):(x.action.textContent="",x.action.hidden=!0)}function Ye(){P.textContent=String(J.stacks.you??0),f.textContent=String(J.pot),J.bets.you>0?(O.textContent=String(J.bets.you),O.hidden=!1):O.hidden=!0;for(let x of cs){let I=l.get(x);I.stack.textContent=String(J.stacks[x]??0),Ne(I,x)}}function ut(){let x=J.legal,I=x?.raiseKind==="RAISE"?"Raise":"Bet";x&&x.raiseKind?ae.textContent=J.sizing?`${I} ${J.sliderAmount}`:I:ae.textContent=I}function Ve(){let x=J.yourTurn&&!J.ended&&!J.busy,I=J.legal;x||(J.sizing=!1),L.hidden=!x||!J.sizing,ie.hidden=!x,be.hidden=!J.ended,be.disabled=J.busy||!J.ended,me.disabled=!x||!I?.canFold,I?.call>0?(Y.textContent=`Call ${I.call}`,Y.disabled=!x):(Y.textContent="Check",Y.disabled=!x||!I?.canCheck);let q=x&&!!I?.raiseKind&&I.minRaise!=null&&I.maxRaise!=null;q?(K.min=String(I.minRaise),K.max=String(I.maxRaise),K.step="1",J.sliderAmount=Ld(J.sliderAmount||I.minRaise,I.minRaise,I.maxRaise),K.value=String(J.sliderAmount)):(K.min="0",K.max="0",K.value="0"),K.disabled=!q,ae.disabled=!q,[z,H,X,V].forEach($=>{$.disabled=!q}),ut()}function Tt(x){let I=J.legal;!I||I.minRaise==null||I.maxRaise==null||(J.sliderAmount=Ld(x,I.minRaise,I.maxRaise),K.value=String(J.sliderAmount),ut())}function lt(x){M.classList.toggle("is-turn",x==="you");for(let I of cs){let q=l.get(I),$=I===x;q.plate.classList.toggle("is-turn",$),q.plate.classList.toggle("is-thinking",$)}}function vn(x){let I=new Set(Array.isArray(x)?x:[]);M.classList.toggle("is-winner",I.has("you"));for(let q of cs)l.get(q).plate.classList.toggle("is-winner",I.has(q))}function mt(){M.classList.remove("is-winner");for(let x of cs)l.get(x).plate.classList.remove("is-winner")}function An(x){let I=Array.isArray(x?.winners)?x.winners:[];if(I.length===0)return"";let q=ze(J.showdownHands?.[I[0]]?.name);if(I.length===1){let ne=I[0],oe=x.shares?.[ne]??x.amount??0;return r.winSingle(ne==="you"?"you":ue(ne),oe,q)}let $=I.map(ne=>`${ue(ne)} ${x.shares?.[ne]??0}`).join(", ");return r.splitPot($,q)}function kt(x){let I=Array.isArray(x?.winners)?x.winners:[];if(I.length===0)return"";let q=ze(J.showdownHands?.[I[0]]?.name);if(I.length===1){let ne=I[0],oe=x.shares?.[ne]??x.amount??0;return`${ue(ne)} ${oe}${q?` (${q})`:""}`}return`${I.map(ne=>`${ue(ne)} ${x.shares?.[ne]??0}`).join(", ")}${q?` (${q})`:""}`}function ln(x){let I=x.action;return I==="FOLD"?"Fold":x.allIn?"All in":I==="CHECK"?"Check":I==="CALL"?`Call ${x.amount}`:I==="BET"?`Bet ${x.amount}`:I==="RAISE"?`Raise ${x.bets?.[x.who]??x.amount}`:""}function cn(){typeof s=="function"&&s()}function un(){J.busy||!J.ended||typeof n=="function"&&n()}function k(){!J.yourTurn||J.busy||!J.legal?.canFold||typeof t=="function"&&t({type:"FOLD"})}function hn(){!J.yourTurn||J.busy||!J.legal||(J.legal.call>0?typeof t=="function"&&t({type:"CALL"}):J.legal.canCheck&&typeof t=="function"&&t({type:"CHECK"}))}function ht(){if(!(!J.yourTurn||J.busy||!J.legal?.raiseKind)){if(!J.sizing){J.sizing=!0,Ve();return}typeof t=="function"&&t({type:J.legal.raiseKind,amount:J.sliderAmount})}}function dt(){Tt(Number(K.value))}function ce(x){let I=J.legal;if(!I||!I.raiseKind)return 0;if(x==="min")return I.minRaise;if(x==="allIn")return I.maxRaise;let q=(J.bets.you||0)+(I.call||0),$=J.pot+(I.call||0),ne=x==="half"?q+$/2:q+$;return Ld(ne,I.minRaise,I.maxRaise)}let It=()=>Tt(ce("min")),Le=()=>Tt(ce("half")),Be=()=>Tt(ce("pot")),R=()=>Tt(ce("allIn"));return T.addEventListener("click",cn),be.addEventListener("click",un),me.addEventListener("click",k),Y.addEventListener("click",hn),ae.addEventListener("click",ht),K.addEventListener("input",dt),z.addEventListener("click",It),H.addEventListener("click",Le),X.addEventListener("click",Be),V.addEventListener("click",R),Ye(),Ve(),{plate(x,I,q,$){let ne=l.get(x);if(!ne)return;let oe=!!$&&Number.isFinite(I)&&Number.isFinite(q);if(ne.visible!==oe&&(ne.visible=oe,ne.plate.hidden=!oe),!oe)return;let Q=Math.round(I),ee=Math.round(q);(ne.x!==Q||ne.y!==ee)&&(ne.x=Q,ne.y=ee,ne.plate.style.transform=`translate(${Q}px, ${ee}px) translate(-50%, -50%)`)},handle(x){if(!(!x||typeof x!="object"))switch(x.type){case"rebuy":{J.stacks={...x.stacks},Ye(),nt(r.rebuy(ue(x.who)));break}case"hand":{J.ended=!1,J.yourTurn=!1,J.legal=null,J.showdownHands=null,J.pot=0,J.bets=Zc(),J.stacks={...x.stacks},C.hidden=x.button!=="you",M.classList.remove("is-folded");for(let I of cs){let q=l.get(I);q.dealer.hidden=x.button!==I,q.folded=!1,q.allIn=!1,q.lastAction="",q.plate.classList.remove("is-folded")}T.hidden=!0,T.replaceChildren(),mt(),lt(null),Ye(),Ve(),nt(r.handNo(x.handNo));break}case"blind":{J.bets={...x.bets},J.stacks={...x.stacks},J.pot=x.pot;let I=l.get(x.who);I&&(J.stacks[x.who]===0?(I.allIn=!0,I.lastAction="All in"):I.lastAction=String(x.amount)),Ye(),nt(r.blind(ue(x.who),x.amount));break}case"deal":{T.replaceChildren(...(x.you||[]).map(pS)),T.setAttribute("aria-label",r.peekAria((x.you||[]).join(" "))),T.hidden=!1,nt(r.dealt);break}case"turn":{J.yourTurn=x.who==="you",J.legal=J.yourTurn?x.legal:null,J.yourTurn&&J.legal?.minRaise!=null&&(J.sliderAmount=J.legal.minRaise),lt(x.who),Ve(),J.yourTurn&&nt(r.yourTurn);break}case"think":{lt(x.who),nt(r.thinking(ue(x.who)));break}case"action":{J.yourTurn=!1,J.legal=null,J.bets={...x.bets},J.stacks={...x.stacks},J.pot=x.pot,lt(null);let I=ln(x);if(x.who==="you")x.action==="FOLD"&&M.classList.add("is-folded");else{let q=l.get(x.who);q&&(q.lastAction=I,x.action==="FOLD"&&(q.folded=!0,q.plate.classList.add("is-folded")),x.allIn&&(q.allIn=!0))}Ye(),Ve(),nt(`${ue(x.who)}: ${I}`);break}case"street":{J.bets=Zc(),J.pot=x.pot;for(let q of cs){let $=l.get(q);!$.folded&&!$.allIn&&($.lastAction="")}Ye();let I=x.street==="FLOP"?"Flop":x.street==="TURN"?"Turn":"River";nt(`${I}: ${(x.cards||[]).join(" ")}`);break}case"showdown":{J.showdownHands=x.best||null;break}case"refund":{J.stacks={...J.stacks,[x.who]:Number(J.stacks[x.who]??0)+Number(x.amount??0)},J.pot=Math.max(0,J.pot-Number(x.amount??0)),Ye();break}case"award":{J.stacks={...x.stacks},J.bets=Zc(),J.pot=0,Ye();let I=x.winners||[];vn(I);let q=Array.isArray(x.pots)?x.pots:[];if(q.length>0){let $=An(q[0]),ne=q.slice(1),oe=ne.map((Q,ee)=>r.sidePot(ee+1,ne.length,kt(Q))).join(" \xB7 ");nt($,oe)}else if(I.length>0){let $=ze(J.showdownHands?.[I[0]]?.name);if(I.length===1){let ne=I[0];nt(r.winSingle(ne==="you"?"you":ue(ne),x.amounts?.[ne]??0,$))}else{let ne=I.map(oe=>`${ue(oe)} ${x.amounts?.[oe]??0}`).join(", ");nt(r.splitPot(ne,$))}}break}case"end":{J.ended=!0,J.yourTurn=!1,J.legal=null,J.stacks={...x.stacks},lt(null),Ye(),Ve();break}}},setBusy(x){J.busy=!!x,Ve()},destroy(){T.removeEventListener("click",cn),be.removeEventListener("click",un),me.removeEventListener("click",k),Y.removeEventListener("click",hn),ae.removeEventListener("click",ht),K.removeEventListener("input",dt),z.removeEventListener("click",It),H.removeEventListener("click",Le),X.removeEventListener("click",Be),V.removeEventListener("click",R),o.remove()}}}async function Nd({panel:i,director:e,chips:t,go:n,tempo:s}){let r={what:"karty",film:!0,slow:!1},o=[],a=()=>{for(let[d,f]of o)d.setAttribute("aria-pressed",String(f()))},l=(...d)=>{let f=document.createElement("div");for(let[p,_,m]of d){let g=document.createElement("button");g.type="button",g.textContent=p,g.addEventListener("click",()=>{m(),a()}),o.push([g,_]),f.append(g)}i.append(f)},c=(d,f)=>()=>{r.what=d,n(f)};l(["Krupierka rozdaje",()=>r.what==="karty",c("karty","krupierka")],["Marek: \u017Cetony",()=>r.what==="zetony",c("zetony","marek")],["Marek: karty",()=>r.what==="gra",c("gra","marek")]),l(["Ruch z filmu",()=>r.film,()=>{r.film=e.recorded=!0}],["Poprzedni",()=>!r.film,()=>{r.film=e.recorded=!1}],["Wolniej",()=>r.slow,()=>{r.slow=!r.slow,s(r.slow?.35:1)}]),a(),i.hidden=!1,n("krupierka",!0);let u=!1,h={karty:async()=>{await e.deal(["QS","9H"],["p3","you"]),await Ce(.5),r.what==="karty"&&await e.street(["QH","7C","2D"],"FLOP"),await Ce(.9),await e.clear(),await Ce(.6)},zetony:async()=>{t.set("stack-p3",500),t.set("bet-p3",0),await Ce(.5),await e.push("p3",60,!1),await Ce(1),r.what==="zetony"&&await e.push("p3",440,!0),await Ce(1.2),r.what==="zetony"&&await e.rake("p3",500),await Ce(1.4)},gra:async()=>{u=!u,e.folded=new Set,await e.deal(["QS","9H"],["p3"]),await Ce(.3),await e.peek("p3",1.6),await Ce(.7),r.what==="gra"&&await e.play({type:"action",who:"p3",action:"CHECK"}),await Ce(1),u?await e.show("p3",["QS","9H"]):await e.play({type:"action",who:"p3",action:"FOLD"}),await Ce(1.6),await e.clear(),t.set("bet-p3",0),await Ce(.8)}};for(;;)await h[r.what]()}var Am=i=>{let e=document.createElement("canvas"),t=e.getContext("2d"),n=t.createRadialGradient(64,64,0,64,64,64);e.width=e.height=128;for(let[s,r]of i)n.addColorStop(s,`rgba(255,255,255,${r})`);return t.fillStyle=n,t.fillRect(0,0,128,128),new Rs(e)};function Em(i,e){let t=[],n=new D;e.updateMatrixWorld(!0),e.traverse(r=>{if(!r.isMesh||!r.userData.shade)return;let o=r.geometry.attributes.position;for(let a=0;a<o.count;a+=1){n.fromBufferAttribute(o,a).applyMatrix4(r.matrixWorld);let l=t.find(c=>c.sum.clone().divideScalar(c.n).distanceTo(n)<.4);l?(l.sum.add(n),l.n+=1):t.push({sum:n.clone(),n:1})}});let s=Am([[0,.5],[.18,.26],[.45,.07],[1,0]]);for(let r of t){let o=new Co(new Pr({map:s,color:new Me().setRGB(1,.62,.32),blending:qo,depthWrite:!1,transparent:!0}));o.position.copy(r.sum.divideScalar(r.n)),o.position.multiplyScalar(.9).setY(r.sum.y),o.scale.setScalar(1.15),i.add(o)}return t.length}var mS=new Pe,gS=new Ze,_S=new D,yS=new D,Jc=new D,xS=new D(0,1,0),Qc=class{constructor(e,t,n){this.palms=Object.values(t).flatMap(r=>[r.palms.L,r.palms.R]),this.chips=n;let s=new Cs(1,1).rotateX(-Math.PI/2);this.mesh=new ai(s,new Kt({map:Am([[0,.85],[.35,.62],[.7,.18],[1,0]]),color:0,transparent:!0,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-2}),48),this.mesh.frustumCulled=!1,this.mesh.renderOrder=1,e.add(this.mesh)}put(e,t,n,s,r){this.n<48&&this.mesh.setMatrixAt(this.n++,mS.compose(_S.set(e,ot+4e-4,t),gS.setFromAxisAngle(xS,r),yS.set(n,1,s)))}update(){this.n=0;for(let e of this.palms){let t=e.digits[2].pts[2];Jc.copy(t).applyMatrix4(e.root.matrixWorld);let n=e.group.getWorldPosition(new D),s=Math.max(0,(n.y+Jc.y)/2-ot-.02),r=Math.max(0,1-s/.11),o=Jc.x-n.x,a=Jc.z-n.z;r>.05&&this.put(n.x+o*.6,n.z+a*.6,.15*(.5+.5*r),(Math.hypot(o,a)+.08)*(.5+.5*r),Math.atan2(o,a))}for(let e of this.chips.piles.values())e.amount>0&&this.put(e.at.x,e.at.z,.17,.17,0);this.mesh.count=this.n,this.mesh.instanceMatrix.needsUpdate=!0}};var Pn=new URLSearchParams(location.search),ga=document.getElementById("note"),Nm=document.getElementById("view");Pn.get("ui")==="0"&&document.body.classList.add("ui-off");var nu={gracz:{from:[-.01,1.33,.98],to:[-.02,.91,-.42],fov:38,wide:.342},karty:{from:[-.02,1.08,.76],to:[-.025,.815,.39],fov:25},stol:{from:[-.03,1.42,.6],to:[-.03,.76,-.05],fov:42,wide:.29},caly:{from:[0,1.72,.56],to:[0,.72,-.34],fov:66,wide:.72},krupierka:{from:[.16,1.2,.36],to:[.24,.79,-.28],fov:34,wide:.27},marek:{from:[-.2,1.2,.14],to:[-.42,.8,-.52],fov:34,wide:.27},p1:{from:[.12,1.36,.46],to:[-1.05,.98,.4],fov:40,wide:.42},p2:{from:[.3,1.3,.72],to:[-1.05,.95,-.36],fov:38,wide:.36},p3:{from:[.08,1.3,.72],to:[-.27,.96,-.75],fov:36,wide:.33},p4:{from:[-.3,1.3,.72],to:[1.05,.95,-.36],fov:38,wide:.36},p5:{from:[-.12,1.36,.46],to:[1.05,.98,.4],fov:40,wide:.42}},Um=Pn.get("test")==="6",Wi=Pn.get("q")==="hd"?"high":"low",Dd=1.75,hs=nu[Pn.get("shot")]?Pn.get("shot"):"gracz",Dm=`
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
`;De.tonemapping_pars_fragment=De.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }",Dm+"vec3 CustomToneMapping( vec3 color ) { return agx( color * toneMappingExposure ); }");var Om=1.32,Ft=new yc({canvas:Nm,antialias:!0,powerPreference:"high-performance"});Ft.toneMapping=Yo;Ft.toneMappingExposure=Om;Ft.shadowMap.enabled=!0;Ft.shadowMap.type=Us;De.shadowmap_pars_fragment=De.shadowmap_pars_fragment.replace(/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([\s\S]*?\) \* 0\.2;/,"shadow = 0.; for ( int i = 0; i < 5; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 5, .6 ) * radius, shadowCoord.z ) ); shadow *= .2;");var zn=new Ro,Ct=new Ht(40,1,.05,12),xn=new Ac(Ct,Nm);xn.enableDamping=!0;xn.enablePan=!1;xn.minDistance=.35;xn.maxDistance=2.4;xn.minPolarAngle=.5;xn.maxPolarAngle=1.62;xn.minAzimuthAngle=-1.3;xn.maxAzimuthAngle=1.3;var Ln=new Ns(new Me().setRGB(1,.82,.64),17,0,wt.degToRad(66),.3,2);Ln.position.set(0,2.62,.12);Ln.castShadow=!0;Ln.shadow.mapSize.set(1024,1024);Ln.shadow.camera.near=.6;Ln.shadow.camera.far=3.6;Ln.shadow.radius=2.2;Ln.shadow.bias=-.0016;Ln.shadow.normalBias=.02;Ln.shadow.autoUpdate=!1;Ln.shadow.needsUpdate=!0;zn.add(Ln,Ln.target);var Bm=new es(new Me().setRGB(1,.62,.34),1.5),Fm=new es(new Me().setRGB(.86,.92,1),.3);Bm.position.set(.4,1.7,-2.2);Fm.position.set(-.6,1.1,2.4);zn.add(Bm,Fm);var Ud=0,tu=new pn(4,4,{type:Qt,samples:4,depthTexture:new Kn(4,4)}),Mi=new Cc({uniforms:{tDiffuse:{value:null},tDepth:{value:null},size:{value:new ye},near:{value:.05},far:{value:12},focus:{value:1.6},blur:{value:1},time:{value:0},exposure:{value:1.32}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",fragmentShader:`
    #include <common>
    varying vec2 vUv; uniform sampler2D tDiffuse, tDepth; uniform vec2 size; uniform float near, far, focus, blur, time, exposure;
    float dist(vec2 p){ float z = texture2D(tDepth, p).x; return near * far / (far - z * (far - near)); }
    float coc(float d){ return clamp((1. / focus - 1. / d) * .62 - .14, 0., 1.); }
    ${Dm}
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
    }`,defines:{TAPS:18}});Mi.renderToScreen=!0;Mi.material.toneMapped=!1;function _a(){let i=innerWidth,e=innerHeight,t=Math.min(devicePixelRatio||1,Wi==="high"?2.2:Dd);Ft.setPixelRatio(t),Ft.setSize(i,e,!1),Wi==="high"&&tu.setSize(Math.round(i*t),Math.round(e*t)),Mi.uniforms.size.value.set(i*t,e*t),Ct.aspect=i/e,km()}function km(){let i=nu[hs].fov,e=nu[hs].wide;Ct.fov=Ct.aspect<1&&e?wt.radToDeg(2*Math.atan(e/Ct.aspect)):Ct.aspect<1?Math.min(72,wt.radToDeg(2*Math.atan(Math.tan(wt.degToRad(i)/2)/Math.max(.62,Ct.aspect)))):i;let t=innerWidth,n=innerHeight,s=Pn.get("ui")==="0"?0:hs==="karty"?.1:.115;Ct.aspect<1?Ct.setViewOffset(t,n,0,n*s,t,n):Ct.setViewOffset(t,n,0,n*(Pn.get("ui")==="0"?0:.07),t,n),Ct.updateProjectionMatrix()}var Rt={t:1,a:new D,b:new D,ta:new D,tb:new D,fa:1.6,fb:1.6};function us(i,e){hs=i;let t=nu[i];Rt.a.copy(Ct.position),Rt.b.fromArray(t.from),Rt.ta.copy(xn.target),Rt.tb.fromArray(t.to),Rt.fa=Mi.uniforms.focus.value,Rt.fb=t.focus||Rt.b.distanceTo(Rt.tb),Rt.t=e?.999:0,km()}var tr=new Br,vS=new Promise(i=>{tr.onLoad=i});tr.onProgress=(i,e,t)=>{Hn||(ga.textContent="Wczytywanie\u2026 "+Math.round(e/t*100)+"%")};var bS=new Ls(tr),bi=(i,e,t)=>{let n=bS.load("assets/"+i,void 0,void 0,()=>{ga.textContent="Nie uda\u0142o si\u0119 wczyta\u0107 tekstury."});return n.colorSpace=e?At:Jn,n.flipY=!1,n.anisotropy=8,t&&(n.wrapS=n.wrapT=ri,n.repeat.set(t,t)),n},Qn=(i,e,t)=>new Me().setRGB(i,e,t),Rm=(i,e,t,n)=>new St({map:bi(i+"_diff.webp",!0,e),normalMap:bi(i+"_nor.webp",!1,e),roughnessMap:n&&n.roughness?null:bi(i+"_rough.webp",!1,e),color:Qn(...t),...n});function MS(i){return i.name="wall",i}var SS=i=>{i.fragmentShader=i.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = mix( vec3( dot( outgoingLight, vec3( .3, .55, .15 ) ) ) * vec3( 1.16, .94, .66 ), outgoingLight, .38 ) * .72 + vec3( .0030, .0023, .0017 );
#include <opaque_fragment>`)};function wS(i){let e=i.materials;return{felt:new Bo({name:"pool",map:bi("scuba_suede_diff.webp",!0,e.felt.scale),normalMap:bi("scuba_suede_nor.webp",!1,e.felt.scale),normalScale:new ye(1.6,1.6),color:Qn(.045,.25,.12)}),leather:Rm("brown_leather",e.leather.scale,e.leather.tint,{normalScale:new ye(1.5,1.5)}),wood:Rm("sapele_veneer",e.wood.scale,e.wood.tint,{roughness:.28}),wall:MS(new Kt({map:bi("sapele_veneer_diff.webp",!0,e.wall.scale),color:Qn(...e.wall.tint)})),floor:new Kt({map:bi("herringbone_parquet_diff.webp",!0,e.floor.scale),color:Qn(...e.floor.tint)}),brass:new St({color:Qn(.78,.53,.24),metalness:1,roughness:.24}),lampin:new St({color:Qn(.9,.85,.75),roughness:.5,side:Jt}),bulb:new Kt({color:Qn(30,21.6,12.6)}),shade:new Kt({color:Qn(3.2,2,1)}),line:new St({color:Qn(.62,.52,.3),roughness:.8}),thread:new St({color:Qn(.55,.42,.3),roughness:.8}),dark:new St({color:Qn(.02,.02,.02),roughness:.5}),cards:new Kt}}function TS(i){let e=i.clone();return e.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <project_vertex>",`#include <project_vertex>
vN = normalMatrix * normal; vE = -mvPosition.xyz;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <opaque_fragment>",`float mid = pow( abs( dot( normalize( vN ), normalize( vE ) ) ), 1.6 ); outgoingLight *= mix( vec3( .30, .17, .09 ), vec3( .85, .74, .55 ), mid );
#include <opaque_fragment>`)},e}function AS(i){i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec2 onTable;`).replace("#include <project_vertex>",`#include <project_vertex>
onTable = ( modelMatrix * vec4( transformed, 1. ) ).xz;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 onTable;`).replace("#include <map_fragment>",`#include <map_fragment>
{ float d = length( onTable * vec2( .72, 1.15 ) ); diffuseColor.rgb *= mix( 1.3, .3, smoothstep( .0, 1.0, d ) ); }`)}function ES(i,e,t){if(i.isMeshBasicMaterial&&!i.map)return i;let n=i.clone();return n.lightMap=e,n.lightMapIntensity=t*Math.PI,n.isMeshBasicMaterial?(n.onBeforeCompile=SS,n):(n.onBeforeCompile=s=>{i.name==="pool"&&AS(s),s.fragmentShader=s.fragmentShader.replace("#include <lights_fragment_maps>",De.lights_fragment_maps.replace("irradiance += getIBLIrradiance( geometryNormal );","")+`
#if defined(USE_LIGHTMAP) && defined(RE_IndirectSpecular)
 float lmL = clamp(dot(lightMapIrradiance, vec3(.33)) * 14., .06, 1.); radiance *= lmL;
 #ifdef USE_CLEARCOAT
 clearcoatRadiance *= lmL;
 #endif
#endif`)},n)}var ei=null,Hn=null,iu=new Wc,ro=null,Od=null,Gi=null,ma=null;async function RS(){tr.itemStart("scene");let i=new bc(tr),e=await(await fetch("assets/scene.json")).json(),[t,n,...s]=await Promise.all([new wc(tr).loadAsync("assets/env.hdr"),i.loadAsync("assets/scene.glb"),...fa.map(async([,c])=>{let[u,h,d]=await Promise.all([i.loadAsync("assets/crew/"+c+".gltf"),...["hair","mend"].map(f=>fetch("assets/crew/"+c+"_"+f+".bin").then(p=>p.arrayBuffer()))]);return Object.assign(u,{hair:h,mend:d})})]),r=Object.fromEntries(await Promise.all(vm.map(async c=>{let[u,h]=await Promise.all([i.loadAsync("assets/hands/"+c+".gltf"),fetch("assets/hands/"+c+".json").then(d=>d.json())]);return[c,{data:h,copy:()=>Zr(u.scene)}]})));t.mapping=Bs;let o=new Kr(Ft);zn.environment=o.fromEquirectangular(t).texture,t.dispose();let a=wS(e),l=[];n.scene.traverse(c=>{var d;if(!c.isMesh)return;let u=["props",...Object.keys(e.lightmaps)].find(f=>c.name.startsWith(f)||c.parent&&c.parent.name.startsWith(f));if(u==="props"){l.push(c);return}let h=a[d="lm_"+u]||(a[d]=Object.assign(bi("lm_"+u+".webp",!0),{channel:1}));c.userData.shade=c.material.name==="shade"||c.material.name==="lampshade",c.material=ES(a[c.material.name]||a.dark,h,e.lightmaps[u]),c.receiveShadow=!0,c.castShadow=u==="table"&&c.material.name!=="felt"}),n.scene.traverse(c=>{c.isMesh&&c.userData.shade&&(c.material=TS(c.material))});for(let c of l)c.removeFromParent();zn.add(n.scene),Em(zn,n.scene),ei=bm(zn,Object.fromEntries(fa.map(([,c],u)=>[c,s[u]])),r),ro=new Lc(bi),zn.add(ro),Od=new Qc(zn,ei,ro),Um||(Hn=new Dc({scene:zn,chips:ro,materials:Tp(bi),people:ei,sound:iu,camera:{position:()=>Ct.position,name:()=>hs,shot:c=>{kd&&us(c)}}})),tr.itemEnd("scene"),await vS,Ft.compile(zn,Ct),ga.textContent=""}function Cm(){let i=null,e=async n=>{Gi.setBusy(!0);try{await n()}finally{Gi.setBusy(!1)}};Gi=Tm(document.getElementById("hud"),{lang:Pn.get("lang")==="en"?"en":"pl",onAct:n=>{e(()=>i.act(n))},onNext:()=>{e(()=>i.next())},onPeek:()=>{Hn.look()}});let t=new Set(["hand","think","action","rebuy","turn"]);i=hm({emit:async n=>{Bd=n.type==="end"||n.type==="turn"&&n.who==="you",Vm=performance.now(),n.type==="turn"&&Bd&&Gi.setBusy(!1),t.has(n.type)&&Gi.handle(n),await Hn.play(n),t.has(n.type)||Gi.handle(n)}}),window.__real.table={legal:()=>i.legal(),hud:Gi},i.start().catch(()=>{ga.textContent="Nie uda\u0142o si\u0119 rozpocz\u0105\u0107 gry. Od\u015Bwie\u017C stron\u0119."})}var so=new D;function CS(){if(!Gi)return;let i=innerWidth,e=innerHeight,t=hs==="karty";for(let[n]of fa){if(n==="dealer")continue;ei[n].bones.head.getWorldPosition(so),so.y+=.33,so.project(Ct);let s=(so.x*.5+.5)*i,r=(.5-so.y*.5)*e;Gi.plate(n,Math.min(i-52,Math.max(52,s)),Math.max(i<520?110:74,r),!t&&so.z<1&&s>-30&&s<i+30&&r<e*.62)}}var Bd=!1,kd=!0,zd=Pn.get("still")==="1";xn.addEventListener("start",()=>{kd=!1,document.body.classList.add("free-camera")});var Im=0,Hd=!1,zm=1,Hm=0,Vm=0;xn.addEventListener("start",()=>{Hd=!0});xn.addEventListener("end",()=>{Hd=!1,Hm=performance.now()});var Gm=0,Fd={triangles:0},pa=0,Pm=0,Lm=new li,IS=new Pe;function Wm(i){if(pa+=i,Rt.t<1){Rt.t=Math.min(1,Rt.t+i/1.1);let e=Rt.t*Rt.t*(3-2*Rt.t);Ct.position.lerpVectors(Rt.a,Rt.b,e),xn.target.lerpVectors(Rt.ta,Rt.tb,e),Mi.uniforms.focus.value=Rt.fa+(Rt.fb-Rt.fa)*e,Ft.toneMappingExposure+=((hs==="karty"?1.75:1)*Om-Ft.toneMappingExposure)*e,Mi.uniforms.exposure.value=Ft.toneMappingExposure}xn.update(),Ap(i),Hn?Hn.tick(pa):ei&&Mm(Object.values(ei),pa,Ct),ei&&(Pm+=1,Ct.updateMatrixWorld(),Lm.setFromProjectionMatrix(IS.multiplyMatrices(Ct.projectionMatrix,Ct.matrixWorldInverse)),Object.values(ei).forEach((e,t)=>{e.late=(e.late||0)+i,!(!zd&&!Lm.intersectsObject(e.head)&&(Pm+t)%4)&&(e.update(pa,e.late),e.late=0)})),Od&&Od.update(),Mi.uniforms.time.value=pa}function Xm(i){let e=performance.now();Wm(i),Gm=performance.now()-e,Ud+=1;let t=ei&&Object.values(ei).some(n=>n.speed>.12);(zd||Ud>=(t?2:8))&&(Ln.shadow.needsUpdate=!0,Ud=0),Wi==="high"?(Mi.uniforms.tDepth.value=tu.depthTexture,Ft.setRenderTarget(tu),Ft.render(zn,Ct),Fd={triangles:Ft.info.render.triangles},Ft.autoClear=!1,Mi.render(Ft,null,tu),Ft.autoClear=!0):(Ft.setRenderTarget(null),Ft.render(zn,Ct),Fd={triangles:Ft.info.render.triangles}),CS()}var eu=0;function PS(i,e){e||(eu=Math.max(0,eu+(i>44?1:-.5)),eu>45&&Dd>1.25&&(Dd-=.25,eu=0,_a()))}function qm(i){if(requestAnimationFrame(qm),document.hidden)return;let e=i-Im,t=Hd||i-Hm<700||ma,n=Bd&&Rt.t>=1&&i-Vm>3e3;e<(t?13:n?46:30)||(Xm(Math.min(.05,Math.max(0,e/1e3))*zm),Wi==="low"&&!ma&&e<500&&PS(e,n),Im=i,ma&&e<1e3&&ma.frame(e,Gm,Fd))}document.getElementById("camera").addEventListener("click",()=>{kd=!0,document.body.classList.remove("free-camera"),us("gracz")});document.getElementById("sound").addEventListener("click",i=>{let e=iu.toggle();i.currentTarget.setAttribute("aria-pressed",String(e)),i.currentTarget.textContent=e?"D\u017Awi\u0119k":"Cisza"});document.getElementById("quality").addEventListener("click",i=>{Wi=Wi==="high"?"low":"high",i.currentTarget.textContent=Wi==="high"?"HD":"Eko",_a()});addEventListener("resize",_a);document.getElementById("quality").textContent=Wi==="high"?"HD":"Eko";_a();us(hs,!0);RS().then(async()=>{if(window.__real={run:(e,t=12,n=!0)=>{let s=Math.max(1,Math.round(e*t));return(async()=>{for(let r=0;r<s;r+=1)n&&r===s-1?Xm(1/t):Wm(1/t),await null,await null,await null,await new Promise(o=>{let a=new MessageChannel;a.port1.onmessage=o,a.port2.postMessage(0)})})()},sound:iu,focus:e=>{Mi.uniforms.focus.value=e},play:e=>Hn.play(e),look:()=>Hn.look(),dir:()=>Hn,shot:e=>us(e,!0),camera:Ct,controls:xn,people:ei},zd){Pn.get("gra")&&Cm(),Pn.get("proba")&&Nd({panel:document.getElementById("compare"),director:Hn,chips:ro,go:us,tempo:()=>{}});return}if(requestAnimationFrame(qm),Um){let e=document.getElementById("bench");e.hidden=!1,us("caly",!0),window.__real.meter=ma=new jc(e,t=>{Wi=t===1?"high":"low",_a(),us(["caly","p2"][t])});return}if(Pn.get("ruch")==="stary"&&(Hn.recorded=!1),Pn.get("proba")){Nd({panel:document.getElementById("compare"),director:Hn,chips:ro,go:us,tempo:e=>{zm=e}});return}let i=document.getElementById("sit");i.hidden=!1,i.querySelector("button").addEventListener("click",()=>{i.hidden=!0,iu.start().catch(()=>{}),Cm()},{once:!0})}).catch(()=>{ga.textContent="Nie uda\u0142o si\u0119 wczyta\u0107 sceny. Od\u015Bwie\u017C stron\u0119."});})();
